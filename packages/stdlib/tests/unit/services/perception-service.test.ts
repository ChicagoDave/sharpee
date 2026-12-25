/**
 * Unit tests for PerceptionService
 *
 * Tests the perception filtering system that determines what events
 * the player can perceive based on environmental factors (darkness)
 * and actor state (blindness, blindfold - future).
 *
 * @see ADR-069 Perception-Based Event Filtering
 */

import { describe, test, expect, beforeEach } from 'vitest';
import { Direction, WorldModel, IFEntity, EntityType, RoomTrait, IdentityTrait, ActorTrait } from '@sharpee/world-model';
import { ISemanticEvent } from '@sharpee/core';
import { PerceptionService } from '../../../src/services/PerceptionService';

/** English, handed to hand-built worlds as the language's words (ADR-387 D2). */
const ENGLISH_WORDS = { selfWords: ['me', 'myself', 'self', 'yourself'], nameStopwords: ['the', 'a', 'an', 'of'] };

describe('PerceptionService', () => {
  let world: WorldModel;
  let player: IFEntity;
  let litRoom: IFEntity;
  let darkRoom: IFEntity;
  let service: PerceptionService;

  beforeEach(() => {
    world = new WorldModel();
    world.setLanguageWords(ENGLISH_WORDS);
    service = new PerceptionService();

    // Create player
    player = world.createEntity('player', EntityType.ACTOR);
    player.add(new ActorTrait({ isPlayable: true }));
    world.setPlayer(player.id);

    // Create a lit room
    litRoom = world.createEntity('Lit Room', EntityType.ROOM);
    litRoom.add(new RoomTrait({ requiresLight: false }));
    litRoom.add(new IdentityTrait({ name: 'Lit Room', description: 'A well-lit room.' }));

    // Create a dark room
    darkRoom = world.createEntity('Dark Room', EntityType.ROOM);
    darkRoom.add(new RoomTrait({ requiresLight: true }));
    darkRoom.add(new IdentityTrait({ name: 'Dark Room', description: 'A pitch-dark room.' }));

    // Place player in lit room by default
    world.moveEntity(player.id, litRoom.id);
  });

  describe('filterEvents — absent events pass through (ADR-328 D3)', () => {
    test('a visual event the player was absent from keeps its tag and is not transformed by darkness', () => {
      world.moveEntity(player.id, darkRoom.id);
      const event: ISemanticEvent = {
        id: 'e1',
        type: 'if.event.room.description',
        timestamp: 0,
        entities: { actor: 'npc', location: litRoom.id },
        data: { messageId: 'npc.line' },
        presence: 'absent',
      };
      const [out] = service.filterEvents([event], player, world);
      expect(out).toBe(event);
      expect(out.presence).toBe('absent');
      expect(out.type).toBe('if.event.room.description');
    });

    test('a present visual event in darkness is still transformed (ADR-069 darkness stays a transform)', () => {
      world.moveEntity(player.id, darkRoom.id);
      const event: ISemanticEvent = {
        id: 'e2',
        type: 'if.event.room.description',
        timestamp: 0,
        entities: { actor: 'npc', location: darkRoom.id },
        data: { messageId: 'npc.line' },
        presence: 'present',
      };
      const [out] = service.filterEvents([event], player, world);
      expect(out.type).toBe('if.event.perception.blocked');
    });
  });

  describe('canPerceive', () => {
    test('should return true for sight in a lit room', () => {
      const canSee = service.canPerceive(player, litRoom, world, 'sight');
      expect(canSee).toBe(true);
    });

    test('should return false for sight in a dark room', () => {
      const canSee = service.canPerceive(player, darkRoom, world, 'sight');
      expect(canSee).toBe(false);
    });

    test('hearing: the player hears its own room, dark or lit, and another only over a marked way', () => {
      world.setPlayer(player.id);
      expect(service.canPerceive(player, litRoom, world, 'hearing')).toBe(true);
      expect(service.canPerceive(player, darkRoom, world, 'hearing')).toBe(false);
      world.connectRooms(litRoom.id, darkRoom.id, Direction.NORTH);
      expect(service.canPerceive(player, darkRoom, world, 'hearing')).toBe(false);
      world.connectRooms(litRoom.id, darkRoom.id, Direction.NORTH, undefined, { audible: true });
      expect(service.canPerceive(player, darkRoom, world, 'hearing')).toBe(true);
      world.moveEntity(player.id, darkRoom.id);
      expect(service.canPerceive(player, darkRoom, world, 'hearing')).toBe(true);
    });

    test('hearing: someone who is not a hearer hears nothing, even in its own room', () => {
      const monk = world.createEntity('Monk', EntityType.ACTOR);
      monk.add(new ActorTrait());
      world.moveEntity(monk.id, litRoom.id);
      expect(service.canPerceive(monk, litRoom, world, 'hearing')).toBe(false);
    });

    test('should return true for smell in any room', () => {
      expect(service.canPerceive(player, litRoom, world, 'smell')).toBe(true);
      expect(service.canPerceive(player, darkRoom, world, 'smell')).toBe(true);
    });

    test('should return true for touch in any room', () => {
      expect(service.canPerceive(player, litRoom, world, 'touch')).toBe(true);
      expect(service.canPerceive(player, darkRoom, world, 'touch')).toBe(true);
    });
  });

  describe('filterEvents - in lit room', () => {
    beforeEach(() => {
      world.moveEntity(player.id, litRoom.id);
    });

    test('should pass through all events unchanged', () => {
      const events: ISemanticEvent[] = [
        createEvent('if.event.room.description', { room: { name: 'Lit Room' } }),
        createEvent('if.event.contents.listed', { items: [] }),
        createEvent('action.success', { messageId: 'contents_list' }),
        createEvent('action.success', { messageId: 'other' }),
        createEvent('action.failure', { reason: 'test' }),
      ];

      const filtered = service.filterEvents(events, player, world);

      expect(filtered).toHaveLength(5);
      expect(filtered[0].type).toBe('if.event.room.description');
      expect(filtered[1].type).toBe('if.event.contents.listed');
      expect(filtered[2].type).toBe('action.success');
      expect(filtered[3].type).toBe('action.success');
      expect(filtered[4].type).toBe('action.failure');
    });
  });

  describe('filterEvents - in dark room', () => {
    beforeEach(() => {
      world.moveEntity(player.id, darkRoom.id);
    });

    test('should transform room description to perception blocked', () => {
      const events: ISemanticEvent[] = [
        createEvent('if.event.room.description', { room: { name: 'Dark Room' } }),
      ];

      const filtered = service.filterEvents(events, player, world);

      expect(filtered).toHaveLength(1);
      expect(filtered[0].type).toBe('if.event.perception.blocked');
      expect((filtered[0].data as Record<string, unknown>).originalType).toBe('if.event.room.description');
      expect((filtered[0].data as Record<string, unknown>).reason).toBe('darkness');
      expect((filtered[0].data as Record<string, unknown>).sense).toBe('sight');
    });

    test('should transform contents list to perception blocked', () => {
      const events: ISemanticEvent[] = [
        createEvent('if.event.contents.listed', { items: ['item1', 'item2'] }),
      ];

      const filtered = service.filterEvents(events, player, world);

      expect(filtered).toHaveLength(1);
      expect(filtered[0].type).toBe('if.event.perception.blocked');
      expect((filtered[0].data as Record<string, unknown>).originalType).toBe('if.event.contents.listed');
    });

    test('should transform action.success with contents_list to perception blocked', () => {
      const events: ISemanticEvent[] = [
        createEvent('action.success', { messageId: 'contents_list' }),
      ];

      const filtered = service.filterEvents(events, player, world);

      expect(filtered).toHaveLength(1);
      expect(filtered[0].type).toBe('if.event.perception.blocked');
      expect((filtered[0].data as Record<string, unknown>).originalType).toBe('action.success');
    });

    test('should NOT transform non-visual action.success events', () => {
      const events: ISemanticEvent[] = [
        createEvent('action.success', { messageId: 'item_taken' }),
      ];

      const filtered = service.filterEvents(events, player, world);

      expect(filtered).toHaveLength(1);
      expect(filtered[0].type).toBe('action.success');
      expect((filtered[0].data as Record<string, unknown>).messageId).toBe('item_taken');
    });

    test('should NOT transform action.failure events', () => {
      const events: ISemanticEvent[] = [
        createEvent('action.failure', { reason: 'too_heavy' }),
      ];

      const filtered = service.filterEvents(events, player, world);

      expect(filtered).toHaveLength(1);
      expect(filtered[0].type).toBe('action.failure');
    });

    test('should NOT transform game.message events', () => {
      const events: ISemanticEvent[] = [
        createEvent('game.message', { message: 'Blundering in dark!' }),
      ];

      const filtered = service.filterEvents(events, player, world);

      expect(filtered).toHaveLength(1);
      expect(filtered[0].type).toBe('game.message');
    });
  });

  describe('filterEvents - edge cases', () => {
    test('should pass through events when player location cannot be determined', () => {
      // Create a player not in any room
      const orphanPlayer = world.createEntity('orphan', EntityType.ACTOR);

      const events: ISemanticEvent[] = [
        createEvent('if.event.room.description', { room: { name: 'Test' } }),
      ];

      const filtered = service.filterEvents(events, orphanPlayer, world);

      // Should pass through unchanged since location can't be determined
      expect(filtered).toHaveLength(1);
      expect(filtered[0].type).toBe('if.event.room.description');
    });

    test('should preserve original event data in blocked event', () => {
      world.moveEntity(player.id, darkRoom.id);

      const originalData = { room: { name: 'Test', description: 'A test room.' } };
      const events: ISemanticEvent[] = [
        createEvent('if.event.room.description', originalData),
      ];

      const filtered = service.filterEvents(events, player, world);

      expect((filtered[0].data as Record<string, unknown>).originalData).toEqual(originalData);
    });

    test('should handle empty events array', () => {
      const filtered = service.filterEvents([], player, world);
      expect(filtered).toHaveLength(0);
    });

    test('should handle mixed event types correctly', () => {
      world.moveEntity(player.id, darkRoom.id);

      const events: ISemanticEvent[] = [
        createEvent('if.event.room.description', {}),
        createEvent('game.message', { message: 'Test' }),
        createEvent('if.event.contents.listed', {}),
        createEvent('action.failure', { reason: 'test' }),
      ];

      const filtered = service.filterEvents(events, player, world);

      expect(filtered).toHaveLength(4);
      expect(filtered[0].type).toBe('if.event.perception.blocked');
      expect(filtered[1].type).toBe('game.message');
      expect(filtered[2].type).toBe('if.event.perception.blocked');
      expect(filtered[3].type).toBe('action.failure');
    });
  });

  describe('filterEvents - per-sense rendering selection (#159 / ADR-069 amendment)', () => {
    // A witnessable departure fact: sight = npc.leaves, hearing = npc.heard_departs.
    function departureFact(sightId = 'npc.leaves'): ISemanticEvent {
      return createEvent('npc.moved.witnessed', {
        npc: 'sam',
        renderings: {
          sight: { messageId: sightId, params: { npcName: 'Sam', direction: 'EAST' } },
          hearing: { messageId: 'npc.heard_departs', params: {} },
        },
      });
    }

    function arrivalFact(): ISemanticEvent {
      return createEvent('npc.moved.witnessed', {
        npc: 'sam',
        renderings: {
          sight: { messageId: 'npc.enters', params: { npcName: 'Sam', direction: 'WEST' } },
          hearing: { messageId: 'npc.heard_arrives', params: {} },
        },
      });
    }

    // Test 9 — lit room selects sight.
    test('lit room selects the sight rendering', () => {
      world.moveEntity(player.id, litRoom.id);

      const filtered = service.filterEvents([departureFact()], player, world);

      expect(filtered).toHaveLength(1);
      // The fact stays the fact; only the line it renders through is chosen.
      expect(filtered[0].type).toBe('npc.moved.witnessed');
      expect(filtered[0].data).toEqual({ npc: 'sam', messageId: 'npc.leaves', params: { npcName: 'Sam', direction: 'EAST' } });
    });

    // Test 7 — dark departure selects hearing (anonymized, no params).
    test('dark room selects the hearing rendering for a departure', () => {
      world.moveEntity(player.id, darkRoom.id);

      const filtered = service.filterEvents([departureFact()], player, world);

      expect(filtered).toHaveLength(1);
      expect(filtered[0].type).toBe('npc.moved.witnessed');
      expect(filtered[0].data).toEqual({ npc: 'sam', messageId: 'npc.heard_departs', params: {} });
    });

    // Test 8 — dark arrival selects hearing.
    test('dark room selects the hearing rendering for an arrival', () => {
      world.moveEntity(player.id, darkRoom.id);

      const filtered = service.filterEvents([arrivalFact()], player, world);

      expect(filtered[0].type).toBe('npc.moved.witnessed');
      expect(filtered[0].data).toEqual({ npc: 'sam', messageId: 'npc.heard_arrives', params: {} });
    });

    // Test 10 — override is irrelevant in the dark; selection is per-sense.
    test('a per-NPC custom sight ID is bypassed in the dark (hearing is selected)', () => {
      world.moveEntity(player.id, darkRoom.id);

      const filtered = service.filterEvents([departureFact('zoo.sam.leaves')], player, world);

      expect((filtered[0].data as { messageId: string }).messageId).toBe('npc.heard_departs');
    });

    // An empty renderings map ⇒ perceptible by nothing ⇒ blocked (distinct from absent).
    test('an empty renderings map is imperceptible (perception-blocked)', () => {
      world.moveEntity(player.id, litRoom.id);
      const fact = createEvent('npc.moved.witnessed', { renderings: {} });

      const filtered = service.filterEvents([fact], player, world);

      expect(filtered[0].type).toBe('if.event.perception.blocked');
    });

    // Absence of a renderings map ⇒ not a witnessable fact ⇒ passes through.
    test('an event without renderings passes through unchanged', () => {
      world.moveEntity(player.id, darkRoom.id);
      const fact = createEvent('npc.moved', { npc: 'sam', from: 'a', to: 'b' });

      const filtered = service.filterEvents([fact], player, world);

      expect(filtered[0].type).toBe('npc.moved');
    });
  });
});

// Helper to create test events
function createEvent(type: string, data: Record<string, unknown>): ISemanticEvent {
  return {
    id: `test-${Date.now()}-${Math.random()}`,
    type,
    timestamp: Date.now(),
    data,
    entities: {},
  };
}
