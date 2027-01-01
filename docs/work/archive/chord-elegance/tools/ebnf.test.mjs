/**
 * ebnf.test.mjs — proves the grammar reader reads the notation and reports
 * the faults it exists to find.
 *
 * Run: node --test docs/work/chord-elegance/tools/ebnf.test.mjs
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { CHORD_GRAMMAR, checkGrammar, countForms, readGrammar } from './ebnf.mjs';

const broken = readFileSync(new URL('./fixtures/examination/broken.ebnf', import.meta.url), 'utf8');
const found = (text) => checkGrammar(readGrammar(text)).map((one) => [one.rule, one.name]);

test('a name used and never defined, and a production nothing reaches, are each reported by their own rule', () => {
  assert.deepEqual(found(broken), [['never-defined', 'placement'], ['never-reached', 'orphan']]);
});

test('a production defined twice is reported', () => {
  assert.deepEqual(found('story-file = "a" ;\nstory-file = "b" ;\n'), [['defined-twice', 'story-file']]);
});

test('a problem carries the line of the production it is in', () => {
  assert.equal(checkGrammar(readGrammar(broken))[0].line, 5);
});

test('forms are counted by alternative, by the choices in a round bracket, and through a lone name when asked', () => {
  const grammar = readGrammar(broken);
  assert.equal(countForms(grammar, 'predicate'), 4);
  assert.equal(countForms(grammar, 'statement'), 3);
  assert.equal(countForms(grammar, 'statement', true), 5);
  assert.equal(countForms(grammar, 'no-such-name'), 0);
});

test('text that is not a production is refused with its line', () => {
  assert.throws(() => readGrammar('story-file = "a" ;\n"stray" ;\n'), /line 2: expected a production/);
  assert.throws(() => readGrammar('story-file = "a"\n'), /line 1: 'story-file' has no closing/);
});

test("Chord's own grammar is read whole", () => {
  const text = readFileSync(CHORD_GRAMMAR, 'utf8');
  const names = new Set(readGrammar(text).map((one) => one.name));
  for (const name of ['WORD', 'define-sequence', 'pushing-block', 'compare-op', 'ARTICLE']) assert.ok(names.has(name), name);
});
