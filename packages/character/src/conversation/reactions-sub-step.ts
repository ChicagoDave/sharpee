/**
 * The reactions sub-step: acts break the conversations of whoever perceived
 * them, then authored `initiative` rows answer the turn's occasions. A row's
 * statements run here, once. Its line is kept on the trait as pending, for
 * the speech sub-step to say.
 *
 * Everyone who perceived an act and has a matching row reacts. A silence or a
 * changed subject is still answered by one person in the conversation.
 *
 * Public interface: runReactionsSubStep.
 * Owner context: @sharpee/character — conversation.
 *
 * References:
 *   ADR-320 D7/D8/D9 — occasions, and acts that break any conversation.
 *   ADR-421 D1, D2, D4 — rows run before anyone speaks; what is said waits.
 *   GH #275 — a subject the player changed is answered on that turn's tick.
 */

import type { ISemanticEvent } from '@sharpee/core';
import {
  type CharacterModelTrait,
  type ConversationSceneState,
  type IFEntity,
  type InitiativeSeizure,
  type LineAddressee,
  type PendingLineSource,
  type SceneOccasion,
  TraitType,
} from '@sharpee/world-model';
import { dialogueTurn } from '../character-clock.js';
import type { TickContext, SceneTickSurface } from '../tick-support.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';
import { DEFAULT_DECAY_THRESHOLDS } from './lifecycle.js';
import { fileOrder } from './ready-lines.js';
import { createSceneTalk } from './scene-talk.js';
import { readSceneStore } from './scene-store.js';

/**
 * Run the rows this turn's occasions call for.
 *
 * @param npcs - The tick's NPCs
 * @param ctx - The tick context
 * @param registry - Character phase registry
 * @param surface - This tick's surface: the acts, and what the reactions leave for the speech sub-step
 * @returns The broken scenes' wire events and the rows' own events
 */
export function runReactionsSubStep(
  npcs: IFEntity[],
  ctx: TickContext,
  registry: CharacterPhaseRegistry,
  surface: SceneTickSurface,
): ISemanticEvent[] {
  const { world } = ctx;
  const runtime = world.getSceneRuntime();
  if (!runtime) return [];
  const events: ISemanticEvent[] = [];
  const { pushWire } = createSceneTalk(ctx, registry, events);

  // An act breaks any conversation of whoever perceived it, `blocking`
  // included (D8's exemption), through the binding, so the wire and the
  // memory folds match the dispatch path.
  for (const act of surface.acts) {
    for (const scene of Object.values(readSceneStore(world).scenes)) {
      if (!scene.participantIds.some((p) => act.perceiverIds.includes(p))) continue;
      pushWire(runtime.resolveIntrusion(scene.id, act.actorId, true).wireEvents);
    }
  }

  const seize = runtime.seizeInitiative?.bind(runtime);
  if (!seize) return events;

  /** Keep a reaction's line, or what a reaction with no line asks of a conversation. */
  const keep = (
    npc: IFEntity,
    seizure: InitiativeSeizure,
    addressee: LineAddressee,
    place: { sceneId?: string; actorId?: string },
  ): PendingLineSource | undefined => {
    events.push(...seizure.events);
    if (!seizure.line) {
      surface.silentReactions.push({ npcId: npc.id, seizure, ...place });
      return undefined;
    }
    const { say, choice, question, priority, deflection } = seizure.line;
    const { source } = seizure;
    const trait = npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;
    if (!trait.pendingLineFrom(source)) surface.newLines.push({ npcId: npc.id, source });
    trait.putPendingLine({
      source, addressee, say, priority,
      ...(question !== undefined ? { question } : {}),
      ...(deflection ? { deflection } : {}),
    });
    surface.choices.set(trait.pendingLineFrom(source)!, choice);
    return source;
  };

  // Everyone who perceived the act and can still see who did it. The act may
  // have been perceived on an earlier turn, and nobody answers someone who
  // has left since. The line is to whoever did it, the player included.
  const placeOf = fileOrder(world);
  for (const act of surface.acts) {
    const witnesses = npcs
      .filter((npc) =>
        npc.id !== act.actorId
        && npc.has(TraitType.CHARACTER_MODEL)
        && act.perceiverIds.includes(npc.id)
        && world.canSee(npc.id, act.actorId))
      .sort((a, b) => placeOf(a.id) - placeOf(b.id));
    for (const npc of witnesses) {
      const seizure = seize(npc.id, { kind: 'witnessed-event', eventId: act.eventId }, act.action, act.actorId);
      if (seizure) keep(npc, seizure, { kind: 'entity', id: act.actorId }, { actorId: act.actorId });
    }
  }

  /** The first participant, by id, with a row for the occasion answers it. */
  const answerInScene = (scene: ConversationSceneState, occasion: SceneOccasion): void => {
    for (const pid of [...scene.participantIds].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))) {
      // The player speaks by typed command, never by a row.
      const npc = npcs.find((candidate) => candidate.id === pid);
      if (!npc?.has(TraitType.CHARACTER_MODEL)) continue;
      const seizure = seize(pid, occasion);
      if (!seizure) continue;
      // A question is always the player's to answer, so in a conversation
      // without them the row's line stands alone.
      const { line } = seizure;
      const asksNobody = line?.question !== undefined && !scene.participantIds.includes(ctx.playerId);
      const source = keep(
        npc,
        asksNobody ? { ...seizure, line: { ...line!, question: undefined } } : seizure,
        { kind: 'nobody' },
        { sceneId: scene.id },
      );
      if (source && occasion.kind === 'silence') surface.silenceLines.push({ npcId: pid, source, sceneId: scene.id });
      return;
    }
  };

  // The last change of subject before this tick: by the player, in the
  // command it follows, or by the facts passed on the tick before. Both are
  // stamped with the turn that has just been played.
  const clockTurn = dialogueTurn(world);
  for (const scene of Object.values(readSceneStore(world).scenes)) {
    if (scene.subjectChangedTurn !== clockTurn - 1) continue;
    answerInScene(scene, {
      kind: 'subject-change',
      sceneId: scene.id,
      abandonedTopicId: scene.abandonedTopic ?? '',
    });
  }

  // One turn before decay would close the scene, a row may keep it alive.
  for (const scene of Object.values(readSceneStore(world).scenes)) {
    if (clockTurn - scene.lastMoveTurn !== DEFAULT_DECAY_THRESHOLDS.neutral - 1) continue;
    answerInScene(scene, { kind: 'silence', sceneId: scene.id });
  }

  return events;
}
