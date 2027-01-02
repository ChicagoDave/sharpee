/**
 * ADR-423 change 15: a stage of a timer says how long it lasts.
 *
 * Played through the real engine. Covers faults 80, 167 and 168 of the
 * chord-elegance examination, and `select on` a timer (issue 1070).
 */
import type { ISaveData } from '@sharpee/core';
import { describe, expect, it } from 'vitest';
import { compile } from '@sharpee/chord';
import { timerKey } from '../src/state-keys';
import { bootTurns, compileSource, messageIdsOf } from './helpers/boot-turns';

const boot = async (source: string) => {
  const b = await bootTurns(source);
  return { world: b.world, play: async (command: string) => messageIdsOf(await b.turn(command)), text: async (command: string) => (await b.turnText(command)).text };
};

const story = (timer: string, bell = 'start final-call'): string => `story
  title: The Yard
  authors:
    Test Story
  id: yard
  ifid: 5B1C7A20-9E43-4D1F-8C66-2F0A9D3E7B15
  story-version: 0.0.1

define timer final-call
${timer}

create the Yard
  a room

  A yard.

  when final-call expires
    phrase gone

create Alex
  a person
  playable
  starts in the Yard

  You.

create a bell
  a thing, singular
  in the Yard

  on the player touching
    ${bell}
    phrase rung

  on the player smelling
    select on final-call
      when waiting
        phrase in-waiting
      when ten-minutes
        phrase in-ten
      when last-call
        phrase in-last

define phrase gone
  The ferry pulls away.

define phrase rung
  Clang.

define phrase in-waiting
  It is waiting.

define phrase in-ten
  It is ten minutes.

define phrase in-last
  It is the last call.

before the game starts
  change the player to Alex
`;

const STAGES = `  waiting for 3 turns
  ten-minutes for 2 turns
    "Ten minutes," says the loudspeaker.
  last-call
    "Last call for the ferry."`;

const KEY = timerKey('final-call');
const errorsOf = (source: string): string[] => compile(source).diagnostics.filter((d) => d.severity === 'error').map((d) => d.code);

describe('ADR-423 change 15: stages', () => {
  it('lowers each stage with its length, one turn when none is written', () => {
    expect(compileSource(story(STAGES)).timers[0].stages).toEqual([
      { name: 'waiting', turns: 3 },
      { name: 'ten-minutes', turns: 2 },
      { name: 'last-call', turns: 1 },
    ]);
  });

  it('says each text on its first turn only, and expires when the lengths are used up', async () => {
    const b = await boot(story(STAGES));
    await b.play('touch bell');
    const turns: string[] = [];
    for (let i = 0; i < 7; i++) {
      const ids = await b.play('wait');
      const stage = (b.world.getStateValue(KEY) as { turn: string; phase: string });
      turns.push(`${stage.phase === 'expired' ? 'expired' : stage.turn}${ids.some((id) => id.startsWith('final-call.')) ? '!' : ''}${ids.includes('gone') ? ' gone' : ''}`);
    }
    expect(turns).toEqual(['waiting', 'waiting', 'waiting', 'ten-minutes!', 'ten-minutes', 'last-call!', 'expired gone']);
  });

  it('prints the text the author wrote', async () => {
    const b = await boot(story(STAGES));
    await b.play('touch bell');
    for (let i = 0; i < 3; i++) expect(await b.text('wait')).not.toContain('loudspeaker');
    expect(await b.text('wait')).toContain('"Ten minutes," says the loudspeaker.');
    expect(await b.text('wait')).not.toContain('loudspeaker');
  });

  it('is in its first stage from the moment it starts, and from the moment it restarts (fault 167)', async () => {
    const b = await boot(story(STAGES));
    expect(await b.play('smell bell')).not.toContain('in-waiting');
    await b.play('touch bell');
    expect(b.world.getStateValue(KEY)).toMatchObject({ phase: 'running', turn: null, spent: 0 });
    expect(await b.play('smell bell')).toContain('in-waiting');

    const r = await boot(story(STAGES, 'restart final-call'));
    await r.play('touch bell');
    for (let i = 0; i < 4; i++) await r.play('wait');
    expect(await r.play('smell bell')).toContain('in-ten');
    await r.play('touch bell');
    expect(await r.play('smell bell')).toContain('in-waiting');
  });

  it('holds its place inside a stage while stopped, and across a save', async () => {
    const b = await bootTurns(story(STAGES));
    await b.turn('touch bell');
    await b.turn('wait');
    await b.turn('wait');
    const engine = b.engine as unknown as { createSaveData(): ISaveData; loadSaveData(data: ISaveData): void };
    const save = engine.createSaveData();
    await b.turn('wait');
    await b.turn('wait');
    expect(b.world.getStateValue(KEY)).toMatchObject({ turn: 'ten-minutes', spent: 1 });
    engine.loadSaveData(save);
    expect(b.world.getStateValue(KEY)).toMatchObject({ turn: 'waiting', spent: 2 });

    const s = await boot(story(STAGES, 'start final-call\n    stop final-call when final-call is ten-minutes'));
    await s.play('touch bell');
    for (let i = 0; i < 4; i++) await s.play('wait');
    await s.play('touch bell');
    await s.play('wait');
    expect(s.world.getStateValue(KEY)).toMatchObject({ phase: 'stopped', turn: 'ten-minutes', spent: 1 });
  });

  it('goes back one turn inside a stage on an undo', async () => {
    const b = await boot(story(STAGES));
    await b.play('touch bell');
    await b.play('wait');
    await b.play('wait');
    expect(b.world.getStateValue(KEY)).toMatchObject({ turn: 'waiting', spent: 2 });
    await b.play('undo');
    expect(b.world.getStateValue(KEY)).toMatchObject({ turn: 'waiting', spent: 1 });
  });

  it('refuses a length that is no whole number of turns', () => {
    for (const bad of ['waiting for 0 turns', 'waiting for turns', 'waiting for 3', 'waiting for 3 minutes']) {
      expect(errorsOf(story(`  ${bad}\n  ten-minutes\n  last-call`))).toContain('parse.timer-length');
    }
  });

  it('refuses a statement under a stage, which would be printed as words (fault 80)', () => {
    expect(errorsOf(story('  waiting\n    phrase rung\n  ten-minutes\n  last-call'))).toContain('parse.timer-stage-text');
    expect(errorsOf(story('  waiting\n    nothing\n  ten-minutes\n  last-call'))).toContain('parse.timer-stage-text');
  });

  it('refuses a `when` of `select on` that is no stage (issue 1070)', () => {
    expect(errorsOf(story('  waiting\n  ten-minutes'))).toContain('analysis.undeclared-state');
  });
});
