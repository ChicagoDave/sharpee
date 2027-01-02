/**
 * adr-423-states-and-machines.test.ts — ADR-423 changes 13, 16 and 39 in
 * play, REAL-PATH: real compiler, parser, language layer and engine, real
 * save, restore and undo; no doubles.
 *
 * Behavior Statement — a thing's state groups
 *   DOES: `change` writes one group's own world-state key and no other. Each
 *         group starts in its own first state.
 *   WHEN: a statement names the group, or a word that one group has.
 *   BECAUSE: each `states` line is a fact of its own (R21).
 *   REJECTS WHEN: the word is in two groups of the thing: the compiler refuses
 *                 it (chord's adr-423-conditions-and-states.test.ts).
 *
 * Behavior Statement — a machine's state
 *   DOES: a transition writes the machine's world-state key.
 *   WHEN: its trigger fires on a turn that succeeded.
 *   BECAUSE: an author may ask it (R23), and a save, a restore and an undo
 *            have to carry what an author can ask.
 *   REJECTS WHEN: the stored state is one the story no longer has: the
 *                 machine is read as in its first state.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/story-loader`.
 */
import type { ISaveData } from '@sharpee/core';
import { describe, expect, it } from 'vitest';
import { CHAPTER_CURRENT_KEY } from '@sharpee/ext-chapters';
import { arrange } from '../src/arrange';
import { machineKey, stateGroupKey } from '../src/state-keys';
import { bootTurns, compileSource, type BootedTurns } from './helpers/boot-turns';

const STORY = `story
  title: Office
  authors:
    T
  id: office
  story-version: 0.0.1
  use chapters
  hour states: morning, evening
  trade states: quiet, brisk

define trait wound-up
  spring states: slack, tight

  on the player turning
    change its spring to tight
    phrase done

define condition restless: it is sour

define chapters
  first - I
    begins when the game starts
  second - II
    begins when the clerk becomes confessed

define sequence meals
  when the clerk's comfort becomes fed
    phrase now-fed

define machine the start sequence
  role starter is the starter button
  starts idle

  state idle
    when pushing the starter: flowing

  state flowing
    when pushing the starter: idle

create the Office
  a room

  An office.

  phrase detail while the start sequence is flowing:
    The presses are running.

create a starter button
  a thing, singular, pushable, scenery
  in the Office

  on the player pushing while the start sequence is idle
    phrase was-idle

  on the player pushing while the start sequence is flowing
    phrase was-flowing

create a wall bracket
  a supporter, singular
  in the Office

create a tin box
  a container, singular
  on the wall bracket

create a coin
  a thing, singular
  in the tin box

  on the player touching while the coin is on the wall bracket
    phrase up-high

create a tin mouse
  a thing, singular, wound-up
  in the Office
  paint states: bright, chipped

create a clerk
  a person
  in the Office
  comfort states: unfed, fed
  honesty states: silent, confessed

  on the player touching while the clerk is unfed
    change the clerk to fed
    change the story's trade to brisk
    phrase done

  on the player touching while the clerk is fed
    change the clerk's honesty to confessed
    phrase done

create a cat
  a thing, singular
  in the Office
  meal states: hungry, eaten
  day states: sour, eaten

create a dial
  a thing, singular, settable
  in the Office
  reading states, reversible: low, high
  wear states: new, worn-out

create a gong
  a thing, singular
  in the Office

  on the player touching
    each restless
      change the match's meal to eaten when the match's meal is hungry
    phrase done

create Alex
  a person
  playable
  starts in the Office

before the game starts
  change the player to Alex

define phrase done
  Done.

define phrase now-fed
  He is fed.

define phrase was-idle
  It was idle.

define phrase was-flowing
  It was flowing.

define phrase up-high
  High up.
`;

const state = (b: BootedTurns, owner: string, group: string | null) => b.world.getStateValue(stateGroupKey(owner, group));
const sequence = (b: BootedTurns) => b.world.getStateValue(machineKey('the start sequence'));
const clerk = (b: BootedTurns) => [state(b, 'clerk', 'comfort'), state(b, 'clerk', 'honesty')];

/** Give the engine a place to keep one save. */
function saveSlot(b: BootedTurns): void {
  let kept: ISaveData | null = null;
  b.engine.registerSaveRestoreHooks({
    onSaveRequested: async (data) => { kept = data; },
    onRestoreRequested: async () => kept,
  });
}

describe('each `states` line is a fact of its own, in play (change 13, fault 22)', () => {
  it('every group starts in its own first state', async () => {
    const b = await bootTurns(STORY);
    expect(clerk(b)).toEqual(['unfed', 'silent']);
    expect([state(b, 'story', 'hour'), state(b, 'story', 'trade')]).toEqual(['morning', 'quiet']);
    expect([state(b, 'tin-mouse', 'paint'), state(b, 'tin-mouse', 'spring')]).toEqual(['bright', 'slack']);
  });

  it('a change in one group leaves the others as they are', async () => {
    const b = await bootTurns(STORY);
    await b.turn('touch clerk');
    expect(clerk(b)).toEqual(['fed', 'silent']);
    expect([state(b, 'story', 'hour'), state(b, 'story', 'trade')]).toEqual(['morning', 'brisk']);
    await b.turn('touch clerk');
    expect(clerk(b)).toEqual(['fed', 'confessed']);
    await b.turn('turn mouse');
    expect([state(b, 'tin-mouse', 'paint'), state(b, 'tin-mouse', 'spring')]).toEqual(['bright', 'tight']);
  });

  it('a chapter and a sequence wait for a named group, and a dial with a name is set', async () => {
    const b = await bootTurns(STORY);
    expect(b.world.getStateValue(CHAPTER_CURRENT_KEY)).toBe('first');
    await b.turn('set dial to high');
    expect([state(b, 'dial', 'reading'), state(b, 'dial', 'wear')]).toEqual(['high', 'new']);
    expect((await b.turnText('touch clerk')).text).toContain('He is fed.');
    await b.turn('touch clerk');
    await b.turn('wait');
    expect(b.world.getStateValue(CHAPTER_CURRENT_KEY)).toBe('second');
  });

  it('each thing that matches is asked and changed in the group named', async () => {
    const b = await bootTurns(STORY);
    await b.turn('touch gong');
    expect([state(b, 'cat', 'meal'), state(b, 'cat', 'day')]).toEqual(['eaten', 'sour']);
  });

  it('an undo and a restore carry both groups', async () => {
    const b = await bootTurns(STORY);
    saveSlot(b);
    await b.turn('touch clerk');
    await b.turn('touch clerk');
    expect(await b.engine.save()).toBe(true);
    b.engine.undo();
    expect(clerk(b)).toEqual(['fed', 'silent']);
    expect(await b.engine.restore()).toBe(true);
    expect(clerk(b)).toEqual(['fed', 'confessed']);
  });
});

describe('a machine is asked its state, in play (change 16)', () => {
  it('a detail shows while it is flowing, and a clause sees the state from before the act', async () => {
    const b = await bootTurns(STORY);
    expect(sequence(b)).toBe('idle');
    expect((await b.turnText('look')).text).not.toContain('The presses are running.');
    expect((await b.turnText('push starter')).text).toContain('It was idle.');
    expect(sequence(b)).toBe('flowing');
    expect((await b.turnText('look')).text).toContain('The presses are running.');
    expect((await b.turnText('push starter')).text).toContain('It was flowing.');
    expect(sequence(b)).toBe('idle');
  });

  it('an undo puts the machine back, and it goes on from there', async () => {
    const b = await bootTurns(STORY);
    await b.turn('push starter');
    expect(sequence(b)).toBe('flowing');
    b.engine.undo();
    expect(sequence(b)).toBe('idle');
    expect((await b.turnText('look')).text).not.toContain('The presses are running.');
    await b.turn('push starter');
    expect(sequence(b)).toBe('flowing');
  });

  it('a restore puts the machine back', async () => {
    const b = await bootTurns(STORY);
    saveSlot(b);
    await b.turn('push starter');
    expect(await b.engine.save()).toBe(true);
    await b.turn('push starter');
    expect(sequence(b)).toBe('idle');
    expect(await b.engine.restore()).toBe(true);
    expect(sequence(b)).toBe('flowing');
  });

  it('a stored state the story no longer has is read as the first one', async () => {
    const b = await bootTurns(STORY);
    b.world.setStateValue(machineKey('the start sequence'), 'seized');
    expect((await b.turnText('push starter')).text).toContain('It was idle.');
    expect(sequence(b)).toBe('flowing');
    b.world.setStateValue(machineKey('the start sequence'), 'seized');
    expect(b.story.readStatePin(b.world, 'the start sequence', null, 'idle')).toEqual({ kind: 'state', actual: 'idle' });
  });
});

describe('a thing is asked about with the word it was placed with, in play (change 39, fault 219)', () => {
  it('a coin in a box on the bracket is on the bracket', async () => {
    const b = await bootTurns(STORY);
    expect((await b.turnText('touch coin')).text).toContain('High up.');
    b.world.moveEntity(b.id('coin'), b.player.id);
    expect((await b.turnText('touch coin')).text).not.toContain('High up.');
  });
});

describe('a derived rule test arranges a group and a machine (issue 1037)', () => {
  const ir = compileSource(STORY);
  it('writes the group named, the group the word belongs to, the story\'s and the machine', async () => {
    const b = await bootTurns(STORY);
    for (const pin of ["the clerk's honesty is confessed", 'clerk is fed', "the story's trade is brisk", 'the start sequence is flowing']) expect(arrange(b.world, pin, { ir }), pin).toEqual({ arranged: true });
    expect(clerk(b)).toEqual(['fed', 'confessed']);
    expect(state(b, 'story', 'trade')).toBe('brisk');
    expect(sequence(b)).toBe('flowing');
  });

  it('`machine` in front says it is the machine, where a thing has the name too', async () => {
    const source = STORY.replace('create the Office\n', 'define machine the gong\n  starts still\n\n  state still\n    when touching the gong: struck\n\n  state struck\n    when touching the clerk: still\n\ncreate the Office\n');
    const b = await bootTurns(source);
    expect(arrange(b.world, 'gong is struck', { ir: compileSource(source) })).toMatchObject({ arranged: false });
    expect(arrange(b.world, 'machine the gong is struck', { ir: compileSource(source) })).toEqual({ arranged: true });
    expect(b.world.getStateValue(machineKey('the gong'))).toBe('struck');
    expect(b.story.readStatePin(b.world, 'machine gong', null, 'struck')).toEqual({ kind: 'state', actual: 'struck' });
  });

  it('refuses a state the group does not have, a word in two groups, and a state the machine does not have, and writes nothing', async () => {
    const b = await bootTurns(STORY);
    const before = JSON.stringify(b.world.getState());
    const why = (pin: string) => { const r = arrange(b.world, pin, { ir }); return r.arranged ? 'arranged' : r.detail; };
    expect(why("clerk's honesty is fed")).toBe(`"clerk's honesty" has no state "fed"`);
    expect(why('clerk is asleep')).toBe('"clerk" has no state "asleep"');
    expect(why('cat is eaten')).toBe(`"eaten" is a state in more than one group of "cat": "cat's meal", "cat's day"`);
    expect(why('the start sequence is seized')).toBe('the machine "the start sequence" has no state "seized"');
    expect(JSON.stringify(b.world.getState())).toBe(before);
  });
});

describe('a save from before the author named a group or added a machine', () => {
  it('the new group and the new machine start in their first states, and the rest is kept', async () => {
    const machine = STORY.slice(STORY.indexOf('define machine'), STORY.indexOf('create the Office'));
    const before = STORY.replace(machine, '').replace(/^ +phrase detail while the start sequence[^]*?running\.\n/m, '').replace(/^ +on the player pushing while the start sequence[^]*?was-flowing\n/m, '').replace('  comfort states: unfed, fed\n', '').replace(/^ +on the player touching while the clerk is unfed[^]*?phrase done\n/m, '').replace('while the clerk is fed', "while the clerk's honesty is silent").replace(/define sequence meals[^]*?now-fed\n/, '').replace('  honesty states', '  honesty states');
    const old = await bootTurns(before);
    let kept: ISaveData | null = null;
    old.engine.registerSaveRestoreHooks({ onSaveRequested: async (data) => { kept = data; } });
    await old.turn('touch clerk');
    expect(state(old, 'clerk', null)).toBeUndefined();
    await old.engine.save();

    const b = await bootTurns(STORY);
    b.engine.registerSaveRestoreHooks({ onRestoreRequested: async () => kept });
    expect(await b.engine.restore()).toBe(true);
    expect(clerk(b)).toEqual(['unfed', 'confessed']);
    expect(b.story.readStatePin(b.world, 'the start sequence', null, 'idle')).toEqual({ kind: 'state', actual: 'idle' });
    await b.turn('push starter');
    expect(sequence(b)).toBe('flowing');
  });
});
