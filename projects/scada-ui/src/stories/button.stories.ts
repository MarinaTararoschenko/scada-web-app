import type { Meta, StoryObj } from '@storybook/angular';
import { ButtonComponent } from '../lib/button/button.component';

const meta: Meta<ButtonComponent> = {
    title: 'Atoms/Button',
    component: ButtonComponent,
    argTypes: {
        variant: {
            control: 'select',
            options: ['primary', 'secondary'],
        },
        disabled: { control: 'boolean' },
        type: {
            control: 'select',
            options: ['button', 'submit'],
        },
    },
    render: (args) => ({
        props: args,
        template: `<ws-button [variant]="variant" [disabled]="disabled" [type]="type">Принять</ws-button>`,
    }),
};

export default meta;
type Story = StoryObj<ButtonComponent>;

export const Primary: Story = {
    args: { variant: 'primary', disabled: false, type: 'button' },
};

export const Secondary: Story = {
    args: { variant: 'secondary', disabled: false, type: 'button' },
};

export const Disabled: Story = {
    args: { variant: 'primary', disabled: true, type: 'button' },
};
