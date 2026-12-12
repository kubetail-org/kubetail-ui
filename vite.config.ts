/// <reference types="vitest/config" />
import { resolve } from 'path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { glob } from 'glob';
import autoExternal from 'rollup-plugin-auto-external';
import copy from 'rollup-plugin-copy';
import Unfonts from 'unplugin-fonts/vite';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    Unfonts({
      fontsource: {
        families: [
          {
            name: 'Roboto-Flex',
            variable: true,
          },
        ],
      },
    }),
  ],
  resolve: {
    tsconfigPaths: true,
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
    },
  },
  build: {
    sourcemap: true,
    cssCodeSplit: true,
    cssMinify: false,
    lib: {
      entry: [
        resolve(import.meta.dirname, 'src/index.ts'),
        resolve(import.meta.dirname, 'src/index.css'),
        ...glob.sync(resolve(import.meta.dirname, 'src/elements/**/*.tsx'), {
          ignore: ['**/*.test.tsx', '**/*.stories.tsx'],
        }),
      ],
      name: 'kubetail-ui',
      formats: ['es', 'cjs'],
    },
    rolldownOptions: {
      plugins: [
        autoExternal(),
        copy({
          targets: [
            {
              src: 'src/index.css',
              dest: 'dist',
              rename: 'index.css',
            },
            {
              src: 'src/themes/*.css',
              dest: 'dist/themes',
            },
          ],
          // ensure it runs after everything is written
          hook: 'writeBundle',
        }),
      ],
      external: [/^@base-ui\/react($|\/)/, 'react', 'react-dom', 'react/jsx-runtime'],
      output: {
        // Preserve the directory structure
        preserveModules: true,
        preserveModulesRoot: 'src',
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
