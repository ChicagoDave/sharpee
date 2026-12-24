/**
 * Perception queues: what each actor has perceived since its last turn.
 *
 * The enrichment funnel adds to them as events happen, and the actor phase
 * drains them all, once, at its start. They live in the world's own state,
 * so a save and an undo both carry them.
 *
 * Public interface: `queuePercept`, `drainPercepts`, `PERCEPTION_QUEUES_KEY`.
 * Owner context: `@sharpee/engine` — the turn cycle.
 *
 * References: ADR-400 D4 (one queue per actor, drained on its turn).
 */

import type { EntityId } from '@sharpee/core';
import type { Percept } from '@sharpee/if-services';
import type { WorldModel } from '@sharpee/world-model';

/** The world-state key the queues are saved under. */
export const PERCEPTION_QUEUES_KEY = 'engine.perception-queues';

type PerceptionQueues = Record<EntityId, Percept[]>;

function queuesOf(world: WorldModel): PerceptionQueues {
  return (world.getStateValue(PERCEPTION_QUEUES_KEY) as PerceptionQueues | undefined) ?? {};
}

/**
 * Add a percept to the end of an actor's queue.
 *
 * @param world - The live world
 * @param actorId - The actor who perceived it
 * @param percept - What it perceived
 */
export function queuePercept(world: WorldModel, actorId: EntityId, percept: Percept): void {
  const queues = queuesOf(world);
  world.setStateValue(PERCEPTION_QUEUES_KEY, { ...queues, [actorId]: [...(queues[actorId] ?? []), percept] });
}

/**
 * Empty every actor's queue and hand back what was in them. An actor the
 * phase does not run this turn loses what it had perceived.
 *
 * @param world - The live world
 * @returns each actor's percepts in the order they happened; none for an
 *   actor that perceived nothing
 */
export function drainPercepts(world: WorldModel): (actorId: EntityId) => readonly Percept[] {
  const drained = queuesOf(world);
  if (Object.keys(drained).length > 0) world.setStateValue(PERCEPTION_QUEUES_KEY, {});
  return (actorId) => drained[actorId] ?? [];
}
