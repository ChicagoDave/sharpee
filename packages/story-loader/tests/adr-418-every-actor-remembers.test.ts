/**
 * adr-418-every-actor-remembers.test.ts: memory in a Chord story, on the real
 * path: compiled source, the loader's binding and `GameEngine.executeTurn`
 * (ADR-418).
 */
import { describe, expect, it } from 'vitest';
import { RecallBehavior } from '@sharpee/world-model';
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
