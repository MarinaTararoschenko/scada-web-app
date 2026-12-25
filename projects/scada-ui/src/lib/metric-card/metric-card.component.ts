import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ScadaStatus } from '../models/status';

@Component({
    selector: 'ws-metric-card',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './metric-card.component.html',
    styleUrls: ['./metric-card.component.scss']
})
export class MetricCardComponent {
    title = input.required<string>();
    amp = input.required<number>();
    volt = input.required<number>();
    ampUnit = input.required<string>();
    voltUnit = input.required<string>();
    ampStatus = input<ScadaStatus>('normal');
    voltStatus = input<ScadaStatus>('normal');
    alarmLabel = input<string>();
    alarmStatus = input<ScadaStatus>();
}
