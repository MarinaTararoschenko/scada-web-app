import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ScadaStatus } from '../models/status';
import { statusColor } from '../utils/status.utils';

@Component({
    selector: 'g[ws-transformer]',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <svg:circle [attr.cx]="cx()" [attr.cy]="cy()" [attr.r]="r()" fill="none"
                    [style.stroke]="color()" stroke-width="4" [class]="status()" />
        <svg:circle [attr.cx]="cx()" [attr.cy]="cy() - r() - gap()" [attr.r]="r()" fill="none"
                    [style.stroke]="color()" stroke-width="4" [class]="status()" />
        @if (clickable()) {
            <svg:rect
                class="hitbox"
                [attr.x]="hitboxX()"
                [attr.y]="hitboxY()"
                [attr.width]="hitboxWidth()"
                [attr.height]="hitboxHeight()"
                style="fill: transparent; cursor: pointer;"
                (click)="select.emit()" />
        }
    `,
    styles: [`
        :host:has(.hitbox:hover) circle.normal {
            filter: brightness(1.3);
        }

        :host:has(.hitbox:hover) circle.warning,
        :host:has(.hitbox:hover) circle.critical {
            opacity: .7;
        }
    `]
})
export class TransformerComponent {
    cx = input<number>(0);
    cy = input<number>(0);
    r = input<number>(25);
    gap = input<number>(16);
    status = input<ScadaStatus>('normal');
    clickable = input<boolean>(true);
    select = output<void>();

    color = computed(() => statusColor(this.status()));

    hitboxWidth = computed(() => this.r() * 2);
    hitboxHeight = computed(() => this.gap() + this.r() * 3);
    hitboxX = computed(() => this.cx() - this.r());
    hitboxY = computed(() => this.cy() - this.gap() - this.r() * 2);
}
