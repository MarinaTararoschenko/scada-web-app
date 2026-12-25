import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';

import { ScadaDataService } from '@services/scada-data.service';
import { AlarmId } from '@models/scada.model';
import { TransformerWidgetContainerComponent } from '@components/transformer-widget-container/transformer-widget-container.component';
import { BusComponent, LineComponent, ScadaStatus } from 'scada-ui';
import { PermissionService } from '@core/services/permission.service';

@Component({
    selector: 'app-svg-schema',
    standalone: true,
    imports: [TransformerWidgetContainerComponent, BusComponent, LineComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './svg-schema.component.html',
    styles: [`
        :host {
            width: 100%;
            display: flex;
            flex-direction: column;
            row-gap: 40px;
        }
        h3 {
            font: var(--ws-font-title-sm);
            color: var(--ws-text-color-neutral-default);
            margin: 0;
        }
    `]
})
export class SvgSchemaComponent {
    private scada = inject(ScadaDataService);
    public permissions = inject(PermissionService);

    selectTransformerBreaker = output<string>();
    selectTransformer = output<string>();

    private readonly emptySet: ReadonlySet<AlarmId> = new Set<AlarmId>();

    /**
     * Assets as an array for @for iteration.
     */
    public assetsArray = computed(() => Array.from(this.scada.assets().values()));

    /**
     * Computes X position for an asset based on its index.
     * In a real SCADA layout positions come from the schema configuration.
     */
    public getTransform(index: number): string {
        const total = this.assetsArray().length;
        const x = total > 0 ? 200 + index * (400 / Math.max(total - 1, 1)) : 200;
        return `translate(${x}, 200)`;
    }

    public getAlarmsFor(assetId: string): ReadonlySet<AlarmId> {
        return this.scada.alarmsMap().get(assetId) ?? this.emptySet;
    }

    bus04Status = computed<ScadaStatus>(() => {
        if (this.scada.connectionStatus() === 'disconnected') return 'disconnected';
        const assets = this.assetsArray();
        if (assets.length === 0) return 'normal';
        return assets.every(d => this.getAlarmsFor(d.id).has('sc')) ? 'disconnected' : 'normal';
    });

    public onSelectTransformer(assetId: string): void {
        if (this.permissions.canOperate()) this.selectTransformer.emit(assetId);
    }

    public onSelectTransformerBreaker(assetId: string): void {
        if (this.permissions.canOperate()) this.selectTransformerBreaker.emit(assetId);
    }

}
