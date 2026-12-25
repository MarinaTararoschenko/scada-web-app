import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { CardComponent, MetricCardComponent, ScadaStatus } from 'scada-ui';

import { ScadaDataService } from '@services/scada-data.service';
import { AlarmId } from '@models/scada.model';
import { alarmLabel, alarmStatus, ampStatus, voltStatus } from '@core/utils/scada-status.utils';
import { PermissionService } from '@core/services/permission.service';

@Component({
    selector: 'app-transformer-card',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [MetricCardComponent, CardComponent],
    template: `
        <ws-card
            [clickable]="permissions.canOperate()"
            [status]="selected() ? 'normal' : undefined"
            [selected]="selected()"
            (onClick)="select.emit(assetId())">
            <ws-metric-card
              [title]="title()"
              [amp]="ampValue()"
              [volt]="voltValue()"
              [ampStatus]="ampStatus()"
              [voltStatus]="voltStatus()"
              [alarmLabel]="alarmLabel()"
              [alarmStatus]="alarmStatus()">
            </ws-metric-card>
        </ws-card>
    `
})
export class TransformerCardComponent {
    private scadaService = inject(ScadaDataService);
    public permissions = inject(PermissionService);

    assetId = input.required<string>();
    title = input.required<string>();
    selected = input<boolean>(false);
    select = output<string>();

    private readonly emptySet: ReadonlySet<AlarmId> = new Set<AlarmId>();

    private alarmsList = computed<ReadonlySet<AlarmId>>(() =>
        this.scadaService.alarmsMap().get(this.assetId()) ?? this.emptySet
    );

    private ampSignal = computed(() => this.scadaService.getTagSignal(`${this.assetId()}_AMP`));
    private voltSignal = computed(() => this.scadaService.getTagSignal(`${this.assetId()}_VOLT`));
    private isConnected = computed(() => this.scadaService.connectionStatus() === 'connected');

    ampValue = computed(() => this.ampSignal()().value);
    voltValue = computed(() => this.voltSignal()().value);

    hasShortCircuit = computed(() => this.alarmsList().has('sc'));
    hasOverload = computed(() => this.alarmsList().has('overload'));
    hasOvervoltage = computed(() => this.alarmsList().has('overvoltage'));
    hasUndervoltage = computed(() => this.alarmsList().has('undervoltage'));

    ampStatus = computed<ScadaStatus>(() => ampStatus(this.alarmsList(), this.isConnected()));
    voltStatus = computed<ScadaStatus>(() => voltStatus(this.alarmsList(), this.isConnected()));

    alarmLabel = computed<string | undefined>(() => alarmLabel(this.alarmsList()));
    alarmStatus = computed<ScadaStatus | undefined>(() => alarmStatus(this.alarmsList()));
}
