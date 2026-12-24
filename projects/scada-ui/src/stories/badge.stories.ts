import type { Meta, StoryObj } from '@storybook/angular';
import { BadgeComponent } from '../lib/badge/badge.component';

const meta: Meta<BadgeComponent> = {
    title: 'Atoms/Badge',
    component: BadgeComponent,
    argTypes: {
        label: { control: 'text' },
        variant: {
            control: 'select',
            options: ['neutral', 'success', 'warning', 'critical', 'brand'],
        },
    },
};

export default meta;
type Story = StoryObj<BadgeComponent>;

export const Neutral: Story = {
    args: { label: 'Оператор', variant: 'neutral' },
};

export const Success: Story = {
    args: { label: 'Норма', variant: 'success' },
};

export const Warning: Story = {
    args: { label: 'Предупреждение', variant: 'warning' },
};

export const Critical: Story = {
    args: { label: 'Авария', variant: 'critical' },
};

export const Brand: Story = {
    args: { label: 'Авария', variant: 'brand' },
};
