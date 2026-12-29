/**
 * memory.test.ts: what an actor remembers, on a real world (ADR-418). Each
 * group names the acceptance criterion whose world-model half it covers.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import {
  CharacterModelTrait, EntityType, HealthTrait, MemoryBehavior, MemoryTrait, RecallBehavior, RoomTrait, WorldModel,
  type IFEntity, type MemorySubject,
} from '../../../src';

let world: WorldModel;
let yard: IFEntity;
let cellar: IFEntity;
let ann: IFEntity;
let key: IFEntity;
let theKey: MemorySubject;
const slateFell: MemorySubject = { kind: 'story-event', name: 'slate-fell' };

const about = (entity: IFEntity): MemorySubject => ({ kind: 'entity', id: entity.id });
const sees = (actor: IFEntity, thing: IFEntity, place: IFEntity = cellar) => MemoryBehavior.perceive(actor, about(thing), ['seen'], place.id, world);
/** Finish turns, with nothing perceived in them, until this one is being played. */
const playTo = (turn: number) => MemoryBehavior.finishTurn(turn - 1, world);
const recall = (actor: IFEntity = ann, subject: MemorySubject = theKey) => RecallBehavior.recall(actor, subject, world);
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
  ann.add(new CharacterModelTrait());
  key = world.createEntity('brass key', EntityType.ITEM);
  world.moveEntity(ann.id, yard.id);
  world.moveEntity(key.id, cellar.id);
  theKey = about(key);
});

describe('forming a memory (Acceptance 1)', () => {
  it('keeps the sense, the turn and the place', () => {
    playTo(7);
    sees(ann, key);
    expect(ann.getTrait(MemoryTrait)!.memories[`entity:${key.id}`]).toEqual({
      subject: theKey, marks: { seen: [{ fromTurn: 7, toTurn: 7 }] }, places: [{ place: cellar.id, fromTurn: 7, toTurn: 7 }], pinned: false, blocked: [],
    });
    expect(recall()).toBe('held');
    expect(recall(ann, about(yard))).toBe('none');
  });

  it('keeps one stretch for turns in a row, and starts another for a new place or after a gap', () => {
    for (const [turn, place] of [[1, cellar], [2, cellar], [3, yard], [7, yard]] as const) {
      playTo(turn);
      sees(ann, key, place);
    }
    expect(ann.getTrait(MemoryTrait)!.memories[`entity:${key.id}`]).toMatchObject({
      marks: { seen: [{ fromTurn: 1, toTurn: 3 }, { fromTurn: 7, toTurn: 7 }] },
      places: [
        { place: cellar.id, fromTurn: 1, toTurn: 2 }, { place: yard.id, fromTurn: 3, toTurn: 3 }, { place: yard.id, fromTurn: 7, toTurn: 7 },
      ],
    });
    expect(RecallBehavior.lastPlace(ann, theKey, world)).toBe(yard.id);
  });

  it('keeps each sense it comes by, and a story event with no place', () => {
    MemoryBehavior.perceive(ann, slateFell, ['heard', 'smelled'], null, world);
    MemoryBehavior.perceive(ann, slateFell, ['touched'], null, world);
    expect(RecallBehavior.recalled(ann, slateFell, world)).toEqual({ subject: slateFell, marks: new Set(['heard', 'smelled', 'touched']), lastPlace: null });
  });

  it('lists what is held, oldest first', () => {
    sees(ann, yard, yard);
    playTo(2);
    sees(ann, key);
    MemoryBehavior.give(ann, slateFell, {}, world);
    MemoryBehavior.block(ann, { subject: slateFell }, world);
    playTo(3);
    sees(ann, yard, yard);
    expect(RecallBehavior.heldBy(ann, world).map((memory) => memory.subject)).toEqual([about(yard), theKey]);
  });

  it('sets the marks no sense gives, and keeps one actor\'s memories from another\'s', () => {
    const hobb = world.createEntity('Hobb', EntityType.ACTOR);
    MemoryBehavior.mark(ann, about(cellar), 'been-in', world);
    expect(RecallBehavior.hasMark(ann, about(cellar), 'been-in', world)).toBe(true);
    expect(RecallBehavior.hasMark(ann, about(cellar), 'arrived', world)).toBe(false);
    MemoryBehavior.mark(ann, about(cellar), 'arrived', world);
    expect(RecallBehavior.hasMark(ann, about(cellar), 'arrived', world)).toBe(true);
    expect(RecallBehavior.hasMark(hobb, about(cellar), 'been-in', world)).toBe(false);
    expect(hobb.has(MemoryTrait.type)).toBe(false);
  });
});

describe('who takes nothing in (Acceptance 7, D20)', () => {
  it('forms nothing while witnessing is off, and forms again when it is on', () => {
    expect(MemoryBehavior.setWitnessing(ann, false)).toHaveLength(1);
    expect(MemoryBehavior.setWitnessing(ann, false)).toEqual([]);
    sees(ann, key);
    MemoryBehavior.mark(ann, theKey, 'examined', world);
    expect(recall()).toBe('none');
    MemoryBehavior.setWitnessing(ann, true);
    sees(ann, key);
    expect(recall()).toBe('held');
  });

  it.each([
    ['unconscious', { health: 1, maxHealth: 10 }],
    ['asleep', { asleep: true }],
    ['dead', { dead: true }],
  ])('forms nothing for an actor who is %s, and keeps what they had', (_state, health) => {
    sees(ann, key);
    ann.add(new HealthTrait(health));
    sees(ann, yard, yard);
    MemoryBehavior.perceive(ann, slateFell, ['seen'], yard.id, world);
    expect(recall(ann, about(yard))).toBe('none');
    expect(recall(ann, slateFell)).toBe('none');
    expect(recall()).toBe('held');
  });

  it('forms again when an unconscious actor wakes', () => {
    ann.add(new HealthTrait({ health: 1, maxHealth: 10 }));
    ann.getTrait(HealthTrait)!.health = 10;
    sees(ann, key);
    expect(recall()).toBe('held');
  });

  it('is given a memory all the same (Acceptance 17)', () => {
    MemoryBehavior.setWitnessing(ann, false);
    MemoryBehavior.give(ann, theKey, { marks: ['seen'] }, world);
    expect(recall()).toBe('held');
    expect(RecallBehavior.hasMark(ann, theKey, 'seen', world)).toBe(true);
  });
});

describe('fading (Acceptance 4)', () => {
  beforeEach(() => {
    MemoryBehavior.setQuality(ann, 'fading');
    MemoryBehavior.setLength(ann, 'fading', 3);
    playTo(10);
    sees(ann, key);
  });

  it('is held on the third turn after leaving and gone on the fourth, and a better memory brings it back', () => {
    playTo(13);
    expect(recall()).toBe('held');
    playTo(14);
    expect(recall()).toBe('faded');
    expect(RecallBehavior.recalled(ann, theKey, world)).toBeUndefined();
    expect(RecallBehavior.heldBy(ann, world)).toEqual([]);
    MemoryBehavior.setQuality(ann, 'lasting');
    expect(recall()).toBe('held');
  });

  it('takes a memory the author gave, and leaves one written `lasting`', () => {
    MemoryBehavior.give(ann, about(yard), {}, world);
    MemoryBehavior.give(ann, slateFell, { pinned: true }, world);
    playTo(14);
    expect(recall(ann, about(yard))).toBe('faded');
    expect(recall(ann, slateFell)).toBe('held');
  });

  it('does not bring back what was forgotten when the thing is seen again, and a better memory does', () => {
    MemoryBehavior.mark(ann, theKey, 'examined', world);
    playTo(20);
    sees(ann, key, yard);
    expect(recall()).toBe('held');
    expect(RecallBehavior.hasMark(ann, theKey, 'seen', world)).toBe(true);
    expect(RecallBehavior.hasMark(ann, theKey, 'examined', world)).toBe(false);
    MemoryBehavior.setQuality(ann, 'lasting');
    expect(RecallBehavior.hasMark(ann, theKey, 'examined', world)).toBe(true);
  });

  it('keeps what was gained long ago while the thing has never been out of mind', () => {
    MemoryBehavior.mark(ann, theKey, 'examined', world);
    for (const turn of [12, 15, 18]) {
      playTo(turn);
      sees(ann, key);
    }
    playTo(21);
    expect(RecallBehavior.hasMark(ann, theKey, 'examined', world)).toBe(true);
    playTo(22);
    expect(recall()).toBe('faded');
  });

  it('uses the story\'s length when the actor has none, and the actor\'s own first', () => {
    MemoryBehavior.setQuality(ann, 'fleeting');
    MemoryBehavior.setStoryLength('fleeting', 1, world);
    playTo(11);
    expect(recall()).toBe('held');
    playTo(12);
    expect(recall()).toBe('faded');
    MemoryBehavior.setLength(ann, 'fleeting', 2);
    expect(recall()).toBe('held');
  });

  it('refuses a memory with no length anywhere, a length that is no number of turns, and a value for someone with no character model', () => {
    MemoryBehavior.setQuality(ann, 'fleeting');
    expect(() => recall()).toThrow('Ann has a fleeting memory, and neither Ann nor the story says');
    expect(() => MemoryBehavior.setLength(ann, 'fading', 0)).toThrow('whole number');
    expect(() => MemoryBehavior.setStoryLength('fading', 2.5, world)).toThrow('whole number');
    const hobb = world.createEntity('Hobb', EntityType.ACTOR);
    expect(() => MemoryBehavior.setQuality(hobb, 'fading')).toThrow('Hobb has no character model');
    expect(RecallBehavior.qualityOf(hobb)).toBe('lasting');
  });
});

describe('blocking, unblocking and erasing (Acceptance 6)', () => {
  const scope = { span: { from: 'accident', to: 'recovery' } };
  let slate: IFEntity;

  /** The key is seen in the cellar before the accident, and in the yard after it; the slate is first seen between the two. */
  beforeEach(() => {
    slate = world.createEntity('loose slate', EntityType.ITEM);
    playTo(3);
    sees(ann, key);
    playTo(5);
    MemoryBehavior.markMoment('accident', world);
    sees(ann, slate, yard);
    playTo(6);
    sees(ann, key, yard);
    MemoryBehavior.mark(ann, theKey, 'examined', world);
    playTo(7);
    MemoryBehavior.markMoment('recovery', world);
  });

  it('hides what was gained in the stretch, gives the place from before it, and brings both back', () => {
    expect(MemoryBehavior.block(ann, scope, world)).toMatchObject([{ type: 'if.event.memory_blocked', data: { actorId: ann.id, fromTurn: 5, toTurn: 7 } }]);
    expect(recall(ann, about(slate))).toBe('blocked');
    expect(recall()).toBe('held');
    expect(RecallBehavior.lastPlace(ann, theKey, world)).toBe(cellar.id);
    expect(RecallBehavior.hasMark(ann, theKey, 'seen', world)).toBe(true);
    expect(RecallBehavior.hasMark(ann, theKey, 'examined', world)).toBe(false);

    expect(MemoryBehavior.unblock(ann, scope, world)).toHaveLength(1);
    expect(recall(ann, about(slate))).toBe('held');
    expect(RecallBehavior.lastPlace(ann, theKey, world)).toBe(yard.id);
    expect(RecallBehavior.hasMark(ann, theKey, 'examined', world)).toBe(true);
  });

  it('covers what is seen on the last turn of the stretch, and nothing seen after it', () => {
    MemoryBehavior.block(ann, scope, world);
    sees(ann, slate, yard);
    expect(recall(ann, about(slate))).toBe('blocked');
    playTo(8);
    sees(ann, slate, yard);
    expect(recall(ann, about(slate))).toBe('held');
    expect(RecallBehavior.hasMark(ann, about(slate), 'seen', world)).toBe(true);
    expect(RecallBehavior.lastPlace(ann, about(slate), world)).toBe(yard.id);
  });

  it('erases for good: a save does not bring it back, and an older memory keeps its text and feeling', () => {
    MemoryBehavior.give(ann, theKey, { detail: 'key-memory', feeling: 'anxious' }, world);
    playTo(9);
    expect(MemoryBehavior.erase(ann, scope, world)).toHaveLength(1);
    const copy = reloaded();
    const again = copy.getEntity(ann.id)!;
    expect(RecallBehavior.recall(again, about(slate), copy)).toBe('none');
    expect(RecallBehavior.recalled(again, theKey, copy)).toEqual({
      subject: theKey, marks: new Set(['seen']), lastPlace: cellar.id, detail: 'key-memory', feeling: 'anxious',
    });
  });

  it('does not bring back a memory that had faded before the stretch', () => {
    MemoryBehavior.setQuality(ann, 'fading');
    MemoryBehavior.setLength(ann, 'fading', 3);
    playTo(20);
    expect(recall()).toBe('faded');
    sees(ann, key);
    expect(recall()).toBe('held');
    MemoryBehavior.block(ann, { span: { fromTurn: 20, toTurn: 20 } }, world);
    expect(recall()).toBe('faded');
  });

  it('keeps what was perceived again outside the stretch, whether it is blocked or erased', () => {
    for (const change of ['block', 'erase'] as const) {
      const thing = world.createEntity(change, EntityType.ITEM);
      for (const turn of [20, 21, 22, 23, 24]) {
        playTo(turn);
        sees(ann, thing, yard);
      }
      MemoryBehavior[change](ann, { span: { fromTurn: 20, toTurn: 22 } }, world);
      expect(RecallBehavior.recalled(ann, about(thing), world), change).toMatchObject({ marks: new Set(['seen']), lastPlace: yard.id });
      MemoryBehavior[change](ann, { span: { fromTurn: 23, toTurn: 24 } }, world);
      expect(recall(ann, about(thing)), change).toBe(change === 'block' ? 'blocked' : 'none');
    }
  });

  it('gives the latest place once a stretch is unblocked', () => {
    MemoryBehavior.block(ann, scope, world);
    playTo(8);
    sees(ann, key);
    MemoryBehavior.unblock(ann, scope, world);
    expect(RecallBehavior.lastPlace(ann, theKey, world)).toBe(cellar.id);
  });

  it.each([['block', 'blocked'], ['erase', 'none']] as const)('has %s cover what is first perceived at the end of its last turn', (change, state) => {
    const whistle = world.createEntity('whistle', EntityType.ITEM);
    MemoryBehavior[change](ann, scope, world);
    sees(ann, whistle, yard);
    sees(ann, key, yard);
    expect(recall(ann, about(whistle))).toBe(state);
    expect(RecallBehavior.lastPlace(ann, theKey, world)).toBe(cellar.id);
    playTo(8);
    sees(ann, whistle, yard);
    expect(recall(ann, about(whistle))).toBe('held');
  });

  it('uncovers the end of the turn when the stretch is unblocked in it', () => {
    const whistle = world.createEntity('whistle', EntityType.ITEM);
    MemoryBehavior.block(ann, scope, world);
    MemoryBehavior.unblock(ann, scope, world);
    sees(ann, whistle, yard);
    expect(recall(ann, about(whistle))).toBe('held');
  });

  it('keeps a memory given in the turn after a stretch that ends there, and not one under a whole block', () => {
    for (const change of ['block', 'erase'] as const) {
      const thing = world.createEntity(change, EntityType.ITEM);
      MemoryBehavior[change](ann, scope, world);
      MemoryBehavior.give(ann, about(thing), {}, world);
      sees(ann, thing, yard);
      expect(recall(ann, about(thing)), change).toBe('held');
    }
    MemoryBehavior.block(ann, { subject: theKey }, world);
    MemoryBehavior.give(ann, theKey, { detail: 'key-memory' }, world);
    expect(recall()).toBe('blocked');
  });

  it('erases one subject, and everything', () => {
    MemoryBehavior.erase(ann, { subject: theKey }, world);
    expect(recall()).toBe('none');
    expect(recall(ann, about(slate))).toBe('held');
    MemoryBehavior.erase(ann, 'everything', world);
    expect(RecallBehavior.heldBy(ann, world)).toEqual([]);
    sees(ann, key);
    expect(recall()).toBe('held');
  });

  it('moves a moment that is marked again', () => {
    MemoryBehavior.markMoment('accident', world);
    expect(RecallBehavior.momentTurn('accident', world)).toBe(7);
    MemoryBehavior.block(ann, scope, world);
    expect(recall(ann, about(slate))).toBe('held');
  });

  it('holds a block on the whole memory after the thing is seen again, until it is lifted', () => {
    MemoryBehavior.block(ann, { subject: theKey }, world);
    playTo(8);
    sees(ann, key);
    expect(recall()).toBe('blocked');
    MemoryBehavior.unblock(ann, { subject: theKey }, world);
    expect(recall()).toBe('held');
  });

  it('answers blocked for a memory that is blocked and faded, and faded once the block is lifted', () => {
    MemoryBehavior.setQuality(ann, 'fading');
    MemoryBehavior.setLength(ann, 'fading', 1);
    MemoryBehavior.block(ann, 'everything', world);
    playTo(20);
    expect(recall()).toBe('blocked');
    MemoryBehavior.unblock(ann, 'everything', world);
    expect(recall()).toBe('faded');
  });

  it('reads `since` and `before`, and unblocks part of a stretch', () => {
    MemoryBehavior.block(ann, { span: { before: 'accident' } }, world);
    expect(RecallBehavior.lastPlace(ann, theKey, world)).toBe(yard.id);
    expect(recall(ann, about(slate))).toBe('held');
    MemoryBehavior.unblock(ann, 'everything', world);

    MemoryBehavior.block(ann, { span: { since: 'accident' } }, world);
    expect(recall(ann, about(slate))).toBe('blocked');
    MemoryBehavior.unblock(ann, { span: { fromTurn: 5, toTurn: 5 } }, world);
    expect(recall(ann, about(slate))).toBe('held');
    expect(RecallBehavior.lastPlace(ann, theKey, world)).toBe(cellar.id);
  });

  it('unblocks the middle of a stretch, and a stretch of a block on everything', () => {
    for (const block of [{ span: { fromTurn: 1, toTurn: 7 } }, 'everything'] as const) {
      MemoryBehavior.block(ann, block, world);
      expect(MemoryBehavior.unblock(ann, { span: { fromTurn: 5, toTurn: 5 } }, world)).toHaveLength(1);
      expect(recall(ann, about(slate))).toBe('held');
      expect(recall()).toBe('blocked');
      MemoryBehavior.unblock(ann, { span: { fromTurn: 6, toTurn: 6 } }, world);
      expect(RecallBehavior.lastPlace(ann, theKey, world)).toBe(yard.id);
      expect(RecallBehavior.hasMark(ann, theKey, 'examined', world)).toBe(true);
      MemoryBehavior.unblock(ann, 'everything', world);
    }
  });
});

describe('what changes nothing (Acceptance 16)', () => {
  it('covers nothing from a moment not marked yet, and runs to now when the second is not', () => {
    sees(ann, key);
    expect(MemoryBehavior.block(ann, { span: { from: 'accident', to: 'recovery' } }, world)).toEqual([]);
    expect(MemoryBehavior.erase(ann, { span: { before: 'accident' } }, world)).toEqual([]);
    expect(recall()).toBe('held');
    MemoryBehavior.markMoment('accident', world);
    expect(MemoryBehavior.block(ann, { span: { from: 'accident', to: 'recovery' } }, world)).toHaveLength(1);
    expect(recall()).toBe('blocked');
  });

  it('raises no event for a memory there is none of, or a change that is made already', () => {
    for (const change of ['block', 'unblock', 'erase'] as const) expect(MemoryBehavior[change](ann, { subject: theKey }, world)).toEqual([]);
    expect(MemoryBehavior.setFeeling(ann, theKey, 'anxious')).toEqual([]);
    expect(ann.has(MemoryTrait.type)).toBe(false);
    sees(ann, key);
    expect(MemoryBehavior.unblock(ann, 'everything', world)).toEqual([]);
    MemoryBehavior.block(ann, { subject: theKey }, world);
    expect(MemoryBehavior.block(ann, { subject: theKey }, world)).toEqual([]);
    expect(MemoryBehavior.setQuality(ann, 'lasting')).toEqual([]);
  });

  it('raises none for a stretch that other blocks already cover', () => {
    for (const turn of [1, 2, 3, 4]) {
      playTo(turn);
      sees(ann, key);
    }
    playTo(5);
    for (const [fromTurn, toTurn] of [[1, 2], [3, 4]]) expect(MemoryBehavior.block(ann, { span: { fromTurn, toTurn } }, world)).toHaveLength(1);
    expect(MemoryBehavior.block(ann, { span: { fromTurn: 1, toTurn: 4 } }, world)).toEqual([]);
    expect(MemoryBehavior.block(ann, { span: { fromTurn: 5, toTurn: 5 } }, world)).toHaveLength(1);
    expect(MemoryBehavior.block(ann, { span: { fromTurn: 5, toTurn: 5 } }, world)).toEqual([]);
  });

  it('gives no event a message', () => {
    const events = [
      ...MemoryBehavior.give(ann, theKey, { feeling: 'anxious' }, world), ...MemoryBehavior.setFeeling(ann, theKey, 'content'),
      ...MemoryBehavior.markMoment('accident', world), ...MemoryBehavior.setLength(ann, 'fading', 3), ...MemoryBehavior.erase(ann, 'everything', world),
    ];
    expect(events.map((event) => event.type)).toEqual([
      'if.event.memory_given', 'if.event.memory_changed', 'if.event.moment_marked', 'if.event.memory_changed', 'if.event.memory_erased',
    ]);
    for (const event of events) expect(event.data).not.toHaveProperty('messageId');
  });
});

describe('feelings (Acceptance 13)', () => {
  it('belong to one actor\'s memory', () => {
    const hobb = world.createEntity('Hobb', EntityType.ACTOR);
    MemoryBehavior.give(ann, theKey, { feeling: 'anxious' }, world);
    MemoryBehavior.give(hobb, theKey, { feeling: 'anxious' }, world);
    MemoryBehavior.setFeeling(ann, theKey, 'content');
    expect(RecallBehavior.recalled(ann, theKey, world)!.feeling).toBe('content');
    expect(RecallBehavior.recalled(hobb, theKey, world)!.feeling).toBe('anxious');
  });
});

describe('leaving play and leaving the world (Acceptance 18)', () => {
  it('remembers a thing moved offstage, and nobody remembers one that is deleted', () => {
    const hobb = world.createEntity('Hobb', EntityType.ACTOR);
    for (const actor of [ann, hobb]) sees(actor, key);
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
    expect(RecallBehavior.lastPlace(ann, theKey, world)).toBeNull();
  });
});

describe('saving (Acceptance 9)', () => {
  it('carries memories, blocks, lengths, moments and the turn', () => {
    MemoryBehavior.setQuality(ann, 'fading');
    MemoryBehavior.setStoryLength('fading', 4, world);
    MemoryBehavior.markMoment('accident', world);
    sees(ann, key);
    MemoryBehavior.block(ann, { subject: theKey }, world);
    MemoryBehavior.give(ann, slateFell, {}, world);
    const hobb = world.createEntity('Hobb', EntityType.ACTOR);
    MemoryBehavior.give(hobb, slateFell, { pinned: true }, world);
    MemoryBehavior.setWitnessing(hobb, false);
    MemoryBehavior.setLength(hobb, 'fleeting', 2);
    playTo(5);
    const copy = reloaded();
    const hobbAgain = copy.getEntity(hobb.id)!;
    expect(hobbAgain.getTrait(MemoryTrait)).toMatchObject({ witnessing: false, fleetingLength: 2 });
    expect(hobbAgain.getTrait(MemoryTrait)!.memories['event:slate-fell'].pinned).toBe(true);
    const again = copy.getEntity(ann.id)!;
    expect(RecallBehavior.currentTurn(copy)).toBe(5);
    expect(RecallBehavior.momentTurn('accident', copy)).toBe(1);
    expect(RecallBehavior.recall(again, theKey, copy)).toBe('blocked');
    expect(RecallBehavior.recall(again, slateFell, copy)).toBe('held');
    MemoryBehavior.finishTurn(5, copy);
    expect(RecallBehavior.recall(again, slateFell, copy)).toBe('faded');
  });
});
