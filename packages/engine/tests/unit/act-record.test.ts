/**
 * The record of an act, on the real engine: in a world that asks for them,
 * each act that succeeds makes one `if.event.acted`, which says who did what
 * to what, and is perceived by the one perception service like any event.
 *
 * A real `GameEngine`, its own actor phase and the standard actions; the only
 * thing written for the test is a phase that reads what each actor perceived.
 *
 * Public interface: none (tests).
 * Owner context: `@sharpee/engine` — the turn cycle.
 *
 * References: ADR-423 D12; ADR-400 D4.
 */

import { describe, expect, it } from 'vitest';
import type { ISemanticEvent } from '@sharpee/core';
import { ACTED_EVENT, actedOf } from '@sharpee/stdlib';
import { ActorTrait, ContainerTrait, Direction, EntityType, NpcTrait, OpenableTrait, RoomTrait, type IFEntity } from '@sharpee/world-model';
import { PERCEPTION_QUEUES_KEY } from '../../src/events/perception-queues';
import { setupTestEngineWithStory } from '../test-helpers/setup-test-engine';

/** A hall with the player, Orrin, a coin, a cup and a box with a pin in it, and a yard to the east with Una. */
async function stage({ records = true } = {}) {
  const { engine, world, player } = setupTestEngineWithStory();
  const hall = world.getEntity(world.getLocation(player.id)!)!;
  const yard = world.createEntity('Yard', EntityType.ROOM);
  hall.add(new RoomTrait({ exits: { [Direction.EAST]: { destination: yard.id } } }));
  yard.add(new RoomTrait({ exits: { [Direction.WEST]: { destination: hall.id } } }));
  const thing = (name: string, place: IFEntity): IFEntity => {
    const made = world.createEntity(name, EntityType.OBJECT);
    world.moveEntity(made.id, place.id);
    return made;
  };
  const coin = thing('coin', hall);
  const cup = thing('cup', hall);
  const box = thing('box', hall);
  box.add(new ContainerTrait());
  box.add(new OpenableTrait({ isOpen: true }));
  const pin = thing('pin', box);
  const person = (name: string, room: IFEntity): IFEntity => {
    const actor = world.createEntity(name, EntityType.ACTOR);
    actor.add(new ActorTrait());
    actor.add(new ContainerTrait());
    actor.add(new NpcTrait({ behaviorId: 'passive' }));
    world.moveEntity(actor.id, room.id);
    return actor;
  };
  const orrin = person('Orrin', hall);
  const una = person('Una', yard);
  if (records) world.registerActRecords();

  /** What each actor was handed of acts, turn by turn. */
  const seen: Array<Record<string, string[]>> = [];
  const names = new Map([[orrin.id, 'orrin'], [una.id, 'una'], [player.id, 'player']]);
  engine.getNpcService().registerTickPhase('test.seen', (_npcs, ctx) => {
    seen.push(Object.fromEntries([...names].map(([id, name]) => [name, ctx.perceivedBy(id).flatMap(({ event }) => actedOf(event)?.acts[0] ?? [])])));
    return [];
  });
  const events: ISemanticEvent[] = [];
  engine.on('event', (e: ISemanticEvent) => { events.push(e); });
  await engine.start();
  seen.length = 0;
  events.length = 0;
  /** One command, and the acts it recorded. */
  const acts = async (command: string) => {
    const from = events.length;
    await engine.executeTurn(command);
    return events.slice(from).filter((event) => event.type === ACTED_EVENT).map((event) => ({ ...actedOf(event)!, at: event.entities.location }));
  };
  return { engine, world, player, hall, yard, coin, cup, box, pin, orrin, una, seen, acts };
}

describe('the record of an act', () => {
  it('says who did what, where and to what, and nothing of an act that was refused', async () => {
    const { acts, player, hall, coin } = await stage();
    const [record, ...more] = await acts('take coin');
    expect(more).toEqual([]);
    expect(record).toMatchObject({ actorId: player.id, at: hall.id, acts: ['if.action.taking'], direct: coin.id });
    expect(await acts('take coin')).toEqual([]);
  });

  it('answers to every id the thing\'s own clauses would, and has both things', async () => {
    const { acts, pin, box, coin } = await stage();
    const [taken] = await acts('take pin from box');
    expect(taken).toMatchObject({ direct: pin.id, indirect: box.id });
    expect(taken.acts).toEqual(expect.arrayContaining(['if.action.removing', 'if.action.taking']));
    await acts('take coin');
    const [put] = await acts('put coin in box');
    expect(put).toMatchObject({ direct: coin.id, indirect: box.id });
    expect(put.acts).toEqual(expect.arrayContaining(['if.action.inserting', 'if.action.putting']));
  });

  it('is one for each thing of a list that it was done to', async () => {
    const { acts, coin, cup } = await stage();
    await acts('take coin');
    expect((await acts('take coin and cup')).map((one) => one.direct)).toEqual([cup.id]);
    expect((await acts('drop coin and cup')).map((one) => one.direct)).toEqual([coin.id, cup.id]);
  });

  it('a move is recorded where it began and where it ended, and each room\'s people see it once', async () => {
    const { acts, hall, yard, seen } = await stage();
    expect((await acts('east')).map((one) => [one.acts[0], one.at])).toEqual([['if.action.going', hall.id], ['if.action.going', yard.id]]);
    expect(seen.at(-1)).toEqual({ orrin: ['if.action.going'], una: ['if.action.going'], player: [] });
  });

  it('reaches those who see who acts, the player among them, and never whoever acted', async () => {
    const { acts, engine, seen, orrin, coin, world } = await stage();
    await acts('take cup');
    expect(seen.at(-1)).toEqual({ orrin: ['if.action.taking'], una: [], player: [] });
    let done = false;
    engine.getPluginRegistry().register({
      id: 'test.orrin-takes', priority: 399,
      onAfterAction: () => (done ? [] : ((done = true), [...engine.executeAsActor(orrin.id, 'if.action.taking', { directObject: coin }).events])),
    });
    await acts('wait');
    expect(world.getLocation(coin.id)).toBe(orrin.id);
    expect(seen.at(-1)).toEqual({ orrin: ['if.action.waiting'], una: [], player: ['if.action.taking'] });
  });

  it('is not made, and the player has no queue, in a world that does not ask', async () => {
    const { acts, world, player, seen } = await stage({ records: false });
    expect(await acts('take coin')).toEqual([]);
    expect(seen.at(-1)).toEqual({ orrin: [], una: [], player: [] });
    expect(Object.keys((world.getStateValue(PERCEPTION_QUEUES_KEY) as object | undefined) ?? {})).not.toContain(player.id);
  });
});
