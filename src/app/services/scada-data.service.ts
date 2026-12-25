import { Injectable, OnDestroy, NgZone, signal, WritableSignal, Signal, inject, effect, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject, merge } from 'rxjs';
import { scan, map, distinctUntilChanged } from 'rxjs/operators';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ScadaTag, ScadaAsset, Alarm, AlarmId, AlarmRule, TagQuality, AlarmSeverity } from '@models/scada.model';
import { ALARM_RULES } from '@models/alarm-rules.config';
import { SCADA_TRANSPORT } from '@core/tokens/scada-transport.token';
import { AuthService } from '@core/services/auth.service';
import { CommandService, AssetStateDef } from '@core/services/command.service';
import { ScadaStatus } from 'scada-ui';

type BatchAlarmEvent =
    | { type: 'DATA'; tags: ScadaTag[] }
    | { type: 'ACK'; id: AlarmId; assetId: string };

type HandshakeMessage = {
    type: 'handshake';
    assets: ScadaAsset[];
    tags: { id: string; assetId: string }[];
};

@Injectable({
    providedIn: 'root'
})
export class ScadaDataService implements OnDestroy {
    private transport = inject(SCADA_TRANSPORT);
    private zone = inject(NgZone);
    private auth = inject(AuthService);
    private router = inject(Router);
    private commandService = inject(CommandService);

    private tagSignals = new Map<string, WritableSignal<ScadaTag>>();
    private pendingUpdates = new Map<string, ScadaTag>();
    private readonly emptyStub = signal<ScadaTag>({
        id: '', value: 0, quality: TagQuality.Bad, timestamp: 0
    }).asReadonly();
    /** Incremented when a new tag signal is added to tagSignals (not on value updates). */
    private readonly tagsVersion = signal(0);
    private tagToAsset = new Map<string, string>();
    private flushTimer?: ReturnType<typeof setInterval>;

    private rawBatchStream$ = new Subject<ScadaTag[]>();
    private acknowledgeStream$ = new Subject<{ id: AlarmId; assetId: string }>();
    private rulesByTagId = new Map<string, AlarmRule[]>();

    public readonly connectionStatus = signal<'connected' | 'disconnected'>('disconnected');
    public readonly tagsCount = signal<number>(0);
    public readonly assets = signal<ReadonlyMap<string, ScadaAsset>>(new Map());
    public readonly states = signal<AssetStateDef[]>([]);
    public readonly alarms: Signal<Alarm[]>;

    /** Active alarm ids grouped by asset id. */
    public readonly alarmsMap = computed<ReadonlyMap<string, ReadonlySet<AlarmId>>>(() => {
        const map = new Map<string, Set<AlarmId>>();

        for (const asset of this.assets().values()) {
            map.set(asset.id, new Set<AlarmId>());
        }

        for (const alarm of this.alarms()) {
            if (alarm.isActive) {
                map.get(alarm.assetId)?.add(alarm.id);
            }
        }
        return map;
    });

    /** Highest severity among unacknowledged active alarms. */
    public readonly alarmStatus = computed<ScadaStatus | undefined>(() => {
        let result: ScadaStatus | undefined;
        for (const a of this.alarms()) {
            if (!a.isActive || a.isAcknowledged) continue;
            if (a.severity === AlarmSeverity.Critical) return 'critical';
            result = 'warning';
        }
        return result;
    });

    constructor() {
        this.indexAlarmRules();

        this.alarms = toSignal(this.buildAlarmsStream(), { initialValue: [] });
        this.startUiFlushLoop();

        // Subscribe to transport with automatic unsubscription
        this.transport.connectionStatus$.pipe(
            takeUntilDestroyed()
        ).subscribe(status => {
            this.connectionStatus.set(status);
            if (status === 'disconnected') this.invalidateAllTags();
        });

        // Server rejected the token — drop the session and return to login
        this.transport.unauthorized$.pipe(
            takeUntilDestroyed()
        ).subscribe(() => {
            this.auth.logout();
            this.router.navigate(['/login']);
        });

        this.transport.messages$.pipe(
            takeUntilDestroyed()
        ).subscribe(rawData => {
            try {
                const parsed = JSON.parse(rawData);
                if (Array.isArray(parsed)) {
                    const incomingTags: ScadaTag[] = parsed;
                    if (incomingTags.length > 0) {
                        for (const tag of incomingTags) {
                            const queued = this.pendingUpdates.get(tag.id);
                            if (!queued || tag.timestamp >= queued.timestamp) {
                                this.pendingUpdates.set(tag.id, tag);
                            }
                        }
                        this.rawBatchStream$.next(incomingTags);
                    }
                } else if (this.isHandshake(parsed)) {
                    this.handleHandshake(parsed);
                }
            } catch (e) { console.error('SCADA packet parsing error:', e); }
        });

        // Connect when a token appears, disconnect when it disappears
        effect(() => {
            const token = this.auth.accessToken();
            if (token) {
                this.transport.connect(token);
                if (this.states().length === 0) {
                    this.commandService.getStates().subscribe(states => this.states.set(states));
                }
            } else {
                this.transport.disconnect();
                this.states.set([]);
            }
        });
    }

    private isHandshake(msg: unknown): msg is HandshakeMessage {
        return typeof msg === 'object' && msg !== null
            && (msg as HandshakeMessage).type === 'handshake'
            && Array.isArray((msg as HandshakeMessage).assets)
            && Array.isArray((msg as HandshakeMessage).tags);
    }

    /**
     * Creates writable signals for all tags announced by the server in the handshake,
     * stores asset metadata and tag-to-asset mapping.
     */
    private handleHandshake(handshake: HandshakeMessage) {
        const assetsMap = new Map<string, ScadaAsset>();
        for (const asset of handshake.assets) {
            assetsMap.set(asset.id, asset);
        }
        this.assets.set(assetsMap);

        this.tagToAsset.clear();
        for (const tag of handshake.tags) {
            this.tagToAsset.set(tag.id, tag.assetId);
            const initialValue: ScadaTag = {
                id: tag.id,
                value: 0,
                quality: TagQuality.Bad,
                timestamp: 0
            };
            const existing = this.tagSignals.get(tag.id);
            if (existing) {
                existing.set(initialValue);
            } else {
                this.tagSignals.set(tag.id, signal<ScadaTag>(initialValue));
                this.tagsVersion.update(v => v + 1);
            }
        }
        this.tagsCount.set(this.tagSignals.size);
    }

    /**
     * Returns a read-only Signal for a specific tag.
     * Components can reactively subscribe to this signal to update their UI.
     */
    public getTagSignal(tagId: string): Signal<ScadaTag> {
        this.tagsVersion(); // dependency: recompute when new tags appear
        return this.tagSignals.get(tagId)?.asReadonly() ?? this.emptyStub;
    }

    /**
     * Returns a current snapshot of all tags. Used mainly for the debug panel.
     */
    public getSnapshot(): Record<string, ScadaTag> {
        const snapshot: Record<string, ScadaTag> = {};
        this.tagSignals.forEach((sig, key) => { snapshot[key] = sig(); });
        return snapshot;
    }

    /**
     * Sends an acknowledgment command for a specific alarm on a specific asset.
     */
    public acknowledgeAlarm(id: AlarmId, assetId: string) {
        this.acknowledgeStream$.next({ id, assetId });
    }

    /**
     * Batches high-frequency WebSocket updates and flushes them to UI signals every 100ms.
     * Runs outside Angular zone to avoid triggering global Change Detection on every packet.
     */
    private startUiFlushLoop() {
        this.zone.runOutsideAngular(() => {
            this.flushTimer = setInterval(() => {
                if (this.pendingUpdates.size === 0) return;
                this.zone.run(() => {
                    this.pendingUpdates.forEach((tag, id) => {
                        const existingSig = this.tagSignals.get(id);
                        if (existingSig) {
                            const prev = existingSig();
                            if (tag.timestamp >= prev.timestamp && (prev.value !== tag.value || prev.quality !== tag.quality)) {
                                existingSig.set(tag);
                            }
                        } else {
                            this.tagSignals.set(id, signal(tag));
                            this.tagsCount.set(this.tagSignals.size);
                            this.tagsVersion.update(v => v + 1);
                        }
                    });
                    this.pendingUpdates.clear();
                });
            }, 100);
        });
    }

    /**
     * Marks all tags as 'bad' quality when connection is lost.
     * This prevents the operator from seeing stale data as valid.
     */
    private invalidateAllTags() {
        this.pendingUpdates.clear();
        this.zone.run(() => {
            this.tagSignals.forEach((sig) => {
                const current = sig();
                if (current.quality !== TagQuality.Bad) {
                    sig.set({ ...current, quality: TagQuality.Bad });
                }
            });
        });
    }

    /**
     * Groups alarm rules by tagId for O(1) lookup during incoming data processing.
     */
    private indexAlarmRules() {
        for (const rule of ALARM_RULES) {
            const existing = this.rulesByTagId.get(rule.tagId) ?? [];
            existing.push(rule);
            this.rulesByTagId.set(rule.tagId, existing);
        }
    }

    /**
     * Builds a reactive stream of active alarms.
     * Merges incoming telemetry data and acknowledgment events into a single state machine.
     */
    private buildAlarmsStream() {
        const dataEvents$ = this.rawBatchStream$.pipe(map((tags): BatchAlarmEvent => ({ type: 'DATA', tags })));
        const ackEvents$ = this.acknowledgeStream$.pipe(
            map((data): BatchAlarmEvent => ({ type: 'ACK', id: data.id, assetId: data.assetId }))
        );

        return merge(dataEvents$, ackEvents$).pipe(
            scan((activeAlarms: Alarm[], event: BatchAlarmEvent) => {
                if (event.type === 'ACK') {
                    let changed = false;
                    const nextAlarms = activeAlarms.reduce<Alarm[]>((acc, a) => {
                        if (a.id === event.id && a.assetId === event.assetId && !a.isAcknowledged) {
                            changed = true;
                            if (a.isActive) acc.push({ ...a, isAcknowledged: true });
                        } else {
                            acc.push(a);
                        }
                        return acc;
                    }, []);

                    return changed ? nextAlarms : activeAlarms;
                }

                let hasChanges = false;
                const nextAlarms = [...activeAlarms];

                for (const tag of event.tags) {
                    const rules = this.rulesByTagId.get(tag.id);
                    if (!rules) continue;
                    for (const rule of rules) {
                        if (this.evaluateRule(nextAlarms, rule, tag)) hasChanges = true;
                    }
                }

                if (!hasChanges) return activeAlarms;
                return nextAlarms.sort((a, b) => a.severity === b.severity ? 0 : a.severity === 'critical' ? -1 : 1);
            }, [] as Alarm[]),
            distinctUntilChanged(),
            (source$) => new Observable<Alarm[]>(subscriber =>
                source$.subscribe({
                    next: alarms => this.zone.run(() => subscriber.next(alarms)),
                    error: err => subscriber.error(err),
                    complete: () => subscriber.complete()
                })
            )
        );
    }

    /**
     * Evaluates a single alarm rule against a tag value.
     * Implements hysteresis (separate trigger and reset conditions) to prevent alarm flickering.
     * Returns true if the alarm state was changed.
     */
    private evaluateRule(alarms: Alarm[], rule: AlarmRule, tag: ScadaTag): boolean {
        if (tag.quality !== TagQuality.Good) {
            return false;
        }

        const assetId = this.tagToAsset.get(tag.id) ?? '';
        const idx = alarms.findIndex(a => a.id === rule.id && a.assetId === assetId);
        const isCurrentlyActive = idx !== -1 && alarms[idx].isActive;

        if (!isCurrentlyActive) {
            if (rule.triggerCondition(tag)) {
                if (idx === -1) {
                    alarms.push({
                        id: rule.id,
                        assetId,
                        message: rule.message,
                        severity: rule.severity,
                        isAcknowledged: false,
                        isActive: true
                    });
                } else {
                    alarms[idx] = { ...alarms[idx], isActive: true };
                }
                return true;
            }
            return false;
        }

        const shouldReset = rule.resetCondition ? rule.resetCondition(tag) : !rule.triggerCondition(tag);
        if (shouldReset) {
            if (alarms[idx].isAcknowledged) alarms.splice(idx, 1);
            else alarms[idx] = { ...alarms[idx], isActive: false };
            return true;
        }
        return false;
    }

    ngOnDestroy() {
        this.transport.disconnect();
        if (this.flushTimer) clearInterval(this.flushTimer);
        this.rawBatchStream$.complete();
        this.acknowledgeStream$.complete();
    }
}
