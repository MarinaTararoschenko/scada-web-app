import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ScadaDataService } from '@services/scada-data.service';
import { PermissionService } from '@core/services/permission.service';
import { AlarmSeverity } from '@models/scada.model';
import { ButtonComponent, StatusBadgeComponent } from 'scada-ui';

@Component({
    selector: 'app-alarm-panel',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './alarm-panel.component.html',
    styleUrls: ['./alarm-panel.component.scss'],
    imports: [
        StatusBadgeComponent,
        ButtonComponent,
    ]
})
export class AlarmPanelComponent {
    public scada = inject(ScadaDataService);
    public permissions = inject(PermissionService);

    public alarms = this.scada.alarms;

    public readonly AlarmSeverity = AlarmSeverity;
}
