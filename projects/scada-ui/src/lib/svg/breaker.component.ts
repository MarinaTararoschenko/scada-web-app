import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ScadaStatus } from '../models/status';

@Component({
    selector: 'g[ws-breaker]',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <svg:circle [attr.cx]="cx()" [attr.cy]="cy()" [attr.r]="r()"
                    style="fill: var(--ws-text-color-neutral-low)" />
        <svg:circle [attr.cx]="cx()" [attr.cy]="cy() - length()" [attr.r]="r()"
                    style="fill: var(--ws-text-color-neutral-low)" />
        <svg:line [attr.x1]="cx()" [attr.y1]="cy()" [attr.x2]="cx()" [attr.y2]="cy() - length()"
                  [style.stroke]="color()"
                  stroke-width="4"
                  [attr.transform]="state() === 'open' ? 'rotate(30 ' + cx() + ' ' + cy() + ')' : ''" />
    `
})
export class BreakerComponent {
    cx = input<number>(0);
    cy = input<number>(0);
    r = input<number>(4);
    length = input<number>(30);
    state = input<'open' | 'closed'>('closed');
    status = input<ScadaStatus>('normal');

    color = computed(() => {
        switch (this.status()) {
            case 'critical': return 'var(--ws-color-status-critical)';
            case 'warning': return 'var(--ws-color-status-warning)';
            case 'disconnected': return 'var(--ws-color-status-disconnected)';
            default: return 'var(--ws-color-status-normal)';
        }
    });
}
