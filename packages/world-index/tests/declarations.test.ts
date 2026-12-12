/**
 * declarations.test.ts — what the document publishes about each declared entity.
 *
 * Purpose: pins `declarations[id].scenery` (world-index/5) against a real story
 * compiled by this checkout's compiler. The fact is the author's own `scenery`
 * word on a thing, published so a consumer can tell a passage that describes
 * scenery from one that describes an item without reading the IR's traits.
 *
 * Public interface: none — a vitest suite.
 * Owner context: @sharpee/world-index — the document contract's own tests.
 *
 * REAL PATH: test-stories/lodge is compiled from source here and analyzed by
 * `analyzeStoryIR`, the function the CLI calls; nothing is stubbed.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { compile, type StoryIR } from '@sharpee/chord';
import type { NounExtractorLookup } from '@sharpee/if-domain';
import { nounExtractor as english } from '@sharpee/lang-en-us/nouns';
import { analyzeStoryIR, type StoryCompiler } from '../src/analyze.js';
import { WORLD_INDEX_SCHEMA, type WorldIndexDocument } from '../src/document.js';

/** Repository root, resolved from this file rather than the working directory. */
const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));

/** The lodge test story: two scenery things, five rooms, portable things and two people. */
const LODGE = join(REPO_ROOT, 'test-stories/lodge/lodge.story');

const lookup: NounExtractorLookup = () => ({ found: true, extractor: english });

/** The real compile, refusing a story the gates refuse. */
const compileFile: StoryCompiler = (storyPath) => {
  const result = compile(readFileSync(storyPath, 'utf8'));
  if (!result.ok) throw new Error(`lodge no longer compiles: ${result.diagnostics.map((d) => d.code).join(', ')}`);
  return result.ir as StoryIR;
};

/** Lodge's analysis, which must be a success document. */
function lodge(): WorldIndexDocument {
  const response = analyzeStoryIR(LODGE, 'test', lookup, compileFile);
  if (!response.ok) throw new Error(`lodge was not analyzed: ${response.failure.message}`);
  return response;
}

describe('declarations publish which things are scenery (world-index/5)', () => {
  it('carries the schema the field arrived with', () => {
    expect(WORLD_INDEX_SCHEMA).toBe('world-index/5');
    expect(lodge().schema).toBe('world-index/5');
  });

  it('says true for exactly the things the author declared as scenery', () => {
    const { declarations } = lodge();
    const scenery = Object.entries(declarations)
      .filter(([, declared]) => declared.scenery)
      .map(([id]) => id);

    // Lodge's source: `create the notice … a thing, singular, scenery, readable`
    // and `create the valve … a thing, singular, scenery`. Nothing else.
    expect(scenery.sort()).toEqual(['notice', 'valve']);
  });

  it('says false for a portable thing, a container, a person and a room', () => {
    const { declarations } = lodge();

    expect(declarations['brandy'].scenery).toBe(false);
    expect(declarations['strongbox'].scenery).toBe(false);
    expect(declarations['warden'].scenery).toBe(false);
    // A room is not scenery: it is recognisable by `room` being itself.
    expect(declarations['hall'].scenery).toBe(false);
    expect(declarations['hall'].room).toBe('hall');
  });

  it('carries the field on every declaration, as a boolean', () => {
    const { declarations } = lodge();

    expect(Object.keys(declarations).length).toBeGreaterThan(0);
    for (const declared of Object.values(declarations)) {
      expect(typeof declared.scenery).toBe('boolean');
    }
  });
});
