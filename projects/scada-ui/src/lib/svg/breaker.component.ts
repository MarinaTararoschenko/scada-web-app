import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ScadaStatus } from '../models/status';
import { statusColor } from '../utils/status.utils';

@Component({
    selector: 'g[ws-breaker]',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <svg:line [attr.x1]="cx()" [attr.y1]="cy()" [attr.x2]="cx()" [attr.y2]="cy() - length()"
                  [style.stroke]="color()"
                  stroke-width="6"
                  [attr.transform]="state() === 'open' ? 'rotate(30 ' + cx() + ' ' + cy() + ')' : ''" />
        <svg:circle [attr.cx]="cx()" [attr.cy]="cy()" [attr.r]="r()"
                    style="fill: var(--ws-border-color-neutral-default)" />
        <svg:circle [attr.cx]="cx()" [attr.cy]="cy() - length()" [attr.r]="r()"
                    style="fill: var(--ws-border-color-neutral-default)" />
        <svg:rect
            class="hitbox"
            [attr.x]="hitboxX()"
            [attr.y]="hitboxY()"
            [attr.width]="hitboxSize()"
            [attr.height]="hitboxSize()"
            style="fill: transparent; cursor: pointer;"
            (click)="select.emit()" />

    `,
    styles: [`
        :host:hover line {
            stroke-width: 7;
            filter: brightness(1.4);
        }
        :host:hover circle {
            filter: brightness(1.4);
        }
    `]
})
export class BreakerComponent {
    cx = input<number>(0);
    cy = input<number>(0);
    r = input<number>(4);
    length = input<number>(30);
    state = input<'open' | 'closed'>('closed');
    status = input<ScadaStatus>('normal');
    select = output<void>();

    color = computed(() => statusColor(this.status()));

    hitboxSize = computed(() => this.length() + this.r() * 2);
    hitboxX = computed(() => this.cx() - this.hitboxSize() / 2);
    hitboxY = computed(() => this.cy() - this.length() - this.r());
}
