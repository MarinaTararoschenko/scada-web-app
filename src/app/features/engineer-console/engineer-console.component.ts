import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import { ScadaDataService } from '@services/scada-data.service';
import { ScadaAsset } from '@models/scada.model';
import { SvgSchemaComponent } from '@components/svg-schema/svg-schema.component';
import { TransformerCardComponent } from '@components/transformer-card/transformer-card.component';
import { AlarmPanelComponent } from '@components/alarm-panel/alarm-panel.component';
import { SimulatorPanelComponent } from '@components/simulator-panel/simulator-panel.component';
import { HeaderComponent } from '@components/header/header.component';
import { ButtonComponent, CardComponent } from 'scada-ui';
import { PermissionService } from '@core/services/permission.service';

@Component({
    selector: 'app-engineer-console',
    imports: [
        SvgSchemaComponent,
        TransformerCardComponent,
        AlarmPanelComponent,
        SimulatorPanelComponent,
        HeaderComponent,
        ButtonComponent,
        CardComponent,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './engineer-console.component.html',
    styleUrl: './engineer-console.component.scss'
})
export class EngineerConsoleComponent {
    public scadaService = inject(ScadaDataService);
    public permissions = inject(PermissionService);

    // Expose service signals to the template
    public alarms = this.scadaService.alarms;
    public alarmStatus = this.scadaService.alarmStatus;
    public tagsCount = this.scadaService.tagsCount;

    /**
     * Assets as an array for @for iteration.
     */
    public assetList = computed<ScadaAsset[]>(() => Array.from(this.scadaService.assets().values()));

    /** Currently selected asset for simulation. */
    public selectedAssetId = signal<string | null>(null);

    // Debug panel state
    public showDebug = signal(false);
    public latestTagsJson = computed(() => JSON.stringify(this.scadaService.getSnapshot(), null, 2));

    /**
     * Toggles the visibility of the debug JSON panel.
     */
    public toggleDebug() {
        this.showDebug.update(v => !v);
    }

    public selectAsset(assetId: string) {
        this.selectedAssetId.set(assetId);
    }

    public onSelectTransformerBreaker(assetId: string) {
        console.log('selectTransformerBreaker: ', assetId);
    }

    public onSelectTransformer(assetId: string) {
        console.log('onSelectTransformer: ', assetId);
    }
}
