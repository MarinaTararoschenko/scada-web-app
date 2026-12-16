import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MetricCardComponent, ScadaStatus } from 'scada-ui';

import { ScadaDataService } from '@services/scada-data.service';
import { AlarmId } from '@models/scada.model';

@Component({
    selector: 'app-transformer-card',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [MetricCardComponent],
    template: `
        <ws-metric-card
          [title]="title()"
          [amp]="ampValue()"
          [volt]="voltValue()"
          [ampStatus]="ampStatus()"
          [voltStatus]="voltStatus()"
          [alarmLabel]="alarmLabel()"
          [alarmStatus]="alarmStatus()">
        </ws-metric-card>
    `
})
export class TransformerCardComponent {
    private scadaService = inject(ScadaDataService);

    deviceId = input.required<string>();
    title = input.required<string>();
    alarmsMap = input.required<ReadonlyMap<string, ReadonlySet<AlarmId>>>();

    private readonly emptySet: ReadonlySet<AlarmId> = new Set<AlarmId>();

    private alarmsList = computed<ReadonlySet<AlarmId>>(() =>
        this.alarmsMap().get(this.deviceId()) ?? this.emptySet
    );

    ampValue = computed(() => this.scadaService.getTagSignal(`${this.deviceId()}_AMP`)().value);
    voltValue = computed(() => this.scadaService.getTagSignal(`${this.deviceId()}_VOLT`)().value);

    hasShortCircuit = computed(() => this.alarmsList().has('sc'));
    hasOverload = computed(() => this.alarmsList().has('overload'));
    hasOvervoltage = computed(() => this.alarmsList().has('overvoltage'));
    hasUndervoltage = computed(() => this.alarmsList().has('undervoltage'));

    ampStatus = computed<ScadaStatus>(() => {
        if (this.hasShortCircuit()) return 'critical';
        if (this.hasOverload()) return 'warning';
        return 'normal';
    });

    voltStatus = computed<ScadaStatus>(() => {
        if (this.hasShortCircuit() || this.hasOvervoltage()) return 'critical';
        if (this.hasUndervoltage()) return 'warning';
        return 'normal';
    });

    alarmLabel = computed<string | undefined>(() => {
        if (this.hasShortCircuit()) return '🔴 КЗ';
        if (this.hasOverload()) return '⚠️ ПЕРЕГРУЗ';
        if (this.hasOvervoltage()) return '🔴 ПЕРЕНАПРЯЖЕНИЕ';
        if (this.hasUndervoltage()) return '⚠️ НЕДОНАПРЯЖЕНИЕ';
        return undefined;
    });

    alarmStatus = computed<ScadaStatus | undefined>(() => {
        if (this.hasShortCircuit() || this.hasOvervoltage()) return 'critical';
        if (this.hasOverload() || this.hasUndervoltage()) return 'warning';
        return undefined;
    });
}
