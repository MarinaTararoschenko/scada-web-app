import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ScadaStatus } from '../models/status';

@Component({
    selector: 'g[ws-bus]',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <svg:line
          [attr.x1]="x1()"
          [attr.y1]="y1()"
          [attr.x2]="x2()"
          [attr.y2]="y2()"
          [attr.stroke]="color()"
          stroke-width="6" />
        @if (label()) {
          <svg:text
            [attr.x]="labelX()"
            [attr.y]="labelY()"
            [attr.transform]="labelTransform()"
            [attr.fill]="color()"
            font-size="14">{{ label() }}</svg:text>
        }
    `
})
export class BusComponent {
    x1 = input<number>(0);
    y1 = input<number>(0);
    x2 = input<number>(0);
    y2 = input<number>(0);
    label = input<string>();
    labelX = input<number>(0);
    labelY = input<number>(0);
    labelTransform = input<string>('');
    status = input<ScadaStatus>('normal');

    color = computed(() =>
        this.status() === 'disconnected'
            ? 'var(--ws-color-status-disconnected)'
            : 'var(--ws-color-status-normal)'
    );
}
