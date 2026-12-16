import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ScadaStatus } from '../models/status';

@Component({
    selector: 'g[ws-transformer]',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <svg:circle [attr.cx]="cx()" [attr.cy]="cy()" [attr.r]="r()" fill="none"
                    [style.stroke]="color()" stroke-width="4" />
        <svg:circle [attr.cx]="cx()" [attr.cy]="cy() - r() - gap()" [attr.r]="r()" fill="none"
                    [style.stroke]="color()" stroke-width="4" />
    `
})
export class TransformerComponent {
    cx = input<number>(0);
    cy = input<number>(0);
    r = input<number>(25);
    gap = input<number>(16);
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
