/**
 * MemoryBehavior: every change to what an actor remembers (ADR-418 D1, D4,
 * D6, D9, D10, D13, D15, D20).
 *
 * Forming a memory raises no event (D17): it happens for every actor on every
 * turn. A change an author states returns one event with no message, so it
 * prints nothing, and returns none when it changes nothing.
 *
 * Public interface: MemoryBehavior, MemoryOptions, MemorySpan, MemoryScope,
 * MemoryEvents.
 * Owner context: `@sharpee/world-model`, memory. `RecallBehavior` answers the
 * questions.
 */

import { createEvent, type EntityId, type ISemanticEvent } from '@sharpee/core';
import { Behavior } from '../../behaviors/behavior.js';
import type { IFEntity } from '../../entities/if-entity.js';
import type { WorldModel } from '../../world/WorldModel.js';
import {
  MEMORY_MOMENTS_KEY, MEMORY_TURN_KEY, RecallBehavior, memoryLengthKey,
  type LimitedMemoryQuality,
} from '../../world/RecallBehavior.js';
import { CharacterModelTrait } from '../character-model/characterModelTrait.js';
import type { MemoryQuality } from '../character-model/character-vocabulary.js';
import { HealthBehavior } from '../health/healthBehavior.js';
import { HealthTrait } from '../health/healthTrait.js';
import { TraitType } from '../trait-types.js';
import { MemoryTrait, memoryKey, type Memory, type MemoryMark, type MemoryPlace, type MemorySubject, type Stretch } from './memoryTrait.js';
import { FOREVER, covers, joined, without } from './stretches.js';

/** The events an author's statements raise. None carries a message. */
export const MemoryEvents = {
  GIVEN: 'if.event.memory_given',
  BLOCKED: 'if.event.memory_blocked',
  UNBLOCKED: 'if.event.memory_unblocked',
  ERASED: 'if.event.memory_erased',
  CHANGED: 'if.event.memory_changed',
  WITNESSING_CHANGED: 'if.event.witnessing_changed',
  MOMENT_MARKED: 'if.event.moment_marked',
} as const;

/** What an author can say of a memory they give. */
export interface MemoryOptions {
  /** How it came about, so that `has seen` can be true from the start (D20). */
  marks?: readonly Extract<MemoryMark, 'seen' | 'heard' | 'smelled' | 'touched' | 'examined'>[];
  feeling?: string;
  /** The phrase key of the text REMEMBER prints. */
  detail?: string;
  /** Written `lasting`: it never fades. */
  pinned?: boolean;
}

/** A stretch of turns: between moments, or between turns the caller knows (a chapter's). Both ends are in it. */
export type MemorySpan =
  | { from: string; to: string }
  | { since: string }
  /** Up to the turn before the moment. */
  | { before: string }
  | { fromTurn: number; toTurn: number };

/** What a block, unblock or erase covers: one subject, a stretch of turns, or everything. */
export type MemoryScope = { subject: MemorySubject } | { span: MemorySpan } | 'everything';

/** A memory's every turn: what a block on the whole of it covers, now and later. */
const ALWAYS: Stretch = [0, FOREVER];

/** The stretches with one turn more. */
function withTurn(stretches: readonly Stretch[] | undefined, turn: number): Stretch[] {
  return joined([...(stretches ?? []), [turn, turn]]);
}

function gainedIn(memory: Memory, span: Stretch): boolean {
  return covers([...Object.values(memory.marks).flat(), ...memory.places.map(([, from, to]): Stretch => [from, to])], span);
}

function wholeTurns(turns: number): number {
  if (!Number.isInteger(turns) || turns < 1) throw new Error(`a memory length is a whole number of turns, 1 or more, and not ${turns}`);
  return turns;
}

export class MemoryBehavior extends Behavior {
  static requiredTraits = [TraitType.MEMORY];

  // ── Forming ────────────────────────────────────────────────────────────

  /**
   * Whether an actor takes anything in: alive, awake (D20), and witnessing (D10).
   *
   * @param actor who is asked about
   * @returns false when no memory forms for them
   */
  static takesIn(actor: IFEntity): boolean {
    const health = actor.getTrait(HealthTrait);
    return (!health || HealthBehavior.canAct(health)) && (actor.getTrait(MemoryTrait)?.witnessing ?? true);
  }

  /**
   * Form or refresh an actor's memory of something they perceive now.
   * Nothing changes when the actor takes nothing in.
   *
   * @param actor who perceives it
   * @param subject what they perceive
   * @param senses the marks of the senses it comes by
   * @param place where it is, or null when it is in no place
   * @param world the world
   */
  static perceive(actor: IFEntity, subject: MemorySubject, senses: readonly MemoryMark[], place: EntityId | null, world: WorldModel): void {
    const memory = this.takesIn(actor) ? this.gain(actor, subject, senses, world) : undefined;
    if (!memory) return;
    const now = RecallBehavior.currentTurn(world);
    const last = memory.places.at(-1);
    if (last && last[0] === place && last[2] >= now - 1) memory.places[memory.places.length - 1] = [place, last[1], now];
    else memory.places.push([place, now, now]);
  }

  /**
   * Set a mark that no sense gives: examined, been in, arrived. Nothing
   * changes when the actor takes nothing in.
   *
   * @param actor whose memory it is
   * @param subject what they examined or entered
   * @param mark the mark
   * @param world the world
   */
  static mark(actor: IFEntity, subject: MemorySubject, mark: Extract<MemoryMark, 'examined' | 'been-in' | 'arrived'>, world: WorldModel): void {
    if (this.takesIn(actor)) this.gain(actor, subject, [mark], world);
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
   * Give an actor a memory, or add to the one they have. It works while they
   * are not witnessing (D20), and after a block or an erase that covers this
   * turn. It does not lift a block on the whole memory.
   *
   * @param actor who is to remember
   * @param subject what they remember
   * @param options what the author says of it
   * @param world the world
   * @returns the `memory_given` event
   */
  static give(actor: IFEntity, subject: MemorySubject, options: MemoryOptions, world: WorldModel): ISemanticEvent[] {
    const memory = this.gain(actor, subject, ['given', ...(options.marks ?? [])], world)!;
    if (options.feeling !== undefined) memory.feeling = options.feeling;
    if (options.detail !== undefined) memory.detail = options.detail;
    if (options.pinned) memory.pinned = true;
    return this.stated(MemoryEvents.GIVEN, actor, { subject });
  }

  /**
   * Attach a feeling to a memory, or change it (D13).
   *
   * @param actor whose memory it is
   * @param subject what they remember
   * @param feeling a mood word
   * @returns the `memory_changed` event; none when there is no memory or it had that feeling
   */
  static setFeeling(actor: IFEntity, subject: MemorySubject, feeling: string): ISemanticEvent[] {
    const memory = actor.getTrait(MemoryTrait)?.memories[memoryKey(subject)];
    if (!memory || memory.feeling === feeling) return [];
    memory.feeling = feeling;
    return this.stated(MemoryEvents.CHANGED, actor, { subject, feeling });
  }

  /**
   * Put memories out of reach (D4). They are kept.
   *
   * @param actor whose memories they are
   * @param scope one subject, a stretch of turns, or everything
   * @param world the world
   * @returns the `memory_blocked` event; none when nothing changed
   */
  static block(actor: IFEntity, scope: MemoryScope, world: WorldModel): ISemanticEvent[] {
    return this.change(MemoryEvents.BLOCKED, actor, scope, world, (memory, span) => {
      if (span !== ALWAYS && !gainedIn(memory, span)) return false;
      if (without([span], memory.blocked).length === 0) return false;
      memory.blocked = joined([...(memory.blocked ?? []), span]);
      return true;
    });
  }

  /**
   * Bring blocked memories back.
   *
   * @param actor whose memories they are
   * @param scope one subject, a stretch of turns, or everything
   * @param world the world
   * @returns the `memory_unblocked` event; none when nothing changed
   */
  static unblock(actor: IFEntity, scope: MemoryScope, world: WorldModel): ISemanticEvent[] {
    return this.change(MemoryEvents.UNBLOCKED, actor, scope, world, (memory, span) => {
      if (!covers(memory.blocked ?? [], span)) return false;
      this.keepBlocked(memory, without(memory.blocked!, [span]));
      return true;
    });
  }

  /**
   * Remove memories for good (D4). Over a stretch of turns, a memory that
   * began earlier loses what it gained there and keeps its feeling and text.
   *
   * @param actor whose memories they are
   * @param scope one subject, a stretch of turns, or everything
   * @param world the world
   * @returns the `memory_erased` event; none when nothing changed
   */
  static erase(actor: IFEntity, scope: MemoryScope, world: WorldModel): ISemanticEvent[] {
    return this.change(MemoryEvents.ERASED, actor, scope, world, (memory, span) => {
      if (!gainedIn(memory, span)) return false;
      const marks = Object.entries(memory.marks).map(([mark, stretches]) => [mark, without(stretches, [span])] as const).filter(([, left]) => left.length > 0);
      memory.marks = Object.fromEntries(marks);
      memory.places = memory.places.flatMap(([place, from, to]) => without([[from, to]], [span]).map(([first, last]): MemoryPlace => [place, first, last]));
      if (marks.length === 0 && memory.places.length === 0) delete this.traitOf(actor).memories[memoryKey(memory.subject)];
      return true;
    });
  }

  /**
   * Turn an actor's witnessing off or on (D10).
   *
   * @param actor the actor
   * @param on false to let nothing in
   * @returns the `witnessing_changed` event; none when it was so already
   */
  static setWitnessing(actor: IFEntity, on: boolean): ISemanticEvent[] {
    if ((actor.getTrait(MemoryTrait)?.witnessing ?? true) === on) return [];
    this.traitOf(actor).witnessing = on;
    return this.stated(MemoryEvents.WITNESSING_CHANGED, actor, { witnessing: on });
  }

  /**
   * Change how good an actor's memory is (D6).
   *
   * @param actor the actor, who has a character model
   * @param quality `lasting`, `fading` or `fleeting`
   * @returns the `memory_changed` event; none when it was so already
   * @throws when the actor has no character model, where the value is kept
   */
  static setQuality(actor: IFEntity, quality: MemoryQuality): ISemanticEvent[] {
    const model = actor.getTrait(CharacterModelTrait);
    if (!model) throw new Error(`${actor.name} has no character model, so their memory is always lasting`);
    if (RecallBehavior.qualityOf(actor) === quality) return [];
    model.cognitiveProfile = { ...model.cognitiveProfile, memory: quality };
    return this.stated(MemoryEvents.CHANGED, actor, { quality });
  }

  /**
   * Set how many turns an actor's own `fading` or `fleeting` memory lasts (D6).
   *
   * @param actor the actor
   * @param quality which of the two
   * @param turns a whole number, 1 or more
   * @returns the `memory_changed` event; none when it was so already
   * @throws when `turns` is not a whole number of 1 or more
   */
  static setLength(actor: IFEntity, quality: LimitedMemoryQuality, turns: number): ISemanticEvent[] {
    const field = quality === 'fading' ? 'fadingLength' : 'fleetingLength';
    const length = wholeTurns(turns);
    if (actor.getTrait(MemoryTrait)?.[field] === length) return [];
    this.traitOf(actor)[field] = length;
    return this.stated(MemoryEvents.CHANGED, actor, { quality, turns: length });
  }

  /**
   * Set how many turns `fading` or `fleeting` lasts for everyone with no length of their own (D6).
   *
   * @param quality which of the two
   * @param turns a whole number, 1 or more
   * @param world the world
   * @throws when `turns` is not a whole number of 1 or more
   */
  static setStoryLength(quality: LimitedMemoryQuality, turns: number, world: WorldModel): void {
    world.setStateValue(memoryLengthKey(quality), wholeTurns(turns));
  }

  /**
   * Name the turn being played (D9). Naming one again moves it here.
   *
   * @param name the moment's name
   * @param world the world
   * @returns the `moment_marked` event
   */
  static markMoment(name: string, world: WorldModel): ISemanticEvent[] {
    const turn = RecallBehavior.currentTurn(world);
    const moments = world.getStateValue(MEMORY_MOMENTS_KEY) as Record<string, number> | undefined;
    world.setStateValue(MEMORY_MOMENTS_KEY, { ...moments, [name]: turn });
    return [createEvent(MemoryEvents.MOMENT_MARKED, { name, turn })];
  }

  // ── Leaving the world ──────────────────────────────────────────────────

  /**
   * Make everyone forget an entity that is being deleted (D20). One that is
   * only moved offstage is still remembered.
   *
   * @param id the entity's id
   * @param world the world
   */
  static forgetEntity(id: EntityId, world: WorldModel): void {
    for (const actor of world.findByTrait(TraitType.MEMORY)) {
      delete actor.getTrait(MemoryTrait)!.memories[memoryKey({ kind: 'entity', id })];
    }
  }

  // ── Inside ─────────────────────────────────────────────────────────────

  private static traitOf(actor: IFEntity): MemoryTrait {
    if (!actor.has(TraitType.MEMORY)) actor.add(new MemoryTrait());
    return this.require<MemoryTrait>(actor, TraitType.MEMORY);
  }

  /**
   * The memory with this turn's marks, made if there is none. Undefined when
   * an erase already covers this turn, so nothing perceived in it is kept.
   * What the author gives is kept, and so is what is perceived of it.
   */
  private static gain(actor: IFEntity, subject: MemorySubject, marks: readonly MemoryMark[], world: WorldModel): Memory | undefined {
    const trait = this.traitOf(actor);
    const now = RecallBehavior.currentTurn(world);
    const thisTurn: Stretch = [now, now];
    const known = trait.memories[memoryKey(subject)];
    const given = marks.includes('given');
    const sealed = trait.sealed?.turn === now && !given && !covers(known?.marks.given ?? [], thisTurn) ? trait.sealed.by : undefined;
    if (sealed === 'erase') return undefined;

    const memory = known ?? { subject, marks: {}, places: [] };
    trait.memories[memoryKey(subject)] = memory;
    for (const mark of marks) memory.marks[mark] = withTurn(memory.marks[mark], now);
    if (sealed === 'block') memory.blocked = withTurn(memory.blocked, now);
    // A block over a stretch that ends in this turn came first; one on the whole memory stands.
    if (given && trait.sealed?.turn === now && !covers(memory.blocked ?? [], [FOREVER, FOREVER])) this.keepBlocked(memory, without(memory.blocked ?? [], [thisTurn]));
    return memory;
  }

  /** Set the turns a memory is blocked for, leaving nothing written when there are none. */
  private static keepBlocked(memory: Memory, blocked: Stretch[]): void {
    if (blocked.length > 0) memory.blocked = blocked;
    else delete memory.blocked;
  }

  /** The turns a span covers now; undefined when its first moment has not been marked, and it covers nothing (D20). */
  private static turnsOf(span: MemorySpan, world: WorldModel): Stretch | undefined {
    if ('fromTurn' in span) return span.fromTurn <= span.toTurn ? [span.fromTurn, span.toTurn] : undefined;
    const now = RecallBehavior.currentTurn(world);
    if ('before' in span) {
      const end = RecallBehavior.momentTurn(span.before, world);
      return end === undefined || end <= 1 ? undefined : [1, end - 1];
    }
    const from = RecallBehavior.momentTurn('since' in span ? span.since : span.from, world);
    const to = 'since' in span ? now : RecallBehavior.momentTurn(span.to, world) ?? now;
    return from === undefined || from > to ? undefined : [from, to];
  }

  /** Apply a change to each memory in a scope, and raise the event when it changed anything. */
  private static change(
    type: string, actor: IFEntity, scope: MemoryScope, world: WorldModel, over: (memory: Memory, span: Stretch) => boolean,
  ): ISemanticEvent[] {
    const memories = actor.getTrait(MemoryTrait)?.memories ?? {};
    if (scope !== 'everything' && 'subject' in scope) {
      const memory = memories[memoryKey(scope.subject)];
      return memory && over(memory, ALWAYS) ? this.stated(type, actor, { subject: scope.subject }) : [];
    }
    const span = scope === 'everything' ? ALWAYS : this.turnsOf(scope.span, world);
    if (!span) return [];
    const changed = Object.values(memories).filter((memory) => over(memory, span)).length > 0;
    const sealed = this.seal(type, actor, scope === 'everything', span, world);
    return changed || sealed ? this.stated(type, actor, span === ALWAYS ? {} : { fromTurn: span[0], toTurn: span[1] }) : [];
  }

  /**
   * Have a block or an erase over a stretch that includes this turn cover the
   * end of the turn too, or lift that when the turn is unblocked. A change to
   * everything is to what the actor has, and leaves the turn's end alone.
   *
   * @returns true when that changed
   */
  private static seal(type: string, actor: IFEntity, everything: boolean, span: Stretch, world: WorldModel): boolean {
    const turn = RecallBehavior.currentTurn(world);
    if (!covers([span], [turn, turn])) return false;
    const now = actor.getTrait(MemoryTrait)?.sealed;
    if (type === MemoryEvents.UNBLOCKED) {
      if (now?.turn !== turn || now.by !== 'block') return false;
      delete this.traitOf(actor).sealed;
      return true;
    }
    const by = type === MemoryEvents.ERASED ? 'erase' : 'block';
    if (everything || (now?.turn === turn && (now.by === by || now.by === 'erase'))) return false;
    this.traitOf(actor).sealed = { turn, by };
    return true;
  }

  private static stated(type: string, actor: IFEntity, data: Record<string, unknown>): ISemanticEvent[] {
    return [createEvent(type, { actorId: actor.id, ...data }, { actor: actor.id })];
  }
}
