import type { Meta, StoryObj } from '@storybook/angular';
import { StatusBadgeComponent } from '../lib/status-badge/status-badge.component';

const meta: Meta<StatusBadgeComponent> = {
    title: 'Atoms/StatusBadge',
    component: StatusBadgeComponent,
    argTypes: {
        status: {
            control: 'select',
            options: ['normal', 'warning', 'critical', 'disconnected'],
        },
        label: { control: 'text' },
    },
};

export default meta;
type Story = StoryObj<StatusBadgeComponent>;

export const Normal: Story = {
    args: { status: 'normal', label: 'НОРМА' },
};

export const Warning: Story = {
    args: { status: 'warning', label: 'ПРЕДУПРЕЖДЕНИЕ' },
};

export const Critical: Story = {
    args: { status: 'critical', label: 'КРИТИЧЕСКАЯ' },
};

export const Disconnected: Story = {
    args: { status: 'disconnected', label: 'ПРОШЛА' },
};

export const NoLabel: Story = {
    args: { status: 'normal' },
};
