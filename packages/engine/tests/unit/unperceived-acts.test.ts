/**
 * An act the player was there for and could not see, on the real engine: it
 * stays in the turn marked `perceived: false`, the default prose leaves it
 * out, and the omniscient prose shows it.
 *
 * A real `GameEngine`, its own actor phase, the standard actions and the
 * channel service's own prose rule; the only thing written for the test is
 * what an NPC's behavior does.
 *
 * Public interface: none (tests).
 * Owner context: `@sharpee/engine` — the turn cycle.
 *
 * References: ADR-400 D2 rule 6 and D9; Acceptance 10.
 */

import { describe, expect, it } from 'vitest';
import { packetProseText } from '@sharpee/channel-service';
import type { ISemanticEvent } from '@sharpee/core';
import type { TurnPacket } from '@sharpee/if-domain';
import { IFActions, PerceptionService } from '@sharpee/stdlib';
import {
  ActorTrait,
  ConcealedStateTrait,
  ContainerTrait,
  Direction,
  EntityType,
  NightVisionTrait,
  NpcTrait,
  RoomTrait,
  type IFEntity,
} from '@sharpee/world-model';
import { enrichTurnEvents } from '../../src/turn/turn-event-processor';
import { setupTestEngineWithStory } from '../test-helpers/setup-test-engine';

interface Stage {
  player: IFEntity;
  hall: IFEntity;
  yard: IFEntity;
  orrin: IFEntity;
  coin: IFEntity;
  move: (thing: IFEntity, to: IFEntity) => void;
}

/**
 * One turn in which Orrin, who sees in the dark, takes the coin beside the
 * player.
 */
async function turnWhereOrrinTakesTheCoin(arrange: (stage: Stage) => void, command = 'wait') {
  const { engine, world, player } = setupTestEngineWithStory();
  const hall = world.getEntity(world.getLocation(player.id)!)!;
  const yard = world.createEntity('Yard', EntityType.ROOM);
  hall.add(new RoomTrait({ exits: { [Direction.EAST]: { destination: yard.id } } }));
  yard.add(new RoomTrait({ exits: { [Direction.WEST]: { destination: hall.id } } }));
  const coin = world.createEntity('coin', EntityType.OBJECT);
  world.moveEntity(coin.id, hall.id);
  const orrin = world.createEntity('Orrin', EntityType.ACTOR);
  orrin.add(new ActorTrait());
  orrin.add(new ContainerTrait());
  orrin.add(new NightVisionTrait());
  orrin.add(new NpcTrait({ behaviorId: 'taker' }));
  world.moveEntity(orrin.id, hall.id);

  let acting = false;
  engine.getNpcService().registerBehavior({
    id: 'taker',
    onTurn: (context) => {
      if (acting) context.act(IFActions.TAKING, { directObject: coin });
    },
  });
  await engine.start();
  arrange({ player, hall, yard, orrin, coin, move: (thing, to) => { world.moveEntity(thing.id, to.id); } });
  acting = true;

  const events: ISemanticEvent[] = [];
  const packets: TurnPacket[] = [];
  // The stored events, as the funnel left them: the emitter hands out the
  // player's own before they are tagged.
  engine.getEventSource().subscribe((e) => { events.push(e); });
  engine.on('channel:packet', (packet: TurnPacket) => { packets.push(packet); });
  await engine.executeTurn(command);

  expect(world.getLocation(coin.id)).toBe(orrin.id);
  const payload = packets[packets.length - 1].payload;
  return {
    theft: events.find((e) => e.type === 'if.event.taken' && e.entities.actor === orrin.id)!,
    ownEvents: events.filter((e) => e.entities.actor === player.id),
    shown: packetProseText(payload),
    omniscient: packetProseText(payload, { presence: 'omniscient' }),
  };
}

const darken = ({ hall }: Stage): void => { hall.get(RoomTrait)!.requiresLight = true; };
const THEFT = /Taken\.|takes the coin/;

describe('an act the player cannot see (ADR-400 D9)', () => {
  it('in the dark, is marked and hidden, and the omniscient prose shows it', async () => {
    const { theft, shown, omniscient } = await turnWhereOrrinTakesTheCoin(darken);

    expect(theft).toMatchObject({ presence: 'present', perceived: false });
    expect(shown).not.toMatch(THEFT);
    expect(omniscient).toMatch(THEFT);
  });

  it('by somebody hidden in a lit room, is marked and hidden', async () => {
    const { theft, shown, omniscient } = await turnWhereOrrinTakesTheCoin(({ orrin, hall }) => {
      orrin.add(new ConcealedStateTrait({ targetId: hall.id, position: 'behind', quality: 'good' }));
    });

    expect(theft.perceived).toBe(false);
    expect(shown).not.toMatch(THEFT);
    expect(omniscient).toMatch(THEFT);
  });

  it('in the light, is not marked and shows', async () => {
    const { theft, shown } = await turnWhereOrrinTakesTheCoin(() => undefined);

    expect(theft.presence).toBe('present');
    expect(theft).not.toHaveProperty('perceived');
    expect(shown).toMatch(THEFT);
  });

  it('from another room, is absent and carries no mark', async () => {
    const { theft, shown } = await turnWhereOrrinTakesTheCoin(({ orrin, coin, yard, move }) => {
      move(orrin, yard);
      move(coin, yard);
    });

    expect(theft.presence).toBe('absent');
    expect(theft).not.toHaveProperty('perceived');
    expect(shown).not.toMatch(THEFT);
  });

  it('beside a player who is hidden, in the dark, is marked and hidden too', async () => {
    const { theft, shown } = await turnWhereOrrinTakesTheCoin((stage) => {
      darken(stage);
      stage.player.add(new ConcealedStateTrait({ targetId: stage.hall.id, position: 'behind', quality: 'good' }));
    });

    expect(theft).toMatchObject({ presence: 'concealed', perceived: false });
    expect(shown).not.toMatch(THEFT);
  });

  it.each([
    ['wait', /Time passes/],
    ['look', /dark/i],
  ])('never marks what the player does in the dark: %s', async (command, line) => {
    const { ownEvents, shown } = await turnWhereOrrinTakesTheCoin(darken, command);

    const located = ownEvents.filter((e) => e.presence !== undefined);
    expect(located.length).toBeGreaterThan(0);
    expect(located.map((e) => e.presence)).toEqual(located.map(() => 'present'));
    expect(ownEvents.filter((e) => 'perceived' in e)).toEqual([]);
    expect(shown).toMatch(line);
  });
});

describe('which events the funnel marks (ADR-400 D9)', () => {
  /** One event put through the funnel for a player in the hall. */
  function tell(dark: boolean, make: (hall: IFEntity, orrin: IFEntity, yard: IFEntity) => Partial<ISemanticEvent>): ISemanticEvent {
    const { world, player } = setupTestEngineWithStory();
    const hall = world.getEntity(world.getLocation(player.id)!)!;
    hall.add(new RoomTrait({ requiresLight: dark }));
    const yard = world.createEntity('Yard', EntityType.ROOM);
    yard.add(new RoomTrait());
    const orrin = world.createEntity('Orrin', EntityType.ACTOR);
    orrin.add(new ActorTrait());
    world.moveEntity(orrin.id, hall.id);
    const event: ISemanticEvent = {
      id: 'shelf', type: 'test.event.shelf_fell', timestamp: 1, entities: {}, data: {}, ...make(hall, orrin, yard),
    };
    const [told] = enrichTurnEvents([event], { kind: 'action' }, {
      turn: 1, playerId: player.id, locationId: hall.id,
      perception: { service: new PerceptionService(), player, others: [], world, onPercept: () => undefined },
    });
    return told;
  }

  it('one that nobody did, in the dark and not in the light', () => {
    expect(tell(true, (hall) => ({ entities: { location: hall.id } }))).toMatchObject({ presence: 'present', perceived: false });
    expect(tell(false, (hall) => ({ entities: { location: hall.id } }))).not.toHaveProperty('perceived');
  });

  it('none whose producer said the player was absent', () => {
    const told = tell(true, (hall, orrin) => ({ entities: { actor: orrin.id, location: hall.id }, presence: 'absent' }));
    expect(told.presence).toBe('absent');
    expect(told).not.toHaveProperty('perceived');
  });

  it('none elsewhere whose producer said the player was there', () => {
    const told = tell(true, (_hall, orrin, yard) => ({ entities: { actor: orrin.id, location: yard.id }, presence: 'present' }));
    expect(told.presence).toBe('present');
    expect(told).not.toHaveProperty('perceived');
  });

  it('not the line that tells the player they could not see', () => {
    const told = tell(true, (hall) => ({
      entities: { location: hall.id },
      data: { renderings: { sight: { messageId: 'test.shelf.seen' } } },
    }));
    expect(told.type).toBe('if.event.perception.blocked');
    expect(told.presence).toBe('present');
    expect(told).not.toHaveProperty('perceived');
  });
});
