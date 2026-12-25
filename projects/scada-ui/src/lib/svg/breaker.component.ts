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
                  [class]="status()"
                  [attr.transform]="state() === 'open' ? 'rotate(30 ' + cx() + ' ' + cy() + ')' : ''" />
        <svg:circle [attr.cx]="cx()" [attr.cy]="cy()" [attr.r]="r()"
                    style="fill: var(--ws-border-color-neutral-default)" />
        <svg:circle [attr.cx]="cx()" [attr.cy]="cy() - length()" [attr.r]="r()"
                    style="fill: var(--ws-border-color-neutral-default)" />
        @if (clickable()) {
            <svg:rect
                class="hitbox"
                [attr.x]="hitboxX()"
                [attr.y]="hitboxY()"
                [attr.width]="hitboxSize()"
                [attr.height]="hitboxSize()"
                style="fill: transparent; cursor: pointer;"
                (click)="select.emit()" />
        }

    `,
    styles: [`
        :host:has(.hitbox:hover) line.normal,
        :host:has(.hitbox:hover) line.warning {
            stroke-width: 7;
            filter: brightness(1.4);
        }
        :host:has(.hitbox:hover) line.critical {
            stroke-width: 7;
            opacity: .7;
        }
        :host:has(.hitbox:hover) circle {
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
    clickable = input<boolean>(true);
    select = output<void>();

    color = computed(() => statusColor(this.status()));

    hitboxSize = computed(() => this.length() + this.r() * 2);
    hitboxX = computed(() => this.cx() - this.hitboxSize() / 2);
    hitboxY = computed(() => this.cy() - this.length() - this.r());
}
