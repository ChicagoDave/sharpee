/**
 * adr-418-every-actor-remembers.test.ts: memory in a Chord story, on the real
 * path: compiled source, the loader's binding and `GameEngine.executeTurn`
 * (ADR-418).
 */
import { describe, expect, it } from 'vitest';
import { MemoryBehavior, RecallBehavior } from '@sharpee/world-model';
import { CHAPTER_CURRENT_KEY } from '@sharpee/ext-chapters';
import { bootEngine } from './helpers/boot-engine';

const SOURCE = `story
  title: The Cooper's Yard
  authors:
    T
  id: coopers-yard
  story-version: 0.0.1

create the Yard
  a room
  down to the Cellar

  A cobbled yard.

create the Cellar
  a room
  up to the Yard

  Barrels.

create the loose slate
  a thing, singular
  in the Yard

  A slate that has slipped from the roof.

  after the player taking
    emit slate-fell
  end after

create Hobb
  a person, proper
  pronouns he
  in the Yard

  The cooper.

create Bess
  a person, proper
  pronouns she
  in the Cellar

  The cellar-hand.

create Ann
  a person, proper
  playable
  pronouns she
  starts in the Yard

  You.

before the game starts
  change the player to Ann
end before
`;

describe('the people of a story', () => {
  it('each remember what they saw, where it was last, and nothing they were not there for', async () => {
    const { engine, world, player } = bootEngine(SOURCE, 1);
    const named = (name: string) => world.getAllEntities().find((entity) => entity.name === name)!;
    const [hobb, bess, slate, cellar, yard] = ['Hobb', 'Bess', 'loose slate', 'Cellar', 'Yard'].map(named);
    await engine.start();
    await engine.executeTurn('wait');
    for (const actor of [player, hobb]) expect(RecallBehavior.hasMark(actor, slate.id, 'seen', world)).toBe(true);
    expect(RecallBehavior.recall(bess, slate.id, world)).toBe('none');
    await engine.executeTurn('take slate');
    await engine.executeTurn('down');
    await engine.executeTurn('drop slate');
    expect(RecallBehavior.lastPlace(bess, slate.id, world)).toBe(cellar.id);
    expect(RecallBehavior.lastPlace(hobb, slate.id, world)).toBe(yard.id);
  });
});

/** Two playable people, a room with its own words for a first visit, and a chapter that waits on it. */
const TWO = `story
  title: The Mill
  authors:
    T
  id: the-mill
  story-version: 0.0.1
  use chapters

define chapters
  yard - Chapter I
    begins when the game starts
  mill - Chapter II
    begins when the player visits the Mill for the first time
end chapters

create the Yard
  a room
  east to the Mill

  A yard.

create the Mill
  a room
  west to the Yard

  first time
    Sacks to the rafters, as you had never seen.

  A mill.

create Bea
  a person, proper
  playable
  pronouns she
  starts in the Yard

  You.

create Cal
  a person, proper
  playable
  pronouns he
  in the Yard

  You.

before the game starts
  change the player to Bea
end before
`;

describe('a first visit (Acceptance 15)', () => {
  const boot = async () => {
    const booted = bootEngine(TWO, 1);
    const { engine, world } = booted;
    const [bea, cal, yard, mill] = ['Bea', 'Cal', 'Yard', 'Mill'].map((name) => world.getAllEntities().find((entity) => entity.name === name)!);
    const printed: string[] = [];
    engine.on('text:output', (blocks) => { printed.push(JSON.stringify(blocks)); });
    await engine.start();
    await engine.runOpening();
    const play = async (input: string) => {
      printed.length = 0;
      await engine.executeTurn(input);
      return printed.join('');
    };
    const chapter = () => world.getStateValue(CHAPTER_CURRENT_KEY);
    return { engine, world, bea, cal, yard, mill, play, chapter };
  };
  const FIRST = 'as you had never seen';

  it('is each playable person\'s own: the second gets the first-visit words after the first has been there', async () => {
    const { engine, world, bea, cal, mill, play } = await boot();
    expect(await play('east')).toContain(FIRST);
    expect(await play('look')).not.toContain(FIRST);
    expect(RecallBehavior.hasMark(bea, mill.id, 'been-in', world)).toBe(true);
    expect(RecallBehavior.hasMark(cal, mill.id, 'been-in', world)).toBe(false);
    engine.switchPlayer(cal.id);
    expect(world.playerCharacter.id).toBe(cal.id);
    expect(await play('east')).toContain(FIRST);
    await play('west');
    expect(await play('east')).not.toContain(FIRST);
  });

  it('comes again for someone who has forgotten the room', async () => {
    const { bea, mill, play } = await boot();
    await play('east');
    await play('west');
    MemoryBehavior.forget(bea, mill.id);
    expect(await play('east')).toContain(FIRST);
  });

  it('begins a chapter on an arrival and not for the room the story starts in, whatever the player remembers', async () => {
    const { world, bea, yard, play, chapter } = await boot();
    expect(RecallBehavior.hasMark(bea, yard.id, 'been-in', world)).toBe(true);
    await play('wait');
    expect(chapter()).toBe('yard');
    MemoryBehavior.stopRemembering(bea);
    await play('east');
    expect(chapter()).toBe('mill');
  });
});
