/**
 * coverage.test.mjs — proves the coverage checker reports a feature left out,
 * a line without its form and a turn that does not print the words, each by
 * its own rule, and the other ways the document can be wrong. The story is
 * the committed `lamp-loft`, played by the real `./sharpee`; nothing stands
 * in for either.
 *
 * Run: node --test docs/work/chord-elegance/tools/coverage.test.mjs
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkLines, checkTable, checkTurns, checkUnused, findsRow, playStories, readCoverage, rowForms } from './coverage.mjs';
import { MAP } from './forms.mjs';

const FIXTURES = fileURLToPath(new URL('./fixtures', import.meta.url));
const document = readFileSync(new URL('./fixtures/examination/coverage.md', import.meta.url), 'utf8');
const finds = findsRow(JSON.parse(readFileSync(MAP, 'utf8')).forms, rowForms());
const features = [
  ['L1', 'The story header', 'changed'], ['L2', 'The one-line story header', 'removed'], ['L27', 'Names with no article', 'changed'],
  ['L32', 'Where a person starts', 'in force'], ['L55', 'Lamps', 'changed'], ['L58', 'Fighting', 'in force'],
].map(([id, name, state]) => ({ id, name, state }));
const stories = [
  { id: 'e072-ghost-of-the-galleon', genre: 'pirates' }, { id: 'e071-port-of-honest-thieves', genre: 'pirates' },
  { id: 'e053-snow-school', genre: 'amish' }, { id: 'e001-surveyors-chest', genre: 'treasure-hunt' },
];
const plant = (from, to) => { assert.ok(document.includes(from), from); return readCoverage(document.replace(from, to)); };
const found = (problems) => problems.map((one) => `${one.rule} ${one.at}`);
const table = (coverage) => found(checkTable(coverage, features, stories));

test('a document is read into its rows and its two lists', () => {
  const { shown, gaps } = readCoverage(document);
  assert.deepEqual(shown.map((one) => [one.id, one.place.line, one.command]), [['L1', 1, '(opening)'], ['L55', 21, 'light lamp'], ['L32', 43, null]]);
  assert.deepEqual(gaps.map((one) => [one.id, one.list, one.place?.line ?? null, one.premise]), [['L58', 'unused', null, 'e072-ghost-of-the-galleon'], ['L27', 'unseen', 35, 'e053-snow-school']]);
});

test('a sound document passes every check', async () => {
  const coverage = readCoverage(document);
  assert.deepEqual(checkTable(coverage, features, stories), []);
  assert.deepEqual(checkLines(coverage, finds, FIXTURES), []);
  assert.deepEqual(checkUnused(coverage, finds, FIXTURES), []);
  assert.deepEqual(checkTurns(coverage, await playStories(['lamp-loft'], FIXTURES)), []);
});

test('a feature left out is reported, and so is one written twice', () => {
  assert.deepEqual(table(plant('- L58 — Fighting', '- Fighting')), ['left-out L58']);
  assert.deepEqual(table(plant('- L58 — Fighting.', '- L55 — Lamps.')), ['twice L55', 'left-out L58']);
});

test('a row the ledger does not have in force, or calls something else, is reported', () => {
  assert.deepEqual(table(plant('| L32 | Where a person starts', '| L2 | The one-line story header')), ['left-out L32', 'unknown-row L2']);
  assert.deepEqual(table(plant('| L55 | Lamps', '| L55 | Lanterns')), ['name L55']);
});

test('a form only the platform uses needs no row, and one written for it is reported', () => {
  const marked = features.map((one) => (one.id === 'L58' ? { ...one, state: 'platform' } : one));
  assert.deepEqual(found(checkTable(readCoverage(document), marked, stories)), ['unknown-row L58']);
  assert.deepEqual(found(checkTable(plant('- L58 — Fighting', '- Fighting'), marked, stories)), []);
});

test('a gap needs a premise of a genre with no story, one to a genre', () => {
  assert.deepEqual(table(plant('e053-snow-school', 'e001-surveyors-chest')), ['premise L27']);
  assert.deepEqual(table(plant('e053-snow-school', 'e071-port-of-honest-thieves')), ['premise pirates']);
  assert.deepEqual(table(plant(' `lamp-loft/lamp-loft.story:35`.', '')), ['no-place L27']);
});

test('a line without the form, and a line that is not there, are reported', () => {
  const lines = (from, to) => found(checkLines(plant(from, to), finds, FIXTURES));
  assert.deepEqual(lines('lamp-loft.story:21', 'lamp-loft.story:35'), ['no-form L55']);
  assert.deepEqual(lines('lamp-loft.story:21', 'lamp-loft.story:900'), ['no-line L55']);
  assert.deepEqual(lines('lamp-loft/lamp-loft.story:21', 'lamp-loft/attic.chord:22'), ['no-line L55']);
});

test('a feature listed as unused that a story uses is reported', () => {
  const coverage = plant('- L58 — Fighting', '- L69 — Doors');
  assert.deepEqual(checkUnused(coverage, finds, FIXTURES), []);
  assert.deepEqual(found(checkUnused(plant('- L58 — Fighting', '- L60 — Exits'), finds, FIXTURES)), ['used-after-all L60']);
});

test('a turn that does not print the words, and a turn never played, are reported', async () => {
  const played = await playStories(['lamp-loft'], FIXTURES);
  assert.deepEqual(found(checkTurns(plant('fills with yellow light', 'fills with blue light'), played)), ['not-printed L55']);
  assert.deepEqual(found(checkTurns(plant('`light lamp`', '`rub lamp`'), played)), ['no-turn L55']);
});

test('a row that cannot be read, and a story that does not play, stop the run', async () => {
  assert.throws(() => plant('`light lamp`', 'light lamp'), /line 6: cannot read the row of L55/);
  await assert.rejects(playStories(['no-such-story'], FIXTURES), /no-such-story was not played to its end/);
});
