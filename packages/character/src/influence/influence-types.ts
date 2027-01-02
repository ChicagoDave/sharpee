/**
 * NPC influence types (ADR-146)
 *
 * Type definitions for the influence system: influence definitions,
 * resistance definitions, effect tracking, and evaluation results.
 *
 * Public interface: All exported types.
 * Owner context: @sharpee/character / influence
 */

import type { GivenFeeling } from '@sharpee/world-model';
import type { AuthoredCondition } from '../authored-condition.js';

// ---------------------------------------------------------------------------
// Influence mode and range
// ---------------------------------------------------------------------------

/**
 * How the influence is exerted.
 * - passive: automatically when conditions are met (proximity, same room)
 * - active: deliberately as part of NPC behavior or goal pursuit
 */
export type InfluenceMode = 'passive' | 'active';

/** All influence modes, for vocabulary export and iteration (ADR-310 D9). */
export const INFLUENCE_MODES: readonly InfluenceMode[] = ['passive', 'active'];

/**
 * Who the influence affects.
 * - proximity: target must be in the same room
 * - targeted: influencer selects a specific target (used with active mode)
 * - room: affects all entities in the room (aura)
 */
export type InfluenceRange = 'proximity' | 'targeted' | 'room';

/** All influence ranges, for vocabulary export and iteration (ADR-310 D9). */
export const INFLUENCE_RANGES: readonly InfluenceRange[] = ['proximity', 'targeted', 'room'];

/**
 * How long the effect lasts.
 * - 'while present': clears when influencer leaves the room (default for passive)
 * - 'momentary': lasts one turn (default for active)
 * - 'lingering': persists for author-defined turns or until a condition clears it
 */
export type InfluenceDuration = 'while present' | 'momentary' | 'lingering';

// ---------------------------------------------------------------------------
// Effect
// ---------------------------------------------------------------------------

/**
 * Character state mutations caused by influence.
 * Keys map to ADR-141 vocabulary: mood, threat, focus, propagation, disposition.
 */
export interface InfluenceEffect {
  /** ADR-141 mood state. */
  mood?: string;

  /** ADR-141 threat level. */
  threat?: string;

  /** PC or NPC ability to pursue current activity. */
  focus?: string;

  /** ADR-144 propagation tendency override. */
  propagation?: string;

  /** ADR-141 disposition toward a specific entity. */
  disposition?: Record<string, string>;
}

// ---------------------------------------------------------------------------
// Schedule
// ---------------------------------------------------------------------------

/** Conditions for when a passive influence is exerted. */
export interface InfluenceSchedule {
  /** Predicate conditions that must be satisfied. */
  when: string[];
}

// ---------------------------------------------------------------------------
// Influence definition
// ---------------------------------------------------------------------------

/** Author-defined influence on the exerting NPC. */
export interface InfluenceDef {
  /** Author-invented influence name (e.g., 'seduction', 'intimidation'). */
  name: string;

  /** How the influence is exerted. */
  mode: InfluenceMode;

  /** Who the influence affects. */
  range: InfluenceRange;

  /** State mutations applied to affected targets. */
  effect: InfluenceEffect;

  /** The feelings it gives everybody it is on, for as long as it is (ADR-423 D12). */
  feelings?: GivenFeeling[];

  /** How long the effect lasts. */
  duration: InfluenceDuration;

  /** Message ID when the target is affected (player witnesses). */
  witnessed?: string;

  /** Message ID when the target resists. */
  resisted?: string;

  /**
   * Message ID when the effect expires (separation or duration lapse) with
   * the expiring target at the player's location. Opt-in release line —
   * absent means expiry stays silent (David's ruling 2026-08-16).
   */
  expired?: string;

  /**
   * The influence holds only while this does (ADR-423 change 33): predicate
   * names that must all hold for the exerter, or a compiled condition. When
   * it stops, the influence ends for everybody it is on.
   */
  while?: AuthoredCondition;
  /** Optional scheduling conditions (for passive mode). */
  schedule?: InfluenceSchedule;

  /** Message ID when PC tries to act while under this influence. */
  onPlayerAction?: string;

  /** Number of turns for lingering duration. */
  lingeringTurns?: number;

  /** Predicate condition to clear lingering effect. */
  lingeringClearCondition?: string;
}

// ---------------------------------------------------------------------------
// Resistance definition
// ---------------------------------------------------------------------------

/** Author-defined resistance on the target NPC. */
export interface ResistanceDef {
  /** The influence name this entity resists. */
  influenceName: string;

  /**
   * Conditions under which resistance fails (target becomes vulnerable).
   * Uses the same predicate system as ADR-141/142.
   */
  except?: string[];
}

// The ActiveInfluenceEffect service-side record is retired (ADR-310 D17):
// effects in force are now `InfluenceInForce` records from
// @sharpee/world-model, riding the target's trait (or the exerter's, for
// targets with no character model — the player).

// ---------------------------------------------------------------------------
// Evaluation results
// ---------------------------------------------------------------------------

/** Result of evaluating one influence against one target. */
export type InfluenceResult =
  | {
      status: 'applied';
      influenceName: string;
      influencerId: string;
      targetId: string;
      effect: InfluenceEffect;
      witnessed?: string;
    }
  | {
      status: 'resisted';
      influenceName: string;
      influencerId: string;
      targetId: string;
      resisted?: string;
    }
  | {
      status: 'skipped';
      reason: string;
    };

/** One target's outcome within a passive exertion. */
export interface InfluenceTargetOutcome {
  /** The target entity id. */
  targetId: string;

  /** Whether the influence took hold on this target or was resisted. */
  status: 'applied' | 'resisted';
}

/**
 * Result of one passive influence exertion in a room (ADR-310 D8).
 *
 * The exertion is one fact — its `witnessed` phrase, effect, and message
 * ids exist exactly once here — while per-target outcomes nest inside.
 * This shape is what makes duplicate witnessed events unrepresentable.
 */
export type PassiveInfluenceExertion =
  | {
      status: 'exerted';
      influenceName: string;
      influencerId: string;
      effect: InfluenceEffect;
      witnessed?: string;
      resisted?: string;
      targets: InfluenceTargetOutcome[];
    }
  | {
      status: 'skipped';
      reason: string;
    };
