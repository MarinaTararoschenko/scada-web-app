import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { AlarmId, ScadaAsset } from '@models/scada.model';
import { TransformerWidgetContainerComponent } from '@components/transformer-widget-container/transformer-widget-container.component';
import { BusComponent, LineComponent, ScadaStatus } from 'scada-ui';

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
        h3 { color: var(--ws-text-color-neutral-default); margin: 0; }
    `]
})
export class SvgSchemaComponent {
    alarmsMap = input.required<ReadonlyMap<string, ReadonlySet<AlarmId>>>();
    assets = input.required<ReadonlyMap<string, ScadaAsset>>();
    selectTransformerBreaker = output<string>();
    selectTransformer = output<string>();

    private readonly emptySet: ReadonlySet<AlarmId> = new Set<AlarmId>();

    /**
     * Assets as an array for @for iteration.
     */
    public assetsArray = computed(() => Array.from(this.assets().values()));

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
        return this.alarmsMap().get(assetId) ?? this.emptySet;
    }

    bus04Status = computed<ScadaStatus>(() => {
        const assets = this.assetsArray();
        if (assets.length === 0) return 'normal';
        return assets.every(d => this.getAlarmsFor(d.id).has('sc')) ? 'disconnected' : 'normal';
    });
}
