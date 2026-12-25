import type { Meta, StoryObj } from '@storybook/angular';
import { TransformerWidgetComponent } from '../lib/svg/transformer-widget.component';

const meta: Meta<TransformerWidgetComponent> = {
    title: 'SVG/TransformerWidget',
    component: TransformerWidgetComponent,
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
        breakerState: {
            control: 'select',
            options: ['open', 'closed'],
        },
        breakerStatus: {
            control: 'select',
            options: ['normal', 'warning', 'critical', 'disconnected'],
        },
        transformerStatus: {
            control: 'select',
            options: ['normal', 'warning', 'critical', 'disconnected'],
        },
    },
    render: (args) => ({
        props: args,
        template: `<svg viewBox="0 0 200 350" width="200" height="350">
            <g ws-transformer-widget
               [title]="title" [amp]="amp" [volt]="volt"
               [ampUnit]="ampUnit" [voltUnit]="voltUnit"
               [ampStatus]="ampStatus" [voltStatus]="voltStatus"
               [breakerState]="breakerState" [breakerStatus]="breakerStatus"
               [transformerStatus]="transformerStatus"
               transform="translate(100, 250)"></g>
        </svg>`,
    }),
};

export default meta;
type Story = StoryObj<TransformerWidgetComponent>;

export const Normal: Story = {
    args: {
        title: 'Трансформатор Т-1',
        amp: 210,
        volt: 10.3,
        ampUnit: 'А',
        voltUnit: 'кВ',
        ampStatus: 'normal',
        voltStatus: 'normal',
        breakerState: 'closed',
        breakerStatus: 'normal',
        transformerStatus: 'normal',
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
        breakerState: 'open',
        breakerStatus: 'critical',
        transformerStatus: 'critical',
    },
};

export const WithoutTitle: Story = {
    args: {
        amp: 210,
        volt: 10.3,
        ampUnit: 'А',
        voltUnit: 'кВ',
        ampStatus: 'normal',
        voltStatus: 'normal',
        breakerState: 'closed',
        breakerStatus: 'normal',
        transformerStatus: 'normal',
    },
};
