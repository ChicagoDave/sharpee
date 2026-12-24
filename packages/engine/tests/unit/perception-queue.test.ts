/**
 * What every actor perceives, on the real engine: each event is put to the
 * NPCs the actor phase runs, waits in their queues, and reaches their
 * behaviors on their next turn. The queues ride the save and the undo.
 *
 * A real `GameEngine`, its own actor phase and the standard actions; the
 * only thing written for the test is what an NPC's behavior does.
 *
 * Public interface: none (tests).
 * Owner context: `@sharpee/engine` — the turn cycle.
 *
 * References: ADR-400 D3, D4, D7 and D8; Acceptances 6, 7 and 9.
 */

import { describe, expect, it } from 'vitest';
import type { ISemanticEvent } from '@sharpee/core';
import { IFActions, type NpcBehavior, type Percept } from '@sharpee/stdlib';
import {
  ActorTrait,
  ConcealedStateTrait,
  ContainerTrait,
  Direction,
  EntityType,
  HealthTrait,
  NightVisionTrait,
  NpcTrait,
  RoomTrait,
  type IFEntity,
} from '@sharpee/world-model';
import type { GameEngine } from '../../src/game-engine';
import { SaveRestoreService } from '../../src/session/save-restore-service';
import { PERCEPTION_QUEUES_KEY } from '../../src/events/perception-queues';
import { setupTestEngineWithStory } from '../test-helpers/setup-test-engine';

/** A hall with the player, a coin and Orrin in it, and a yard to the east. No perception service is passed. */
function stage(onTurn: NpcBehavior['onTurn'] = () => undefined) {
  const { engine, world, player } = setupTestEngineWithStory();
  const hall = world.getEntity(world.getLocation(player.id)!)!;
  const yard = world.createEntity('Yard', EntityType.ROOM);
  hall.add(new RoomTrait({ exits: { [Direction.EAST]: { destination: yard.id } } }));
  yard.add(new RoomTrait({ exits: { [Direction.WEST]: { destination: hall.id } } }));
  const coin = world.createEntity('coin', EntityType.OBJECT);
  world.moveEntity(coin.id, hall.id);

  const orrin = person('Orrin', hall, 'watcher');
  const perceived: Percept[][] = [];
  engine.getNpcService().registerBehavior({
    id: 'watcher',
    onTurn: (context) => {
      if (context.npc.id === orrin.id) perceived.push([...context.perceived]);
      onTurn(context);
    },
  });

  function person(name: string, room: IFEntity, behaviorId: string): IFEntity {
    const actor = world.createEntity(name, EntityType.ACTOR);
    actor.add(new ActorTrait());
    actor.add(new ContainerTrait());
    actor.add(new NpcTrait({ behaviorId, canMove: true, announcesMovement: true }));
    actor.add(new HealthTrait({ health: 5, maxHealth: 5 }));
    world.moveEntity(actor.id, room.id);
    return actor;
  }

  const events: ISemanticEvent[] = [];
  engine.on('event', (e: ISemanticEvent) => { events.push(e); });
  return { engine, world, player, hall, yard, coin, orrin, perceived, events, person };
}

const typesOf = (percepts: readonly Percept[] | undefined): string[] => (percepts ?? []).map((p) => p.event.type);

/** Register a plugin that runs after the actor phase and returns these events once. */
function afterTheActors(engine: GameEngine, make: () => ISemanticEvent[]): void {
  let done = false;
  engine.getPluginRegistry().register({
    id: 'test.late',
    priority: 1,
    onAfterAction: () => (done ? [] : ((done = true), make())),
  });
}

function shelfFalls(location: string, actor?: string): ISemanticEvent {
  return {
    id: 'shelf-falls', type: 'test.event.shelf_fell', timestamp: 1,
    entities: { location, ...(actor ? { actor } : {}) }, data: {},
  };
}

describe('an NPC sees the player with its own eyes (playerVisible)', () => {
  const visibleOnATurn = async (arrange: (s: ReturnType<typeof stage>) => void): Promise<boolean> => {
    const seen: boolean[] = [];
    const s = stage((context) => { seen.push(context.playerVisible); });
    await s.engine.start();
    seen.length = 0;
    arrange(s);
    await s.engine.executeTurn('wait');
    expect(seen).toHaveLength(1);
    return seen[0];
  };

  it('is true for a player standing in the same lit room', async () => {
    expect(await visibleOnATurn(() => undefined)).toBe(true);
  });

  it('is false when the player is in another room', async () => {
    expect(await visibleOnATurn(({ world, orrin, yard }) => { world.moveEntity(orrin.id, yard.id); })).toBe(false);
  });

  it('is false for a hidden player in a lit room', async () => {
    expect(await visibleOnATurn(({ player, hall }) => {
      player.add(new ConcealedStateTrait({ targetId: hall.id, position: 'behind', quality: 'good' }));
    })).toBe(false);
  });

  it('is false in the dark, and true there for an NPC that sees in the dark', async () => {
    const darken = (hall: IFEntity): void => { hall.get(RoomTrait)!.requiresLight = true; };
    expect(await visibleOnATurn(({ hall }) => darken(hall))).toBe(false);
    expect(await visibleOnATurn(({ hall, orrin }) => {
      darken(hall);
      orrin.add(new NightVisionTrait());
    })).toBe(true);
  });
});

describe('an NPC acts on what it perceived', () => {
  it('sees the player take the coin and picks up the lamp in answer, in the same turn', async () => {
    const { engine, world, coin, orrin, hall, player, perceived } = stage((context) => {
      const theft = context.perceived.find((p) => p.event.type === 'if.event.taken');
      if (theft) context.act(IFActions.TAKING, { directObject: context.world.getEntity(lamp.id)! });
    });
    const lamp = world.createEntity('lamp', EntityType.OBJECT);
    world.moveEntity(lamp.id, hall.id);
    await engine.start();

    await engine.executeTurn('take coin');

    expect(world.getLocation(coin.id)).toBe(player.id);
    const theft = perceived[0].find((p) => p.event.type === 'if.event.taken')!;
    expect(theft).toMatchObject({ presence: 'present', perceived: true, sense: 'sight' });
    expect(theft.event.entities.actor).toBe(player.id);
    expect(world.getLocation(lamp.id)).toBe(orrin.id);
  });

  it('perceives nothing of it from the next room, or when the player is hidden', async () => {
    const away = stage();
    away.world.moveEntity(away.orrin.id, away.yard.id);
    await away.engine.start();
    await away.engine.executeTurn('take coin');
    expect(away.world.getLocation(away.coin.id)).toBe(away.player.id);
    expect(typesOf(away.perceived[0])).not.toContain('if.event.taken');

    const hidden = stage();
    await hidden.engine.start();
    hidden.player.add(new ConcealedStateTrait({ targetId: hidden.hall.id, position: 'behind', quality: 'good' }));
    await hidden.engine.executeTurn('take coin');
    expect(hidden.world.getLocation(hidden.coin.id)).toBe(hidden.player.id);
    expect(typesOf(hidden.perceived[0])).not.toContain('if.event.taken');
  });

  it('is told of another NPC’s act', async () => {
    const { engine, world, coin, hall, perceived, person } = stage((context) => {
      if (context.npc.id === vey.id && context.turnCount === 1) {
        context.act(IFActions.TAKING, { directObject: context.world.getEntity(coin.id)! });
      }
    });
    const vey = person('Vey', hall, 'watcher');
    await engine.start();

    await engine.executeTurn('wait');
    await engine.executeTurn('wait');

    expect(world.getLocation(coin.id)).toBe(vey.id);
    const taken = perceived[1].filter((p) => p.event.type === 'if.event.taken');
    expect(taken).toHaveLength(1);
    expect(taken[0].event.entities.actor).toBe(vey.id);
  });

  it('is never told of its own act, which another NPC beside it is', async () => {
    const veySaw: Percept[] = [];
    const { engine, world, coin, orrin, hall, perceived, person } = stage((context) => {
      if (context.npc.id === vey.id) veySaw.push(...context.perceived);
      if (context.npc.id === orrin.id && context.turnCount === 1) {
        context.act(IFActions.TAKING, { directObject: context.world.getEntity(coin.id)! });
      }
    });
    const vey = person('Vey', hall, 'watcher');
    await engine.start();

    await engine.executeTurn('wait');
    await engine.executeTurn('wait');

    expect(world.getLocation(coin.id)).toBe(orrin.id);
    expect(typesOf(veySaw)).toContain('if.event.taken');
    expect(typesOf(perceived[1])).not.toContain('if.event.taken');
  });

  it('has what it perceived when the player leaves its room and when the player enters it', async () => {
    const { engine, orrin, yard, person } = stage();
    const brannoc = person('Brannoc', yard, 'porter');
    const atTheDoor: Record<string, string[]> = {};
    const note: NpcBehavior['onTurn'] = (context) => { atTheDoor[context.npc.id] = typesOf(context.perceived); };
    engine.getNpcService().registerBehavior({
      id: 'porter', onTurn: () => undefined, onPlayerEnters: note, onPlayerLeaves: note,
    });
    orrin.get(NpcTrait)!.behaviorId = 'porter';
    await engine.start();

    await engine.executeTurn('east');

    expect(atTheDoor[orrin.id]).toContain('if.event.actor_exited');
    expect(atTheDoor[brannoc.id]).toContain('if.event.actor_entered');
    expect(atTheDoor[brannoc.id]).not.toContain('if.event.actor_exited');
  });

  it('sees an NPC leave the room it is standing in', async () => {
    const { engine, world, hall, yard, perceived, person } = stage((context) => {
      if (context.npc.id === vey.id && context.turnCount === 1) context.act(IFActions.GOING, { direction: Direction.EAST });
    });
    const vey = person('Vey', hall, 'watcher');
    await engine.start();

    await engine.executeTurn('wait');
    await engine.executeTurn('wait');

    expect(world.getLocation(vey.id)).toBe(yard.id);
    expect(typesOf(perceived[1])).toContain('if.event.actor_exited');
    expect(typesOf(perceived[1])).not.toContain('if.event.actor_entered');
  });

  it('gets the event as its producer made it: no actor is filled in, only the turn and transaction', async () => {
    const { engine, hall, player, perceived, events } = stage();
    afterTheActors(engine, () => [shelfFalls(hall.id)]);
    await engine.start();

    await engine.executeTurn('wait');
    await engine.executeTurn('wait');

    const fell = perceived[1].find((p) => p.event.type === 'test.event.shelf_fell')!;
    expect(fell.event.entities).toEqual({ location: hall.id });
    expect(fell.event.data).toEqual({ turn: 1, _transactionId: 'txn:1:plugin:test.late' });
    expect(events.find((e) => e.type === 'test.event.shelf_fell')!.entities.actor).toBe(player.id);
  });
});

describe('a queue is drained once and saved with the world', () => {
  it('a percept gathered late in a turn is read on the next turn, and not again', async () => {
    const { engine, hall, perceived } = stage();
    afterTheActors(engine, () => [shelfFalls(hall.id)]);
    await engine.start();
    await engine.executeTurn('wait');
    await engine.executeTurn('wait');
    await engine.executeTurn('wait');
    expect(perceived.map((turn) => typesOf(turn).filter((t) => t === 'test.event.shelf_fell').length)).toEqual([0, 1, 0]);
  });

  it('percepts wait, in order, through an input that runs no actor phase', async () => {
    const { engine, hall, perceived } = stage();
    afterTheActors(engine, () => [shelfFalls(hall.id), { ...shelfFalls(hall.id), id: 'dust', type: 'test.event.dust_settled' }]);
    await engine.start();
    await engine.executeTurn('wait');
    const refused = await engine.executeTurn('frobnicate');
    expect(refused.success).toBe(false);
    expect(perceived).toHaveLength(1);

    await engine.executeTurn('take coin');

    const types = typesOf(perceived[1]);
    expect(types.slice(0, 2)).toEqual(['test.event.shelf_fell', 'test.event.dust_settled']);
    expect(types.indexOf('if.event.taken')).toBeGreaterThan(1);
  });

  it('a real act waiting in the queue comes back from a save as it went in', async () => {
    const { engine, world, coin, hall, orrin, person } = stage((context) => {
      if (context.npc.id === vey.id) context.act(IFActions.TAKING, { directObject: context.world.getEntity(coin.id)! });
    });
    const vey = person('Vey', hall, 'watcher');
    await engine.start();
    await engine.executeTurn('wait');
    const waiting = world.getStateValue(PERCEPTION_QUEUES_KEY)[orrin.id] as Percept[];
    expect(typesOf(waiting)).toContain('if.event.taken');
    const before = JSON.parse(JSON.stringify(waiting));
    const service = new SaveRestoreService();
    const saved = JSON.parse(JSON.stringify(service.createSaveData(engine)));
    world.setStateValue(PERCEPTION_QUEUES_KEY, {});

    service.loadSaveData(saved, engine);

    const restored = world.getStateValue(PERCEPTION_QUEUES_KEY)[orrin.id] as Percept[];
    expect(restored).toEqual(before);
    expect(restored.find((p) => p.event.type === 'if.event.taken')!.event.entities.actor).toBe(vey.id);
  });

  it('a save taken with a percept waiting restores it, and it is read on the next turn', async () => {
    const { engine, world, hall, orrin, perceived } = stage();
    afterTheActors(engine, () => [shelfFalls(hall.id)]);
    await engine.start();
    await engine.executeTurn('wait');
    const service = new SaveRestoreService();
    const saved = JSON.parse(JSON.stringify(service.createSaveData(engine)));

    await engine.executeTurn('wait');
    expect(world.getStateValue(PERCEPTION_QUEUES_KEY)?.[orrin.id] ?? []).toEqual([]);
    perceived.length = 0;

    service.loadSaveData(saved, engine);
    expect(typesOf(world.getStateValue(PERCEPTION_QUEUES_KEY)[orrin.id])).toEqual(['test.event.shelf_fell']);
    await engine.executeTurn('wait');
    expect(typesOf(perceived[0])).toContain('test.event.shelf_fell');
  });

  it('an undo puts back the percepts the undone turn had read', async () => {
    const { engine, hall, perceived } = stage();
    afterTheActors(engine, () => [shelfFalls(hall.id)]);
    await engine.start();
    await engine.executeTurn('wait');
    await engine.executeTurn('take coin');
    expect(typesOf(perceived[1])).toContain('test.event.shelf_fell');

    expect(engine.undo()).toBe(true);
    await engine.executeTurn('wait');

    expect(typesOf(perceived[2])).toContain('test.event.shelf_fell');
    expect(typesOf(perceived[2])).not.toContain('if.event.taken');
  });

  it('an actor that went down after perceiving has no queue after the next drain', async () => {
    const { engine, world, hall, orrin, perceived } = stage();
    afterTheActors(engine, () => [shelfFalls(hall.id)]);
    await engine.start();
    await engine.executeTurn('wait');
    expect(world.getStateValue(PERCEPTION_QUEUES_KEY)[orrin.id]).toHaveLength(1);

    const health = orrin.get(HealthTrait)!;
    health.health = 0;
    await engine.executeTurn('wait');
    expect(perceived).toHaveLength(1);
    expect(world.getStateValue(PERCEPTION_QUEUES_KEY)[orrin.id]).toBeUndefined();

    health.health = 5;
    await engine.executeTurn('wait');
    expect(typesOf(perceived[1])).not.toContain('test.event.shelf_fell');
  });
});

describe('who is asked', () => {
  it('an NPC that is down and the player get no queue; an NPC beside them does', async () => {
    const { engine, world, hall, orrin, player, person } = stage();
    const vey = person('Vey', hall, 'watcher');
    orrin.get(HealthTrait)!.health = 0;
    afterTheActors(engine, () => [shelfFalls(hall.id)]);
    await engine.start();

    await engine.executeTurn('wait');

    const queues = world.getStateValue(PERCEPTION_QUEUES_KEY);
    expect(typesOf(queues[vey.id])).toEqual(['test.event.shelf_fell']);
    expect(Object.keys(queues)).not.toContain(orrin.id);
    expect(Object.keys(queues)).not.toContain(player.id);
  });
});

describe('an engine given no perception service', () => {
  it('still tags what happened elsewhere as absent and what happened here as present', async () => {
    const { engine, hall, yard, orrin, events } = stage();
    afterTheActors(engine, () => [shelfFalls(yard.id, orrin.id), { ...shelfFalls(hall.id, orrin.id), id: 'here' }]);
    await engine.start();
    await engine.executeTurn('wait');
    expect(events.filter((e) => e.type === 'test.event.shelf_fell').map((e) => e.presence)).toEqual(['absent', 'present']);
  });
});
