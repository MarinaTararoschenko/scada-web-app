import type { Meta, StoryObj } from '@storybook/angular';
import { TagLabelComponent } from '../lib/svg/tag-label.component';

const meta: Meta<TagLabelComponent> = {
    title: 'SVG/TagLabel',
    component: TagLabelComponent,
    argTypes: {
        label: { control: 'text' },
        value: { control: 'text' },
        status: {
            control: 'select',
            options: ['normal', 'warning', 'critical', 'disconnected'],
        },
        x: { control: 'number' },
        y: { control: 'number' },
        anchor: {
            control: 'select',
            options: ['start', 'middle', 'end'],
        },
    },
    render: (args) => ({
        props: args,
        template: `<svg viewBox="0 0 300 100" width="300" height="100">
            <g ws-tag-label [label]="label" [value]="value" [status]="status"
               [x]="x" [y]="y" [anchor]="anchor"></g>
        </svg>`,
    }),
};

export default meta;
type Story = StoryObj<TagLabelComponent>;

export const ValueOnly: Story = {
    args: { value: '210 A', x: 150, y: 50, anchor: 'middle' },
};

export const WithLabel: Story = {
    args: { label: 'Ток', value: '210 A', x: 150, y: 50, anchor: 'middle' },
};

export const Critical: Story = {
    args: { value: '310 A', status: 'critical', x: 150, y: 50, anchor: 'middle' },
};
