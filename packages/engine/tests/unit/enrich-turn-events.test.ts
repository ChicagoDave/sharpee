/**
 * One enrichment funnel (ADR-334 D4): `enrichTurnEvents` stamps a batch
 * from its source and tells it as the player perceives it.
 *
 * The action funnel and the plugin funnel were two copies; this pins the
 * one function's contract — the transaction id each source produces, the
 * defaults filled in, an existing stamp left alone, and a description the
 * player cannot see replaced. What other actors perceive is pinned by
 * `perception-queue.test.ts`. `processEvent`'s
 * own stamping rules stay pinned by `adr-296-transaction-stamping.test.ts`.
 */

import { describe, it, expect } from 'vitest';
import type { ISemanticEvent } from '@sharpee/core';
import { ActorTrait, EntityType, RoomTrait, WorldModel, type IFEntity } from '@sharpee/world-model';
import { PerceptionService } from '@sharpee/stdlib';
import { enrichTurnEvents, transactionIdFor } from '../../src/turn/turn-event-processor';

function makeEvent(type: string, data?: Record<string, unknown>, entities: ISemanticEvent['entities'] = {}): ISemanticEvent {
  return { id: `e-${type}`, type, timestamp: 1, entities, data };
}

/** A world whose player stands in a dark room. */
function darkRoom(): { world: WorldModel; player: IFEntity; room: IFEntity } {
  const world = new WorldModel();
  const room = world.createEntity('Cellar', EntityType.ROOM);
  room.add(new RoomTrait({ requiresLight: true }));
  const player = world.createEntity('You', EntityType.ACTOR);
  player.add(new ActorTrait({ isPlayable: true }));
  world.moveEntity(player.id, room.id);
  world.setPlayer(player.id);
  return { world, player, room };
}

const stage = darkRoom();
const base = {
  turn: 4,
  playerId: 'player',
  locationId: 'hall',
  perception: { service: new PerceptionService(), player: stage.player, others: [], world: stage.world, onPercept: () => undefined }
};

describe('transactionIdFor', () => {
  it('names the action transaction and each plugin batch by its id', () => {
    expect(transactionIdFor(4, { kind: 'action' })).toBe('txn:4:action');
    expect(transactionIdFor(4, { kind: 'plugin', pluginId: 'npc' })).toBe('txn:4:plugin:npc');
  });
});

describe('enrichTurnEvents', () => {
  it('stamps every event of an action batch with the action transaction, creating data when absent', () => {
    const out = enrichTurnEvents([makeEvent('if.event.taken', { itemId: 'lamp' }), makeEvent('game.message')], { kind: 'action' }, base);
    expect(out.map((e) => (e.data as Record<string, unknown>)._transactionId)).toEqual(['txn:4:action', 'txn:4:action']);
    expect((out[0].data as Record<string, unknown>).turn).toBe(4);
  });

  it('stamps a plugin batch with that plugin’s transaction', () => {
    const out = enrichTurnEvents([makeEvent('npc.moved', {})], { kind: 'plugin', pluginId: 'npc' }, base);
    expect((out[0].data as Record<string, unknown>)._transactionId).toBe('txn:4:plugin:npc');
  });

  it('leaves an inherited transaction stamp alone', () => {
    const out = enrichTurnEvents([makeEvent('if.event.chained', { _transactionId: 'txn:3:action' })], { kind: 'action' }, base);
    expect((out[0].data as Record<string, unknown>)._transactionId).toBe('txn:3:action');
  });

  it('fills the player and their location as defaults and never mutates the input', () => {
    const input = makeEvent('if.event.taken', {});
    const [out] = enrichTurnEvents([input], { kind: 'action' }, base);
    expect(out.entities).toEqual({ actor: 'player', location: 'hall' });
    expect(input.entities).toEqual({});
    expect(input.data).toEqual({});
  });

  it('tells the batch as the player perceives it: a dark room is not described', () => {
    const { world, player, room } = darkRoom();
    const out = enrichTurnEvents(
      [makeEvent('if.event.room.description', {}, { actor: player.id, location: room.id }), makeEvent('action.failure', {})],
      { kind: 'action' },
      { turn: 4, playerId: player.id, locationId: room.id, perception: { ...base.perception, player, world } }
    );
    expect(out.map((e) => e.type)).toEqual(['if.event.perception.blocked', 'action.failure']);
    expect((out[1].data as Record<string, unknown>)._transactionId).toBe('txn:4:action');
  });
});
