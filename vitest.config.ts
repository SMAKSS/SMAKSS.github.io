import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

/**
 * Vitest configuration for unit and service tests.
 */
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
    },
    environmentOptions: {
      jsdom: {
        url: 'http://localhost',
      },
    },
    // Let jsdom provide browser storage when Node exposes its own implementation.
    execArgv: process.allowedNodeEnvironmentFlags.has('--no-experimental-webstorage')
      ? ['--no-experimental-webstorage']
      : [],
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
