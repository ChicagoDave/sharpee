/**
 * MemoryTrait: what one actor remembers (ADR-418 Amendment 1, A3 and A5).
 *
 * A memory is one actor's record of one thing, person or room. It is not the
 * character model's knowledge, which holds topics. The trait is data only:
 * `MemoryBehavior` makes every change to it, and `RecallBehavior` answers
 * every question about it. `memory-readers.test.ts` fails when any other
 * file reads it.
 *
 * Public interface: MemoryTrait, IMemoryData, Memory, MemoryMark, Remembering.
 * Owner context: `@sharpee/world-model`, memory.
 */

import type { EntityId } from '@sharpee/core';
import type { ITrait } from '../trait.js';

/** What a memory records of how it came about. */
export type MemoryMark =
  | 'seen'
  /** Set by the examining action. */
  | 'examined'
  /** A room the actor has been in. */
  | 'been-in'
  /** Given by the author, by a line or a statement. It never fades. */
  | 'given';

/** One actor's record of one thing, person or room. */
export interface Memory {
  marks: MemoryMark[];
  /** Where it was last perceived; null when it was in no place, or that is not known. */
  place: EntityId | null;
  /** The turn it was last perceived or marked in, or given in when it never was. */
  turn: number;
}

/** How a statement has set an actor's memory: nothing new goes in, or each memory lasts this many turns. */
export type Remembering = 'stopped' | number;

/** Constructor and save data for {@link MemoryTrait}. */
export interface IMemoryData {
  memories?: Record<EntityId, Memory>;
  forgotten?: Record<EntityId, Memory>;
  usualLength?: number;
  remembering?: Remembering;
}

/**
 * One actor's memories. An actor gets the trait when it first forms or is
 * given a memory, or when its memory is set.
 */
export class MemoryTrait implements ITrait, IMemoryData {
  static readonly type = 'if.trait.memory' as const;
  readonly type = 'if.trait.memory' as const;

  /** By the entity remembered, in the order they were formed or brought back. */
  memories: Record<EntityId, Memory>;
  /** The memories a statement set aside. Remembering brings them back. */
  forgotten: Record<EntityId, Memory>;
  /** How many turns the actor's memories usually last. Absent, they last for good. */
  usualLength?: number;
  /** Absent, the actor remembers as usual. */
  remembering?: Remembering;

  constructor(data: IMemoryData = {}) {
    this.memories = data.memories ?? {};
    this.forgotten = data.forgotten ?? {};
    if (data.usualLength !== undefined) this.usualLength = data.usualLength;
    if (data.remembering !== undefined) this.remembering = data.remembering;
  }
}
