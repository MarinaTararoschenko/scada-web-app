import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ScadaStatus } from '../models/status';

@Component({
    selector: 'g[ws-tag-label]',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <svg:text
          [attr.x]="x()"
          [attr.y]="y()"
          [style.fill]="color()"
          [attr.text-anchor]="anchor()"
          font-size="14">{{ text() }}</svg:text>
    `
})
export class TagLabelComponent {
    label = input<string>();
    value = input.required<string>();
    status = input<ScadaStatus>();
    x = input<number>(0);
    y = input<number>(0);
    anchor = input<'start' | 'middle' | 'end'>('middle');

    text = computed(() => this.label() ? `${this.label()}: ${this.value()}` : this.value());

    color = computed(() => {
        const s = this.status();
        if (!s) return 'var(--ws-text-color-neutral-soft)';
        switch (s) {
            case 'critical': return 'var(--ws-color-status-critical)';
            case 'warning': return 'var(--ws-color-status-warning)';
            case 'disconnected': return 'var(--ws-color-status-disconnected)';
            default: return 'var(--ws-color-status-normal)';
        }
    });
}
