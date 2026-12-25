import {
    AfterViewInit, ChangeDetectionStrategy, Component, ElementRef,
    OnChanges, OnDestroy, SimpleChanges, input, viewChild,
} from '@angular/core';
import * as echarts from 'echarts';
import type { ECharts } from 'echarts';
import { TrendAlarmMark, TrendSeries } from '../models/trend';

@Component({
    selector: 'ws-trend-chart',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `<div class="trendChart" #chart></div>`,
    styles: [`
        :host {
            display: block;
            width: 100%;
            height: 100%;
            min-height: 300px;
        }
        .trendChart {
            width: 100%;
            height: 100%;
        }
    `]
})
export class TrendChartComponent implements AfterViewInit, OnChanges, OnDestroy {
    private chartEl = viewChild.required<ElementRef<HTMLDivElement>>('chart');

    public series = input.required<TrendSeries[]>();
    public alarms = input<TrendAlarmMark[]>([]);

    private chart?: ECharts;
    private resizeObserver?: ResizeObserver;

    ngOnChanges(changes: SimpleChanges): void {
        if (!this.chart) return;

        if (changes['series'] || changes['alarms']) {
            this.render(this.series(), this.alarms());
        }
    }

    ngAfterViewInit(): void {
        this.chart = echarts.init(this.chartEl().nativeElement);
        this.resizeObserver = new ResizeObserver(() => this.chart?.resize());
        this.resizeObserver.observe(this.chartEl().nativeElement);
        this.render(this.series(), this.alarms());
    }

    private render(series: TrendSeries[], alarms: TrendAlarmMark[]): void {
        if (!this.chart) return;

        const text = this.cssVar('--ws-text-color-neutral-default');
        const border = this.cssVar('--ws-border-color-neutral-soft');
        const borderSoft = this.cssVar('--ws-border-color-neutral-softest');
        const bgSoftest = this.cssVar('--ws-background-color-neutral-softest');
        const textHigh = this.cssVar('--ws-text-color-neutral-high');
        const fontFamily = this.cssVar('--ws-font-family-base');
        const critical = this.cssVar('--ws-color-status-critical');
        const warning = this.cssVar('--ws-color-status-warning');

        const severityColor = (s: string) => s === 'critical' ? critical : warning;
        const severityAlpha = (s: string) => s === 'critical' ? 0.16 : 0.08;

        // Warnings first, criticals on top
        const sorted = [...alarms].sort((a, b) =>
            a.severity === b.severity ? 0 : a.severity === 'critical' ? 1 : -1
        );

        const alarmAreaData = sorted
            .filter(a => a.resetAt !== undefined)
            .map(a => [
                {
                    xAxis: a.triggeredAt,
                    itemStyle: { color: this.hexToRgba(severityColor(a.severity), severityAlpha(a.severity)) },
                },
                { xAxis: a.resetAt },
            ]);

        const alarmLineData = alarms
            .filter(a => a.resetAt === undefined)
            .map(a => ({
                xAxis: a.triggeredAt,
                lineStyle: { color: severityColor(a.severity), type: 'dashed' },
                label: { show: false },
            }));

        this.chart.setOption({
            backgroundColor: 'transparent',
            textStyle: { color: text, fontFamily },
            grid: { left: 56, right: 24, top: 48, bottom: 40 },
            tooltip: {
                trigger: 'axis',
                backgroundColor: bgSoftest,
                borderColor: border,
                textStyle: { color: textHigh },
                formatter: (params: any) => {
                    const items = Array.isArray(params) ? params : [params];
                    if (items.length === 0) return '';
                    const t = items[0].value[0] as number;

                    const lines: string[] = [];
                    lines.push(this.formatTime(t));

                    for (const item of items) {
                        lines.push(`${item.marker} ${item.seriesName}: ${item.value[1]}`);
                    }

                    const activeAlarms = alarms.filter(a =>
                        a.triggeredAt <= t && (a.resetAt === undefined || a.resetAt >= t)
                    );

                    for (const a of activeAlarms) {
                        const color = severityColor(a.severity);
                        lines.push(`<div style="color:${color}">▲ ${a.label}</div>`);
                    }

                    return lines.join('<br/>');
                },
            },
            legend: { top: 0, textStyle: { color: text } },
            xAxis: {
                type: 'time',
                axisLine: { lineStyle: { color: border } },
                axisLabel: { color: text },
            },
            yAxis: {
                type: 'value',
                axisLine: { lineStyle: { color: border } },
                axisLabel: { color: text },
                splitLine: { lineStyle: { color: borderSoft } },
            },
            series: series.map((s, i) => ({
                name: s.name,
                type: 'line',
                showSymbol: false,
                smooth: false,
                data: s.points.map(p => [p.timestamp, p.value]),
                ...(i === 0 ? {
                    markLine: { silent: true, symbol: 'none', data: alarmLineData },
                    markArea: { silent: true, data: alarmAreaData },
                } : {}),
            })),
        });
    }

    private cssVar(name: string): string {
        return getComputedStyle(this.chartEl().nativeElement).getPropertyValue(name).trim();
    }

    private hexToRgba(hex: string, alpha: number): string {
        const clean = hex.replace('#', '');
        if (clean.length !== 6) return hex;

        const r = parseInt(clean.slice(0, 2), 16);
        const g = parseInt(clean.slice(2, 4), 16);
        const b = parseInt(clean.slice(4, 6), 16);

        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    private formatTime(ts: number): string {
        return new Date(ts).toLocaleTimeString('ru-RU');
    }

    ngOnDestroy(): void {
        this.resizeObserver?.disconnect();
        this.chart?.dispose();
    }
}
