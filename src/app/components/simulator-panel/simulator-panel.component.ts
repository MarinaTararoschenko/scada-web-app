import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';

import { ScadaDataService } from '@services/scada-data.service';
import { PermissionService } from '@core/services/permission.service';
import { CommandService } from '@core/services/command.service';
import { ButtonComponent, CardComponent } from 'scada-ui';

@Component({
    selector: 'app-simulator-panel',
    standalone: true,
    imports: [ButtonComponent, CardComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './simulator-panel.component.html',
    styleUrl: './simulator-panel.component.scss'
})
export class SimulatorPanelComponent {
    private scada = inject(ScadaDataService);
    private permissions = inject(PermissionService);
    private commandService = inject(CommandService);

    public assetId = input<string | null>(null);
    public error = signal<string | null>(null);

    public states = this.scada.states;
    public canSimulate = this.permissions.canOperate;

    public simulate(code: string): void {
        const assetId = this.assetId();
        if (!assetId) return;
        this.error.set(null);

        this.commandService.simulateFault(assetId, code).subscribe({
            next: () => { /* state will be reflected in telemetry */ },
            error: (err) => this.error.set(err?.error?.error ?? 'Ошибка команды'),
        });
    }

    public reset(): void {
        this.error.set(null);
        this.commandService.resetAll().subscribe({
            next: () => { /* state will be reflected in telemetry */ },
            error: (err) => this.error.set(err?.error?.error ?? 'Ошибка команды'),
        });
    }
}
