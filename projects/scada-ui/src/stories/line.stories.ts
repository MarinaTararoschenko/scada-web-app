import type { Meta, StoryObj } from '@storybook/angular';
import { LineComponent } from '../lib/svg/line.component';

const meta: Meta<LineComponent> = {
    title: 'SVG/Line',
    component: LineComponent,
    argTypes: {
        x1: { control: 'number' },
        y1: { control: 'number' },
        x2: { control: 'number' },
        y2: { control: 'number' },
        status: {
            control: 'select',
            options: ['normal', 'warning', 'critical', 'disconnected'],
        },
    },
    render: (args) => ({
        props: args,
        template: `<svg viewBox="0 0 200 100" width="200" height="100">
            <g ws-line [x1]="x1" [y1]="y1" [x2]="x2" [y2]="y2" [status]="status"></g>
        </svg>`,
    }),
};

export default meta;
type Story = StoryObj<LineComponent>;

export const Normal: Story = {
    args: { x1: 20, y1: 50, x2: 180, y2: 50, status: 'normal' },
};

export const Critical: Story = {
    args: { x1: 20, y1: 50, x2: 180, y2: 50, status: 'critical' },
};

export const Disconnected: Story = {
    args: { x1: 20, y1: 50, x2: 180, y2: 50, status: 'disconnected' },
};
