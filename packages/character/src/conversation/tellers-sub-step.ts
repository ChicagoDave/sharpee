/**
 * The tellers sub-step: before facts are passed, find the tellers someone
 * interrupts. They pass nothing this turn and try again on a later one. Facts
 * are passed before goals act, so only someone who was already ready to speak
 * can stop a teller.
 *
 * It reads the `interrupts` conditions for itself, and only in a room where a
 * teller would pass a fact and someone has a rule about a teller. In a story
 * with no `interrupts` it reads nothing. What it reads is only a look ahead:
 * the story's random stream is put back afterwards, so the readings that
 * count draw what they would have drawn without it.
 *
 * Public interface: runTellersSubStep.
 * Owner context: @sharpee/character — conversation.
 *
 * References:
 *   ADR-421 D7 — an interruption stops a fact from being passed.
 */

import type { ISemanticEvent } from '@sharpee/core';
import { type CharacterModelTrait, type IFEntity, type LineChoice, TraitType } from '@sharpee/world-model';
import { chooseLineNow, chooseSayStep } from './choose-line.js';
import { boundCompiledEval } from '../goals/goal-sub-step.js';
import { tellersByRoom, transfersOf } from '../propagation/propagation-sub-step.js';
import type { TickContext, SceneTickSurface } from '../tick-support.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';
import { answeredDuringCommand, conversationSuppressesGoals } from './conversation-marker.js';
import { readInterruptions } from './interruptions-sub-step.js';
import { areInSameRoom, fileOrder, listenerOf, readyLinesOf, roomOf } from './ready-lines.js';
import { threadMoveReady } from './threads-sub-step.js';
import { chooseOwnLine, settleWhoSpeaks, type RankedLine, type SpeakerOnTurn } from './who-speaks.js';

/**
 * Name this turn's stopped tellers on the surface.
 *
 * @param npcs - The tick's NPCs
 * @param ctx - The tick context
 * @param registry - Character phase registry
 * @param surface - This tick's surface, which takes the stopped tellers
 * @returns No events: a stopped fact prints nothing
 */
export function runTellersSubStep(
  npcs: IFEntity[],
  ctx: TickContext,
  registry: CharacterPhaseRegistry,
  surface: SceneTickSurface,
): ISemanticEvent[] {
  const { world, turn } = ctx;
  const interrupters = npcs.filter((npc) => (registry.getConfig(npc.id)?.interrupts ?? []).length > 0);
  if (interrupters.length === 0) return [];

  const placeOf = fileOrder(world);
  for (const roomTellers of tellersByRoom(npcs, world, registry).values()) {
    const roomId = roomOf(world, roomTellers[0].id) ?? '';
    const present = npcs.filter((npc) => areInSameRoom(world, npc.id, roomTellers[0].id));
    const tellerIds = new Set(roomTellers.map((teller) => teller.id));
    const aboutATeller = present.some((npc) =>
      registry.getConfig(npc.id)?.interrupts?.some((rule) => tellerIds.has(rule.target)));
    if (!aboutATeller) continue;
    if (!roomTellers.some((teller) => transfersOf(teller, roomTellers, registry, turn, world).length > 0)) continue;

    const readSpeakers = (): SpeakerOnTurn[] => present.flatMap((npc) => {
      const trait = npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
      if (!trait) return [];
      const answeredPlayer = answeredDuringCommand(trait);
      const highest = chooseOwnLine(linesBeforeFacts(npc, trait, ctx, registry, surface));
      if (!highest && !answeredPlayer) return [];
      return [{
        id: npc.id,
        roomId,
        priority: highest?.priority ?? 'medium',
        creationIndex: placeOf(npc.id),
        answeredPlayer,
      }];
    });
    const look = () => ({ speakers: readSpeakers(), interruptions: readInterruptions(present, ctx, registry) });
    const { speakers, interruptions } = registry.getOracle()?.lookAhead?.(world, look) ?? look();
    const { speak } = settleWhoSpeaks(speakers, interruptions);
    const heard = new Set([...speak, ...speakers.filter((s) => s.answeredPlayer).map((s) => s.id)]);
    for (const tellerId of tellerIds) {
      if (heard.has(tellerId)) continue; // they speak themselves, so nobody silenced them
      if (interruptions.some((i) => i.interruptedId === tellerId && heard.has(i.interrupterId))) {
        surface.stoppedTellers.add(tellerId);
      }
    }
  }
  return [];
}

/** A choice that has words in it; someone who holds their tongue has nothing to say, and stops nobody. */
const saysWords = (choice: LineChoice | undefined): LineChoice | undefined => (choice === 'hold-tongue' ? undefined : choice);

/**
 * What someone was already ready to say before facts are passed: the lines
 * they have pending, the lines their goals come to this turn, a thread's
 * beat, and a row that answers an act with a phrase. No row has run yet.
 */
function linesBeforeFacts(
  npc: IFEntity,
  trait: CharacterModelTrait,
  ctx: TickContext,
  registry: CharacterPhaseRegistry,
  surface: SceneTickSurface,
): RankedLine[] {
  const { world, turn } = ctx;
  const lines: RankedLine[] = readyLinesOf(
    npc, ctx, registry, threadMoveReady(npc, ctx), (line) => saysWords(chooseLineNow(npc, line, world, registry)));

  if (!conversationSuppressesGoals(trait, turn)) {
    const manager = registry.getGoalManager(npc.id);
    for (const { def, step } of manager?.previewSays(trait, boundCompiledEval(registry, npc.id, world)) ?? []) {
      const listener = listenerOf(world, step.to ?? { kind: 'nobody' }, ctx.playerId);
      const canBeSaid = listener === 'nobody' || (listener !== 'never' && areInSameRoom(world, listener.id, npc.id));
      if (canBeSaid && saysWords(chooseSayStep(npc, step, world, registry))) {
        lines.push({ source: { kind: 'goal' }, priority: def.priority });
      }
    }
  }

  const runtime = world.getSceneRuntime();
  for (const act of surface.acts) {
    if (act.actorId === npc.id || !act.perceiverIds.includes(npc.id) || !world.canSee(npc.id, act.actorId)) continue;
    const priority = runtime?.reactionReady?.(npc.id, { kind: 'witnessed-event', eventId: act.eventId }, act.action, act.actorId);
    if (priority) lines.push({ source: { kind: 'reaction' }, priority });
  }
  return lines;
}
