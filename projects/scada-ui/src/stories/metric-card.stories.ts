import type { Meta, StoryObj } from '@storybook/angular';
import { MetricCardComponent } from '../lib/metric-card/metric-card.component';
import { CardComponent } from '../lib/card/card.component';

const meta: Meta<MetricCardComponent> = {
    title: 'Atoms/MetricCard',
    component: MetricCardComponent,
    argTypes: {
        title: { control: 'text' },
        amp: { control: 'number' },
        volt: { control: 'number' },
        ampUnit: { control: 'text' },
        voltUnit: { control: 'text' },
        ampStatus: {
            control: 'select',
            options: ['normal', 'warning', 'critical', 'disconnected'],
        },
        voltStatus: {
            control: 'select',
            options: ['normal', 'warning', 'critical', 'disconnected'],
        },
        alarmLabel: { control: 'text' },
        alarmStatus: {
            control: 'select',
            options: ['normal', 'warning', 'critical', 'disconnected'],
        },
    },
    render: (args) => ({
        props: args,
        moduleMetadata: {
            imports: [CardComponent],
        },
        template: `
            <ws-card style="width: 250px; height: 200px;">
                <ws-metric-card
                    [title]="title"
                    [amp]="amp"
                    [volt]="volt"
                    [ampUnit]="ampUnit"
                    [voltUnit]="voltUnit"
                    [ampStatus]="ampStatus"
                    [voltStatus]="voltStatus"
                    [alarmLabel]="alarmLabel"
                    [alarmStatus]="alarmStatus">
                </ws-metric-card>
            </ws-card>
        `,
    }),
};

export default meta;
type Story = StoryObj<MetricCardComponent>;

export const Normal: Story = {
    args: {
        title: 'Трансформатор Т-1',
        amp: 210,
        volt: 10.3,
        ampUnit: 'А',
        voltUnit: 'кВ',
        ampStatus: 'normal',
        voltStatus: 'normal',
    },
};

export const Overload: Story = {
    args: {
        title: 'Трансформатор Т-1',
        amp: 240,
        volt: 10.3,
        ampUnit: 'А',
        voltUnit: 'кВ',
        ampStatus: 'warning',
        voltStatus: 'normal',
        alarmLabel: '⚠️ ПЕРЕГРУЗ',
        alarmStatus: 'warning',
    },
};

export const ShortCircuit: Story = {
    args: {
        title: 'Трансформатор Т-1',
        amp: 310,
        volt: 9.8,
        ampUnit: 'А',
        voltUnit: 'кВ',
        ampStatus: 'critical',
        voltStatus: 'critical',
        alarmLabel: '🔴 КЗ',
        alarmStatus: 'critical',
    },
};

export const Overvoltage: Story = {
    args: {
        title: 'Трансформатор Т-1',
        amp: 210,
        volt: 10.7,
        ampUnit: 'А',
        voltUnit: 'кВ',
        ampStatus: 'normal',
        voltStatus: 'critical',
        alarmLabel: '🔴 ПЕРЕНАПРЯЖЕНИЕ',
        alarmStatus: 'critical',
    },
};

export const Undervoltage: Story = {
    args: {
        title: 'Трансформатор Т-1',
        amp: 210,
        volt: 9.9,
        ampUnit: 'А',
        voltUnit: 'кВ',
        ampStatus: 'normal',
        voltStatus: 'warning',
        alarmLabel: '⚠️ НЕДОНАПРЯЖЕНИЕ',
        alarmStatus: 'warning',
    },
};
