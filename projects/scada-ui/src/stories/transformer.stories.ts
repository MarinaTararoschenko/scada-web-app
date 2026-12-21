import type { Meta, StoryObj } from '@storybook/angular';
import { TransformerComponent } from '../lib/svg/transformer.component';

const meta: Meta<TransformerComponent> = {
    title: 'SVG/Transformer',
    component: TransformerComponent,
    argTypes: {
        cx: { control: 'number' },
        cy: { control: 'number' },
        r: { control: 'number' },
        gap: { control: 'number' },
        status: {
            control: 'select',
            options: ['normal', 'warning', 'critical', 'disconnected'],
        },
    },
    render: (args) => ({
        props: args,
        template: `<svg viewBox="0 0 200 250" width="200" height="250">
            <g ws-transformer [cx]="cx" [cy]="cy" [r]="r" [gap]="gap" [status]="status"></g>
        </svg>`,
    }),
};

export default meta;
type Story = StoryObj<TransformerComponent>;

export const Normal: Story = {
    args: { cx: 100, cy: 200, r: 25, gap: 16, status: 'normal' },
};

export const Critical: Story = {
    args: { cx: 100, cy: 200, r: 25, gap: 16, status: 'critical' },
};
