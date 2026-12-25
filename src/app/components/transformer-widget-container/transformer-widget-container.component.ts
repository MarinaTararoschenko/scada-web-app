import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { ScadaStatus, TransformerWidgetComponent } from 'scada-ui';

import { ScadaDataService } from '@services/scada-data.service';
import { AlarmId } from '@models/scada.model';
import { ampStatus, transformerStatus, voltStatus } from '@core/utils/scada-status.utils';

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
            [ampUnit]="ampUnit()"
            [voltUnit]="voltUnit()"
            [ampStatus]="ampStatus()"
            [voltStatus]="voltStatus()"
            [breakerState]="breakerState()"
            [breakerStatus]="breakerStatus()"
            [transformerStatus]="transformerStatus()"
            [outgoingLineStatus]="outgoingLineStatus()"
            [clickable]="clickable()"
            (selectBreaker)="selectBreaker.emit()"
            (selectTransformer)="selectTransformer.emit()">
        </svg:g>
    `
})
export class TransformerWidgetContainerComponent {
    private scadaService = inject(ScadaDataService);

    assetId = input.required<string>();
    title = input<string>();
    activeAlarms = input.required<ReadonlySet<AlarmId>>();
    clickable = input<boolean>(true);
    selectBreaker = output<void>();
    selectTransformer = output<void>();

    private ampTag = computed(() => this.scadaService.getTagSignal(`${this.assetId()}_AMP`)());
    private voltTag = computed(() => this.scadaService.getTagSignal(`${this.assetId()}_VOLT`)());

    ampValue = computed(() => this.ampTag().value);
    voltValue = computed(() => this.voltTag().value);

    ampUnit = computed(() =>
        this.scadaService.tags().find(t => t.id === `${this.assetId()}_AMP`)?.unit ?? ''
    );
    voltUnit = computed(() =>
        this.scadaService.tags().find(t => t.id === `${this.assetId()}_VOLT`)?.unit ?? ''
    );

    private isConnected = computed(() => this.scadaService.connectionStatus() === 'connected');
    private isShortCircuit = computed(() => this.activeAlarms().has('sc'));

    ampStatus = computed<ScadaStatus>(() => ampStatus(this.activeAlarms(), this.isConnected()));
    voltStatus = computed<ScadaStatus>(() => voltStatus(this.activeAlarms(), this.isConnected()));
    transformerStatus = computed<ScadaStatus>(() => transformerStatus(this.activeAlarms(), this.isConnected()));

    breakerState = computed<'open' | 'closed'>(() => this.isShortCircuit() ? 'open' : 'closed');
    breakerStatus = computed<ScadaStatus>(() => this.isShortCircuit() ? 'critical' : 'normal');

    outgoingLineStatus = computed<ScadaStatus>(() =>
        this.breakerState() === 'open' ? 'disconnected' : this.transformerStatus()
    );
}
