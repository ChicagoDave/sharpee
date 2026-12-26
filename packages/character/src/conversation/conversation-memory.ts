/**
 * Conversation memory — per-pair tracking and the word curves (ADR-320
 * D4/D6/D9; adr-320 contracts.md §2)
 *
 * Each modeled character holds its own per-partner view (the disposition
 * precedent): completed-scene visits, last-close turn, discussed topics,
 * and per-topic ask counts. Numbers never reach Chord — recency, absence,
 * and repetition all surface as the frozen words, with this module owning
 * every curve, reading time only through the character clock seam (D6).
 *
 * Storage home: `ICharacterModelData` gains the field in Phase 7. Until
 * then callers supply a `ConversationMemoryAccess` — the runtime mutates
 * through it, tests back it with a Map, and Phase 7 plugs the trait in
 * without touching this module.
 *
 * Public interface: ConversationMemoryAccess, createMapMemoryAccess,
 *   createTraitMemoryAccess,
 *   emptyConversationMemory, recordSceneClosed, recordTopicDiscussed,
 *   recordAsked, wasDiscussed, boundaryKindOnOpen, recencyWordFor,
 *   absenceWordFor, askedWordFor, RECENCY_WORDS, ABSENCE_WORDS, ASKED_WORDS.
 * Owner context: @sharpee/character / conversation
 */

import { type CharacterModelTrait, type ConversationMemory, TraitType, type WorldModel } from '@sharpee/world-model';
import { turnsSince } from '../character-clock.js';

/**
 * Where a holder's per-partner memory lives. `get` returns undefined for
 * a pair with no history yet — and implementations for unmodeled holders
 * simply ignore `set` (no model, no change; ADR-310 D7).
 */
export interface ConversationMemoryAccess {
  /** The holder's memory of a partner, or undefined when blank. */
  get(holderId: string, partnerId: string): ConversationMemory | undefined;

  /** Persist the holder's memory of a partner. */
  set(holderId: string, partnerId: string, memory: ConversationMemory): void;
}

/**
 * A Map-backed access — the Phase 5 test double and any caller that has
 * not yet re-homed memory onto the trait (Phase 7).
 *
 * @returns A fresh, empty access
 */
export function createMapMemoryAccess(): ConversationMemoryAccess {
  const store = new Map<string, ConversationMemory>();
  return {
    get: (holderId, partnerId) => store.get(`${holderId}\u0000${partnerId}`),
    set: (holderId, partnerId, memory) => {
      store.set(`${holderId}\u0000${partnerId}`, memory);
    },
  };
}

/**
 * The production memory home (ADR-320 Phase 7; contracts §2): per-pair
 * records live on the holder's `CharacterModelTrait.conversationMemory`,
 * so they ride the world snapshot with the rest of the model (D17). An
 * unmodeled holder reads blank and ignores writes (ADR-310 D7: no model,
 * no change). Pre-v2 rehydrated traits may lack the field — reads
 * tolerate it, and the first write creates it.
 *
 * @param world - The world whose entities hold the memory
 * @returns The trait-backed access
 */
export function createTraitMemoryAccess(world: WorldModel): ConversationMemoryAccess {
  const traitOf = (holderId: string): CharacterModelTrait | undefined =>
    world.getEntity(holderId)?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
  return {
    get: (holderId, partnerId) => traitOf(holderId)?.conversationMemory?.[partnerId],
    set: (holderId, partnerId, memory) => {
      const trait = traitOf(holderId);
      if (!trait) return;
      if (!trait.conversationMemory) trait.conversationMemory = {};
      trait.conversationMemory[partnerId] = memory;
    },
  };
}

/** A blank per-pair memory (no visits, nothing discussed). */
export function emptyConversationMemory(): ConversationMemory {
  return { visits: 0, discussedTopics: [], askedCounts: {} };
}

/** The holder's memory of a partner, blank when none exists yet. */
function memoryFor(
  access: ConversationMemoryAccess,
  holderId: string,
  partnerId: string,
): ConversationMemory {
  return access.get(holderId, partnerId) ?? emptyConversationMemory();
}

/**
 * Record a completed scene between holder and partner: increments the
 * visit count and stamps the close turn (absence words age off it).
 *
 * @param access - The memory home
 * @param holderId - The remembering side
 * @param partnerId - The partner
 * @param closedTurn - The turn the scene closed (clock-seam sourced)
 */
export function recordSceneClosed(
  access: ConversationMemoryAccess,
  holderId: string,
  partnerId: string,
  closedTurn: number,
): void {
  const memory = memoryFor(access, holderId, partnerId);
  memory.visits += 1;
  memory.lastSceneClosedTurn = closedTurn;
  access.set(holderId, partnerId, memory);
}

/**
 * Record a topic as discussed between holder and partner (D9 — the
 * `was discussed` predicate's ground truth, tracked across scenes).
 *
 * @param access - The memory home
 * @param holderId - The remembering side
 * @param partnerId - The partner
 * @param topic - The normalized topic key
 */
export function recordTopicDiscussed(
  access: ConversationMemoryAccess,
  holderId: string,
  partnerId: string,
  topic: string,
): void {
  const memory = memoryFor(access, holderId, partnerId);
  if (!memory.discussedTopics.includes(topic)) {
    memory.discussedTopics.push(topic);
  }
  access.set(holderId, partnerId, memory);
}

/**
 * Record one asking of a topic (repetition words read the count).
 *
 * @param access - The memory home
 * @param holderId - The remembering side
 * @param partnerId - The asker
 * @param topic - The normalized topic key
 */
export function recordAsked(
  access: ConversationMemoryAccess,
  holderId: string,
  partnerId: string,
  topic: string,
): void {
  const memory = memoryFor(access, holderId, partnerId);
  memory.askedCounts[topic] = (memory.askedCounts[topic] ?? 0) + 1;
  access.set(holderId, partnerId, memory);
}

/**
 * Whether holder and partner have discussed a topic (D9 `was discussed`).
 *
 * @param access - The memory home
 * @param holderId - The remembering side
 * @param partnerId - The partner
 * @param topic - The normalized topic key
 * @returns True when the topic is in the pair's discussed set
 */
export function wasDiscussed(
  access: ConversationMemoryAccess,
  holderId: string,
  partnerId: string,
  topic: string,
): boolean {
  return memoryFor(access, holderId, partnerId).discussedTopics.includes(topic);
}

/**
 * Which opening boundary a new scene with this partner presents (D4):
 * `first-meeting` when the pair has no completed scene, `return` after.
 *
 * @param access - The memory home
 * @param holderId - The remembering side
 * @param partnerId - The partner
 * @returns The opening boundary kind
 */
export function boundaryKindOnOpen(
  access: ConversationMemoryAccess,
  holderId: string,
  partnerId: string,
): 'first-meeting' | 'return' {
  return memoryFor(access, holderId, partnerId).visits === 0 ? 'first-meeting' : 'return';
}

// ---------------------------------------------------------------------------
// Word curves (runtime-owned — ADR-310 D6: words in, numbers never out)
// ---------------------------------------------------------------------------

/** The frozen recency scale (Phase 3 freeze §3). */
export const RECENCY_WORDS = ['fresh', 'recent', 'stale'] as const;

/** The frozen absence words on `return` boundaries (Phase 3 freeze). */
export const ABSENCE_WORDS = ['again-so-soon', 'after-a-while', 'after-days'] as const;

/** The frozen repetition words (Phase 3/4 freeze). */
export const ASKED_WORDS = ['once', 'again', 'many-times'] as const;

/** Turns (inclusive) a learning still classifies as `fresh`. */
const RECENCY_FRESH_MAX = 1;
/** Turns (inclusive) a learning still classifies as `recent`; beyond is `stale`. */
const RECENCY_RECENT_MAX = 8;

/** Turns (inclusive) since a close that still reads `again-so-soon`. */
const ABSENCE_SOON_MAX = 3;
/** Turns (inclusive) since a close that reads `after-a-while`; beyond is `after-days`. */
const ABSENCE_WHILE_MAX = 30;

/**
 * The recency word for something learned/last-touched at `sinceTurn`,
 * read at `currentTurn` (D6 — the runtime's curve, revisable freely).
 *
 * @param currentTurn - The turn the read happens on (clock-seam sourced)
 * @param sinceTurn - The turn the thing was learned or last touched
 * @returns The recency word
 */
export function recencyWordFor(currentTurn: number, sinceTurn: number): (typeof RECENCY_WORDS)[number] {
  const elapsed = turnsSince(currentTurn, sinceTurn);
  if (elapsed <= RECENCY_FRESH_MAX) return 'fresh';
  if (elapsed <= RECENCY_RECENT_MAX) return 'recent';
  return 'stale';
}

/**
 * The absence word a `return` boundary presents, from the last close turn.
 * Undefined when the pair has never closed a scene (no absence to name).
 *
 * @param currentTurn - The turn the read happens on (clock-seam sourced)
 * @param lastSceneClosedTurn - The pair's last close turn, if any
 * @returns The absence word, or undefined with no history
 */
export function absenceWordFor(
  currentTurn: number,
  lastSceneClosedTurn: number | undefined,
): (typeof ABSENCE_WORDS)[number] | undefined {
  if (lastSceneClosedTurn === undefined) return undefined;
  const elapsed = turnsSince(currentTurn, lastSceneClosedTurn);
  if (elapsed <= ABSENCE_SOON_MAX) return 'again-so-soon';
  if (elapsed <= ABSENCE_WHILE_MAX) return 'after-a-while';
  return 'after-days';
}

/**
 * The repetition word for a topic's ask count (1 → `once`, 2 → `again`,
 * 3+ → `many-times`). Undefined for a never-asked topic.
 *
 * @param count - The pair's ask count for the topic
 * @returns The repetition word, or undefined when never asked
 */
export function askedWordFor(count: number): (typeof ASKED_WORDS)[number] | undefined {
  if (count <= 0) return undefined;
  if (count === 1) return 'once';
  if (count === 2) return 'again';
  return 'many-times';
}
