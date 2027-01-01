/**
 * Tests for faults.mjs: each defect it exists to find is handed to it and has
 * to be reported.
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkGroups, readGroups, reportTable } from './faults.mjs';

const LOGS = [
  { id: 'e001-one', text: '### F1 — Lost\n- Kind: wrong-silently\n\n### F2 — Broken\n- Kind: platform-defect\n\n### F3 — Again\n- Kind: said-awkwardly\n- Known: K1\n' },
  { id: 'e002-two', text: '### F1 — Lost here too\n- Kind: wrong-silently\n\n### F2 — Wordy\n- Kind: said-awkwardly\n' },
];
const CONFIRMED = new Set(['K1']);
const HEAD = '| No. | Stories | K | Fault | Known gap | In the draft | Entries |\n|---|---|---|---|---|---|---|\n';
const GOOD = `${HEAD}| 1 | 2 | K1 | Words are lost | new | | e001-F1, e002-F1 |\n| 2 | 1 | | It breaks | #7 | R4 | e001-F2 |\n`;
const problemsOf = (table) => checkGroups(readGroups(table), LOGS, CONFIRMED).join('\n');

test('a complete grouping has no problem', () => {
  assert.equal(problemsOf(GOOD), '');
});

test('an entry in no row, in two rows, or of another kind is reported', () => {
  assert.match(problemsOf(GOOD.replace('e001-F2', '')), /e001-F2 is in no row/);
  assert.match(problemsOf(GOOD.replace('e001-F2 |', 'e001-F2, e002-F1 |')), /e002-F1 is in faults 1 and 2/);
  assert.match(problemsOf(GOOD.replace('e001-F2 |', 'e001-F2, e002-F2 |')), /e002-F2 is not a fault entry/);
});

test('a wrong story count is reported, and a repeat of a confirmed failure counts', () => {
  assert.match(problemsOf(GOOD.replace('| 1 | 2 |', '| 1 | 3 |')), /fault 1 says 3 stories, and its entries come from 2/);
  const repeatOnly = `${HEAD}| 1 | 2 | | Words are lost | new | | e001-F1, e002-F1 |\n| 2 | 1 | K1 | It breaks | #7 | | e001-F2 |\n`;
  assert.equal(problemsOf(repeatOnly), '');
  assert.match(problemsOf(repeatOnly.replace('e001-F2', '')), /^e001-F2 is in no row$/);
});

test('a confirmed failure left out, an unmatched fault and a wrong rank are reported', () => {
  assert.match(problemsOf(GOOD.replace('K1', '')), /K1 is in no row/);
  assert.match(problemsOf(GOOD.replace('new', '')), /fault 1 is neither matched to a known gap nor marked new/);
  const turned = `${HEAD}| 1 | 1 | | It breaks | #7 | R4 | e001-F2 |\n| 2 | 2 | K1 | Words are lost | new | | e001-F1, e002-F1 |\n`;
  assert.match(problemsOf(turned), /fault 2 is ranked below one met by fewer stories/);
});

test('the report table leaves the entries out and keeps every row', () => {
  const table = reportTable(readGroups(GOOD));
  assert.match(table, /\| 1 \| 2 \| K1 \| Words are lost \| new \| {2}\|/);
  assert.equal(table.split('\n').length, 4);
  assert.doesNotMatch(table, /e001/);
});
