/**
 * HearingBehavior — the one answer to "does this sound reach this hearer,
 * and how clearly?"
 *
 * A system in ADR-379's sense: one rule over the whole world, asked by
 * everything that needs to know what someone hears.
 *
 * The rule (ADR-401 D1):
 * - The player, a carrier of `ListenerTrait` and a carrier of
 *   `AcuteHearingTrait` are hearers. Nobody else hears.
 * - A sound is heard in its own room. It leaves the room by an exit marked
 *   `audible` or a wall with an `AcousticTrait`, and passes through as many
 *   of them as its loudness allows. For an acute hearer it leaves by every
 *   exit and wall.
 * - An exit hidden by its `while` condition carries nothing. A blocked exit
 *   still carries sound, and a door sets the cost by being open or closed.
 *   A computed exit carries nothing, because it has no fixed destination.
 * - A thing in a closed container is heard only at `raised` or louder,
 *   unless the hearer is in that container too.
 * - Clarity is the loudness budget less the cost of the path (ADR-172).
 *
 * Every function reads the world and changes nothing.
 *
 * Public interface: HearingBehavior.isHearer, hearers, hearersInReach, hear, canHear, carry, clarityToTier;
 *   the types SoundSource, Hearing, HearingWays.
 * Owner context: `@sharpee/world-model` — hearing (the system's home).
 */

import type { EntityId } from '@sharpee/core';
import { VOLUME_TIER_BUDGETS, type AudibilityTier, type VolumeTier } from '@sharpee/if-domain';
import type { ExitKey } from '../constants/directions.js';
import { IFEntity } from '../entities/if-entity.js';
import { WallEntity } from '../entities/wall-entity.js';
import { AcousticTrait, ACOUSTIC_TIER_COSTS } from '../traits/acoustic/acousticTrait.js';
import { AcousticDampenerTrait } from '../traits/acoustic/acousticDampenerTrait.js';
import { findTraitsOnObstructors } from '../traits/obstructor-protocol.js';
import { OpenableBehavior } from '../traits/openable/openableBehavior.js';
import { RoomTrait, type IExitInfo } from '../traits/room/roomTrait.js';
import { SoundingTrait } from '../traits/sounding/soundingTrait.js';
import { TraitType } from '../traits/trait-types.js';
import { PresenceBehavior } from './PresenceBehavior.js';
import { TraversalBehavior } from './TraversalBehavior.js';
import type { WorldModel } from './WorldModel.js';

/** A sound to ask about: where it is made, how loud, and what makes it. */
export interface SoundSource {
  /** The room the sound is made in. */
  roomId: EntityId;
  /** How loud it is, on ADR-172's scale. */
  tier: VolumeTier;
  /** The thing that makes it. When given, a closed container around it counts. */
  thingId?: EntityId;
}

/** What reached a hearer. */
export interface Hearing {
  /** How clearly it was heard. */
  tier: Exclude<AudibilityTier, 'silent'>;
  /** The room the hearer is in. */
  hearerRoomId: EntityId;
  /** The wall the sound came through, when its path crossed exactly one. */
  wallId?: EntityId;
}

/** Which ways carry sound: those the story marked, or every exit and wall. */
export type HearingWays = 'audible' | 'every';

/** One way out of a room for a sound, and what it costs. */
interface AcousticEdge {
  to: EntityId;
  cost: number;
  wallId?: EntityId;
}

/** The cheapest path between two rooms. */
interface AcousticPath {
  cost: number;
  wallIds: EntityId[];
}

export class HearingBehavior {
  /**
   * Whether an entity hears at all: the player, a listener, or an actor with
   * acute hearing.
   *
   * @param entity - The entity asked about
   * @param world - The live world
   */
  static isHearer(entity: IFEntity, world: WorldModel): boolean {
    return entity.has(TraitType.LISTENER)
      || entity.has(TraitType.ACUTE_HEARING)
      || (world.hasPlayerCharacter && world.playerCharacter.id === entity.id);
  }

  /**
   * Everyone who hears at all, wherever they are.
   *
   * @param world - The live world
   * @returns The hearers, sorted by entity id
   */
  static hearers(world: WorldModel): IFEntity[] {
    const hearers = new Map<EntityId, IFEntity>();
    for (const type of [TraitType.LISTENER, TraitType.ACUTE_HEARING]) {
      for (const hearer of world.findByTrait(type)) hearers.set(hearer.id, hearer);
    }
    if (world.hasPlayerCharacter) hearers.set(world.playerCharacter.id, world.playerCharacter);
    return [...hearers.values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  }

  /**
   * The hearers a sound made in a room could reach, however loud it is: those
   * in the room, those joined to it by ways that carry sound, and acute
   * hearers joined to it by any exit or wall.
   *
   * @param roomId - The room the sound is made in
   * @param world - The live world
   * @returns The hearers, sorted by entity id
   */
  static hearersInReach(roomId: EntityId, world: WorldModel): IFEntity[] {
    const reached = new Map<HearingWays, Set<EntityId>>();
    return this.hearers(world).filter((hearer) => {
      const hearerRoomId = this.roomOf(hearer, world);
      if (hearerRoomId === undefined || hearerRoomId === roomId) return hearerRoomId === roomId;
      const ways = this.waysFor(hearer);
      let rooms = reached.get(ways);
      if (!rooms) reached.set(ways, rooms = this.roomsJoinedTo(roomId, ways, world));
      return rooms.has(hearerRoomId);
    });
  }

  /**
   * What a hearer hears of a sound, by the authored rule.
   *
   * @param source - The sound
   * @param hearer - Who might hear it
   * @param world - The live world
   * @returns How it was heard, or null when the entity is not a hearer or
   *   the sound does not reach it
   */
  static hear(source: SoundSource, hearer: IFEntity, world: WorldModel): Hearing | null {
    if (!this.isHearer(hearer, world)) return null;
    return this.carry(source, hearer, this.waysFor(hearer), world);
  }

  /**
   * Whether someone can hear a thing where it is now, at the thing's own
   * loudness: its `SoundingTrait` tier, or `normal` when it has none
   * (ADR-401 D5). A door or a backdrop is heard from any room it is
   * present at.
   *
   * @param hearer - Who might hear it
   * @param thing - What they might hear; a room stands for itself
   * @param world - The live world
   * @returns false when the hearer hears nothing at all, or the thing is nowhere
   */
  static canHear(hearer: IFEntity, thing: IFEntity, world: WorldModel): boolean {
    return this.hearingsOf(hearer, thing, world).length > 0;
  }

  /**
   * Whether a thing's sound reaches someone fully, so that they know what
   * makes it.
   *
   * @param hearer - Who might hear it
   * @param thing - What they might hear
   * @param world - The live world
   * @returns false when it does not reach them, or arrives fainter
   */
  static hearsFully(hearer: IFEntity, thing: IFEntity, world: WorldModel): boolean {
    return this.hearingsOf(hearer, thing, world).some((hearing) => hearing.tier === 'full');
  }

  /** How a thing's sound reaches a hearer from each room the thing is present in. */
  private static hearingsOf(hearer: IFEntity, thing: IFEntity, world: WorldModel): Hearing[] {
    const tier = thing.get<SoundingTrait>(TraitType.SOUNDING)?.tier ?? 'normal';
    const homeId = thing.has(TraitType.ROOM) ? thing.id : world.getContainingRoom(thing.id)?.id;
    const roomIds = new Set(PresenceBehavior.roomsBeyondHome(thing));
    if (homeId !== undefined) roomIds.add(homeId);
    return [...roomIds].flatMap((roomId) => this.hear({ roomId, tier, thingId: thing.id }, hearer, world) ?? []);
  }

  /**
   * How clearly a sound arrives where an entity is, over the given ways,
   * without asking whether the entity is a hearer. Use `hear` for what
   * someone hears.
   *
   * @param source - The sound
   * @param hearer - The entity it would reach
   * @param ways - Which exits and walls carry it
   * @param world - The live world
   * @returns How it arrives, or null when it does not or the entity is in no room
   */
  static carry(source: SoundSource, hearer: IFEntity, ways: HearingWays, world: WorldModel): Hearing | null {
    const hearerRoomId = this.roomOf(hearer, world);
    if (hearerRoomId === undefined) return null;
    if (source.thingId !== undefined && !this.escapesContainers(source.thingId, source.tier, hearer, world)) return null;

    const path = this.cheapestPath(source.roomId, hearerRoomId, ways, world);
    if (!path) return null;
    const tier = this.clarityToTier(VOLUME_TIER_BUDGETS[source.tier] - path.cost);
    if (tier === 'silent') return null;
    return {
      tier,
      hearerRoomId,
      ...(path.wallIds.length === 1 ? { wallId: path.wallIds[0] } : {}),
    };
  }

  /**
   * How clearly a sound is heard, by ADR-172's table.
   *
   * @param clarity - The loudness budget less the cost of the path
   */
  static clarityToTier(clarity: number): AudibilityTier {
    if (clarity >= 4) return 'full';
    if (clarity === 3) return 'muffled';
    if (clarity === 2) return 'fragments';
    if (clarity === 1) return 'presence-only';
    return 'silent';
  }

  /**
   * Whether a thing's sound gets out of the closed containers around it: it
   * is `raised` or louder, or each of them holds the hearer too (ADR-392 D5,
   * ADR-401 D5 as amended 2026-12-24).
   */
  private static escapesContainers(thingId: EntityId, tier: VolumeTier, hearer: IFEntity, world: WorldModel): boolean {
    if (VOLUME_TIER_BUDGETS[tier] >= VOLUME_TIER_BUDGETS.raised) return true;
    const aroundHearer = new Set(this.holdersOf(hearer.id, world).map((holder) => holder.id));
    return this.holdersOf(thingId, world).every((holder) =>
      !holder.has(TraitType.CONTAINER)
      || !holder.has(TraitType.OPENABLE)
      || OpenableBehavior.isOpen(holder)
      || aroundHearer.has(holder.id));
  }

  /** Everything an entity is in or on, from the inside out, up to its room. */
  private static holdersOf(entityId: EntityId, world: WorldModel): IFEntity[] {
    const holders: IFEntity[] = [];
    const seen = new Set<EntityId>([entityId]);
    let locationId = world.getLocation(entityId);
    while (locationId !== undefined && !seen.has(locationId)) {
      seen.add(locationId);
      const holder = world.getEntity(locationId);
      if (!holder || holder.has(TraitType.ROOM)) break;
      holders.push(holder);
      locationId = world.getLocation(locationId);
    }
    return holders;
  }

  /** The ways that carry sound to a hearer. */
  private static waysFor(hearer: IFEntity): HearingWays {
    return hearer.has(TraitType.ACUTE_HEARING) ? 'every' : 'audible';
  }

  /** The room an entity is in, or is. */
  private static roomOf(entity: IFEntity, world: WorldModel): EntityId | undefined {
    return entity.has(TraitType.ROOM) ? entity.id : world.getContainingRoom(entity.id)?.id;
  }

  /** Every room a sound could get to from a room, itself included. */
  private static roomsJoinedTo(roomId: EntityId, ways: HearingWays, world: WorldModel): Set<EntityId> {
    const joined = new Set<EntityId>([roomId]);
    // A set visits what is added to it while it is being walked.
    for (const from of joined) {
      for (const edge of this.edgesFrom(from, ways, world)) joined.add(edge.to);
    }
    return joined;
  }

  /** The ways a sound can leave a room, with their costs. */
  private static edgesFrom(roomId: EntityId, ways: HearingWays, world: WorldModel): AcousticEdge[] {
    const room = world.getEntity(roomId);
    const roomTrait = room?.get(RoomTrait);
    if (!room || !roomTrait) return [];

    const edges: AcousticEdge[] = [];
    for (const key of Object.keys(roomTrait.exits ?? {}) as ExitKey[]) {
      const exit = TraversalBehavior.exitOf(world, room, key);
      if (!exit || (ways === 'audible' && exit.audible !== true)) continue;
      edges.push({ to: exit.destination, cost: this.exitCost(exit, world) });
    }
    for (const wallId of roomTrait.walls ?? []) {
      const wall = world.getEntity(wallId);
      if (!(wall instanceof WallEntity)) continue;
      if (ways === 'audible' && !wall.has(TraitType.ACOUSTIC)) continue;
      const otherRoomId = wall.otherRoom(roomId);
      const cost = this.wallCost(wall, world);
      // A soundproof wall costs Infinity, so it is no way at all.
      if (!otherRoomId || !Number.isFinite(cost)) continue;
      edges.push({ to: otherRoomId, cost, wallId });
    }
    return edges;
  }

  /** An open passage or door costs 1, a closed door 4 (ADR-172). */
  private static exitCost(exit: IExitInfo, world: WorldModel): number {
    const door = exit.via !== undefined ? world.getEntity(exit.via) : undefined;
    return door?.has(TraitType.OPENABLE) && !OpenableBehavior.isOpen(door) ? 4 : 1;
  }

  /**
   * A wall's own cost plus what stands against either side of it, never
   * below 0: a hole in a wall does not make a sound louder.
   */
  private static wallCost(wall: WallEntity, world: WorldModel): number {
    const base = ACOUSTIC_TIER_COSTS[wall.get<AcousticTrait>(TraitType.ACOUSTIC)?.tier ?? 'default'];
    const dampeners = findTraitsOnObstructors<AcousticDampenerTrait>(wall, TraitType.ACOUSTIC_DAMPENER, world);
    return Math.max(0, dampeners.reduce((cost, { trait }) => cost + trait.contribution, base));
  }

  /**
   * The cheapest path between two rooms (Dijkstra). It costs the sum of its
   * edges, plus 1 for each room passed through on the way.
   */
  private static cheapestPath(from: EntityId, to: EntityId, ways: HearingWays, world: WorldModel): AcousticPath | null {
    const reached = new Map<EntityId, AcousticPath>([[from, { cost: 0, wallIds: [] }]]);
    const done = new Set<EntityId>();

    for (;;) {
      let nearest: EntityId | undefined;
      let path: AcousticPath | undefined;
      for (const [roomId, candidate] of reached) {
        if (!done.has(roomId) && (path === undefined || candidate.cost < path.cost)) {
          nearest = roomId;
          path = candidate;
        }
      }
      if (nearest === undefined || path === undefined) return null;
      if (nearest === to) return path;
      done.add(nearest);

      const passing = nearest === from ? 0 : 1;
      for (const edge of this.edgesFrom(nearest, ways, world)) {
        if (done.has(edge.to)) continue;
        const cost = path.cost + passing + edge.cost;
        const known = reached.get(edge.to);
        if (known && known.cost <= cost) continue;
        reached.set(edge.to, {
          cost,
          wallIds: edge.wallId !== undefined ? [...path.wallIds, edge.wallId] : path.wallIds,
        });
      }
    }
  }
}
