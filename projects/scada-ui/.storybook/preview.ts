import type { Preview } from '@storybook/angular';

const preview: Preview = {
    tags: ['autodocs'],
    parameters: {
        backgrounds: { disable: true },
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i,
            },
        },
    },
};

export default preview;
