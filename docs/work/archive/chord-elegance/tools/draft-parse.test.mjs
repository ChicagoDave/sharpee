/**
 * draft-parse.test.mjs — proves the reader of draft Chord refuses what the
 * grammar it is given does not have, and reports an example that does not
 * show the form its row names.
 *
 * Run: node --test docs/work/chord-elegance/tools/draft-parse.test.mjs
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { checkExamples, checkStory, compileGrammar, readText } from './draft-parse.mjs';
import { readWalk } from './ledger.mjs';

const file = readFileSync(new URL('../examination/reduced/reduced-chord.ebnf', import.meta.url), 'utf8');
const draft = compileGrammar(file);
const box = (lines) => `create a box\n  a thing\n${lines}\n`;
const reads = (text, grammar = draft) => readText(grammar, text).ok;

/** Take one thing out of the draft: the text must be there to be taken. */
const without = (words, instead = '') => { assert.ok(file.includes(words), words); return compileGrammar(file.replace(words, instead)); };

test('a block of the draft is read, and the forms it uses are named', () => {
  const read = readText(draft, box('  on the player taking while it is shut\n    refuse box-shut'));
  assert.equal(read.ok, true);
  for (const form of ['create', 'on-clause', 'actor', 'condition', 'statement']) assert.ok(read.used.has(form), form);
  assert.ok(!read.used.has('goal-block'));
});

test('each 4.5.0 form a ruling took away is refused, on its line', () => {
  const gone = {
    'must … : key': [box('  on the player taking\n    the player must have the key: no-key'), 4],
    'refuse when': [box('  on the player taking\n    refuse when it is shut: box-shut'), 4],
    'an end line': [box('  on the player taking\n    refuse box-shut\n  end on'), 5],
    'then asks': ['define topics for Bo\n  about "x":\n    then asks why\n', 3],
    feels: [box('  feels wary of Hale'), 3],
    protects: [box('  protects Josiah'), 3],
    'honor before': [box('  honor before anyone'), 3],
    'an otherwise row': [box('  position\n    otherwise: the Hatch'), 4],
    'a bracketed list': [box('  patrol with route [the Hall, the Yard]'), 3],
    'refuse without': ['define action petting\n  grammar\n    pet the animal\n  refuse without animal: pet-what\n', 4],
  };
  for (const [name, [text, line]] of Object.entries(gone)) {
    const read = readText(draft, text);
    assert.deepEqual([name, read.ok, read.line], [name, false, line]);
  }
});

test('each hole the walk found is found again when it is put back', () => {
  const holes = [
    ['             | "deadly" ":" phrase-key NL\n             | phrase-override', '             | phrase-override', 'create the Tilting Floe\n  a room\n  deadly: floe-turns\n'],
    [' | "&" ;', ' ;', 'create the Sandler & Sons\n  a thing, plural\n'],
    ['"in" name-ref-list', '"in" name { "," name } "and" name', box('  in the Hall and the Yard and the Tower')],
  ];
  for (const [words, instead, text] of holes) {
    assert.equal(reads(text), true, text);
    assert.equal(reads(text, without(words, instead)), false, text);
  }
});

test('a place said with `on` is a form of its own, and is not taken for the name of a state', () => {
  const hook = box('  on the player taking while the gown is on the hook\n    refuse no');
  assert.equal(reads(hook), true);
  assert.equal(reads(hook, without('                              | "on" name\n')), false);
  assert.equal(reads(box('  on the player taking while the radio is on\n    refuse no')), true);
});

test('a walk is told of an example that is not read, and of a form its example does not use', () => {
  const walk = (form, line) => readWalk(`### L1 — Boxes\n- Carried by: \`${form}\`\n- Example:\n\`\`\`chord\n${box(line)}\`\`\`\n`);
  assert.deepEqual(checkExamples(walk('create', '  holds 3'), draft), []);
  assert.deepEqual(checkExamples(walk('goal-block', '  holds 3'), draft).map((one) => [one.rule, one.at]), [['form-not-shown', 'L1']]);
  assert.deepEqual(checkExamples(walk('create', '  protects Josiah'), draft).map((one) => [one.rule, one.at]), [['not-read', 'L1']]);
});

test('a story is read block by block, and a fault is given its line in the file', () => {
  const { blocks, problems } = checkStory(`${box('  holds 3')}\n## a note\n${box('  protects Josiah')}`, draft);
  assert.equal(blocks, 2);
  assert.deepEqual(problems.map((one) => [one.rule, one.at]), [['not-read', 'line 8']]);
});
