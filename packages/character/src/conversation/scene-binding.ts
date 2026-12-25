/**
 * The world's scene runtime (ADR-320 D4/D7/D10; Phase 6 design §1 seam B)
 *
 * Implements `SceneRuntimeBinding` over the Phase 5 scene runtime and
 * registers it per world (idempotent last-wins; re-register on every
 * story load) so stdlib's conversation actions can drive scene lifecycle
 * across the package boundary. Floor bids are built here from
 * disposition-under-circumstance (D7): a runtime-owned propensity curve
 * over the closed personality words, damped by fear and paranoia,
 * compelled by the `breaking` pressure band — numbers never reach Chord,
 * and every threshold is revisable freely. Authored initiative rows
 * arrive through the registrar's `authoredFor` callback (the loader's,
 * Phase 7) and always beat disposition (D7 most-specific-wins).
 *
 * Public interface: SceneBindingOptions, createTraitMemoryAccess,
 *   createSceneRuntimeBinding, registerCharacterScenes.
 * Owner context: @sharpee/character / conversation
 */

import {
  type SceneStrength,
  WorldModel,
  TraitType,
  CharacterModelTrait,
  sceneOf,
  type SceneRuntimeBinding,
  type SceneOccasion,
  type FloorBid,
  type FloorDecision,
  type ForceReading,
  type InitiativeSeizure,
  type InterruptionOutcome,
  type SceneWireEvent,
} from '@sharpee/world-model';
import type { VolumeTier } from '@sharpee/if-domain';
import { openScene, recordSceneMove, applySceneDirectives, closeScene, type PartingLine } from './scene-runtime.js';
import { activeThreadFor } from './thread-runtime.js';
import { scoreFloor, sceneGrip, resolveInterruption, strongerStrength } from './scene-scoring.js';
import type { ConversationMemoryAccess } from './conversation-memory.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';
import { createAsking } from './give-line.js';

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

/** Registrar-supplied hooks for the binding. */
export interface SceneBindingOptions {
  /**
   * The authored-initiative answer for a participant at an occasion (D7
   * most-specific-wins) — the loader binds compiled `define initiative`
   * rows here (Phase 7). Absent = disposition alone decides.
   */
  authoredFor?: (
    participantId: string,
    occasion: SceneOccasion,
    witnessedAction?: string,
  ) => 'forces' | 'suppresses' | undefined;

  /**
   * The characters' phase registry: with it, the player can ask for a held
   * line (ADR-421 D5). Absent = a held line is only said on its speaker's turn.
   */
  registry?: CharacterPhaseRegistry;

  /**
   * The manner beat a character's answer is given with (ADR-320 D5), advanced
   * by one for each answer. Absent = none.
   */
  mannerBeatOf?: (speakerId: string, askerId: string) => string | undefined;

  /** How loudly a character says a line (ADR-401 D6). Absent = `normal`. */
  loudnessOf?: (speakerId: string) => VolumeTier;

  /**
   * The params a character's own line is printed with (GH #1031, #1028); the
   * loader reads them from the phrase. Absent = the speaker alone.
   */
  lineParams?: (speakerId: string, messageId: string) => Record<string, unknown>;

  /**
   * Run an authored initiative seizure (ADR-320 D7; Phase 8) — the loader
   * binds compiled `define initiative` row BODIES here: a forcing row's
   * body executes (occurrence keys, pins, claims — the serve-path rules)
   * and the seizure's line comes back for the observability surface.
   * Absent = authored occasions never run (builder-authored stories).
   */
  seizeInitiative?: (
    participantId: string,
    occasion: SceneOccasion,
    witnessedAction?: string,
    audienceId?: string,
  ) => InitiativeSeizure | undefined;

  /** Pure probe for `seizeInitiative` (ADR-421 D7): the priority of a row that would answer with a line. */
  reactionReady?: SceneRuntimeBinding['reactionReady'];

  /** Choose again what a row's or a beat's waiting line says (ADR-421 D4). Absent = its own phrase. */
  chooseLine?: SceneRuntimeBinding['chooseLine'];

  /**
   * What a line says at the moment it is said (ADR-421 D4). Absent = the
   * chosen phrase, with the speaker alone (builder-authored stories).
   */
  sayPendingLine?: SceneRuntimeBinding['sayPendingLine'];

  /**
   * Run a thread's next part (ADR-320 D14, ADR-421 D4) — the loader binds
   * compiled `define conversation` blocks here. Absent = no threads
   * declared (the tick's thread step no-ops, the D2 cost leg).
   */
  runBeat?: SceneRuntimeBinding['runBeat'];

  /** Move a thread past the part that has run. Present with `runBeat`. */
  advanceThread?: SceneRuntimeBinding['advanceThread'];

  /**
   * Pure probe for `runBeat`: the thread's priority when its owner has a
   * part to run toward this partner now — must not mutate.
   */
  threadTurnReady?: SceneRuntimeBinding['threadTurnReady'];

  /**
   * The declared strength of one thread (ADR-320 D10a, 2026-09-02): the
   * loader reads `define conversation …, <strength>` here so an intrusion
   * meets a thread-aware grip — a `blocking` thread holds (D14). Absent
   * or undefined = `passive`, today's reading.
   */
  activeThreadStrength?: (
    ownerId: string,
    partnerId: string,
    threadKey: string,
  ) => SceneStrength | undefined;

  /**
   * The parting-line deliverer (ADR-320 D10a): consulted by every
   * park-on-close path so a parked thread's `on parting` renders wherever
   * the park happens. Absent = parks render nothing (builder stories).
   */
  partingLine?: PartingLine;
}

// -- The speak-propensity curve (runtime-owned; D7) -------------------------
//
// Baseline propensity from the closed personality words: impulsive
// interjects at any excuse, curious engages, vain wants to be heard.
// Fear (threat or high-arousal negative mood — the arbiter's own fear
// formula) and paranoia damp it; the `breaking` band compels speech
// regardless (D7: "fearful suppresses, breaking compels").

const CURIOUS_WEIGHT = 0.7;
const VAIN_WEIGHT = 0.5;
const PARANOIA_DAMP = 0.6;
const BREAKING_INTENSITY = 0.7;

/** One participant's disposition-under-circumstance readings (D7). */
function speakReadings(trait: CharacterModelTrait): ForceReading[] {
  const candidates: Array<[string, number]> = [
    ['personality:impulsive', trait.getPersonality('impulsive')],
    ['personality:curious', CURIOUS_WEIGHT * trait.getPersonality('curious')],
    ['personality:vain', VAIN_WEIGHT * trait.getPersonality('vain')],
  ];
  let feed = candidates[0][0];
  let propensity = candidates[0][1];
  for (const [candidateFeed, value] of candidates) {
    if (value > propensity) {
      feed = candidateFeed;
      propensity = value;
    }
  }

  const threatFear = trait.threatValue / 100;
  const moodFear = trait.moodValence < 0 ? trait.moodArousal * -trait.moodValence : 0;
  const damp = Math.max(threatFear, moodFear, PARANOIA_DAMP * trait.getPersonality('paranoid'));
  const net = propensity * (1 - Math.min(1, damp));

  const readings: ForceReading[] = [
    { force: 'desire', intensity: net, live: net > 0, feed },
  ];
  if (trait.pressure.band === 'breaking') {
    readings.push({
      force: 'duty',
      intensity: BREAKING_INTENSITY,
      live: true,
      feed: 'pressure:breaking',
    });
  }
  return readings;
}

/**
 * Build the world's scene runtime over the Phase 5 machinery.
 *
 * @param world - The world the binding serves (closed over, like the selector)
 * @param memory - The per-pair conversation-memory home
 * @param options - Registrar hooks (authored initiative)
 * @returns The binding to register
 */
export function createSceneRuntimeBinding(
  world: WorldModel,
  memory: ConversationMemoryAccess,
  options: SceneBindingOptions = {},
): SceneRuntimeBinding {
  /** What a conversation answers someone who would break into it. Changes nothing. */
  const outcomeOf = (sceneId: string, interrupterId: string, worldAct = false): InterruptionOutcome => {
    const scene = sceneOf(world, sceneId);
    if (!scene) return 'yields';

    // Grip: innermost authored strength wins; nothing authored derives
    // `passive` (blocking is never derived — Phase 5's rule). ADR-320
    // D10a (2026-09-02): the grip is thread-aware — every ACTIVE thread
    // between the participants raises it to its declared strength, so
    // a `blocking` thread holds against an interjection (D14).
    let grip = sceneGrip(scene);
    for (const holderId of scene.participantIds) {
      for (const partnerId of scene.participantIds) {
        if (holderId === partnerId) continue;
        const active = activeThreadFor(world, holderId, partnerId);
        if (!active) continue;
        grip = strongerStrength(
          grip,
          options.activeThreadStrength?.(holderId, partnerId, active.threadKey) ?? 'passive',
        );
      }
    }
    return resolveInterruption(
      {
        sceneId,
        interrupterId,
        bid: {
          participantId: interrupterId,
          occasion: { kind: 'open-floor', sceneId },
          readings: [],
        },
        worldAct,
      },
      grip,
    );
  };

  return {
    openScene: (participantIds, openedBy) => openScene(world, { participantIds, openedBy }),

    recordMove: (sceneId) => recordSceneMove(world, sceneId),

    applyDirectives: (sceneId, directives) =>
      applySceneDirectives(world, sceneId, directives, memory, options.partingLine),

    floorWinnerFor: (sceneId, occasion): FloorDecision => {
      const scene = sceneOf(world, sceneId);
      if (!scene) return { winnerId: null, bids: [] };

      const playerId = world.playerCharacter.id;
      const bids: FloorBid[] = [];
      for (const participantId of scene.participantIds) {
        // The player speaks by typed command, never by floor selection;
        // unmodeled participants carry no disposition to bid with.
        if (participantId === playerId) continue;
        const trait = world.getEntity(participantId)?.get(TraitType.CHARACTER_MODEL) as
          | CharacterModelTrait
          | undefined;
        if (!trait) continue;

        const authored = options.authoredFor?.(participantId, occasion);
        bids.push({
          participantId,
          occasion,
          readings: speakReadings(trait),
          ...(authored !== undefined ? { authored } : {}),
        });
      }
      return scoreFloor(bids);
    },

    resolveIntrusion: (
      sceneId,
      interrupterId,
      worldAct,
    ): { outcome: InterruptionOutcome; wireEvents: SceneWireEvent[] } => {
      if (!sceneOf(world, sceneId)) return { outcome: 'yields', wireEvents: [] };
      const outcome = outcomeOf(sceneId, interrupterId, worldAct);

      const wireEvents: SceneWireEvent[] = [
        { kind: 'interruption', sceneId, interrupterId, outcome },
      ];
      if (outcome !== 'blocks') {
        // D10: the scene lets go — closed on the exit boundary, memory
        // folded like any close. `protests` closes too (protest-then-yield);
        // the outcome word on the wire carries the protest for rendering
        // and authored reactions.
        wireEvents.push(...closeScene(world, sceneId, 'exit', memory, options.partingLine));
      }
      return { outcome, wireEvents };
    },

    ...(options.registry
      ? createAsking(world, { registry: options.registry, outcomeOf, ...(options.mannerBeatOf ? { mannerBeatOf: options.mannerBeatOf } : {}) })
      : {}),
    ...(options.loudnessOf ? { loudnessOf: options.loudnessOf } : {}),
    ...(options.lineParams ? { lineParams: options.lineParams } : {}),
    ...(options.reactionReady ? { reactionReady: options.reactionReady } : {}),
    ...(options.chooseLine ? { chooseLine: options.chooseLine } : {}),
    ...(options.sayPendingLine ? { sayPendingLine: options.sayPendingLine } : {}),
    ...(options.runBeat ? { runBeat: options.runBeat } : {}),
    ...(options.advanceThread ? { advanceThread: options.advanceThread } : {}),
    ...(options.threadTurnReady ? { threadTurnReady: options.threadTurnReady } : {}),

    ...(options.seizeInitiative
      ? {
          seizeInitiative: (
            participantId: string,
            occasion: SceneOccasion,
            witnessedAction?: string,
            audienceId?: string,
          ) => options.seizeInitiative!(participantId, occasion, witnessedAction, audienceId),
        }
      : {}),

    ...(options.partingLine
      ? {
          partingLine: (ownerId: string, partnerId: string, threadKey: string) =>
            options.partingLine!(ownerId, partnerId, threadKey),
        }
      : {}),
  };
}

/**
 * Register the scene runtime on a world (idempotent last-wins, per-world;
 * re-register on every story load).
 *
 * @param world - The world whose conversation actions should drive it
 * @param memory - The per-pair conversation-memory home
 * @param options - Registrar hooks (authored initiative)
 */
export function registerCharacterScenes(
  world: WorldModel,
  memory: ConversationMemoryAccess,
  options: SceneBindingOptions = {},
): void {
  world.registerSceneRuntime(createSceneRuntimeBinding(world, memory, options));
}
