/**
 * What one actor perceives of one event: `PerceptionService.perceive`, a
 * test for each rule, on a real world with the real visibility system.
 *
 * Public interface: none (tests).
 * Owner context: `@sharpee/stdlib` — perception.
 *
 * References: ADR-400 D2 (the rules), Acceptance 1.
 */

import { beforeEach, describe, expect, test } from 'vitest';
import type { ISemanticEvent } from '@sharpee/core';
import {
  ActorTrait,
  ConcealedStateTrait,
  EntityType,
  IFEntity,
  NightVisionTrait,
  RoomTrait,
  ListenerTrait,
  SupporterTrait,
  WorldModel,
  registerConcealedVisibilityBehavior,
} from '@sharpee/world-model';
import { PerceptionService } from '../../../src/services/PerceptionService';

describe('PerceptionService.perceive', () => {
  const service = new PerceptionService();
  let world: WorldModel;
  let refectory: IFEntity;
  let cloister: IFEntity;
  let undercroft: IFEntity;
  let player: IFEntity;
  let orrin: IFEntity;
  let vey: IFEntity;

  function person(name: string, room: IFEntity): IFEntity {
    const actor = world.createEntity(name, EntityType.ACTOR);
    actor.add(new ActorTrait({ isPlayable: name === 'Alex' }));
    world.moveEntity(actor.id, room.id);
    return actor;
  }

  function room(name: string, dark = false): IFEntity {
    const place = world.createEntity(name, EntityType.ROOM);
    place.add(new RoomTrait({ requiresLight: dark }));
    return place;
  }

  function happened(
    type: string,
    entities: ISemanticEvent['entities'],
    data: ISemanticEvent['data'] = {}
  ): ISemanticEvent {
    return { id: 'e1', type, timestamp: 1, entities, data };
  }

  function hide(actor: IFEntity, behind: IFEntity): void {
    actor.add(new ConcealedStateTrait({ targetId: behind.id, position: 'behind', quality: 'good' }));
  }

  beforeEach(() => {
    world = new WorldModel();
    registerConcealedVisibilityBehavior(world);
    refectory = room('Refectory');
    cloister = room('Cloister');
    undercroft = room('Undercroft', true);
    player = person('Alex', refectory);
    orrin = person('Orrin', refectory);
    vey = person('Vey', refectory);
    world.setPlayer(player.id);
  });

  describe('rule 1: an actor is present at its own event', () => {
    test('and perceives it from another room, in the dark, or hidden', () => {
      world.moveEntity(orrin.id, undercroft.id);
      hide(orrin, undercroft);
      const own = happened('if.event.taken', { actor: orrin.id, location: refectory.id });
      expect(service.perceive(own, orrin, world)).toEqual({ event: own, presence: 'present', perceived: true });
    });

    test('but LOOK in the dark still shows the looker nothing', () => {
      world.moveEntity(player.id, undercroft.id);
      const look = happened('if.event.room.description', { actor: player.id, location: undercroft.id });
      expect(service.perceive(look, player, world)).toEqual({
        event: look, presence: 'present', perceived: false, blocked: 'darkness',
      });
    });
  });

  describe('rule 2: presence is where the event happened', () => {
    test('an actor on a supporter in the room is present', () => {
      const bench = world.createEntity('bench', EntityType.SUPPORTER);
      bench.add(new SupporterTrait());
      world.moveEntity(bench.id, refectory.id);
      world.moveEntity(orrin.id, bench.id);
      const theft = happened('if.event.taken', { actor: player.id, location: refectory.id });
      expect(service.perceive(theft, orrin, world)).toEqual({
        event: theft, presence: 'present', perceived: true, sense: 'sight',
      });
    });

    test('an event with no location reaches the player and nobody else', () => {
      const nowhere = happened('game.message', {});
      expect(service.perceive(nowhere, player, world)).toEqual({ event: nowhere, presence: 'present', perceived: true });
      expect(service.perceive(nowhere, orrin, world)).toEqual({ event: nowhere, presence: 'absent', perceived: false });
    });
  });

  test('rule 3: an actor who was elsewhere does not perceive it', () => {
    world.moveEntity(orrin.id, cloister.id);
    const theft = happened('if.event.taken', { actor: player.id, location: refectory.id });
    expect(service.perceive(theft, orrin, world)).toEqual({ event: theft, presence: 'absent', perceived: false });
  });

  describe('rule 4: an event that declares its senses', () => {
    const line = { messageId: 'bell.falls', params: {} };

    test('comes through the first declared sense the actor has', () => {
      const fall = happened('if.event.bell.fell', { location: undercroft.id }, {
        renderings: { hearing: line, sight: line },
      });
      const mole = person('mole', undercroft);
      mole.add(new NightVisionTrait());
      world.moveEntity(orrin.id, undercroft.id);
      expect(service.perceive(fall, orrin, world)).toMatchObject({ perceived: false });
      orrin.add(new ListenerTrait());
      expect(service.perceive(fall, mole, world)).toMatchObject({ perceived: true, sense: 'sight' });
      expect(service.perceive(fall, orrin, world)).toMatchObject({ perceived: true, sense: 'hearing' });
    });

    test('is not perceived when the actor has none of them, and says why', () => {
      world.moveEntity(orrin.id, undercroft.id);
      const seenOnly = happened('if.event.bell.fell', { location: undercroft.id }, { renderings: { sight: line } });
      expect(service.perceive(seenOnly, orrin, world)).toEqual({
        event: seenOnly, presence: 'present', perceived: false, blocked: 'darkness',
      });
    });
  });

  test('rule 5: a contents list needs sight, of the room and not of whoever asked for it', () => {
    hide(vey, refectory);
    const list = happened('if.event.contents.listed', { actor: vey.id, location: refectory.id });
    expect(service.perceive(list, orrin, world)).toMatchObject({ perceived: true, sense: 'sight' });
    world.moveEntity(orrin.id, undercroft.id);
    const darkList = happened('if.event.contents.listed', { actor: vey.id, location: undercroft.id });
    expect(service.perceive(darkList, orrin, world)).toMatchObject({ perceived: false, blocked: 'darkness' });
  });

  describe('rule 6: sight of an act is sight of its actor', () => {
    test('a hidden actor’s act goes unseen in a lit room', () => {
      hide(player, refectory);
      const theft = happened('if.event.taken', { actor: player.id, location: refectory.id });
      expect(service.perceive(theft, orrin, world)).toEqual({
        event: theft, presence: 'present', perceived: false, blocked: 'out-of-sight',
      });
    });

    test('a hidden watcher sees an act in the open, and is concealed', () => {
      hide(orrin, refectory);
      const theft = happened('if.event.taken', { actor: player.id, location: refectory.id });
      expect(service.perceive(theft, orrin, world)).toMatchObject({ presence: 'concealed', perceived: true, sense: 'sight' });
    });

    test('in a dark room only an actor with night vision sees it', () => {
      const mole = person('mole', undercroft);
      mole.add(new NightVisionTrait());
      world.moveEntity(orrin.id, undercroft.id);
      world.moveEntity(player.id, undercroft.id);
      const theft = happened('if.event.taken', { actor: player.id, location: undercroft.id });
      expect(service.perceive(theft, mole, world)).toMatchObject({ perceived: true, sense: 'sight' });
      expect(service.perceive(theft, orrin, world)).toMatchObject({ perceived: false, blocked: 'darkness' });
    });

    test('someone who has since left was seen leaving, unless the room was dark', () => {
      const leaves = happened('if.event.actor_exited', { actor: vey.id, location: refectory.id });
      world.moveEntity(vey.id, cloister.id);
      expect(service.perceive(leaves, orrin, world)).toEqual({
        event: leaves, presence: 'present', perceived: true, sense: 'sight',
      });
      world.moveEntity(orrin.id, undercroft.id);
      const leavesInTheDark = happened('if.event.actor_exited', { actor: vey.id, location: undercroft.id });
      expect(service.perceive(leavesInTheDark, orrin, world)).toMatchObject({ perceived: false, blocked: 'darkness' });
    });

    test('an event nobody did is seen in a lit room and not in a dark one', () => {
      const falls = happened('if.event.shelf.fell', { location: refectory.id });
      expect(service.perceive(falls, orrin, world)).toMatchObject({ perceived: true, sense: 'sight' });
      world.moveEntity(orrin.id, undercroft.id);
      const fallsInTheDark = happened('if.event.shelf.fell', { location: undercroft.id });
      expect(service.perceive(fallsInTheDark, orrin, world)).toMatchObject({ perceived: false, blocked: 'darkness' });
    });
  });

  test('rule 7: a hearing reaches its listener and nobody beside them', () => {
    world.moveEntity(orrin.id, cloister.id);
    const tolling = happened('sound.audibility.heard', { target: orrin.id, location: refectory.id });
    expect(service.perceive(tolling, orrin, world)).toEqual({
      event: tolling, presence: 'present', perceived: true, sense: 'hearing',
    });
    const beside = person('Brannoc', cloister);
    expect(service.perceive(tolling, beside, world)).toEqual({ event: tolling, presence: 'present', perceived: false });
    expect(service.perceive(tolling, player, world)).toEqual({ event: tolling, presence: 'absent', perceived: false });
  });

  describe('the player’s filter reads the percept', () => {
    test('and not the presence tag on the event', () => {
      world.moveEntity(player.id, undercroft.id);
      const mistagged: ISemanticEvent = {
        ...happened('if.event.room.description', { actor: vey.id, location: undercroft.id }), presence: 'absent',
      };
      expect(service.filterEvents([mistagged], player, world)[0].type).toBe('if.event.perception.blocked');
    });

    test('and leaves an act the player cannot see as it is', () => {
      hide(vey, refectory);
      const theft = happened('if.event.taken', { actor: vey.id, location: refectory.id });
      expect(service.perceive(theft, player, world).perceived).toBe(false);
      expect(service.filterEvents([theft], player, world)[0]).toBe(theft);
    });
  });
});
