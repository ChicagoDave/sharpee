/**
 * adr-423-answers-are-counted.test.ts — ADR-423 D2, REAL-PATH: each clause or
 * topic row that answers is counted once, a refusal included, on the paths a
 * story's own verb, a trait and a topic table take. Real compiler, parser and
 * engine; no doubles.
 *
 * Behavior Statement — counting an answer
 *   DOES: raises by one the count of the clause or row that answered.
 *   WHEN: a trait's clause, an action's own clause, a thing's `after` clause or
 *         a topic row answers a command, or refuses it.
 *   BECAUSE: a `, once` clause is used up by its one answer.
 *   REJECTS WHEN: another clause refused first, or the `while` is false: its
 *                 count does not move.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/story-loader`.
 */
import { describe, expect, it } from 'vitest';
import { clauseOccurrenceKey, CHORD_OCCURRENCE_PREFIX, CHORD_STATE_PREFIX } from '../src/state-keys';
import { bootTurns, compileSource, messageIdsOf } from './helpers/boot-turns';

const storyOf = (blocks: string, keys: string[]): string => `story
  title: Counted
  authors:
    T
  id: counted
  story-version: 0.0.1

create the Hall
  a room

  A hall.

create Alex
  a person
  playable
  starts in the Hall

  You.

${blocks}
before the game starts
  change the player to Alex

define phrases en-US
${keys.map((key) => `  ${key}:\n    Words of ${key}.\n`).join('')}`;

async function boot(blocks: string, keys: string[]) {
  const source = storyOf(blocks, keys);
  const ir = compileSource(source);
  const booted = await bootTurns(source);
  const number = (key: string) => (booted.world.getStateValue(key) as number | undefined) ?? 0;
  return {
    play: async (command: string) => messageIdsOf(await booted.turn(command)),
    stateOf: (entity: string) => booted.world.getStateValue(CHORD_STATE_PREFIX + entity),
    /** Counts of a trait's clauses on one thing, in source order. */
    traitCounts: (trait: string, carrier: string) => ir.traits.find((one) => one.name === trait)!.onClauses.map((clause) => number(clauseOccurrenceKey(clause.id, carrier))),
    actionCounts: (action: string) => ir.actions.find((one) => one.name === action)!.onClauses.map((clause) => number(clauseOccurrenceKey(clause.id))),
    ownCounts: (entity: string) => ir.entities.find((one) => one.id === entity)!.onClauses.map((clause) => number(clauseOccurrenceKey(clause.id))),
    rowCounts: (entity: string) => ir.entities.find((one) => one.id === entity)!.topics.map((_, index) => number(`${CHORD_OCCURRENCE_PREFIX}topic.${entity}.${index}`)),
  };
}

describe('a story verb', () => {
  const BELL = `define trait tollable
  on the player tolling while the bell is cracked, once
    refuse bell-cracked

create a bell
  a thing, singular, tollable
  in the Hall
  states: cracked, whole, rung

  A bell.

  on the player pushing
    change the bell to whole

  after the player tolling while the bell is whole, once
    change the bell to rung
    phrase bell-settles

create a rope
  a thing, singular
  in the Hall
  states: slack, taut, worn-out

  A rope.

  on the player pushing
    change the rope to taut

define action tolling
  grammar
    toll the target
  on the player tolling while the rope is slack, once
    refuse rope-slack
  on the player tolling while the rope is taut
    phrase rope-pulls
  after the player tolling while the rope is taut, once
    change the rope to worn-out
    phrase rope-frays
  default responses
    no answer:
      phrase no-toll

`;
  const KEYS = ['bell-cracked', 'bell-settles', 'rope-slack', 'rope-pulls', 'rope-frays', 'no-toll'];

  it('counts the action\'s refusal, then the trait\'s, and neither twice', async () => {
    const { play, actionCounts, traitCounts } = await boot(BELL, KEYS);
    expect(await play('toll bell')).toContain('rope-slack');
    expect(actionCounts('tolling')).toEqual([1, 0, 0]);
    expect(traitCounts('tollable', 'bell')).toEqual([0]);

    // The action's one refusal is used up, so the trait's answers.
    const second = await play('toll bell');
    expect(second).toContain('bell-cracked');
    expect(second).not.toContain('rope-slack');
    expect(actionCounts('tolling')).toEqual([1, 0, 0]);
    expect(traitCounts('tollable', 'bell')).toEqual([1]);

    // Both are used up, and nothing else answers.
    expect(await play('toll bell')).toContain('no-toll');
    expect(actionCounts('tolling')).toEqual([1, 0, 0]);
    expect(traitCounts('tollable', 'bell')).toEqual([1]);
  });

  it('does not count the action\'s clause when the trait refuses', async () => {
    const { play, actionCounts, traitCounts } = await boot(BELL, KEYS);
    await play('push rope');
    expect(await play('toll bell')).toContain('bell-cracked');
    expect(actionCounts('tolling')).toEqual([0, 0, 0]);
    expect(traitCounts('tollable', 'bell')).toEqual([1]);
  });

  it('runs and counts the action\'s `on` and `after` clauses, and the thing\'s `after`', async () => {
    const { play, actionCounts, ownCounts, stateOf } = await boot(BELL, KEYS);
    await play('push rope');
    await play('push bell');
    const said = await play('toll bell');
    expect(said).toEqual(expect.arrayContaining(['rope-pulls', 'rope-frays', 'bell-settles']));
    expect(actionCounts('tolling')).toEqual([0, 1, 1]);
    expect(ownCounts('bell')).toEqual([1, 1]);
    expect(stateOf('rope')).toBe('worn-out');
    expect(stateOf('bell')).toBe('rung');
  });

  it('succeeds on a thing whose only answer is its own `after` clause', async () => {
    const { play, ownCounts, stateOf } = await boot(`create a drum
  a thing, singular
  in the Hall
  states: silent, humming

  A drum.

  after the player tapping while the drum is silent
    change the drum to humming
    phrase drum-hums

define action tapping
  grammar
    tap the target
  default responses
    no answer:
      phrase no-tap

`, ['drum-hums', 'no-tap']);
    const said = await play('tap drum');
    expect(said).toContain('drum-hums');
    expect(said).not.toContain('no-tap');
    expect(stateOf('drum')).toBe('humming');
    expect(ownCounts('drum')).toEqual([1]);
    // Its `while` is false now, so nothing answers.
    expect(await play('tap drum')).toContain('no-tap');
    expect(ownCounts('drum')).toEqual([1]);
  });
});

describe('a platform verb', () => {
  it('uses up a trait\'s `, once` refusal on the thing that gave it, and on no other', async () => {
    const box = (name: string) => `create a ${name}
  a thing, singular, sticky
  in the Hall

  A ${name}.

`;
    const { play, traitCounts } = await boot(`define trait sticky
  on the player pushing, once
    refuse stuck-fast

${box('crate')}${box('barrel')}`, ['stuck-fast']);
    expect(await play('push crate')).toContain('stuck-fast');
    expect(traitCounts('sticky', 'crate')).toEqual([1]);
    expect(traitCounts('sticky', 'barrel')).toEqual([0]);
    expect(await play('push crate')).not.toContain('stuck-fast');
    expect(traitCounts('sticky', 'crate')).toEqual([1]);
    expect(await play('push barrel')).toContain('stuck-fast');
    expect(traitCounts('sticky', 'barrel')).toEqual([1]);
  });
});

describe('a topic table', () => {
  const PORTER = `create a porter
  a person
  in the Hall
  states: gruff, chatty, tired

  A porter.

define topics for the porter
  about "the lift" while the porter is gruff:
    change the porter to chatty
    phrase lift-first
  about "the lift" while the porter is chatty:
    change the porter to tired
    phrase lift-second
  about "the lift" while the porter is tired:
    refuse lift-refused

`;

  it('answers with the first row that holds, though the row\'s own change makes the next one hold', async () => {
    const { play, rowCounts, stateOf } = await boot(PORTER, ['lift-first', 'lift-second', 'lift-refused']);
    const first = await play('ask porter about the lift');
    expect(first).toContain('lift-first');
    expect(first).not.toContain('lift-second');
    expect(stateOf('porter')).toBe('chatty');
    expect(rowCounts('porter')).toEqual([1, 0, 0]);

    expect(await play('ask porter about the lift')).toContain('lift-second');
    expect(stateOf('porter')).toBe('tired');
    expect(rowCounts('porter')).toEqual([1, 1, 0]);
  });

  it('counts a row that refuses, once for each time', async () => {
    const { play, rowCounts } = await boot(PORTER, ['lift-first', 'lift-second', 'lift-refused']);
    await play('ask porter about the lift');
    await play('ask porter about the lift');
    expect(await play('ask porter about the lift')).toContain('lift-refused');
    expect(rowCounts('porter')).toEqual([1, 1, 1]);
    await play('ask porter about the lift');
    expect(rowCounts('porter')).toEqual([1, 1, 2]);
  });
});

describe('an action\'s `about` row', () => {
  it('answers only while its `while` holds', async () => {
    const { play, stateOf } = await boot(`create a telegraph
  a thing, singular
  in the Hall
  states, reversible: silent, playing

  A telegraph.

  on the player pushing
    change the telegraph to playing

define action calling
  grammar
    call about the matter
  the matter is a topic
  about "rain" while the telegraph is playing:
    change the telegraph to silent
    phrase rain-told
  default responses
    no answer:
      phrase no-call

`, ['rain-told', 'no-call']);
    expect(await play('call about rain')).toContain('no-call');
    await play('push telegraph');
    expect(await play('call about rain')).toContain('rain-told');
    expect(stateOf('telegraph')).toBe('silent');
  });
});
