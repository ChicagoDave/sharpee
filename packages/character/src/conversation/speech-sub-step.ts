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
  type ChosenPhrase,
  type ConversationSceneState,
  type IFEntity,
  type InitiativeSeizure,
  type LineChoice,
  type PendingLine,
  type SaidPendingLine,
  TraitType,
} from '@sharpee/world-model';
import { finishGoalStep } from '../goals/goal-sub-step.js';
import type { TickContext, SceneTickSurface } from '../tick-support.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';
import { createAuthorEvent } from './author-events.js';
import { chooseLineNow } from './choose-line.js';
import { answeredDuringCommand, clearAnsweredDuringCommand } from './conversation-marker.js';
import { recordTopicDiscussed } from './conversation-memory.js';
import { loudnessOf, paramsOfLine, raiseLine, volumeFromColoring } from './raise-line.js';
import { type ReadyLine, canAskNow, fileOrder, lineStanding, listenerOf, readyLinesOf, roomOf } from './ready-lines.js';
import { applySceneDirectives, noteTopicMove } from './scene-runtime.js';
import { createSceneTalk } from './scene-talk.js';
import { readSceneStore, sceneWith } from './scene-store.js';
import { threadMoveReady } from './threads-sub-step.js';
import { type SettledSpeakers, type SpeakerOnTurn, chooseCutIns, chooseOwnLine, settleWhoSpeaks } from './who-speaks.js';

/** A pending line, as opposed to a thread's beat that has not run. */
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

  /** Move a goal past the line it was on, once that line is said or let go. */
  const moveGoalOn = (npcId: string, trait: CharacterModelTrait, line: PendingLine): void => {
    const manager = registry.getGoalManager(npcId);
    if (line.source.kind === 'goal' && manager?.sayStepOf(trait, line.source.goalId)) {
      events.push(...finishGoalStep(npcId, trait, manager, line.source.goalId));
    }
  };
  const letGo = (npcId: string, trait: CharacterModelTrait, line: PendingLine): void => {
    trait.dropLine(line.source);
    moveGoalOn(npcId, trait, line);
    note('dropped', npcId, line);
  };

  for (const { npc, trait } of people) {
    for (const line of [...(trait.pendingLines ?? [])]) {
      if (lineStanding(npc, line, ctx, registry) === 'never') letGo(npc.id, trait, line);
    }
  }

  // -- Who speaks ----------------------------------------------------------

  /** What a line says this turn. A row that has just run picked its own; any other is read once. */
  const choiceOf = (npc: IFEntity, line: PendingLine): LineChoice | undefined => {
    if (!surface.choices.has(line)) surface.choices.set(line, chooseLineNow(npc, line, world, registry));
    return surface.choices.get(line);
  };
  /** Owners whose thread met a conversation that would not let the player go. */
  const barred = new Set<string>();

  let ready = new Map<string, ReadyLine[]>();
  let speakers: SpeakerOnTurn[] = [];
  const settleOnce = (): SettledSpeakers => {
    ready = new Map(people.map(({ npc }) => [npc.id, readyLinesOf(
      npc, ctx, registry, surface.readyThreads.get(npc.id),
      (line) => (line.source.kind === 'thread' && barred.has(npc.id) ? undefined : choiceOf(npc, line)),
    )] as const));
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

  /**
   * Settle, letting go the line of anyone who would speak and holds their
   * tongue instead. They have nothing to say, so they hold nobody back, and
   * it is settled again without them.
   */
  const settle = (): SettledSpeakers => {
    for (;;) {
      const settled = settleOnce();
      const silent = settled.speak.flatMap((id) => {
        const person = personOf.get(id)!;
        const line = lineOf(id);
        return line && isPending(line) && choiceOf(person.npc, line) === 'hold-tongue' ? [{ ...person, line }] : [];
      });
      if (silent.length === 0) return settled;
      for (const { npc, trait, line } of silent) letGo(npc.id, trait, line);
    }
  };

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
    for (const { npc, trait } of people) {
      if (challenge.outcome === 'blocks') {
        if (foreign.participantIds.includes(npc.id)) continue;
        barred.add(npc.id);
        surface.readyThreads.delete(npc.id);
        continue;
      }
      // The conversation that ended may have set a thread aside.
      for (const line of trait.pendingLines ?? []) if (line.source.kind === 'thread') surface.choices.delete(line);
      const priority = surface.readyThreads.has(npc.id) ? threadMoveReady(npc, ctx) : undefined;
      if (priority) surface.readyThreads.set(npc.id, priority);
      else surface.readyThreads.delete(npc.id);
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

  /** A beat's line, in the shape every pending line has. */
  const beatLine = (run: InitiativeSeizure, line: NonNullable<InitiativeSeizure['line']>): PendingLine => ({
    source: run.source,
    addressee: { kind: 'entity', id: playerId },
    say: line.say,
    priority: line.priority,
    ...(line.question !== undefined ? { question: line.question } : {}),
  });

  /** Move a thread past a part that had no words, and do what else it asks. */
  const passSilentBeat = (npcId: string, run: InitiativeSeizure): void => {
    if (run.source.kind !== 'thread') return;
    const scene = talk.ensureScene(npcId, playerId);
    events.push(...(runtime?.advanceThread?.(run.source, npcId, scene?.id ?? '') ?? []), ...run.events);
    if (scene) talk.applyAfterLine(scene, run);
  };

  const firstHeld = new Set<string>();
  for (const [npcId, by] of settled.held) {
    const { npc, trait } = personOf.get(npcId)!;
    const lines = (ready.get(npcId) ?? []).filter(isPending);
    // An interrupted beat runs now, once, and its words wait with the rest. In
    // a room where the player is talking to somebody else it has not been
    // asked whether it could break in, so it does not run, and tries again.
    const players = sceneWith(world, playerId);
    if (surface.readyThreads.has(npcId) && (!players || players.participantIds.includes(npcId))) {
      const run = runtime?.runBeat?.(npc.id, playerId);
      if (run?.line) {
        events.push(...run.events);
        trait.putPendingLine(beatLine(run, run.line));
        lines.push(trait.pendingLineFrom(run.source)!);
      } else if (run) {
        // Only words are held back. She has none, so the thread goes on, and
        // what else the beat asks is done before anyone takes the conversation.
        passSilentBeat(npcId, run);
      }
    }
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

  /**
   * Say a line: cut in, open the conversation it needs, raise it, and do what
   * it causes. A thread's line that cannot take its conversation now, or a
   * question that cannot be asked in one, waits.
   *
   * @param run - The beat that has just run, when its line was never pending
   */
  const say = (npc: IFEntity, trait: CharacterModelTrait, line: PendingLine, choice: ChosenPhrase, run?: InitiativeSeizure): void => {
    const { source } = line;
    const listenerId = listenerIdOf(line);
    const threadScene = source.kind === 'thread' ? talk.ensureScene(npc.id, source.partnerId) : undefined;
    if (source.kind === 'thread') {
      if (!threadScene || threadScene.openExchange) return;
    } else if (!canAskNow(world, npc.id, line, playerId)) {
      return; // someone who spoke earlier this turn took the conversation the question needs
    }

    const said: SaidPendingLine = runtime?.sayPendingLine?.(npc.id, line, choice) ?? {
      messageId: choice.messageId,
      params: choice.params ?? paramsOfLine(world, npc, choice.messageId),
      events: [],
    };
    cutIn(npc);
    const scene = threadScene ?? sceneFor(npc, line, listenerId);
    if (line.held) note('released', npc.id, line);
    if (!run) trait.dropLine(source);
    if (threadScene && source.kind === 'thread') events.push(...(runtime?.advanceThread?.(source, npc.id, threadScene.id) ?? []));
    events.push(...(run?.events ?? []), ...said.events);
    const words = {
      speakerId: npc.id,
      ...(listenerId !== undefined ? { addresseeId: listenerId } : {}),
      messageId: said.messageId,
      params: said.params,
    };
    if (scene) talk.speak(scene.id, words, loudnessOf(registry, npc.id));
    else events.push(...raiseLine(ctx, words, loudnessOf(registry, npc.id)));
    moveGoalOn(npc.id, trait, line);
    if (scene) talk.applyAfterLine(scene, said);
  };

  /** Give a thread's owner the floor: run its next part, and say what it says. */
  const runAndSay = (npc: IFEntity, trait: CharacterModelTrait): void => {
    if (!threadMoveReady(npc, ctx)) return;
    const scene = talk.ensureScene(npc.id, playerId);
    if (!scene || scene.openExchange) return; // the beat waits a turn
    const run = runtime?.runBeat?.(npc.id, playerId, scene.id);
    if (!run) return;
    if (run.line) say(npc, trait, beatLine(run, run.line), run.line.choice, run);
    else passSilentBeat(npc.id, run);
  };

  for (const npcId of settled.speak) {
    const { npc, trait } = personOf.get(npcId)!;
    const line = lineOf(npcId);
    if (!line) continue;
    if (!isPending(line)) {
      runAndSay(npc, trait);
      continue;
    }
    const choice = choiceOf(npc, line);
    if (choice !== undefined && choice !== 'hold-tongue') say(npc, trait, line, choice);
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
