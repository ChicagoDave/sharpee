/**
 * Turn event enrichment: the one funnel every event produced during a
 * turn passes through before it is stored, emitted, or rendered.
 *
 * `processEvent` normalizes a single event (id, lower-cased type,
 * timestamp, empty entity map) and enriches it with the turn's context —
 * the turn number, the transaction stamp, presence at the producer's
 * location, the acting player and their location as defaults, and a tag
 * for the event family. `enrichTurnEvents` is the stage-level funnel over
 * a batch: it stamps every event with the transaction id its source
 * determines (the player action is one transaction; each plugin's batch
 * is its own), puts it to every actor who could have perceived it, and
 * tells it as the player perceived it. The engine calls it once for the
 * action's events, once per plugin batch and once for the sound stage; no
 * other path builds an enrichment context.
 *
 * Public interface: `processEvent`, `enrichTurnEvents`,
 * `transactionIdFor`, `EventProcessingContext`, `TurnEventSource`,
 * `TurnEnrichment`.
 * Owner context: `@sharpee/engine` — turn cycle, event enrichment.
 *
 * References: ADR-296 D1 (transaction stamping at the funnel, idempotent
 * over `executeChains` inheritance); ADR-328 D3 (presence tagging from
 * the producer's location before the player-location default); ADR-334
 * D4 (one funnel, the source as a parameter); ADR-400 D3 (one question,
 * asked of every actor); ADR-401 D4 (who perceived an act that makes a
 * sound).
 */

import { type ISemanticEvent, type Presence } from '@sharpee/core';
import type { WorldModel, IFEntity } from '@sharpee/world-model';
import type { IPerceptionService, Percept } from '@sharpee/if-services';

/**
 * Context for event processing pipeline
 */
export interface EventProcessingContext {
  turn?: number;
  playerId?: string;
  locationId?: string;
  /**
   * Transaction id for this source's events (ADR-296 D1). The funnel that
   * builds the context decides the id — `txn:{turn}:action` for the player
   * action, `txn:{turn}:plugin:{plugin.id}` per plugin batch — and the
   * enrichment pass stamps it as `data._transactionId` when the event does
   * not already carry one (idempotent over `executeChains` inheritance).
   * Omitted for unstamped sources (sound dispatch, meta-command output,
   * platform-op completions) — safe under the sort's never-group rule.
   */
  transactionId?: string;
  /**
   * Presence resolver for the ADR-328 D3 tag. When set, enrichment stamps
   * `presence` on every event that ARRIVES with a producer-set
   * `entities.location` — the room the event happened in — evaluated
   * before the player-location default below is applied, so a defaulted
   * location never masquerades as a witnessed one. Events without a
   * producer location (player actions today) are left untagged.
   */
  presenceOf?: (locationId: string) => Presence;
}

/**
 * Who produced a batch of turn events. The source decides the transaction
 * id every event in the batch is stamped with.
 */
export type TurnEventSource =
  | { readonly kind: 'action' }
  | { readonly kind: 'plugin'; readonly pluginId: string }
  /** The sound stage: what was heard this turn and the world's reactions to it. */
  | { readonly kind: 'sound' };

/**
 * What the funnel needs from the turn to enrich a batch.
 */
export interface TurnEnrichment {
  /** The turn the events belong to. */
  turn: number;
  /** The acting player; the default actor for events that name none. */
  playerId: string;
  /** The player's location; the default location for events that name none. */
  locationId: string | undefined;
  /** Who perceives the batch (ADR-400 D3). */
  perception: {
    service: IPerceptionService;
    /** The player: its percept is the event's presence tag and picks its line. */
    player: IFEntity;
    /** Every other actor the batch is put to. */
    others: readonly IFEntity[];
    world: WorldModel;
    /** Takes what one of the others perceived; never told of an actor's own act. */
    onPercept: (actorId: string, percept: Percept) => void;
    /** Whether `onPercept` is told of the player too (ADR-423 D12). */
    playerToo?: boolean;
  };
  /** Takes each event as its producer made it, before the player and their location are filled in. */
  onFact?: (event: ISemanticEvent) => void;
  /** The acts that make a sound, and who is asked whether they perceived one (ADR-401 D4). */
  acts?: {
    hasSound: (eventId: string) => boolean;
    /** The hearers with senses of their own, whether or not the batch is put to them. */
    hearers: readonly IFEntity[];
    /** Takes each hearer who perceived such an act, its doer among them. */
    onWitness: (eventId: string, actorId: string) => void;
  };
}

/**
 * Generate a unique event ID
 */
function generateEventId(): string {
  return `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Event normalization - ensures consistent event structure
 */
function normalizeEvent(event: ISemanticEvent): ISemanticEvent {
  return {
    ...event,
    id: event.id || generateEventId(),
    type: event.type.toLowerCase(),
    timestamp: event.timestamp || Date.now(),
    entities: event.entities || {},
    data: event.data,
    tags: event.tags,
    priority: event.priority
  };
}

/**
 * The event as its producer made it, normalized and stamped with the turn
 * and the transaction: the fact every actor's perception is asked of.
 */
function stampEvent(
  event: ISemanticEvent,
  context?: EventProcessingContext
): ISemanticEvent {
  const enriched = normalizeEvent(event);

  if (context) {
    if (context.turn !== undefined && enriched.data && typeof enriched.data === 'object') {
      enriched.data = { ...enriched.data, turn: context.turn };
    }
    // Transaction stamp (ADR-296 D1): stamped when absent — the funnel
    // stamp is authoritative and idempotent over executeChains' inherited
    // value. Unlike the turn stamp above, this CREATES the data object for
    // data-less events (the old guard silently skipped them; v2 finding 5).
    // Events whose data is a non-object primitive cannot carry a stamp and
    // are left alone — they render nothing the sort would place.
    if (context.transactionId !== undefined) {
      if (enriched.data === undefined || enriched.data === null) {
        enriched.data = { _transactionId: context.transactionId };
      } else if (
        typeof enriched.data === 'object' &&
        (enriched.data as Record<string, unknown>)._transactionId === undefined
      ) {
        enriched.data = { ...enriched.data, _transactionId: context.transactionId };
      }
    }
  }
  return enriched;
}

/**
 * The player's presence on an event that names where it happened, unless
 * its producer already said (ADR-328 D3). An event that names no place is
 * left untagged.
 */
function tagPresence(event: ISemanticEvent, presence: () => Presence): ISemanticEvent {
  return event.entities.location && event.presence === undefined ? { ...event, presence: presence() } : event;
}

/**
 * Mark an event the player was there for and did not perceive (ADR-400
 * D9). Only the event itself is marked: a perception-blocked event made
 * from it is the line that says the player could not see.
 */
function tagUnperceived(event: ISemanticEvent, percept: Percept): ISemanticEvent {
  const missed = event.entities.location !== undefined
    && event.presence !== 'absent' && percept.presence !== 'absent' && !percept.perceived;
  return missed ? { ...event, perceived: false } : event;
}

/** Tag the event's family from its type. */
function tagFamily(event: ISemanticEvent): ISemanticEvent {
  const enriched = { ...event, tags: event.tags ?? [] };
  if (enriched.type.startsWith('action.') && !enriched.tags.includes('action')) {
    enriched.tags = [...enriched.tags, 'action'];
  } else if (enriched.type.startsWith('system.') && !enriched.tags.includes('system')) {
    enriched.tags = [...enriched.tags, 'system'];
  } else if (enriched.type.startsWith('game.') && !enriched.tags.includes('game')) {
    enriched.tags = [...enriched.tags, 'game'];
  }

  return enriched;
}

/** Fill in the player and their location for an event that names neither. */
function fillDefaults(event: ISemanticEvent, context: EventProcessingContext): ISemanticEvent {
  const actor = event.entities.actor || context.playerId;
  const location = event.entities.location || context.locationId;
  return {
    ...event,
    entities: { ...event.entities, ...(actor ? { actor } : {}), ...(location ? { location } : {}) }
  };
}

/**
 * Process an event through normalization and enrichment
 */
export function processEvent(
  event: ISemanticEvent,
  context?: EventProcessingContext
): ISemanticEvent {
  const fact = stampEvent(event, context);
  if (!context) return tagFamily(fact);
  const { presenceOf, playerId } = context;
  // The player is present at their own events by identity: a `going` event
  // sits at the room left, and would otherwise read as unwitnessed.
  const tagged = presenceOf
    ? tagPresence(fact, () =>
        playerId !== undefined && fact.entities.actor === playerId ? 'present' : presenceOf(fact.entities.location!))
    : fact;
  return fillDefaults(tagFamily(tagged), context);
}

/**
 * The transaction id a source's events carry in a turn: the player action
 * is one transaction, each plugin batch its own, and the sound stage's
 * hearings one more.
 *
 * @param turn - The turn number
 * @param source - Who produced the batch
 */
export function transactionIdFor(turn: number, source: TurnEventSource): string {
  switch (source.kind) {
    case 'action':
      return `txn:${turn}:action`;
    case 'plugin':
      return `txn:${turn}:plugin:${source.pluginId}`;
    case 'sound':
      return `txn:${turn}:sound`;
  }
}

/**
 * Enrich a batch of turn events from one source, and ask every actor what
 * it perceives of each. Perception is asked of the event as its producer
 * made it, before the player and their location are filled in as defaults:
 * a default is not a fact about who acted or where. The returned events
 * are new objects, told as the player perceived them; the input batch is
 * untouched.
 *
 * @param events - The batch as the source produced it
 * @param source - Who produced it; decides the transaction stamp
 * @param enrichment - The turn's context and who perceives
 */
export function enrichTurnEvents(
  events: readonly ISemanticEvent[],
  source: TurnEventSource,
  enrichment: TurnEnrichment
): ISemanticEvent[] {
  const context: EventProcessingContext = {
    turn: enrichment.turn,
    playerId: enrichment.playerId,
    locationId: enrichment.locationId,
    transactionId: transactionIdFor(enrichment.turn, source)
  };
  const { service, player, others, world, onPercept } = enrichment.perception;
  return events.flatMap((event) => {
    const fact = stampEvent(event, context);
    enrichment.onFact?.(fact);
    for (const actor of others) {
      if (fact.entities.actor === actor.id) continue;
      const percept = service.perceive(fact, actor, world);
      if (percept.perceived) onPercept(actor.id, percept);
    }

    if (enrichment.acts?.hasSound(fact.id)) {
      for (const hearer of enrichment.acts.hearers) {
        const witnessed = fact.entities.actor === hearer.id || service.perceive(fact, hearer, world).perceived;
        if (witnessed) enrichment.acts.onWitness(fact.id, hearer.id);
      }
    }

    const percept = service.perceive(fact, player, world);
    if (enrichment.perception.playerToo && percept.perceived && fact.entities.actor !== player.id) onPercept(player.id, percept);
    const tagged = tagFamily(tagPresence(fact, () => percept.presence));
    // A producer that said the player was absent has answered already.
    const told = tagged.presence === 'absent' ? [tagged] : service.filterEvents([tagged], player, world);
    return told.map((one) => fillDefaults(one === tagged ? tagUnperceived(one, percept) : one, context));
  });
}
