/**
 * MemoryBehavior: every change to what an actor remembers (ADR-418
 * Amendment 1, A3 to A5).
 *
 * Forming a memory raises no event: it happens for every actor on every turn.
 * A change an author states returns one event with no message, so it prints
 * nothing, and returns none when it changes nothing.
 *
 * Public interface: MemoryBehavior, MemoryEvents.
 * Owner context: `@sharpee/world-model`, memory. `RecallBehavior` answers the
 * questions.
 */

import { createEvent, type EntityId, type ISemanticEvent } from '@sharpee/core';
import { Behavior } from '../../behaviors/behavior.js';
import type { IFEntity } from '../../entities/if-entity.js';
import type { WorldModel } from '../../world/WorldModel.js';
import { MEMORY_TURN_KEY, RecallBehavior } from '../../world/RecallBehavior.js';
import { HealthBehavior } from '../health/healthBehavior.js';
import { HealthTrait } from '../health/healthTrait.js';
import { TraitType } from '../trait-types.js';
import { MemoryTrait, type Memory, type MemoryMark, type Remembering } from './memoryTrait.js';

/** The events an author's statements raise. None carries a message. */
export const MemoryEvents = {
  GIVEN: 'if.event.memory_given',
  FORGOTTEN: 'if.event.memory_forgotten',
  CHANGED: 'if.event.memory_changed',
} as const;

function wholeTurns(turns: number): number {
  if (!Number.isInteger(turns) || turns < 1) throw new Error(`a memory lasts a whole number of turns, 1 or more, and not ${turns}`);
  return turns;
}

function addMark(memory: Memory, mark: MemoryMark): void {
  if (!memory.marks.includes(mark)) memory.marks.push(mark);
}

/** Two records of one thing as one: every mark of both, and the later place. */
function merged(a: Memory, b: Memory): Memory {
  const [older, newer] = a.turn <= b.turn ? [a, b] : [b, a];
  return { marks: [...new Set([...older.marks, ...newer.marks])], place: newer.place ?? older.place, turn: newer.turn };
}

export class MemoryBehavior extends Behavior {
  static requiredTraits = [TraitType.MEMORY];

  // ── Forming ────────────────────────────────────────────────────────────

  /**
   * Whether an actor takes anything in: alive, awake (D20), and not stopped (A3).
   *
   * @param actor who is asked about
   * @returns false when no memory forms for them
   */
  static takesIn(actor: IFEntity): boolean {
    const health = actor.getTrait(HealthTrait);
    return (!health || HealthBehavior.canAct(health)) && actor.getTrait(MemoryTrait)?.remembering !== 'stopped';
  }

  /**
   * Form or refresh an actor's memory of something they perceive now.
   * Nothing changes when the actor takes nothing in.
   *
   * @param actor who perceives it
   * @param subject the thing, person or room
   * @param seen whether they see it; false when it comes by another sense only
   * @param place where it is, or null when it is in no place
   * @param world the world
   */
  static perceive(actor: IFEntity, subject: EntityId, seen: boolean, place: EntityId | null, world: WorldModel): void {
    if (!this.takesIn(actor)) return;
    const memory = this.refreshed(actor, subject, world);
    memory.place = place;
    if (seen) addMark(memory, 'seen');
  }

  /**
   * Record that an actor examined something or has been in a room. Nothing
   * changes when the actor takes nothing in.
   *
   * @param actor whose memory it is
   * @param subject what they examined or were in
   * @param mark which of the two
   * @param world the world
   */
  static mark(actor: IFEntity, subject: EntityId, mark: Extract<MemoryMark, 'examined' | 'been-in'>, world: WorldModel): void {
    if (this.takesIn(actor)) addMark(this.refreshed(actor, subject, world), mark);
  }

  /**
   * Say that a turn's memory step has run. The next turn is "now" from here on.
   *
   * @param turn the turn that ran
   * @param world the world
   */
  static finishTurn(turn: number, world: WorldModel): void {
    world.setStateValue(MEMORY_TURN_KEY, turn);
  }

  // ── What an author states ──────────────────────────────────────────────

  /**
   * Give an actor a memory, with whatever they had of it before. It never
   * fades from then on. It works while they have stopped remembering.
   *
   * @param actor who is to remember
   * @param subject the thing, person or room
   * @param world the world
   * @returns the `memory_given` event; none when they had been given it already
   */
  static remember(actor: IFEntity, subject: EntityId, world: WorldModel): ISemanticEvent[] {
    const trait = this.traitOf(actor);
    const broughtBack = this.bringBack(trait, subject);
    const memory = (trait.memories[subject] ??= { marks: [], place: null, turn: RecallBehavior.currentTurn(world) });
    if (!broughtBack && memory.marks.includes('given')) return [];
    addMark(memory, 'given');
    return this.stated(MemoryEvents.GIVEN, actor, { subject });
  }

  /**
   * Give an actor back everything they have forgotten, and everything that
   * had faded, as {@link remember} gives one thing.
   *
   * @param actor who is to remember
   * @param world the world
   * @returns the `memory_given` event; none when they remember it all already
   */
  static rememberEverything(actor: IFEntity, world: WorldModel): ISemanticEvent[] {
    const trait = actor.getTrait(MemoryTrait);
    const faded = Object.keys(trait?.memories ?? {}).filter((subject) => RecallBehavior.recall(actor, subject, world) === 'faded');
    const subjects = new Set([...Object.keys(trait?.forgotten ?? {}), ...faded]);
    if (subjects.size === 0) return [];
    for (const subject of subjects) this.remember(actor, subject, world);
    return this.stated(MemoryEvents.GIVEN, actor, {});
  }

  /**
   * Set an actor's memory of something aside. Perceiving it again makes a new
   * one, and {@link remember} brings this one back.
   *
   * @param actor who is to forget
   * @param subject the thing, person or room
   * @returns the `memory_forgotten` event; none when they had no memory of it
   */
  static forget(actor: IFEntity, subject: EntityId): ISemanticEvent[] {
    const trait = actor.getTrait(MemoryTrait);
    if (!trait?.memories[subject]) return [];
    this.setAside(trait, subject);
    return this.stated(MemoryEvents.FORGOTTEN, actor, { subject });
  }

  /**
   * Set every memory an actor has aside.
   *
   * @param actor who is to forget
   * @returns the `memory_forgotten` event; none when they had no memories
   */
  static forgetEverything(actor: IFEntity): ISemanticEvent[] {
    const trait = actor.getTrait(MemoryTrait);
    const subjects = Object.keys(trait?.memories ?? {});
    if (!trait || subjects.length === 0) return [];
    for (const subject of subjects) this.setAside(trait, subject);
    return this.stated(MemoryEvents.FORGOTTEN, actor, {});
  }

  /**
   * Let nothing new into an actor's memory. They keep what they have, for as
   * long as it usually lasts.
   *
   * @param actor the actor
   * @returns the `memory_changed` event; none when they had stopped already
   */
  static stopRemembering(actor: IFEntity): ISemanticEvent[] {
    return this.setRemembering(actor, 'stopped');
  }

  /**
   * Have each of an actor's memories last this many turns, until they start
   * remembering as usual. One who had stopped takes things in again.
   *
   * @param actor the actor
   * @param turns a whole number, 1 or more
   * @returns the `memory_changed` event; none when it was so already
   * @throws when `turns` is not a whole number of 1 or more
   */
  static rememberFor(actor: IFEntity, turns: number): ISemanticEvent[] {
    return this.setRemembering(actor, wholeTurns(turns));
  }

  /**
   * Have an actor remember as usual.
   *
   * @param actor the actor
   * @returns the `memory_changed` event; none when they do already
   */
  static startRemembering(actor: IFEntity): ISemanticEvent[] {
    return this.setRemembering(actor, undefined);
  }

  /**
   * Say how many turns an actor's memories usually last. This is how the
   * actor is and not a change to them, so it raises no event.
   *
   * @param actor the actor
   * @param turns a whole number, 1 or more
   * @throws when `turns` is not a whole number of 1 or more
   */
  static setUsualLength(actor: IFEntity, turns: number): void {
    this.traitOf(actor).usualLength = wholeTurns(turns);
  }

  // ── Leaving the world ──────────────────────────────────────────────────

  /**
   * Drop everyone's memory of an entity that is being deleted (D20). One that
   * is only moved offstage is still remembered.
   *
   * @param id the entity's id
   * @param world the world
   */
  static forgetEntity(id: EntityId, world: WorldModel): void {
    for (const actor of world.findByTrait(TraitType.MEMORY)) {
      const trait = actor.getTrait(MemoryTrait)!;
      delete trait.memories[id];
      delete trait.forgotten[id];
    }
  }

  // ── Inside ─────────────────────────────────────────────────────────────

  private static traitOf(actor: IFEntity): MemoryTrait {
    if (!actor.has(TraitType.MEMORY)) actor.add(new MemoryTrait());
    return this.require<MemoryTrait>(actor, TraitType.MEMORY);
  }

  /** The actor's memory of a subject as of this turn: a new one when there is none, or when the old one had faded. */
  private static refreshed(actor: IFEntity, subject: EntityId, world: WorldModel): Memory {
    const { memories } = this.traitOf(actor);
    const turn = RecallBehavior.currentTurn(world);
    if (RecallBehavior.recall(actor, subject, world) !== 'held') {
      // Deleted first, so that the new one is the latest in the order.
      delete memories[subject];
      memories[subject] = { marks: [], place: null, turn };
    }
    memories[subject].turn = turn;
    return memories[subject];
  }

  /** @returns false when the subject was not forgotten */
  private static bringBack(trait: MemoryTrait, subject: EntityId): boolean {
    const old = trait.forgotten[subject];
    if (!old) return false;
    const now = trait.memories[subject];
    trait.memories[subject] = now ? merged(old, now) : old;
    delete trait.forgotten[subject];
    return true;
  }

  private static setAside(trait: MemoryTrait, subject: EntityId): void {
    const old = trait.forgotten[subject];
    trait.forgotten[subject] = old ? merged(old, trait.memories[subject]) : trait.memories[subject];
    delete trait.memories[subject];
  }

  private static setRemembering(actor: IFEntity, to: Remembering | undefined): ISemanticEvent[] {
    if (actor.getTrait(MemoryTrait)?.remembering === to) return [];
    const trait = this.traitOf(actor);
    if (to === undefined) delete trait.remembering;
    else trait.remembering = to;
    return this.stated(MemoryEvents.CHANGED, actor, { remembering: to ?? 'as usual' });
  }

  private static stated(type: string, actor: IFEntity, data: { subject?: EntityId; remembering?: Remembering | 'as usual' }): ISemanticEvent[] {
    return [createEvent(type, { actorId: actor.id, ...data }, { actor: actor.id })];
  }
}
