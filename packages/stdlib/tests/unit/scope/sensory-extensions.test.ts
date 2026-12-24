/**
 * Tests for sensory extensions in the scope system
 * Fixed version with proper room/door setup
 */

import { describe, test, expect, beforeEach } from 'vitest';
import { Direction, WorldModel, AuthorModel, TraitType, IFEntity, EntityType, IdentityTrait, RoomTrait, LightSourceTrait, ActorTrait, ContainerTrait, DoorTrait, OpenableTrait, EdibleTrait, ScentTrait, SoundingTrait } from '@sharpee/world-model';
import { StandardScopeResolver } from '../../../src/scope/scope-resolver';
import { ScopeLevel } from '../../../src/scope/types';
import { TEST_MARKER_TRAIT } from '../../test-utils';

/** English, handed to hand-built worlds as the language's words (ADR-387 D2). */
const ENGLISH_WORDS = { selfWords: ['me', 'myself', 'self', 'yourself'], nameStopwords: ['the', 'a', 'an', 'of'] };

describe('Sensory Extensions', () => {
  let world: WorldModel;
  let author: AuthorModel;
  let resolver: StandardScopeResolver;
  let player: IFEntity;
  let room: IFEntity;
  let hallway: IFEntity;

  beforeEach(() => {
    world = new WorldModel();
    world.setLanguageWords(ENGLISH_WORDS);
    author = new AuthorModel(world.getDataStore(), world);
    resolver = new StandardScopeResolver(world);

    // Create test world using AuthorModel
    room = author.createEntity('Living Room', EntityType.ROOM);
    room.add(new RoomTrait());
    room.add(new IdentityTrait({ name: 'Living Room' }));

    hallway = author.createEntity('Hallway', EntityType.ROOM);
    hallway.add(new RoomTrait());
    hallway.add(new IdentityTrait({ name: 'Hallway' }));

    // An inert marker on each room (these fixtures never traverse; the
    // retired exit-as-entity trait used to stand here, ADR-378 D1b)
    room.add({ type: TEST_MARKER_TRAIT });
    hallway.add({ type: TEST_MARKER_TRAIT });

    player = author.createEntity('Player', EntityType.ACTOR);
    player.add(new ActorTrait({ isPlayer: true }));
    player.add(new ContainerTrait());
    player.add(new IdentityTrait({ name: 'Player' }));
    
    author.moveEntity(player.id, room.id);
    player.add(new ActorTrait({ isPlayable: true }));
    world.setPlayer(player.id);
  });

  describe('Hearing', () => {
    test('should hear entities in same room', () => {
      const radio = author.createEntity('radio', EntityType.OBJECT);
      radio.add(new IdentityTrait({ name: 'radio' }));
      author.moveEntity(radio.id, room.id);

      expect(resolver.canHear(player, radio)).toBe(true);
      expect(resolver.getScope(player, radio)).toBe(ScopeLevel.REACHABLE);
    });

    test('should hear through an open door on a marked way', () => {
      // Create door connecting the rooms
      const door = author.createEntity(EntityType.DOOR, EntityType.DOOR);
      door.add(new DoorTrait({ room1: room.id, room2: hallway.id }));
      door.add(new OpenableTrait({ isOpen: true }));
      // Door must be placed in one of the rooms
      author.moveEntity(door.id, room.id);
      world.connectRooms(room.id, hallway.id, Direction.EAST, door.id, { audible: true });

      const npc = author.createEntity('Bob', EntityType.ACTOR);
      npc.add(new ActorTrait());
      npc.add(new IdentityTrait({ name: 'Bob' }));
      author.moveEntity(npc.id, hallway.id);

      expect(resolver.canHear(player, npc)).toBe(true);
      expect(resolver.canSee(player, npc)).toBe(false); // Can't see through doorway
      expect(resolver.getScope(player, npc)).toBe(ScopeLevel.AWARE);
    });

    test('should hear through a closed door on a marked way', () => {
      // Create closed door
      const door = author.createEntity(EntityType.DOOR, EntityType.DOOR);
      door.add(new DoorTrait({ room1: room.id, room2: hallway.id }));
      door.add(new OpenableTrait({ isOpen: false }));
      // Place door in one of the rooms
      author.moveEntity(door.id, room.id);
      world.connectRooms(room.id, hallway.id, Direction.EAST, door.id, { audible: true });

      const npc = author.createEntity('Bob', EntityType.ACTOR);
      npc.add(new ActorTrait());
      npc.add(new IdentityTrait({ name: 'Bob' }));
      author.moveEntity(npc.id, hallway.id);

      expect(resolver.canHear(player, npc)).toBe(true);
      expect(resolver.getScope(player, npc)).toBe(ScopeLevel.AWARE);
    });

    test('should not hear through an open door on an unmarked way (ADR-401 D1)', () => {
      const door = author.createEntity(EntityType.DOOR, EntityType.DOOR);
      door.add(new DoorTrait({ room1: room.id, room2: hallway.id }));
      door.add(new OpenableTrait({ isOpen: true }));
      author.moveEntity(door.id, room.id);
      world.connectRooms(room.id, hallway.id, Direction.EAST, door.id);

      const radio = author.createEntity('radio', EntityType.OBJECT);
      radio.add(new IdentityTrait({ name: 'radio' }));
      author.moveEntity(radio.id, hallway.id);

      expect(resolver.canHear(player, radio)).toBe(false);
      expect(resolver.getScope(player, radio)).toBe(ScopeLevel.UNAWARE);
    });

    test('should not hear in unconnected rooms', () => {
      const basement = author.createEntity('Basement', EntityType.ROOM);
      basement.add(new RoomTrait());

      const npc = author.createEntity('Bob', EntityType.ACTOR);
      npc.add(new ActorTrait());
      author.moveEntity(npc.id, basement.id);

      expect(resolver.canHear(player, npc)).toBe(false);
      expect(resolver.getScope(player, npc)).toBe(ScopeLevel.UNAWARE);
    });

    test('should get all audible entities', () => {
      // In same room
      const radio = author.createEntity('radio', EntityType.OBJECT);
      radio.add(new IdentityTrait({ name: 'radio' }));
      author.moveEntity(radio.id, room.id);

      // In connected room with door
      const door = author.createEntity(EntityType.DOOR, EntityType.DOOR);
      door.add(new DoorTrait({ room1: room.id, room2: hallway.id }));
      door.add(new OpenableTrait({ isOpen: false }));
      // Place door in one of the rooms
      author.moveEntity(door.id, room.id);
      world.connectRooms(room.id, hallway.id, Direction.EAST, door.id, { audible: true });

      const npc = author.createEntity('Bob', EntityType.ACTOR);
      npc.add(new ActorTrait());
      npc.add(new IdentityTrait({ name: 'Bob' }));
      author.moveEntity(npc.id, hallway.id);

      // In unconnected room
      const basement = author.createEntity('Basement', EntityType.ROOM);
      basement.add(new RoomTrait());
      const mouse = author.createEntity('mouse', EntityType.OBJECT);
      mouse.add(new IdentityTrait({ name: 'mouse' }));
      author.moveEntity(mouse.id, basement.id);

      const audible = resolver.getAudible(player);
      
      // Filter out rooms and player
      const audibleNonRooms = audible.filter(e => 
        !e.has(TraitType.ROOM) && e.id !== player.id
      );
      
      // Should hear: radio (same room), door (in same room), npc (through door)
      // Should NOT hear: mouse (unconnected room)
      expect(audibleNonRooms.map(e => e.name)).toContain('radio');
      expect(audibleNonRooms.map(e => e.name)).toContain(EntityType.DOOR);
      expect(audibleNonRooms.map(e => e.name)).toContain('Bob');
      expect(audibleNonRooms.map(e => e.name)).not.toContain('mouse');
    });
  });

  describe('Closed containers and the sensory traits (ADR-392 D5)', () => {
    /** A closed box in the room, with `thing` inside it. */
    const boxed = (thing: IFEntity): void => {
      const box = author.createEntity('tin box', EntityType.OBJECT);
      box.add(new IdentityTrait({ name: 'tin box' }));
      box.add(new ContainerTrait());
      box.add(new OpenableTrait({ isOpen: false }));
      author.moveEntity(box.id, room.id);
      author.moveEntity(thing.id, box.id);
    };

    test('a raised or shouting thing is heard from inside a closed box', () => {
      const chime = author.createEntity('brass chime', EntityType.OBJECT);
      chime.add(new IdentityTrait({ name: 'brass chime' }));
      chime.add(new SoundingTrait({ tier: 'raised' }));
      boxed(chime);

      const siren = author.createEntity('siren', EntityType.OBJECT);
      siren.add(new IdentityTrait({ name: 'siren' }));
      siren.add(new SoundingTrait({ tier: 'shouting' }));
      boxed(siren);

      expect(resolver.canHear(player, chime)).toBe(true);
      expect(resolver.canHear(player, siren)).toBe(true);
    });

    test('a normal or quieter thing is not heard from inside a closed box', () => {
      const ticker = author.createEntity('pocket watch', EntityType.OBJECT);
      ticker.add(new IdentityTrait({ name: 'pocket watch' }));
      ticker.add(new SoundingTrait({ tier: 'normal' }));
      boxed(ticker);

      const mute = author.createEntity('stone', EntityType.OBJECT);
      mute.add(new IdentityTrait({ name: 'stone' }));
      boxed(mute);

      expect(resolver.canHear(player, ticker)).toBe(false);
      expect(resolver.canHear(player, mute)).toBe(false);
    });

    test('a strong scent is smelled from inside a closed box; a moderate one is not', () => {
      const cheese = author.createEntity('ripe cheese', EntityType.OBJECT);
      cheese.add(new IdentityTrait({ name: 'ripe cheese' }));
      cheese.add(new EdibleTrait());
      cheese.add(new ScentTrait({ strength: 'strong' }));
      boxed(cheese);

      const apple = author.createEntity('apple', EntityType.OBJECT);
      apple.add(new IdentityTrait({ name: 'apple' }));
      apple.add(new EdibleTrait());
      apple.add(new ScentTrait()); // defaults to moderate
      boxed(apple);

      const bread = author.createEntity('bread', EntityType.OBJECT);
      bread.add(new IdentityTrait({ name: 'bread' }));
      bread.add(new EdibleTrait()); // implicit faint scent, no trait
      boxed(bread);

      expect(resolver.canSmell(player, cheese)).toBe(true);
      expect(resolver.canSmell(player, apple)).toBe(false);
      expect(resolver.canSmell(player, bread)).toBe(false);
    });

    test('a declared scent of any strength is smelled in the open room', () => {
      const candle = author.createEntity('scented candle', EntityType.OBJECT);
      candle.add(new IdentityTrait({ name: 'scented candle' }));
      candle.add(new ScentTrait({ strength: 'faint' }));
      author.moveEntity(candle.id, room.id);

      const rock = author.createEntity('rock', EntityType.OBJECT);
      rock.add(new IdentityTrait({ name: 'rock' }));
      author.moveEntity(rock.id, room.id);

      expect(resolver.canSmell(player, candle)).toBe(true);
      expect(resolver.canSmell(player, rock)).toBe(false);
    });

    test('getSmellable lists exactly what canSmell admits (#668)', () => {
      const cheese = author.createEntity('ripe cheese', EntityType.OBJECT);
      cheese.add(new IdentityTrait({ name: 'ripe cheese' }));
      cheese.add(new EdibleTrait());
      cheese.add(new ScentTrait({ strength: 'strong' }));
      boxed(cheese);

      const apple = author.createEntity('apple', EntityType.OBJECT);
      apple.add(new IdentityTrait({ name: 'apple' }));
      apple.add(new EdibleTrait());
      apple.add(new ScentTrait()); // moderate: does not escape the box
      boxed(apple);

      const bread = author.createEntity('bread', EntityType.OBJECT);
      bread.add(new IdentityTrait({ name: 'bread' }));
      bread.add(new EdibleTrait()); // implicit faint scent, no trait
      boxed(bread);

      const candle = author.createEntity('scented candle', EntityType.OBJECT);
      candle.add(new IdentityTrait({ name: 'scented candle' }));
      candle.add(new ScentTrait({ strength: 'faint' }));
      author.moveEntity(candle.id, room.id);

      const ids = resolver.getSmellable(player).map(e => e.id);
      expect(ids).toContain(cheese.id);
      expect(ids).toContain(candle.id);
      expect(ids).not.toContain(apple.id);
      expect(ids).not.toContain(bread.id);
      expect(ids).not.toContain(player.id);
    });

    test('a lit light source is smellable and an unlit one is not (#668)', () => {
      const lamp = author.createEntity('oil lamp', EntityType.OBJECT);
      lamp.add(new IdentityTrait({ name: 'oil lamp' }));
      lamp.add(new LightSourceTrait({ isLit: true }));
      author.moveEntity(lamp.id, room.id);

      const coldLamp = author.createEntity('cold lamp', EntityType.OBJECT);
      coldLamp.add(new IdentityTrait({ name: 'cold lamp' }));
      coldLamp.add(new LightSourceTrait({ isLit: false }));
      author.moveEntity(coldLamp.id, room.id);

      expect(resolver.canSmell(player, lamp)).toBe(true);
      expect(resolver.canSmell(player, coldLamp)).toBe(false);
      const ids = resolver.getSmellable(player).map(e => e.id);
      expect(ids).toContain(lamp.id);
      expect(ids).not.toContain(coldLamp.id);
    });
  });

  describe('Smell', () => {
    test('should smell food items in same room', () => {
      const bread = author.createEntity('fresh bread', EntityType.OBJECT);
      bread.add(new EdibleTrait());
      bread.add(new IdentityTrait({ name: 'fresh bread' }));
      author.moveEntity(bread.id, room.id);

      expect(resolver.canSmell(player, bread)).toBe(true);
    });

    test('should smell actors in same room', () => {
      const npc = author.createEntity('Bob', EntityType.ACTOR);
      npc.add(new ActorTrait());
      npc.add(new IdentityTrait({ name: 'Bob' }));
      author.moveEntity(npc.id, room.id);

      expect(resolver.canSmell(player, npc)).toBe(true);
    });

    test('should smell through open doors', () => {
      const door = author.createEntity(EntityType.DOOR, EntityType.DOOR);
      door.add(new DoorTrait({ room1: room.id, room2: hallway.id }));
      door.add(new OpenableTrait({ isOpen: true }));
      // Place door in one of the rooms
      author.moveEntity(door.id, room.id);

      const bread = author.createEntity('fresh bread', EntityType.OBJECT);
      bread.add(new EdibleTrait());
      bread.add(new IdentityTrait({ name: 'fresh bread' }));
      author.moveEntity(bread.id, hallway.id);

      expect(resolver.canSmell(player, bread)).toBe(true);
      // Bread can be both heard and smelled - hearing takes priority in getScope
      expect(resolver.getScope(player, bread)).toBe(ScopeLevel.AWARE);
    });

    test('should not smell through closed doors', () => {
      const door = author.createEntity(EntityType.DOOR, EntityType.DOOR);
      door.add(new DoorTrait({ room1: room.id, room2: hallway.id }));
      door.add(new OpenableTrait({ isOpen: false }));
      // Place door in one of the rooms
      author.moveEntity(door.id, room.id);

      const bread = author.createEntity('fresh bread', EntityType.OBJECT);
      bread.add(new EdibleTrait());
      bread.add(new IdentityTrait({ name: 'fresh bread' }));
      author.moveEntity(bread.id, hallway.id);

      expect(resolver.canSmell(player, bread)).toBe(false);
    });

    test('should not smell non-scented items', () => {
      const rock = author.createEntity('rock', EntityType.OBJECT);
      rock.add(new IdentityTrait({ name: 'rock' }));
      author.moveEntity(rock.id, room.id);

      expect(resolver.canSmell(player, rock)).toBe(false);
    });
  });

  describe('Darkness', () => {
    test('should not see in dark rooms without light', () => {
      // Make room dark via RoomTrait (the canonical mechanism)
      const roomTrait = room.getTrait(RoomTrait)!;
      roomTrait.requiresLight = true;

      const ball = author.createEntity('ball', EntityType.OBJECT);
      ball.add(new IdentityTrait({ name: 'ball' }));
      author.moveEntity(ball.id, room.id);

      expect(resolver.canSee(player, ball)).toBe(false);
      expect(resolver.canHear(player, ball)).toBe(true); // Can still hear
      expect(resolver.getScope(player, ball)).toBe(ScopeLevel.AWARE);
    });

    test('should see in dark rooms with carried light source', () => {
      // Make room dark via RoomTrait
      const roomTrait = room.getTrait(RoomTrait)!;
      roomTrait.requiresLight = true;

      // Give player a lit torch (proper LightSourceTrait)
      const torch = author.createEntity('torch', EntityType.OBJECT);
      torch.add(new IdentityTrait({ name: 'torch' }));
      torch.add(new LightSourceTrait({ isLit: true }));
      author.moveEntity(torch.id, player.id);

      const ball = author.createEntity('ball', EntityType.OBJECT);
      ball.add(new IdentityTrait({ name: 'ball' }));
      author.moveEntity(ball.id, room.id);

      expect(resolver.canSee(player, ball)).toBe(true);
      expect(resolver.getScope(player, ball)).toBe(ScopeLevel.REACHABLE);
    });

    test('should see if actor itself provides light', () => {
      // Make room dark via RoomTrait
      const roomTrait = room.getTrait(RoomTrait)!;
      roomTrait.requiresLight = true;

      // Give the player a lit light source (acts as "player glows")
      player.add(new LightSourceTrait({ isLit: true }));

      const ball = author.createEntity('ball', EntityType.OBJECT);
      ball.add(new IdentityTrait({ name: 'ball' }));
      author.moveEntity(ball.id, room.id);

      expect(resolver.canSee(player, ball)).toBe(true);
    });

    test('should see in lit rooms', () => {
      // Rooms are lit by default
      const ball = author.createEntity('ball', EntityType.OBJECT);
      ball.add(new IdentityTrait({ name: 'ball' }));
      author.moveEntity(ball.id, room.id);

      expect(resolver.canSee(player, ball)).toBe(true);
    });
  });
});