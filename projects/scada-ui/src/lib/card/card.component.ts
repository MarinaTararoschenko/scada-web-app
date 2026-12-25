import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ScadaStatus } from '../models/status';

@Component({
    selector: 'ws-card',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <ng-content></ng-content>
    `,
    host: {
        '[class]': 'status() ?? ""',
        '[class.ws-card--critical]': 'status() === "critical"',
        '[class.ws-card--warning]': 'status() === "warning"',
        '[class.clickable]': 'clickable()',
        '[class.selected]': 'selected()',
        '(click)': 'clickable() && onClick.emit()',
    },
    styles: [`
        :host {
            display: flex;
            height: 100%;
            padding: 20px;
            border-radius: 8px;
            border: 1px solid var(--ws-border-color-neutral-softest);
            background: var(--ws-background-color-neutral-soft);

            &.ws-card--warning {
                border-color: var(--ws-border-color-warning-default);
            }

            &.ws-card--critical {
                border-color: var(--ws-border-color-error-default);
            }

            &.clickable {
                cursor: pointer;

                &:hover:not(.ws-card--warning):not(.ws-card--critical) {
                    border: 1px solid var(--ws-border-color-neutral-default);
                }
            }

            &.selected {
                border: 1px solid var(--ws-border-color-neutral-default);
            }
        }
    `]
})
export class CardComponent {
    status = input<ScadaStatus>();
    clickable = input<boolean>();
    selected = input<boolean>();
    onClick = output<void>();
}
