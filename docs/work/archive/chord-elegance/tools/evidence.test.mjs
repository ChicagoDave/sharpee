/**
 * evidence.test.mjs — proves the evidence checker reports a quote the probe
 * does not print and a citation the source does not bear out, each by its own
 * rule. The probe is the committed `lamp-loft` story, played by the real
 * `./sharpee` through write-tree.mjs; nothing stands in for either.
 *
 * Run: node --test docs/work/chord-elegance/tools/evidence.test.mjs
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkProbes, checkSources, readEvidence } from './evidence.mjs';
import { withCopy } from './lamp-loft.mjs';

const FIXTURES = fileURLToPath(new URL('./fixtures', import.meta.url));
const document = readFileSync(new URL('./fixtures/examination/evidence.md', import.meta.url), 'utf8');
const plant = (from, to) => { assert.ok(document.includes(from), from); return readEvidence(document.replace(from, to)); };
const rules = (problems) => problems.map((one) => one.rule);
const sourceRules = (from, to) => rules(checkSources(plant(from, to).sources));
const probeRules = (from, to) => rules(checkProbes(plant(from, to).probes, FIXTURES));

test('a document is read into its citations, with the turns a play block quotes', () => {
  const { sources, probes } = readEvidence(document);
  assert.deepEqual(sources.map((one) => [one.line, one.from, one.to, one.words ?? null]), [[3, 10, 14, null], [4, 13, 13, 'below a loft ladder'], [6, 26, 28, null]]);
  assert.deepEqual(probes.map((one) => [one.probe, one.words ?? null]), [['lamp-loft', 'The wind takes the flame.'], ['lamp-loft', null]]);
  assert.deepEqual(probes[1].turns.map((one) => [one.command, one.lines.length]), [[null, 1], ['take lamp', 1], ['light lamp', 1]]);
});

test('a document whose quotes are all borne out passes', () => {
  const { sources, probes } = readEvidence(document);
  assert.deepEqual(checkSources(sources), []);
  assert.deepEqual(checkProbes(probes, FIXTURES), []);
});

test('a quote the run does not print is reported', () => {
  assert.deepEqual(probeRules('prints `The wind takes the flame.`', 'prints `The rain takes the flame.`'), ['probe-quote']);
  assert.deepEqual(probeRules('Marta laughs.', 'Marta weeps.'), ['probe-quote']);
});

test('a quote printed on another turn than the one it is put under is reported', () => {
  assert.deepEqual(probeRules('> take lamp\nTaken', '> take lamp\nThe loft fills with yellow light'), ['probe-quote']);
});

test('a command the script never gives is reported', () => {
  assert.deepEqual(probeRules('> take lamp', '> eat lamp'), ['probe-quote']);
});

test('a probe that does not exist is reported', () => {
  assert.deepEqual(probeRules('`probes/lamp-loft`', '`probes/bell-tower`'), ['no-probe']);
});

test('a probe is played again, so a story that has changed no longer bears its quotes out', () => {
  withCopy(({ edit }) => edit('.story', 'Marta laughs.', 'Marta sings.'), (dir) => {
    assert.deepEqual(rules(checkProbes(readEvidence(document).probes, dir.replace(/\/lamp-loft$/, ''))), ['probe-quote']);
  });
});

test('a story the compiler refuses is quoted by what the compiler says', () => {
  withCopy(({ edit }) => edit('.story', 'must be in the Loft: too-windy', 'must be in the Cellar: too-windy'), (dir) => {
    const root = dir.replace(/\/lamp-loft$/, '');
    const asked = (words) => rules(checkProbes([{ line: 1, probe: 'lamp-loft', words }], root));
    assert.deepEqual(asked('Cellar'), []);
    assert.deepEqual(asked('yellow light'), ['probe-quote']);
  });
});

test('a cited line past the end of its file is reported', () => {
  assert.deepEqual(sourceRules('lamp-loft.story:13`', 'lamp-loft.story:1300`'), ['no-line']);
});

test('a quoted line that differs from its source is reported, in a sentence and in a block', () => {
  assert.deepEqual(sourceRules('reads `below a loft ladder`', 'reads `above a loft ladder`'), ['source-quote']);
  assert.deepEqual(sourceRules('  the lamp must be in the Loft', '  the lamp must be in the Yard'), ['source-quote']);
});

test('a cited file that does not exist is reported', () => {
  assert.deepEqual(sourceRules('lamp-loft.story:10-14', 'lamp-shed.story:10-14'), ['no-file']);
});

test('a code block with no end is refused with its line', () => {
  assert.throws(() => readEvidence('text\n```play lamp-loft\n> look\n'), /line 2: the code block has no end/);
});
