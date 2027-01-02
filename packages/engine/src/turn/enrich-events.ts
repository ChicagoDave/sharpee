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
 * to every actor the actor phase runs, and to the player), ADR-401 D4 (an
 * act with a sound side is also put to every hearer), ADR-418 D2 (a passing
 * touch or sound is remembered as its event passes).
 */

import { isPlatformRequestEvent, type IPlatformEvent, type ISemanticEvent } from '@sharpee/core';
import { HearingBehavior, TraitType } from '@sharpee/world-model';
import { queuePercept } from '../events/perception-queues.js';
import { enrichTurnEvents, type TurnEventSource } from './turn-event-processor.js';
import { rememberPassing } from './form-memories.js';
import type { TurnStage, TurnEngine } from './context.js';

/**
 * The one enrichment funnel with the engine's context filled in: the
 * turn, the player, the location the producer ran at, and who perceives.
 * The action's events, each plugin's batch and the sound stage's hearings
 * pass through here. What another actor perceives joins its queue. Who
 * perceived an act that makes a sound is noted for the sound stage; a hearer
 * that is a thing has no sight, and is not asked.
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
  const soundedIds = new Set(engine.soundBuffer.flatMap((sound) => [sound.ofEvent ?? [], sound.arrivalEvent ?? []].flat()));
  return enrichTurnEvents(events, source, {
    turn,
    playerId: engine.player.viewpointId,
    locationId: locationId ?? undefined,
    perception: {
      service: engine.perceptionService,
      player: engine.player.character,
      others: engine.perceivers(),
      world: engine.world,
      onPercept: (actorId, percept) => queuePercept(engine.world, actorId, percept),
      // ADR-423 D12: the played character can answer an act they see.
      playerToo: engine.world.hasActRecords()
    },
    onFact: (event) => rememberPassing(engine.world, event),
    acts: {
      hasSound: (eventId) => soundedIds.has(eventId),
      hearers: soundedIds.size === 0
        ? []
        : HearingBehavior.hearers(engine.world).filter((hearer) => hearer.has(TraitType.ACTOR)),
      onWitness: (eventId, actorId) => engine.actWitnesses.add(eventId, actorId)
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
