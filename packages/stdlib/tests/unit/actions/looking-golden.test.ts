/**
 * Golden test for looking action - demonstrates testing observation actions
 * 
 * This shows patterns for testing actions that:
 * - Provide room descriptions and contents
 * - Handle darkness and light requirements
 * - Support brief/verbose modes
 * - List visible items by category
 * - Handle special locations (containers, supporters)
 */

import { describe, test, expect, vi } from 'vitest';
import { lookingAction } from '../../../src/actions/standard/looking';
import { IFActions } from '../../../src/actions/constants';
import { TraitType, RoomTrait, MemoryBehavior, RecallBehavior, ActorTrait, ContainerTrait, SupporterTrait, SceneryTrait, IdentityTrait, LightSourceTrait, SwitchableTrait, OpenableTrait } from '@sharpee/world-model';
import {
  createRealTestContext,
  setupBasicWorld,
  expectEvent,
  executeWithValidation,
  TestData,
  createCommand,
  dataOf
} from '../../test-utils';
import type { LookedEventData, RoomDescriptionEventData } from '../../../src/actions/standard/looking/looking-events';
import { WorldModel } from '@sharpee/world-model';

/** English, handed to hand-built worlds as the language's words (ADR-387 D2). */
const ENGLISH_WORDS = { selfWords: ['me', 'myself', 'self', 'yourself'], nameStopwords: ['the', 'a', 'an', 'of'] };

describe('lookingAction (Golden Pattern)', () => {
  describe('Action Metadata', () => {
    test('should have correct ID', () => {
      expect(lookingAction.id).toBe(IFActions.LOOKING);
    });

    test('should declare required messages', () => {
      expect(lookingAction.requiredMessages).toContain('room_description');
      expect(lookingAction.requiredMessages).toContain('room_dark');
      expect(lookingAction.requiredMessages).toContain('contents_list');
      expect(lookingAction.requiredMessages).toContain('nothing_special');
      expect(lookingAction.requiredMessages).toContain('in_container');
      expect(lookingAction.requiredMessages).toContain('on_supporter');
      expect(lookingAction.requiredMessages).toContain('examine_surroundings');
    });

    test('should belong to observation group', () => {
      expect(lookingAction.group).toBe('observation');
    });
  });

  describe('Basic Looking', () => {
    test('should describe current room', () => {
      const { world, player, room } = setupBasicWorld();
      
      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);
      
      const events = executeWithValidation(lookingAction, context);
      
      // Should emit LOOKED event
      expectEvent(events, 'if.event.looked', {
        actorId: player.id,
        locationId: room.id,
        locationName: 'Test Room',
        isDark: false
      });
      
      // Should emit room description event
      expectEvent(events, 'if.event.room.description', {
        roomId: room.id,
        includeContents: true,
        verbose: true
      });
    });

    test('should list visible items', () => {
      const { world, player, room } = setupBasicWorld();
      const ball = world.createEntity('red ball', 'object');
      const box = world.createEntity('wooden box', 'object');
      box.add(new ContainerTrait());
      
      const table = world.createEntity('oak table', 'object');
      table.add(new SupporterTrait());
      
      const npc = world.createEntity('security guard', 'actor');
      npc.add(new ActorTrait());
      
      // Place all items in the room
      [ball, box, table, npc].forEach(entity => {
        world.moveEntity(entity.id, room.id);
      });
      
      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);
      
      const events = executeWithValidation(lookingAction, context);
      
      // Should emit list contents event with messageId and categorized items
      expectEvent(events, 'if.event.list.contents', {
        npcs: [npc.id],
        containers: [box.id],
        supporters: [table.id],
        other: [ball.id],
        context: 'room',
        messageId: expect.stringContaining('contents_list')
      });
    });

    test('should handle empty rooms', () => {
      const { world, player, room } = setupBasicWorld();
      // Room only has player in it, no other items

      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);

      const events = executeWithValidation(lookingAction, context);

      // Should not emit list contents event for empty room
      const listEvent = events.find(e => e.type === 'if.event.list.contents');
      expect(listEvent).toBeUndefined();
    });

    test('should exclude scenery from the contents list', () => {
      // Scenery belongs in the room's description prose, not the
      // "You can see … here." enumeration — but a scenery supporter's
      // contents must still surface via openContainerContents.
      const { world, player, room } = setupBasicWorld();

      const ball = world.createEntity('red ball', 'object');

      const fence = world.createEntity('iron fence', 'object');
      fence.add(new SceneryTrait());

      const bench = world.createEntity('park bench', 'object');
      bench.add(new SupporterTrait());
      bench.add(new SceneryTrait());

      [ball, fence, bench].forEach(entity => {
        world.moveEntity(entity.id, room.id);
      });

      const penny = world.createEntity('souvenir penny', 'object');
      world.moveEntity(penny.id, bench.id);

      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);

      const events = executeWithValidation(lookingAction, context);

      const listEvent = events.find(e => e.type === 'if.event.list.contents');
      expect(listEvent).toBeDefined();

      // The rendered list names only the portable ball.
      const params = (listEvent!.data as any).params;
      expect(params.count).toBe(1);
      const listedNames = params.items.items.map((np: any) => np.name);
      expect(listedNames).toEqual(['red ball']);

      // The scenery bench still reports what rests on it.
      const surfaceEvents = events.filter(
        e => e.type === 'if.event.list.contents' &&
             (e.data as any).containerId === bench.id
      );
      expect(surfaceEvents).toHaveLength(1);
      expect((surfaceEvents[0].data as any).itemNames).toEqual(['souvenir penny']);
      expect((surfaceEvents[0].data as any).preposition).toBe('on');
    });

    test('should not emit a contents list when only scenery is present', () => {
      const { world, player, room } = setupBasicWorld();

      const fence = world.createEntity('iron fence', 'object');
      fence.add(new SceneryTrait());
      world.moveEntity(fence.id, room.id);

      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);

      const events = executeWithValidation(lookingAction, context);

      const listEvent = events.find(
        e => e.type === 'if.event.list.contents' &&
             (e.data as any).messageId?.includes('contents_list')
      );
      expect(listEvent).toBeUndefined();
    });
  });

  describe('Darkness Handling', () => {
    test('should handle dark room without light', () => {
      const world = new WorldModel();
      world.setLanguageWords(ENGLISH_WORDS);
      const player = world.createEntity('yourself', 'actor');
      player.add(new ActorTrait({ isPlayable: true }));
      world.setPlayer(player.id);
      
      const darkRoom = world.createEntity('Dark Cave', 'room');
      darkRoom.add(new RoomTrait({ requiresLight: true }));
      
      world.moveEntity(player.id, darkRoom.id);
      
      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);
      
      const events = executeWithValidation(lookingAction, context);
      
      // Should emit LOOKED event with isDark true and dark message
      expectEvent(events, 'if.event.looked', {
        isDark: true,
        messageId: expect.stringContaining('room_dark')
      });
      
      // Should not emit room description or contents
      const descEvent = events.find(e => e.type === 'if.event.room.description');
      expect(descEvent).toBeUndefined();
    });

    test('should see in dark room with light source', () => {
      const world = new WorldModel();
      world.setLanguageWords(ENGLISH_WORDS);
      const player = world.createEntity('yourself', 'actor');
      player.add(new ActorTrait({ isPlayable: true }));
      world.setPlayer(player.id);
      
      const darkRoom = world.createEntity('Dark Cave', 'room');
      darkRoom.add(new RoomTrait({ requiresLight: true }));
      
      const torch = world.createEntity('burning torch', 'object');
      torch.add(new LightSourceTrait());
      torch.add(new SwitchableTrait({ isOn: true }));
      
      world.moveEntity(player.id, darkRoom.id);
      world.moveEntity(torch.id, player.id);  // Player carries torch
      
      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);
      
      const events = executeWithValidation(lookingAction, context);
      
      // Should emit LOOKED event with isDark false
      expectEvent(events, 'if.event.looked', {
        isDark: false
      });
      
      // Should emit normal room description
      expectEvent(events, 'if.event.room.description', {
        roomId: darkRoom.id
      });
    });

    test('should see with room light source', () => {
      const world = new WorldModel();
      world.setLanguageWords(ENGLISH_WORDS);
      const player = world.createEntity('yourself', 'actor');
      player.add(new ActorTrait({ isPlayable: true }));
      world.setPlayer(player.id);
      
      const darkRoom = world.createEntity('Lit Cave', 'room');
      darkRoom.add(new RoomTrait({ requiresLight: true }));
      
      const lamp = world.createEntity('electric lamp', 'object');
      lamp.add(new LightSourceTrait());
      lamp.add(new SwitchableTrait({ isOn: true }));
      
      world.moveEntity(player.id, darkRoom.id);
      world.moveEntity(lamp.id, darkRoom.id);  // Lamp in room
      
      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);
      
      const events = executeWithValidation(lookingAction, context);
      
      expectEvent(events, 'if.event.looked', {
        isDark: false
      });
    });
  });

  describe('Special Locations', () => {
    test('should describe being in a container', () => {
      const world = new WorldModel();
      world.setLanguageWords(ENGLISH_WORDS);
      const player = world.createEntity('yourself', 'actor');
      player.add(new ActorTrait({ isPlayable: true }));
      world.setPlayer(player.id);
      
      const room = world.createEntity('Test Room', 'room');
      const crate = world.createEntity('shipping crate', 'object');
      crate.add(new ContainerTrait({ enterable: true }));
      
      // Place crate in room and player in crate
      world.moveEntity(crate.id, room.id);
      world.moveEntity(player.id, crate.id);
      
      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);
      
      const events = executeWithValidation(lookingAction, context);

      // Should emit looked event with container as the location
      expectEvent(events, 'if.event.looked', {
        locationId: crate.id,
        locationName: 'shipping crate'
      });

      // Should emit room description for the container
      expectEvent(events, 'if.event.room.description', {
        roomId: crate.id
      });
    });

    test('should describe being on a supporter', () => {
      const world = new WorldModel();
      world.setLanguageWords(ENGLISH_WORDS);
      const player = world.createEntity('yourself', 'actor');
      player.add(new ActorTrait({ isPlayable: true }));
      world.setPlayer(player.id);
      
      const room = world.createEntity('Test Room', 'room');
      const platform = world.createEntity('observation platform', 'object');
      platform.add(new SupporterTrait({ enterable: true }));
      
      // Place platform in room and player on platform
      world.moveEntity(platform.id, room.id);
      world.moveEntity(player.id, platform.id);
      
      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);
      
      const events = executeWithValidation(lookingAction, context);

      // Should emit looked event with supporter as the location
      expectEvent(events, 'if.event.looked', {
        locationId: platform.id,
        locationName: 'observation platform'
      });

      // Should emit room description for the supporter
      expectEvent(events, 'if.event.room.description', {
        roomId: platform.id
      });
    });
  });

  describe('Every look is verbose', () => {
    // There is no brief mode (dropped 2026-10-13): a visited room is described
    // in full exactly as an unvisited one is.
    test('describes a visited room in full', () => {
      const { world, player, room } = setupBasicWorld();
      MemoryBehavior.mark(player, room.id, 'been-in', world);

      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);

      const events = executeWithValidation(lookingAction, context);

      expectEvent(events, 'if.event.room.description', {
        roomId: room.id,
        verbose: true
      });
      expect(events.some((e) => e.data && (e.data as { messageId?: string }).messageId === 'room_description_brief')).toBe(false);
    });
  });

  describe('First Visit / Initial Description (ADR-196 Phase 4, AC-12)', () => {
    test('should show the initial description on first visit, then remember having been in the room', () => {
      const { world, player, room } = setupBasicWorld();
      // Standard (identity) description + a distinct first-visit description.
      room.add(new IdentityTrait({ name: 'Test Room', description: 'A plain test room.' }));
      const roomTrait = room.getTrait(RoomTrait) as RoomTrait;
      roomTrait.initialDescription = 'You step into the room for the very first time.';

      // PRECONDITION: the player has not been in the room.
      expect(RecallBehavior.hasMark(player, room.id, 'been-in', world)).toBeFalsy();

      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);
      const events = executeWithValidation(lookingAction, context);

      // First visit emits the INITIAL description.
      expectEvent(events, 'if.event.room.description', {
        roomId: room.id,
        roomDescription: 'You step into the room for the very first time.'
      });
      // The engine room handler renders from the SNAPSHOT first
      // (data.room.description), so the initial text must reach there too.
      const desc = events.find(e => e.type === 'if.event.room.description');
      expect((desc?.data as any)?.room?.description).toBe('You step into the room for the very first time.');

      // POSTCONDITION: the player remembers having been in the room.
      expect(RecallBehavior.hasMark(player, room.id, 'been-in', world)).toBe(true);
    });

    test('should show the standard description on a subsequent visit', () => {
      const { world, player, room } = setupBasicWorld();
      room.add(new IdentityTrait({ name: 'Test Room', description: 'A plain test room.' }));
      const roomTrait = room.getTrait(RoomTrait) as RoomTrait;
      roomTrait.initialDescription = 'You step into the room for the very first time.';
      // The player has been in the room, so this look is NOT the first.
      MemoryBehavior.mark(player, room.id, 'been-in', world);

      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);
      const events = executeWithValidation(lookingAction, context);

      // Re-visit emits the STANDARD description, not the initial one.
      expectEvent(events, 'if.event.room.description', {
        roomId: room.id,
        roomDescription: 'A plain test room.'
      });
      const desc = events.find(e => e.type === 'if.event.room.description');
      expect((desc?.data as any)?.room?.description).toBe('A plain test room.');
    });

    test('should fall back to the standard description when no initial description is set', () => {
      const { world, player, room } = setupBasicWorld();
      room.add(new IdentityTrait({ name: 'Test Room', description: 'A plain test room.' }));

      // PRECONDITION: unvisited, but no initial description configured.
      expect(RecallBehavior.hasMark(player, room.id, 'been-in', world)).toBeFalsy();

      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);
      const events = executeWithValidation(lookingAction, context);

      expectEvent(events, 'if.event.room.description', {
        roomId: room.id,
        roomDescription: 'A plain test room.'
      });
    });
  });

  describe('Command Variations', () => {
    test('should handle short form "l" command', () => {
      const { world, player, room } = setupBasicWorld();
      
      const command = createCommand(IFActions.LOOKING);
      command.parsed.structure.verb = { 
        tokens: [0], 
        text: 'l', 
        head: 'l' 
      };
      
      const context = createRealTestContext(lookingAction, world, command);
      
      const events = executeWithValidation(lookingAction, context);
      
      // Should work normally
      expectEvent(events, 'if.event.looked', {
        locationId: room.id
      });
      
      // Should not add extra messages for short form
      const examineMessage = events.find(e => 
        dataOf<{ messageId?: string }>(e)?.messageId?.includes('examine_surroundings')
      );
      expect(examineMessage).toBeUndefined();
    });

    test('should handle "examine" without object', () => {
      const { world, player, room } = setupBasicWorld();
      
      const command = createCommand(IFActions.LOOKING);
      command.parsed.structure.verb = { 
        tokens: [0], 
        text: 'examine', 
        head: 'examine' 
      };
      // No directObject
      
      const context = createRealTestContext(lookingAction, world, command);
      
      const events = executeWithValidation(lookingAction, context);
      
      // When "examine" is used without an object, looking still emits
      // the standard looked + room.description events
      expectEvent(events, 'if.event.looked', {
        locationId: room.id
      });
      expectEvent(events, 'if.event.room.description', {
        roomId: room.id
      });
    });
  });

  describe('Event Structure Validation', () => {
    test('should include proper entities and timestamps', () => {
      const { world, player, room } = setupBasicWorld();
      
      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);
      
      const events = executeWithValidation(lookingAction, context);
      
      // Check LOOKED event has timestamp
      const lookedEvent = events.find(e => e.type === 'if.event.looked');
      expect(dataOf<LookedEventData>(lookedEvent)?.timestamp).toBeDefined();
      expect(typeof dataOf<LookedEventData>(lookedEvent)?.timestamp).toBe('number');
      
      // Check room description event has timestamp
      const roomDescEvent = events.find(e => e.type === 'if.event.room.description');
      expect(dataOf<RoomDescriptionEventData>(roomDescEvent)?.timestamp).toBeDefined();
      
      // Check entities
      events.forEach(event => {
        if (event.entities) {
          expect(event.entities.actor).toBe(player.id);
          expect(event.entities.location).toBe(room.id);
        }
      });
    });
  });

  describe('Four-Phase Pattern Compliance', () => {
    test('should use report() to create all events', () => {
      const { world, player, room } = setupBasicWorld();

      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);

      // Spy on the action methods to ensure correct pattern
      const validateSpy = vi.spyOn(lookingAction, 'validate');
      const executeSpy = vi.spyOn(lookingAction, 'execute');
      const reportSpy = vi.spyOn(lookingAction, 'report');

      const events = executeWithValidation(lookingAction, context);

      // Verify four-phase pattern was followed
      expect(validateSpy).toHaveBeenCalledWith(context);
      expect(executeSpy).toHaveBeenCalledWith(context);
      expect(reportSpy).toHaveBeenCalledWith(context);

      // Verify execute returns void (no events)
      const executeResult = lookingAction.execute(context);
      expect(executeResult).toBeUndefined();

      // Verify report creates events
      expect(events.length).toBeGreaterThan(0);
      expect(events.every(e => e.type && e.data)).toBe(true);
    });

    test('should use blocked() to handle validation errors', () => {
      // Even though looking is always valid, test the pattern
      const { world, player, room } = setupBasicWorld();

      const command = createCommand(IFActions.LOOKING);
      const context = createRealTestContext(lookingAction, world, command);

      // Mock validation failure
      const mockValidationResult = {
        valid: false as const,
        error: 'test_error',
        params: { test: 'value' }
      };

      // Call blocked() with validation result
      const events = lookingAction.blocked!(context, mockValidationResult);

      // Should create a single blocked event of type if.event.looked
      expect(events).toHaveLength(1);
      expect(events[0].type).toBe('if.event.looked');
      expect(events[0].data).toMatchObject({
        blocked: true,
        reason: 'test_error',
        messageId: `${IFActions.LOOKING}.test_error`,
        params: { test: 'value' }
      });
    });
  });
});


describe('Concealment filtering (platform-issue-sweep Phase 2)', () => {
  // LOOK consults the shared visibility layer: a still-concealed item never
  // appears in the room list or an open container's/supporter's contents
  // listing until SEARCH reveals it. Assertions are on the actual entity
  // lists in the emitted data, not just rendered text.

  test('bare concealed item in the room stays out of the contents list', () => {
    const { world, player, room } = setupBasicWorld();

    const ball = world.createEntity('red ball', 'object');
    world.moveEntity(ball.id, room.id);

    const coin = world.createEntity('silver coin', 'object');
    coin.add(new IdentityTrait({ name: 'silver coin', concealed: true }));
    world.moveEntity(coin.id, room.id);

    const command = createCommand(IFActions.LOOKING);
    const context = createRealTestContext(lookingAction, world, command);
    const events = executeWithValidation(lookingAction, context);

    const listEvent = events.find(e => e.type === 'if.event.list.contents')!;
    expect(listEvent).toBeDefined();
    const params = (listEvent.data as any).params;
    expect(params.count).toBe(1);
    expect(params.items.items.map((np: any) => np.name)).toEqual(['red ball']);
    // The raw direct-item ids exclude the concealed coin too
    expect((listEvent.data as any).directItems).toEqual([ball.id]);
  });

  test('concealed item inside an open container stays out of its listing', () => {
    const { world, player, room } = setupBasicWorld();

    const box = world.createEntity('wooden box', 'object');
    box.add(new ContainerTrait());
    box.add(new OpenableTrait({ isOpen: true }));
    world.moveEntity(box.id, room.id);

    const coin = world.createEntity('gold coin', 'object');
    world.moveEntity(coin.id, box.id);
    const key = world.createEntity('secret key', 'object');
    key.add(new IdentityTrait({ name: 'secret key', concealed: true }));
    world.moveEntity(key.id, box.id);

    const command = createCommand(IFActions.LOOKING);
    const context = createRealTestContext(lookingAction, world, command);
    const events = executeWithValidation(lookingAction, context);

    const containerEvent = events.find(
      e => e.type === 'if.event.list.contents' && (e.data as any).containerId === box.id
    )!;
    expect(containerEvent).toBeDefined();
    expect((containerEvent.data as any).itemIds).toEqual([coin.id]);
    expect((containerEvent.data as any).itemNames).toEqual(['gold coin']);
  });

  test('container holding only a concealed item emits no contents event', () => {
    const { world, player, room } = setupBasicWorld();

    const box = world.createEntity('wooden box', 'object');
    box.add(new ContainerTrait());
    box.add(new OpenableTrait({ isOpen: true }));
    world.moveEntity(box.id, room.id);

    const key = world.createEntity('secret key', 'object');
    key.add(new IdentityTrait({ name: 'secret key', concealed: true }));
    world.moveEntity(key.id, box.id);

    const command = createCommand(IFActions.LOOKING);
    const context = createRealTestContext(lookingAction, world, command);
    const events = executeWithValidation(lookingAction, context);

    const containerEvent = events.find(
      e => e.type === 'if.event.list.contents' && (e.data as any).containerId === box.id
    );
    expect(containerEvent).toBeUndefined();
  });

  test('a revealed item appears in the container listing (reveal path intact)', () => {
    const { world, player, room } = setupBasicWorld();

    const box = world.createEntity('wooden box', 'object');
    box.add(new ContainerTrait());
    box.add(new OpenableTrait({ isOpen: true }));
    world.moveEntity(box.id, room.id);

    const key = world.createEntity('secret key', 'object');
    key.add(new IdentityTrait({ name: 'secret key', concealed: false }));
    world.moveEntity(key.id, box.id);

    const command = createCommand(IFActions.LOOKING);
    const context = createRealTestContext(lookingAction, world, command);
    const events = executeWithValidation(lookingAction, context);

    const containerEvent = events.find(
      e => e.type === 'if.event.list.contents' && (e.data as any).containerId === box.id
    )!;
    expect(containerEvent).toBeDefined();
    expect((containerEvent.data as any).itemIds).toEqual([key.id]);
  });
});
