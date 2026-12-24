/**
 * The enrichment stage: the action's events pass the one funnel, join
 * the turn's store and the event source, and queue any platform request.
 *
 * Events already stored for the turn (a `game.started` from `start()`)
 * are kept ahead of the action's. Platform requests among the enriched
 * events go to the pending list the platform-operations stage drains.
 *
 * Public interface: `enrichEventsStage`, `enrichWithEngineContext`.
 * Owner context: `@sharpee/engine` — the turn cycle.
 *
 * References: ADR-334 D4 (the one funnel), ADR-400 D3 (each event is put
 * to every actor the actor phase runs, and to the player).
 */

import { isPlatformRequestEvent, type IPlatformEvent, type ISemanticEvent } from '@sharpee/core';
import { queuePercept } from '../events/perception-queues.js';
import { enrichTurnEvents, type TurnEventSource } from './turn-event-processor.js';
import type { TurnStage, TurnEngine } from './context.js';

/**
 * The one enrichment funnel with the engine's context filled in: the
 * turn, the player, the location the producer ran at, and who perceives.
 * The action's events, each plugin's batch and the sound stage's hearings
 * pass through here. What another actor perceives joins its queue.
 * @param engine the turn-facing engine surface
 * @param events the batch to enrich
 * @param turn the turn the batch belongs to
 * @param locationId the player's location when the batch was produced
 * @param source who produced the batch: the action, or a plugin by id
 * @returns the enriched, perception-filtered events
 */
export function enrichWithEngineContext(
  engine: TurnEngine,
  events: readonly ISemanticEvent[],
  turn: number,
  locationId: string | null | undefined,
  source: TurnEventSource
): ISemanticEvent[] {
  return enrichTurnEvents(events, source, {
    turn,
    playerId: engine.player.viewpointId,
    locationId: locationId ?? undefined,
    perception: {
      service: engine.perceptionService,
      player: engine.player.character,
      others: engine.perceivers(),
      world: engine.world,
      onPercept: (actorId, percept) => queuePercept(engine.world, actorId, percept)
    }
  });
}

export const enrichEventsStage: TurnStage = {
  name: 'enrich-events',
  requires: ['execute-command'],
  async run(context) {
    const { engine, turn } = context;
    const result = context.result!;

    context.semanticEvents = enrichWithEngineContext(
      engine,
      result.events,
      turn,
      engine.world.getLocation(engine.player.viewpointId),
      { kind: 'action' }
    );

    engine.storeTurnEvents(turn, context.semanticEvents);

    for (const semanticEvent of context.semanticEvents) {
      engine.eventSource.emit(semanticEvent);
      if (isPlatformRequestEvent(semanticEvent)) {
        engine.queuePlatformOperation(semanticEvent as IPlatformEvent);
      }
    }
    return 'continue';
  }
};
