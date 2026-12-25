/**
 * issue-1031-goal-line-variants.test.ts — a line a goal says is printed with
 * what its phrase needs (GH #1031) and with its speaker (GH #1028), the same in
 * a conversation and outside one. Real engine, parser and language; no doubles.
 * Owner context: story-loader tests.
 */
import { describe, expect, it } from 'vitest';
import { TraitType, type WorldModel } from '@sharpee/world-model';
import { bootTurns } from './helpers/boot-turns';

/** Bram says `line` when the player comes in, and again when they come back. */
const story = (step: string, listener = '', active = 'the player is in the Office') => `story
  title: Goal Lines
  authors:
    T
  id: goal-lines
  story-version: 0.0.1

before the game starts
  change the player to the clerk
end before

create the Porch
  a room
  north to the Office

  A porch.

create the Office
  a room
  south to the Porch, audible

  An office.

create the clerk
  a person, playable
  in the Porch

  A clerk.

create Bram
  a person, proper
  in the Office
  mood calm

  A tall man.

  goal report, high
    active when ${active}
    ${step}
  end goal
${listener}
define phrase b-one, cycling
  "Bram one."
or
  "Bram one again."
end phrase

define phrase b-greets
  {capitalize the speaker} says hello.
end phrase

define phrase b-hums, verbatim
  La   la.
end phrase
`;

/** Someone with a character model, so a line to her opens a conversation. */
const CARA = `
create Cara
  a person, proper
  in the Office
  mood calm

  A short woman.
`;

/** Walk in, leave, and walk in again; the text of the two arrivals. */
async function twoVisits(source: string) {
  const game = await bootTurns(source);
  const first = await game.turnText('north');
  await game.turnText('south');
  // A conversation holds a goal back for four turns, so let it lapse outside.
  for (let i = 0; i < 6; i++) await game.turnText('wait');
  const second = await game.turnText('north');
  return { game, first, second };
}

/** How often the cycle of `b-one` has moved, as the world saves it. */
const cycleOf = (world: WorldModel) =>
  (world.getCapability('textState') as Record<string, Record<string, number>> | undefined)?.chord?.['b-one'];

const sceneOf = (events: Array<{ type: string; data: unknown }>) =>
  events
    .filter((e) => e.type === 'character.line.spoken')
    .map((e) => (e.data as { sceneId?: string }).sceneId);

describe('a goal says a phrase with variants (GH #1031)', () => {
  it('outside a conversation, prints the first text and then the next', async () => {
    const { first, second } = await twoVisits(story('say b-one to the player'));
    expect(sceneOf(first.events)).toEqual([undefined]);
    expect(first.text).toContain('"Bram one."');
    expect(second.text).toContain('"Bram one again."');
    expect(first.text + second.text).not.toContain('variants');
  });

  it('in a conversation, prints the first text and then the next', async () => {
    const { game, first, second } = await twoVisits(story('say b-one to Cara', CARA));
    expect(game.world.getEntity(game.id('cara'))!.has(TraitType.CHARACTER_MODEL)).toBe(true);
    expect(sceneOf(first.events)).toEqual([expect.any(String)]);
    expect(first.text).toContain('"Bram one."');
    expect(second.text).toContain('"Bram one again."');
    expect(first.text + second.text).not.toContain('variants');
  });

  it('on an `act` step, prints the first text and then the next', async () => {
    const { first, second } = await twoVisits(story('act b-one'));
    expect(first.text).toContain('"Bram one."');
    expect(second.text).toContain('"Bram one again."');
  });

  it('heard from the next room, tells the first text and then the next', async () => {
    const game = await bootTurns(story('say b-one to Cara\n    say b-one to Cara', CARA, 'the player is in the Porch'));
    const heard: string[] = [];
    for (let i = 0; i < 8; i++) heard.push(...((await game.turnText('wait')).text.match(/You hear: .*/g) ?? []));
    expect(heard).toEqual(['You hear: ""Bram one.""', 'You hear: ""Bram one again.""']);
    expect(cycleOf(game.world)).toBe(2);
  });

  it('heard in the dark, tells the first text and then the next', async () => {
    const source = story('say b-one to the player').replace('create the Office\n  a room\n', 'create the Office\n  a room, dark\n');
    const { game, first, second } = await twoVisits(source);
    expect(first.text).toContain('You hear: ""Bram one.""');
    expect(second.text).toContain('You hear: ""Bram one again.""');
    expect(cycleOf(game.world)).toBe(2);
  });

  it('prints a verbatim phrase with its spaces kept', async () => {
    const { first } = await twoVisits(story('say b-hums'));
    expect(first.text).toContain('La   la.');
  });
});

describe('a goal\'s phrase names its speaker (GH #1028)', () => {
  it('on an `act` step', async () => {
    const { first } = await twoVisits(story('act b-greets'));
    expect(first.text).toContain('Bram says hello.');
  });

  it.each([
    ['outside a conversation', 'say b-greets to the player', '', undefined],
    ['in a conversation', 'say b-greets to Cara', CARA, expect.any(String)],
  ])('%s', async (_where, step, listener, scene) => {
    const { first } = await twoVisits(story(step, listener));
    expect(sceneOf(first.events)).toEqual([scene]);
    expect(first.text).toContain('Bram says hello.');
  });
});
