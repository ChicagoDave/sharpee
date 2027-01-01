/**
 * matrix.test.mjs — proves that each pair of body and statement is recorded
 * as what became of it: an effect that does not show is silent and not ran,
 * and a refusal keeps the compiler's code. Every story is compiled and played
 * by the real `./sharpee`; nothing stands in for it.
 *
 * Run: node --test docs/work/chord-elegance/tools/matrix.test.mjs
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { causeOf, compose, endingVariants, judge, playStory, readTemplates, runEndings, runPairs } from './matrix.mjs';

const fixture = (name) => readFileSync(new URL(`./fixtures/examination/${name}`, import.meta.url), 'utf8');
const base = fixture('matrix-base.story');
const bodies = readTemplates(fixture('matrix-bodies.txt'));
const all = readTemplates(fixture('matrix-statements.txt'));
const blocks = readTemplates(fixture('matrix-endings.txt'));
const statement = (id) => all.find((one) => one.id === id);
const outcomes = async (body, ...ids) => (await runPairs({ base, all, bodies: bodies.filter((one) => one.id === body), statements: ids.map(statement) }))
  .map((one) => [one.statement.id, one.judged?.outcome ?? null, one.judged?.detail ?? one.problem]);
const played = (...outputs) => ({ turns: outputs.map((output) => ({ command: 'x', output })), codes: [], message: '' });

test('templates are read into their fields, the places they fill and their lines', () => {
  assert.deepEqual(bodies.map((one) => [one.id, one.fields.play, Object.keys(one.places)]), [['after-pulling', 'pull lever', ['lever']], ['on-pulling', 'pull lever', ['lever']]]);
  assert.deepEqual(statement('brighten').lines, ['change the coin to bright']);
  assert.throws(() => readTemplates('stray\n'), /line 1: 'stray' is in no template/);
});

test('a pair is written with the statement between two phrases, at the body\'s own depth', () => {
  const story = compose(base, all, bodies[0], statement('brighten'));
  assert.match(story, /\n {2}after the player pulling\n {4}phrase mark-before\n {4}change the coin to bright\n {4}phrase mark-after\n {2}end after\n/);
  assert.doesNotMatch(story, /%/);
  assert.doesNotMatch(compose(base, all, bodies[0], null), /change the coin/);
});

test('an effect that shows is recorded as ran, and one that does not as silent', async () => {
  assert.deepEqual(await outcomes('after-pulling', 'brighten', 'unseen'), [['brighten', 'ran', ''], ['unseen', 'silent', '']]);
});

test('a statement the compiler refuses is recorded with its code', async () => {
  assert.deepEqual(await outcomes('after-pulling', 'refused'), [['refused', 'refused', 'parse.react-refusal']]);
});

test('a statement that is accepted and breaks a rule in play is recorded as failed, with the words printed', async () => {
  const [[, outcome, detail]] = await outcomes('after-pulling', 'broken');
  assert.equal(outcome, 'failed');
  assert.match(detail, /One of the story's rules failed here: .*character-model person/);
});

test('a pair whose evidence is there without the statement has no outcome', async () => {
  assert.deepEqual(await outcomes('after-pulling', 'shown-already'), [['shown-already', null, 'the control shows the effect with no statement in it']]);
});

test('an effect that is no text is seen through a claim on every turn, and only when the statement is there', async () => {
  assert.deepEqual(await outcomes('after-pulling', 'rung'), [['rung', 'ran', '']]);
});

test('a statement that ends a body stands first in it, and the phrase after it is not missed', async () => {
  assert.match(compose(base, all, bodies[1], statement('refused')), /pulling\n {4}refuse stopped\n {4}phrase mark-after\n/);
  assert.deepEqual(await outcomes('on-pulling', 'refused'), [['refused', 'ran', '']]);
});

test('an effect that shows while a phrase beside it is lost is recorded as in part, naming the phrase', () => {
  const control = played('MARKBEFORE.\nMARKAFTER.');
  assert.deepEqual(judge(statement('brighten'), played('MARKBEFORE.', 'SEEN brighten.'), control), { outcome: 'in part', detail: 'the phrase after it is lost' });
  assert.deepEqual(judge(statement('brighten'), played('SEEN brighten.'), control), { outcome: 'in part', detail: 'the phrase before and the phrase after it is lost' });
});

test('a story that compiles and does not load is recorded as failed, and a control that does not play is refused', () => {
  const broken = { turns: [], codes: [], message: 'cannot load' };
  assert.deepEqual(judge(statement('brighten'), broken, played('MARKBEFORE.')), { outcome: 'failed', detail: 'does not load: cannot load' });
  assert.throws(() => judge(statement('brighten'), played(''), broken), /the control did not play: cannot load/);
});

test('a refusal the body carries on past, and an ending whose words are lost, are silent and say so', () => {
  assert.deepEqual(judge(statement('refused'), played('MARKAFTER.'), played('MARKBEFORE.\nMARKAFTER.')), { outcome: 'silent', detail: 'the phrase after it is still said' });
  assert.deepEqual(judge(statement('broken'), played('MARKBEFORE.', 'Error: The game has ended'), played('MARKBEFORE.')), { outcome: 'silent', detail: 'the story ends, and its words are lost' });
});

test('a lost pair is put down to the first cause that holds it, and to none when none does', () => {
  const causes = [{ id: 'one', bodies: ['yard'], statements: ['ring'] }, { id: 'any', bodies: ['*'], statements: ['ring'] }];
  assert.equal(causeOf(causes, 'yard', 'ring').id, 'one');
  assert.equal(causeOf(causes, 'barn', 'ring').id, 'any');
  assert.equal(causeOf(causes, 'yard', 'sing'), undefined);
});

test('a story is played as typed, and its answers come back turn by turn', async () => {
  const { turns, codes } = await playStory(compose(base, all, bodies[0], statement('brighten')), ['pull lever', 'report']);
  assert.deepEqual(codes, []);
  assert.deepEqual(turns.map((one) => one.command), ['(opening)', 'pull lever', 'report']);
  assert.match(turns[1].output, /MARKBEFORE\.\s+MARKAFTER\./);
  assert.match(turns[2].output, /SEEN brighten\./);
});

test('a block is written without its end line, with a wrong one, and with a blank line inside', () => {
  const ways = endingVariants(base, blocks[0]);
  assert.deepEqual(Object.keys(ways), ['written', 'missing', 'wrong', 'blank']);
  assert.match(ways.written, /to bright\n {2}end after\n/);
  assert.doesNotMatch(ways.missing, /end after/);
  assert.match(ways.wrong, /to bright\n {2}end block\n/);
  assert.match(ways.blank, /pulling\n\n {4}change/);
  assert.deepEqual(Object.keys(endingVariants(base, blocks[1])), ['written', 'extra', 'blank']);
});

test('what the compiler makes of each ending is recorded, and a block written wrong is named', async () => {
  const rows = await runEndings(base, blocks);
  assert.deepEqual(rows.map((one) => one.results), [
    { missing: '`parse.unterminated-block`', wrong: '`parse.end-mismatch`', blank: 'same story' },
    { extra: '`parse.unknown-declaration`', blank: 'same story' },
  ]);
  const wrong = structuredClone(blocks[0]);
  wrong.places.lever[1] = '    change the coin to purple';
  assert.match((await runEndings(base, [wrong]))[0].problem, /purple/);
});
