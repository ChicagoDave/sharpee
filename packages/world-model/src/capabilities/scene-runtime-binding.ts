/**
 * Scene-runtime binding types (ADR-320 D4/D7/D10; adr-320 contracts.md
 * §4–§5 as amended for Phase 6)
 *
 * The scene half of the conversation dispatch integration: stdlib's
 * conversation actions drive scene lifecycle — open on first address,
 * stamp moves, apply a selection's directives, resolve an open floor —
 * through a binding the character subsystem registers per world, because
 * the runtime that owns the mutations lives above stdlib in the package
 * graph. Same ownership model as capability behaviors (ADR-207), action
 * interceptors (ADR-208), exit resolvers (ADR-295), and the dialogue
 * selector (ADR-310 D15): scoped to one running `WorldModel`, idempotent
 * last-wins, never serialized — registrars re-register on every story
 * load.
 *
 * Every signature here is platform-internal (contracts.md §7) — NOT
 * author-facing compatibility surface; revisable at refactor cost.
 *
 * Public interface: `SceneRuntimeBinding`, `SceneOccasion`, `FloorBid`,
 *   `FloorDecision`, `InterruptionOutcome`, `InitiativeSeizure`,
 *   `SaidPendingLine`.
 * Owner: world-model (per-world wiring surface).
 */

import type { EntityId, ISemanticEvent } from '@sharpee/core';
import type { VolumeTier } from '@sharpee/if-domain';
import type {
  ConversationSceneState,
  ExchangeState,
  SceneOpenedBy,
} from '../traits/character-model/conversation-scene.js';
import type { ForceReading, PendingLine } from '../traits/character-model/character-vocabulary.js';
import type { SceneDirective } from './dialogue-selector-binding.js';
import type { SceneWireEvent } from './scene-wire.js';

/**
 * An occasion a disposition can seize (ADR-320 D7): a witnessed event, a
 * goal step arriving, an open floor, a silence, or a noticed subject
 * change (D9's third exposure). Occasions are plumbing — never
 * author-facing; disposition-under-circumstance decides whether this
 * character seizes this one.
 */
export type SceneOccasion =
  | { kind: 'open-floor'; sceneId: string }
  | { kind: 'witnessed-event'; eventId: string }
  | { kind: 'goal-step'; goalId: string }
  | { kind: 'silence'; sceneId: string }
  | { kind: 'subject-change'; sceneId: string; abandonedTopicId: string };

/**
 * One participant's bid for the floor (ADR-320 D7/D10): disposition-
 * under-circumstance expressed as arbiter force readings, whose feeds
 * carry author-channel attribution as everywhere in the character layer.
 */
export interface FloorBid {
  /** The bidding participant. */
  participantId: string;

  /** The occasion this bid answers. */
  occasion: SceneOccasion;

  /** Disposition-under-circumstance, as force readings (the ADR-318 idiom). */
  readings: ForceReading[];

  /**
   * An authored row forcing or suppressing the moment always wins over
   * disposition (D7 most-specific-wins). Absent = disposition decides.
   */
  authored?: 'forces' | 'suppresses';
}

/**
 * A resolved floor contest (ADR-320 D10): one winner — or none, when
 * nobody seizes the moment — with every bid retained so non-speakers'
 * manner can still react (one speaker, many tells).
 */
export interface FloorDecision {
  /** The floor winner, or null when nobody seizes the moment. */
  winnerId: string | null;

  /** Every bid considered, losers included (their manner beats still emit). */
  bids: FloorBid[];
}

/**
 * How a scene answers an interruption challenge (ADR-320 D10): `passive`
 * yields, `assertive` protests then yields, `blocking` blocks — except
 * world events and acts, which break any grip (D8's exemption). Declared
 * here (Phase 8 amendment) because stdlib consults intrusion across the
 * package boundary; `@sharpee/character` aliases it (the §7 idiom).
 */
export type InterruptionOutcome = 'yields' | 'protests' | 'blocks';

/**
 * What an authored initiative seizure produced (ADR-320 D7; Phase 8):
 * the forcing row's body ran — its events ride the turn stream, and
 * `spokenMessageId` carries the seizure's line when the body spoke one
 * (the caller renders it through the observability surface).
 */
export interface InitiativeSeizure {
  /** Events the row body produced (author channel and report events). */
  events: ISemanticEvent[];

  /**
   * A reaction row's line, not said yet (ADR-421 D4): the rest of the row has
   * run, and the caller keeps the line until it can be said. Its question, its
   * `leave` and its claims come with it, through `sayPendingLine`. Absent when
   * the row has no line, and for a thread's turn, which is said at once.
   */
  line?: {
    /** What names the row among the character's rows. */
    rowId: string;
    say: PendingLine['say'];
    question?: string;
    priority: PendingLine['priority'];
  };

  /** The spoken line's message id, when a thread's turn delivered a phrase. */
  spokenMessageId?: string;

  /** Params for the spoken line's template, when any. */
  spokenParams?: Record<string, unknown>;

  /**
   * The exchange a row's `then asks`/`then invites` would open (#273; ADR-320
   * Phase 10.3): built by the seize runner, applied by the tick caller — and
   * only against a scene that includes the player, because an exchange
   * targets the player. An NPC↔NPC seizure drops it (no-op), never throws.
   */
  openExchange?: ExchangeState;

  /**
   * The body carried a `leave` whose condition held (GH #349): the speaker
   * ends the conversation on their own turn. Built by the seize runner,
   * applied by the tick caller as a `close-scene` (`exit`) directive against
   * the scene the seizure ran in — the floor-turn counterpart of the
   * dispatch path's `leave`.
   */
  leaves?: boolean;

  /** The opening word (`asks`/`invites`) for the author channel, when `openExchange` is set. */
  openWord?: string;
}

/** A pending line at the moment it is said (ADR-421 D4). */
export interface SaidPendingLine {
  messageId: string;
  params: Record<string, unknown>;
  /** What saying it recorded: its claims, for the author channel. */
  events: ISemanticEvent[];
  /** The exchange its question opens. */
  openExchange?: ExchangeState;
  /** The opening word (`asks`/`invites`), when `openExchange` is set. */
  openWord?: string;
  /** The speaker leaves the conversation after it. */
  leaves?: boolean;
}

/**
 * The world's scene runtime (ADR-320 D4 — implemented by the character
 * subsystem over its scene store, consulted by stdlib's conversation
 * actions and the character-model tick phase). The selector computes,
 * this runtime mutates (the arbiter discipline): every scene-state write
 * the dispatch layer needs goes through here.
 */
export interface SceneRuntimeBinding {
  /**
   * Open a scene for a conversational address (openedBy `address`), the
   * opener holding the floor.
   *
   * @param participantIds - Everyone in the scene, PC included (at least two)
   * @param openedBy - How the scene opened
   * @returns The opened scene and its wire events
   */
  openScene(
    participantIds: string[],
    openedBy: SceneOpenedBy,
  ): { scene: ConversationSceneState; wireEvents: SceneWireEvent[] };

  /**
   * Stamp an on-floor move (utterance, act, or event — one vocabulary):
   * resets the scene's silence-decay clock.
   *
   * @param sceneId - The scene the move landed in
   */
  recordMove(sceneId: string): void;

  /**
   * Apply a selection's scene directives, in order (the selector stays
   * pure; this runtime performs the lifecycle it asked for).
   *
   * @param sceneId - The scene the directives target
   * @param directives - The selection's directives
   * @returns Wire events the directives produced
   */
  applyDirectives(sceneId: string, directives: SceneDirective[]): SceneWireEvent[];

  /**
   * Resolve an open floor (ADR-320 D10): bids built from each scene
   * participant's disposition-under-circumstance and scored by the Phase 5
   * floor scoring. Pure — routing the winner is the caller's.
   *
   * @param sceneId - The scene whose floor is open
   * @param occasion - The occasion seeking a speaker
   * @returns The decision, losers' bids included
   */
  floorWinnerFor(sceneId: string, occasion: SceneOccasion): FloorDecision;

  /**
   * Resolve — and apply — an outsider's challenge to a live scene
   * (ADR-320 D10; Phase 8): the scene's grip answers per the strength
   * words, a world act breaks any grip (D8's exemption). On `yields` or
   * `protests` the scene closes on the `exit` boundary (memory folded);
   * on `blocks` nothing mutates. The caller routes what follows (opening
   * the interrupter's own scene, rendering the refusal).
   *
   * @param sceneId - The challenged scene
   * @param interrupterId - The would-be interrupter (the PC included)
   * @param worldAct - True for world events and acts (breaks `blocking`)
   * @returns The outcome word and the wire events the challenge produced
   */
  resolveIntrusion(
    sceneId: string,
    interrupterId: EntityId,
    worldAct: boolean,
  ): { outcome: InterruptionOutcome; wireEvents: SceneWireEvent[] };

  /**
   * How loudly a character says a line (ADR-401 D6). Absent when the
   * registrar gave no reader; a line is then said at `normal`.
   *
   * @param speakerId - Who says it (world id)
   * @returns The volume tier of the speech sound the line makes
   */
  loudnessOf?(speakerId: EntityId): VolumeTier;

  /**
   * The params a character's own line is printed with (GH #1031, #1028): the
   * speaker, and whatever the phrase's template needs bound, which is its
   * variants or its verbatim text. Absent when the registrar bound no reader
   * (builder-authored stories).
   *
   * @param speakerId - Who says it (world id)
   * @param messageId - The phrase's key
   * @returns The params, `speaker` among them
   */
  lineParams?(speakerId: EntityId, messageId: string): Record<string, unknown>;

  /**
   * Run an authored initiative seizure (ADR-320 D7; Phase 8): the
   * registrar's row runner — the loader binds compiled `define initiative`
   * row bodies here. Returns undefined when no forcing row answers the
   * occasion (disposition alone never seizes a content-bearing occasion).
   * Absent when the registrar bound no runner (builder-authored stories).
   *
   * @param participantId - The character whose rows answer
   * @param occasion - The live occasion
   * @param witnessedAction - For witnessed-event occasions, the committed action id
   * @param audienceId - The occasion's principal (claims bookkeeping), when known
   * @returns The seizure, or undefined when nothing forces
   */
  seizeInitiative?(
    participantId: EntityId,
    occasion: SceneOccasion,
    witnessedAction?: string,
    audienceId?: EntityId,
  ): InitiativeSeizure | undefined;

  /**
   * Pure probe for `seizeInitiative` (ADR-421 D7): would one of this
   * character's rows answer the occasion with a line? Asked before facts are
   * passed, when no row has run. Absent alongside `seizeInitiative`.
   *
   * @param participantId - The character whose rows answer
   * @param occasion - The live occasion
   * @param witnessedAction - For witnessed-event occasions, the committed action id
   * @returns True when a matching row has a phrase in it
   */
  reactionReady?(participantId: EntityId, occasion: SceneOccasion, witnessedAction?: string): boolean;

  /**
   * Turn a pending line into what is said (ADR-421 D4), at the moment it is
   * said: its phrase and params, its question, and whether the speaker leaves.
   * Records the claims it makes, so it is called only for a line that is about
   * to be said. Absent when the registrar bound none (builder-authored
   * stories): the line's own phrase is said, with the speaker as its param.
   *
   * @param speakerId - Who says it (world id)
   * @param line - The pending line
   * @param how - `asked`: the player asked for it
   * @returns What is said, `hold-tongue` to let the line go, or undefined when
   *   nothing in its list applies and it stays as it is
   */
  sayPendingLine?(
    speakerId: EntityId,
    line: PendingLine,
    how: { asked: boolean },
  ): SaidPendingLine | 'hold-tongue' | undefined;

  /**
   * Take one thread floor turn (ADR-320 D14; Phase 10.4): the registrar's
   * thread runner — the loader binds compiled `define conversation`
   * blocks here. The owner's ready thread move (an `opens when` open, a
   * parked resume, or the active thread's next beat) executes against the
   * pair's live scene and the spoken line comes back for the
   * observability surface. Returns undefined when no thread claims the
   * moment, when the thread already advanced this turn cycle (one beat
   * per turn across both paths), or when the next beat is held. Absent
   * when the registrar bound no runner (no threads declared).
   *
   * @param ownerId - The thread owner (world id)
   * @param partnerId - The conversation partner (world id — the player)
   * @param sceneId - The pair's live scene
   * @returns The served turn, or undefined when nothing claims it
   */
  threadTurn?(
    ownerId: EntityId,
    partnerId: EntityId,
    sceneId: string,
  ): InitiativeSeizure | undefined;

  /**
   * Pure probe for `threadTurn` (ADR-320 D14): would the owner take a
   * thread floor turn toward this partner right now? Consulted by the
   * tick BEFORE opening a scene for an `opens when` thread — the probe
   * must not mutate. Absent alongside `threadTurn`.
   *
   * @param ownerId - The thread owner (world id)
   * @param partnerId - The conversation partner (world id)
   * @returns True when a thread move is ready
   */
  threadTurnReady?(ownerId: EntityId, partnerId: EntityId): boolean;

  /**
   * Deliver a parked thread's authored `on parting` line (ADR-320 D10a,
   * 2026-09-02): the registrar's row runner executes the body for its
   * effects and hands back the spoken line, or undefined when the thread
   * authors none. Consulted by every park-on-close path — interruption,
   * exit, silence — so parting renders wherever the park happens. Absent
   * when the registrar bound no runner.
   *
   * @param ownerId - The thread owner (world id)
   * @param partnerId - The conversation partner (world id)
   * @param threadKey - The `define conversation` key
   * @returns The line to render, or undefined
   */
  partingLine?(
    ownerId: EntityId,
    partnerId: EntityId,
    threadKey: string,
  ): { messageId: string; params: Record<string, unknown> } | undefined;
}
