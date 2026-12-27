/**
 * suite-config.mts: a package's own vitest config with suite-setup.ts added.
 * Run from the package's folder with CENSUS_PACKAGE set to that folder.
 * Owner context: docs/work/language-tab/census (ADR-422 Phase 1; not shipped).
 */
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { defineConfig, mergeConfig } from 'vitest/config';

export default defineConfig(async (env) => {
  const folder = process.env.CENSUS_PACKAGE;
  if (!folder) throw new Error('census: CENSUS_PACKAGE is not set');
  // vite is vitest's dependency, not this repository's, so it is found from there.
  const fromVitest = createRequire(createRequire(import.meta.url).resolve('vitest/package.json'));
  const vite = pathToFileURL(resolve(fromVitest.resolve('vite/package.json'), '../dist/node/index.js')).href;
  const { loadConfigFromFile } = await import(vite);
  const own = await loadConfigFromFile(env, resolve(folder, 'vitest.config.ts'), folder);
  if (!own) throw new Error(`census: no vitest config in ${folder}`);
  return mergeConfig(own.config, {
    root: folder,
    test: { setupFiles: [resolve(import.meta.dirname, 'suite-setup.ts')], maxWorkers: Number(process.env.CENSUS_WORKERS ?? 4), minWorkers: 1 },
  });
});
