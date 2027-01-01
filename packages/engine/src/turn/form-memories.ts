/**
 * The memory stage: at the end of a turn, everyone remembers what they sense
 * and what they met with on the way.
 *
 * What is sensed is asked of the perception service once everything in the
 * turn has settled, so a memory has the place a thing ended up in. A passing
 * touch or sound cannot be asked for afterwards, so it is remembered as its
 * event passes the enrichment funnel: a thing someone touched, and the source
 * of a sound someone heard clearly, each with the place it happened in.
 *
 * Runs after the sounds are heard and before the turn advances, so that the
 * turn's undo and any save asked for in it carry the turn's memories. A meta
 * command takes no turn and forms none. The opening runs it once at its end,
 * so the first room is remembered before the first command.
 *
 * Public interface: `formMemoriesStage`, `formMemories`, `rememberPassing`.
 * Owner context: `@sharpee/engine` — the turn cycle.
 *
 * References: ADR-418 D2 (only the perception service says what is sensed),
 * D19 (where the step stands), D20 (who forms none).
 */

import type { EntityId, ISemanticEvent } from '@sharpee/core';
import { SOUND_EVENT_TYPES, type IAudibilityEvent } from '@sharpee/if-domain';
import { MemoryBehavior, PresenceBehavior, TraitType, type IFEntity, type WorldModel } from '@sharpee/world-model';
import type { TurnEngine, TurnStage } from './context.js';

const TOUCHED = 'if.event.touched';

/** Where someone meets a thing: their own room when it is present there, as a door is in both of its rooms, or else the room it is in. */
function placeFor(actor: IFEntity, thing: IFEntity, world: WorldModel): EntityId | null {
  if (thing.has(TraitType.ROOM)) return null;
  const here = world.getContainingRoom(actor.id)?.id;
  if (here !== undefined && PresenceBehavior.isPresentAt(thing, here, world)) return here;
  return world.getContainingRoom(thing.id)?.id ?? null;
}

/** The room an event happened in, or null when it names no place. */
function roomOf(event: ISemanticEvent, world: WorldModel): EntityId | null {
  const place = event.entities.location;
  if (place === undefined) return null;
  return world.getEntity(place)?.has(TraitType.ROOM) ? place : (world.getContainingRoom(place)?.id ?? place);
}

/**
 * Have whoever an event says touched a thing, or heard its sound clearly,
 * remember that thing.
 *
 * @param world the world
 * @param event the event as its producer made it, before the player and their room are filled in
 */
export function rememberPassing(world: WorldModel, event: ISemanticEvent): void {
  const place = roomOf(event, world);
  /** Of a thing in the world, other than themselves. */
  const remember = (actorId: EntityId | undefined, thingId: EntityId | undefined): void => {
    const [actor, thing] = [actorId, thingId].map((id) => (id === undefined ? undefined : world.getEntity(id)));
    if (!actor || !thing || actor === thing) return;
    MemoryBehavior.perceive(actor, thing.id, false, place ?? placeFor(actor, thing, world), world);
  };

  if (event.type === TOUCHED) remember(event.entities.actor, event.entities.target);
  if (event.type === SOUND_EVENT_TYPES.AUDIBILITY_HEARD) {
    // A sound heard less than fully is told without its source.
    const heard = event.data as IAudibilityEvent;
    if (heard.audibilityTier === 'full') remember(event.entities.target, heard.sourceEntityId);
  }
}

/**
 * Have everyone who takes anything in remember this turn.
 *
 * @param engine the turn-facing engine surface
 * @param turn the turn being played; the opening passes the first turn
 */
export function formMemories(engine: TurnEngine, turn: number): void {
  const { world, perceptionService } = engine;
  MemoryBehavior.finishTurn(turn - 1, world);
  for (const actor of world.findByTrait(TraitType.ACTOR)) {
    if (!MemoryBehavior.takesIn(actor)) continue;
    for (const { entity, senses } of perceptionService.sensedBy(actor, world)) {
      MemoryBehavior.perceive(actor, entity.id, senses.includes('sight'), placeFor(actor, entity, world), world);
    }
  }
}

export const formMemoriesStage: TurnStage = {
  name: 'form-memories',
  requires: ['sound-dispatch'],
  async run({ engine, turn }) {
    formMemories(engine, turn);
    MemoryBehavior.finishTurn(turn, engine.world);
    return 'continue';
  }
};
