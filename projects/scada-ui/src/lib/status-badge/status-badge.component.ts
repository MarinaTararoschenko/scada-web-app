import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ScadaStatus } from '../models/status';

@Component({
    selector: 'ws-status-badge',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './status-badge.component.html',
    styleUrls: ['./status-badge.component.scss']
})
export class StatusBadgeComponent {
    status = input.required<ScadaStatus>();
    label = input<string>();
}
