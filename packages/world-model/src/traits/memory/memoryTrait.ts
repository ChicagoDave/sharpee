/**
 * MemoryTrait: what one actor remembers (ADR-418 D1, D17).
 *
 * A memory is one actor's record of one thing, person, room or story event.
 * It is not the character model's knowledge, which holds topics. The trait is
 * data only: `MemoryBehavior` makes every change to it, and `RecallBehavior`
 * answers every question about it. `memory-readers.test.ts` fails when any
 * other file reads it.
 *
 * The record keeps the turns in which each thing about a subject was perceived,
 * as stretches. So when some turns are blocked or erased, what is left is what
 * the actor had in the others.
 *
 * Public interface: MemoryTrait, IMemoryData, Memory, MemorySubject, MemoryMark,
 * MemoryPlace, SealedTurn, Stretch, memoryKey.
 * Owner context: `@sharpee/world-model`, memory.
 */

import type { EntityId } from '@sharpee/core';
import type { ITrait } from '../trait.js';
import type { Stretch } from './stretches.js';

export type { Stretch };

/** What a memory is of: a thing, person or room, or a story event by its `emit` name. */
export type MemorySubject =
  | { kind: 'entity'; id: EntityId }
  | { kind: 'story-event'; name: string };

/** How a memory came about. The first four are senses; the rest are not. */
export type MemoryMark =
  | 'seen'
  | 'heard'
  | 'smelled'
  | 'touched'
  /** Set by the examining action (D8). */
  | 'examined'
  /** A room the actor has stood in (D16). */
  | 'been-in'
  /** A room the actor has arrived in by moving (D16). */
  | 'arrived'
  /** Stated by the author, by a line or a statement. */
  | 'given';

/** Where the subject was, and the first and last of the turns in which it was perceived there. */
export type MemoryPlace = readonly [place: EntityId | null, fromTurn: number, toTurn: number];

/** One actor's record of one subject. */
export interface Memory {
  subject: MemorySubject;
  /** For each mark, the turns in which it was gained. */
  marks: Partial<Record<MemoryMark, Stretch[]>>;
  /** Oldest first. */
  places: MemoryPlace[];
  /** A mood word the author attached (D13). */
  feeling?: string;
  /** The phrase key of the author's text for REMEMBER (D8). */
  detail?: string;
  /** Set for a memory written `lasting`, which never fades (D15). */
  pinned?: true;
  /** The turns a statement blocked (D4, D9). A block on the whole memory has no end. Absent when none are. */
  blocked?: Stretch[];
}

/** A turn that a block or an erase already covers, so that it covers what is perceived at the end of the turn too. */
export interface SealedTurn {
  turn: number;
  by: 'block' | 'erase';
}

/** Constructor and save data for {@link MemoryTrait}. */
export interface IMemoryData {
  memories?: Record<string, Memory>;
  witnessing?: boolean;
  fadingLength?: number;
  fleetingLength?: number;
  sealed?: SealedTurn;
}

/**
 * One actor's memories, and whether it is taking anything in (D10). An actor
 * gets the trait when it first forms or is given a memory.
 */
export class MemoryTrait implements ITrait, IMemoryData {
  static readonly type = 'if.trait.memory' as const;
  readonly type = 'if.trait.memory' as const;

  /** By {@link memoryKey}. */
  memories: Record<string, Memory>;
  witnessing: boolean;
  /** The actor's own lengths in turns (D6). Absent, the story's apply. */
  fadingLength?: number;
  fleetingLength?: number;
  sealed?: SealedTurn;

  constructor(data: IMemoryData = {}) {
    this.memories = data.memories ?? {};
    this.witnessing = data.witnessing ?? true;
    if (data.fadingLength !== undefined) this.fadingLength = data.fadingLength;
    if (data.fleetingLength !== undefined) this.fleetingLength = data.fleetingLength;
    if (data.sealed !== undefined) this.sealed = data.sealed;
  }
}

/**
 * The key a subject's memory is kept under.
 *
 * @param subject the thing, person, room or story event
 * @returns a key no other subject has
 */
export function memoryKey(subject: MemorySubject): string {
  return subject.kind === 'entity' ? `entity:${subject.id}` : `event:${subject.name}`;
}
