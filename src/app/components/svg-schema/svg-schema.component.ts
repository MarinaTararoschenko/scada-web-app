import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { AlarmId } from '@models/scada.model';
import { TransformerWidgetComponent } from '@components/transformer-widget/transformer-widget.component';

@Component({
    selector: 'app-svg-schema',
    standalone: true,
    imports: [TransformerWidgetComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './svg-schema.component.html',
    styles: [`
        .schema-container {
            background: var(--ws-background-color-neutral-soft);
            padding: 20px;
            border-radius: 8px;
            border: 1px solid var(--ws-border-color-neutral-softest);
            margin-top: 20px;
        }
        h3 { color: var(--ws-text-color-neutral-soft); margin-top: 0; }
    `]
})
export class SvgSchemaComponent {
    alarmsMap = input.required<ReadonlyMap<string, ReadonlySet<AlarmId>>>();
    devices = input.required<ReadonlySet<string>>();

    private readonly emptySet: ReadonlySet<AlarmId> = new Set<AlarmId>();

    /**
     * Devices as an array for @for iteration.
     */
    public devicesArray = computed(() => Array.from(this.devices()));

    /**
     * Computes X position for a device based on its index.
     * In a real SCADA layout positions come from the schema configuration.
     */
    public getTransform(index: number): string {
        const total = this.devicesArray().length;
        const x = total > 0 ? 200 + index * (400 / Math.max(total - 1, 1)) : 200;
        return `translate(${x}, 200)`;
    }

    public getAlarmsFor(deviceId: string): ReadonlySet<AlarmId> {
        return this.alarmsMap().get(deviceId) ?? this.emptySet;
    }
}
