import path from 'node:path';
import { defineConfig } from 'vitest/config';

// Unit tests only: the Playwright specs (tests/visual) run through
// `npm run test:visual`. The alias mirrors vite.config.ts.
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
});
