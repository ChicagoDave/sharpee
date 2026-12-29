/**
 * memory-forming.test.ts: everyone remembers each turn, on the real engine
 * with the standard actions (ADR-418 D2, D19, D20 and Amendment 1;
 * Acceptances 1 and 6 to 9). The only thing written for the test is a plugin that makes
 * an event happen.
 */
import { describe, expect, it } from 'vitest';
import type { ISemanticEvent } from '@sharpee/core';
import { SOUND_EVENT_TYPES } from '@sharpee/if-domain';
import {
  ActorTrait, ContainerTrait, Direction, EntityType, HealthTrait, ListenerTrait, MemoryBehavior, RecallBehavior, RoomTrait,
  type IFEntity,
} from '@sharpee/world-model';
import { INPUT_MODE_STATE_KEY } from '../../src/types';
import { SaveRestoreService } from '../../src/session/save-restore-service';
import { createMinimalStory, setupTestEngine } from '../test-helpers/setup-test-engine';

/** A hall with the player, a coin and Orrin in it, and a yard to the east with Vey in it. */
function stage() {
  const { engine, world } = setupTestEngine();
  engine.installStory(createMinimalStory());
  const player = world.playerCharacter;
  player.add(new ContainerTrait());
  const hall = world.getEntity(world.getLocation(player.id)!)!;
  const yard = world.createEntity('Yard', EntityType.ROOM);
  hall.add(new RoomTrait({ exits: { [Direction.EAST]: { destination: yard.id } } }));
  yard.add(new RoomTrait({ exits: { [Direction.WEST]: { destination: hall.id } } }));
  const coin = world.createEntity('coin', EntityType.OBJECT);
  world.moveEntity(coin.id, hall.id);
  const [orrin, vey] = [['Orrin', hall], ['Vey', yard]].map(([name, room]) => {
    const actor = world.createEntity(name as string, EntityType.ACTOR);
    actor.add(new ActorTrait());
    actor.add(new HealthTrait({ health: 5, maxHealth: 5 }));
    world.moveEntity(actor.id, (room as IFEntity).id);
    return actor;
  });
  const recall = (actor: IFEntity, thing: IFEntity) => RecallBehavior.recall(actor, thing.id, world);
  /** Have a plugin make these happen on the next turn. */
  const happen = (...events: Omit<ISemanticEvent, 'id' | 'timestamp'>[]) => {
    const waiting = events.map((event, i) => ({ ...event, id: `test-${i}`, timestamp: 1 }));
    engine.getPluginRegistry().register({ id: `test.${events[0].type}`, priority: 2, onAfterAction: () => waiting.splice(0) });
  };
  return { engine, world, player, hall, yard, coin, orrin, vey, recall, happen };
}

describe('the memory step', () => {
  it('has the player and everyone else remember what they see, with the place, after they have left it (Acceptances 1, 8)', async () => {
    const { engine, world, player, hall, yard, coin, orrin, vey, recall } = stage();
    await engine.start();
    await engine.executeTurn('wait');
    await engine.executeTurn('east');
    expect(world.getLocation(player.id)).toBe(yard.id);
    for (const actor of [player, orrin]) {
      expect(recall(actor, coin)).toBe('held');
      expect(RecallBehavior.lastPlace(actor, coin.id, world)).toBe(hall.id);
    }
    expect(recall(player, vey)).toBe('held');
    expect(recall(vey, player)).toBe('held');
    expect(recall(vey, coin)).toBe('none');
    expect(recall(orrin, vey)).toBe('none');
  });

  it('knows where a thing ended up when it moved in the turn, carried or not', async () => {
    const { engine, world, player, yard, coin, recall } = stage();
    await engine.start();
    await engine.executeTurn('take coin');
    await engine.executeTurn('east');
    await engine.executeTurn('drop coin');
    await engine.executeTurn('west');
    expect(recall(player, coin)).toBe('held');
    expect(RecallBehavior.lastPlace(player, coin.id, world)).toBe(yard.id);
  });

  it('counts turns as the engine does, and not for a command that takes none', async () => {
    const { engine, world } = stage();
    await engine.start();
    expect(RecallBehavior.currentTurn(world)).toBe(engine.getContext().currentTurn);
    for (const input of ['wait', 'help', 'wait', 'frotz the coin']) {
      await engine.executeTurn(input);
      expect(RecallBehavior.currentTurn(world), input).toBe(engine.getContext().currentTurn);
    }
  });

  it('remembers the first room once the opening is over, before any command', async () => {
    const { engine, player, hall, coin, recall } = stage();
    await engine.start();
    expect(recall(player, coin)).toBe('none');
    await engine.runOpening();
    expect(recall(player, hall)).toBe('held');
    expect(recall(player, coin)).toBe('held');
    expect(engine.getContext().currentTurn).toBe(1);
  });
});

describe('who forms none', () => {
  it('is anyone who has stopped remembering, until they start again (Acceptance 7)', async () => {
    const { engine, coin, orrin, player, recall } = stage();
    MemoryBehavior.stopRemembering(orrin);
    await engine.start();
    await engine.executeTurn('wait');
    expect(recall(orrin, coin)).toBe('none');
    expect(recall(player, coin)).toBe('held');
    MemoryBehavior.startRemembering(orrin);
    await engine.executeTurn('wait');
    expect(recall(orrin, coin)).toBe('held');
  });

  it('is anyone unconscious or dead, and one who wakes still has what they had (D20)', async () => {
    const { engine, world, hall, coin, orrin, recall } = stage();
    await engine.start();
    await engine.executeTurn('wait');
    const health = orrin.get(HealthTrait)!;
    const bell = world.createEntity('bell', EntityType.OBJECT);
    world.moveEntity(bell.id, hall.id);
    for (const points of [1, 0]) {
      health.health = points;
      await engine.executeTurn('wait');
      expect(recall(orrin, bell)).toBe('none');
    }
    expect(recall(orrin, coin)).toBe('held');
    health.health = 5;
    await engine.executeTurn('wait');
    expect(recall(orrin, bell)).toBe('held');
  });
});

describe('a passing sound', () => {
  it('is remembered of a sound\'s source when it was heard fully, and not when it was fainter', async () => {
    const { engine, world, yard, player, recall, happen } = stage();
    player.add(new ListenerTrait());
    const [bell, drum] = ['bell', 'drum'].map((name) => {
      const thing = world.createEntity(name, EntityType.OBJECT);
      world.moveEntity(thing.id, yard.id);
      return thing;
    });
    const heard = (source: IFEntity, audibilityTier: string) => ({
      type: SOUND_EVENT_TYPES.AUDIBILITY_HEARD, entities: { target: player.id, location: yard.id }, data: { sourceEntityId: source.id, audibilityTier },
    });
    happen(heard(bell, 'full'), heard(drum, 'presence-only'));
    await engine.start();
    await engine.executeTurn('wait');
    expect(RecallBehavior.recalled(player, bell.id, world)).toEqual({ subject: bell.id, marks: new Set(), lastPlace: yard.id });
    expect(recall(player, drum)).toBe('none');
  });
});

describe('what is noted while the turn runs', () => {
  it('has the place it happened in, wherever the thing is by the end of the turn', async () => {
    const { engine, world, player, hall, yard, coin, orrin, happen } = stage();
    player.add(new ListenerTrait());
    const vault = world.createEntity('Vault', EntityType.ROOM);
    vault.add(new RoomTrait());
    const bell = world.createEntity('bell', EntityType.OBJECT);
    for (const thing of [bell, coin]) world.moveEntity(thing.id, vault.id);
    happen(
      { type: SOUND_EVENT_TYPES.AUDIBILITY_HEARD, entities: { target: player.id, location: yard.id }, data: { sourceEntityId: bell.id, audibilityTier: 'full' } },
      { type: 'if.event.touched', entities: { actor: orrin.id, target: coin.id, location: hall.id }, data: {} },
    );
    await engine.start();
    await engine.executeTurn('wait');
    expect(RecallBehavior.lastPlace(player, bell.id, world)).toBe(yard.id);
    expect(RecallBehavior.recalled(orrin, coin.id, world)).toEqual({ subject: coin.id, marks: new Set(), lastPlace: hall.id });
  });

  it('gives way to where the thing is seen at the end of the turn', async () => {
    const { engine, world, hall, yard, coin, orrin, happen } = stage();
    for (const thing of [orrin, coin]) world.moveEntity(thing.id, yard.id);
    happen({ type: 'if.event.touched', entities: { actor: orrin.id, target: coin.id, location: hall.id }, data: {} });
    await engine.start();
    await engine.executeTurn('wait');
    expect(RecallBehavior.lastPlace(orrin, coin.id, world)).toBe(yard.id);
  });

  it('is a thing touched and gone by the end of the turn, for whoever touched it and nobody else', async () => {
    const { engine, world, hall, coin, orrin, vey, recall, happen } = stage();
    world.moveEntity(coin.id, null);
    happen({ type: 'if.event.touched', entities: { actor: orrin.id, target: coin.id, location: hall.id }, data: {} });
    await engine.start();
    await engine.executeTurn('wait');
    expect(recall(orrin, coin)).toBe('held');
    expect(recall(vey, coin)).toBe('none');
  });

  it('stays forgotten when it is forgotten after the touch, and is nobody\'s when it is deleted after it', async () => {
    for (const [after, state] of [['forgotten', 'forgotten'], ['deleted', 'none']]) {
      const { engine, world, player, coin, recall } = stage();
      await engine.start();
      engine.getPluginRegistry().register({ id: 'test.after', priority: 1, onAfterAction: () => {
        if (after === 'forgotten') MemoryBehavior.forget(player, coin.id);
        if (after === 'forgotten') world.moveEntity(coin.id, null);
        else world.removeEntity(coin.id);
        return [];
      } });
      await engine.executeTurn('touch coin');
      expect(recall(player, coin), after).toBe(state);
    }
  });

  it('is not kept by someone who was unconscious or had stopped remembering when it happened, and came to before the turn ended', async () => {
    for (const [out, back] of [
      [(actor: IFEntity) => { actor.get(HealthTrait)!.health = 1; }, (actor: IFEntity) => { actor.get(HealthTrait)!.health = 5; }],
      [(actor: IFEntity) => MemoryBehavior.stopRemembering(actor), (actor: IFEntity) => MemoryBehavior.startRemembering(actor)],
    ]) {
      const { engine, world, hall, coin, orrin, recall, happen } = stage();
      world.moveEntity(coin.id, null);
      happen({ type: 'if.event.touched', entities: { actor: orrin.id, target: coin.id, location: hall.id }, data: {} });
      engine.getPluginRegistry().register({ id: 'test.wakes', priority: 1, onAfterAction: () => { back(orrin); return []; } });
      out(orrin);
      await engine.start();
      await engine.executeTurn('wait');
      expect(recall(orrin, coin)).toBe('none');
      expect(recall(orrin, hall)).toBe('held');
    }
  });

  it('keeps its count of turns through an input mode that takes one', async () => {
    const { engine, world } = stage();
    engine.registerInputMode('menu', { advancesTurn: true, handleInput: () => [] });
    await engine.start();
    await engine.executeTurn('wait');
    world.setStateValue(INPUT_MODE_STATE_KEY, 'menu');
    await engine.executeTurn('1');
    expect(engine.getContext().currentTurn).toBe(3);
    expect(RecallBehavior.currentTurn(world)).toBe(3);
  });

  it('counts turns with the engine for AGAIN, a chained line and a refused command', async () => {
    const { engine, world } = stage();
    await engine.start();
    for (const input of ['wait', 'again', 'wait. wait', 'take vey', 'undo']) {
      await engine.executeTurn(input);
      expect(RecallBehavior.currentTurn(world), input).toBe(engine.getContext().currentTurn);
    }
  });
});

describe('over played turns', () => {
  it('a forgotten thing that is still in view is remembered again at the end of the turn (A4)', async () => {
    const { engine, player, coin, recall } = stage();
    await engine.start();
    await engine.executeTurn('wait');
    MemoryBehavior.forget(player, coin.id);
    expect(recall(player, coin)).toBe('forgotten');
    await engine.executeTurn('wait');
    expect(recall(player, coin)).toBe('held');
  });

  it('a memory lasts its number of turns after the player has left, and no longer (Acceptance 4)', async () => {
    const { engine, player, coin, recall } = stage();
    MemoryBehavior.setUsualLength(player, 3);
    await engine.start();
    await engine.executeTurn('wait');
    await engine.executeTurn('east');
    // The turn being played is the second after the coin was last seen.
    expect(recall(player, coin)).toBe('held');
    await engine.executeTurn('wait');
    expect(recall(player, coin)).toBe('held');
    await engine.executeTurn('wait');
    expect(recall(player, coin)).toBe('faded');
  });
});

describe('in the dark', () => {
  it('someone remembers what they carry and has not seen the room', async () => {
    const { engine, world, player, hall, coin } = stage();
    hall.get(RoomTrait)!.requiresLight = true;
    world.moveEntity(coin.id, player.id);
    await engine.start();
    await engine.executeTurn('wait');
    expect(RecallBehavior.recalled(player, coin.id, world)?.marks).toEqual(new Set());
    expect(RecallBehavior.hasMark(player, hall.id, 'seen', world)).toBe(false);
  });
});

describe('saving, restoring and undoing', () => {
  it('a save has the memories, what was forgotten and a length, and none of what came after it (Acceptances 6, 9)', async () => {
    const { engine, world, player, hall, coin, orrin, recall } = stage();
    await engine.start();
    await engine.executeTurn('wait');
    MemoryBehavior.forget(player, coin.id);
    MemoryBehavior.rememberFor(orrin, 2);
    const service = new SaveRestoreService();
    const save = JSON.parse(JSON.stringify(service.createSaveData(engine)));
    MemoryBehavior.rememberEverything(player, world);
    MemoryBehavior.startRemembering(orrin);
    await engine.executeTurn('wait');
    expect(recall(player, coin)).toBe('held');

    service.loadSaveData(save, engine);
    expect(recall(world.getEntity(player.id)!, coin)).toBe('forgotten');
    expect(recall(world.getEntity(player.id)!, hall)).toBe('held');
    expect(RecallBehavior.currentTurn(world)).toBe(2);
    MemoryBehavior.finishTurn(4, world);
    expect(recall(world.getEntity(orrin.id)!, coin)).toBe('faded');
  });

  it('an undo takes back the turn\'s memories', async () => {
    const { engine, world, player, yard, vey, recall } = stage();
    await engine.start();
    await engine.executeTurn('wait');
    await engine.executeTurn('east');
    expect(recall(player, yard)).toBe('held');
    expect(engine.undo()).toBe(true);
    const again = world.getEntity(player.id)!;
    expect(recall(again, yard)).toBe('none');
    expect(recall(again, vey)).toBe('none');
    expect(RecallBehavior.currentTurn(world)).toBe(engine.getContext().currentTurn);
  });

  it('the one played keeps what they remember when the role moves and comes back (Acceptance 8)', async () => {
    const { engine, player, coin, orrin, recall } = stage();
    orrin.get(ActorTrait)!.isPlayable = true;
    await engine.start();
    await engine.executeTurn('wait');
    engine.switchPlayer(orrin.id);
    await engine.executeTurn('take coin');
    await engine.executeTurn('east');
    expect(recall(player, coin)).toBe('held');
    engine.switchPlayer(player.id);
    await engine.executeTurn('wait');
    expect(recall(player, coin)).toBe('held');
    expect(recall(orrin, coin)).toBe('held');
  });
});
