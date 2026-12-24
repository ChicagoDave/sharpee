/**
 * Actor turn phase (ADR-070, ADR-120; ADR-328 D5).
 *
 * The engine-owned phase in which non-player actors act. It leads the
 * platform-phases band (ADR-332: after the scheduler's story reactions,
 * before state machines and scene evaluation), drives the NPC decision
 * layer's tick, and
 * fires the room-entry/exit hooks when the player's action moved them.
 * Every act a behavior chooses runs through the engine's execution entry
 * — the same four phases the player's commands take — so this phase
 * executes nothing of its own; it sequences. It drains every actor's
 * perception queue once, at its start, so each actor acts on what it
 * perceived since its last turn (ADR-400 D4).
 *
 * Registered by `GameEngine` itself in its constructor (like the scene
 * evaluation plugin); stories reach the decision layer through
 * `GameEngine.getNpcService()`.
 *
 * Public interface: ActorTurnPlugin, ACTOR_TURN_PLUGIN_ID.
 * Owner context: @sharpee/engine — turn cycle
 */

import { type ISemanticEvent, type EntityId } from '@sharpee/core';
import type { Percept } from '@sharpee/if-services';
import { TURN_BANDS, type TurnPlugin, type TurnPluginContext } from '@sharpee/plugins';
import {
  type ExecutionEntry,
  type INpcService,
  createNpcService,
  guardBehavior,
  passiveBehavior,
} from '@sharpee/stdlib';

/** The plugin id this phase saves behavior state under. */
export const ACTOR_TURN_PLUGIN_ID = 'sharpee.engine.actors';

export class ActorTurnPlugin implements TurnPlugin {
  /** Stable plugin id. */
  id = ACTOR_TURN_PLUGIN_ID;
  /** Run order within a turn: first of the platform phases (ADR-332). */
  priority = TURN_BANDS.platformPhases.floor + 50;
  private readonly service: INpcService;

  /**
   * @param act - The engine's execution entry, curried over its world and
   *   turn context: how a behavior's chosen act becomes a real
   *   `(action, actorId)` invocation.
   * @param drainPercepts - Empties every actor's perception queue and
   *   returns what was in them, by actor.
   */
  constructor(
    private readonly act: ExecutionEntry,
    private readonly drainPercepts: () => (actorId: EntityId) => readonly Percept[]
  ) {
    this.service = createNpcService();
    // Register standard NPC behaviors (ADR-070)
    this.service.registerBehavior(guardBehavior);
    this.service.registerBehavior(passiveBehavior);
  }

  /**
   * Tick the decision layer for this turn and return the events actors
   * produced.
   *
   * After the per-turn tick (which drives each NPC's `onTurn`), this also
   * fires the room-entry/exit hooks when the player's own action moved them
   * this turn: an `if.event.actor_moved` in `ctx.actionEvents` whose actor
   * is the player (any other actor's move is an NPC acting through the
   * entry, and is not the player arriving anywhere) makes the NPCs in the
   * room left react via `onPlayerLeaves` and those in the room entered via
   * `onPlayerEnters`.
   */
  onAfterAction(ctx: TurnPluginContext): ISemanticEvent[] {
    const perceivedBy = this.drainPercepts();
    const events = this.service.tick({
      world: ctx.world,
      turn: ctx.turn,
      random: ctx.random,
      playerLocation: ctx.playerLocation,
      playerId: ctx.playerId,
      act: this.act,
      perceivedBy,
      // ADR-310 Phase 5: observation input for character-model NPCs.
      ...(ctx.actionEvents ? { actionEvents: ctx.actionEvents } : {}),
      // ADR-320 Phase 8: scene moves emit conversation sounds through the
      // engine's per-turn buffer (eavesdropping via spatial propagation).
      ...(ctx.emitSound ? { emitSound: ctx.emitSound } : {})
    });

    const move = ctx.actionEvents?.find(
      (e) => e.type === 'if.event.actor_moved' && e.entities?.actor === ctx.playerId
    );
    if (move) {
      const { fromRoom, toRoom } = (move.data ?? {}) as { fromRoom?: EntityId; toRoom?: EntityId };
      if (fromRoom) {
        events.push(...this.service.onPlayerLeaves(ctx.world, fromRoom, ctx.random, ctx.turn, this.act, perceivedBy));
      }
      if (toRoom) {
        events.push(...this.service.onPlayerEnters(ctx.world, toRoom, ctx.random, ctx.turn, this.act, perceivedBy));
      }
    }

    return events;
  }

  /**
   * Per-NPC behavior state (#226) for the save. NPC world state itself
   * rides the world snapshot; this is only what behaviors hold privately.
   */
  getState(): unknown {
    return { behaviors: this.service.getBehaviorStates?.() ?? {} };
  }

  /** Restore per-NPC behavior state from a save. */
  setState(state: unknown): void {
    const behaviors =
      state && typeof state === 'object'
        ? ((state as { behaviors?: Record<string, Record<string, unknown>> }).behaviors ?? {})
        : {};
    this.service.setBehaviorStates?.(behaviors);
  }

  /**
   * The NPC decision layer — the author hook for registering behaviors
   * and tick phases. The service type (`INpcService`) and behavior helpers
   * live in `@sharpee/stdlib`.
   */
  getNpcService(): INpcService {
    return this.service;
  }
}
