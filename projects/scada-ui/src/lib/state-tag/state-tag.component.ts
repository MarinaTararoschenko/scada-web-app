import { Component, input } from '@angular/core';
import { ScadaState } from '../models/status';

@Component({
    selector: 'ws-state-tag',
    imports: [],
    templateUrl: './state-tag.component.html',
    styleUrl: './state-tag.component.scss',
})
export class StateTagComponent {
    state = input.required<ScadaState>();
    label = input<string>();
}
