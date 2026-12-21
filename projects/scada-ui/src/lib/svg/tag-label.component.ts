import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ScadaStatus } from '../models/status';
import { statusColor } from '../utils/status.utils';

@Component({
    selector: 'g[ws-tag-label]',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <svg:text
          [attr.x]="x()"
          [attr.y]="y()"
          [style.fill]="color()"
          [style.fontFamily]="'var(--ws-font-family-base)'"
          [style.fontSize]="'var(--ws-font-size-sm)'"
          [style.fontWeight]="'bold'"
          [attr.text-anchor]="anchor()">{{ text() }}</svg:text>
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
    color = computed(() => statusColor(this.status()));
}
