/**
 * ready-lines.ts — which of a character's lines can be said now (ADR-421 D1,
 * D4). Read-only: the speech sub-step, and the check of who stops a teller,
 * both ask here.
 *
 * Public interface: readyLinesOf, lineStanding, listenerOf, canAskNow,
 *   canTalkToPlayer, isInterrupted, areInSameRoom, roomOf, fileOrder,
 *   ReadyLine, ThreadBeat.
 * Owner context: @sharpee/character — conversation.
 */

import {
  type CharacterModelTrait,
  HealthBehavior,
  type HealthTrait,
  type IFEntity,
  type LineAddressee,
  type LineChoice,
  type PendingLine,
  TraitType,
  type WorldModel,
} from '@sharpee/world-model';
import type { TickContext } from '../tick-support.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';
import { conversationSuppressesGoals } from './conversation-marker.js';
import { sceneWith } from './scene-store.js';

/**
 * A conversation thread's next beat, before it has run. It runs when its
 * owner has the floor or is interrupted, so until then it is only a claim to
 * speak. Once run, its line is a pending one like any other.
 */
export interface ThreadBeat {
  source: { kind: 'thread' };
  priority: PendingLine['priority'];
}

/** One line a person could say this turn. */
export type ReadyLine = PendingLine | ThreadBeat;

/** The room someone is in, through whatever holds them. */
export function roomOf(world: WorldModel, entityId: string): string | undefined {
  return world.getContainingRoom(entityId)?.id ?? world.getLocation(entityId);
}

/**
 * Whether two people are in one room, so that one can speak to the other or
 * interrupt them (ADR-421 D3). Light, hiding and hearing do not come into it.
 */
export function areInSameRoom(world: WorldModel, aId: string, bId: string): boolean {
  const room = roomOf(world, aId);
  return room !== undefined && room === roomOf(world, bId);
}

/** Each entity's place in file order: the order the loader creates them in. */
export function fileOrder(world: WorldModel): (entityId: string) => number {
  const order = new Map(world.getAllEntities().map((entity, index) => [entity.id, index] as const));
  return (entityId) => order.get(entityId) ?? order.size;
}

/** Whether someone is alive and awake; someone with no health is. */
function canSpeak(entity: IFEntity): boolean {
  const health = entity.get(TraitType.HEALTH) as HealthTrait | undefined;
  return !health || HealthBehavior.canAct(health);
}

/**
 * Whether a line of someone's is held because someone interrupted them
 * (ADR-421 D6): what `is interrupted` reads. False of whoever is the player,
 * and while the person is dead, asleep or unconscious.
 *
 * @param world - The live world
 * @param personId - Their entity id
 * @returns True while a line of theirs is held
 */
export function isInterrupted(world: WorldModel, personId: string): boolean {
  const person = world.getEntity(personId);
  const trait = person?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
  if (!person || !trait || trait.heldLines().length === 0) return false;
  if (world.hasPlayerCharacter && world.playerCharacter.id === personId) return false;
  return canSpeak(person);
}

/**
 * Whether a character is with the player and free to go on with a
 * conversation thread: in no conversation, or in one with the player where no
 * question is open. True also while the player is in someone else's.
 */
export function canTalkToPlayer(world: WorldModel, npcId: string, playerId: string): boolean {
  if (!areInSameRoom(world, npcId, playerId)) return false;
  const own = sceneWith(world, npcId);
  return !own || (own.participantIds.includes(playerId) && !own.openExchange);
}

/**
 * Who a line is said to, as things stand now.
 *
 * @param world - The live world
 * @param addressee - The line's addressee
 * @param playerId - Whoever is the player now
 * @returns Their entity id, `nobody`, or `never` when they are dead or no longer exist
 */
export function listenerOf(
  world: WorldModel,
  addressee: LineAddressee,
  playerId: string,
): { id: string } | 'nobody' | 'never' {
  if (addressee.kind === 'nobody') return 'nobody';
  const id = addressee.kind === 'player' ? playerId : addressee.id;
  const listener = world.getEntity(id);
  if (!listener) return 'never';
  const health = listener.get(TraitType.HEALTH) as HealthTrait | undefined;
  return health && !HealthBehavior.isAlive(health) ? 'never' : { id };
}

/**
 * Whether the question that follows a line could open now (D2). It opens
 * inside a conversation with the player: the one a line to the player is said
 * in, or for a line to nobody the one its speaker is already in. A line with
 * no question, or one to somebody else, has nothing to wait for.
 *
 * @param world - The live world
 * @param speakerId - Who says the line
 * @param line - The line
 * @param playerId - Whoever is the player now
 * @returns False while the line should wait for its question
 */
export function canAskNow(world: WorldModel, speakerId: string, line: PendingLine, playerId: string): boolean {
  if (line.question === undefined) return true;
  const own = sceneWith(world, speakerId);
  if (line.addressee.kind === 'nobody') return own?.participantIds.includes(playerId) ?? false;
  const listener = listenerOf(world, line.addressee, playerId);
  if (typeof listener !== 'object' || listener.id !== playerId) return true;
  return own?.id === sceneWith(world, playerId)?.id;
}

/**
 * Whether a pending line can be said now.
 *
 * @param npc - The speaker
 * @param line - The line
 * @param ctx - The tick context
 * @param registry - Character phase registry
 * @returns `ready`; `waits` when it cannot be said this turn; `never` when it
 *   never will be, so it is dropped
 */
export function lineStanding(
  npc: IFEntity,
  line: PendingLine,
  ctx: Pick<TickContext, 'world' | 'turn' | 'playerId'>,
  registry: CharacterPhaseRegistry,
): 'ready' | 'waits' | 'never' {
  const { world } = ctx;
  const trait = npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;
  const listener = listenerOf(world, line.addressee, ctx.playerId);
  if (listener === 'never') return 'never';
  if (typeof listener === 'object' && registry.getOracle()?.isGone?.(listener.id, world)) return 'never';

  if (line.source.kind === 'thread') {
    // A thread is with one person, and goes on only while they are the player.
    return line.source.partnerId === ctx.playerId && canTalkToPlayer(world, npc.id, ctx.playerId) ? 'ready' : 'waits';
  }

  if (line.source.kind === 'goal') {
    const says = registry.getGoalManager(npc.id)?.sayStepOf(trait, line.source.goalId);
    if (!says) return 'never'; // the goal is over, or no longer on this line
    if (says === 'suspended') return 'waits';
    // The pause after a conversation holds a goal's line back, but not one
    // that someone else interrupted (D4).
    if (!line.held && conversationSuppressesGoals(trait, ctx.turn)) return 'waits';
  }

  if (listener !== 'nobody' && !areInSameRoom(world, listener.id, npc.id)) return 'waits';
  return canAskNow(world, npc.id, line, ctx.playerId) ? 'ready' : 'waits';
}

/**
 * Everything a character could say now, in file order.
 *
 * @param npc - The character
 * @param ctx - The tick context
 * @param registry - Character phase registry
 * @param thread - The priority of their conversation thread, when it has a beat to run
 * @param choiceOf - What a line says now; a line in which nothing applies is not ready
 * @returns The lines, none for someone dead, asleep or unconscious
 */
export function readyLinesOf(
  npc: IFEntity,
  ctx: Pick<TickContext, 'world' | 'turn' | 'playerId'>,
  registry: CharacterPhaseRegistry,
  thread: PendingLine['priority'] | undefined,
  choiceOf: (line: PendingLine) => LineChoice | undefined,
): ReadyLine[] {
  const trait = npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
  if (!trait || !canSpeak(npc)) return [];
  const manager = registry.getGoalManager(npc.id);
  const place = (line: PendingLine): number =>
    line.source.kind === 'goal' ? (manager?.indexOf(line.source.goalId) ?? 0) : 0;
  const pending = (trait.pendingLines ?? [])
    .filter((line) => lineStanding(npc, line, ctx, registry) === 'ready' && choiceOf(line) !== undefined)
    .sort((a, b) => place(a) - place(b));
  return thread ? [...pending, { source: { kind: 'thread' }, priority: thread }] : pending;
}
