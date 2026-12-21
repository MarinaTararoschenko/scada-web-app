import type { Meta, StoryObj } from '@storybook/angular';
import { BreakerComponent } from '../lib/svg/breaker.component';

const meta: Meta<BreakerComponent> = {
    title: 'SVG/Breaker',
    component: BreakerComponent,
    argTypes: {
        cx: { control: 'number' },
        cy: { control: 'number' },
        r: { control: 'number' },
        length: { control: 'number' },
        state: {
            control: 'select',
            options: ['open', 'closed'],
        },
        status: {
            control: 'select',
            options: ['normal', 'warning', 'critical', 'disconnected'],
        },
    },
    render: (args) => ({
        props: args,
        template: `<svg viewBox="0 0 200 200" width="200" height="200">
            <g ws-breaker [cx]="cx" [cy]="cy" [r]="r" [length]="length"
               [state]="state" [status]="status"></g>
        </svg>`,
    }),
};

export default meta;
type Story = StoryObj<BreakerComponent>;

export const Closed: Story = {
    args: { cx: 100, cy: 150, r: 4, length: 30, state: 'closed', status: 'normal' },
};

export const Open: Story = {
    args: { cx: 100, cy: 150, r: 4, length: 30, state: 'open', status: 'critical' },
};
