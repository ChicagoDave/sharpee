/**
 * matrix-sets.test.mjs — proves that the condition, name and value sets of
 * matrix.mjs say what became of each pair: a condition nothing reads, a name
 * that answers for anything and a value that is dropped are reported as such.
 * Every story is compiled and played by the real `./sharpee`, from the base
 * stories the sets themselves use.
 *
 * Run: node --test docs/work/chord-elegance/tools/matrix-sets.test.mjs
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { playStory, readTemplates } from './matrix.mjs';
import { momentOf, readingOf, runConditions } from './matrix-conditions.mjs';
import { foundOf, runNames } from './matrix-names.mjs';
import { arrivalOf, runValues } from './matrix-values.mjs';
import { causeFor, fill, looseCells, summaryOf, writeSheet } from './matrix-sheet.mjs';

const read = (where) => readFileSync(new URL(where, import.meta.url), 'utf8');
const base = (set) => read(`../examination/matrix/${set}-base.story`);
const fixture = (set) => readTemplates(read(`./fixtures/examination/matrix-${set}.txt`));
/** Four at a time: the test files run side by side too. */
const fewAtOnce = async (jobs) => {
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (next < jobs.length) { const at = next++; results[at] = await jobs[at](); } }));
  return results;
};
const cellsOf = (results) => Object.groupBy(results, (one) => one.row);
const outcome = (cells, row, column) => cells[row].find((one) => one.column === column).cell;

test('a condition is said to be read when, or not at all, or refused with its code', async () => {
  const cells = cellsOf(await runConditions(base('conditions'), fixture('conditions'), playStory, fewAtOnce));
  assert.deepEqual(cells.heard.map((one) => [one.column, one.cell.outcome, one.cell.odd]), [['act', 'after the act', false], ['above', 'after that line', false], ['below', 'before that line', false], ['later', 'each time', false]]);
  assert.equal(outcome(cells, 'deaf', 'later').outcome, 'not read: as if true');
  assert.equal(outcome(cells, 'deaf', 'later').odd, true);
  assert.equal(outcome(cells, 'deaf', 'act').outcome, '—');
  assert.deepEqual(outcome(cells, 'barred', 'later'), { outcome: 'refused', detail: 'analysis.conditional-composition-unsupported', odd: false });
});

test('a name is said to find its thing, to match anything, or never to match', async () => {
  const cells = cellsOf(await runNames(base('names'), fixture('names'), playStory, fewAtOnce));
  assert.deepEqual([outcome(cells, 'sound', 'the').outcome, outcome(cells, 'sound', 'the').odd], ['found', false]);
  assert.deepEqual([outcome(cells, 'sound', 'proper').outcome, outcome(cells, 'sound', 'proper').odd], ['refused', true]);
  assert.deepEqual([outcome(cells, 'sound', 'bare').outcome, outcome(cells, 'sound', 'bare').odd], ['refused', false]);
  assert.equal(outcome(cells, 'loose', 'the').outcome, 'matches anything');
  assert.equal(outcome(cells, 'blind', 'the').outcome, 'never matches');
  assert.equal(outcome(cells, 'blind', 'key').outcome, 'found');
});

test('a value is said to arrive, to be lost, to go unchecked, or to be dropped', async () => {
  const cells = cellsOf(await runValues(base('values'), fixture('values'), playStory, fewAtOnce));
  assert.deepEqual([outcome(cells, 'sound', 'text').outcome, outcome(cells, 'sound', 'text').odd], ['arrives', false]);
  assert.equal(outcome(cells, 'mute', 'text').outcome, 'nothing is printed');
  assert.equal(outcome(cells, 'mute', 'text').odd, true);
  assert.equal(outcome(cells, 'untyped', 'number').outcome, 'arrives');
  assert.equal(outcome(cells, 'untyped', 'word').outcome, 'the type is not checked');
  assert.equal(outcome(cells, 'greedy', 'and').outcome, 'takes the first, drops the second');
});

test('a reading needs the condition and its opposite to come out differently', () => {
  assert.deepEqual([readingOf(true, false), readingOf(false, true), readingOf(true, true), readingOf(false, false)], ['true', 'false', 'as if true', 'as if false']);
});

test('the moment is named from the readings', () => {
  assert.equal(momentOf('act', ['false'], 'false'), 'before the act');
  assert.equal(momentOf('act', ['false'], 'true'), 'after the act');
  assert.equal(momentOf('below', ['true']), 'after that line');
  assert.equal(momentOf('later', ['false', 'true', 'false']), 'each time');
  assert.equal(momentOf('later', ['false', 'false', 'false']), 'once, at the start');
  assert.equal(momentOf('later', ['false', 'as if true', 'as if true']), 'until it holds, then not again');
  assert.equal(momentOf('later', ['true', 'false', 'true']), 'read as true, then false, then true');
});

test('what a name found and what a value became are told from what was seen', () => {
  assert.deepEqual([foundOf(true, false, false), foundOf(true, true, false), foundOf(false, true, false), foundOf(false, false, false), foundOf(true, false, true)], ['found', 'matches anything', 'matches something else', 'never matches', 'fails in play']);
  assert.deepEqual([arrivalOf('7', ['7']), arrivalOf('8', ['7']), arrivalOf('', ['7']), arrivalOf(null, ['7'])], ['arrives', 'arrives as `8`', 'arrives empty', 'nothing is printed']);
});

test('a base story is filled at its marks, and a mark nothing fills leaves no line', () => {
  assert.equal(fill('a%b words%\n%at c%\n\n%at d%\nsay %word%', { 'b words': [', e'], c: ['  one', '  two', ''] }, { word: 'hello' }), 'a, e\n  one\n  two\n\nsay hello');
  assert.throws(() => fill('a', { c: ['x'] }, {}), /no place 'c'/);
});

const odd = (outcome) => ({ outcome, detail: 'seen', odd: true });
const sheet = { rows: [{ id: 'yard', name: 'The yard' }, { id: 'barn', name: 'The barn' }], columns: [{ id: 'one', name: 'One' }], cells: { yard: { one: odd('lost') }, barn: { one: odd('refused') } } };

test('an odd cell with no cause is named, and a missing cell is counted', () => {
  const causes = [{ id: 'yards', rows: ['yard'], columns: ['*'], met: 'new', why: 'It goes.' }];
  assert.deepEqual(looseCells(sheet, causes), ['barn × one: refused']);
  assert.equal(causeFor([{ ...causes[0], outcomes: ['other'] }], 'yard', 'one', 'lost'), undefined);
  assert.match(summaryOf({ ...sheet, cells: { yard: sheet.cells.yard } }, ['places', 'things']), / 1 with no outcome\.$/);
});

test('a set\'s document is written with its table, causes and refusals, and keeps the part written by hand', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'sheet-'));
  try {
    const file = path.join(dir, 'sheet.md');
    const parts = { title: 'A sheet', command: 'node x', intro: 'Tried.', rowWord: 'Where', sheet, causes: [{ id: 'yards', rows: ['yard'], columns: ['one'], met: 'new', why: 'It goes.' }], summary: 'Two pairs.' };
    writeSheet(file, parts);
    const first = readFileSync(file, 'utf8');
    assert.match(first, /\| The yard \| \*\*lost\*\* \|/);
    assert.match(first, /\| `yards` \| It goes\. \| 1 \| \*\*New\*\* \|/);
    assert.match(first, /\| `barn` \| One \| refused \| seen \| none given \|/);
    assert.match(first, /## What the compiler refuses\n\n.*\n.*\n\| `barn` \| One \| `seen` \|/);
    writeFileSync(file, `${first}\n## By hand\n\nKept.\n`);
    writeSheet(file, { ...parts, summary: 'Three pairs.' });
    assert.match(readFileSync(file, 'utf8'), /Three pairs\.[^]*## By hand\n\nKept\.\n$/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
