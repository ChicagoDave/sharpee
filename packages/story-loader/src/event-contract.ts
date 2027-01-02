/**
 * event-contract.ts — the event-selector map (AC-9, ADR-210 Interface
 * Contract 2 slice): Chord event verbs → the stdlib event types/payload
 * fields the runtime binds and filters on.
 *
 * SYNC ENFORCEMENT: the type-only stdlib import below makes this package's
 * BUILD fail if stdlib renames the event payload fields the map depends on
 * (`toRoom` on actor-moved). Renaming the event TYPE string is caught by
 * tests/event-selector.test.ts and the golden transcript gates.
 *
 * Public interface: EVENT_TRIGGERS, MOVE_TRIGGERS, EVENT_PAYLOAD_FIELDS,
 * enteringDestination, movedActorId, moverOf, roomReached, LISTENER_EVENT_TRIGGERS, heardSound, heardLine.
 * Owner context: @sharpee/story-loader (type-only stdlib dep; erased at emit).
 */
import type { ActorMovedEventData } from '@sharpee/stdlib';
import type { ISemanticEvent } from '@sharpee/core';
import { SOUND_EVENT_TYPES, SPEECH_SOUND_KIND, type IAudibilityEvent } from '@sharpee/if-domain';
import { TIERS_WITH_WORDS, VEHICLE_EVENT_TYPES } from '@sharpee/world-model';

/**
 * Chord event verb → stdlib event type it binds to. Gerund register since
 * the ownership package (ratchet D3): entity clauses read `after entering
 * it`, so the map keys are gerunds.
 */
export const EVENT_TRIGGERS: Record<string, string> = {
  entering: 'if.event.actor_moved',
};

/**
 * The facts a `when <thing> moves` clause hears (ADR-325 D3h): an arrival,
 * walked or carried, and a floating thing's drift and wash-up, which the
 * vehicle machine records (alignment D11, David's answer a). Each names
 * its mover as `movedActorId` reads it.
 */
export const MOVE_TRIGGERS: readonly string[] = [
  EVENT_TRIGGERS.entering,
  VEHICLE_EVENT_TYPES.DRIFTED,
  VEHICLE_EVENT_TYPES.WASHED_UP,
  VEHICLE_EVENT_TYPES.ARRIVED,
];

/**
 * Who a move fact says moved: the vehicle of an arrival, else its actor.
 * @param event one of MOVE_TRIGGERS' facts
 */
export function moverOf(event: ISemanticEvent): string | undefined {
  if (event.type !== VEHICLE_EVENT_TYPES.ARRIVED) return movedActorId(event);
  const vehicleId = (event.data as { vehicleId?: string } | undefined)?.vehicleId;
  return typeof vehicleId === 'string' ? vehicleId : undefined;
}

/**
 * The room a move fact says was reached: a vehicle's stop, or where whoever
 * was moved now is. Undefined for a move that reached none.
 */
export function roomReached(event: ISemanticEvent): string | undefined {
  if (event.type !== VEHICLE_EVENT_TYPES.ARRIVED) return enteringDestination(event.data);
  const stopId = (event.data as { stopId?: string } | undefined)?.stopId;
  return typeof stopId === 'string' ? stopId : undefined;
}

/**
 * Payload fields each trigger's filter reads. The mapped types are
 * compile-time probes: if stdlib renames a field, this file stops
 * compiling — the AC-9 CI failure.
 */
export const EVENT_PAYLOAD_FIELDS: { entering: keyof ActorMovedEventData & 'toRoom' } = {
  entering: 'toRoom',
};

/**
 * Type-guarded read of an `entering` event's destination — the runtime's
 * consumption-side half of the AC-9 contract (no blind payload casts). The
 * return type is chained to the stdlib payload type so a field-type change
 * fails this build too.
 * @param data the raw event payload (unknown shape at the seam)
 * @returns the destination room id, or undefined when absent/mis-shaped
 */
export function enteringDestination(data: unknown): ActorMovedEventData['toRoom'] | undefined {
  if (typeof data !== 'object' || data === null) return undefined;
  const value = (data as Record<string, unknown>)[EVENT_PAYLOAD_FIELDS.entering];
  return typeof value === 'string' ? value : undefined;
}

/**
 * Chord event verb → crossing event type when the clause owner is a REGION
 * (ADR-236 D6): going.ts emits one event for the region left and one for the
 * region entered (`getRegionCrossings` is the source of truth), and none for a
 * move within one region — the emitter's guarantee, not a runtime filter.
 */
export const REGION_EVENT_TRIGGERS: Record<string, string> = {
  entering: 'if.event.region_entered',
  leaving: 'if.event.region_exited', // ratchet R3 — the verb exists only for regions
};

/**
 * Type-guarded read of a crossing event's region — which region's boundary
 * was crossed (the WORLD entity id going.ts stamps as `regionId`). No
 * stdlib payload type exists for the crossing events (going.ts emits
 * inline objects), so the runtime pin is tests/event-selector.test.ts plus
 * the region-crossing REAL-PATH suite.
 * @param data the raw event payload (unknown shape at the seam)
 * @returns the crossed region's world entity id, or undefined
 */
export function crossingRegionId(data: unknown): string | undefined {
  if (typeof data !== 'object' || data === null) return undefined;
  const value = (data as Record<string, unknown>)['regionId'];
  return typeof value === 'string' ? value : undefined;
}

/**
 * Type-guarded read of a movement event's mover (ADR-325 D3h `when <entity>
 * moves`; ADR-327 D1 `after <actor> entering`): the envelope's
 * `entities.actor` (stamped on every action event — the player, or the NPC
 * the plugin minted the event for), else the payload's `actorId` (the
 * region crossing events, the loader's own D5 move-arrival, and the
 * vehicle machine's drift and wash-up stamp it there), else the payload's
 * actor snapshot id.
 * @param event the actor-moved / region-crossing event
 * @returns the mover's world entity id, or undefined
 */
export function movedActorId(event: { entities?: Record<string, unknown>; data?: unknown }): string | undefined {
  const fromEnvelope = event.entities?.actor;
  if (typeof fromEnvelope === 'string') return fromEnvelope;
  const data = event.data;
  if (typeof data !== 'object' || data === null) return undefined;
  const actorId = (data as Record<string, unknown>).actorId;
  if (typeof actorId === 'string') return actorId;
  const actor = (data as Record<string, unknown>).actor;
  if (typeof actor !== 'object' || actor === null) return undefined;
  const id = (actor as Record<string, unknown>).id;
  return typeof id === 'string' ? id : undefined;
}

/**
 * Chord event verb → event type when the clause owner is a LISTENER (ADR-374
 * D6): `after hearing the <sound>` rides ADR-172's per-listener delivery,
 * whatever kind of thing the listener is.
 */
export const LISTENER_EVENT_TRIGGERS: Record<string, string> = {
  hearing: SOUND_EVENT_TYPES.AUDIBILITY_HEARD,
};

/** The heard-event payload field the hearing filter reads; a compile-time probe on the if-domain shape. */
export const HEARD_PAYLOAD_FIELDS: { kind: keyof IAudibilityEvent & 'kind' } = {
  kind: 'kind',
};

/**
 * Type-guarded read of a heard event (ADR-374 D6): who heard it — the
 * dispatcher names the listener as the envelope's `entities.target` — and
 * the sound's kind from the payload. No blind casts at the seam.
 *
 * @param event a `sound.audibility.heard` event
 * @returns the listener's world id and the sound's kind, or undefined when mis-shaped
 */
export function heardSound(event: ISemanticEvent): { listenerId: string; kind: IAudibilityEvent['kind'] } | undefined {
  const listenerId = event.entities?.target;
  const data = event.data;
  if (typeof listenerId !== 'string' || typeof data !== 'object' || data === null) return undefined;
  const kind = (data as Record<string, unknown>)[HEARD_PAYLOAD_FIELDS.kind];
  return typeof kind === 'string' ? { listenerId, kind } : undefined;
}

/**
 * Type-guarded read of a line somebody heard and did not see said (ADR-401
 * D6): a speech sound that arrived with its words.
 *
 * @param event any event
 * @returns who heard it, who said it and the phrase's key, or undefined when
 *   the event is no heard line or its words did not arrive
 */
export function heardLine(event: ISemanticEvent): { listenerId: string; speakerId: string | undefined; phraseKey: string } | undefined {
  if (event.type !== SOUND_EVENT_TYPES.AUDIBILITY_HEARD) return undefined;
  const heard = heardSound(event);
  if (!heard || heard.kind !== SPEECH_SOUND_KIND) return undefined;
  const { audibilityTier, content } = event.data as Partial<IAudibilityEvent>;
  if (audibilityTier === undefined || !TIERS_WITH_WORDS.includes(audibilityTier) || content === undefined) return undefined;
  return { listenerId: heard.listenerId, speakerId: event.entities.actor, phraseKey: content.messageId };
}
