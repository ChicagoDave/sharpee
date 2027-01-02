/**
 * say-line.ts — what saying a pending line does, the same whether its speaker
 * says it on their own turn or gives it to the player who asked (ADR-421 D4,
 * D5): it is made ready, taken off the speaker, and its goal, reaction or
 * thread moves on.
 *
 * Public interface: wordsOfLine, takeLine, noteSteering, moveGoalOn, letLineGo, lineNote.
 * Owner context: @sharpee/character — conversation.
 */

import type { ISemanticEvent } from '@sharpee/core';
import {
  type CharacterModelTrait,
  type ChosenPhrase,
  type IFEntity,
  type PendingLine,
  type SaidPendingLine,
  sceneWith,
  type WorldModel,
} from '@sharpee/world-model';
import { finishGoalStep } from '../goals/goal-sub-step.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';
import { createAuthorEvent } from './author-events.js';
import { createTraitMemoryAccess, recordTopicDiscussed } from './conversation-memory.js';
import { paramsOfLine } from './raise-line.js';
import { steerToTopic } from './scene-runtime.js';

/** Say on the author channel what became of a line that was not said at once. */
export function lineNote(what: 'held' | 'waiting' | 'released' | 'dropped', npcId: string, line: PendingLine): ISemanticEvent {
  return createAuthorEvent(`character.author.line_${what}`, npcId, {
    npcId,
    source: line.source,
    addressee: line.addressee,
    say: line.say,
    ...(what === 'held' ? { by: line.held?.by ?? [] } : {}),
  });
}

/**
 * A line at the moment it is said. Records the claims it makes, so it is
 * called only for a line that is about to be said.
 *
 * @param world - The live world
 * @param npc - The speaker
 * @param line - The line
 * @param choice - The phrase chosen for it
 * @returns What is said, and what follows it
 */
export function wordsOfLine(world: WorldModel, npc: IFEntity, line: PendingLine, choice: ChosenPhrase): SaidPendingLine {
  return world.getSceneRuntime()?.sayPendingLine?.(npc.id, line, choice) ?? {
    messageId: choice.messageId,
    params: choice.params ?? paramsOfLine(world, npc, choice.messageId),
    events: [],
  };
}

/**
 * Take a line off its speaker as it is said, and move the thread it came from.
 * A beat said as it runs was never pending, and leaves alone another line its
 * thread has waiting.
 *
 * @param world - The live world
 * @param npcId - The speaker
 * @param trait - Their character model trait (mutated)
 * @param line - The line
 * @param sceneId - The conversation it is said in; a thread's line always has one
 * @returns The author-channel note when the line was held, and the thread's events
 */
export function takeLine(
  world: WorldModel,
  npcId: string,
  trait: CharacterModelTrait,
  line: PendingLine,
  sceneId: string | undefined,
): ISemanticEvent[] {
  const { source } = line;
  const events = line.held ? [lineNote('released', npcId, line)] : [];
  if (trait.pendingLineFrom(source) === line) trait.dropLine(source);
  if (source.kind === 'thread' && sceneId !== undefined) {
    events.push(...(world.getSceneRuntime()?.advanceThread?.(source, npcId, sceneId) ?? []));
  }
  return events;
}

/**
 * Record what a deflected line did to the talk (GH #1039): its topic is
 * discussed between the two, and is the subject of their conversation. A
 * thread keeps its own subject, because going back to it would count as a
 * change that nobody made.
 *
 * @param world - The live world
 * @param npcId - The speaker
 * @param line - The line
 * @param said - What was said; a line that steers nowhere records nothing
 */
export function noteSteering(world: WorldModel, npcId: string, { source }: PendingLine, { steersTo }: SaidPendingLine): void {
  if (!steersTo) return;
  const { topics, partnerId } = steersTo;
  const memory = createTraitMemoryAccess(world);
  for (const topic of topics) {
    recordTopicDiscussed(memory, npcId, partnerId, topic);
    recordTopicDiscussed(memory, partnerId, npcId, topic);
  }
  if (source.kind === 'thread') return;
  const scene = sceneWith(world, npcId);
  if (scene?.participantIds.includes(partnerId)) steerToTopic(world, scene.id, topics[0]);
}

/**
 * Move a goal past the line it was on, once that line is said or let go.
 *
 * @param registry - Character phase registry, for the goal's manager
 * @param npcId - The goal's owner
 * @param trait - Their character model trait (mutated)
 * @param line - The line; one that no goal is on moves nothing
 * @param world - The live world
 * @returns What the goal's next steps did, when they take no turn, and the
 *   pressure drain's event when the goal discharged
 */
export function moveGoalOn(
  registry: CharacterPhaseRegistry,
  npcId: string,
  trait: CharacterModelTrait,
  line: PendingLine,
  world: WorldModel,
): ISemanticEvent[] {
  const manager = registry.getGoalManager(npcId);
  return line.source.kind === 'goal' && manager?.sayStepOf(trait, line.source.goalId)
    ? finishGoalStep(npcId, trait, manager, line.source.goalId, world, registry)
    : [];
}

/**
 * Drop a line that will not be said, and move its goal on.
 *
 * @param registry - Character phase registry
 * @param npcId - Whose line it was
 * @param trait - Their character model trait (mutated)
 * @param line - The line
 * @param world - The live world
 * @returns The goal's events and the author-channel note
 */
export function letLineGo(
  registry: CharacterPhaseRegistry,
  npcId: string,
  trait: CharacterModelTrait,
  line: PendingLine,
  world: WorldModel,
): ISemanticEvent[] {
  trait.dropLine(line.source);
  return [...moveGoalOn(registry, npcId, trait, line, world), lineNote('dropped', npcId, line)];
}
