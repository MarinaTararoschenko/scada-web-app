import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Alarm, AlarmId, AlarmSeverity } from '@models/scada.model';
import { ButtonComponent, StatusBadgeComponent } from 'scada-ui';

@Component({
    selector: 'app-alarm-panel',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './alarm-panel.component.html',
    styleUrls: ['./alarm-panel.component.scss'],
    imports: [
        StatusBadgeComponent,
        ButtonComponent
    ]
})
export class AlarmPanelComponent {
    alarms = input.required<Alarm[]>();

    acknowledge = output<{ id: AlarmId, deviceId: string }>();

    public readonly AlarmSeverity = AlarmSeverity;
}
