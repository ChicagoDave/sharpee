/**
 * PerceptionService - what an actor perceives of an event
 *
 * The one home of that question, for the player and every other actor.
 * `filterEvents` is the player's reader of the answer: it picks the line an
 * event is told through, and says so when a description cannot be perceived.
 *
 * Public interface: `PerceptionService`; the contract's types re-exported
 *   from `@sharpee/if-services`.
 * Owner context: `@sharpee/stdlib` — perception.
 *
 * References: ADR-069 (perception-based event filtering), ADR-400
 * (perception runs for every actor).
 */

import { type ISemanticEvent, type Presence } from '@sharpee/core';
import { IFEntity, type IWorldModel, TraitType, HearingBehavior, LightSourceBehavior, SmellBehavior, VisibilityBehavior, WorldModel } from '@sharpee/world-model';
import { SOUND_EVENT_TYPES } from '@sharpee/if-domain';
import { SENSE_PRECEDENCE } from '@sharpee/if-services';

// Re-export interface types from if-services for convenience
export type {
  Sense,
  Rendering,
  PerSenseRenderings,
  PerceptionBlockReason,
  PerceptionBlockedData,
  IPerceptionService,
  Percept,
  Presence,
  Sensed,
} from '@sharpee/if-services';

import type {
  Sense,
  PerSenseRenderings,
  PerceptionBlockReason,
  PerceptionBlockedData,
  IPerceptionService,
  Percept,
  Sensed,
} from '@sharpee/if-services';

/** The senses an event declares it can be perceived through, if it does. */
function declaredRenderings(event: ISemanticEvent): PerSenseRenderings | undefined {
  return (event.data as { renderings?: PerSenseRenderings } | undefined)?.renderings;
}

/**
 * Default implementation of IPerceptionService
 *
 * What keeps an event from an actor who was there:
 * - Darkness (room is dark, no light source)
 * - Blindness (future: actor has blind trait)
 * - Blindfold (future: actor wearing something over eyes)
 * - Who did it is out of sight (hidden, or enclosed)
 */
export class PerceptionService implements IPerceptionService {
  /**
   * What one actor perceives of one event (ADR-400 D2).
   *
   * An actor is present at its own event and needs no sight of itself, but
   * a description still needs sight: LOOK in the dark is the looker's own.
   */
  perceive(event: ISemanticEvent, actor: IFEntity, world: IWorldModel): Percept {
    if (event.type === SOUND_EVENT_TYPES.AUDIBILITY_HEARD) {
      return this.perceiveHearing(event, actor, world);
    }

    const place = event.entities?.location;
    const isOwn = event.entities?.actor === actor.id;
    const reachesPlayer = place === undefined && this.isPlayer(actor, world);
    const presence: Presence = isOwn || reachesPlayer
      ? 'present'
      : place === undefined ? 'absent' : this.presenceOf(actor, place, world);
    if (presence === 'absent') {
      return { event, presence, perceived: false };
    }

    const room = this.getActorRoom(actor, world);

    const renderings = declaredRenderings(event);
    if (renderings !== undefined) {
      const sense = SENSE_PRECEDENCE.find(
        (candidate) => renderings[candidate] !== undefined && this.hasSense(actor, room, world, candidate)
      );
      return sense !== undefined
        ? { event, presence, perceived: true, sense }
        : { event, presence, perceived: false, blocked: this.getBlockReason(actor, room, world) };
    }

    if (this.isVisualEvent(event)) {
      return this.hasSense(actor, room, world, 'sight')
        ? { event, presence, perceived: true, sense: 'sight' }
        : { event, presence, perceived: false, blocked: this.getBlockReason(actor, room, world) };
    }

    if (isOwn || reachesPlayer) {
      return { event, presence, perceived: true };
    }

    return this.perceiveBySight(event, presence, actor, room, world);
  }

  /** What one actor senses where it stands (ADR-418 D2). Each sense is asked of its own system. */
  sensedBy(actor: IFEntity, world: IWorldModel): readonly Sensed[] {
    const live = world as WorldModel;
    const sensed = new Map<IFEntity, Set<Sense>>();
    const by = (sense: Sense, entities: readonly IFEntity[]): void => {
      for (const entity of entities) {
        if (entity.id === actor.id) continue;
        const senses = sensed.get(entity);
        if (senses) senses.add(sense);
        else sensed.set(entity, new Set([sense]));
      }
    };
    // In the dark only a light is seen: the room is known, and what is carried is felt.
    const room = this.getActorRoom(actor, world);
    const dark = room !== null && !this.canSeeVisually(actor, room, world);
    by('sight', live.getVisible(actor.id).filter((thing) => !dark || (thing.has(TraitType.LIGHT_SOURCE) && LightSourceBehavior.givesLight(thing, live))));
    by('hearing', live.findByTrait(TraitType.SOUNDING).filter((thing) => HearingBehavior.hearsFully(actor, thing, live)));
    by('smell', live.findByTrait(TraitType.SCENT).filter((thing) => SmellBehavior.canSmell(actor, thing, live)));
    by('touch', live.getContents(actor.id));
    return [...sensed].map(([entity, senses]) => ({ entity, senses: [...senses] }));
  }

  /**
   * Turn what the player perceived into the events the player is told.
   *
   * An event the player was absent from passes through untouched: turning
   * it into "you can't see" would narrate the wrong place (ADR-328 D3). An
   * event that declares its senses stays the fact it is and takes the
   * chosen sense's line. A description or a declared event that did not
   * reach the player becomes a perception-blocked event.
   */
  filterEvents(
    events: ISemanticEvent[],
    actor: IFEntity,
    world: IWorldModel
  ): ISemanticEvent[] {
    const location = this.getActorRoom(actor, world);
    if (!location) {
      return events; // Can't determine location, pass through
    }

    return events.map((event) => {
      const percept = this.perceive(event, actor, world);
      if (percept.presence === 'absent') {
        return event;
      }

      const renderings = declaredRenderings(event);
      if (renderings === undefined && !this.isVisualEvent(event)) {
        return event;
      }
      if (!percept.perceived) {
        return this.createPerceptionBlockedEvent(event, percept.blocked ?? 'unknown');
      }

      const chosen = percept.sense && renderings?.[percept.sense];
      if (!chosen) {
        return event;
      }
      const { renderings: _declared, ...facts } = event.data as Record<string, unknown>;
      return { ...event, data: { ...facts, messageId: chosen.messageId, params: chosen.params } };
    });
  }

  /**
   * A hearing belongs to its listener and reaches nobody else (ADR-400 D2
   * rule 7). It happened where the listener is; the location it names is
   * the sound's.
   */
  private perceiveHearing(event: ISemanticEvent, actor: IFEntity, world: IWorldModel): Percept {
    const listenerId = event.entities?.target;
    if (listenerId === actor.id) {
      return { event, presence: 'present', perceived: true, sense: 'hearing' };
    }
    const presence = listenerId === undefined ? 'absent' : this.presenceOf(actor, listenerId, world);
    return { event, presence, perceived: false };
  }

  /**
   * Sight of an act is sight of its actor (ADR-400 D2 rule 6), asked of the
   * visibility system. An event nobody did, or whose actor has left the
   * place since, is seen when the room is not dark for the perceiver.
   */
  private perceiveBySight(
    event: ISemanticEvent,
    presence: Presence,
    actor: IFEntity,
    room: IFEntity | null,
    world: IWorldModel
  ): Percept {
    const doerId = event.entities.actor;
    const doer = doerId === undefined ? undefined : world.getEntity(doerId);
    const place = event.entities.location;
    const stillThere = doer !== undefined && place !== undefined && this.presenceOf(doer, place, world) !== 'absent';
    const seen = stillThere ? world.canSee(actor.id, doer.id) : this.hasSense(actor, room, world, 'sight');
    if (seen) {
      return { event, presence, perceived: true, sense: 'sight' };
    }
    const reason = this.getBlockReason(actor, room, world);
    return { event, presence, perceived: false, blocked: reason === 'unknown' ? 'out-of-sight' : reason };
  }

  /** Whether an actor holds the player role. */
  private isPlayer(actor: IFEntity, world: IWorldModel): boolean {
    return world.hasPlayerCharacter && world.playerCharacter.id === actor.id;
  }

  /** Whether an actor has a sense where it stands; outside any room nothing dulls one. */
  private hasSense(actor: IFEntity, room: IFEntity | null, world: IWorldModel, sense: Sense): boolean {
    return room === null || this.canPerceive(actor, room, world, sense);
  }

  /**
   * Check if an actor can perceive using a specific sense.
   */
  canPerceive(
    actor: IFEntity,
    location: IFEntity,
    world: IWorldModel,
    sense: Sense
  ): boolean {
    switch (sense) {
      case 'sight':
        return this.canSeeVisually(actor, location, world);
      case 'hearing':
        return this.canHear(actor, location, world);
      case 'smell':
        return this.canSmell(actor, location, world);
      case 'touch':
        return this.canTouch(actor, location, world);
      default:
        return true;
    }
  }

  /**
   * The observer's presence relative to where an event happened (ADR-328 D3).
   *
   * Co-location rules (the loader's former `playerPresentAt`): a room means
   * the observer is in that room; a region means the observer is in one of
   * its member rooms (ADR-236 D4); anything else
   * means the two share a containing room. Presence, not sight — the snake
   * speaks in darkness. A co-located observer carrying a concealed state is
   * `concealed` (ADR-144's eavesdropping case).
   */
  presenceOf(observer: IFEntity, locationId: string, world: IWorldModel): Presence {
    if (!this.isCoLocated(observer, locationId, world)) {
      return 'absent';
    }
    return observer.has(TraitType.CONCEALED_STATE) ? 'concealed' : 'present';
  }

  private isCoLocated(observer: IFEntity, locationId: string, world: IWorldModel): boolean {
    if (observer.id === locationId) return true;
    const place = world.getEntity(locationId);
    if (!place) return false;
    if (place.has(TraitType.REGION)) return world.isInRegion(observer.id, locationId);
    const observerRoom = world.getContainingRoom(observer.id)?.id ?? world.getLocation(observer.id);
    if (place.has(TraitType.ROOM)) return observerRoom === locationId;
    const placeRoom = world.getContainingRoom(locationId)?.id ?? world.getLocation(locationId);
    return placeRoom !== undefined && placeRoom === observerRoom;
  }

  /**
   * Check if actor can see in the given location.
   *
   * Checks (in order):
   * 1. Actor blindness trait
   * 2. Actor wearing blindfold
   * 3. Location darkness (via VisibilityBehavior)
   */
  private canSeeVisually(
    actor: IFEntity,
    location: IFEntity,
    world: IWorldModel
  ): boolean {
    // Check actor state first
    if (this.isBlind(actor)) {
      return false;
    }

    if (this.isWearingBlindfold(actor, world)) {
      return false;
    }

    // Check environmental darkness, as this actor meets it: a night-vision
    // observer sees its own dark room (ADR-374 D5).
    // Note: VisibilityBehavior expects a concrete WorldModel
    // We cast here since IWorldModel is compatible
    if (VisibilityBehavior.isDarkFor(actor, location, world as WorldModel)) {
      return false;
    }

    return true;
  }

  /**
   * Whether an actor hears what is at a place: a room, or a thing
   * (ADR-401 D5). Only a hearer does.
   */
  private canHear(
    actor: IFEntity,
    location: IFEntity,
    world: IWorldModel
  ): boolean {
    return HearingBehavior.canHear(actor, location, world as WorldModel);
  }

  /**
   * Check if actor can smell. Currently always true (future extension point).
   */
  private canSmell(
    _actor: IFEntity,
    _location: IFEntity,
    _world: IWorldModel
  ): boolean {
    return true;
  }

  /**
   * Check if actor can touch. Currently always true (future extension point).
   */
  private canTouch(
    _actor: IFEntity,
    _location: IFEntity,
    _world: IWorldModel
  ): boolean {
    return true;
  }

  /**
   * Check if an actor has a blindness trait.
   */
  private isBlind(_actor: IFEntity): boolean {
    // Future: check for BLIND trait
    // For now, no actors are blind
    return false;
  }

  /**
   * Check if an actor is wearing something that blocks vision.
   */
  private isWearingBlindfold(_actor: IFEntity, _world: IWorldModel): boolean {
    // Future: check worn items for blindfold trait
    // For now, no items are blindfolds
    return false;
  }

  /**
   * Get the room an actor is currently in.
   */
  private getActorRoom(actor: IFEntity, world: IWorldModel): IFEntity | null {
    return world.getContainingRoom(actor.id) || null;
  }

  /**
   * Check if an event requires visual perception.
   */
  private isVisualEvent(event: ISemanticEvent): boolean {
    // Room descriptions always require sight
    if (event.type === 'if.event.room.description') {
      return true;
    }

    // Contents lists require sight
    if (event.type === 'if.event.contents.listed') {
      return true;
    }

    // action.success with contents_list messageId requires sight
    if (event.type === 'action.success') {
      const data = event.data as { messageId?: string } | undefined;
      if (data?.messageId === 'contents_list') {
        return true;
      }
    }

    return false;
  }

  /**
   * Create a perception-blocked event to replace a filtered event.
   */
  private createPerceptionBlockedEvent(
    originalEvent: ISemanticEvent,
    reason: PerceptionBlockReason
  ): ISemanticEvent {
    const blockedData: PerceptionBlockedData = {
      originalType: originalEvent.type,
      reason,
      sense: 'sight',
      originalData: originalEvent.data,
    };

    return {
      ...originalEvent,
      type: 'if.event.perception.blocked',
      data: blockedData,
    };
  }

  /**
   * Determine why perception is blocked.
   */
  private getBlockReason(
    actor: IFEntity,
    room: IFEntity | null,
    world: IWorldModel
  ): PerceptionBlockReason {
    if (this.isBlind(actor)) {
      return 'blindness';
    }

    if (this.isWearingBlindfold(actor, world)) {
      return 'blindfolded';
    }

    if (room && VisibilityBehavior.isDarkFor(actor, room, world as WorldModel)) {
      return 'darkness';
    }

    return 'unknown';
  }
}
