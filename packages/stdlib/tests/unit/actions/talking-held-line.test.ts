/**
 * talking-held-line.test.ts — what `talk to` and a continuation prompt give,
 * and in which order, when somebody holds a line (ADR-421 D5).
 *
 * The scene runtime and the selector are stand-ins here, so that each order is
 * set by hand; story-loader's adr-421-who-speaks test plays the same rules on
 * the real ones.
 *
 * Owner context: stdlib tests
 */

import { beforeEach, describe, expect, test } from 'vitest';
import {
  ActorTrait,
  CharacterModelTrait,
  EntityType,
  type IFEntity,
  type PendingLine,
  type SceneRuntimeBinding,
  SupporterTrait,
  type WorldModel,
} from '@sharpee/world-model';
import { talkingAction } from '../../../src/actions/standard/talking';
import { IFActions } from '../../../src/actions/constants';
import { createCommand, createRealTestContext, executeWithValidation, setupBasicWorld } from '../../test-utils';

describe('talking to someone who holds a line (ADR-421 D5)', () => {
  let world: WorldModel;
  let room: IFEntity;

  let william: IFEntity;
  let alice: IFEntity;
  /** Who holds a line, at what priority. */
  let held: Map<string, PendingLine['priority']>;
  /** Whose thread has a beat for the player. */
  let threads: Set<string>;
  let given: string[];

  const person = (name: string): IFEntity => {
    const entity = world.createEntity(name, EntityType.ACTOR);
    entity.add(new ActorTrait());
    entity.add(new CharacterModelTrait());
    world.moveEntity(entity.id, room.id);
    return entity;
  };

  beforeEach(() => {
    ({ world, room } = setupBasicWorld());
    [william, alice] = [person('William'), person('Alice')];
    held = new Map();
    threads = new Set();
    given = [];
    world.registerSceneRuntime({
      openScene: () => ({ scene: { id: 's', participantIds: [] }, wireEvents: [] }),
      recordMove: () => undefined,
      applyDirectives: () => [],
      resolveIntrusion: () => ({ outcome: 'yields', wireEvents: [] }),
      heldLineReady: (speakerId: string) => held.get(speakerId),
      giveLine: (speakerId: string) => {
        if (!held.delete(speakerId)) return undefined;
        given.push(speakerId);
        return { handled: true, messageId: 'held-line' };
      },
    } as unknown as SceneRuntimeBinding);
    world.registerDialogueSelector({
      threadClaims: (npc, intent) => intent.type === 'talk-to' && threads.has(npc.id),
      select: (npc) => (threads.has(npc.id) ? { handled: true, messageId: 'next-beat' } : undefined),
    });
  });

  /** Talk to somebody, or go on with nobody named; what is said, and to whom. */
  function talk(target?: IFEntity): { messageId?: string; target?: string; reason?: string } {
    const command = target ? createCommand(IFActions.TALKING, { entity: target }) : createCommand(IFActions.TALKING);
    const events = executeWithValidation(talkingAction, createRealTestContext(talkingAction, world, command));
    const told = events.find((e) => e.type === 'if.event.talked' || e.type === 'if.event.talk_blocked')!;
    return told.data as { messageId?: string; target?: string; reason?: string };
  }

  test('a held line, then the thread, then the usual reply', () => {
    held.set(alice.id, 'low');
    threads.add(alice.id);
    expect(talk(alice).messageId).toBe('held-line');
    expect(talk(alice).messageId).toBe('next-beat');
    threads.clear();
    expect(talk(alice).messageId).toBe('if.action.talking.no_response');
    expect(given).toEqual([alice.id]);
  });

  test('someone on a sofa in the same room is near enough; someone in another room is not', () => {
    const sofa = world.createEntity('sofa', EntityType.SUPPORTER);
    sofa.add(new SupporterTrait());
    world.moveEntity(sofa.id, room.id);
    world.moveEntity(alice.id, sofa.id);
    held.set(alice.id, 'medium');
    expect(talk(alice).messageId).toBe('held-line');
  });

  test('`go on` goes to a running thread before a held line, also when one person has both', () => {
    held.set(alice.id, 'critical').set(william.id, 'critical');
    threads.add(william.id);
    expect(talk()).toMatchObject({ messageId: 'next-beat', target: william.id });
    expect(given).toEqual([]);
  });

  test('`go on` with no thread goes to the highest priority, then to the earlier in the file', () => {
    held.set(william.id, 'medium').set(alice.id, 'high');
    expect(talk()).toMatchObject({ messageId: 'held-line', target: alice.id });
    held.set(alice.id, 'medium');
    expect(talk()).toMatchObject({ messageId: 'held-line', target: william.id });
  });

  test('`go on` passes over anyone `talk to` could not reach', () => {
    const hall = world.createEntity('Hall', EntityType.ROOM);
    world.moveEntity(alice.id, hall.id);
    held.set(alice.id, 'critical').set(william.id, 'low');
    expect(talk()).toMatchObject({ messageId: 'held-line', target: william.id });
    expect(talk().reason).toBe('no_target');
    expect(held.has(alice.id)).toBe(true);
  });

  test('a person who will not talk is refused, and keeps the line', () => {
    alice.get(ActorTrait)!.customProperties = { conversation: { isAvailable: false } };
    held.set(alice.id, 'high');
    expect(talk(alice).reason).toBe('not_available');
    expect(held.has(alice.id)).toBe(true);
  });
});
