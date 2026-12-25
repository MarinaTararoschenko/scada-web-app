import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import { ScadaDataService } from '@services/scada-data.service';
import { HistoryService } from '@core/services/history.service';
import { AlarmService } from '@core/services/alarm.service';
import { ScadaAsset, ScadaTagDef } from '@models/scada.model';
import { HistorySeries } from '@models/history.model';
import { TrendSeries, TrendAlarmMark, TrendChartComponent, CardComponent, ButtonComponent } from 'scada-ui';
import { HeaderComponent } from '@components/header/header.component';

const WINDOW_MS = 10 * 60 * 1000;

@Component({
    selector: 'app-trends',
    standalone: true,
    imports: [TrendChartComponent, CardComponent, ButtonComponent, HeaderComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './trends.component.html',
    styleUrl: './trends.component.scss'
})
export class TrendsComponent {
    private scada = inject(ScadaDataService);
    private historyService = inject(HistoryService);
    private alarmService = inject(AlarmService);

    public assets = computed<ScadaAsset[]>(() => Array.from(this.scada.assets().values()));
    public selectedAssetId = signal<string | null>(null);
    public chartSeries = signal<TrendSeries[]>([]);
    public chartAlarms = signal<TrendAlarmMark[]>([]);
    public loading = signal(false);
    public error = signal<string | null>(null);

    public selectAsset(assetId: string): void {
        this.selectedAssetId.set(assetId);
        this.load(assetId);
    }

    private load(assetId: string): void {
        const tagDefs = this.scada.tags().filter(t => t.assetId === assetId);
        if (tagDefs.length === 0) return;

        const tagIds = tagDefs.map(t => t.id);
        const to = Date.now();
        const from = to - WINDOW_MS;

        this.loading.set(true);
        this.error.set(null);

        this.historyService.getHistory(tagIds, from, to).subscribe({
            next: res => {
                const defsMap = new Map(tagDefs.map(t => [t.id, t]));
                this.chartSeries.set(this.toTrendSeries(res.series, defsMap));
                this.loading.set(false);
            },
            error: () => {
                this.error.set('Не удалось загрузить историю');
                this.loading.set(false);
            },
        });

        this.alarmService.getHistory(from, to, assetId).subscribe({
            next: entries => {
                this.chartAlarms.set(entries.map(e => ({
                    triggeredAt: e.triggeredAt,
                    resetAt: e.resetAt,
                    label: e.message,
                    severity: e.severity,
                })));
            },
            error: () => {
                this.chartAlarms.set([]);
            },
        });
    }

    private toTrendSeries(series: HistorySeries[], tagDefs: Map<string, ScadaTagDef>): TrendSeries[] {
        return series.map(s => {
            const def = tagDefs.get(s.tagId);
            return {
                name: def ? `${s.tagId} (${def.unit})` : s.tagId,
                unit: def?.unit ?? '',
                points: s.points.map(p => ({ timestamp: p.timestamp, value: p.value })),
            };
        });
    }
}
