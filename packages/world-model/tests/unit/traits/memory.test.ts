/**
 * memory.test.ts: what an actor remembers, on a real world (ADR-418
 * Amendment 1). Each group names the part of the amendment, or the acceptance
 * criterion whose world-model half, it covers.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import {
  EntityType, HealthTrait, MemoryBehavior, MemoryTrait, RecallBehavior, RoomTrait, WorldModel, type IFEntity,
} from '../../../src';

let world: WorldModel;
let yard: IFEntity;
let cellar: IFEntity;
let ann: IFEntity;
let key: IFEntity;

const sees = (actor: IFEntity, thing: IFEntity, place: IFEntity = cellar) => MemoryBehavior.perceive(actor, thing.id, true, place.id, world);
/** Finish turns, with nothing perceived in them, until this one is being played. */
const playTo = (turn: number) => MemoryBehavior.finishTurn(turn - 1, world);
const recall = (actor: IFEntity = ann, thing: IFEntity = key) => RecallBehavior.recall(actor, thing.id, world);
const marks = (thing: IFEntity = key) => RecallBehavior.recalled(ann, thing.id, world)?.marks;
const reloaded = () => {
  const copy = new WorldModel();
  copy.loadJSON(world.toJSON());
  return copy;
};

beforeEach(() => {
  world = new WorldModel();
  yard = world.createEntity('Yard', EntityType.ROOM);
  cellar = world.createEntity('Cellar', EntityType.ROOM);
  for (const room of [yard, cellar]) room.add(new RoomTrait());
  ann = world.createEntity('Ann', EntityType.ACTOR);
  key = world.createEntity('brass key', EntityType.ITEM);
  world.moveEntity(ann.id, yard.id);
  world.moveEntity(key.id, cellar.id);
});

describe('forming a memory (Acceptance 1, A5)', () => {
  it('keeps that it was seen, the turn and the place, once however often it is seen', () => {
    playTo(7);
    sees(ann, key);
    playTo(8);
    sees(ann, key, yard);
    expect(ann.getTrait(MemoryTrait)!.memories[key.id]).toEqual({ marks: ['seen'], place: yard.id, turn: 8 });
    expect(recall()).toBe('held');
    expect(RecallBehavior.lastPlace(ann, key.id, world)).toBe(yard.id);
    expect(recall(ann, yard)).toBe('none');
  });

  it('remembers what came by another sense, and has not seen it', () => {
    MemoryBehavior.perceive(ann, key.id, false, cellar.id, world);
    expect(recall()).toBe('held');
    expect(RecallBehavior.hasMark(ann, key.id, 'seen', world)).toBe(false);
  });

  it('sets the marks no sense gives, and keeps one actor\'s memories from another\'s', () => {
    const hobb = world.createEntity('Hobb', EntityType.ACTOR);
    MemoryBehavior.mark(ann, cellar.id, 'been-in', world);
    MemoryBehavior.mark(ann, key.id, 'examined', world);
    expect(marks(cellar)).toEqual(new Set(['been-in']));
    expect(marks()).toEqual(new Set(['examined']));
    expect(recall(hobb, cellar)).toBe('none');
    expect(hobb.has(MemoryTrait.type)).toBe(false);
  });

  it('lists what is held, in the order it was formed', () => {
    sees(ann, yard, yard);
    sees(ann, key);
    sees(ann, cellar);
    MemoryBehavior.forget(ann, cellar.id);
    playTo(3);
    sees(ann, yard, yard);
    expect(RecallBehavior.heldBy(ann, world).map(({ subject }) => subject)).toEqual([yard.id, key.id]);
  });
});

describe('who takes nothing in (Acceptance 7, D20)', () => {
  it.each([
    ['unconscious', { health: 1, maxHealth: 10 }],
    ['asleep', { asleep: true }],
    ['dead', { dead: true }],
  ])('is an actor who is %s, who keeps what they had', (_state, health) => {
    sees(ann, key);
    ann.add(new HealthTrait(health));
    sees(ann, yard, yard);
    MemoryBehavior.mark(ann, yard.id, 'been-in', world);
    expect(recall(ann, yard)).toBe('none');
    expect(recall()).toBe('held');
  });

  it('forms again when an unconscious actor wakes', () => {
    ann.add(new HealthTrait({ health: 1, maxHealth: 10 }));
    ann.getTrait(HealthTrait)!.health = 10;
    sees(ann, key);
    expect(recall()).toBe('held');
  });
});

describe('fading (Acceptance 4, A4)', () => {
  beforeEach(() => {
    MemoryBehavior.setUsualLength(ann, 3);
    playTo(10);
    sees(ann, key);
  });

  it('is held on the third turn after it was last perceived and gone on the fourth, and comes back if the length grows', () => {
    playTo(13);
    expect(recall()).toBe('held');
    playTo(14);
    expect(recall()).toBe('faded');
    expect(RecallBehavior.recalled(ann, key.id, world)).toBeUndefined();
    expect(RecallBehavior.lastPlace(ann, key.id, world)).toBeNull();
    expect(RecallBehavior.heldBy(ann, world)).toEqual([]);
    MemoryBehavior.rememberFor(ann, 4);
    expect(recall()).toBe('held');
  });

  it('counts from the last time it was perceived, and keeps every mark until then', () => {
    MemoryBehavior.mark(ann, key.id, 'examined', world);
    for (const turn of [12, 15, 18]) {
      playTo(turn);
      sees(ann, key);
    }
    playTo(21);
    expect(marks()).toEqual(new Set(['seen', 'examined']));
    playTo(22);
    expect(recall()).toBe('faded');
  });

  it('starts afresh when the thing is perceived again, and a longer memory does not bring the rest back', () => {
    MemoryBehavior.mark(ann, key.id, 'examined', world);
    playTo(20);
    sees(ann, key, yard);
    expect(marks()).toEqual(new Set(['seen']));
    MemoryBehavior.rememberFor(ann, 100);
    expect(marks()).toEqual(new Set(['seen']));
  });

  it('starts afresh when the thing is marked after it faded', () => {
    playTo(20);
    MemoryBehavior.mark(ann, key.id, 'examined', world);
    expect(marks()).toEqual(new Set(['examined']));
    expect(RecallBehavior.lastPlace(ann, key.id, world)).toBeNull();
  });

  it('leaves a memory the author gave, which can still be forgotten', () => {
    MemoryBehavior.remember(ann, cellar.id, world);
    playTo(500);
    expect(recall(ann, cellar)).toBe('held');
    MemoryBehavior.forget(ann, cellar.id);
    expect(recall(ann, cellar)).toBe('forgotten');
  });

  it('refuses a length that is not a whole number of 1 or more, and changes nothing', () => {
    for (const turns of [0, -1, 2.5, NaN]) {
      expect(() => MemoryBehavior.setUsualLength(ann, turns)).toThrow('whole number of turns');
      expect(() => MemoryBehavior.rememberFor(ann, turns)).toThrow('whole number of turns');
    }
    expect(ann.getTrait(MemoryTrait)!.usualLength).toBe(3);
    expect(ann.getTrait(MemoryTrait)!.remembering).toBeUndefined();
  });
});

describe('stopping, a length, and starting again (Acceptance 7, A3)', () => {
  it('takes nothing in once stopped and keeps what there was, until it starts again', () => {
    sees(ann, key);
    MemoryBehavior.stopRemembering(ann);
    playTo(2);
    sees(ann, yard, yard);
    MemoryBehavior.mark(ann, yard.id, 'been-in', world);
    sees(ann, key, yard);
    expect(recall(ann, yard)).toBe('none');
    expect(RecallBehavior.lastPlace(ann, key.id, world)).toBe(cellar.id);
    MemoryBehavior.startRemembering(ann);
    expect(recall(ann, yard)).toBe('none');
    sees(ann, yard, yard);
    expect(recall(ann, yard)).toBe('held');
  });

  it('has what a stopped actor remembers last as long as it usually does', () => {
    MemoryBehavior.setUsualLength(ann, 5);
    sees(ann, key);
    MemoryBehavior.rememberFor(ann, 1);
    MemoryBehavior.stopRemembering(ann);
    playTo(6);
    expect(recall()).toBe('held');
    playTo(7);
    expect(recall()).toBe('faded');
  });

  it('takes things in again when a stopped actor is given a length', () => {
    MemoryBehavior.stopRemembering(ann);
    MemoryBehavior.rememberFor(ann, 2);
    sees(ann, key);
    expect(recall()).toBe('held');
    playTo(4);
    expect(recall()).toBe('faded');
  });

  it('goes back to the usual length, or to lasting when there is none', () => {
    sees(ann, key);
    MemoryBehavior.rememberFor(ann, 1);
    playTo(5);
    expect(recall()).toBe('faded');
    MemoryBehavior.startRemembering(ann);
    expect(recall()).toBe('held');
    MemoryBehavior.setUsualLength(ann, 2);
    expect(recall()).toBe('faded');
  });
});

describe('forgetting and remembering (Acceptance 6, A4)', () => {
  beforeEach(() => {
    sees(ann, key);
    MemoryBehavior.mark(ann, key.id, 'examined', world);
  });

  it('puts one memory out of reach, and brings it back with everything it held', () => {
    sees(ann, yard, yard);
    MemoryBehavior.forget(ann, key.id);
    expect(recall()).toBe('forgotten');
    expect(RecallBehavior.recalled(ann, key.id, world)).toBeUndefined();
    expect(recall(ann, yard)).toBe('held');
    MemoryBehavior.remember(ann, key.id, world);
    expect(RecallBehavior.recalled(ann, key.id, world)).toEqual({
      subject: key.id, marks: new Set(['seen', 'examined', 'given']), lastPlace: cellar.id,
    });
  });

  it('remembers from then on what is perceived again, and joins the two when the old one is brought back', () => {
    MemoryBehavior.forget(ann, key.id);
    playTo(4);
    sees(ann, key, yard);
    expect(marks()).toEqual(new Set(['seen']));
    MemoryBehavior.remember(ann, key.id, world);
    expect(marks()).toEqual(new Set(['seen', 'examined', 'given']));
    expect(RecallBehavior.lastPlace(ann, key.id, world)).toBe(yard.id);
  });

  it('keeps both when what was forgotten is forgotten again', () => {
    MemoryBehavior.forget(ann, key.id);
    playTo(4);
    sees(ann, key, yard);
    MemoryBehavior.forget(ann, key.id);
    expect(recall()).toBe('forgotten');
    MemoryBehavior.rememberEverything(ann, world);
    expect(marks()).toEqual(new Set(['seen', 'examined', 'given']));
    expect(RecallBehavior.lastPlace(ann, key.id, world)).toBe(yard.id);
  });

  it('forgets everything, and gives it all back for good, with what had faded', () => {
    MemoryBehavior.setUsualLength(ann, 3);
    playTo(8);
    sees(ann, yard, yard);
    MemoryBehavior.forgetEverything(ann);
    expect(RecallBehavior.heldBy(ann, world)).toEqual([]);
    MemoryBehavior.rememberEverything(ann, world);
    expect(recall(ann, yard)).toBe('held');
    expect(marks(yard)).toEqual(new Set(['seen', 'given']));
    playTo(500);
    expect(marks()).toEqual(new Set(['seen', 'examined', 'given']));
    expect(recall(ann, yard)).toBe('held');
  });

  it('gives everything back when it had only faded, and leaves alone what is held', () => {
    MemoryBehavior.setUsualLength(ann, 3);
    playTo(8);
    sees(ann, yard, yard);
    expect(MemoryBehavior.rememberEverything(ann, world)).toHaveLength(1);
    expect(marks()).toEqual(new Set(['seen', 'examined', 'given']));
    expect(marks(yard)).toEqual(new Set(['seen']));
    expect(MemoryBehavior.rememberEverything(ann, world)).toEqual([]);
  });

  it('brings a faded memory back for good when it is given, and keeps a longer length from bringing it back when it is forgotten', () => {
    MemoryBehavior.setUsualLength(ann, 3);
    playTo(20);
    MemoryBehavior.forget(ann, key.id);
    MemoryBehavior.rememberFor(ann, 100);
    expect(recall()).toBe('forgotten');
    MemoryBehavior.startRemembering(ann);
    sees(ann, yard, yard);
    playTo(40);
    MemoryBehavior.remember(ann, yard.id, world);
    playTo(500);
    expect(marks(yard)).toEqual(new Set(['seen', 'given']));
  });

  it('gives a memory of something never perceived, even to one who has stopped (Acceptance 17)', () => {
    MemoryBehavior.stopRemembering(ann);
    MemoryBehavior.remember(ann, cellar.id, world);
    expect(marks(cellar)).toEqual(new Set(['given']));
    expect(RecallBehavior.lastPlace(ann, cellar.id, world)).toBeNull();
  });
});

describe('the events a statement raises (A5, Acceptance 16)', () => {
  it('are one for each change, with who and what, and no message', () => {
    sees(ann, yard, yard);
    const events = [
      ...MemoryBehavior.remember(ann, key.id, world), ...MemoryBehavior.forget(ann, key.id), ...MemoryBehavior.forgetEverything(ann),
      ...MemoryBehavior.rememberEverything(ann, world), ...MemoryBehavior.stopRemembering(ann), ...MemoryBehavior.rememberFor(ann, 5), ...MemoryBehavior.startRemembering(ann),
    ];
    expect(events.map(({ type, data }) => [type, data])).toEqual([
      ['if.event.memory_given', { actorId: ann.id, subject: key.id }],
      ['if.event.memory_forgotten', { actorId: ann.id, subject: key.id }],
      ['if.event.memory_forgotten', { actorId: ann.id }],
      ['if.event.memory_given', { actorId: ann.id }],
      ['if.event.memory_changed', { actorId: ann.id, remembering: 'stopped' }],
      ['if.event.memory_changed', { actorId: ann.id, remembering: 5 }],
      ['if.event.memory_changed', { actorId: ann.id, remembering: 'as usual' }],
    ]);
  });

  it('are none when nothing changes', () => {
    expect([
      ...MemoryBehavior.forget(ann, key.id), ...MemoryBehavior.forgetEverything(ann), ...MemoryBehavior.rememberEverything(ann, world), ...MemoryBehavior.startRemembering(ann),
    ]).toEqual([]);
    expect(ann.has(MemoryTrait.type)).toBe(false);
    MemoryBehavior.remember(ann, key.id, world);
    MemoryBehavior.stopRemembering(ann);
    expect([...MemoryBehavior.remember(ann, key.id, world), ...MemoryBehavior.stopRemembering(ann)]).toEqual([]);
    MemoryBehavior.rememberFor(ann, 5);
    expect(MemoryBehavior.rememberFor(ann, 5)).toEqual([]);
  });
});

describe('leaving play and leaving the world (Acceptance 18)', () => {
  it('remembers a thing moved offstage, and nobody has one that is deleted, forgotten or not', () => {
    const hobb = world.createEntity('Hobb', EntityType.ACTOR);
    for (const actor of [ann, hobb]) sees(actor, key);
    MemoryBehavior.forget(hobb, key.id);
    world.moveEntity(key.id, null);
    expect(recall()).toBe('held');
    world.removeEntity(key.id);
    expect(recall()).toBe('none');
    expect(recall(hobb)).toBe('none');
  });

  it('gives no last place once that place is deleted', () => {
    sees(ann, key);
    world.removeEntity(cellar.id);
    expect(recall()).toBe('held');
    expect(RecallBehavior.lastPlace(ann, key.id, world)).toBeNull();
  });
});

describe('saving (Acceptance 9)', () => {
  it('carries memories, what was forgotten, both lengths, a stop and the turn', () => {
    const hobb = world.createEntity('Hobb', EntityType.ACTOR);
    MemoryBehavior.setUsualLength(ann, 9);
    MemoryBehavior.rememberFor(ann, 2);
    sees(ann, key);
    sees(ann, yard, yard);
    MemoryBehavior.forget(ann, key.id);
    MemoryBehavior.stopRemembering(hobb);
    playTo(3);
    const copy = reloaded();
    const again = copy.getEntity(ann.id)!;
    expect(RecallBehavior.currentTurn(copy)).toBe(3);
    expect(RecallBehavior.recall(again, yard.id, copy)).toBe('held');
    expect(RecallBehavior.recall(again, key.id, copy)).toBe('forgotten');
    expect(MemoryBehavior.takesIn(copy.getEntity(hobb.id)!)).toBe(false);
    MemoryBehavior.finishTurn(4, copy);
    expect(RecallBehavior.recall(again, yard.id, copy)).toBe('faded');
    MemoryBehavior.startRemembering(again);
    expect(RecallBehavior.recall(again, yard.id, copy)).toBe('held');
  });
});
