/**
 * perceive.ts — put events to a booted story's actors before a hand-driven
 * tick, for the suites that call the engine's actor phase directly.
 *
 * The engine's funnel does this for every batch of a real turn. A suite
 * that skips the turn has no funnel, so this asks the real
 * `PerceptionService` and fills the world's perception queues itself, under
 * the key the engine saves them with. The whole road is covered by
 * `adr-400-perception-for-every-actor.test.ts`.
 *
 * Public interface: putToActors.
 * Owner context: story-loader tests
 */
import type { ISemanticEvent } from '@sharpee/core';
import { PerceptionService, type Percept } from '@sharpee/stdlib';
import { TraitType, type WorldModel } from '@sharpee/world-model';

/** `PERCEPTION_QUEUES_KEY` in the engine's `events/perception-queues.ts`. */
const QUEUES = 'engine.perception-queues';

/**
 * Queue each event for every NPC that perceives it, except its own actor.
 *
 * @param world - The booted story's world
 * @param events - The events, each naming where it happened
 */
export function putToActors(world: WorldModel, events: readonly ISemanticEvent[]): void {
  const service = new PerceptionService();
  const queues: Record<string, Percept[]> = {};
  for (const npc of world.findByTrait(TraitType.NPC)) {
    queues[npc.id] = events
      .filter((event) => event.entities.actor !== npc.id)
      .map((event) => service.perceive(event, npc, world))
      .filter((percept) => percept.perceived);
  }
  world.setStateValue(QUEUES, queues);
}
