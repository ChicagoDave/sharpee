/**
 * lines-by-manner.test.ts — a standard action whose line says how the thing was
 * done: INSERT and PUT, NIBBLE, DEVOUR and MUNCH, and a killed person's
 * possessions. Each test runs the real action through the phase runner, and
 * asserts what changed in the world beside the message id and its variables.
 *
 * Owner context: stdlib standard actions.
 */
import { describe, expect, test } from 'vitest';
import type { ISemanticEvent } from '@sharpee/core';
import { ActorTrait, CombatantTrait, ContainerTrait, EdibleTrait, EntityType, TraitType, type IFEntity, type WorldModel } from '@sharpee/world-model';
import type { Action } from '../../../src/actions/enhanced-types';
import { IFActions } from '../../../src/actions/constants';
import { attackingAction } from '../../../src/actions/standard/attacking';
import { eatingAction } from '../../../src/actions/standard/eating';
import { insertingAction } from '../../../src/actions/standard/inserting';
import { runExecutePhase, runReportPhase, runValidatePhase } from '../../../src/actions/lifecycle/phase-runner';
import { TEST_MARKER_TRAIT, createCommand, createRealTestContext, setupBasicWorld } from '../../test-utils';

type CommandOptions = Parameters<typeof createCommand>[1];

/** Run an action the player typed, which must validate, and give what it reported. */
function run(action: Action, world: WorldModel, options: CommandOptions): ISemanticEvent[] {
  const context = createRealTestContext(action, world, createCommand(action.id, options));
  const validation = runValidatePhase(action, context);
  expect(validation).toMatchObject({ valid: true });
  context.validationResult = validation;
  runExecutePhase(action, context);
  return runReportPhase(action, context);
}

/** The data of each event of a type. */
const dataOf = (events: ISemanticEvent[], type: string) => events.filter((e) => e.type === type).map((e) => e.data as Record<string, unknown>);

describe('INSERT and PUT put a thing in a container, each in its own words', () => {
  const setup = () => {
    const { world, player, room } = setupBasicWorld();
    const box = world.createEntity('tin box', EntityType.CONTAINER);
    box.add(new ContainerTrait());
    world.moveEntity(box.id, room.id);
    const coin = world.createEntity('copper coin', EntityType.OBJECT);
    world.moveEntity(coin.id, player.id);
    return { world, box, coin };
  };

  test.each([['insert', 'if.action.inserting.inserted'], ['put', 'if.action.putting.put_in']])('%s', (verb, messageId) => {
    const { world, box, coin } = setup();
    const events = run(insertingAction, world, { verb, entity: coin, secondEntity: box });
    expect(world.getLocation(coin.id)).toBe(box.id);
    expect(dataOf(events, 'if.event.put_in')).toEqual([
      expect.objectContaining({ messageId, itemId: coin.id, targetId: box.id, params: { item: expect.objectContaining({ name: 'copper coin' }), container: expect.objectContaining({ name: 'tin box' }) } }),
    ]);
  });

  test('a line a putting hook wrote is kept when INSERT was typed', () => {
    const { world, box, coin } = setup();
    world.registerActionInterceptor(TraitType.CONTAINER, IFActions.PUTTING, {
      postReport: () => ({ override: { messageId: 'story.box.rattles' } }),
    });
    const events = run(insertingAction, world, { verb: 'insert', entity: coin, secondEntity: box });
    expect(world.getLocation(coin.id)).toBe(box.id);
    expect(dataOf(events, 'if.event.put_in').map((data) => data.messageId)).toEqual(['story.box.rattles']);
  });
});

describe('a verb that says how the food was eaten', () => {
  /** Eat a held thing with the typed verb; give the line, and the servings left. */
  const eat = (verb: string, edible: ConstructorParameters<typeof EdibleTrait>[0] = {}) => {
    const { world, player } = setupBasicWorld();
    const food = world.createEntity('plum', EntityType.OBJECT);
    food.add(new EdibleTrait(edible));
    world.moveEntity(food.id, player.id);
    const command = createCommand(IFActions.EATING, { verb, entity: food });
    // The parser's verb phrase holds every word before the food; its head is the verb.
    command.parsed.structure.verb!.head = verb.split(' ')[0];
    const context = createRealTestContext(eatingAction, world, command);
    expect(runValidatePhase(eatingAction, context)).toMatchObject({ valid: true });
    runExecutePhase(eatingAction, context);
    const [data] = dataOf(runReportPhase(eatingAction, context), 'if.event.eaten');
    expect(data.params).toEqual({ item: expect.objectContaining({ name: 'plum' }) });
    return { line: data.messageId, servings: (food.get(TraitType.EDIBLE) as EdibleTrait).servings };
  };

  test.each([['eat', 'eaten'], ['nibble', 'nibbled'], ['nibble on', 'nibbled'], ['devour', 'devoured'], ['munch', 'munched'], ['munch on', 'munched']])(
    '%s prints its own line, and the food is eaten', (verb, line) => {
      expect(eat(verb)).toEqual({ line: `if.action.eating.${line}`, servings: 0 });
    });

  test('a line about the taste, the servings or the hunger comes first', () => {
    expect(eat('devour', { taste: 'delicious' } as ConstructorParameters<typeof EdibleTrait>[0]).line).toBe('if.action.eating.delicious');
    expect(eat('munch', { servings: 3 })).toEqual({ line: 'if.action.eating.eaten_some', servings: 2 });
    expect(eat('nibble', { satisfiesHunger: false } as ConstructorParameters<typeof EdibleTrait>[0]).line).toBe('if.action.eating.still_hungry');
  });
});

describe('what a killed person carried', () => {
  /** Attack `target`, with a combat hook that drops what it carries when the blow is one that drops things. */
  const attack = (victim: 'sentry' | 'player', outcome: { killed: boolean; carries: boolean }) => {
    const { world, player, room } = setupBasicWorld();
    const sentry = world.createEntity('sentry', EntityType.ACTOR);
    sentry.add(new ActorTrait());
    sentry.add(new ContainerTrait());
    world.moveEntity(sentry.id, room.id);
    const target: IFEntity = victim === 'player' ? player : sentry;
    target.add(new CombatantTrait());
    target.add({ type: TEST_MARKER_TRAIT });
    const whistle = world.createEntity('whistle', EntityType.OBJECT);
    world.moveEntity(whistle.id, outcome.carries ? target.id : room.id);
    world.registerActionInterceptor(TEST_MARKER_TRAIT, IFActions.ATTACKING, {
      postExecute(entity, w, _actor, data) {
        const dropped = w.getContents(entity.id).map((item) => item.id);
        for (const id of dropped) w.moveEntity(id, room.id);
        data.attackResult = {
          success: true, type: outcome.killed ? 'killed' : 'hit', damage: 1, remainingHitPoints: 0, targetDestroyed: false,
          targetKilled: outcome.killed, itemsDropped: dropped,
        };
      },
    });
    const context = createRealTestContext(attackingAction, world, createCommand(IFActions.ATTACKING, { entity: target }));
    // The player attacking themselves is refused before the blow, so that case
    // is set up at the report, as attacking-player-death.test.ts does.
    if (victim === 'player') {
      context.sharedData.attackResult = { success: true, type: 'killed', targetKilled: true, itemsDropped: [whistle.id] };
    } else {
      expect(runValidatePhase(attackingAction, context)).toMatchObject({ valid: true });
      runExecutePhase(attackingAction, context);
      expect(world.getLocation(whistle.id)).toBe(room.id);
    }
    return { target, whistle, events: runReportPhase(attackingAction, context) };
  };

  test('is told in one line, after the blow and before the death', () => {
    const { target, whistle, events } = attack('sentry', { killed: true, carries: true });
    expect(dataOf(events, 'if.event.items_spilled')).toEqual([{
      messageId: 'if.action.attacking.items_spilled', params: { target: expect.objectContaining({ name: 'sentry' }) },
      target: target.id, targetName: 'sentry', items: [whistle.id],
    }]);
    const types = events.map((e) => e.type);
    expect(types.indexOf('if.event.items_spilled')).toBeGreaterThan(types.indexOf('if.event.attacked'));
    expect(types.indexOf('if.event.items_spilled')).toBeLessThan(types.indexOf('if.event.death'));
  });

  test.each([
    ['the killed person carried nothing', 'sentry', { killed: true, carries: false }],
    ['a blow that does not kill makes them drop something', 'sentry', { killed: false, carries: true }],
    ['the player is the one killed', 'player', { killed: true, carries: true }],
  ] as const)('is not told when %s', (_when, victim, outcome) => {
    const { events } = attack(victim, outcome);
    expect(events.some((e) => e.type === 'if.event.attacked')).toBe(true);
    expect(dataOf(events, 'if.event.items_spilled')).toEqual([]);
  });
});
