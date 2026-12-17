/**
 * prose.test.ts — each passage's thing and firing clause, read from the
 * compiler's phrase uses (ADR-415 D9).
 *
 * REAL path: `test-stories/stationer/` read from disk, its fragments included,
 * compiled by the real compiler.
 *
 * Public interface: test suite only.
 * Owner context: @sharpee/world-index tests.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile, type StoryIR } from '@sharpee/chord';
import { beforeAll, describe, expect, it } from 'vitest';
import { collectProse, type ProseSite } from '../src/prose.js';
import { compileSource } from './corpus.js';

const DIR = fileURLToPath(new URL('../../../test-stories/stationer', import.meta.url));
const read = (file: string): string => readFileSync(resolve(DIR, file), 'utf8');

function stationer(): StoryIR {
  const result = compile(read('stationer.story'), { importResolver: read });
  if (!result.ok) throw new Error(result.diagnostics.map((d) => `${d.span.line} ${d.message}`).join('; '));
  return result.ir;
}

/** A passage as `[thing, firing clause]`. */
type Attributed = [string | null, string | null];

describe('the stationer story’s passages', () => {
  let sites: Map<string, ProseSite>;
  beforeAll(() => {
    sites = new Map(collectProse(stationer()).map((site) => [site.key, site]));
  });

  const attributed = (key: string): Attributed | undefined => {
    const site = sites.get(key);
    return site && [site.owner, site.firedBy];
  };

  it.each<[string, Attributed]>([
    // A thing's clauses: `on`, `after`, and a topic.
    ['post-slip', ['post-slip', 'on reading']],
    ['price-list.price-note', ['price-list', 'on reading']],
    ['till.price-note', ['till', 'after examining']],
    ['nib-talk', ['mr-pell', 'topic']],
    // A line in an action's definition, and in a clause of the story's own.
    ['need-stamp', [null, 'action stamping']],
    ['till-bell', [null, 'on every-turn']],
    // A thing's exit: in its block, with no clause.
    ['door-shut', ['shop', null]],
    // Named by the header alone.
    ['shop-blurb', [null, null]],
    // Named by no line: the thing comes from the key's prefix.
    ['yard.entered', ['yard', null]],
    ['shelf-smell', [null, null]],
  ])('%s', (key, expected) => {
    expect(attributed(key)).toEqual(expected);
  });

  it('keeps the descriptions and the first-visit text with their things', () => {
    expect(sites.get('till.description')).toMatchObject({ kind: 'description', owner: 'till', firedBy: null });
    expect(sites.get('shop.initial-description')).toMatchObject({ kind: 'first-visit', owner: 'shop', firedBy: null });
  });
});

describe('a passage named first where nothing owns it', () => {
  const STORY = `story
  title: Verse
  authors:
    T
  id: verse
  story-version: 0.0.1
  prologue: verse

create the Hall
  a room

  A hall.

create the notice
  a thing, singular
  in the Hall

  A notice.

  on the player reading
    phrase verse
  end on

create Alex
  a person
  playable
  starts in the Hall

before the game starts
  change the player to Alex
end before

define phrase verse
  Roses are red.
end phrase
`;

  it('takes the line that has a thing and a clause', () => {
    const site = collectProse(compileSource(STORY)).find((s) => s.key === 'verse');
    expect([site?.owner, site?.firedBy]).toEqual(['notice', 'on reading']);
  });
});
