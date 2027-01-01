/**
 * ledger.test.mjs — proves the ledger checker reports each defect it exists
 * to find, by its own rule, and passes a ledger and a walk with none.
 *
 * Run: node --test docs/work/chord-elegance/tools/ledger.test.mjs
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { checkLedger, checkWalk, readLedger, readLog, readWalk } from './ledger.mjs';

const fixture = (name) => readFileSync(new URL(`./fixtures/examination/${name}`, import.meta.url), 'utf8');
const sound = fixture('sound-ledger.md');
const against = { log: readLog(fixture('log.md')), productions: new Set(['create']), guide: (page) => page === 'world/lamps', record: (number) => number === '361' };

/** Plant one defect: the text must be there to be replaced. */
const plant = (text, from, to) => { assert.ok(text.includes(from), from); return text.replace(from, to); };
const ledgerRules = (from, to) => checkLedger(readLedger(plant(sound, from, to)), against).map((one) => [one.rule, one.at]);
const walkRules = (from, to) => checkWalk(readWalk(plant(fixture('walk.md'), from, to)), readLedger(sound), against.productions).map((one) => [one.rule, one.at]);

test('the log is read by date, without its marks', () => {
  assert.deepEqual(against.log.map((row) => [row.date, row.form.slice(0, 12), row.line]), [
    ['2026-07-10', 'lamp lines —', 3], ['2026-07-11', 'Bells ring', 4], ['2026-07-11', 'Version bump', 5]]);
  assert.match(against.log[0].form, /on \| off$/);
});

test('a ledger with nothing wrong passes, and code in an example starts no row', () => {
  const ledger = readLedger(sound);
  assert.deepEqual(ledger.features.map((one) => [one.id, one.state]), [['L1', 'in force'], ['L2', 'removed']]);
  assert.deepEqual(checkLedger(ledger, against), []);
});

test('a log row in no feature row and not in the closing section is reported', () => {
  assert.deepEqual(ledgerRules('- 2026-07-11 "Version bump": a number.', ''), [['log-row', 'log line 5']]);
});

test('a citation that picks out no row, or more than one, is reported', () => {
  assert.deepEqual(ledgerRules('- 2026-07-11 "Version bump"', '- 2026-07-12 "Version bump"'), [['citation', 'closing section'], ['log-row', 'log line 5']]);
  const twice = { ...against, log: [...against.log, { ...against.log[1], line: 9 }] };
  assert.deepEqual(checkLedger(readLedger(sound), twice).map((one) => one.rule), ['citation']);
});

test('a row naming a production the grammar does not have is reported', () => {
  assert.deepEqual(ledgerRules('- Form: `create`', '- Form: `lamp-line`'), [['unknown-production', 'L1']]);
});

test('a row in force that names no production is reported', () => {
  assert.deepEqual(ledgerRules('- Form: `create`', '- Form: the create block'), [['no-production', 'L1']]);
});

test('a row with no State field is reported, and so is a state that is not one of the four', () => {
  assert.deepEqual(ledgerRules('- State: in force\n', ''), [['missing-field', 'L1']]);
  assert.deepEqual(ledgerRules('- State: in force', '- State: perhaps'), [['state', 'L1']]);
});

test('a removal that names no log row and no record, or points at a missing row, is reported', () => {
  assert.deepEqual(ledgerRules('removed: ADR-361. Use L1.', 'removed: long ago.'), [['state', 'L2']]);
  assert.deepEqual(ledgerRules('Use L1.', 'Use L7.'), [['unknown-row', 'L2']]);
});

test('a platform row needs a record, and a walk still has to carry it', () => {
  assert.deepEqual(ledgerRules('- State: in force', '- State: platform: ADR-361'), []);
  assert.deepEqual(ledgerRules('- State: in force', '- State: platform'), [['state', 'L1']]);
  const ledger = readLedger(plant(sound, '- State: in force', '- State: platform: ADR-361'));
  const walk = readWalk(plant(fixture('walk.md'), '- Carried by: `create`\n', ''));
  assert.deepEqual(checkWalk(walk, ledger, against.productions).map((one) => [one.rule, one.at]), [['left-behind', 'L1']]);
});

test('an id used twice, a missing guide page and a missing record are each reported', () => {
  assert.deepEqual(ledgerRules('### L2 — Bells', '### L1 — Bells'), [['duplicate-id', 'L1']]);
  assert.deepEqual(ledgerRules('- Guide: none', '- Guide: `world/bells`'), [['guide', 'L1']]);
  assert.deepEqual(ledgerRules('ADR-361', 'ADR-999'), [['record', 'L2']]);
});

test('a walk that carries every row in force passes, and a removed row needs no place in it', () => {
  assert.deepEqual(walkRules('# A walk', '# A walk'), []);
});

test('a row in force that is neither carried nor dropped is reported', () => {
  assert.deepEqual(walkRules('- Carried by: `create`\n', ''), [['left-behind', 'L1']]);
});

test('a walk naming a form the grammar does not have is reported', () => {
  assert.deepEqual(walkRules('`create`', '`make`'), [['unknown-form', 'L1']]);
});

test('a carried row with no worked example is reported', () => {
  assert.deepEqual(walkRules('```chord\ncreate the lamp\n```', 'the lamp'), [['no-example', 'L1']]);
});

test('a dropped row needs a dated ruling, and a row is not both carried and dropped', () => {
  const carried = '- Carried by: `create`';
  assert.deepEqual(walkRules(carried, '- Dropped: David said so'), [['no-ruling', 'L1']]);
  assert.deepEqual(walkRules(carried, '- Dropped: 2027-01-04 "drop it"'), []);
  assert.deepEqual(walkRules(carried, `${carried}\n- Dropped: 2027-01-04 "drop it"`), [['both-ways', 'L1']]);
});

test('a walk of a row the ledger does not have is reported', () => {
  assert.deepEqual(walkRules('### L1 — Lamps', '### L9 — Lamps'), [['unknown-row', 'L9'], ['left-behind', 'L1']]);
});
