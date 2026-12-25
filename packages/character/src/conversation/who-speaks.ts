/**
 * Who speaks on a turn, and who is interrupted (ADR-421 D2, D3).
 *
 * Three rules, all pure: they read their arguments, change nothing and draw
 * nothing at random. The caller has already read every `interrupts`
 * condition and worked out who has a line that can be said.
 *
 * Public interface: settleWhoSpeaks, inOwnOrder, chooseOwnLine, chooseCutIns,
 *   SpeakerOnTurn, Interruption, SettledSpeakers, InterruptsRule, RankedLine.
 * Owner context: @sharpee/character / conversation
 */

import type { IRCondition } from '@sharpee/chord';
import type { PendingLine } from '@sharpee/world-model';
import { GOAL_PRIORITY_VALUES } from '../goals/goal-types.js';

/** One authored `interrupts <person>` line (ADR-421 D3). Authored data only. */
export interface InterruptsRule {
  /** Entity id of the person interrupted. */
  target: string;
  /**
   * When the rule applies; absent means always. A compiled story carries an
   * IRCondition, a builder story carries predicate names that must all hold.
   */
  while?: IRCondition | string[];
  /** Message id of the phrase the interrupter cuts in with. */
  phrase?: string;
}

/** Someone who has a line that can be said this turn, or who has just answered the player. */
export interface SpeakerOnTurn {
  id: string;
  /** The room they are in, also when they are in or on something there. */
  roomId: string;
  /** The priority of their highest line that can be said. */
  priority: PendingLine['priority'];
  /** Their place in file order: lower was created earlier. */
  creationIndex: number;
  /** They spoke during the player's command: they still interrupt, and say nothing more. */
  answeredPlayer: boolean;
}

/** One `interrupts` line whose condition holds this turn. */
export interface Interruption {
  interrupterId: string;
  interruptedId: string;
}

/** What settleWhoSpeaks decides. */
export interface SettledSpeakers {
  /** Everyone who says a line this turn, in the order they say it. */
  speak: string[];
  /**
   * Everyone held back, with all who hold them. The first in each list is
   * the one whose turn to speak held them back; the rest also interrupt them.
   */
  held: Map<string, string[]>;
}

/** Orders two people by priority, highest first, then by file order. */
function bySpeakingOrder(a: SpeakerOnTurn, b: SpeakerOnTurn): number {
  return GOAL_PRIORITY_VALUES[b.priority] - GOAL_PRIORITY_VALUES[a.priority]
    || a.creationIndex - b.creationIndex;
}

/** True when `from` interrupts `to`, directly or through others who are still waiting. */
function interruptsThroughOthers(
  from: string,
  to: string,
  waiting: ReadonlyMap<string, SpeakerOnTurn>,
  interruptedBy: ReadonlyMap<string, ReadonlySet<string>>,
): boolean {
  const seen = new Set<string>([from]);
  const queue = [from];
  for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
    for (const interrupted of interruptedBy.get(next) ?? []) {
      if (!waiting.has(interrupted)) continue;
      if (interrupted === to) return true;
      if (!seen.has(interrupted)) {
        seen.add(interrupted);
        queue.push(interrupted);
      }
    }
  }
  return false;
}

/**
 * Settle who speaks this turn and who is held back (ADR-421 D3), then put
 * the speakers in order (D2).
 *
 * The highest-priority person whom nobody still waiting interrupts speaks,
 * and holds back everyone waiting whom they interrupt; then again, until
 * nobody is waiting. When everyone waiting is interrupted, the choice is
 * among those who also interrupt each of their own interrupters, directly or
 * through others. Someone who answered the player counts as having spoken
 * before any of this.
 *
 * An interruption between people in different rooms, of oneself, or naming
 * someone who is not in `speakers`, does nothing.
 *
 * @param speakers - Everyone ready to speak, and everyone who answered the player
 * @param interruptions - The interruptions whose conditions hold this turn
 * @returns Who speaks, in order, and who is held by whom
 * @throws Error when one person is listed twice
 */
export function settleWhoSpeaks(
  speakers: readonly SpeakerOnTurn[],
  interruptions: readonly Interruption[],
): SettledSpeakers {
  const people = new Map(speakers.map((person) => [person.id, person] as const));
  if (people.size !== speakers.length) {
    throw new Error('settleWhoSpeaks: a person is listed twice');
  }

  // interrupter -> everyone they interrupt, in the same room
  const interruptedBy = new Map<string, Set<string>>();
  for (const { interrupterId, interruptedId } of interruptions) {
    const interrupter = people.get(interrupterId);
    const interrupted = people.get(interruptedId);
    if (!interrupter || !interrupted || interrupter === interrupted) continue;
    if (interrupter.roomId !== interrupted.roomId) continue;
    const targets = interruptedBy.get(interrupterId) ?? new Set<string>();
    targets.add(interruptedId);
    interruptedBy.set(interrupterId, targets);
  }

  const inOrder = [...speakers].sort(bySpeakingOrder);
  const waiting = new Map(inOrder.filter((p) => !p.answeredPlayer).map((p) => [p.id, p] as const));
  const speaking: SpeakerOnTurn[] = [];
  const held = new Map<string, string[]>();

  const holdBackThoseInterruptedBy = (interrupterId: string): void => {
    for (const interruptedId of interruptedBy.get(interrupterId) ?? []) {
      const holders = held.get(interruptedId);
      if (holders) {
        holders.push(interrupterId);
      } else if (waiting.delete(interruptedId)) {
        held.set(interruptedId, [interrupterId]);
      }
    }
  };

  for (const person of inOrder) {
    if (person.answeredPlayer) holdBackThoseInterruptedBy(person.id);
  }

  while (waiting.size > 0) {
    const candidates = [...waiting.values()];
    const interruptersOf = (person: SpeakerOnTurn): SpeakerOnTurn[] =>
      candidates.filter((other) => interruptedBy.get(other.id)?.has(person.id));

    // Somebody always qualifies. If everyone waiting is interrupted, there is
    // a circle of interrupters that nobody outside it interrupts, and each
    // person in it interrupts all the others, directly or through others.
    const next =
      candidates.find((person) => interruptersOf(person).length === 0)
      ?? candidates.find((person) => interruptersOf(person).every((interrupter) =>
        interruptsThroughOthers(person.id, interrupter.id, waiting, interruptedBy)));
    if (!next) throw new Error('settleWhoSpeaks: nobody waiting can speak');

    waiting.delete(next.id);
    speaking.push(next);
    holdBackThoseInterruptedBy(next.id);
  }

  return { speak: speaking.sort(bySpeakingOrder).map((person) => person.id), held };
}

/** What one of a person's lines is ranked by. A pending line is one; so is a thread's next beat. */
export interface RankedLine {
  source: { kind: PendingLine['source']['kind'] };
  priority: PendingLine['priority'];
}

/** Between one person's equal priorities: a reaction, then a thread, then a goal (ADR-421 D2). */
const SOURCE_ORDER: Record<PendingLine['source']['kind'], number> = { reaction: 0, thread: 1, goal: 2 };

/**
 * One person's lines in the order they say them (ADR-421 D2): the highest
 * priority, then a reaction before a thread before a goal, then file order.
 *
 * @param lines - The person's lines, in file order
 * @returns The same lines, the first to be said first
 */
export function inOwnOrder<Line extends RankedLine>(lines: readonly Line[]): Line[] {
  // The sort is stable, so equal lines keep the file order they came in.
  return [...lines].sort((a, b) =>
    GOAL_PRIORITY_VALUES[b.priority] - GOAL_PRIORITY_VALUES[a.priority]
    || SOURCE_ORDER[a.source.kind] - SOURCE_ORDER[b.source.kind]);
}

/**
 * Choose the one line a person says this turn. Their other lines wait.
 *
 * @param lines - The person's lines that can be said this turn, in file order
 * @returns The line to say, or undefined when there is none
 */
export function chooseOwnLine<Line extends RankedLine>(lines: readonly Line[]): Line | undefined {
  return inOwnOrder(lines)[0];
}

/**
 * Choose who cuts in on whom before their own line (ADR-421 D3). A person is
 * cut in on once, on the turn they are first held, by the one who held them
 * back. An interrupter who first held several people cuts in on the one with
 * the highest priority. Someone who only answered the player has no line of
 * their own, so they do not cut in.
 *
 * A teller stopped from passing a fact holds no line, so the caller never
 * names them in `firstHeld`.
 *
 * @param settled - What settleWhoSpeaks decided this turn
 * @param speakers - The people it was given
 * @param firstHeld - Ids of the people who were not already held before this turn
 * @returns At most one interruption for each interrupter, in speaking order
 */
export function chooseCutIns(
  settled: SettledSpeakers,
  speakers: readonly SpeakerOnTurn[],
  firstHeld: ReadonlySet<string>,
): Interruption[] {
  const newlyHeld = speakers
    .filter((person) => firstHeld.has(person.id) && settled.held.has(person.id))
    .sort(bySpeakingOrder);
  return settled.speak.flatMap((interrupterId) => {
    const interrupted = newlyHeld.find((person) => settled.held.get(person.id)?.[0] === interrupterId);
    return interrupted ? [{ interrupterId, interruptedId: interrupted.id }] : [];
  });
}
