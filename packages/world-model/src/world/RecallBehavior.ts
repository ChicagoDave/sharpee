/**
 * RecallBehavior: does this actor remember this now? (ADR-418 D18)
 *
 * The one home for that question, a system under ADR-379. The scope resolver,
 * the remembering action and Chord's conditions all ask it, and nothing else
 * compares a memory's turns to a length or reads its blocks. It changes
 * nothing; `MemoryBehavior` makes the changes.
 *
 * "Now" is the turn being played: one more than the last turn whose memory
 * step has run.
 *
 * Only the turns that are not blocked count. A memory with none left is
 * blocked. For an actor whose memory fades, turns are followed back from now
 * for as long as no gap between them is longer than the memory lasts. What is
 * older than such a gap is forgotten: perceiving the thing again does not
 * bring it back, and a better memory does.
 *
 * Public interface: RecallBehavior, RecallState, RecalledMemory, MemoryQuality,
 * and the world-state keys memory owns (MEMORY_TURN_KEY, MEMORY_MOMENTS_KEY,
 * memoryLengthKey).
 * Owner context: `@sharpee/world-model`, memory.
 */

import type { EntityId } from '@sharpee/core';
import type { IFEntity } from '../entities/if-entity.js';
import { CharacterModelTrait } from '../traits/character-model/characterModelTrait.js';
import type { MemoryQuality } from '../traits/character-model/character-vocabulary.js';
import { MemoryTrait, memoryKey, type Memory, type MemoryMark, type MemorySubject, type Stretch } from '../traits/memory/memoryTrait.js';
import { covers, joined, without } from '../traits/memory/stretches.js';
import type { WorldModel } from './WorldModel.js';

/** World state: the last turn whose memory step has run. */
export const MEMORY_TURN_KEY = 'memory.turn';

/** World state: each named moment with the turn it was marked in (D9). */
export const MEMORY_MOMENTS_KEY = 'memory.moments';

/** A memory value that has a length. `lasting` has none. */
export type LimitedMemoryQuality = Exclude<MemoryQuality, 'lasting'>;

/**
 * World state: the story's own length for a memory value (D6).
 *
 * @param quality `fading` or `fleeting`
 * @returns the key
 */
export function memoryLengthKey(quality: LimitedMemoryQuality): string {
  return `memory.length.${quality}`;
}

/**
 * Whether an actor remembers a subject. A memory both blocked and faded is
 * `blocked`, so that unblocking it is what shows it has faded too.
 */
export type RecallState = 'held' | 'faded' | 'blocked' | 'none';

/** What an actor can recall of a memory it holds: the parts that are neither blocked nor forgotten. */
export interface RecalledMemory {
  readonly subject: MemorySubject;
  readonly marks: ReadonlySet<MemoryMark>;
  /** Where the subject was last perceived; null when that is not known, or the place is gone. */
  readonly lastPlace: EntityId | null;
  readonly feeling?: string;
  /** The phrase key of the author's text. */
  readonly detail?: string;
}

/** Every turn in which something of the subject was perceived, or the author gave it. */
function turnsOf(memory: Memory): Stretch[] {
  return joined([...Object.values(memory.marks).flat(), ...memory.places]);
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
   * The turn a moment was marked in.
   *
   * @param name the moment's name
   * @param world the world
   * @returns the turn, or undefined when it has not been marked
   */
  static momentTurn(name: string, world: WorldModel): number | undefined {
    return (world.getStateValue(MEMORY_MOMENTS_KEY) as Record<string, number> | undefined)?.[name];
  }

  /**
   * Whether an actor remembers a subject now.
   *
   * @param actor who is asked about
   * @param subject what they may remember
   * @param world the world
   * @returns `held`, `faded`, `blocked` or `none`
   * @throws when the actor's memory is `fading` or `fleeting` and neither they nor the story say how long that lasts
   */
  static recall(actor: IFEntity, subject: MemorySubject, world: WorldModel): RecallState {
    const memory = actor.getTrait(MemoryTrait)?.memories[memoryKey(subject)];
    return memory ? this.stateOf(memory, actor, world) : 'none';
  }

  /**
   * What an actor can recall of a subject.
   *
   * @param actor who is asked about
   * @param subject what they may remember
   * @param world the world
   * @returns the parts of the memory that count, or undefined when it is not held
   * @throws as {@link recall} does
   */
  static recalled(actor: IFEntity, subject: MemorySubject, world: WorldModel): RecalledMemory | undefined {
    const memory = actor.getTrait(MemoryTrait)?.memories[memoryKey(subject)];
    return memory && this.partsOf(memory, actor, world);
  }

  /**
   * Whether a memory an actor holds has a mark: they have seen it, examined
   * it, been in it.
   *
   * @param actor who is asked about
   * @param subject what they may remember
   * @param mark the mark
   * @param world the world
   * @returns false when the memory is not held, or the mark was gained only in turns that are blocked or forgotten
   * @throws as {@link recall} does
   */
  static hasMark(actor: IFEntity, subject: MemorySubject, mark: MemoryMark, world: WorldModel): boolean {
    return this.recalled(actor, subject, world)?.marks.has(mark) ?? false;
  }

  /**
   * Where an actor last perceived a subject.
   *
   * @param actor who is asked about
   * @param subject what they may remember
   * @param world the world
   * @returns the place, or null when the memory is not held or gives none
   * @throws as {@link recall} does
   */
  static lastPlace(actor: IFEntity, subject: MemorySubject, world: WorldModel): EntityId | null {
    return this.recalled(actor, subject, world)?.lastPlace ?? null;
  }

  /**
   * Everything an actor remembers now.
   *
   * @param actor who is asked about
   * @param world the world
   * @returns each held memory, oldest first
   * @throws as {@link recall} does
   */
  static heldBy(actor: IFEntity, world: WorldModel): readonly RecalledMemory[] {
    return Object.values(actor.getTrait(MemoryTrait)?.memories ?? {})
      .sort((a, b) => turnsOf(a)[0].fromTurn - turnsOf(b)[0].fromTurn)
      .flatMap((memory) => this.partsOf(memory, actor, world) ?? []);
  }

  /**
   * How good an actor's memory is.
   *
   * @param actor who is asked about
   * @returns the character model's value; `lasting` for an actor without one (D5)
   */
  static qualityOf(actor: IFEntity): MemoryQuality {
    return actor.getTrait(CharacterModelTrait)?.cognitiveProfile.memory ?? 'lasting';
  }

  private static stateOf(memory: Memory, actor: IFEntity, world: WorldModel): RecallState {
    if (without(turnsOf(memory), memory.blocked).length === 0) return 'blocked';
    return this.reachOf(memory, actor, world) ? 'held' : 'faded';
  }

  /** The turns an actor's memory of a subject reaches back over; undefined when it reaches none of them. */
  private static reachOf(memory: Memory, actor: IFEntity, world: WorldModel): Stretch | undefined {
    const open = without(turnsOf(memory), memory.blocked);
    const quality = this.qualityOf(actor);
    if (open.length === 0) return undefined;
    const now = this.currentTurn(world);
    if (memory.pinned || quality === 'lasting') return { fromTurn: open[0].fromTurn, toTurn: now };
    const length = this.lengthOf(quality, actor, world);
    let fromTurn = now;
    for (const stretch of open.reverse()) {
      if (fromTurn - stretch.toTurn > length) break;
      fromTurn = stretch.fromTurn;
    }
    return covers(open, { fromTurn, toTurn: now }) ? { fromTurn, toTurn: now } : undefined;
  }

  private static lengthOf(quality: LimitedMemoryQuality, actor: IFEntity, world: WorldModel): number {
    const trait = actor.getTrait(MemoryTrait);
    const own = quality === 'fading' ? trait?.fadingLength : trait?.fleetingLength;
    const length = own ?? (world.getStateValue(memoryLengthKey(quality)) as number | undefined);
    if (length === undefined) {
      throw new Error(`${actor.name} has a ${quality} memory, and neither ${actor.name} nor the story says how many turns that lasts`);
    }
    return length;
  }

  private static partsOf(memory: Memory, actor: IFEntity, world: WorldModel): RecalledMemory | undefined {
    const reach = this.reachOf(memory, actor, world);
    if (!reach) return undefined;
    const counts = (stretches: readonly Stretch[]): boolean => covers(without(stretches, memory.blocked), reach);
    const place = memory.places.filter((stay) => counts([stay])).at(-1)?.place ?? null;
    return {
      subject: memory.subject,
      marks: new Set((Object.entries(memory.marks) as [MemoryMark, Stretch[]][]).filter(([, stretches]) => counts(stretches)).map(([mark]) => mark)),
      lastPlace: place !== null && world.hasEntity(place) ? place : null,
      ...(memory.feeling !== undefined ? { feeling: memory.feeling } : {}),
      ...(memory.detail !== undefined ? { detail: memory.detail } : {}),
    };
  }
}
