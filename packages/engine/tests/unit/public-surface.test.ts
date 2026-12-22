/**
 * The package's public surface is pinned by name (ADR-342 D5): the export
 * set of `src/index.ts`, resolved through the TypeScript checker so
 * type-only exports count, equals the contract ADR-342 D1 lists. A name
 * that appears or disappears fails here by name, and `index.ts` carries
 * no `export *` (ADR-342 D4), so a module added under `src/` stays
 * internal until someone adds it to the list — and to this fixture.
 *
 * The checker is TypeScript 7.1's, reached through `typescript/sync`. The
 * bare `typescript` import holds no compiler API from 7.0 on.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { API } from 'typescript/sync';

const PACKAGE_ROOT = join(__dirname, '..', '..');
const ENTRY = join(PACKAGE_ROOT, 'src', 'index.ts');

/** ADR-342 D1 (as amended by ADR-343, Amendment A2, and ADR-390 D2): the contract, one name at a time. */
const CONTRACT = [
  // The facade
  'GameEngine',
  'EngineConfig',
  'DEFAULT_TEXT_CAPABILITIES',
  'Player', // ADR-390 D2: the session's player role
  // What a story author writes against
  'Story',
  'StoryConfig',
  'StoryWithEvents',
  'validateStoryConfig',
  'CustomVocabulary',
  'StoryEngine',
  'NarrativeConfig',
  'ParsedCommandTransformer',
  'InputModeHandler',
  'SharedDataKeys',
  // What a turn hands back
  'GameContext',
  'TurnResult',
  // The turn as a named list (ADR-334)
  'TURN_STAGES',
  'META_STAGES',
  'SHARED_STAGES',
  'TurnStage',
  // Services a host or a test drives directly
  'CommandExecutor',
  'createCommandExecutor',
  'EngineRandomService',
  'SaveRestoreService',
  'ISaveRestoreStateProvider',
  'SAVE_FORMAT_VERSION',
  // Plugins
  'ActorTurnPlugin',
  'ACTOR_TURN_PLUGIN_ID',
  // Seams another package calls by name
  'phrasebookTemplateKey',
  'PhrasebookResolution',
  'lintUnusedSnippetEntries',
].sort();

/** The export names of `src/index.ts` as the checker sees them, sorted. */
function exportedNames(): string[] {
  const api = new API({ cwd: PACKAGE_ROOT });
  try {
    const parsed = api.parseConfigFile(join(PACKAGE_ROOT, 'tsconfig.json'));
    if (parsed.errors.length > 0) throw new Error(`tsconfig.json did not parse: ${parsed.errors[0].text}`);
    const program = api.createProgram([ENTRY], { ...parsed.options, noEmit: true });
    try {
      if (!program.getSourceFile(ENTRY)) throw new Error(`no source file for ${ENTRY}`);
      const checker = program.getProject().checker;
      const moduleSymbol = checker.getSymbolOfSourceFile(ENTRY);
      if (!moduleSymbol) throw new Error(`no module symbol for ${ENTRY}`);
      return checker.getExportsOfModule(moduleSymbol).map((s) => s.name).sort();
    } finally {
      program.dispose();
    }
  } finally {
    api.close();
  }
}

describe('the engine package contract (ADR-342)', () => {
  it('index.ts carries no export * (D4)', () => {
    const text = readFileSync(ENTRY, 'utf-8');
    const wildcards = text.split('\n').filter((line) => /^\s*export\s+\*/.test(line));
    expect(wildcards).toEqual([]);
  });

  it('exports exactly the names ADR-342 D1 lists (D5)', () => {
    const names = exportedNames();
    const unexpected = names.filter((n) => !CONTRACT.includes(n));
    const missing = CONTRACT.filter((n) => !names.includes(n));
    expect({ unexpected, missing }).toEqual({ unexpected: [], missing: [] });
    expect(names).toEqual(CONTRACT);
  });
});
