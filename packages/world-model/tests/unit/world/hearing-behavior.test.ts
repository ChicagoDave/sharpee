/**
 * HearingBehavior: who hears, which ways carry a sound, and how clearly it
 * arrives, over real rooms, doors, walls and containers (ADR-401 D1, D5).
 *
 * Public interface: none (tests).
 * Owner context: `@sharpee/world-model` — hearing.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import type { VolumeTier } from '@sharpee/if-domain';
import {
  AcousticTrait,
  ActorTrait,
  AcuteHearingTrait,
  BackdropTrait,
  ContainerTrait,
  Direction,
  DoorTrait,
  HearingBehavior,
  IFEntity,
  ListenerTrait,
  OpenableTrait,
  RoomTrait,
  SoundingTrait,
  TraitType,
  TraversalBehavior,
  WorldModel,
  exitBlockedKey,
  exitHiddenKey,
  type ConnectRoomsOptions,
} from '../../../src';

describe('HearingBehavior (ADR-401)', () => {
  let world: WorldModel;
  let hall: IFEntity;
  let cloister: IFEntity;
  let garden: IFEntity;
  let listener: IFEntity;

  const makeRoom = (name: string): IFEntity => {
    const room = world.createEntity(name, 'room');
    room.add(new RoomTrait());
    return room;
  };
  const makeActor = (name: string, room: IFEntity): IFEntity => {
    const actor = world.createEntity(name, 'actor');
    actor.add(new ActorTrait());
    world.moveEntity(actor.id, room.id);
    return actor;
  };
  const makeDoor = (isOpen: boolean): IFEntity => {
    const door = world.createEntity('door', 'door');
    door.add(new DoorTrait({ room1: hall.id, room2: cloister.id }));
    door.add(new OpenableTrait({ isOpen }));
    return door;
  };
  const makeBox = (isOpen: boolean, room: IFEntity): IFEntity => {
    const box = world.createEntity('box', 'container');
    box.add(new ContainerTrait());
    box.add(new OpenableTrait({ isOpen: true }));
    world.moveEntity(box.id, room.id);
    box.get(OpenableTrait)!.isOpen = isOpen;
    return box;
  };
  /** Put a thing somewhere that may be closed. */
  const putIn = (thing: IFEntity, box: IFEntity): void => {
    const openable = box.get(OpenableTrait)!;
    const { isOpen } = openable;
    openable.isOpen = true;
    world.moveEntity(thing.id, box.id);
    openable.isOpen = isOpen;
    expect(world.getLocation(thing.id)).toBe(box.id);
  };
  const connect = (from: IFEntity, to: IFEntity, options?: ConnectRoomsOptions, door?: IFEntity): void =>
    world.connectRooms(from.id, to.id, Direction.WEST, door?.id, options);
  /** How clearly a sound made in a room is heard, or null. */
  const heard = (from: IFEntity, tier: VolumeTier, hearer: IFEntity = listener) =>
    HearingBehavior.hear({ roomId: from.id, tier }, hearer, world)?.tier ?? null;

  beforeEach(() => {
    world = new WorldModel();
    hall = makeRoom('Hall');
    cloister = makeRoom('Cloister');
    garden = makeRoom('Garden');
    listener = makeActor('listener', cloister);
    listener.add(new ListenerTrait());
  });

  describe('who hears', () => {
    it('the player, a listener and an acute hearer do; anyone else does not', () => {
      const player = makeActor('player', hall);
      player.get(ActorTrait)!.isPlayable = true;
      world.setPlayer(player.id);
      const hound = makeActor('hound', hall);
      hound.add(new AcuteHearingTrait());
      const monk = makeActor('monk', hall);

      expect([player, listener, hound, monk].map((entity) => HearingBehavior.isHearer(entity, world)))
        .toEqual([true, true, true, false]);
      expect(heard(hall, 'shouting', player)).toBe('full');
      expect(heard(hall, 'shouting', monk)).toBeNull();
    });

    it('a hearer in no room hears nothing', () => {
      const nowhere = world.createEntity('nowhere', 'actor');
      nowhere.add(new ListenerTrait());
      expect(heard(hall, 'shouting', nowhere)).toBeNull();

      world.moveEntity(nowhere.id, hall.id);
      expect(heard(hall, 'shouting', nowhere)).toBe('full');
    });
  });

  it('in its own room, how loud a sound is decides how clearly it is heard', () => {
    const tiers: VolumeTier[] = ['whisper', 'subdued', 'normal', 'raised', 'shouting'];
    expect(tiers.map((tier) => heard(cloister, tier))).toEqual(['presence-only', 'fragments', 'full', 'full', 'full']);
  });

  describe('exits', () => {
    it('an unmarked exit carries nothing, however loud', () => {
      connect(hall, cloister);
      expect(heard(hall, 'shouting')).toBeNull();
    });

    it('an open audible exit carries, both ways', () => {
      connect(hall, cloister, { audible: true });
      const inHall = makeActor('porter', hall);
      inHall.add(new ListenerTrait());

      expect(heard(hall, 'normal')).toBe('full');
      expect(heard(hall, 'subdued')).toBe('presence-only');
      expect(heard(hall, 'whisper')).toBeNull();
      expect(heard(cloister, 'normal', inHall)).toBe('full');
    });

    it('a one-way audible exit carries only the way it leads', () => {
      connect(hall, cloister, { audible: true, oneWay: true });
      const inHall = makeActor('porter', hall);
      inHall.add(new ListenerTrait());

      expect(heard(hall, 'normal')).toBe('full');
      expect(heard(cloister, 'shouting', inHall)).toBeNull();
    });

    it('a closed door on an audible exit lowers the tier, and an open one does not', () => {
      const door = makeDoor(false);
      connect(hall, cloister, { audible: true }, door);
      expect(heard(hall, 'normal')).toBe('presence-only');
      expect(heard(hall, 'raised')).toBe('muffled');

      door.get(OpenableTrait)!.isOpen = true;
      expect(heard(hall, 'normal')).toBe('full');
    });

    it('an audible exit with a door is marked on both sides, or on one when one-way', () => {
      const door = makeDoor(true);
      const marks = () => [
        hall.get(RoomTrait)!.exits[Direction.WEST]?.audible,
        cloister.get(RoomTrait)!.exits[Direction.EAST]?.audible,
      ];
      connect(hall, cloister, { audible: true, oneWay: true }, door);
      expect(marks()).toEqual([true, undefined]);

      connect(hall, cloister, { audible: true }, door);
      expect(marks()).toEqual([true, true]);
    });

    it('an audible passage carries the way it leads', () => {
      world.connectRooms(hall.id, cloister.id, 'passage:climb-the-rope', undefined, { audible: true });
      const inHall = makeActor('porter', hall);
      inHall.add(new ListenerTrait());
      expect(heard(hall, 'normal')).toBe('full');
      expect(heard(cloister, 'shouting', inHall)).toBeNull();
    });

    it('a blocked audible exit still carries', () => {
      connect(hall, cloister, { audible: true });
      world.registerEvaluator(exitBlockedKey(hall.id, Direction.WEST), () => true);
      expect(TraversalBehavior.isExitBlocked(world, hall, Direction.WEST)).toBe(true);
      expect(heard(hall, 'normal')).toBe('full');
    });

    it('a sound passes through as many audible exits as its loudness allows', () => {
      connect(hall, cloister, { audible: true });
      connect(cloister, garden, { audible: true });
      world.moveEntity(listener.id, garden.id);

      expect(heard(hall, 'normal')).toBe('fragments');
      expect(heard(hall, 'raised')).toBe('full');
      expect(heard(hall, 'subdued')).toBeNull();
    });

    it('a sound stops at the first unmarked exit', () => {
      connect(hall, cloister, { audible: true });
      connect(cloister, garden);
      world.moveEntity(listener.id, garden.id);
      expect(heard(hall, 'shouting')).toBeNull();
    });

    it('an audible exit carries nothing while it is hidden', () => {
      connect(hall, cloister, { audible: true });
      let hidden = true;
      world.registerEvaluator(exitHiddenKey(hall.id, Direction.WEST), () => hidden);
      expect(heard(hall, 'shouting')).toBeNull();

      hidden = false;
      expect(heard(hall, 'shouting')).toBe('full');
    });
  });

  describe('walls', () => {
    const wall = (whole?: AcousticTrait[]) => world.createWall({
      between: [hall, cloister],
      whole,
      sides: { [hall.id]: { adjective: 'oak' }, [cloister.id]: { adjective: 'brick' } },
    });

    it('a wall with an acoustic trait carries, and the hearing names it', () => {
      const thin = wall([new AcousticTrait('thin')]);
      expect(HearingBehavior.hear({ roomId: hall.id, tier: 'normal' }, listener, world))
        .toEqual({ tier: 'muffled', hearerRoomId: cloister.id, wallId: thin.id });
    });

    it('a wall without one carries nothing, except to an acute hearer', () => {
      wall();
      expect(heard(hall, 'normal')).toBeNull();
      listener.add(new AcuteHearingTrait());
      expect(heard(hall, 'normal')).toBe('presence-only');
    });
  });

  it('an acute hearer hears through unmarked exits, as far as loudness allows', () => {
    connect(hall, cloister);
    connect(cloister, garden);
    const hound = makeActor('hound', garden);
    hound.add(new AcuteHearingTrait());

    expect(heard(hall, 'normal', hound)).toBe('fragments');
    expect(heard(hall, 'subdued', hound)).toBeNull();
  });

  describe('closed containers', () => {
    const heardFrom = (thing: IFEntity, tier: VolumeTier) =>
      HearingBehavior.hear({ roomId: cloister.id, tier, thingId: thing.id }, listener, world)?.tier ?? null;

    it('a thing in a closed container is heard only at raised or louder', () => {
      const box = makeBox(false, cloister);
      const watch = world.createEntity('watch', 'item');
      putIn(watch, box);
      expect(heardFrom(watch, 'normal')).toBeNull();
      expect(heardFrom(watch, 'raised')).toBe('full');

      box.get(OpenableTrait)!.isOpen = true;
      expect(heardFrom(watch, 'normal')).toBe('full');
    });

    it('a hearer in the same closed container hears it', () => {
      const wardrobe = makeBox(false, cloister);
      const monk = makeActor('monk', cloister);
      putIn(monk, wardrobe);
      expect(heardFrom(monk, 'normal')).toBeNull();

      putIn(listener, wardrobe);
      expect(heardFrom(monk, 'normal')).toBe('full');
    });

    it('a closed container inside the shared one still counts', () => {
      const wardrobe = makeBox(false, cloister);
      const box = makeBox(false, cloister);
      const watch = world.createEntity('watch', 'item');
      putIn(watch, box);
      putIn(box, wardrobe);
      putIn(listener, wardrobe);
      expect(heardFrom(watch, 'normal')).toBeNull();
    });
  });

  describe('canHear: a thing, at its own loudness', () => {
    const makeThing = (name: string, room: IFEntity, tier?: VolumeTier): IFEntity => {
      const thing = world.createEntity(name, 'object');
      if (tier) thing.add(new SoundingTrait({ tier }));
      world.moveEntity(thing.id, room.id);
      return thing;
    };

    it('a thing with no loudness of its own is asked about at `normal`', () => {
      const bell = makeThing('bell', hall);
      const mouse = makeThing('mouse', hall, 'whisper');
      expect(HearingBehavior.canHear(listener, bell, world)).toBe(false);

      connect(hall, cloister, { audible: true });
      expect(HearingBehavior.canHear(listener, bell, world)).toBe(true);
      expect(HearingBehavior.canHear(listener, mouse, world)).toBe(false);
    });

    it('a closed container hides an ordinary thing, and not a raised one', () => {
      const box = makeBox(false, cloister);
      const watch = makeThing('watch', cloister);
      const alarm = makeThing('alarm', cloister, 'raised');
      expect(HearingBehavior.canHear(listener, watch, world)).toBe(true);
      putIn(watch, box);
      putIn(alarm, box);
      expect(HearingBehavior.canHear(listener, watch, world)).toBe(false);
      expect(HearingBehavior.canHear(listener, alarm, world)).toBe(true);
    });

    it('a backdrop is heard from each room it is present at', () => {
      const sea = makeThing('sea', hall);
      expect(HearingBehavior.canHear(listener, sea, world)).toBe(false);
      sea.add(new BackdropTrait({ roomIds: [hall.id, cloister.id] }));
      expect(HearingBehavior.canHear(listener, sea, world)).toBe(true);
    });

    it('a door is heard from both its rooms, and a room is heard from inside it', () => {
      const gardener = makeActor('gardener', garden);
      gardener.add(new ListenerTrait());
      const door = makeDoor(true);
      world.moveEntity(door.id, hall.id);
      expect(HearingBehavior.canHear(listener, door, world)).toBe(true);
      expect(HearingBehavior.canHear(gardener, door, world)).toBe(false);
      expect(HearingBehavior.canHear(gardener, garden, world)).toBe(true);
      expect(HearingBehavior.canHear(listener, garden, world)).toBe(false);
    });

    it('is false for someone who hears nothing, and for a thing that is nowhere', () => {
      const bell = makeThing('bell', cloister);
      const monk = makeActor('monk', cloister);
      expect(HearingBehavior.canHear(listener, bell, world)).toBe(true);
      expect(HearingBehavior.canHear(monk, bell, world)).toBe(false);
      expect(HearingBehavior.canHear(listener, world.createEntity('lost', 'object'), world)).toBe(false);
    });
  });

  describe('hearersInReach', () => {
    const inReach = (room: IFEntity) => HearingBehavior.hearersInReach(room.id, world).map((hearer) => hearer.id);

    it('takes hearers in the room and over marked ways, however many, and no others', () => {
      makeActor('monk', hall);
      const cook = makeActor('cook', hall);
      cook.add(new ListenerTrait());
      const gardener = makeActor('gardener', garden);
      gardener.add(new ListenerTrait());
      expect(inReach(hall)).toEqual([cook.id]);
      connect(hall, cloister, { audible: true });
      expect(inReach(hall)).toEqual([cook.id, listener.id].sort());
      connect(cloister, garden, { audible: true });
      expect(inReach(hall)).toEqual([cook.id, listener.id, gardener.id].sort());
    });

    it('takes an acute hearer over unmarked ways, and the player with no listener trait', () => {
      connect(hall, cloister);
      const hound = makeActor('hound', cloister);
      hound.add(new AcuteHearingTrait());
      expect(inReach(hall)).toEqual([hound.id]);
      const player = makeActor('player', hall);
      player.get(ActorTrait)!.isPlayable = true;
      world.setPlayer(player.id);
      expect(inReach(hall)).toEqual([hound.id, player.id].sort());
    });
  });

  it('`hearers` is every hearer, wherever they are, and nobody else', () => {
    makeActor('monk', hall);
    const hound = makeActor('hound', garden);
    hound.add(new AcuteHearingTrait());
    expect(HearingBehavior.hearers(world).map((hearer) => hearer.id)).toEqual([hound.id, listener.id].sort());
  });

  it('action sounds are off until registered, and a save does not carry the registration', () => {
    expect(world.hasActionSounds()).toBe(false);
    world.registerActionSounds();
    expect(world.hasActionSounds()).toBe(true);
    const restored = new WorldModel();
    restored.loadJSON(world.toJSON());
    expect(restored.hasActionSounds()).toBe(false);
  });

  it('a save restores an audible exit and an acute hearer', () => {
    connect(hall, cloister, { audible: true });
    connect(cloister, garden);
    const hound = makeActor('hound', garden);
    hound.add(new AcuteHearingTrait());

    const restored = new WorldModel();
    restored.loadJSON(world.toJSON());

    expect(restored.getEntity(hall.id)!.get(RoomTrait)!.exits[Direction.WEST]?.audible).toBe(true);
    expect(restored.getEntity(cloister.id)!.get(RoomTrait)!.exits[Direction.EAST]?.audible).toBe(true);
    expect(restored.getEntity(cloister.id)!.get(RoomTrait)!.exits[Direction.WEST]?.audible).toBeUndefined();
    expect(restored.getEntity(hound.id)!.has(TraitType.ACUTE_HEARING)).toBe(true);
    const source = { roomId: hall.id, tier: 'normal' as const };
    expect(HearingBehavior.hear(source, restored.getEntity(listener.id)!, restored)?.tier).toBe('full');
    expect(HearingBehavior.hear(source, restored.getEntity(hound.id)!, restored)?.tier).toBe('fragments');
  });
});
