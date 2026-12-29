/**
 * The memory stage: at the end of a turn, everyone remembers what they sense
 * and what they perceived happen.
 *
 * What is sensed is asked of the perception service once everything in the
 * turn has settled, so a memory has the place a thing ended up in. What
 * happened cannot be asked for afterwards, so the enrichment funnel notes it
 * as each event passes: a story event someone perceived, a sound whose source
 * was heard clearly, and a thing someone touched. Those notes last for one
 * turn and are never saved.
 *
 * Runs after the sounds are heard and before the turn advances, so that the
 * turn's undo and any save asked for in it carry the turn's memories. A meta
 * command takes no turn and forms none. The opening runs it once at its end,
 * so the first room is remembered before the first command.
 *
 * Public interface: `formMemoriesStage`, `formMemories`, `noteImpressions`,
 * `Impression`.
 * Owner context: `@sharpee/engine` — the turn cycle.
 *
 * References: ADR-418 D2 (only the perception service says what is sensed),
 * D14 (story events), D19 (where the step stands), D20 (who forms none).
 */

import type { EntityId, ISemanticEvent } from '@sharpee/core';
import { SOUND_EVENT_TYPES, type IAudibilityEvent } from '@sharpee/if-domain';
import type { Sense } from '@sharpee/if-services';
import { MemoryBehavior, PresenceBehavior, TraitType, type IFEntity, type MemoryMark, type MemorySubject, type WorldModel } from '@sharpee/world-model';
import type { TurnEngine, TurnStage } from './context.js';

/** Something that happened and reached someone, to be remembered at the turn's end. */
export interface Impression {
  readonly actorId: EntityId;
  readonly subject: MemorySubject;
  readonly marks: readonly MemoryMark[];
  readonly place: EntityId | null;
}

const MARKS: Readonly<Record<Sense, MemoryMark>> = { sight: 'seen', hearing: 'heard', smell: 'smelled', touch: 'touched' };
const TOUCHED = 'if.event.touched';

/** Where someone meets a thing: their own room when it is present there, as a door is in both of its rooms, or else the room it is in. */
function placeFor(actor: IFEntity, thing: IFEntity, world: WorldModel): EntityId | null {
  if (thing.has(TraitType.ROOM)) return null;
  const here = world.getContainingRoom(actor.id)?.id;
  if (here !== undefined && PresenceBehavior.isPresentAt(thing, here, world)) return here;
  return world.getContainingRoom(thing.id)?.id ?? null;
}

/** Someone's memory of an entity that is still in the world; none of a thing they are themselves. */
function ofEntity(actor: IFEntity, id: EntityId | undefined, mark: MemoryMark, world: WorldModel): Impression[] {
  const thing = id === undefined || id === actor.id ? undefined : world.getEntity(id);
  return thing ? [{ actorId: actor.id, subject: { kind: 'entity', id: thing.id }, marks: [mark], place: placeFor(actor, thing, world) }] : [];
}

/**
 * Note what of an event is to be remembered, and by whom.
 *
 * @param engine the turn-facing engine surface
 * @param event the event as its producer made it, before the player and their room are filled in
 */
export function noteImpressions(engine: TurnEngine, event: ISemanticEvent): void {
  const { world } = engine;
  if (event.type === TOUCHED) {
    const doer = world.getEntity(event.entities.actor ?? '');
    if (doer) engine.impressions.push(...ofEntity(doer, event.entities.target, 'touched', world));
  }
  if (event.type === SOUND_EVENT_TYPES.AUDIBILITY_HEARD) {
    // A sound heard less than fully is told without its source.
    const heard = event.data as IAudibilityEvent;
    const hearer = world.getEntity(event.entities.target ?? '');
    if (hearer && heard.audibilityTier === 'full') engine.impressions.push(...ofEntity(hearer, heard.sourceEntityId, 'heard', world));
  }
  if (engine.isStoryEvent(event.type)) {
    for (const actor of world.findByTrait(TraitType.ACTOR)) {
      const percept = engine.perceptionService.perceive(event, actor, world);
      if (!percept.perceived) continue;
      engine.impressions.push({
        actorId: actor.id,
        subject: { kind: 'story-event', name: event.type },
        marks: [MARKS[percept.sense ?? 'sight']],
        place: world.getContainingRoom(event.entities.location ?? '')?.id ?? event.entities.location ?? null,
      });
    }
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
      MemoryBehavior.perceive(actor, { kind: 'entity', id: entity.id }, senses.map((sense) => MARKS[sense]), placeFor(actor, entity, world), world);
    }
  }
  for (const { actorId, subject, marks, place } of engine.impressions.splice(0)) {
    const actor = world.getEntity(actorId);
    if (actor) MemoryBehavior.perceive(actor, subject, marks, place, world);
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
