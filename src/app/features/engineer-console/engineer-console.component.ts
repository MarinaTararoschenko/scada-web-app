import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import { ScadaDataService } from '@services/scada-data.service';
import { AlarmId, AlarmSeverity, ScadaDevice } from '@models/scada.model';
import { SvgSchemaComponent } from '@components/svg-schema/svg-schema.component';
import { TransformerCardComponent } from '@components/transformer-card/transformer-card.component';
import { AlarmPanelComponent } from '@components/alarm-panel/alarm-panel.component';
import { ButtonComponent, CardComponent, ScadaStatus, StateTagComponent } from 'scada-ui';

@Component({
    selector: 'app-engineer-console',
    imports: [
        SvgSchemaComponent,
        TransformerCardComponent,
        AlarmPanelComponent,
        ButtonComponent,
        StateTagComponent,
        CardComponent,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './engineer-console.component.html',
    styleUrl: './engineer-console.component.scss'
})
export class EngineerConsoleComponent {
    public scadaService = inject(ScadaDataService);

    // Expose service signals to the template
    public alarms = this.scadaService.alarms;
    public connectionStatus = this.scadaService.connectionStatus;
    public tagsCount = this.scadaService.tagsCount;
    public devices = this.scadaService.devices;

    /**
     * Devices as an array for @for iteration.
     */
    public deviceList = computed<ScadaDevice[]>(() => Array.from(this.devices().values()));

    /**
     * Maps active alarms to their respective devices.
     * Returns a ReadonlyMap to prevent mutation by consumers.
     */
    public alarmsMap = computed<ReadonlyMap<string, ReadonlySet<AlarmId>>>(() => {
        const map = new Map<string, Set<AlarmId>>();

        for (const device of this.deviceList()) {
            map.set(device.id, new Set<AlarmId>());
        }

        for (const alarm of this.alarms()) {
            if (alarm.isActive) {
                map.get(alarm.deviceId)?.add(alarm.id);
            }
        }
        return map;
    });

    public alarmStatus = computed<ScadaStatus | undefined>(() => {
        let result: ScadaStatus | undefined;
        for (const a of this.alarms()) {
            if (!a.isActive || a.isAcknowledged) continue;
            if (a.severity === AlarmSeverity.Critical) return 'critical';
            result = 'warning';
        }
        return result;
    });

    // Debug panel state
    public showDebug = signal(false);
    public latestTagsJson = computed(() => JSON.stringify(this.scadaService.getSnapshot(), null, 2));

    /**
     * Toggles the visibility of the debug JSON panel.
     */
    public toggleDebug() {
        this.showDebug.update(v => !v);
    }

    /**
     * Acknowledges a specific alarm for a specific device.
     */
    public acknowledgeAlarm(id: AlarmId, deviceId: string) {
        this.scadaService.acknowledgeAlarm(id, deviceId);
    }

    public onSelectTransformerBreaker(deviceId: string) {
        console.log('selectTransformerBreaker: ', deviceId);
    }

    public onSelectTransformer(deviceId: string) {
        console.log('onSelectTransformer: ', deviceId);
    }
}
