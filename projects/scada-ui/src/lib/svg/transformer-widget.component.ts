import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { ScadaStatus } from '../models/status';
import { BreakerComponent } from './breaker.component';
import { TransformerComponent } from './transformer.component';
import { TagLabelComponent } from './tag-label.component';
import { LineComponent } from './line.component';

@Component({
    selector: 'g[ws-transformer-widget]',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [BreakerComponent, TransformerComponent, TagLabelComponent, LineComponent],
    template: `
        <svg:g ws-line [x1]="0" [y1]="0" [x2]="0" [y2]="-40" [status]="outgoingLineStatus()" />

        <svg:g ws-line [x1]="0" [y1]="-75" [x2]="0" [y2]="-88" [status]="voltStatus()" />

        <svg:g ws-breaker
            [cx]="0" [cy]="-40" [r]="6" [length]="30"
            [state]="breakerState()"
            [status]="breakerStatus()"
            [clickable]="clickable()"
            (select)="selectBreaker.emit()">
        </svg:g>

        <svg:g ws-transformer
            [cx]="0" [cy]="-115" [r]="25" [gap]="16"
            [status]="transformerStatus()"
            [clickable]="clickable()"
            (select)="selectTransformer.emit()">
        </svg:g>

        <svg:g ws-line [x1]="0" [y1]="-183" [x2]="0" [y2]="-215" [status]="voltStatus()" />

        @if (title()) {
            <svg:g ws-tag-label [value]="title()!" [y]="30" />
        }
        @if (amp() !== undefined) {
            <svg:g ws-tag-label [value]="amp()! + ' ' + ampUnit()" [y]="50" [status]="ampStatus()" />
        }
        @if (volt() !== undefined) {
            <svg:g ws-tag-label [value]="volt()! + ' ' + voltUnit()" [y]="70" [status]="voltStatus()" />
        }
    `
})
export class TransformerWidgetComponent {
    title = input<string>();
    amp = input<number>();
    volt = input<number>();
    ampUnit = input.required<string>();
    voltUnit = input.required<string>();
    ampStatus = input<ScadaStatus>('normal');
    voltStatus = input<ScadaStatus>('normal');
    breakerState = input<'open' | 'closed'>('closed');
    breakerStatus = input<ScadaStatus>('normal');
    transformerStatus = input<ScadaStatus>('normal');
    outgoingLineStatus = input<ScadaStatus>('normal');
    clickable = input<boolean>(true);
    selectBreaker = output<void>();
    selectTransformer = output<void>();
}
