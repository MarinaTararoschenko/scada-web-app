import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'critical' | 'brand';

@Component({
    selector: 'ws-badge',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <span class="badge" [class]="'badge--' + variant()">
            {{ label() }}
        </span>
    `,
    styleUrls: ['./badge.component.scss']
})
export class BadgeComponent {
    label = input.required<string>();
    variant = input<BadgeVariant>('neutral');
}
