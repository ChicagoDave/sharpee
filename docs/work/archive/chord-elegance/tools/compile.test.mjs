/**
 * compile.test.mjs — proves the compile wrapper keeps an honest record, and
 * that play scripts, friction logs and tallies are read as they are written.
 *
 * Run: node --test docs/work/chord-elegance/tools/*.test.mjs
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { checkStory } from './check-story.mjs';
import { SMALL, run, withCopy } from './lamp-loft.mjs';
import { readFriction, readPlay, treeId } from './lib.mjs';
import { tally } from './tally.mjs';

test('the compile wrapper refuses a story with no intent file', () => {
  withCopy(({ dir }) => rmSync(path.join(dir, 'lamp-loft.intent.md')), (dir) => {
    const before = readFileSync(path.join(dir, 'lamp-loft.compiles.log'), 'utf8');
    assert.equal(run('compile.mjs', dir).status, 2);
    assert.equal(readFileSync(path.join(dir, 'lamp-loft.compiles.log'), 'utf8'), before);
  });
});

test('the compile wrapper logs what changed and what the compiler said, and exits as it did', () => {
  withCopy(({ edit }) => edit('.story', 'too-windy\n  end on', 'not-declared\n  end on'), (dir) => {
    assert.notEqual(run('compile.mjs', dir).status, 0);
    const log = readFileSync(path.join(dir, 'lamp-loft.compiles.log'), 'utf8');
    assert.match(log, /^=== compile 2 — exit 1$/m);
    assert.match(log, /^\+ {4}the lamp must be in the Loft: not-declared$/m);
    assert.match(log, /analysis\.missing-phrase/);
  });
});

test('an imported file is logged, counted and checked like the story itself', () => {
  withCopy(({ dir }) => writeFileSync(path.join(dir, 'loft.chord'), '## As ADR-100 says.\n'), (dir) => {
    run('compile.mjs', dir);
    assert.match(readFileSync(path.join(dir, 'lamp-loft.compiles.log'), 'utf8'), /^\+## As ADR-100 says\.$/m);
    const { problems } = checkStory(dir, SMALL);
    assert.deepEqual(problems.map((one) => [one.rule, one.message]), [['adr-reference', 'loft.chord:1 names a decision record']]);
  });
});

test('a play script forks where the branch is written, and carries on after it', () => {
  const { cards } = readPlay('opening\n> north #here\nbranch wrong way\n> up\n+ No\nend branch\n> east\n= the lamp is lit\n');
  assert.deepEqual(cards.map((card) => card.command), [undefined, 'north', 'east']);
  assert.equal(cards[1].id, treeId('here'));
  assert.equal(cards[1].branches[0].cards[0].command, 'up');
  assert.deepEqual(cards[2].assertions, { states: ['the lamp is lit'] });
  assert.throws(() => readPlay('opening\n> north\nbranch lost\n> up\n'), /no 'end branch'/);
  assert.throws(() => readPlay('opening\nbranch lost\n> up\nend branch\n'), /cannot fork from the opening/);
  assert.throws(() => readPlay('opening\nhello\n'), /line 2: cannot read 'hello'/);
});

test('a friction entry keeps its code, and headings inside code do not end it', () => {
  const [entry] = readFriction('### F1 — Counting\n- Kind: two-ways\n- First attempt:\n```chord\n### not a heading\n- Not: a field\n```\n- Cost: two lines\n');
  assert.match(entry.fields['first attempt'], /### not a heading\n- Not: a field/);
  assert.equal(entry.fields.cost, 'two lines');
});

test('the tally counts entries and the stories they come from, and leaves praise out of the topics', () => {
  const log = (kind, by) => `### F1 — x\n- Kind: ${kind}\n- Topic: flow/timers\n- Construct: Timer\n- Found by: ${by}\n`;
  const { kinds, topics, readerFound } = tally([
    { id: 'one', text: log('two-ways', 'writer') + log('two-ways', 'reader') },
    { id: 'two', text: log('two-ways', 'writer') + log('read-well', 'writer') },
  ]);
  assert.equal(kinds.get('two-ways').entries, 3);
  assert.equal(kinds.get('two-ways').stories.size, 2);
  assert.equal(topics.get('flow/timers').entries, 3);
  assert.equal(readerFound, 1);
});

test('the tally counts repeats of a confirmed failure', () => {
  const entry = (extra) => `### F1 — x\n- Kind: two-ways\n- Topic: flow/timers\n- Construct: Timer\n- Found by: writer\n${extra}`;
  const { known } = tally([{ id: 'one', text: entry('- Known: K7\n') + entry('') }, { id: 'two', text: entry('- Known: K7\n') }]);
  assert.deepEqual([...known.keys()], ['K7']);
  assert.equal(known.get('K7').entries, 2);
  assert.equal(known.get('K7').stories.size, 2);
});

test('a known failure needs a short entry only, and must be on the list', () => {
  const short = (known) => `\n### F99 — x\n- Kind: wrong-silently\n- Topic: flow/timers\n- Construct: timer\n- Found by: writer\n- Known: ${known}\n- First attempt: \`start\`\n- Final form: lamp-loft.story:1\n`;
  const problems = (known) => {
    let found;
    withCopy(({ dir }) => {
      const file = path.join(dir, 'lamp-loft.friction.md');
      writeFileSync(file, readFileSync(file, 'utf8') + short(known));
    }, (dir) => { found = checkStory(dir, SMALL).problems.map((one) => [one.rule, one.message]); });
    return found;
  };
  assert.deepEqual(problems('K7'), []);
  assert.deepEqual(problems('K999'), [['friction', "F99: 'K999' is not in confirmed-failures.md"]]);
});
