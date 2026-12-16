import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ScadaStatus, TransformerWidgetComponent } from 'scada-ui';

import { ScadaDataService } from '@services/scada-data.service';
import { AlarmId, TagQuality } from '@models/scada.model';

@Component({
    selector: 'g[app-transformer-widget-container]',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [TransformerWidgetComponent],
    template: `
        <svg:g ws-transformer-widget
            [title]="title()"
            [amp]="ampValue()"
            [volt]="voltValue()"
            [ampStatus]="ampStatus()"
            [voltStatus]="voltStatus()"
            [breakerState]="breakerState()"
            [breakerStatus]="breakerStatus()"
            [transformerStatus]="transformerStatus()">
        </svg:g>
    `
})
export class TransformerWidgetContainerComponent {
    private scadaService = inject(ScadaDataService);

    deviceId = input.required<string>();
    title = input<string>();
    activeAlarms = input.required<ReadonlySet<AlarmId>>();

    private ampTag = computed(() => this.scadaService.getTagSignal(`${this.deviceId()}_AMP`)());
    private voltTag = computed(() => this.scadaService.getTagSignal(`${this.deviceId()}_VOLT`)());

    ampValue = computed(() => this.ampTag().value);
    voltValue = computed(() => this.voltTag().value);

    private isDataValid = computed(() =>
        this.ampTag().quality === TagQuality.Good && this.voltTag().quality === TagQuality.Good
    );

    private isShortCircuit = computed(() => this.activeAlarms().has('sc'));
    private isOverload = computed(() => this.activeAlarms().has('overload'));
    private isUndervoltage = computed(() => this.activeAlarms().has('undervoltage'));
    private isOvervoltage = computed(() => this.activeAlarms().has('overvoltage'));

    ampStatus = computed<ScadaStatus>(() => {
        if (!this.isDataValid()) return 'disconnected';
        if (this.isShortCircuit()) return 'critical';
        if (this.isOverload()) return 'warning';
        return 'normal';
    });

    voltStatus = computed<ScadaStatus>(() => {
        if (!this.isDataValid()) return 'disconnected';
        if (this.isShortCircuit() || this.isOvervoltage()) return 'critical';
        if (this.isUndervoltage()) return 'warning';
        return 'normal';
    });

    breakerState = computed<'open' | 'closed'>(() => this.isShortCircuit() ? 'open' : 'closed');

    breakerStatus = computed<ScadaStatus>(() => this.isShortCircuit() ? 'critical' : 'normal');

    transformerStatus = computed<ScadaStatus>(() => this.voltStatus());
}
