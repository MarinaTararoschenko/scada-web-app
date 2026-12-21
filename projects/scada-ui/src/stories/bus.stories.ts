import type { Meta, StoryObj } from '@storybook/angular';
import { BusComponent } from '../lib/svg/bus.component';

const meta: Meta<BusComponent> = {
    title: 'SVG/Bus',
    component: BusComponent,
    argTypes: {
        x1: { control: 'number' },
        y1: { control: 'number' },
        x2: { control: 'number' },
        y2: { control: 'number' },
        label: { control: 'text' },
        labelX: { control: 'number' },
        labelY: { control: 'number' },
        labelTransform: { control: 'text' },
    },
    render: (args) => ({
        props: args,
        template: `<svg viewBox="0 0 300 300" width="300" height="300">
            <g ws-bus [x1]="x1" [y1]="y1" [x2]="x2" [y2]="y2"
               [label]="label" [labelX]="labelX" [labelY]="labelY" [labelTransform]="labelTransform"></g>
        </svg>`,
    }),
};

export default meta;
type Story = StoryObj<BusComponent>;

export const Vertical: Story = {
    args: {
        x1: 100, y1: 30, x2: 100, y2: 250,
        label: 'Шина 10кВ', labelX: 70, labelY: 140,
        labelTransform: 'rotate(-90 70,140)',
    },
};

export const WithoutLabel: Story = {
    args: { x1: 100, y1: 30, x2: 100, y2: 250 },
};
