import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ScadaStatus } from '../models/status';
import { statusColor } from '../utils/status.utils';

@Component({
    selector: 'g[ws-transformer]',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <svg:circle [attr.cx]="cx()" [attr.cy]="cy()" [attr.r]="r()" fill="none"
                    [style.stroke]="color()" stroke-width="4" />
        <svg:circle [attr.cx]="cx()" [attr.cy]="cy() - r() - gap()" [attr.r]="r()" fill="none"
                    [style.stroke]="color()" stroke-width="4" />
        <svg:rect
            class="hitbox"
            [attr.x]="hitboxX()"
            [attr.y]="hitboxY()"
            [attr.width]="hitboxWidth()"
            [attr.height]="hitboxHeight()"
            style="fill: transparent; cursor: pointer;"
            (click)="select.emit()" />
    `,
    styles: [`
        :host:hover circle {
            filter: brightness(1.4);
        }
    `]
})
export class TransformerComponent {
    cx = input<number>(0);
    cy = input<number>(0);
    r = input<number>(25);
    gap = input<number>(16);
    status = input<ScadaStatus>('normal');
    select = output<void>();

    color = computed(() => statusColor(this.status()));

    hitboxWidth = computed(() => this.r() * 2);
    hitboxHeight = computed(() => this.gap() + this.r() * 3);
    hitboxX = computed(() => this.cx() - this.r());
    hitboxY = computed(() => this.cy() - this.gap() - this.r() * 2);
}
