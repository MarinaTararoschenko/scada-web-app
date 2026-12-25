import type { Meta, StoryObj } from '@storybook/angular';
import { TrendChartComponent } from '../lib/trend-chart/trend-chart.component';
import { TrendAlarmMark, TrendSeries } from '../lib/models/trend';

function generateSeries(name: string, unit: string, base: number, amp: number): TrendSeries {
    const now = Date.now();
    const points = [];
    for (let i = 0; i < 300; i++) {
        points.push({
            timestamp: now - (300 - i) * 1000,
            value: parseFloat((base + (Math.random() - 0.5) * 2 * amp).toFixed(2)),
        });
    }
    return { name, unit, points };
}

function buildAlarmMarks(now: number): TrendAlarmMark[] {
    return [
        { triggeredAt: now - 180_000, resetAt: now - 150_000, label: 'Перегруз', severity: 'warning' },
        { triggeredAt: now - 90_000, resetAt: now - 60_000, label: 'КЗ', severity: 'critical' },
    ];
}

const meta: Meta<TrendChartComponent> = {
    title: 'Charts/TrendChart',
    component: TrendChartComponent,
    render: (args) => {
        const now = Date.now();
        return {
            props: {
                ...args,
                series: [
                    generateSeries('TR_01_AMP', 'A', 210, 5),
                    generateSeries('TR_02_AMP', 'A', 210, 5),
                ],
                alarms: buildAlarmMarks(now),
            },
            template: `
                <div style="width: 800px; height: 400px;">
                    <ws-trend-chart [series]="series" [alarms]="alarms" />
                </div>
            `,
        };
    },
};

export default meta;
type Story = StoryObj<TrendChartComponent>;

export const Single: Story = {
    render: (args) => {
        const now = Date.now();
        return {
            props: {
                ...args,
                series: [generateSeries('TR_01_AMP', 'A', 210, 5)],
                alarms: buildAlarmMarks(now),
            },
            template: `
                <div style="width: 800px; height: 400px;">
                    <ws-trend-chart [series]="series" [alarms]="alarms" />
                </div>
            `,
        };
    },
};

export const MultiSameUnit: Story = {};

export const SameAsset: Story = {
    render: (args) => {
        const now = Date.now();
        return {
            props: {
                ...args,
                series: [
                    generateSeries('TR_01_AMP', 'A', 210, 5),
                    generateSeries('TR_01_VOLT', 'кВ', 10.3, 0.1),
                ],
                alarms: buildAlarmMarks(now),
            },
            template: `
                <div style="width: 800px; height: 400px;">
                    <ws-trend-chart [series]="series" [alarms]="alarms" />
                </div>
            `,
        };
    },
};
