import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { workspaceAliases } from '../../vitest.shared';

export default defineConfig({
  resolve: { alias: workspaceAliases() },
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    exclude: ['**/node_modules/**', '**/dist/**'],
    env: {
      // The test stories whose seeded copies the compiler must refuse
      // (`tests/browser-classes.test.ts`). Declared here so the test never
      // walks up from its own file.
      SHARPEE_TEST_STORIES: resolve(__dirname, '../../test-stories'),
    },
  },
});
