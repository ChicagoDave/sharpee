/**
 * @file ADR-172 Phase 6 Step 6.2 — `SoundDispatcher`.
 *
 * Pins the dispatcher's contract independently of `propagate()` (which
 * already has 27 tests in `propagation.test.ts`). A fake propagate is
 * injected so these tests measure ONLY:
 *
 *   - who is asked: the hearers in reach of the sound's room, by entity id
 *   - fan-out (sound × listener)
 *   - null-result skipping
 *   - empty-buffer / no-listener short-circuit
 *   - event shape (type, data, entities mapping)
 *
 * Owner context: `@sharpee/engine` — sound subsystem tests.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  ActorTrait,
  AcuteHearingTrait,
  ContainerTrait,
  Direction,
  IdentityTrait,
  IFEntity,
  ListenerTrait,
  RoomTrait,
  WorldModel,
} from '@sharpee/world-model';
import type { IAudibilityEvent, ISound } from '@sharpee/if-domain';

import { SoundDispatcher } from '../../src/sound/dispatcher';
import { SOUND_EVENT_TYPES } from '@sharpee/if-domain';

// =============================================================================
// Test fixtures
// =============================================================================

function buildWorld() {
  const world = new WorldModel();

  const room = world.createEntity('Parlor', 'room');
  room.add(new RoomTrait());

  return { world, room };
}

function addListener(world: WorldModel, name: string, room: IFEntity): IFEntity {
  const e = world.createEntity(name, 'actor');
  e.add(new ActorTrait());
  e.add(new ContainerTrait());
  e.add(new IdentityTrait({ name, article: '' }));
  e.add(new ListenerTrait());
  world.moveEntity(e.id, room.id);
  return e;
}

function makeSound(overrides: Partial<ISound> = {}): ISound {
  return {
    sourceLocation: 'src-room',
    sourceEntity: 'src-actor',
    kind: 'speech',
    volumeTier: 'normal',
    ...overrides,
  };
}

function makeAudibility(overrides: Partial<IAudibilityEvent> = {}): IAudibilityEvent {
  return {
    sourceRoomId: 'src-room',
    targetRoomId: 'dst-room',
    sourceEntityId: 'src-actor',
    kind: 'speech',
    volumeTier: 'normal',
    audibilityTier: 'full',
    timestamp: 1,
    ...overrides,
  };
}

// =============================================================================
// Tests
// =============================================================================

describe('SoundDispatcher (ADR-172 Phase 6 Step 6.2)', () => {
  let world: WorldModel;
  let room: IFEntity;

  beforeEach(() => {
    ({ world, room } = buildWorld());
  });

  it('returns an empty array when the buffer is empty', () => {
    addListener(world, 'alice', room);
    let propagateCalls = 0;
    const dispatcher = new SoundDispatcher(() => {
      propagateCalls++;
      return makeAudibility();
    });

    const events = dispatcher.dispatch([], world, 5);

    expect(events).toEqual([]);
    expect(propagateCalls).toBe(0);
  });

  it('returns an empty array when no listeners exist', () => {
    let propagateCalls = 0;
    const dispatcher = new SoundDispatcher(() => {
      propagateCalls++;
      return makeAudibility();
    });

    const events = dispatcher.dispatch([makeSound({ sourceLocation: room.id })], world, 5);

    expect(events).toEqual([]);
    expect(propagateCalls).toBe(0);
  });

  it('emits one sound.audibility.heard event per (sound × listener) pair when propagate returns non-null', () => {
    addListener(world, 'alice', room);
    addListener(world, 'bob', room);

    const dispatcher = new SoundDispatcher(() => makeAudibility());
    const events = dispatcher.dispatch([makeSound({ sourceLocation: room.id }), makeSound({ sourceLocation: room.id, kind: 'glass-break' })], world, 7);

    expect(events).toHaveLength(4); // 2 sounds × 2 listeners
    for (const e of events) {
      expect(e.type).toBe(SOUND_EVENT_TYPES.AUDIBILITY_HEARD);
      expect(e.type).toBe('sound.audibility.heard');
    }
  });

  it('skips (sound × listener) pairs where propagate returns null', () => {
    const alice = addListener(world, 'alice', room);
    const bob = addListener(world, 'bob', room);

    const dispatcher = new SoundDispatcher((_sound, listenerId) => {
      // Alice hears it, Bob does not.
      return listenerId === alice.id ? makeAudibility({ targetRoomId: alice.id }) : null;
    });

    const events = dispatcher.dispatch([makeSound({ sourceLocation: room.id })], world, 1);

    expect(events).toHaveLength(1);
    expect(events[0].entities.target).toBe(alice.id);
    // Bob is not in the result set.
    expect(events.find((e) => e.entities.target === bob.id)).toBeUndefined();
  });

  it('iterates listeners in entity-id sort order (snapshot-stable)', () => {
    // Create listeners in non-sorted insertion order so id ordering is
    // distinct from world-iteration order.
    const z = addListener(world, 'zelda', room);
    const a = addListener(world, 'amelia', room);
    const m = addListener(world, 'mira', room);

    // ids are assigned by world.createEntity; capture them and sort.
    const expectedOrder = [z.id, a.id, m.id].slice().sort();

    const seenListenerIds: string[] = [];
    const dispatcher = new SoundDispatcher((_sound, listenerId) => {
      seenListenerIds.push(listenerId);
      return makeAudibility();
    });

    dispatcher.dispatch([makeSound({ sourceLocation: room.id })], world, 1);

    expect(seenListenerIds).toEqual(expectedOrder);
  });

  it('iterates the buffer in insertion order, listeners inside each sound (outer × inner)', () => {
    const a = addListener(world, 'amelia', room);
    const b = addListener(world, 'bjorn', room);
    const expectedListeners = [a.id, b.id].slice().sort();

    const calls: Array<{ kind: string; listenerId: string }> = [];
    const dispatcher = new SoundDispatcher((sound, listenerId) => {
      calls.push({ kind: sound.kind, listenerId });
      return makeAudibility({ kind: sound.kind });
    });

    dispatcher.dispatch(
      [makeSound({ sourceLocation: room.id, kind: 'first' }), makeSound({ sourceLocation: room.id, kind: 'second' })],
      world,
      1,
    );

    expect(calls).toEqual([
      { kind: 'first', listenerId: expectedListeners[0] },
      { kind: 'first', listenerId: expectedListeners[1] },
      { kind: 'second', listenerId: expectedListeners[0] },
      { kind: 'second', listenerId: expectedListeners[1] },
    ]);
  });

  it('threads the timestamp into the propagate call', () => {
    addListener(world, 'alice', room);
    let seenTimestamp: number | undefined;
    const dispatcher = new SoundDispatcher((_sound, _id, _world, ts) => {
      seenTimestamp = ts;
      return makeAudibility({ timestamp: ts });
    });

    dispatcher.dispatch([makeSound({ sourceLocation: room.id })], world, 42);

    expect(seenTimestamp).toBe(42);
  });

  it('places the IAudibilityEvent in event.data and routes entities (actor=source, location=sourceRoom, target=listener)', () => {
    const alice = addListener(world, 'alice', room);

    const audibility = makeAudibility({
      sourceRoomId: 'r-source',
      sourceEntityId: 'e-emitter',
      targetRoomId: 'r-target',
      audibilityTier: 'muffled',
      kind: 'speech',
      volumeTier: 'raised',
      content: { messageId: 'msg.x' },
      wallId: 'w-1',
      timestamp: 9,
    });

    const dispatcher = new SoundDispatcher(() => audibility);
    const events = dispatcher.dispatch([makeSound({ sourceLocation: room.id })], world, 9);

    expect(events).toHaveLength(1);
    const e = events[0];
    expect(e.type).toBe(SOUND_EVENT_TYPES.AUDIBILITY_HEARD);
    expect(e.data).toEqual(audibility);
    expect(e.entities).toEqual({
      actor: 'e-emitter',
      location: 'r-source',
      target: alice.id,
    });
  });

  describe('asks only the hearers a sound could reach (ADR-401 D2)', () => {
    let hall: IFEntity;
    let asked: string[];
    let dispatcher: SoundDispatcher;

    beforeEach(() => {
      hall = world.createEntity('Hall', 'room');
      hall.add(new RoomTrait());
      asked = [];
      dispatcher = new SoundDispatcher((_sound, listenerId) => {
        asked.push(listenerId);
        return makeAudibility();
      });
    });

    const fromParlor = () => dispatcher.dispatch([makeSound({ sourceLocation: room.id })], world, 1);

    it('with no hearer in reach it makes no heard event and propagates nothing', () => {
      addListener(world, 'alice', hall);
      world.connectRooms(room.id, hall.id, Direction.NORTH);
      expect(fromParlor()).toEqual([]);
      expect(asked).toEqual([]);
    });

    it('a listener over a marked exit is asked', () => {
      const alice = addListener(world, 'alice', hall);
      world.connectRooms(room.id, hall.id, Direction.NORTH, undefined, { audible: true });
      expect(fromParlor()).toHaveLength(1);
      expect(asked).toEqual([alice.id]);
    });

    it('an acute hearer over an unmarked exit is asked, and a listener beside them is not', () => {
      addListener(world, 'alice', hall);
      const hound = world.createEntity('hound', 'actor');
      hound.add(new ActorTrait());
      hound.add(new AcuteHearingTrait());
      world.moveEntity(hound.id, hall.id);
      world.connectRooms(room.id, hall.id, Direction.NORTH);
      expect(fromParlor().map((e) => e.entities.target)).toEqual([hound.id]);
      expect(asked).toEqual([hound.id]);
    });
  });

  it('passes over a hearer who perceived the act a sound is the sound side of, and nobody else (ADR-401 D4)', () => {
    const alice = addListener(world, 'alice', room);
    const bruno = addListener(world, 'bruno', room);
    const sawTheAct = (eventId: string, listenerId: string) => eventId === 'act-1' && listenerId === alice.id;
    const heardBy = (sound: Partial<ISound>) => new SoundDispatcher()
      .dispatch([makeSound({ sourceLocation: room.id, ...sound })], world, 1, sawTheAct)
      .map((e) => e.entities.target);
    expect(heardBy({ ofEvent: 'act-1' })).toEqual([bruno.id]);
    expect(heardBy({ ofEvent: 'act-2' })).toEqual([alice.id, bruno.id].sort());
    expect(heardBy({})).toEqual([alice.id, bruno.id].sort());
  });

  it('a statement arrives only at the tiers that carry the words', () => {
    addListener(world, 'alice', room);
    const statementAt = (volumeTier: ISound['volumeTier']) => new SoundDispatcher()
      .dispatch([makeSound({ sourceLocation: room.id, volumeTier, statement: 'the fire' })], world, 1)
      .map((e) => (e.data as IAudibilityEvent).statement);
    expect(statementAt('normal')).toEqual(['the fire']);
    expect(statementAt('subdued')).toEqual([undefined]);
    expect(statementAt('whisper')).toEqual([undefined]);
  });

  it('uses the production propagate by default when no fake is injected ', () => {
    const alice = addListener(world, 'alice', room);

    const events = new SoundDispatcher().dispatch([makeSound({ sourceLocation: room.id, volumeTier: 'whisper' })], world, 1);

    expect(events.map((e) => [e.entities.target, (e.data as IAudibilityEvent).audibilityTier]))
      .toEqual([[alice.id, 'presence-only']]);
  });
});
