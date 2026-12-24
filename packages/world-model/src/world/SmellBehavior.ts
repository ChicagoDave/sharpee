/**
 * SmellBehavior — the one answer to "can this actor smell that thing?"
 *
 * A system in ADR-379's sense: one rule over the whole world, asked by the
 * scope resolver and the smelling action.
 *
 * The rule:
 * - A declared scent, food, a person and a lit light source can be smelled.
 * - In the actor's own room it is smelled unless a closed container is
 *   around it. Only a `strong` declared scent gets out of one (ADR-392 D5).
 * - From another room it is smelled only through an open door between the
 *   two rooms.
 *
 * Every function reads the world and changes nothing.
 *
 * Public interface: SmellBehavior.canSmell, isNear, isTooFar.
 * Owner context: `@sharpee/world-model` — smell (the system's home).
 */

import type { EntityId } from '@sharpee/core';
import { IFEntity } from '../entities/if-entity.js';
import { DoorTrait } from '../traits/door/doorTrait.js';
import { LightSourceTrait } from '../traits/light-source/lightSourceTrait.js';
import { OpenableBehavior } from '../traits/openable/openableBehavior.js';
import { ScentTrait } from '../traits/scent/scentTrait.js';
import { TraitType } from '../traits/trait-types.js';
import type { WorldModel } from './WorldModel.js';

export class SmellBehavior {
  /**
   * Whether an actor can smell a thing from where it stands.
   *
   * @param actor - Who might smell it
   * @param thing - What they might smell
   * @param world - The live world
   * @returns false when either of them is in no room
   */
  static canSmell(actor: IFEntity, thing: IFEntity, world: WorldModel): boolean {
    if (!world.getLocation(actor.id) || !world.getLocation(thing.id)) return false;
    const actorRoom = world.getContainingRoom(actor.id);
    const thingRoom = world.getContainingRoom(thing.id);
    if (!actorRoom || !thingRoom) return false;

    if (actorRoom.id !== thingRoom.id) {
      return this.openDoorBetween(actorRoom.id, thingRoom.id, world) && this.hasScent(thing);
    }
    if (this.isShutIn(thing.id, world)) return thing.get(ScentTrait)?.strength === 'strong';
    return this.hasScent(thing);
  }

  /**
   * Whether a thing is in the actor's own room, which is all a bare `smell`
   * describes.
   *
   * @param actor - Who smells
   * @param thing - The thing asked about
   * @param world - The live world
   */
  static isNear(actor: IFEntity, thing: IFEntity, world: WorldModel): boolean {
    const actorRoom = world.getContainingRoom(actor.id);
    return actorRoom !== undefined && world.getContainingRoom(thing.id)?.id === actorRoom.id;
  }

  /**
   * Whether a thing is in a different room from the actor, too far for
   * `smell <thing>`. A thing in no room at all is not too far.
   *
   * @param actor - Who smells
   * @param thing - The thing asked about
   * @param world - The live world
   */
  static isTooFar(actor: IFEntity, thing: IFEntity, world: WorldModel): boolean {
    return world.getContainingRoom(actor.id) !== undefined
      && world.getContainingRoom(thing.id) !== undefined
      && !this.isNear(actor, thing, world);
  }

  /** Whether a thing has a smell at all. */
  private static hasScent(thing: IFEntity): boolean {
    return thing.has(TraitType.SCENT)
      || thing.has(TraitType.EDIBLE)
      || thing.has(TraitType.ACTOR)
      || thing.get(LightSourceTrait)?.isLit === true;
  }

  /** Whether a closed container is anywhere around a thing. */
  private static isShutIn(thingId: EntityId, world: WorldModel): boolean {
    const seen = new Set<EntityId>([thingId]);
    let locationId = world.getLocation(thingId);
    while (locationId !== undefined && !seen.has(locationId)) {
      seen.add(locationId);
      const holder = world.getEntity(locationId);
      if (!holder || holder.has(TraitType.ROOM)) return false;
      if (holder.has(TraitType.CONTAINER) && holder.has(TraitType.OPENABLE) && !OpenableBehavior.isOpen(holder)) return true;
      locationId = world.getLocation(locationId);
    }
    return false;
  }

  /**
   * Whether the door joining two rooms is open. A door with nothing to open
   * counts as open. With two such doors, one standing in the actor's room
   * is asked first.
   */
  private static openDoorBetween(roomId: EntityId, otherId: EntityId, world: WorldModel): boolean {
    const joining = world.findByTrait(TraitType.DOOR).filter((door) => {
      const trait = door.get(DoorTrait);
      return (trait?.room1 === roomId && trait.room2 === otherId) || (trait?.room1 === otherId && trait.room2 === roomId);
    });
    const door = joining.find((candidate) => world.getLocation(candidate.id) === roomId)
      ?? joining.find((candidate) => world.getLocation(candidate.id) === otherId);
    return door !== undefined && (!door.has(TraitType.OPENABLE) || OpenableBehavior.isOpen(door));
  }
}
