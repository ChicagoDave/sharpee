/**
 * The speech sub-step: the one place a character's own lines are said. It
 * collects everyone with a line that can be said this turn, settles who
 * speaks and who is held back, says each speaker's one line in order, and
 * then prints the lines that tell of facts passed. Nobody's line is lost: one
 * that is not said stays pending on its speaker's trait.
 *
 * Public interface: runSpeechSubStep.
 * Owner context: @sharpee/character — conversation.
 *
 * References:
 *   ADR-421 D1–D4, D7 — the order, the interruptions, and what is held.
 *   ADR-401 D6 — every line is two events and a sound; a held line is none.
 *   ADR-320 D10a, GH #354 — a thread breaks into the player's conversation
 *     before anyone speaks.
 */

import type { ISemanticEvent } from '@sharpee/core';
import {
  type CharacterModelTrait,
  type ConversationSceneState,
  type IFEntity,
  type PendingLine,
  type SaidPendingLine,
  TraitType,
} from '@sharpee/world-model';
import { finishGoalStep } from '../goals/goal-sub-step.js';
import type { TickContext, SceneTickSurface } from '../tick-support.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';
import { createAuthorEvent } from './author-events.js';
import { answeredDuringCommand, clearAnsweredDuringCommand } from './conversation-marker.js';
import { recordTopicDiscussed } from './conversation-memory.js';
import { loudnessOf, paramsOfLine, raiseLine, volumeFromColoring } from './raise-line.js';
import { type ReadyLine, canAskNow, fileOrder, lineStanding, listenerOf, readyLinesOf, roomOf } from './ready-lines.js';
import { applySceneDirectives, noteTopicMove } from './scene-runtime.js';
import { createSceneTalk } from './scene-talk.js';
import { readSceneStore, sceneWith } from './scene-store.js';
import { threadMoveReady } from './threads-sub-step.js';
import { type SettledSpeakers, type SpeakerOnTurn, chooseCutIns, chooseOwnLine, settleWhoSpeaks } from './who-speaks.js';

/** A pending line, as opposed to a thread's beat, which is served when it is said. */
const isPending = (line: ReadyLine): line is PendingLine => 'addressee' in line;

/**
 * Say this turn's lines.
 *
 * @param npcs - The tick's NPCs
 * @param ctx - The tick context, whose buffer takes the sounds
 * @param registry - Character phase registry
 * @param surface - What the earlier sub-steps left: interruptions, ready threads, reactions, facts
 * @returns Every spoken line's events, in the order they are said, with the author-channel record
 */
export function runSpeechSubStep(
  npcs: IFEntity[],
  ctx: TickContext,
  registry: CharacterPhaseRegistry,
  surface: SceneTickSurface,
): ISemanticEvent[] {
  const { world, playerId } = ctx;
  const runtime = world.getSceneRuntime();
  const events: ISemanticEvent[] = [];
  const talk = createSceneTalk(ctx, registry, events);
  const placeOf = fileOrder(world);

  const people = npcs.flatMap((npc) => {
    const trait = npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
    return trait ? [{ npc, trait }] : [];
  });
  const personOf = new Map(people.map((person) => [person.npc.id, person] as const));

  /** Say on the author channel what became of a line that was not said at once. */
  const note = (what: 'held' | 'waiting' | 'released' | 'dropped', npcId: string, line: PendingLine): void => {
    events.push(createAuthorEvent(`character.author.line_${what}`, npcId, {
      npcId,
      source: line.source,
      addressee: line.addressee,
      say: line.say,
      ...(what === 'held' ? { by: line.held?.by ?? [] } : {}),
    }));
  };

  /** Remove a line that is over, and move its goal on. */
  const finish = (npcId: string, trait: CharacterModelTrait, line: PendingLine): void => {
    trait.dropLine(line.source);
    const manager = registry.getGoalManager(npcId);
    if (line.source.kind === 'goal' && manager?.sayStepOf(trait, line.source.goalId)) {
      events.push(...finishGoalStep(npcId, trait, manager, line.source.goalId));
    }
  };
  const letGo = (npcId: string, trait: CharacterModelTrait, line: PendingLine): void => {
    finish(npcId, trait, line);
    note('dropped', npcId, line);
  };

  for (const { npc, trait } of people) {
    for (const line of [...(trait.pendingLines ?? [])]) {
      if (lineStanding(npc, line, ctx, registry) === 'never') letGo(npc.id, trait, line);
    }
  }

  // -- Who speaks ----------------------------------------------------------

  let ready = new Map<string, ReadyLine[]>();
  let speakers: SpeakerOnTurn[] = [];
  const settle = (): SettledSpeakers => {
    ready = new Map(people.map(({ npc }) =>
      [npc.id, readyLinesOf(npc, ctx, registry, surface.readyThreads.has(npc.id))] as const));
    speakers = people.flatMap(({ npc, trait }) => {
      const highest = chooseOwnLine(ready.get(npc.id) ?? []);
      const answeredPlayer = answeredDuringCommand(trait);
      if (!highest && !answeredPlayer) return [];
      return [{
        id: npc.id,
        roomId: roomOf(world, npc.id) ?? '',
        priority: highest?.priority ?? 'medium',
        creationIndex: placeOf(npc.id),
        answeredPlayer,
      }];
    });
    return settleWhoSpeaks(speakers, surface.interruptions);
  };
  const lineOf = (npcId: string): ReadyLine | undefined => chooseOwnLine(ready.get(npcId) ?? []);

  let settled = settle();

  // A thread may break into the conversation the player is in with somebody
  // else. Only someone who is going to speak asks, so nobody ends a
  // conversation and is then held. Every thread is with the player, so there
  // is one conversation to ask, once, before anyone speaks: either it holds
  // against them all, or it is over and the threads are looked at again.
  const foreign = sceneWith(world, playerId);
  const challengerId = foreign && settled.speak.find((id) =>
    lineOf(id)?.source.kind === 'thread' && !foreign.participantIds.includes(id));
  if (runtime && foreign && challengerId !== undefined) {
    const challenge = runtime.resolveIntrusion(foreign.id, challengerId, false);
    talk.pushWire(challenge.wireEvents);
    for (const npcId of [...surface.readyThreads]) {
      const stillReady = challenge.outcome === 'blocks'
        ? foreign.participantIds.includes(npcId)
        : threadMoveReady(personOf.get(npcId)!.npc, ctx);
      if (!stillReady) surface.readyThreads.delete(npcId);
    }
    settled = settle();
  }

  // A silence line is not said over speech in its own conversation, its own
  // speaker's other line included.
  const spokenOver = surface.silenceLines.filter(({ npcId, source, sceneId }) => {
    const participants = readSceneStore(world).scenes[sceneId]?.participantIds ?? [];
    const isIn = (id: string): boolean => participants.includes(id);
    const silenceLine = personOf.get(npcId)?.trait.pendingLineFrom(source);
    return settled.speak.some((id) => {
      const line = lineOf(id);
      if (!line || line === silenceLine || !isIn(id)) return false;
      const listenerId = listenerIdOf(line);
      // A reaction to nobody is said in the conversation its speaker is in.
      return listenerId === undefined ? line.source.kind === 'reaction' : isIn(listenerId);
    })
      || surface.transfers.some((t) => t.soundMessageId !== undefined && isIn(t.speakerId) && isIn(t.listenerId));
  });
  for (const { npcId, source } of spokenOver) {
    const trait = personOf.get(npcId)?.trait;
    const line = trait?.pendingLineFrom(source);
    if (trait && line) letGo(npcId, trait, line);
  }
  if (spokenOver.length > 0) settled = settle();

  function listenerIdOf(line: ReadyLine | undefined): string | undefined {
    if (!line) return undefined;
    if (!isPending(line)) return playerId;
    const listener = listenerOf(world, line.addressee, playerId);
    return typeof listener === 'object' ? listener.id : undefined;
  }

  // -- Who is held ---------------------------------------------------------

  const firstHeld = new Set<string>();
  for (const [npcId, by] of settled.held) {
    const { trait } = personOf.get(npcId)!;
    const lines = (ready.get(npcId) ?? []).filter(isPending);
    if (lines.length > 0 && trait.heldLines().length === 0) firstHeld.add(npcId);
    for (const line of lines) {
      const alreadyHeld = line.held !== undefined;
      trait.holdLine(line.source, { by, turn: ctx.turn, cutInSaid: false });
      if (!alreadyHeld) note('held', npcId, line);
    }
  }
  const cutIns = new Map(
    chooseCutIns(settled, speakers, firstHeld).map((cutIn) => [cutIn.interrupterId, cutIn.interruptedId] as const));

  /** What an interrupter says to the person they cut in on, outside any conversation. */
  const cutIn = (npc: IFEntity): void => {
    const interruptedId = cutIns.get(npc.id);
    if (interruptedId === undefined) return;
    const phrase = registry.getConfig(npc.id)?.interrupts?.find((rule) => rule.target === interruptedId)?.phrase;
    if (phrase === undefined) return;
    events.push(...raiseLine(
      ctx,
      { speakerId: npc.id, addresseeId: interruptedId, messageId: phrase, params: paramsOfLine(world, npc, phrase) },
      loudnessOf(registry, npc.id),
    ));
    const { trait } = personOf.get(interruptedId)!;
    for (const line of trait.heldLines()) {
      trait.holdLine(line.source, { by: line.held!.by, turn: ctx.turn, cutInSaid: true });
    }
  };

  // -- Each speaker's one line ---------------------------------------------

  /**
   * The conversation a line is said in, if any. A goal's line opens one only
   * between two people with character models; a reaction's also with whoever
   * it answers; a line to nobody is said in the one its speaker is in, when
   * that is what the row answered.
   */
  const sceneFor = (npc: IFEntity, line: PendingLine, listenerId: string | undefined): ConversationSceneState | undefined => {
    if (!runtime) return undefined;
    if (listenerId === undefined) return line.source.kind === 'reaction' ? sceneWith(world, npc.id) : undefined;
    if (listenerId === npc.id) return undefined;
    if (line.source.kind === 'goal' && !world.getEntity(listenerId)?.has(TraitType.CHARACTER_MODEL)) return undefined;
    return talk.ensureScene(npc.id, listenerId);
  };

  const sayPending = (npc: IFEntity, trait: CharacterModelTrait, line: PendingLine): void => {
    const listenerId = listenerIdOf(line);
    // Someone who spoke earlier this turn may have taken the conversation
    // the question needs.
    if (!canAskNow(world, npc.id, line, playerId)) return;

    const said: SaidPendingLine | 'hold-tongue' | undefined = runtime?.sayPendingLine
      ? runtime.sayPendingLine(npc.id, line, { asked: false })
      : line.say.kind === 'phrase'
        ? { messageId: line.say.messageId, params: paramsOfLine(world, npc, line.say.messageId), events: [] }
        : undefined;
    if (said === undefined) return;
    if (said === 'hold-tongue') {
      letGo(npc.id, trait, line);
      return;
    }

    cutIn(npc);
    const scene = sceneFor(npc, line, listenerId);
    if (line.held) note('released', npc.id, line);
    trait.dropLine(line.source);
    events.push(...said.events);
    const words = {
      speakerId: npc.id,
      ...(listenerId !== undefined ? { addresseeId: listenerId } : {}),
      messageId: said.messageId,
      params: said.params,
    };
    if (scene) talk.speak(scene.id, words, loudnessOf(registry, npc.id));
    else events.push(...raiseLine(ctx, words, loudnessOf(registry, npc.id)));
    finish(npc.id, trait, line);
    if (scene) talk.applyAfterLine(scene, said);
  };

  const sayBeat = (npc: IFEntity): void => {
    if (!runtime?.threadTurn || !threadMoveReady(npc, ctx)) return;
    const scene = talk.ensureScene(npc.id, playerId);
    if (!scene || scene.openExchange) return; // the beat waits a turn
    const turn = runtime.threadTurn(npc.id, playerId, scene.id);
    if (!turn) return;
    if (turn.spokenMessageId) cutIn(npc);
    events.push(...turn.events);
    if (turn.spokenMessageId) {
      talk.speak(
        scene.id,
        { speakerId: npc.id, addresseeId: playerId, messageId: turn.spokenMessageId, params: turn.spokenParams },
        loudnessOf(registry, npc.id),
      );
    }
    talk.applyAfterLine(scene, turn);
  };

  for (const npcId of settled.speak) {
    const { npc, trait } = personOf.get(npcId)!;
    const line = lineOf(npcId);
    if (!line) continue;
    if (isPending(line)) sayPending(npc, trait, line);
    else sayBeat(npc);
  }

  // A reaction that said nothing may still ask a question or leave.
  for (const { npcId, seizure, sceneId, actorId } of surface.silentReactions) {
    const scene = sceneId !== undefined
      ? readSceneStore(world).scenes[sceneId]
      : talk.ensureScene(npcId, actorId!);
    if (scene) talk.applyAfterLine(scene, seizure);
  }

  for (const { npcId, source } of surface.newLines) {
    const line = personOf.get(npcId)?.trait.pendingLineFrom(source);
    if (line && !line.held) note('waiting', npcId, line);
  }

  // -- The facts passed this turn ------------------------------------------

  events.push(...surface.ambientFacts);
  for (const t of surface.transfers) {
    const line = { speakerId: t.speakerId, addresseeId: t.listenerId, messageId: t.soundMessageId, params: t.soundParams };
    const loudness = volumeFromColoring(t.coloring);
    const scene = talk.ensureScene(t.speakerId, t.listenerId);
    if (!scene) {
      // One of them is in another conversation by now: said outside any.
      const { messageId } = line;
      if (messageId !== undefined) events.push(...raiseLine(ctx, { ...line, messageId }, loudness));
      continue;
    }
    noteTopicMove(world, scene.id, t.topic);
    if (readSceneStore(world).scenes[scene.id]?.floorHolderId !== t.speakerId) {
      talk.pushWire(
        applySceneDirectives(world, scene.id, [{ kind: 'set-floor', holderId: t.speakerId }], talk.memory),
      );
    }
    recordTopicDiscussed(talk.memory, t.speakerId, t.listenerId, t.topic);
    recordTopicDiscussed(talk.memory, t.listenerId, t.speakerId, t.topic);
    talk.speak(scene.id, line, loudness);
  }

  for (const { trait } of people) clearAnsweredDuringCommand(trait);
  return events;
}
