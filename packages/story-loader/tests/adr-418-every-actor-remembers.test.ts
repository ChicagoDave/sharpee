/**
 * adr-418-every-actor-remembers.test.ts: memory in a Chord story, on the real
 * path: compiled source, the loader's binding and `GameEngine.executeTurn`
 * (ADR-418 Acceptance 14).
 */
import { describe, expect, it } from 'vitest';
import { RecallBehavior, type MemorySubject } from '@sharpee/world-model';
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

const slateFell: MemorySubject = { kind: 'story-event', name: 'slate-fell' };

describe('a story event that a story raises', () => {
  it('is remembered by those who perceived it, and not by someone in another room (Acceptance 14)', async () => {
    const { engine, world, player } = bootEngine(SOURCE, 1);
    const [hobb, bess] = ['Hobb', 'Bess'].map((name) => world.getAllEntities().find((entity) => entity.name === name)!);
    await engine.start();
    await engine.executeTurn('wait');
    expect(RecallBehavior.recall(player, slateFell, world)).toBe('none');
    await engine.executeTurn('take slate');
    expect(RecallBehavior.recall(player, slateFell, world)).toBe('held');
    expect(RecallBehavior.recall(hobb, slateFell, world)).toBe('held');
    expect(RecallBehavior.recall(bess, slateFell, world)).toBe('none');
  });
});
