/**
 * Golden test for smelling action - demonstrates testing olfactory interactions
 * 
 * This shows patterns for testing actions that:
 * - Allow actors to smell specific objects
 * - Detect general environmental scents
 * - Identify food and drink scents
 * - Detect burning/smoke from lit objects
 * - Check container contents for scents
 * - Handle distance limitations for smelling
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { smellingAction } from '../../../src/actions/standard/smelling';
import { IFActions } from '../../../src/actions/constants';
import { TraitType, ContainerTrait, EdibleTrait, LightSourceTrait, OpenableTrait, ScentTrait, RoomTrait, DoorTrait, type IFEntity, type WorldModel } from '@sharpee/world-model';
import {
  createRealTestContext,
  setupBasicWorld,
  expectEvent,
  executeWithValidation,
  TestData,
  createCommand
} from '../../test-utils';
import type { ActionContext } from '../../../src/actions/enhanced-types';

describe('smellingAction (Golden Pattern)', () => {
  describe('Action Metadata', () => {
    test('should have correct ID', () => {
      expect(smellingAction.id).toBe(IFActions.SMELLING);
    });

    test('should declare required messages', () => {
      expect(smellingAction.requiredMessages).toContain('not_visible');
      expect(smellingAction.requiredMessages).toContain('too_far');
      expect(smellingAction.requiredMessages).toContain('no_scent');
      expect(smellingAction.requiredMessages).toContain('room_scents');
      expect(smellingAction.requiredMessages).toContain('food_nearby');
      expect(smellingAction.requiredMessages).toContain('smoke_detected');
      expect(smellingAction.requiredMessages).toContain('no_particular_scent');
      expect(smellingAction.requiredMessages).toContain('food_scent');
      expect(smellingAction.requiredMessages).toContain('drink_scent');
      expect(smellingAction.requiredMessages).toContain('burning_scent');
      expect(smellingAction.requiredMessages).toContain('container_food_scent');
      expect(smellingAction.requiredMessages).toContain('smelled');
    });

    test('should belong to sensory group', () => {
      expect(smellingAction.group).toBe('sensory');
    });
  });

  describe('Smelling Specific Objects', () => {
    test('should detect food scent', () => {
      const { world, player, room } = setupBasicWorld();
      const bread = world.createEntity('fresh bread', 'object');
      bread.add(new EdibleTrait({ liquid: false }));
      world.moveEntity(bread.id, room.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING, {
        entity: bread
      }));
      
      const events = executeWithValidation(smellingAction, context);

      // Should emit SMELLED event with scent info and message
      expectEvent(events, 'if.event.smelled', {
        target: bread.id,
        hasScent: true,
        scentType: 'edible',
        messageId: expect.stringContaining('food_scent'),
        params: { target: { name: 'fresh bread' } }
      });
    });

    test('refuses a thing in another room as too far, even with its smell coming through', () => {
      const { world, room } = setupBasicWorld();
      const pantry = world.createEntity('Pantry', 'room');
      pantry.add(new RoomTrait());
      const door = world.createEntity('oak door', 'door');
      door.add(new DoorTrait({ room1: room.id, room2: pantry.id }));
      door.add(new OpenableTrait({ isOpen: true }));
      world.moveEntity(door.id, room.id);
      const bread = world.createEntity('fresh bread', 'object');
      bread.add(new EdibleTrait({ liquid: false }));
      world.moveEntity(bread.id, pantry.id);

      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING, { entity: bread }));
      expect(context.scopeResolver.canSmell(context.actor, bread)).toBe(true);
      expect(smellingAction.validate(context)).toMatchObject({ valid: false, error: 'too_far' });
    });

    test('should detect drink scent', () => {
      const { world, player } = setupBasicWorld();
      const coffee = world.createEntity('hot coffee', 'object');
      coffee.add(new EdibleTrait({ liquid: true }));
      world.moveEntity(coffee.id, player.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING, {
        entity: coffee
      }));
      
      const events = executeWithValidation(smellingAction, context);

      // Should emit SMELLED event with scent info and message
      expectEvent(events, 'if.event.smelled', {
        target: coffee.id,
        hasScent: true,
        scentType: 'drinkable',
        messageId: expect.stringContaining('drink_scent'),
        params: { target: { name: 'hot coffee' } }
      });
    });

    test('should detect burning scent from lit objects', () => {
      const { world, player, room } = setupBasicWorld();
      const torch = world.createEntity('burning torch', 'object');
      torch.add(new LightSourceTrait({ isLit: true }));
      world.moveEntity(torch.id, room.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING, {
        entity: torch
      }));
      
      const events = executeWithValidation(smellingAction, context);

      // Should emit SMELLED event with burning scent and message
      expectEvent(events, 'if.event.smelled', {
        target: torch.id,
        hasScent: true,
        scentType: 'burning',
        messageId: expect.stringContaining('burning_scent'),
        params: { target: { name: 'burning torch' } }
      });
    });

    test('should detect no scent from unlit light source', () => {
      const { world, player, room } = setupBasicWorld();
      const candle = world.createEntity('unlit candle', 'object');
      candle.add(new LightSourceTrait({ isLit: false }));
      world.moveEntity(candle.id, room.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING, {
        entity: candle
      }));
      
      const events = executeWithValidation(smellingAction, context);

      // Should emit SMELLED event with no_particular_scent message
      expectEvent(events, 'if.event.smelled', {
        target: candle.id,
        messageId: expect.stringContaining('no_particular_scent'),
        params: { target: { name: 'unlit candle' } }
      });
    });

    test('should detect food scent from open container', () => {
      const { world, player } = setupBasicWorld();
      
      const basket = world.createEntity('wicker basket', 'object');
      basket.add(new ContainerTrait());
      basket.add(new OpenableTrait({ isOpen: true }));
      
      const apple = world.createEntity('red apple', 'object');
      apple.add(new EdibleTrait());
      
      world.moveEntity(basket.id, player.id);
      world.moveEntity(apple.id, basket.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING, {
        entity: basket
      }));
      
      const events = executeWithValidation(smellingAction, context);

      // Should emit SMELLED event with container contents and message
      expectEvent(events, 'if.event.smelled', {
        target: basket.id,
        hasScent: true,
        scentType: 'container_contents',
        scentSources: [apple.id],
        messageId: expect.stringContaining('container_food_scent'),
        params: { target: { name: 'wicker basket' } }
      });
    });

    test('should detect no scent from closed container with food', () => {
      const { world, player } = setupBasicWorld();
      
      const box = world.createEntity('sealed box', 'object');
      box.add(new ContainerTrait());
      box.add(new OpenableTrait({ isOpen: false })); // Closed
      
      const cheese = world.createEntity('smelly cheese', 'object');
      cheese.add(new EdibleTrait());
      
      world.moveEntity(box.id, player.id);
      world.moveEntity(cheese.id, box.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING, {
        entity: box
      }));
      
      const events = executeWithValidation(smellingAction, context);

      // Should emit SMELLED event with no_particular_scent (container is closed)
      expectEvent(events, 'if.event.smelled', {
        target: box.id,
        messageId: expect.stringContaining('no_particular_scent'),
        params: { target: { name: 'sealed box' } }
      });
    });

    test('should detect no scent from ordinary objects', () => {
      const { world, player, room } = setupBasicWorld();
      const rock = world.createEntity('ordinary rock', 'object');
      world.moveEntity(rock.id, room.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING, {
        entity: rock
      }));
      
      const events = executeWithValidation(smellingAction, context);

      // Should emit SMELLED event with no_particular_scent message
      expectEvent(events, 'if.event.smelled', {
        target: rock.id,
        messageId: expect.stringContaining('no_particular_scent'),
        params: { target: { name: 'ordinary rock' } }
      });
    });
  });

  describe('Smelling the Environment', () => {
    test('should detect no scents in empty room', () => {
      const { world, player, room } = setupBasicWorld();
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING));
      // No command.directObject - smelling environment
      
      const events = executeWithValidation(smellingAction, context);

      // Should emit SMELLED event for environment with no_scent message
      expectEvent(events, 'if.event.smelled', {
        smellingEnvironment: true,
        roomId: room.id,
        messageId: expect.stringContaining('no_scent')
      });
    });

    test('should detect food in the room', () => {
      const { world, player, room } = setupBasicWorld();
      
      const sandwich = world.createEntity('ham sandwich', 'object');
      sandwich.add(new EdibleTrait());
      
      world.moveEntity(sandwich.id, room.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING));
      
      const events = executeWithValidation(smellingAction, context);

      // Should emit SMELLED event with food sources and message
      expectEvent(events, 'if.event.smelled', {
        smellingEnvironment: true,
        roomId: room.id,
        scentSources: [sandwich.id],
        messageId: expect.stringContaining('food_nearby')
      });
    });

    test('should detect smoke in the room', () => {
      const { world, player, room } = setupBasicWorld();
      
      const fireplace = world.createEntity('stone fireplace', 'object');
      fireplace.add(new LightSourceTrait({ isLit: true }));
      
      world.moveEntity(fireplace.id, room.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING));
      
      const events = executeWithValidation(smellingAction, context);

      // Should emit SMELLED event with smoke source and message
      expectEvent(events, 'if.event.smelled', {
        smellingEnvironment: true,
        roomId: room.id,
        scentSources: [fireplace.id],
        messageId: expect.stringContaining('smoke_detected')
      });
    });

    test('should prioritize smoke over food scents', () => {
      const { world, player, room } = setupBasicWorld();
      
      const candle = world.createEntity('lit candle', 'object');
      candle.add(new LightSourceTrait({ isLit: true }));
      
      const pie = world.createEntity('apple pie', 'object');
      pie.add(new EdibleTrait());
      
      world.moveEntity(candle.id, room.id);
      world.moveEntity(pie.id, room.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING));
      
      const events = executeWithValidation(smellingAction, context);

      // Should emit SMELLED event with both sources, smoke message takes priority
      expectEvent(events, 'if.event.smelled', {
        smellingEnvironment: true,
        roomId: room.id,
        scentSources: [candle.id, pie.id],
        messageId: expect.stringContaining('smoke_detected')
      });
    });

    test('should detect general room scents', () => {
      const { world, player, room } = setupBasicWorld();
      
      // Add an object that contributes to scent but isn't food or smoke
      const flowers = world.createEntity('bouquet of flowers', 'object');
      
      world.moveEntity(flowers.id, room.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING));
      
      const events = executeWithValidation(smellingAction, context);

      // Should emit SMELLED event with no_scent (flowers don't have EDIBLE or lit LIGHT_SOURCE)
      expectEvent(events, 'if.event.smelled', {
        smellingEnvironment: true,
        roomId: room.id,
        messageId: expect.stringContaining('no_scent')
      });
    });
  });

  describe('Distance and Accessibility', () => {
    test('should allow smelling items in inventory', () => {
      const { world, player } = setupBasicWorld();
      const perfume = world.createEntity('bottle of perfume', 'object');
      perfume.add(new EdibleTrait({ liquid: true })); // Liquid perfume
      world.moveEntity(perfume.id, player.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING, {
        entity: perfume
      }));
      
      const events = executeWithValidation(smellingAction, context);
      
      // Should succeed - item is carried
      expectEvent(events, 'if.event.smelled', {
        target: perfume.id,
        hasScent: true,
        scentType: 'drinkable'
      });
    });

    test('should allow smelling items in same room', () => {
      const { world, player, room } = setupBasicWorld();
      const cake = world.createEntity('chocolate cake', 'object');
      cake.add(new EdibleTrait());
      world.moveEntity(cake.id, room.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING, {
        entity: cake
      }));
      
      const events = executeWithValidation(smellingAction, context);
      
      // Should succeed - item is in same room
      expectEvent(events, 'if.event.smelled', {
        target: cake.id,
        hasScent: true,
        scentType: 'edible'
      });
    });
  });

  describe('Event Structure Validation', () => {
    test('should include proper entities in all events', () => {
      const { world, player, room } = setupBasicWorld();
      const soup = world.createEntity('hot soup', 'object');
      soup.add(new EdibleTrait());
      world.moveEntity(soup.id, room.id);
      
      const context = createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING, {
        entity: soup
      }));
      
      const events = executeWithValidation(smellingAction, context);
      
      events.forEach(event => {
        if (event.entities) {
          expect(event.entities.actor).toBe(player.id);
          expect(event.entities.target).toBe(soup.id);
          expect(event.entities.location).toBe(room.id);
        }
      });
    });
  });

  describe('Declared scents (ADR-392 D5, #668)', () => {
    /**
     * A box in `room`, open or closed, with `things` inside it. The box is
     * filled while open — the world refuses a move into a closed container —
     * and set to `isOpen` afterwards; each move is asserted so a refused
     * fixture cannot pass a scan test vacuously.
     */
    const box = (world: WorldModel, room: IFEntity, isOpen: boolean, ...things: IFEntity[]): IFEntity => {
      const tin = world.createEntity('tin box', 'object');
      tin.add(new ContainerTrait());
      const lid = new OpenableTrait({ isOpen: true });
      tin.add(lid);
      expect(world.moveEntity(tin.id, room.id)).toBe(true);
      for (const thing of things) {
        expect(world.moveEntity(thing.id, tin.id)).toBe(true);
      }
      lid.isOpen = isOpen;
      return tin;
    };

    const smellTarget = (world: WorldModel, target: IFEntity) =>
      executeWithValidation(smellingAction, createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING, { entity: target })));

    const smellRoom = (world: WorldModel) =>
      executeWithValidation(smellingAction, createRealTestContext(smellingAction, world, createCommand(IFActions.SMELLING)));

    test('a thing with a declared scent has a smell, not none', () => {
      const { world, room } = setupBasicWorld();
      const flowers = world.createEntity('bouquet of flowers', 'object');
      flowers.add(new ScentTrait());
      world.moveEntity(flowers.id, room.id);

      expectEvent(smellTarget(world, flowers), 'if.event.smelled', {
        target: flowers.id,
        hasScent: true,
        scentType: 'declared',
        strength: 'moderate',
        messageId: expect.stringContaining('declared_scent'),
        params: { target: { name: 'bouquet of flowers' } }
      });
    });

    test('a strong-scented thing inside a closed box is still smelled', () => {
      const { world, room } = setupBasicWorld();
      const incense = world.createEntity('stick of incense', 'object');
      incense.add(new ScentTrait({ strength: 'strong' }));
      box(world, room, false, incense);

      expectEvent(smellTarget(world, incense), 'if.event.smelled', {
        target: incense.id,
        hasScent: true,
        scentType: 'declared',
        strength: 'strong',
        messageId: expect.stringContaining('declared_scent')
      });
    });

    test('an edible keeps its food line over the generic scent line', () => {
      const { world, room } = setupBasicWorld();
      const cheese = world.createEntity('ripe cheese', 'object');
      cheese.add(new EdibleTrait());
      cheese.add(new ScentTrait({ strength: 'strong' }));
      world.moveEntity(cheese.id, room.id);

      expectEvent(smellTarget(world, cheese), 'if.event.smelled', {
        target: cheese.id,
        hasScent: true,
        scentType: 'edible',
        messageId: expect.stringContaining('food_scent')
      });
    });

    test('a lit light keeps its smoke line over the generic scent line', () => {
      const { world, room } = setupBasicWorld();
      const lamp = world.createEntity('oil lamp', 'object');
      lamp.add(new LightSourceTrait({ isLit: true }));
      lamp.add(new ScentTrait());
      world.moveEntity(lamp.id, room.id);

      expectEvent(smellTarget(world, lamp), 'if.event.smelled', {
        target: lamp.id,
        hasScent: true,
        scentType: 'burning',
        messageId: expect.stringContaining('burning_scent')
      });
    });

    test('smell names a strong-scented thing inside a closed box', () => {
      const { world, room } = setupBasicWorld();
      const incense = world.createEntity('stick of incense', 'object');
      incense.add(new ScentTrait({ strength: 'strong' }));
      box(world, room, false, incense);

      expectEvent(smellRoom(world), 'if.event.smelled', {
        smellingEnvironment: true,
        roomId: room.id,
        scentSources: [incense.id],
        messageId: expect.stringContaining('scents_nearby'),
        params: { sources: { kind: 'list', conj: 'and', items: [{ name: 'stick of incense' }] } }
      });
    });

    test('smell does not notice a plain edible inside a closed box', () => {
      const { world, room } = setupBasicWorld();
      const bread = world.createEntity('plain roll', 'object');
      bread.add(new EdibleTrait());
      box(world, room, false, bread);

      expectEvent(smellRoom(world), 'if.event.smelled', {
        smellingEnvironment: true,
        roomId: room.id,
        scentSources: undefined,
        messageId: expect.stringContaining('no_scent')
      });
    });

    test('smelly cheese inside a closed box keeps the food line', () => {
      const { world, room } = setupBasicWorld();
      const cheese = world.createEntity('ripe cheese', 'object');
      cheese.add(new EdibleTrait());
      cheese.add(new ScentTrait({ strength: 'strong' }));
      box(world, room, false, cheese);

      expectEvent(smellRoom(world), 'if.event.smelled', {
        smellingEnvironment: true,
        roomId: room.id,
        scentSources: [cheese.id],
        messageId: expect.stringContaining('food_nearby')
      });
    });

    test('a lit lamp inside an open basket is smelled as smoke', () => {
      const { world, room } = setupBasicWorld();
      const lamp = world.createEntity('oil lamp', 'object');
      lamp.add(new LightSourceTrait({ isLit: true }));
      box(world, room, true, lamp);

      expectEvent(smellRoom(world), 'if.event.smelled', {
        smellingEnvironment: true,
        roomId: room.id,
        scentSources: [lamp.id],
        messageId: expect.stringContaining('smoke_detected')
      });
    });

    test('smoke keeps its line beside a declared scent, and both are sources', () => {
      const { world, room } = setupBasicWorld();
      const lamp = world.createEntity('oil lamp', 'object');
      lamp.add(new LightSourceTrait({ isLit: true }));
      expect(world.moveEntity(lamp.id, room.id)).toBe(true);
      const incense = world.createEntity('stick of incense', 'object');
      incense.add(new ScentTrait());
      expect(world.moveEntity(incense.id, room.id)).toBe(true);

      expectEvent(smellRoom(world), 'if.event.smelled', {
        smellingEnvironment: true,
        roomId: room.id,
        scentSources: [lamp.id, incense.id],
        messageId: expect.stringContaining('smoke_detected')
      });
    });

    test('smell does not notice a declared scent in the next room', () => {
      const { world, room } = setupBasicWorld();
      const hallway = world.createEntity('Hallway', 'room');
      hallway.add(new RoomTrait());
      const door = world.createEntity('oak door', 'door');
      door.add(new DoorTrait({ room1: room.id, room2: hallway.id }));
      door.add(new OpenableTrait({ isOpen: true }));
      expect(world.moveEntity(door.id, room.id)).toBe(true);
      const incense = world.createEntity('stick of incense', 'object');
      incense.add(new ScentTrait({ strength: 'strong' }));
      expect(world.moveEntity(incense.id, hallway.id)).toBe(true);

      expectEvent(smellRoom(world), 'if.event.smelled', {
        smellingEnvironment: true,
        roomId: room.id,
        scentSources: undefined,
        messageId: expect.stringContaining('no_scent')
      });
    });
  });
});

