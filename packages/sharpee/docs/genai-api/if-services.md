# @sharpee/if-services

Runtime service interfaces (perception).

---

### perception-service

```typescript
/**
 * Perception service interface for Interactive Fiction
 *
 * A perception service answers one question, "what does this actor perceive
 * of this event?", for the player and every other actor alike. For the
 * player it also turns events that describe what the player cannot perceive
 * (a dark room's description) into events that say so.
 *
 * Public interface: `IPerceptionService`, `Percept`, `Sense`, `Rendering`,
 *   `PerSenseRenderings`, `SENSE_PRECEDENCE`, `PerceptionBlockReason`,
 *   `PerceptionBlockedData`, `Presence`.
 * Owner context: `@sharpee/if-services` — runtime service contracts.
 *
 * References: ADR-069 (perception-based event filtering), ADR-400
 * (perception runs for every actor).
 */
import type { ISemanticEvent, Presence } from '@sharpee/core';
import type { IFEntity, IWorldModel } from '@sharpee/world-model';
export type { Presence } from '@sharpee/core';
/**
 * Sense types for perception checks
 */
export type Sense = 'sight' | 'hearing' | 'smell' | 'touch';
/**
 * A single per-sense rendering of a witnessable fact: the message ID to render
 * and the parameters that fill its template.
 *
 * @see ADR-069 amendment — Per-sense rendering selection
 */
export interface Rendering {
    messageId: string;
    params: Record<string, unknown>;
}
/**
 * The per-sense renderings carried by a witnessable event's `data.renderings`.
 *
 * The emitter (e.g. NpcService) populates the senses it produces; PerceptionService
 * selects one by the perceiver's available sense. Absent ⇒ not a witnessable fact
 * (pass through). Present-but-empty `{}` ⇒ perceptible by nothing (blocked).
 */
export type PerSenseRenderings = Partial<Record<Sense, Rendering>>;
/**
 * Fixed selection precedence for renderings — independent of map key order.
 * A new `Sense` must declare its rank here.
 */
export declare const SENSE_PRECEDENCE: readonly Sense[];
/**
 * Reasons why perception might be blocked
 */
export type PerceptionBlockReason = 'darkness' | 'blindness' | 'blindfolded' | 'out-of-sight' | 'unknown';
/**
 * Data for a perception-blocked event
 */
export interface PerceptionBlockedData {
    /** The original event type that was blocked */
    originalType: string;
    /** Why perception was blocked */
    reason: PerceptionBlockReason;
    /** Which sense was blocked */
    sense: Sense;
    /** Original event data (for debugging/logging) */
    originalData?: unknown;
}
/**
 * What one actor perceived of one event. The event is the fact, untouched.
 */
export interface Percept {
    readonly event: ISemanticEvent;
    /** The actor's presence where it happened. */
    readonly presence: Presence;
    /** Whether it reached the actor at all. */
    readonly perceived: boolean;
    /**
     * The sense it came through. Absent when the event did not reach the
     * actor, and when no sense was asked: an actor's own act, or an event
     * that happened nowhere in particular.
     */
    readonly sense?: Sense;
    /** Why it did not reach an actor who was there. */
    readonly blocked?: PerceptionBlockReason;
}
/** One thing, person or place an actor senses now, with the senses it comes by. */
export interface Sensed {
    readonly entity: IFEntity;
    readonly senses: readonly Sense[];
}
/**
 * Service interface for perception: the one home of the question "what does
 * this actor perceive of this event?". Every reader asks it here, and a
 * co-location or sense rule written anywhere else is a defect.
 */
export interface IPerceptionService {
    /**
     * What one actor perceives of one event.
     *
     * The event is read as its producer made it: an event that names no
     * location happened nowhere in particular and reaches only the player.
     * Changes nothing: not the event, the actor or the world.
     *
     * @param event - The event that happened
     * @param actor - The one perceiving, the player or anyone else
     * @param world - The world it happened in
     * @returns The actor's percept of the event
     */
    perceive(event: ISemanticEvent, actor: IFEntity, world: IWorldModel): Percept;
    /**
     * What one actor senses where it stands, with nothing happening: what it
     * would remember of this turn (ADR-418 D2). Touch is what it carries or
     * wears. Only a thing with a sound or a scent of its own counts as heard or
     * smelled, and a sound only when it arrives fully. In the dark a room is not
     * seen. A hidden thing counts by the senses that find it.
     * The actor does not sense itself. Changes nothing.
     *
     * @param actor - The one sensing, the player or anyone else
     * @param world - The world as it stands
     * @returns Each thing once, the actor's room among them, with every sense it comes by
     */
    sensedBy(actor: IFEntity, world: IWorldModel): readonly Sensed[];
    /**
     * The player's reader of `perceive`: picks the line an event is told
     * through, and replaces a description the player cannot perceive with an
     * event that says so. An act the player cannot see is left as it is.
     *
     * @param events - Raw events from action execution
     * @param actor - The perceiving actor (usually the player)
     * @param world - The world model for checking environment state
     * @returns Filtered/transformed events based on perception
     */
    filterEvents(events: ISemanticEvent[], actor: IFEntity, world: IWorldModel): ISemanticEvent[];
    /**
     * Check if an actor can perceive using a specific sense.
     *
     * @param actor - The perceiving actor
     * @param location - The location being perceived
     * @param world - The world model
     * @param sense - Which sense to check (defaults to 'sight')
     * @returns true if the actor can perceive, false otherwise
     */
    canPerceive(actor: IFEntity, location: IFEntity, world: IWorldModel, sense: Sense): boolean;
    /**
     * The observer's presence relative to a place where an event happened
     * (ADR-328 D3). Co-location and concealment only — sight is a separate
     * question (`canPerceive`), and darkness stays a transform (ADR-069).
     *
     * @param observer - The perceiving actor (usually the player)
     * @param locationId - Where the event happened: a room, a region, or any
     *   entity (resolved to its containing room)
     * @param world - The world model
     * @returns `present` when co-located and visible, `concealed` when
     *   co-located and hidden, `absent` otherwise — including when the
     *   location cannot be resolved
     */
    presenceOf(observer: IFEntity, locationId: string, world: IWorldModel): Presence;
}
```
