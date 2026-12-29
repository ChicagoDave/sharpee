/**
 * memory-forming.test.ts: everyone remembers each turn, on the real engine
 * with the standard actions (ADR-418 D2, D10, D14, D19, D20; Acceptances 1,
 * 6 to 9 and 14). The only thing written for the test is a plugin that makes
 * an event happen.
 */
import { describe, expect, it } from 'vitest';
import type { ISemanticEvent } from '@sharpee/core';
import { SOUND_EVENT_TYPES } from '@sharpee/if-domain';
import {
  ActorTrait, ContainerTrait, Direction, EntityType, HealthTrait, ListenerTrait, MemoryBehavior, RecallBehavior, RoomTrait,
  type IFEntity, type MemorySubject,
} from '@sharpee/world-model';
import { INPUT_MODE_STATE_KEY } from '../../src/types';
import { SaveRestoreService } from '../../src/session/save-restore-service';
import { createMinimalStory, setupTestEngine } from '../test-helpers/setup-test-engine';

const slateFell: MemorySubject = { kind: 'story-event', name: 'slate-fell' };
const about = (entity: IFEntity): MemorySubject => ({ kind: 'entity', id: entity.id });

/** A hall with the player, a coin and Orrin in it, and a yard to the east with Vey in it. */
function stage() {
  const { engine, world } = setupTestEngine();
  engine.installStory({ ...createMinimalStory(), storyEvents: ['slate-fell'] });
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
  const recall = (actor: IFEntity, subject: MemorySubject) => RecallBehavior.recall(actor, subject, world);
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
      expect(recall(actor, about(coin))).toBe('held');
      expect(RecallBehavior.lastPlace(actor, about(coin), world)).toBe(hall.id);
    }
    expect(recall(player, about(vey))).toBe('held');
    expect(recall(vey, about(player))).toBe('held');
    expect(recall(vey, about(coin))).toBe('none');
    expect(recall(orrin, about(vey))).toBe('none');
  });

  it('knows where a thing ended up when it moved in the turn, and what was carried and touched', async () => {
    const { engine, world, player, yard, coin, recall } = stage();
    await engine.start();
    await engine.executeTurn('take coin');
    expect(RecallBehavior.hasMark(player, about(coin), 'touched', world)).toBe(true);
    await engine.executeTurn('east');
    await engine.executeTurn('drop coin');
    await engine.executeTurn('west');
    expect(recall(player, about(coin))).toBe('held');
    expect(RecallBehavior.lastPlace(player, about(coin), world)).toBe(yard.id);
  });

  it('marks a thing touched by TOUCH, for whoever touched it', async () => {
    const { engine, world, player, coin, orrin } = stage();
    await engine.start();
    await engine.executeTurn('touch coin');
    expect(RecallBehavior.hasMark(player, about(coin), 'touched', world)).toBe(true);
    expect(RecallBehavior.hasMark(orrin, about(coin), 'touched', world)).toBe(false);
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
    expect(recall(player, about(coin))).toBe('none');
    await engine.runOpening();
    expect(recall(player, about(hall))).toBe('held');
    expect(recall(player, about(coin))).toBe('held');
    expect(engine.getContext().currentTurn).toBe(1);
  });
});

describe('who forms none', () => {
  it('is anyone not witnessing, until they are again (Acceptance 7)', async () => {
    const { engine, coin, orrin, player, recall } = stage();
    MemoryBehavior.setWitnessing(orrin, false);
    await engine.start();
    await engine.executeTurn('wait');
    expect(recall(orrin, about(coin))).toBe('none');
    expect(recall(player, about(coin))).toBe('held');
    MemoryBehavior.setWitnessing(orrin, true);
    await engine.executeTurn('wait');
    expect(recall(orrin, about(coin))).toBe('held');
  });

  it('is anyone unconscious or dead, and one who wakes still has what they had (D20)', async () => {
    const { engine, world, hall, coin, orrin, recall, happen } = stage();
    await engine.start();
    await engine.executeTurn('wait');
    const health = orrin.get(HealthTrait)!;
    const bell = world.createEntity('bell', EntityType.OBJECT);
    world.moveEntity(bell.id, hall.id);
    for (const points of [1, 0]) {
      health.health = points;
      await engine.executeTurn('wait');
      expect(recall(orrin, about(bell))).toBe('none');
    }
    happen({ type: 'slate-fell', entities: { location: hall.id }, data: {} });
    await engine.executeTurn('wait');
    expect(recall(orrin, slateFell)).toBe('none');
    expect(recall(orrin, about(coin))).toBe('held');
    health.health = 5;
    await engine.executeTurn('wait');
    expect(recall(orrin, about(bell))).toBe('held');
    expect(recall(orrin, slateFell)).toBe('none');
  });
});

describe('what happened', () => {
  it('is remembered by those who perceived a story event, and no other event is (Acceptance 14)', async () => {
    const { engine, world, hall, player, orrin, vey, recall, happen } = stage();
    happen({ type: 'slate-fell', entities: { location: hall.id }, data: {} }, { type: 'test.other', entities: { location: hall.id }, data: {} });
    await engine.start();
    await engine.executeTurn('wait');
    for (const actor of [player, orrin]) {
      expect(recall(actor, slateFell)).toBe('held');
      expect(RecallBehavior.lastPlace(actor, slateFell, world)).toBe(hall.id);
      expect(recall(actor, { kind: 'story-event', name: 'test.other' })).toBe('none');
    }
    expect(recall(vey, slateFell)).toBe('none');
  });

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
    expect(RecallBehavior.recalled(player, about(bell), world)).toMatchObject({ marks: new Set(['heard']), lastPlace: yard.id });
    expect(recall(player, about(drum))).toBe('none');
  });
});

describe('what is noted while the turn runs', () => {
  it('is not kept of a story event the player was said to be absent from', async () => {
    const { engine, player, recall, happen } = stage();
    happen({ type: 'slate-fell', entities: {}, data: {}, presence: 'absent' });
    await engine.start();
    await engine.executeTurn('wait');
    expect(recall(player, slateFell)).toBe('none');
  });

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
    expect(RecallBehavior.lastPlace(player, about(bell), world)).toBe(yard.id);
    expect(RecallBehavior.hasMark(orrin, about(coin), 'touched', world)).toBe(true);
    expect(RecallBehavior.lastPlace(orrin, about(coin), world)).toBe(hall.id);
  });

  it('gives way to where the thing is seen at the end of the turn', async () => {
    const { engine, world, hall, yard, coin, orrin, happen } = stage();
    for (const thing of [orrin, coin]) world.moveEntity(thing.id, yard.id);
    happen({ type: 'if.event.touched', entities: { actor: orrin.id, target: coin.id, location: hall.id }, data: {} });
    await engine.start();
    await engine.executeTurn('wait');
    expect(RecallBehavior.lastPlace(orrin, about(coin), world)).toBe(yard.id);
  });

  it('is dropped when the turn fails, and does not reach the next one', async () => {
    const { engine, world, player, coin } = stage();
    let fail = true;
    engine.getPluginRegistry().register({ id: 'test.fails', priority: 1, onAfterAction: () => { if (fail) throw new Error('planted'); return []; } });
    await engine.start();
    await engine.executeTurn('touch coin').catch(() => undefined);
    fail = false;
    await engine.executeTurn('wait');
    expect(RecallBehavior.hasMark(player, about(coin), 'seen', world)).toBe(true);
    expect(RecallBehavior.hasMark(player, about(coin), 'touched', world)).toBe(false);
  });

  it('is not kept by someone who was unconscious or not witnessing when it happened, and came to before the turn ended', async () => {
    for (const [out, back] of [
      [(actor: IFEntity) => { actor.get(HealthTrait)!.health = 1; }, (actor: IFEntity) => { actor.get(HealthTrait)!.health = 5; }],
      [(actor: IFEntity) => MemoryBehavior.setWitnessing(actor, false), (actor: IFEntity) => MemoryBehavior.setWitnessing(actor, true)],
    ]) {
      const { engine, hall, coin, orrin, recall, happen } = stage();
      happen({ type: 'slate-fell', entities: { location: hall.id }, data: {} });
      engine.getPluginRegistry().register({ id: 'test.wakes', priority: 1, onAfterAction: () => { back(orrin); return []; } });
      out(orrin);
      await engine.start();
      await engine.executeTurn('wait');
      expect(recall(orrin, slateFell)).toBe('none');
      expect(recall(orrin, about(coin))).toBe('held');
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

describe('in the dark', () => {
  it('someone remembers what they carry and has not seen the room', async () => {
    const { engine, world, player, hall, coin } = stage();
    hall.get(RoomTrait)!.requiresLight = true;
    world.moveEntity(coin.id, player.id);
    await engine.start();
    await engine.executeTurn('wait');
    expect(RecallBehavior.recalled(player, about(coin), world)?.marks).toEqual(new Set(['touched']));
    expect(RecallBehavior.hasMark(player, about(hall), 'seen', world)).toBe(false);
  });
});

describe('saving, restoring and undoing', () => {
  it('a save has the memories, a block and a moment, and does not bring back what was erased (Acceptances 6, 9)', async () => {
    const { engine, world, player, hall, coin, orrin, recall } = stage();
    await engine.start();
    await engine.executeTurn('wait');
    MemoryBehavior.markMoment('accident', world);
    MemoryBehavior.block(player, { subject: about(coin) }, world);
    MemoryBehavior.erase(orrin, { subject: about(coin) }, world);
    const service = new SaveRestoreService();
    const save = JSON.parse(JSON.stringify(service.createSaveData(engine)));
    MemoryBehavior.unblock(player, 'everything', world);
    MemoryBehavior.markMoment('accident', world);
    await engine.executeTurn('wait');
    expect(recall(orrin, about(coin))).toBe('held');

    service.loadSaveData(save, engine);
    expect(recall(world.getEntity(player.id)!, about(coin))).toBe('blocked');
    expect(recall(world.getEntity(player.id)!, about(hall))).toBe('held');
    expect(recall(world.getEntity(orrin.id)!, about(coin))).toBe('none');
    expect(RecallBehavior.momentTurn('accident', world)).toBe(2);
    expect(RecallBehavior.currentTurn(world)).toBe(2);
  });

  it('an undo takes back the turn\'s memories', async () => {
    const { engine, world, player, yard, vey, recall } = stage();
    await engine.start();
    await engine.executeTurn('wait');
    await engine.executeTurn('east');
    expect(recall(player, about(yard))).toBe('held');
    expect(engine.undo()).toBe(true);
    const again = world.getEntity(player.id)!;
    expect(recall(again, about(yard))).toBe('none');
    expect(recall(again, about(vey))).toBe('none');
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
    expect(recall(player, about(coin))).toBe('held');
    engine.switchPlayer(player.id);
    await engine.executeTurn('wait');
    expect(recall(player, about(coin))).toBe('held');
    expect(recall(orrin, about(coin))).toBe('held');
  });
});
