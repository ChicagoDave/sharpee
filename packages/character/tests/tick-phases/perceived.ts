/**
 * perceived.ts — what each NPC of a hand-built world perceived, for the tick
 * harnesses that run the phase with no engine.
 *
 * `perceivedIn` asks the real `PerceptionService`, as the engine's funnel
 * does, and leaves an actor's own act out as the funnel does. Only the
 * queue is missing: the answers are handed over at once. The whole road is
 * covered by story-loader's `adr-400-perception-for-every-actor.test.ts`.
 *
 * Public interface: perceivedIn, nothingPerceived.
 * Owner context: @sharpee/character tests
 */
import type { ISemanticEvent } from '@sharpee/core';
import { PerceptionService, type Percept } from '@sharpee/stdlib';
import type { WorldModel } from '@sharpee/world-model';

/** A tick in which nobody perceived anything. */
export const nothingPerceived = (): readonly Percept[] => [];

/**
 * What each actor perceives of these events, as the world stands now.
 *
 * @param world - The harness world
 * @param events - The events, each naming where it happened
 * @returns the lookup a tick context carries as `perceivedBy`
 */
export function perceivedIn(
  world: WorldModel,
  events: readonly ISemanticEvent[],
): (actorId: string) => readonly Percept[] {
  const service = new PerceptionService();
  const answers = new Map(
    world.getAllEntities().map((entity) => [
      entity.id,
      events
        .filter((event) => event.entities.actor !== entity.id)
        .map((event) => service.perceive(event, entity, world))
        .filter((percept) => percept.perceived),
    ]),
  );
  return (actorId) => answers.get(actorId) ?? [];
}
