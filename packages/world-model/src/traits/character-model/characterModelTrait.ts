/**
 * Character model trait (ADR-141, ADR-310, ADR-318)
 *
 * Rich internal state for NPCs: personality, feelings, mood, threat,
 * cognitive profile, knowledge, valued beliefs, goals, and the normative
 * layer (temperaments, principles, obligations, honor, conscience pressure,
 * the lie ledger). Opt-in — only NPCs that need behavioral depth carry this
 * trait alongside NpcTrait.
 *
 * Persistence rule (ADR-310 D17): everything the model remembers rides this
 * trait — no character-model runtime state may live in module-level service
 * state or closures. The serialized shape carries `schemaVersion`; later
 * shape changes add a versioned reader, never a hard break.
 *
 * Mutators live here by design (ADR-338 D3; ADR-310 D17 Amendment): the
 * model is one stateful object whose invariants span mood, threat, goals,
 * lucidity, influences, and pressure together, so its state changes are
 * methods on the trait, called by the character tick's sub-steps, rather
 * than a behavior that would hold no state of its own. This is the one
 * recorded exception to "behaviors own mutations".
 *
 * Public interface: ICharacterModelData, CharacterModelTrait,
 *   CharacterPredicate, ActiveConversation, SaidDuringCommand,
 *   CHARACTER_MODEL_SCHEMA_VERSION.
 * Owner context: world-model / character-model trait
 */

import { ITrait } from '../trait.js';
import {
  PersonalityTrait,
  PersonalityExpr,
  parsePersonalityExpr,
  FeelingWord,
  FeelingStrength,
  FeelingsTowardOne,
  FeelingChange,
  Mood,
  MOOD_AXES,
  nearestMood,
  ThreatLevel,
  THREAT_VALUES,
  valueToThreat,
  CognitiveProfile,
  STABLE_COGNITIVE_PROFILE,
  ConfidenceWord,
  Fact,
  FactSource,
  ValuedBelief,
  ResistanceMode,
  Goal,
  GoalRuntimeState,
  PendingLine,
  PendingLineSource,
  InfluenceInForce,
  TemperamentBinding,
  PrincipleDecl,
  ObligationDecl,
  HonorDecl,
  PressureState,
  PressureBand,
  LedgerEntry,
  LucidityConfig,
  PerceptionFilterConfig,
  PerceivedEvent,
} from './character-vocabulary.js';
import type { FeelingReader } from '../../world/FeelingBehavior.js';
import { ConversationMemory, ConversationThreadState } from './conversation-scene.js';

/**
 * Current serialized shape version (ADR-310 D17 format discipline).
 * v2 (ADR-320 Phase 7): `conversationMemory` added — v1 data (field
 * absent) reads as an empty record; every reader tolerates the absence,
 * so no migration pass exists or is needed.
 * v3 (ADR-320 D14, Phase 10.2): `conversationThreads` added — the same
 * discipline: pre-v3 data (field absent) reads as an empty record, every
 * reader tolerates the absence, no migration pass.
 * v4 (ADR-423 change 31): `feelings` in place of one number for each target.
 */
export const CHARACTER_MODEL_SCHEMA_VERSION = 4;

// ---------------------------------------------------------------------------
// Data interface
// ---------------------------------------------------------------------------

/** Serializable data for constructing a CharacterModelTrait. */
export interface ICharacterModelData {
  /** Serialized shape version. Absent means pre-versioning data (treated as current). */
  schemaVersion?: number;

  /** Personality traits with intensity values (0-1). */
  personality?: Record<PersonalityTrait, number>;

  /** Feelings: target -> each feeling held and its strength (ADR-423 change 31). */
  feelings?: Record<string, FeelingsTowardOne>;

  /** Current mood (valence-arousal stored internally). */
  mood?: Mood;
  moodValence?: number;
  moodArousal?: number;

  /** Current threat level (numeric, 0-100). */
  threat?: ThreatLevel;
  threatValue?: number;

  /** Five-dimensional cognitive profile. */
  cognitiveProfile?: Partial<CognitiveProfile>;

  /** Knowledge base: topic -> valueless fact (`knows`). */
  knowledge?: Record<string, Fact>;

  /** Valued beliefs: factId -> what this character thinks the value is (`thinks`, ADR-310 D14). */
  factBeliefs?: Record<string, ValuedBelief>;

  /** Propagation record: listenerId -> topics/factIds this character has told them (ADR-310 D17). */
  told?: Record<string, string[]>;

  /** Goals ordered by priority. */
  goals?: Goal[];

  /** Per-goal mutable pursuit state: goalId -> runtime state (ADR-310 D17). */
  goalState?: Record<string, GoalRuntimeState>;

  /** Lines this character has ready and has not said (ADR-421). Absent reads as none. */
  pendingLines?: PendingLine[];

  /** Influence effects currently applied to this character (ADR-310 D17). */
  influencesInForce?: InfluenceInForce[];

  /** Temperament bindings — static or state-bound orderings (ADR-318 D3). */
  temperaments?: TemperamentBinding[];

  /** Principle lines — `never` categories with scope/except (ADR-318 D4). */
  principles?: PrincipleDecl[];

  /** Obligation lines — compile to standing goals (ADR-318 D5). */
  obligations?: ObligationDecl[];

  /** Honor declaration — audience scope and bound face-acts (ADR-318 D7). */
  honor?: HonorDecl;

  /** Conscience pressure: curve value and band (ADR-318 D8). */
  pressure?: PressureState;

  /** Pre-story guilt seeds — topics must be held (compile-checked) (ADR-318 D8). */
  burdenedBy?: string[];

  /** The lie ledger: own claims and promises per audience (ADR-318 D9). */
  ledger?: LedgerEntry[];

  /**
   * Per-pair conversation memory (ADR-320 D4/D6/D9; adr-320 contracts §2):
   * partnerId → this holder's own view of the pair's history. Absent on
   * pre-v2 data — readers treat absence as an empty record.
   */
  conversationMemory?: Record<string, ConversationMemory>;

  /**
   * Per-pair conversation-thread state (ADR-320 D14; schema v3):
   * partnerId → thread key → this owner's cursor/status for that thread.
   * Absent on pre-v3 data — readers treat absence as an empty record.
   */
  conversationThreads?: Record<string, Record<string, ConversationThreadState>>;

  /**
   * Active conversation marker (ADR-310 D16 lifecycle rule): stamped on
   * every dialogue delivery to this character; goal pursuit is suppressed
   * while it is fresh. Decays by turn distance — never cleared in place.
   */
  activeConversation?: ActiveConversation;

  /** Set while this character has spoken during the player's command (ADR-421 D1). */
  saidDuringCommand?: SaidDuringCommand;

  /** Lucidity window configuration. */
  lucidityConfig?: LucidityConfig;

  /** Current lucidity state name (e.g., 'lucid', 'hallucinating', baseline). */
  currentLucidityState?: string;

  /** Turns remaining in current lucidity window. -1 = no active window. */
  lucidityWindowTurns?: number;

  /** Perception filter configuration. */
  perceptionFilters?: PerceptionFilterConfig;

  /** Hallucinated perceived events. */
  perceivedEvents?: Record<string, PerceivedEvent>;

  /** Custom story-defined predicates are registered at runtime, not serialized. */
}

// ---------------------------------------------------------------------------
// Conversation marker (ADR-310 D16)
// ---------------------------------------------------------------------------

/**
 * A conversation in progress with this character (ADR-310 D16): the
 * partner it is with and the turn dialogue last reached this character.
 * Freshness is computed from turn distance by the character subsystem's
 * clock seam — the marker itself is pure data and is never cleared,
 * only superseded by a later stamp.
 */
export interface ActiveConversation {
  /** The conversing actor (the player, on both dialogue surfaces). */
  partnerId: string;

  /** The turn dialogue last reached this character. */
  lastTurn: number;
}

/**
 * That a character has spoken during the player's command (ADR-421 D1): they
 * say nothing more on their own turn, and still interrupt others on it. It is
 * apart from the conversation marker because giving a held line starts no
 * pause (D4). Cleared at the end of the character tick.
 */
export interface SaidDuringCommand {
  /** The goals whose lines were said or let go, which take their next step on the next turn. */
  goalIds: string[];
}

// ---------------------------------------------------------------------------
// Predicate type
// ---------------------------------------------------------------------------

/** A predicate function that evaluates character state. */
export type CharacterPredicate = (trait: CharacterModelTrait) => boolean;

// ---------------------------------------------------------------------------
// Pending-line helpers (ADR-421)
// ---------------------------------------------------------------------------

/** True when two sources name the same goal, reaction row or thread. */
function isSameSource(a: PendingLineSource, b: PendingLineSource): boolean {
  switch (a.kind) {
    case 'goal':
      return b.kind === 'goal' && b.goalId === a.goalId;
    case 'reaction':
      return b.kind === 'reaction' && b.rowId === a.rowId && b.answer === a.answer;
    case 'thread':
      return b.kind === 'thread' && b.threadKey === a.threadKey && b.partnerId === a.partnerId;
  }
}

/** A deep copy, so a caller's literal never aliases a saved line. */
function copyPendingLine(line: PendingLine): PendingLine {
  return {
    ...line,
    source: { ...line.source },
    addressee: { ...line.addressee },
    say: { ...line.say },
    ...(line.deflection ? { deflection: { ...line.deflection } } : {}),
    ...(line.held ? { held: { ...line.held, by: [...line.held.by] } } : {}),
  };
}

// ---------------------------------------------------------------------------
// Trait implementation
// ---------------------------------------------------------------------------

/** Who answers what a person feels now. Never saved, and dropped with the instance. */
const FEELING_READERS = new WeakMap<CharacterModelTrait, FeelingReader>();

/**
 * Transient per-instance predicate registries (ADR-310 D17). A WeakMap
 * keyed by instance — never an own field — so nothing about predicates
 * ever reaches the serialized shape, and entries die with their
 * instances. Holds registrations only (platform + load-time), never
 * mutable runtime state.
 */
const PREDICATE_STORE = new WeakMap<CharacterModelTrait, Map<string, CharacterPredicate>>();

/**
 * CharacterModelTrait — rich internal state for NPCs.
 *
 * All state is stored as plain properties so JSON serialization survives.
 * Predicate functions live in a transient module-level store (never an
 * own field), lazily rebuilt — platform predicates included — on first
 * use after construction OR rehydration.
 */
export class CharacterModelTrait implements ITrait {
  static readonly type = 'characterModel' as const;
  readonly type = 'characterModel' as const;

  // -- Serialized shape version (ADR-310 D17) --
  schemaVersion: number;

  // -- Personality (fixed at creation) --
  personality: Record<string, number>;

  // -- Feelings (per target, several at once) --
  feelings: Record<string, FeelingsTowardOne>;

  // -- Mood (transient, undirected, valence-arousal internally) --
  moodValence: number;
  moodArousal: number;

  // -- Threat (situational, 0-100) --
  threatValue: number;

  // -- Cognitive profile --
  cognitiveProfile: CognitiveProfile;

  // -- Knowledge (valueless held topics) --
  knowledge: Record<string, Fact>;

  // -- Valued beliefs (ADR-310 D14): factId -> ValuedBelief --
  factBeliefs: Record<string, ValuedBelief>;

  // -- Propagation told-record (ADR-310 D17): listenerId -> topics --
  told: Record<string, string[]>;

  // -- Goals --
  goals: Goal[];

  // -- Per-goal pursuit state (ADR-310 D17): goalId -> runtime state --
  goalState: Record<string, GoalRuntimeState>;

  // -- Lines ready and not said (ADR-421) --
  // A trait restored from a save without the field lacks the property (no
  // constructor runs), so every reader tolerates undefined.
  pendingLines: PendingLine[];

  // -- Influence effects applied to this character (ADR-310 D17) --
  influencesInForce: InfluenceInForce[];

  // -- Normative layer (ADR-318) --
  temperaments: TemperamentBinding[];
  principles: PrincipleDecl[];
  obligations: ObligationDecl[];
  honor?: HonorDecl;
  pressure: PressureState;
  burdenedBy: string[];
  ledger: LedgerEntry[];

  // -- Per-pair conversation memory (ADR-320 Phase 7): partnerId → view --
  // Rehydrated pre-v2 instances may lack the property entirely (the restore
  // path is Object.assign, no constructor) — readers tolerate undefined.
  conversationMemory: Record<string, ConversationMemory>;

  // -- Per-pair thread cursors (ADR-320 D14, schema v3): partnerId → key → state --
  // The same rehydration tolerance as conversationMemory: pre-v3 instances
  // may lack the property entirely — readers tolerate undefined.
  conversationThreads: Record<string, Record<string, ConversationThreadState>>;

  // -- Conversation marker (ADR-310 D16): goal pursuit suppression --
  activeConversation?: ActiveConversation;

  // -- Spoken during the player's command (ADR-421 D1) --
  saidDuringCommand?: SaidDuringCommand;

  // -- Lucidity --
  lucidityConfig?: LucidityConfig;
  currentLucidityState: string;
  lucidityWindowTurns: number;

  // -- Perception --
  perceptionFilters?: PerceptionFilterConfig;
  perceivedEvents: Record<string, PerceivedEvent>;

  constructor(data: ICharacterModelData = {}) {
    // Schema version — absent input means pre-versioning data; stamp current.
    this.schemaVersion = CHARACTER_MODEL_SCHEMA_VERSION;

    // Personality
    this.personality = data.personality ? { ...data.personality } : {};

    // Feelings
    this.feelings = Object.fromEntries(Object.entries(data.feelings ?? {}).map(([target, held]) => [target, { ...held }]));

    // Mood — accept either word or raw axes
    if (data.moodValence !== undefined && data.moodArousal !== undefined) {
      this.moodValence = data.moodValence;
      this.moodArousal = data.moodArousal;
    } else if (data.mood) {
      const axes = MOOD_AXES[data.mood];
      this.moodValence = axes.valence;
      this.moodArousal = axes.arousal;
    } else {
      // Default: calm
      this.moodValence = MOOD_AXES.calm.valence;
      this.moodArousal = MOOD_AXES.calm.arousal;
    }

    // Threat — accept either word or raw value
    if (data.threatValue !== undefined) {
      this.threatValue = data.threatValue;
    } else if (data.threat) {
      this.threatValue = THREAT_VALUES[data.threat];
    } else {
      this.threatValue = THREAT_VALUES.safe;
    }

    // Cognitive profile
    this.cognitiveProfile = {
      ...STABLE_COGNITIVE_PROFILE,
      ...(data.cognitiveProfile ?? {}),
    };

    // Knowledge
    this.knowledge = data.knowledge ? { ...data.knowledge } : {};

    // Valued beliefs
    this.factBeliefs = data.factBeliefs ? { ...data.factBeliefs } : {};

    // Told-record
    this.told = data.told
      ? Object.fromEntries(Object.entries(data.told).map(([k, v]) => [k, [...v]]))
      : {};

    // Goals
    this.goals = data.goals ? [...data.goals] : [];

    // Goal runtime state
    this.goalState = data.goalState ? { ...data.goalState } : {};

    // Pending lines
    this.pendingLines = (data.pendingLines ?? []).map(copyPendingLine);

    // Influences in force
    this.influencesInForce = data.influencesInForce ? [...data.influencesInForce] : [];

    // Normative layer (ADR-318)
    this.temperaments = data.temperaments ? [...data.temperaments] : [];
    this.principles = data.principles ? [...data.principles] : [];
    this.obligations = data.obligations ? [...data.obligations] : [];
    this.honor = data.honor;
    this.pressure = data.pressure ? { ...data.pressure } : { value: 0, band: 'clear' };
    this.burdenedBy = data.burdenedBy ? [...data.burdenedBy] : [];
    this.ledger = data.ledger ? data.ledger.map(e => ({ ...e })) : [];

    // Per-pair conversation memory (ADR-320 Phase 7) — deep-copied so a
    // shared data literal never aliases live per-pair records.
    this.conversationMemory = data.conversationMemory
      ? Object.fromEntries(
          Object.entries(data.conversationMemory).map(([partnerId, m]) => [
            partnerId,
            { ...m, discussedTopics: [...m.discussedTopics], askedCounts: { ...m.askedCounts } },
          ]),
        )
      : {};

    // Per-pair thread cursors (ADR-320 D14, schema v3) — deep-copied so a
    // shared data literal never aliases live per-pair records.
    this.conversationThreads = data.conversationThreads
      ? Object.fromEntries(
          Object.entries(data.conversationThreads).map(([partnerId, threads]) => [
            partnerId,
            Object.fromEntries(Object.entries(threads).map(([key, t]) => [key, { ...t }])),
          ]),
        )
      : {};

    // Conversation marker (ADR-310 D16)
    this.activeConversation = data.activeConversation ? { ...data.activeConversation } : undefined;
    this.saidDuringCommand = data.saidDuringCommand ? { goalIds: [...data.saidDuringCommand.goalIds] } : undefined;

    // Lucidity
    this.lucidityConfig = data.lucidityConfig;
    this.currentLucidityState = data.currentLucidityState ?? (data.lucidityConfig?.baseline ?? 'stable');
    this.lucidityWindowTurns = data.lucidityWindowTurns ?? -1;

    // Perception
    this.perceptionFilters = data.perceptionFilters;
    this.perceivedEvents = data.perceivedEvents ? { ...data.perceivedEvents } : {};

    // Predicates are NOT initialized here: they live in the transient
    // module-level store, built lazily on first use — the rehydration path
    // (Object.create + Object.assign, no constructor) gets identical
    // platform predicates that way (ADR-310 D17: the serialized shape
    // carries data only; a restore rebuilds everything transient).
  }

  // =========================================================================
  // Personality (read-only after creation)
  // =========================================================================

  /**
   * Set personality from expression array. Typically called once at creation.
   *
   * @param exprs - Personality expressions like 'very honest', 'cowardly'
   */
  setPersonality(...exprs: PersonalityExpr[]): void {
    for (const expr of exprs) {
      const [trait, value] = parsePersonalityExpr(expr);
      this.personality[trait] = value;
    }
  }

  /**
   * Get the intensity value for a personality trait.
   *
   * @param trait - The personality trait to query
   * @returns The intensity value (0-1), or 0 if the trait is not set
   */
  getPersonality(trait: PersonalityTrait): number {
    return this.personality[trait] ?? 0;
  }

  // =========================================================================
  // Feelings: this person's own, which a plain line or a `make` gave them.
  // `FeelingBehavior` answers what they feel now, with those a condition or an
  // influence gives (ADR-423 D12). Ask it, and not these readers.
  // =========================================================================

  /**
   * Give this person one feeling toward a target, or set its strength when
   * they have it already. Their other feelings toward the target stay.
   *
   * @param target - An entity id, or `eventFeelingTarget(topic)` for an event
   * @param feeling - A feeling word like 'trusts' or 'wary of'
   * @param strength - How strong it is; `plain` when none is given
   * @returns What changed, or null when they had it at that strength
   */
  feel(target: string, feeling: FeelingWord, strength: FeelingStrength = 'plain'): FeelingChange | null {
    const held = this.feelings[target] ?? (this.feelings[target] = {});
    const from = held[feeling];
    if (from === strength) return null;
    held[feeling] = strength;
    return { target, feeling, ...(from !== undefined ? { from } : {}), to: strength };
  }

  /**
   * End one feeling toward a target. The others stay.
   *
   * @param target - The feeling's target, as `feel` takes it
   * @param feeling - The feeling to end
   * @returns What changed, or null when they did not have it
   */
  stopFeeling(target: string, feeling: FeelingWord): FeelingChange | null {
    const held = this.feelings[target];
    const from = held?.[feeling];
    if (held === undefined || from === undefined) return null;
    delete held[feeling];
    if (Object.keys(held).length === 0) delete this.feelings[target];
    return { target, feeling, from };
  }

  /**
   * End every feeling toward a target, which leaves this person neutral.
   *
   * @param target - The feelings' target, as `feel` takes it
   * @returns One change for each feeling that ended
   */
  stopAllFeelings(target: string): FeelingChange[] {
    return this.feelingsToward(target).flatMap(({ feeling }) => this.stopFeeling(target, feeling) ?? []);
  }

  /**
   * Whether this person has a feeling of their own toward a target, at any strength.
   *
   * @param target - The feeling's target, as `feel` takes it
   * @param feeling - The feeling asked about
   * @returns True when they have it
   */
  hasFeeling(target: string, feeling: FeelingWord): boolean {
    return this.feelings[target]?.[feeling] !== undefined;
  }

  /**
   * Say who answers what this person feels now, for a named condition that is
   * handed the model and no world. The world calls it for whoever has a
   * feeling with a condition, when it is registered and after each load.
   *
   * @param reader - `FeelingBehavior.of` the person
   */
  askFeelingsOf(reader: FeelingReader): void {
    FEELING_READERS.set(this, reader);
  }

  /**
   * Whether this person has a feeling now, from any source. Without a reader
   * nothing of theirs has a condition, so the model has all there is.
   */
  private feelsNow(target: string, feeling: FeelingWord): boolean {
    return FEELING_READERS.get(this)?.has(target, feeling)
      ?? (this.hasFeeling(target, feeling) || this.influencesInForce.some((record) =>
        record.target === undefined && record.status !== 'resisted'
        && record.feelings?.some((one) => one.target === target && one.feeling === feeling)));
  }

  /**
   * Every feeling of their own this person has toward a target, with its strength.
   *
   * @param target - The feelings' target, as `feel` takes it
   * @returns The feelings, or an empty list when they are neutral
   */
  feelingsToward(target: string): { feeling: FeelingWord; strength: FeelingStrength }[] {
    return Object.entries(this.feelings[target] ?? {}).map(([feeling, strength]) => ({
      feeling: feeling as FeelingWord,
      strength,
    }));
  }

  // =========================================================================
  // Mood
  // =========================================================================

  /**
   * Set mood by word. Translates to internal valence-arousal axes.
   *
   * @param word - A mood word like 'nervous' or 'cheerful'
   */
  setMood(word: Mood): void {
    const axes = MOOD_AXES[word];
    this.moodValence = axes.valence;
    this.moodArousal = axes.arousal;
  }

  /**
   * Adjust mood axes by deltas. Clamps valence to -1..1 and arousal to 0..1.
   *
   * @param valenceDelta - Change in valence
   * @param arousalDelta - Change in arousal
   */
  adjustMood(valenceDelta: number, arousalDelta: number): void {
    this.moodValence = Math.max(-1, Math.min(1, this.moodValence + valenceDelta));
    this.moodArousal = Math.max(0, Math.min(1, this.moodArousal + arousalDelta));
  }

  /**
   * Get the current mood as a word (nearest match to valence-arousal position).
   *
   * @returns The mood word
   */
  getMood(): Mood {
    return nearestMood(this.moodValence, this.moodArousal);
  }

  // =========================================================================
  // Threat
  // =========================================================================

  /**
   * Set threat level by word.
   *
   * @param level - A threat level word
   */
  setThreat(level: ThreatLevel): void {
    this.threatValue = THREAT_VALUES[level];
  }

  /**
   * Adjust threat level by a numeric delta. Clamps to 0..100.
   *
   * @param delta - Amount to add (positive = more threatened)
   */
  adjustThreat(delta: number): void {
    this.threatValue = Math.max(0, Math.min(100, this.threatValue + delta));
  }

  /**
   * Get the current threat level as a word.
   *
   * @returns The threat level word
   */
  getThreat(): ThreatLevel {
    return valueToThreat(this.threatValue);
  }

  // =========================================================================
  // Effective state (ADR-310 D8 — influence overlay)
  // =========================================================================

  /**
   * In-force influence records that overlay this character's own state:
   * homed here for the owner (no explicit target) and not resisted.
   */
  private overlayRecords(): InfluenceInForce[] {
    return this.influencesInForce.filter(
      e => e.target === undefined && e.status !== 'resisted',
    );
  }

  /**
   * The mood observable behavior should read: the base mood masked by the
   * latest-applied in-force influence effect that carries a mood word.
   * Influences never write to the base axes — decay and transitions keep
   * sole ownership of those — so expiry is instant unmasking.
   *
   * @returns The effective mood word
   */
  getEffectiveMood(): Mood {
    let masked: Mood | undefined;
    let maskedTurn = -Infinity;
    for (const e of this.overlayRecords()) {
      const word = e.effect.mood;
      if (word && word in MOOD_AXES && e.appliedAtTurn >= maskedTurn) {
        masked = word as Mood;
        maskedTurn = e.appliedAtTurn;
      }
    }
    return masked ?? this.getMood();
  }

  /**
   * The threat value observable behavior should read: the base value floored
   * at the highest in-force influence threat word (a menace can raise felt
   * threat, never lower it — masking would let 'wary' calm a cornered NPC).
   *
   * @returns The effective threat value (0..100)
   */
  getEffectiveThreatValue(): number {
    let value = this.threatValue;
    for (const e of this.overlayRecords()) {
      const word = e.effect.threat;
      if (word && word in THREAT_VALUES) {
        value = Math.max(value, THREAT_VALUES[word as ThreatLevel]);
      }
    }
    return value;
  }

  /**
   * The effective threat level as a word (see getEffectiveThreatValue).
   *
   * @returns The effective threat level word
   */
  getEffectiveThreat(): ThreatLevel {
    return valueToThreat(this.getEffectiveThreatValue());
  }

  // =========================================================================
  // Knowledge
  // =========================================================================

  /**
   * Add or update a fact in the NPC's knowledge base.
   *
   * @param topic - The topic this fact is about
   * @param source - How the NPC learned this fact
   * @param confidence - How confident the NPC is
   * @param turn - The turn number when the fact was learned
   * @param resistance - Optional resistance to counter-evidence (the fold of
   *   the retired standalone belief map, ADR-310 D14)
   */
  addFact(topic: string, source: FactSource, confidence: ConfidenceWord, turn: number,
    resistance?: ResistanceMode): void {
    this.knowledge[topic] = resistance
      ? { source, confidence, turnLearned: turn, resistance }
      : { source, confidence, turnLearned: turn };
  }

  /**
   * Check whether the NPC knows about a topic.
   *
   * @param topic - The topic to check
   * @returns True if the NPC has any fact about this topic
   */
  knows(topic: string): boolean {
    return topic in this.knowledge;
  }

  /**
   * Get a fact from the knowledge base.
   *
   * @param topic - The topic to query
   * @returns The fact, or undefined if unknown
   */
  getFact(topic: string): Fact | undefined {
    return this.knowledge[topic];
  }

  // =========================================================================
  // Valued beliefs (ADR-310 D14)
  // =========================================================================

  /**
   * Set what this character thinks a declared fact's value is (`thinks`).
   * Overwrites any prior belief about the same fact — a belief that changes
   * its mind is the point of the value slot.
   *
   * @param factId - The fact declaration's id
   * @param belief - Value, confidence, source, turn, and resistance
   */
  setFactBelief(factId: string, belief: ValuedBelief): void {
    this.factBeliefs[factId] = { ...belief };
  }

  /**
   * Check whether this character holds a valued belief about a fact.
   *
   * @param factId - The fact declaration's id
   * @returns True if a belief exists
   */
  hasFactBelief(factId: string): boolean {
    return factId in this.factBeliefs;
  }

  /**
   * Get this character's valued belief about a fact.
   *
   * @param factId - The fact declaration's id
   * @returns The belief, or undefined
   */
  getFactBelief(factId: string): ValuedBelief | undefined {
    return this.factBeliefs[factId];
  }

  // =========================================================================
  // Told-record (ADR-310 D10/D17)
  // =========================================================================

  /**
   * Check whether this character has already told a listener about a topic.
   *
   * @param listenerId - The listener entity id
   * @param topic - Topic or factId
   * @returns True if already told
   */
  hasTold(listenerId: string, topic: string): boolean {
    return this.told[listenerId]?.includes(topic) ?? false;
  }

  /**
   * Record that this character told a listener about a topic. Idempotent.
   *
   * @param listenerId - The listener entity id
   * @param topic - Topic or factId
   */
  recordTold(listenerId: string, topic: string): void {
    const topics = this.told[listenerId] ?? (this.told[listenerId] = []);
    if (!topics.includes(topic)) topics.push(topic);
  }

  // =========================================================================
  // Goal runtime state (ADR-310 D17)
  // =========================================================================

  /**
   * Get the mutable pursuit state for a goal, defaulting to step zero.
   *
   * @param goalId - Goal identifier
   * @returns The runtime state (a live reference; mutations persist)
   */
  getGoalState(goalId: string): GoalRuntimeState {
    return this.goalState[goalId]
      ?? (this.goalState[goalId] = { active: false, currentStep: 0, paused: false, interrupted: false });
  }

  // =========================================================================
  // Pending lines (ADR-421)
  // =========================================================================

  /**
   * The line pending from a source.
   *
   * @param source - The line's source
   * @returns The stored line, or undefined when none is pending from it
   */
  pendingLineFrom(source: PendingLineSource): PendingLine | undefined {
    return this.pendingLines?.find((line) => isSameSource(line.source, source));
  }

  /**
   * Keep a line this character has ready and has not said. It replaces a line
   * already pending from the same source. If that line was held and the new
   * one says nothing about it, the new one is held in its place, so a
   * reaction that fires again while its line is held stays interrupted.
   *
   * @param line - The line to keep (copied)
   */
  putPendingLine(line: PendingLine): void {
    const lines = (this.pendingLines ??= []);
    const next = copyPendingLine(line);
    const at = lines.findIndex((existing) => isSameSource(existing.source, line.source));
    if (at < 0) {
      lines.push(next);
      return;
    }
    const held = next.held ?? lines[at].held;
    lines[at] = held ? { ...next, held } : next;
  }

  /**
   * Hold a pending line back because someone interrupted this character. A
   * line that is already held keeps the turn it was first held and the record
   * of its cut-in phrase, and takes the new interrupters.
   *
   * @param source - The line's source
   * @param hold - Who interrupted, on which turn, and whether a cut-in phrase was said for it
   * @throws Error when no line is pending from the source, or nobody is named as interrupting
   */
  holdLine(source: PendingLineSource, hold: { by: readonly string[]; turn: number; cutInSaid: boolean }): void {
    const line = this.pendingLineFrom(source);
    if (!line) throw new Error(`holdLine: no line is pending from ${JSON.stringify(source)}`);
    if (hold.by.length === 0) throw new Error('holdLine: a held line needs someone who interrupted it');
    line.held = {
      by: [...hold.by],
      sinceTurn: line.held?.sinceTurn ?? hold.turn,
      cutInSaid: (line.held?.cutInSaid ?? false) || hold.cutInSaid,
    };
  }

  /**
   * Stop holding a line back. The line stays pending.
   *
   * @param source - The line's source
   * @returns True when the line was held
   */
  releaseLine(source: PendingLineSource): boolean {
    const line = this.pendingLineFrom(source);
    if (!line?.held) return false;
    delete line.held;
    return true;
  }

  /**
   * Remove a pending line, because it was said or because it never will be.
   *
   * @param source - The line's source
   * @returns True when a line was pending from the source
   */
  dropLine(source: PendingLineSource): boolean {
    const line = this.pendingLineFrom(source);
    if (!line) return false;
    this.pendingLines = this.pendingLines.filter((other) => other !== line);
    return true;
  }

  /**
   * The lines held back because someone interrupted this character. A line
   * that only waits behind another of their own is not among them.
   *
   * @returns The held lines, in the order they became pending
   */
  heldLines(): readonly PendingLine[] {
    return (this.pendingLines ?? []).filter((line) => line.held !== undefined);
  }

  // =========================================================================
  // Influences in force (ADR-310 D17)
  // =========================================================================

  /**
   * Record an influence effect applied to this character.
   *
   * @param effect - The effect record (influencer, mutations, duration)
   */
  addInfluenceInForce(effect: InfluenceInForce): void {
    this.influencesInForce.push({ ...effect });
  }

  // =========================================================================
  // Normative layer (ADR-318)
  // =========================================================================

  /**
   * Resolve the live temperament binding for the current entity states.
   * A state-bound binding wins over an unconditional one; two live bindings
   * at the same specificity is a compile-time diagnostic, so runtime takes
   * the first (D3).
   *
   * @param activeStates - The owner entity's current state names
   * @returns The live binding's temperament name, or undefined
   */
  activeTemperament(activeStates: readonly string[]): string | undefined {
    const bound = this.temperaments.find(t => t.while !== undefined && activeStates.includes(t.while));
    if (bound) return bound.name;
    return this.temperaments.find(t => t.while === undefined)?.name;
  }

  /**
   * Set conscience pressure. Band computation is runtime-owned (the curve
   * lives in @sharpee/character); the trait stores both so a restore
   * needs no recomputation (ADR-318 D12).
   *
   * @param value - The curve value (>= 0)
   * @param band - The derived band
   */
  setPressure(value: number, band: PressureBand): void {
    this.pressure.value = Math.max(0, value);
    this.pressure.band = band;
  }

  /**
   * Append a ledger entry (a claim or promise minted this turn, ADR-318 D9).
   *
   * @param entry - The entry to mint
   */
  mintLedgerEntry(entry: LedgerEntry): void {
    this.ledger.push({ ...entry });
  }

  /**
   * Get the active pin for an audience and fact: the most recent pinned
   * claim, which the dialogue selector must hold consistent (ADR-318 D9).
   *
   * @param audience - The audience entity id
   * @param factId - The fact the claim is about
   * @returns The pinned entry, or undefined
   */
  getActivePin(audience: string, factId: string): LedgerEntry | undefined {
    for (let i = this.ledger.length - 1; i >= 0; i--) {
      const e = this.ledger[i];
      if (e.pinned && e.kind === 'claim' && e.audience === audience && e.factId === factId) {
        return e;
      }
    }
    return undefined;
  }

  /**
   * Release ledger pins (ADR-318 D9; seam-3 per-audience ruling
   * 2026-08-16). Release is per (audience, fact): a pin dies when its own
   * audience gets the truth — told or caught — or on an authored break,
   * for which this method IS the surface (TS stories and event handlers;
   * no Chord statement until a story needs one). Discharge drains the
   * curve, never the ledger. With no filter, every pin releases — the
   * whole-performance collapse an author invokes deliberately.
   *
   * @param filter - Optional audience and/or fact to narrow the release
   */
  unpinLedger(filter: { audience?: string; factId?: string } = {}): void {
    for (const e of this.ledger) {
      if (filter.audience !== undefined && e.audience !== filter.audience) continue;
      if (filter.factId !== undefined && e.factId !== filter.factId) continue;
      e.pinned = false;
    }
  }

  // =========================================================================
  // Goals
  // =========================================================================

  /**
   * Add a goal with priority. Higher priority = more important.
   *
   * @param id - Goal identifier
   * @param priority - Numeric priority (higher = more important)
   */
  addGoal(id: string, priority: number): void {
    const existing = this.goals.findIndex(g => g.id === id);
    if (existing >= 0) {
      this.goals[existing].priority = priority;
    } else {
      this.goals.push({ id, priority });
    }
    this.goals.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Remove a goal by id.
   *
   * @param id - Goal identifier to remove
   */
  removeGoal(id: string): void {
    this.goals = this.goals.filter(g => g.id !== id);
  }

  /**
   * Get the highest-priority goal, or undefined if none.
   *
   * @returns The top goal, or undefined
   */
  getTopGoal(): Goal | undefined {
    return this.goals[0];
  }

  /**
   * Check whether the NPC has a specific goal.
   *
   * @param id - Goal identifier to check
   * @returns True if the goal exists
   */
  hasGoal(id: string): boolean {
    return this.goals.some(g => g.id === id);
  }

  /**
   * Update the priority of an existing goal.
   *
   * @param id - Goal identifier
   * @param priority - New priority value
   */
  updateGoalPriority(id: string, priority: number): void {
    const goal = this.goals.find(g => g.id === id);
    if (goal) {
      goal.priority = priority;
      this.goals.sort((a, b) => b.priority - a.priority);
    }
  }

  // =========================================================================
  // Lucidity
  // =========================================================================

  /**
   * Transition to a new lucidity state.
   *
   * @param state - The target lucidity state name
   * @param windowTurns - How many turns this window lasts (-1 = indefinite)
   */
  enterLucidityState(state: string, windowTurns: number = -1): void {
    this.currentLucidityState = state;
    this.lucidityWindowTurns = windowTurns;
  }

  /**
   * Decay the lucidity window by one turn. Returns to baseline when expired.
   *
   * @returns True if the window expired and baseline was restored
   */
  decayLucidity(): boolean {
    if (this.lucidityWindowTurns <= 0) return false;
    this.lucidityWindowTurns--;
    if (this.lucidityWindowTurns === 0) {
      this.currentLucidityState = this.lucidityConfig?.baseline ?? 'stable';
      this.lucidityWindowTurns = -1;
      return true;
    }
    return false;
  }

  // =========================================================================
  // Predicates
  // =========================================================================

  /**
   * This instance's predicate registry — transient, never serialized.
   * Lazily built (platform predicates included) on first use, so a
   * rehydrated instance (Object.create path, no constructor) behaves
   * identically to a constructed one. Functions cannot ride a save;
   * anything here is platform- or load-time-registered by definition.
   */
  private predicateMap(): Map<string, CharacterPredicate> {
    let map = PREDICATE_STORE.get(this);
    if (!map) {
      map = new Map();
      PREDICATE_STORE.set(this, map);
      this.registerPlatformPredicates();
    }
    return map;
  }

  /**
   * Register a named predicate function.
   *
   * @param name - Predicate name (e.g., 'trusts player', 'threatened')
   * @param fn - Function that evaluates against this trait's state
   */
  registerPredicate(name: string, fn: CharacterPredicate): void {
    this.predicateMap().set(name, fn);
  }

  /**
   * Evaluate a named predicate against current state.
   * Supports 'not X' negation.
   *
   * @param predicate - The predicate name to evaluate
   * @returns True if the predicate is satisfied
   * @throws Error if the predicate is not registered
   */
  evaluate(predicate: string): boolean {
    // Handle negation
    if (predicate.startsWith('not ')) {
      const inner = predicate.slice(4);
      return !this.evaluate(inner);
    }

    const fn = this.predicateMap().get(predicate);
    if (!fn) {
      throw new Error(`Unknown character predicate: '${predicate}'`);
    }
    return fn(this);
  }

  /**
   * Check if a predicate is registered.
   *
   * @param name - Predicate name
   * @returns True if registered
   */
  hasPredicate(name: string): boolean {
    return this.predicateMap().has(name);
  }

  // =========================================================================
  // Platform predicates
  // =========================================================================

  /** Register all built-in predicates defined by ADR-141. */
  private registerPlatformPredicates(): void {
    // --- Feelings toward the player ---
    this.registerPredicate('trusts player', (t) => t.feelsNow('player', 'trusts'));
    this.registerPredicate('dislikes player', (t) => t.feelsNow('player', 'dislikes'));
    this.registerPredicate('likes player', (t) => t.feelsNow('player', 'likes'));

    // --- Threat (>= thresholds match THREAT_VALUES so word and predicate align;
    //     effective value so in-force influences are observable, ADR-310 D8) ---
    this.registerPredicate('safe', (t) => t.getEffectiveThreatValue() <= 10);
    this.registerPredicate('threatened', (t) => t.getEffectiveThreatValue() >= THREAT_VALUES.threatened);
    this.registerPredicate('cornered', (t) => t.getEffectiveThreatValue() >= THREAT_VALUES.cornered);

    // --- Personality ---
    for (const word of ['cowardly', 'honest', 'loyal', 'cunning', 'paranoid', 'cruel',
      'curious', 'stubborn', 'generous', 'vain', 'devout', 'impulsive',
      'remorseful', 'untroubled'] as const) {
      this.registerPredicate(word, (t) => t.getPersonality(word) > 0.4);
    }

    // --- Mood (effective mood so in-force influences are observable, ADR-310 D8) ---
    for (const mood of ['calm', 'content', 'cheerful', 'nervous', 'anxious', 'panicked',
      'angry', 'furious', 'sad', 'grieving', 'suspicious', 'confused', 'resigned'] as const) {
      this.registerPredicate(mood, (t) => t.getEffectiveMood() === mood);
    }

    // --- Conscience pressure bands (ADR-318 D8: gate exactly as mood words do) ---
    for (const band of ['clear', 'burdened', 'breaking'] as const) {
      this.registerPredicate(band, (t) => t.pressure.band === band);
    }

    // --- A line held back because someone interrupted them (ADR-421 D6) ---
    this.registerPredicate('interrupted', (t) => t.heldLines().length > 0);

    // --- Cognitive state ---
    this.registerPredicate('lucid', (t) =>
      t.currentLucidityState === 'lucid' || t.currentLucidityState === 'stable');
    this.registerPredicate('hallucinating', (t) =>
      t.cognitiveProfile.perception === 'augmented' && t.currentLucidityState !== 'lucid');
    this.registerPredicate('fragmented', (t) =>
      t.cognitiveProfile.coherence === 'fragmented');
    this.registerPredicate('dissociative', (t) =>
      t.cognitiveProfile.selfModel === 'fractured');
    this.registerPredicate('belief resistant', (t) =>
      t.cognitiveProfile.beliefFormation === 'resistant');
  }
}
