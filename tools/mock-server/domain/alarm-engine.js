import { getAlarmRules } from './alarm-rules.js';
import { pushAlarmLog } from '../storage/alarm-log.js';

// Active alarms: key = `${assetId}::${ruleId}` -> alarm state
const activeAlarms = new Map();
const listeners = new Set();

export function onAlarmsChanged(listener) {
    listeners.add(listener);

    return () => listeners.delete(listener);
}

function notify() {
    const snapshot = getAlarms();

    for (const listener of listeners) {
        listener(snapshot);
    }
}

export function getAlarms() {
    return Array.from(activeAlarms.values())
        .map(a => ({ ...a }))
        .sort((a, b) => a.severity === b.severity ? 0 : a.severity === 'critical' ? -1 : 1);
}

export function acknowledgeAlarm(id, assetId, now = Date.now()) {
    const key = `${assetId}::${id}`;
    const alarm = activeAlarms.get(key);

    if (!alarm || alarm.isAcknowledged) return false;

    alarm.isAcknowledged = true;
    alarm.ackedAt = now;

    notify();
    return true;
}

/**
 * Evaluates all alarm rules against a fresh telemetry batch.
 * Uses hysteresis: separate trigger and reset conditions.
 */
export function evaluateAlarms(tags, now) {
    const rules = getAlarmRules();
    const tagById = new Map(tags.map(t => [t.id, t]));
    let changed = false;

    for (const rule of rules) {
        const tag = tagById.get(rule.tagId);

        if (!tag) continue;

        const key = `${rule.assetId}::${rule.id}`;
        const existing = activeAlarms.get(key);
        const isActive = existing?.isActive ?? false;

        if (tag.quality !== 'good') continue;

        if (!isActive) {
            if (rule.triggerCondition(tag)) {
                if (existing) {
                    existing.isActive = true;
                    existing.triggeredAt = now;
                    existing.resetAt = null;
                    existing.logEntry = pushAlarmLog({
                        id: rule.id,
                        assetId: rule.assetId,
                        message: rule.message,
                        severity: rule.severity,
                        triggeredAt: now,
                    });
                } else {
                    const logEntry = pushAlarmLog({
                        id: rule.id,
                        assetId: rule.assetId,
                        message: rule.message,
                        severity: rule.severity,
                        triggeredAt: now,
                    });

                    activeAlarms.set(key, {
                        id: rule.id,
                        assetId: rule.assetId,
                        message: rule.message,
                        severity: rule.severity,
                        isActive: true,
                        isAcknowledged: false,
                        triggeredAt: now,
                        ackedAt: null,
                        resetAt: null,
                        logEntry,
                    });
                }

                changed = true;
            }
        } else {
            const shouldReset = rule.resetCondition(tag);

            if (shouldReset) {
                existing.isActive = false;
                existing.resetAt = now;

                if (existing.logEntry) {
                    existing.logEntry.resetAt = now;
                }

                if (existing.isAcknowledged) {
                    activeAlarms.delete(key);
                }

                changed = true;
            }
        }
    }

    if (changed) notify();
}
