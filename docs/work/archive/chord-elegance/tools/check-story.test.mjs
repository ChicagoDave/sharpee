/**
 * check-story.test.mjs — proves the checker passes a finished story and
 * reports each planted defect by its own rule, through the real `./sharpee`.
 *
 * Run: node --test docs/work/chord-elegance/tools/*.test.mjs
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { checkStory } from './check-story.mjs';
import { HERE, SMALL, rulesOf, withCopy } from './lamp-loft.mjs';

test('a finished story passes', () => {
  const { counts, problems } = checkStory(path.join(HERE, 'fixtures/lamp-loft'), SMALL);
  assert.deepEqual(problems, []);
  assert.deepEqual([counts.rooms, counts.people, counts.objects, counts.puzzles], [2, 1, 1, 1]);
});

for (const [name, rule, change] of [
  ['a manifest card that is not in the tree', 'puzzle-card', ({ edit }) => edit('.puzzles.json', '"windy"', '"nowhere"')],
  ['a puzzle with no wrong attempt', 'puzzle-wrong', ({ edit }) => edit('.puzzles.json', '["windy"]', '[]')],
  ['a solving card that claims no state', 'puzzle-solve', ({ edit, tree }) => { edit('.play', '  = the lamp is lit\n', ''); tree(); }],
  ['a solving card off the main line', 'puzzle-solve', ({ edit, tree }) => {
    edit('.play', '    + The wind takes the flame\n', '    + The wind takes the flame\n    = the lamp is unlit\n');
    edit('.puzzles.json', '"solve": "lit"', '"solve": "windy"');
    tree();
  }],
  ['an ending that is never reached', 'ending', ({ edit }) => edit('.puzzles.json', '"loft-lit"', '"loft-burnt"')],
  ['a decision record named in the story', 'adr-reference', ({ edit }) => edit('.story', 'create the Yard', '## As ADR-100 says.\n\ncreate the Yard')],
  ['a friction entry with no first attempt', 'friction', ({ edit }) => edit('.friction.md', 'Kind: read-well', 'Kind: said-awkwardly')],
  ['a friction entry of no known kind', 'friction', ({ edit }) => edit('.friction.md', 'Kind: read-well', 'Kind: annoying')],
  ['an intent file changed after the first compile', 'intent', ({ edit }) => edit('.intent.md', 'windy yard', 'calm yard')],
  ['a story that does not compile', 'compile', ({ edit }) => edit('.story', 'must be in the Loft: too-windy', 'must be in the Loft: not-declared')],
  ['a failing test tree', 'test', ({ edit, tree }) => { edit('.play', '+ yellow light', '+ purple light'); tree(); }],
  ['a missing friction log', 'files', ({ dir }) => rmSync(path.join(dir, 'lamp-loft.friction.md'))],
]) {
  test(`${name} is reported as [${rule}]`, () => {
    withCopy(change, (dir) => assert.deepEqual(rulesOf(dir), [rule]));
  });
}
