/**
 * RecallBehavior: does this actor remember this now? (ADR-418 D18, and A4 of
 * its Amendment 1)
 *
 * The one home for that question, a system under ADR-379. The scope resolver,
 * the remembering action and Chord's conditions all ask it, and nothing else
 * compares a memory's turn to a length. It changes nothing; `MemoryBehavior`
 * makes the changes.
 *
 * "Now" is the turn being played: one more than the last turn whose memory
 * step has run. A memory is held while no more turns than its length have
 * passed since the subject was last perceived. One the author gave is held
 * whatever its age.
 *
 * Public interface: RecallBehavior, RecallState, RecalledMemory, and
 * MEMORY_TURN_KEY, the world-state key memory owns.
 * Owner context: `@sharpee/world-model`, memory.
 */

import type { EntityId } from '@sharpee/core';
import type { IFEntity } from '../entities/if-entity.js';
import { MemoryTrait, type Memory, type MemoryMark } from '../traits/memory/memoryTrait.js';
import type { WorldModel } from './WorldModel.js';

/** World state: the last turn whose memory step has run. */
export const MEMORY_TURN_KEY = 'memory.turn';

/** Whether an actor remembers a subject: `faded` by its age, `forgotten` by a statement, or `none` when there is no memory. */
export type RecallState = 'held' | 'faded' | 'forgotten' | 'none';

/** A memory an actor holds. */
export interface RecalledMemory {
  /** The thing, person or room. */
  readonly subject: EntityId;
  readonly marks: ReadonlySet<MemoryMark>;
  /** Where the subject was last perceived; null when that is not known, or the place is gone. */
  readonly lastPlace: EntityId | null;
}

export class RecallBehavior {
  /**
   * The turn being played.
   *
   * @param world the world
   * @returns one more than the last finished turn, or 1 before any has finished
   */
  static currentTurn(world: WorldModel): number {
    return ((world.getStateValue(MEMORY_TURN_KEY) as number | undefined) ?? 0) + 1;
  }

  /**
   * Whether an actor remembers a subject now.
   *
   * @param actor who is asked about
   * @param subject the thing, person or room
   * @param world the world
   * @returns `held`, `faded`, `forgotten` or `none`
   */
  static recall(actor: IFEntity, subject: EntityId, world: WorldModel): RecallState {
    const trait = actor.getTrait(MemoryTrait);
    const memory = trait?.memories[subject];
    if (trait && memory) return this.isHeld(memory, trait, world) ? 'held' : 'faded';
    return trait?.forgotten[subject] ? 'forgotten' : 'none';
  }

  /**
   * An actor's memory of a subject.
   *
   * @param actor who is asked about
   * @param subject the thing, person or room
   * @param world the world
   * @returns the memory, or undefined when it is not held
   */
  static recalled(actor: IFEntity, subject: EntityId, world: WorldModel): RecalledMemory | undefined {
    const memory = actor.getTrait(MemoryTrait)?.memories[subject];
    if (!memory || this.recall(actor, subject, world) !== 'held') return undefined;
    const lastPlace = memory.place !== null && world.hasEntity(memory.place) ? memory.place : null;
    return { subject, marks: new Set(memory.marks), lastPlace };
  }

  /**
   * Whether a memory an actor holds has a mark: they have seen it, examined
   * it, been in it.
   *
   * @param actor who is asked about
   * @param subject the thing, person or room
   * @param mark the mark
   * @param world the world
   * @returns false when the memory is not held
   */
  static hasMark(actor: IFEntity, subject: EntityId, mark: MemoryMark, world: WorldModel): boolean {
    return this.recalled(actor, subject, world)?.marks.has(mark) ?? false;
  }

  /**
   * Where an actor last perceived a subject.
   *
   * @param actor who is asked about
   * @param subject the thing, person or room
   * @param world the world
   * @returns the place, or null when the memory is not held or gives none
   */
  static lastPlace(actor: IFEntity, subject: EntityId, world: WorldModel): EntityId | null {
    return this.recalled(actor, subject, world)?.lastPlace ?? null;
  }

  /**
   * Everything an actor remembers now.
   *
   * @param actor who is asked about
   * @param world the world
   * @returns each held memory, in the order they were formed or brought back
   */
  static heldBy(actor: IFEntity, world: WorldModel): readonly RecalledMemory[] {
    return Object.keys(actor.getTrait(MemoryTrait)?.memories ?? {}).flatMap((subject) => this.recalled(actor, subject, world) ?? []);
  }

  private static isHeld(memory: Memory, trait: MemoryTrait, world: WorldModel): boolean {
    const length = typeof trait.remembering === 'number' ? trait.remembering : trait.usualLength;
    return length === undefined || memory.marks.includes('given') || this.currentTurn(world) - memory.turn <= length;
  }
}
