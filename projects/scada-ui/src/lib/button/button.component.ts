import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary';

@Component({
    selector: 'ws-button',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './button.component.html',
    styleUrls: ['./button.component.scss']
})
export class ButtonComponent {
    variant = input<ButtonVariant>('primary');
    disabled = input<boolean>(false);
    type = input<'button' | 'submit'>('button');
}
