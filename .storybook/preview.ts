import { withThemeByClassName } from '@storybook/addon-themes';
import type { Preview } from '@storybook/react-vite';

import '../tailwind.css';
// The Kubetail Desktop theme, imported after the default as an app would.
import '../src/themes/desktop.css';
import 'unfonts.css';
import colors from 'tailwindcss/colors';

const preview: Preview = {
  parameters: {
    // 📘 Enable dynamic source extraction for all stories:
    docs: {
      source: {
        type: 'dynamic',
      },
    },

    backgrounds: {
      options: {
        light: {
          name: 'light',
          value: colors.white,
        },

        dark: {
          name: 'dark',
          value: colors.neutral[800],
        },
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    options: {
      storySort: {
        method: 'alphabetical',
        order: ['Introduction', 'Design System', ['Colors', 'Typography', 'Styles'], 'Elements', ['Overview', '*']],
        locales: 'en-US',
      },
    },
  },

  decorators: [
    withThemeByClassName({
      themes: {
        // nameOfTheme: 'classNameForTheme',
        light: '',
        dark: 'dark',
      },
      defaultTheme: 'light',
    }),
  ],

  initialGlobals: {
    backgrounds: {
      value: 'white',
    },
  },
};

export default preview;
