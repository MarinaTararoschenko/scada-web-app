import { ChangeDetectionStrategy, Component, input } from '@angular/core';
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
        }
    `]
})
export class CardComponent {
    status = input<ScadaStatus>();
}
