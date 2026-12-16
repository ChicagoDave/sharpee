/**
 * Golden test for examining action - demonstrates testing observation actions
 * 
 * This shows patterns for testing actions that:
 * - Provide information without changing state
 * - Handle multiple trait combinations
 * - Generate different messages based on object type
 * - Check visibility requirements
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';
import { examiningAction } from '../../../src/actions/standard/examining'; // Now from folder
import { IFActions } from '../../../src/actions/constants';
import { TraitType, ContainerTrait, SupporterTrait, IdentityTrait, RoomTrait, OpenableTrait, SwitchableTrait } from '@sharpee/world-model';
import {
  createRealTestContext,
  expectEvent,
  executeWithValidation,
  TestData,
  createCommand,
  setupBasicWorld
} from '../../test-utils';
import type { ActionContext } from '../../../src/actions/enhanced-types';

describe('examiningAction (Golden Pattern)', () => {
  describe('Action Metadata', () => {
    test('should have correct ID', () => {
      expect(examiningAction.id).toBe(IFActions.EXAMINING);
    });

    test('should declare required messages', () => {
      expect(examiningAction.requiredMessages).toContain('no_target');
      expect(examiningAction.requiredMessages).toContain('not_visible');
      expect(examiningAction.requiredMessages).toContain('examined');
      expect(examiningAction.requiredMessages).toContain('examined_self');
      expect(examiningAction.requiredMessages).toContain('examined_container');
      expect(examiningAction.requiredMessages).toContain('examined_supporter');
      expect(examiningAction.requiredMessages).toContain('examined_readable');
      expect(examiningAction.requiredMessages).toContain('examined_switchable');
      expect(examiningAction.requiredMessages).toContain('examined_wearable');
      expect(examiningAction.requiredMessages).toContain('examined_door');
      expect(examiningAction.requiredMessages).toContain('nothing_special');
      expect(examiningAction.requiredMessages).toContain('description');
      expect(examiningAction.requiredMessages).toContain('brief_description');
    });

    test('should belong to observation group', () => {
      expect(examiningAction.group).toBe('observation');
    });
  });

  describe('Precondition Checks', () => {
    test('should fail when no target specified', () => {
      const { world } = setupBasicWorld();
      const command = createCommand(IFActions.EXAMINING);
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        blocked: true,
        messageId: 'if.action.examining.no_target'
      });
    });

    test('should fail when target not visible', () => {
      const { world, player, room, object } = TestData.withObject('red ball');

      // Move object to a different room so it's not visible
      const otherRoom = world.createEntity('Other Room', 'room');
      otherRoom.add(new RoomTrait());
      world.moveEntity(object.id, otherRoom.id);

      const command = createCommand(IFActions.EXAMINING, {
        entity: object
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        blocked: true,
        // ADR-231 D1: scope.* keys are a shared registered namespace,
        // fully-qualified at the producer — never action-prefixed.
        messageId: 'scope.not_known',
        params: expect.objectContaining({
          target: expect.objectContaining({ name: 'red ball' })
        })
      });
    });

    test('should always allow examining self even if not visible', () => {
      const { world, player } = setupBasicWorld();

      const command = createCommand(IFActions.EXAMINING, {
        entity: player
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        targetId: player.id,
        targetName: 'yourself',
        self: true,
        // Descriptionless test player: the self fallback applies (the
        // described-player path is covered two tests down).
        messageId: 'if.action.examining.default_description_self'
      });
    });

    test('should fall back to default_description_self for a descriptionless player', () => {
      // EXAMINE ME with no authored player description no longer renders
      // blank: the self fallback selects default_description_self ("As
      // good-looking as ever." — David's wording ruling 2026-07-20).
      const { world, player } = setupBasicWorld();

      const command = createCommand(IFActions.EXAMINING, {
        entity: player
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        targetId: player.id,
        self: true,
        messageId: 'if.action.examining.default_description_self'
      });
    });

    test('should include the player description when examining self', () => {
      const { world, player } = setupBasicWorld();
      player.add(new IdentityTrait({ description: 'Just an ordinary visitor to the zoo.' }));

      const command = createCommand(IFActions.EXAMINING, {
        entity: player
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      // The `examined_self` template is `{description}` — the description param
      // must be supplied or it renders literally (regression: see #164).
      expectEvent(events, 'if.event.examined', {
        self: true,
        hasDescription: true,
        messageId: 'if.action.examining.examined_self',
        params: expect.objectContaining({
          description: 'Just an ordinary visitor to the zoo.'
        })
      });
    });
  });

  describe('Basic Examining', () => {
    test('should fall back to default_description for a descriptionless object (Phase 3a)', () => {
      // A simple object with no authored description no longer renders blank:
      // the generalized fallback selects default_description ("The red ball
      // is just a red ball.") with the item bound as a NounPhrase.
      const { world, player, object } = TestData.withObject('red ball');

      const command = createCommand(IFActions.EXAMINING, {
        entity: object
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        targetId: object.id,
        targetName: 'red ball',
        messageId: expect.stringContaining('default_description'),
        params: expect.objectContaining({
          item: expect.objectContaining({ name: 'red ball', kind: 'noun' })
        })
      });
    });

    test('should include description from identity trait', () => {
      const { world, player, object } = TestData.withObject('old painting', {
        [TraitType.IDENTITY]: {
          type: TraitType.IDENTITY,
          description: 'A faded landscape painting in a golden frame.',
          brief: 'A landscape painting.'
        }
      });

      const command = createCommand(IFActions.EXAMINING, {
        entity: object
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        hasDescription: true,
        hasBrief: true,
        messageId: expect.stringContaining('examined'),
        params: expect.objectContaining({
          target: expect.objectContaining({ name: 'old painting' }),
          description: 'A faded landscape painting in a golden frame.'
        })
      });
    });
  });

  describe('Container Examining', () => {
    test('should examine open container with contents', () => {
      const { world, player, room } = setupBasicWorld();

      const box = world.createEntity('wooden box', 'container');
      box.add(new ContainerTrait());
      box.add(new OpenableTrait({ isOpen: true }));
      box.add(new IdentityTrait({ name: 'wooden box', description: 'A sturdy wooden box.' }));
      world.moveEntity(box.id, room.id);

      const coin = world.createEntity('gold coin', 'object');
      const gem = world.createEntity('ruby', 'object');
      world.moveEntity(coin.id, box.id);
      world.moveEntity(gem.id, box.id);

      const command = createCommand(IFActions.EXAMINING, {
        entity: box
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        isContainer: true,
        isOpenable: true,
        isOpen: true,
        hasContents: true,
        contentCount: 2,
        contents: [
          { id: coin.id, name: 'gold coin' },
          { id: gem.id, name: 'ruby' }
        ],
        messageId: expect.stringContaining('examined_container'),
        params: expect.objectContaining({
          isOpen: true
        })
      });
    });

    test('should examine closed container', () => {
      const { world, player, object } = TestData.withObject('treasure chest', {
        [TraitType.IDENTITY]: {
          type: TraitType.IDENTITY,
          description: 'An iron-bound treasure chest.'
        },
        [TraitType.CONTAINER]: { type: TraitType.CONTAINER },
        [TraitType.OPENABLE]: {
          type: TraitType.OPENABLE,
          isOpen: false
        }
      });

      const command = createCommand(IFActions.EXAMINING, {
        entity: object
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        targetId: object.id,
        targetName: 'treasure chest',
        isContainer: true,
        isOpenable: true,
        isOpen: false,
        hasContents: false,
        contentCount: 0,
        contents: [],
        messageId: expect.stringContaining('examined_container'),
        params: expect.objectContaining({
          isOpen: false
        })
      });
    });

    test('should handle container without openable trait as always open', () => {
      const { world, player, object } = TestData.withObject('wicker basket', {
        [TraitType.IDENTITY]: {
          type: TraitType.IDENTITY,
          description: 'A loosely woven wicker basket.'
        },
        [TraitType.CONTAINER]: { type: TraitType.CONTAINER }
      });

      const command = createCommand(IFActions.EXAMINING, {
        entity: object
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        targetId: object.id,
        targetName: 'wicker basket',
        isContainer: true,
        isOpen: true,  // Default to open
        hasContents: false,
        contentCount: 0,
        contents: [],
        messageId: expect.stringContaining('examined_container'),
        params: expect.objectContaining({
          isOpen: true
        })
      });
    });
  });

  describe('Supporter Examining', () => {
    test('should examine supporter with objects', () => {
      const { world, player, room } = setupBasicWorld();

      const table = world.createEntity('oak table', 'supporter');
      table.add(new SupporterTrait());
      table.add(new IdentityTrait({ name: 'oak table', description: 'A heavy oak table.' }));
      world.moveEntity(table.id, room.id);

      const book = world.createEntity('old book', 'object');
      const lamp = world.createEntity('brass lamp', 'object');
      world.moveEntity(book.id, table.id);
      world.moveEntity(lamp.id, table.id);

      const command = createCommand(IFActions.EXAMINING, {
        entity: table
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        isSupporter: true,
        hasContents: true,
        contentCount: 2,
        messageId: expect.stringContaining('examined_supporter')
      });
    });
  });

  describe('Special Object Types', () => {
    test('should examine switchable device', () => {
      const { world, player, object } = TestData.withObject('desk lamp', {
        [TraitType.IDENTITY]: {
          type: TraitType.IDENTITY,
          description: 'An adjustable desk lamp.'
        },
        [TraitType.SWITCHABLE]: {
          type: TraitType.SWITCHABLE,
          isOn: true
        }
      });

      const command = createCommand(IFActions.EXAMINING, {
        entity: object
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        isSwitchable: true,
        isOn: true,
        messageId: expect.stringContaining('examined_switchable'),
        params: expect.objectContaining({
          isOn: true
        })
      });
    });

    // ADR-414 D1: a `detail` clause is author prose. The action stages it as
    // the plain string the trait holds, brackets and all; the engine reads
    // the brackets, with the story's registered names, when it renders.
    test('stages a detail clause as the plain string the trait holds, brackets unread', () => {
      const { world, object } = TestData.withObject('desk lamp', {
        [TraitType.IDENTITY]: {
          type: TraitType.IDENTITY,
          description: 'An adjustable desk lamp.'
        },
        [TraitType.SWITCHABLE]: {
          type: TraitType.SWITCHABLE,
          isOn: true,
          detailWhenOn: 'It burns with a [color-yellow:yellow] flame.'
        }
      });

      const command = createCommand(IFActions.EXAMINING, { entity: object });
      const events = executeWithValidation(examiningAction, createRealTestContext(examiningAction, world, command));

      const examined = events.find((event) => event.type === 'if.event.examined');
      expect((examined!.data as { params: { __slots__?: unknown } }).params.__slots__).toEqual({
        detail: ['It burns with a [color-yellow:yellow] flame.'],
      });
    });

    test('stages no detail slot when the thing has no clause to add', () => {
      const { world, object } = TestData.withObject('desk lamp', {
        [TraitType.IDENTITY]: { type: TraitType.IDENTITY, description: 'An adjustable desk lamp.' },
        [TraitType.SWITCHABLE]: { type: TraitType.SWITCHABLE, isOn: false, detailWhenOn: 'It hums.' }
      });

      const command = createCommand(IFActions.EXAMINING, { entity: object });
      const events = executeWithValidation(examiningAction, createRealTestContext(examiningAction, world, command));

      const examined = events.find((event) => event.type === 'if.event.examined');
      expect((examined!.data as { params: { __slots__?: unknown } }).params.__slots__).toBeUndefined();
    });

    test('should examine readable object', () => {
      const { world, player, object } = TestData.withObject('crumpled note', {
        [TraitType.IDENTITY]: {
          type: TraitType.IDENTITY,
          description: 'A crumpled note with hurried handwriting.'
        },
        [TraitType.READABLE]: {
          type: TraitType.READABLE,
          text: 'Meet me at midnight by the old oak tree.'
        }
      });

      const command = createCommand(IFActions.EXAMINING, {
        entity: object
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        isReadable: true,
        hasText: true,
        messageId: expect.stringContaining('examined_readable'),
        params: expect.objectContaining({
          text: 'Meet me at midnight by the old oak tree.'
        })
      });
    });

    test('should examine wearable object', () => {
      const { world, player, object } = TestData.withObject('red hat', {
        [TraitType.IDENTITY]: {
          type: TraitType.IDENTITY,
          description: 'A jaunty red hat.'
        },
        [TraitType.WEARABLE]: {
          type: TraitType.WEARABLE,
          worn: false,
          slot: 'head'
        }
      });

      const command = createCommand(IFActions.EXAMINING, {
        entity: object
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        isWearable: true,
        isWorn: false,
        messageId: expect.stringContaining('examined_wearable'),
        params: expect.objectContaining({
          isWorn: false
        })
      });
    });

    test('should examine locked door', () => {
      const { world, player, object } = TestData.withObject('oak door', {
        [TraitType.IDENTITY]: {
          type: TraitType.IDENTITY,
          description: 'A solid oak door.'
        },
        [TraitType.DOOR]: {
          type: TraitType.DOOR,
          connectsTo: 'room2'
        },
        [TraitType.OPENABLE]: {
          type: TraitType.OPENABLE,
          isOpen: false
        },
        [TraitType.LOCKABLE]: {
          type: TraitType.LOCKABLE,
          isLocked: true,
          keyId: 'brass_key'
        }
      });

      const command = createCommand(IFActions.EXAMINING, {
        entity: object
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      expectEvent(events, 'if.event.examined', {
        isDoor: true,
        isOpenable: true,
        isOpen: false,
        isLockable: true,
        isLocked: true,
        messageId: expect.stringContaining('examined_door'),
        params: expect.objectContaining({
          isLocked: true
        })
      });
    });
  });

  describe('Complex Objects', () => {
    test('should handle object with multiple traits', () => {
      const { world, player, room } = setupBasicWorld();

      // A container that is also a supporter and switchable (e.g., a display case with lights)
      const displayCase = world.createEntity('display case', 'container');
      displayCase.add(new ContainerTrait());
      displayCase.add(new SupporterTrait());
      displayCase.add(new IdentityTrait({ name: 'display case', description: 'A lit glass display case.' }));
      displayCase.add(new OpenableTrait({ isOpen: true }));
      displayCase.add(new SwitchableTrait({ isOn: true }));
      world.moveEntity(displayCase.id, room.id);

      const trophy = world.createEntity('golden trophy', 'object');
      world.moveEntity(trophy.id, displayCase.id);

      const command = createCommand(IFActions.EXAMINING, {
        entity: displayCase
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      // Container message takes precedence
      expectEvent(events, 'if.event.examined', {
        isContainer: true,
        isSupporter: true,
        isSwitchable: true,
        isOpen: true,
        isOn: true,
        hasContents: true,
        contentCount: 1,
        messageId: expect.stringContaining('examined_container'),
        params: expect.objectContaining({
          isOpen: true
        })
      });
    });
  });

  describe('Event Structure Validation', () => {
    test('should include proper entities in all events', () => {
      const { world, player, room, object } = TestData.withObject('ornate mirror');

      const command = createCommand(IFActions.EXAMINING, {
        entity: object
      });
      const context = createRealTestContext(examiningAction, world, command);

      const events = executeWithValidation(examiningAction, context);

      events.forEach(event => {
        if (event.entities) {
          expect(event.entities.actor).toBe(player.id);
          expect(event.entities.target).toBe(object.id);
          expect(event.entities.location).toBe(room.id);
        }
      });
    });
  });

  describe('Three-Phase Pattern Compliance', () => {
    test('should use report() to create all events', () => {
      const { world, player, room, object } = TestData.withObject('test object');

      const command = createCommand(IFActions.EXAMINING, {
        entity: object
      });
      const context = createRealTestContext(examiningAction, world, command);

      // Verify the action has the report and blocked methods (four-phase pattern)
      expect(examiningAction.report).toBeDefined();
      expect(examiningAction.blocked).toBeDefined();
      expect(typeof examiningAction.report).toBe('function');
      expect(typeof examiningAction.blocked).toBe('function');

      // Spy on the action methods to ensure correct pattern
      const validateSpy = vi.spyOn(examiningAction, 'validate');
      const executeSpy = vi.spyOn(examiningAction, 'execute');
      const reportSpy = vi.spyOn(examiningAction, 'report');

      const events = executeWithValidation(examiningAction, context);

      // Verify four-phase pattern was followed (report called with context only)
      expect(validateSpy).toHaveBeenCalledWith(context);
      expect(executeSpy).toHaveBeenCalledWith(context);
      expect(reportSpy).toHaveBeenCalledWith(context);

      // Verify execute returns void (no events)
      const executeResult = examiningAction.execute(context);
      expect(executeResult).toBeUndefined();

      // Verify report creates events
      expect(events.length).toBeGreaterThan(0);
      expect(events.every(e => e.type && e.data)).toBe(true);
    });

    test('should use blocked() to handle validation errors', () => {
      const { world } = setupBasicWorld();

      const command = createCommand(IFActions.EXAMINING);
      const context = createRealTestContext(examiningAction, world, command);

      // Mock validation failure
      const mockValidationResult = {
        valid: false as const,
        error: 'test_error',
        params: { test: 'value' }
      };

      // Call blocked() with validation result
      const events = examiningAction.blocked!(context, mockValidationResult);

      // Should create blocked event (if.event.examined with blocked: true)
      expect(events).toHaveLength(1);
      expect(events[0].type).toBe('if.event.examined');
      expect(events[0].data).toMatchObject({
        blocked: true,
        messageId: 'if.action.examining.test_error',
        params: expect.objectContaining({ test: 'value' }),
        reason: 'test_error'
      });
    });
  });
});

describe('Examining Action Edge Cases', () => {
  test('should handle readable object without text', () => {
    const { world, player, object } = TestData.withObject('blank book', {
      [TraitType.IDENTITY]: {
        type: TraitType.IDENTITY,
        description: 'A book with nothing written in it.'
      },
      [TraitType.READABLE]: {
        type: TraitType.READABLE
        // No text property
      }
    });

    const command = createCommand(IFActions.EXAMINING, {
      entity: object
    });
    const context = createRealTestContext(examiningAction, world, command);

    const events = executeWithValidation(examiningAction, context);

    // Should use basic examined message, not examined_readable
    expectEvent(events, 'if.event.examined', {
      isReadable: true,
      hasText: false,
      messageId: expect.stringContaining('examined'),
      params: expect.objectContaining({
        target: expect.objectContaining({ name: 'blank book' })
      })
    });
  });

  test('should handle container and supporter priority', () => {
    const { world, player, object } = TestData.withObject('writing desk', {
      [TraitType.IDENTITY]: {
        type: TraitType.IDENTITY,
        description: 'A writing desk with cubbyholes.'
      },
      [TraitType.CONTAINER]: { type: TraitType.CONTAINER },
      [TraitType.SUPPORTER]: { type: TraitType.SUPPORTER }
    });

    const command = createCommand(IFActions.EXAMINING, {
      entity: object
    });
    const context = createRealTestContext(examiningAction, world, command);

    const events = executeWithValidation(examiningAction, context);

    // Container message takes precedence over supporter
    expectEvent(events, 'if.event.examined', {
      isContainer: true,
      isSupporter: true,
      messageId: expect.stringContaining('examined_container'),
      params: expect.objectContaining({
        isOpen: true
      })
    });
  });
});

describe('Concealment filtering (platform-issue-sweep Phase 2)', () => {
  // EXAMINE consults the shared visibility layer: a still-concealed item never
  // appears in a container's/supporter's examined contents until revealed.
  // Assertions are on the actual entity lists in the event data.

  test('concealed item stays out of an open container\'s examined contents', () => {
    const { world, player, room } = setupBasicWorld();

    const box = world.createEntity('wooden box', 'container');
    box.add(new ContainerTrait());
    box.add(new OpenableTrait({ isOpen: true }));
    world.moveEntity(box.id, room.id);

    const coin = world.createEntity('gold coin', 'object');
    world.moveEntity(coin.id, box.id);
    const key = world.createEntity('secret key', 'object');
    key.add(new IdentityTrait({ name: 'secret key', concealed: true }));
    world.moveEntity(key.id, box.id);

    const command = createCommand(IFActions.EXAMINING, { entity: box });
    const context = createRealTestContext(examiningAction, world, command);
    const events = executeWithValidation(examiningAction, context);

    expectEvent(events, 'if.event.examined', {
      isContainer: true,
      hasContents: true,
      contentCount: 1,
      contents: [{ id: coin.id, name: 'gold coin' }]
    });
  });

  test('supporter holding only a concealed item examines as empty', () => {
    const { world, player, room } = setupBasicWorld();

    const shelf = world.createEntity('dusty shelf', 'supporter');
    shelf.add(new SupporterTrait());
    world.moveEntity(shelf.id, room.id);

    const lever = world.createEntity('hidden lever', 'object');
    lever.add(new IdentityTrait({ name: 'hidden lever', concealed: true }));
    world.moveEntity(lever.id, shelf.id);

    const command = createCommand(IFActions.EXAMINING, { entity: shelf });
    const context = createRealTestContext(examiningAction, world, command);
    const events = executeWithValidation(examiningAction, context);

    expectEvent(events, 'if.event.examined', {
      isSupporter: true,
      hasContents: false,
      contentCount: 0,
      contents: []
    });
  });

  test('a revealed item appears in examined contents (reveal path intact)', () => {
    const { world, player, room } = setupBasicWorld();

    const shelf = world.createEntity('dusty shelf', 'supporter');
    shelf.add(new SupporterTrait());
    world.moveEntity(shelf.id, room.id);

    const lever = world.createEntity('hidden lever', 'object');
    lever.add(new IdentityTrait({ name: 'hidden lever', concealed: false }));
    world.moveEntity(lever.id, shelf.id);

    const command = createCommand(IFActions.EXAMINING, { entity: shelf });
    const context = createRealTestContext(examiningAction, world, command);
    const events = executeWithValidation(examiningAction, context);

    expectEvent(events, 'if.event.examined', {
      isSupporter: true,
      hasContents: true,
      contentCount: 1,
      contents: [{ id: lever.id, name: 'hidden lever' }]
    });
  });
});
