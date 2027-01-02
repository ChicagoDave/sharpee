/**
 * adr-423-first-clause-that-holds.test.ts — ADR-423 D2, REAL-PATH: the
 * clauses of one block for one act are read from the top, and the first that
 * holds answers. Real compiler, parser, engine and save; no doubles.
 *
 * Behavior Statement — chooseClause and recordAnswer (clause-choice.ts)
 *   DOES: runs the first clause whose head fits, whose `while` holds and whose
 *         `, once` is not used up, and counts that clause alone, under its own
 *         key in the world's state.
 *   WHEN: a command reaches a block with clauses for its act. A refusal counts.
 *   BECAUSE: what changes and what is printed come from one clause, and two
 *            `, once` clauses with one head are two counts.
 *   REJECTS WHEN: no clause holds: nothing changes, and the platform answers.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/story-loader`.
 */
import { describe, expect, it } from 'vitest';
import type { ISaveData, ISemanticEvent } from '@sharpee/core';
import { GameEngine } from '@sharpee/engine';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import { EnglishParser } from '@sharpee/parser-en-us';
import { PerceptionService } from '@sharpee/stdlib';
import { WorldModel } from '@sharpee/world-model';
import { createStory } from '../src';
import { clauseOccurrenceKey, counterKey } from '../src/state-keys';
import { compileSource } from './helpers/boot-engine';

/** A one-room story around `blocks`, with a phrase for each key. */
const storyOf = (blocks: string, keys: string[]): string => `story
  title: First
  authors:
    T
  id: first
  story-version: 0.0.1

create the Hall
  a room

  A hall.

create a warden
  a person
  in the Hall

  A warden.

create a clerk
  a person
  in the Hall

  A clerk.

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

type SaveSeam = { createSaveData(): ISaveData; loadSaveData(data: ISaveData): void };

async function boot(source: string) {
  const ir = compileSource(source);
  const story = createStory(ir, { seed: 3 });
  const world = new WorldModel();
  const language = new EnglishLanguageProvider();
  const parser = new EnglishParser(language, { world });
  const stream: ISemanticEvent[] = [];
  const engine = new GameEngine({ world, parser, language, perceptionService: new PerceptionService(), config: { seed: 3, onEvent: (e) => stream.push(e) } });
  story.extendLanguage(language);
  story.extendParser(parser);
  engine.installStory(story);
  await engine.start();
  /** The message ids one command gave. */
  const play = async (command: string): Promise<string[]> => {
    stream.length = 0;
    const result = await engine.executeTurn(command);
    return [...result.events, ...stream].map((e) => (e.data as { messageId?: string } | undefined)?.messageId).filter((id): id is string => typeof id === 'string');
  };
  /** How often each of a thing's clauses has answered, in source order. */
  const answered = (entity: string): number[] =>
    ir.entities.find((one) => one.id === entity)!.onClauses.map((clause) => (world.getStateValue(clauseOccurrenceKey(clause.id)) as number | undefined) ?? 0);
  const counter = (name: string, entity: string) => world.getStateValue(counterKey(name, entity));
  return { world, play, answered, counter, saver: engine as unknown as SaveSeam };
}

const GULL = `create a gull
  a thing, singular
  in the Hall
  states: hungry, fed
  counter pecks
  counter cries

  A gull.

  on the player touching while the gull is hungry
    raise the gull's pecks by 1
    phrase pecked

  on the player touching while the lamp is lit-up
    raise the gull's cries by 1
    phrase cried

  on the player pushing
    change the gull to fed

create a lamp
  a thing, singular
  in the Hall
  states, reversible: lit-up, put-out

  A lamp.

  on the player pushing
    change the lamp to put-out

`;

describe('the first clause that holds answers (ADR-423 acceptance 4)', () => {
  it('runs the first of two that hold, and moves its counter alone', async () => {
    const { play, counter, answered } = await boot(storyOf(GULL, ['pecked', 'cried']));
    const said = await play('touch gull');
    expect(said).toContain('pecked');
    expect(said).not.toContain('cried');
    expect(counter('pecks', 'gull')).toBe(1);
    expect(counter('cries', 'gull') ?? 0).toBe(0);
    expect(answered('gull')).toEqual([1, 0, 0]);
  });

  it('goes on to the second when the first does not hold, and to the platform when none does', async () => {
    const { play, counter, answered } = await boot(storyOf(GULL, ['pecked', 'cried']));
    await play('push gull');
    expect(await play('touch gull')).toContain('cried');
    expect(counter('cries', 'gull')).toBe(1);

    await play('push lamp');
    const platform = await play('touch gull');
    expect(platform).not.toContain('pecked');
    expect(platform).not.toContain('cried');
    expect(platform.some((id) => id.startsWith('if.action.touching'))).toBe(true);
    expect(counter('pecks', 'gull') ?? 0).toBe(0);
    expect(counter('cries', 'gull')).toBe(1);
    expect(answered('gull')).toEqual([0, 1, 1]);
  });

  it('stops the thing\'s own clause where a trait\'s clause refuses', async () => {
    const source = storyOf(`define trait roped
  on the player pushing
    refuse roped-down

create a crate
  a thing, singular, roped
  in the Hall
  counter shoves

  A crate.

  on the player pushing
    raise the crate's shoves by 1
    phrase slides

`, ['roped-down', 'slides']);
    const { play, counter } = await boot(source);
    const said = await play('push crate');
    expect(said).toContain('roped-down');
    expect(said).not.toContain('slides');
    expect(counter('shoves', 'crate') ?? 0).toBe(0);
  });
});

describe('the faults of the old lists', () => {
  it('a clause that names a person, above a general refusal, answers for that person (fault 34)', async () => {
    const source = storyOf(`create a coin
  a thing, singular
  in the Hall

  A coin.

  on the player giving the coin to the warden while holding the coin
    refuse warden-waves

  on the player giving while holding the coin
    refuse keep-it

`, ['warden-waves', 'keep-it']);
    const { play, answered } = await boot(source);
    await play('take coin');
    const named = await play('give coin to warden');
    expect(named).toContain('warden-waves');
    expect(named).not.toContain('keep-it');
    expect(answered('coin')).toEqual([1, 0]);
    expect(await play('give coin to clerk')).toContain('keep-it');
    expect(answered('coin')).toEqual([1, 1]);
  });

  it('reasons are asked in the order they are written, on an action too (fault 40)', async () => {
    const source = storyOf(`create a bell
  a thing, singular
  in the Hall
  states: cracked, whole

  A bell.

define action tolling
  grammar
    toll the target
  on the player tolling while not holding the bell
    refuse not-in-hand
  on the player tolling while the bell is cracked
    refuse bell-cracked
  default responses
    no answer:
      phrase no-toll

`, ['not-in-hand', 'bell-cracked', 'no-toll']);
    const { play } = await boot(source);
    // Both reasons hold: the one written first is given.
    const both = await play('toll bell');
    expect(both).toContain('not-in-hand');
    expect(both).not.toContain('bell-cracked');
    await play('take bell');
    expect(await play('toll bell')).toContain('bell-cracked');
  });

  it('every part of an `or` counts (fault 192)', async () => {
    const source = storyOf(`create a medal
  a thing, singular
  in the Hall
  states: tin, silver, gold

  A medal.

  on the player pushing while not (the medal is silver or the medal is gold)
    refuse too-dull

  on the player pushing while the medal is silver or the medal is gold
    phrase shines

  on the player touching while the medal is tin
    change the medal to silver

  on the player touching while the medal is silver
    change the medal to gold

`, ['too-dull', 'shines']);
    const { play } = await boot(source);
    expect(await play('push medal')).toContain('too-dull');
    await play('touch medal');
    expect(await play('push medal')).toContain('shines');
    await play('touch medal');
    expect(await play('push medal')).toContain('shines');
  });
});

describe('two `, once` clauses with one head (ADR-388)', () => {
  const SOURCE = storyOf(`create a lamp
  a thing, singular
  in the Hall
  states, reversible: dim, bright

  A lamp.

  on the player touching while the lamp is dim, once
    phrase first-dim

  on the player touching while the lamp is bright, once
    refuse first-bright

  on the player pushing while the lamp is dim
    change the lamp to bright

  on the player pushing while the lamp is bright
    change the lamp to dim

`, ['first-dim', 'first-bright']);

  it('keep a count each through a save and a restore', async () => {
    const before = await boot(SOURCE);
    expect(await before.play('touch lamp')).toContain('first-dim');
    expect(before.answered('lamp').slice(0, 2)).toEqual([1, 0]);
    const save = before.saver.createSaveData();

    const after = await boot(SOURCE);
    after.saver.loadSaveData(save);
    expect(after.answered('lamp').slice(0, 2)).toEqual([1, 0]);
    // The first is used up, so the platform answers.
    expect(await after.play('touch lamp')).not.toContain('first-dim');
    expect(after.answered('lamp').slice(0, 2)).toEqual([1, 0]);

    await after.play('push lamp');
    expect(await after.play('touch lamp')).toContain('first-bright');
    expect(after.answered('lamp').slice(0, 2)).toEqual([1, 1]);
    // A refusal counts as its one time.
    expect(await after.play('touch lamp')).not.toContain('first-bright');
    expect(after.answered('lamp').slice(0, 2)).toEqual([1, 1]);
  });
});
