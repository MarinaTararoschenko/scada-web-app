import { ChangeDetectionStrategy, Component, input } from '@angular/core';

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
          style="stroke: var(--ws-border-color-neutral-softest)"
          stroke-width="6" />
        @if (label()) {
          <svg:text
            [attr.x]="labelX()"
            [attr.y]="labelY()"
            [attr.transform]="labelTransform()"
            style="fill: var(--ws-border-color-neutral-softest)"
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
}
