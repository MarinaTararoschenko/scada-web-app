import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ScadaStatus } from '../models/status';
import { statusColor } from '../utils/status.utils';

@Component({
    selector: 'g[ws-line]',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <svg:line
          [attr.x1]="x1()"
          [attr.y1]="y1()"
          [attr.x2]="x2()"
          [attr.y2]="y2()"
          [style.stroke]="color()"
          stroke-width="4" />
    `
})
export class LineComponent {
    x1 = input<number>(0);
    y1 = input<number>(0);
    x2 = input<number>(0);
    y2 = input<number>(0);
    status = input<ScadaStatus>('normal');

    color = computed(() => statusColor(this.status()));
}
