/**
 * vitest.config.ts — the editor bridge's test setup.
 *
 * Purpose: the bridge's services are tested as they run: a test builds the
 *   bundle with build.mjs, starts the real process under Node, and reads
 *   what it writes. `@chord` points at the compiler's source, as build.mjs's
 *   alias does, for the types and for answers a test works out itself.
 * Owner context: tools/ide — the editor bridge.
 */

import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { '@chord': resolve(__dirname, '../../../packages/chord/src') },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
