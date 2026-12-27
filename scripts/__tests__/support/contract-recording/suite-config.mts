/**
 * suite-config.mts: a package's own vitest config with suite-setup.ts added,
 * so its suite is recorded while it runs (ADR-422 D11, AC-29). Run from the
 * package's folder.
 *
 * Reads CONTRACT_SKIP: a test file to leave out, when a recorder would load a
 * package that file means to replace. It still runs in the normal suite.
 * Owner context: repo-level tests (`scripts/__tests__/contract-recording.test.ts`).
 */
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig, mergeConfig } from 'vitest/config';

export default defineConfig(async (env) => {
  const folder = process.cwd();
  // vite is vitest's dependency and not this repository's, so it is found from there.
  const fromVitest = createRequire(createRequire(import.meta.url).resolve('vitest/package.json'));
  const vite = pathToFileURL(resolve(fromVitest.resolve('vite/package.json'), '../dist/node/index.js')).href;
  const { loadConfigFromFile } = await import(vite);
  const own = await loadConfigFromFile(env, resolve(folder, 'vitest.config.ts'), folder);
  if (!own) throw new Error(`contract recording: no vitest config in ${folder}`);
  return mergeConfig(own.config, {
    root: folder,
    test: {
      setupFiles: [resolve(import.meta.dirname, 'suite-setup.ts')],
      exclude: process.env.CONTRACT_SKIP ? [process.env.CONTRACT_SKIP] : [],
    },
  });
});
