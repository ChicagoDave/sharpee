/**
 * Shared helpers for the conversation actions' dialogue dispatch
 * (ADR-310 D15; ADR-320 D4/D8/D16; adr-320 contracts.md §4 and the
 * Phase 6 design, docs/work/archive/adr-320-conversation/phase6-dispatch-design.md).
 *
 * ASK/TELL/SAY/TALK TO consult the registered selection surface when the
 * addressed NPC carries a `CharacterModelTrait`; an unhandled or absent
 * selection falls through to the action's default (ADR-310 D7: no model,
 * no change). Two ADR-320 extensions ride the same call sites:
 *
 * - The PURE exchange probe (D16): when the NPC's open exchange claims
 *   the input, the firing is exchange-gripped — the innermost active
 *   context wins outright, so the actions skip the remaining interceptor
 *   phases (the topic table's dispatch path) for that firing.
 * - Scene lifecycle (D4): a conversational address to a modeled NPC
 *   opens a scene through the world's registered scene runtime, every
 *   firing stamps the move clock, and a handled selection's directives
 *   are applied — with `leave` checked against real exit legality (D8)
 *   before the scene may close on an `exit` boundary.
 *
 * - PC intrusion (D10, Phase 8): addressing an NPC seated in a scene the
 *   player is NOT part of challenges that scene's grip first — `yields`/
 *   `protests` close it (the address then proceeds normally), `blocks`
 *   refuses the consult and the action's default response stands.
 *
 * - Continuation prompts (D14, Phase 10.5): a targetless talking firing
 *   ("tell me more" / "continue" / "go on" / "and?") resolves its
 *   conversation partner implicitly — `resolveImplicitPartner` names the
 *   person whose thread claims a `talk-to` intent, or else the one who holds
 *   the line to be given first (ADR-421 D5); with neither, the action's
 *   default no-target path stands.
 *
 * - Held lines (ADR-421 D5): `talk to` asks the scene runtime whether the
 *   person holds a line for the player, and gives it.
 *
 * Public interface: consultDialogueSelector, exchangeGrips, threadGrips,
 *   heldLineReady, giveHeldLine, resolveImplicitPartner,
 *   resolveOpenExchangeSpeaker, roomOf,
 *   runConversationScene, placeMannerBeats, MANNER_BEAT_EVENT,
 *   placeGreeting, GREETING_EVENT, topicPhrase,
 *   closeConversationScene, resolveSceneIntrusion,
 *   isExchangeGripped, markExchangeGripped, isThreadGripped,
 *   markThreadGripped, isHeldLineGripped, markHeldLineGripped.
 * Owner context: stdlib / actions / helpers
 */

import { type ISemanticEvent } from '@sharpee/core';
import {
  IFEntity,
  TraitType,
  sceneWith,
  type ConversationIntent,
  type DialogueSelectionContext,
  type DialogueSelectionResult,
  type PendingLine,
  type SceneDirective,
  spokenLineEntities,
  type SceneWireEvent,
  type WorldModel,
} from '@sharpee/world-model';
import { ActionContext } from '../enhanced-types.js';
import { canActorLeave } from './exit-legality.js';
import { nounPhraseFor } from '../../utils/index.js';
import type { NounPhrase } from '@sharpee/if-domain';

/** The sharedData slots marking a firing as gripped (D16/D14). */
interface GripSharedData {
  exchangeGripped?: boolean;
  threadGripped?: boolean;
  heldLineGripped?: boolean;
}

/** Whether this firing was marked exchange-gripped during validation. */
export function isExchangeGripped(context: ActionContext): boolean {
  return (context.sharedData as GripSharedData).exchangeGripped === true;
}

/** Mark this firing exchange-gripped (validation-time, probe-confirmed). */
export function markExchangeGripped(context: ActionContext): void {
  (context.sharedData as GripSharedData).exchangeGripped = true;
}

/** Whether this firing was marked thread-gripped during validation (D14). */
export function isThreadGripped(context: ActionContext): boolean {
  return (context.sharedData as GripSharedData).threadGripped === true;
}

/** Mark this firing thread-gripped (validation-time, probe-confirmed). */
export function markThreadGripped(context: ActionContext): void {
  (context.sharedData as GripSharedData).threadGripped = true;
}

/** Whether this firing gives a held line (ADR-421 D5). */
export function isHeldLineGripped(context: ActionContext): boolean {
  return (context.sharedData as GripSharedData).heldLineGripped === true;
}

/** Mark this firing as one that gives a held line. */
export function markHeldLineGripped(context: ActionContext): void {
  (context.sharedData as GripSharedData).heldLineGripped = true;
}

/** The room someone is in, through whatever holds them. */
export function roomOf(world: WorldModel, entityId: string): string | undefined {
  return world.getContainingRoom(entityId)?.id ?? world.getLocation(entityId);
}

/**
 * The selection context, scene included (adr-320 contracts.md §4). A
 * scene the player is NOT part of never rides the context (Phase 8):
 * a foreign exchange must not grip the player's firing — intrusion into
 * a foreign scene is `resolveSceneIntrusion`'s job, not the selector's.
 */
function selectionContext(context: ActionContext, target: IFEntity): DialogueSelectionContext {
  const scene = sceneWith(context.world, target.id);
  const shared = scene?.participantIds.includes(context.actor.id) ? scene : undefined;
  return {
    world: context.world,
    speakerId: context.actor.id,
    ...(shared ? { scene: shared } : {}),
  };
}

/**
 * The PURE exchange probe (ADR-320 D16): does the addressed NPC's open
 * exchange claim this input? Consulted during validation — it must not
 * mutate (only `select` runs in the mutating report phase). True exactly
 * when the NPC is modeled, in a scene with an open exchange, and the
 * registered probe claims the input.
 *
 * @param context - The action context (provides world and player)
 * @param target - The addressed NPC
 * @param intent - What the player is conversationally doing
 * @returns True when the firing is exchange-gripped
 */
export function exchangeGrips(
  context: ActionContext,
  target: IFEntity,
  intent: ConversationIntent,
): boolean {
  if (!target.has(TraitType.CHARACTER_MODEL)) return false;
  const registration = context.world.getDialogueSelector();
  if (!registration?.exchangeClaims) return false;

  const ctx = selectionContext(context, target);
  if (!ctx.scene?.openExchange) return false;
  return registration.exchangeClaims(target, intent, ctx);
}

/**
 * The PURE thread probe (ADR-320 D14): does a conversation thread claim
 * this input? Consulted during validation AFTER the exchange probe (the
 * precedence: open exchange > active thread > parked-thread resume >
 * topic table) — a thread-gripped firing skips the interceptor phases
 * exactly as an exchange-gripped one does, so no table bookkeeping runs
 * for an input the thread will serve (an on-filter advance, a blocking
 * refusal, an assertive protest, a resume, or an activation).
 *
 * @param context - The action context (provides world and player)
 * @param target - The addressed NPC
 * @param intent - What the player is conversationally doing
 * @returns True when the firing is thread-gripped
 */
export function threadGrips(
  context: ActionContext,
  target: IFEntity,
  intent: ConversationIntent,
): boolean {
  if (!target.has(TraitType.CHARACTER_MODEL)) return false;
  const registration = context.world.getDialogueSelector();
  if (!registration?.threadClaims) return false;

  const ctx = selectionContext(context, target);
  // The exchange stays innermost: an open exchange claiming the input is
  // exchange-gripped, never thread-gripped (D14's precedence table).
  if (ctx.scene?.openExchange && registration.exchangeClaims?.(target, intent, ctx)) return false;
  return registration.threadClaims(target, intent, ctx);
}

/** The priority words, highest first. */
const PRIORITIES: readonly PendingLine['priority'][] = ['critical', 'high', 'medium', 'low'];

/**
 * Whether the person addressed holds a line the actor would be given by
 * asking now (ADR-421 D5). Pure; consulted during validation.
 *
 * @param context - The action context
 * @param target - The person addressed
 * @returns The line's priority, or undefined when there is none to give
 */
export function heldLineReady(context: ActionContext, target: IFEntity): PendingLine['priority'] | undefined {
  return context.world.getSceneRuntime()?.heldLineReady?.(target.id, context.actor.id);
}

/**
 * Give the actor the held line they asked for (ADR-421 D5).
 *
 * @param context - The action context
 * @param target - The person addressed
 * @returns What is said; `handled: false` when lines were let go and none
 *   given; undefined when there was nothing to give
 */
export function giveHeldLine(context: ActionContext, target: IFEntity): DialogueSelectionResult | undefined {
  return context.world.getSceneRuntime()?.giveLine?.(target.id, context.actor.id);
}

/**
 * Resolve the implicit conversation partner for a targetless continuation
 * prompt (ADR-320 D14 frozen list: "tell me more" / "continue" / "go on" /
 * "and?"). It goes to someone whose thread with the actor is running and has a
 * beat to give, and otherwise to whoever holds the line with the highest
 * priority, the earlier in the file between equals (ADR-421 D5). In practice
 * at most one thread can claim it, because a player is in one conversation.
 *
 * @param context - The action context (provides world and player)
 * @param canTalkTo - Whether `talk to` would reach a person; the rest are passed over
 * @returns The implicit partner, or `undefined` when nobody has more to say
 */
export function resolveImplicitPartner(
  context: ActionContext,
  canTalkTo: (person: IFEntity) => boolean,
): IFEntity | undefined {
  const people = context.world.getAllEntities().filter((entity) => entity.has(TraitType.CHARACTER_MODEL) && canTalkTo(entity));
  const continuing = people.find((person) => threadGrips(context, person, { type: 'talk-to' }));
  if (continuing) return continuing;
  let first: { person: IFEntity; rank: number } | undefined;
  for (const person of people) {
    const priority = heldLineReady(context, person);
    if (priority === undefined) continue;
    const rank = PRIORITIES.indexOf(priority);
    if (!first || rank < first.rank) first = { person, rank };
  }
  return first?.person;
}

/**
 * The questioner of the open exchange in the actor's live scene (GH #346):
 * an exchange targets the player, so the player holds at most one, and an
 * `answer`/`say` with no addressee goes to its speaker.
 *
 * @param context - The action context (provides world and actor)
 * @returns The exchange's speaker, or `undefined` when no exchange is open
 */
export function resolveOpenExchangeSpeaker(context: ActionContext): IFEntity | undefined {
  const scene = sceneWith(context.world, context.actor.id);
  const speakerId = scene?.openExchange?.speakerId;
  return speakerId ? context.world.getEntity(speakerId) : undefined;
}

/**
 * Close the actor's live scene on the actor's own initiative (GH #300):
 * the `exit` boundary with the actor as leaver, through the registered
 * runtime — parked threads render their `on parting` line exactly as on
 * every other close path (ADR-320 D10a). No runtime, no scene: nothing.
 *
 * @param context - The action context
 * @param sceneId - The scene to close
 * @param leaverId - Who is leaving it
 * @returns Semantic events for the close, parting lines included
 */
export function closeConversationScene(
  context: ActionContext,
  sceneId: string,
  leaverId: string,
): ISemanticEvent[] {
  const runtime = context.world.getSceneRuntime();
  if (!runtime) return [];
  return toSceneEvents(
    context,
    runtime.applyDirectives(sceneId, [{ kind: 'close-scene', boundary: 'exit', leaverId }]),
  );
}

/**
 * Close the scene an actor has just walked out of (GH #711): when the
 * actor is seated in a scene and no longer shares a room with every other
 * participant, the scene closes on the `exit` boundary with the actor as
 * leaver, and a parked thread's `on parting` line is in the returned
 * events. An actor with no scene, or one whose partners came along, closes
 * nothing.
 *
 * @param context - The action context; the actor has already moved
 * @param leaverId - The actor who moved
 * @returns Semantic events for the close, or none when nothing closed
 */
export function closeSceneLeftBehind(context: ActionContext, leaverId: string): ISemanticEvent[] {
  const scene = sceneWith(context.world, leaverId);
  if (!scene) return [];
  const leaverRoom = roomOf(context.world, leaverId);
  if (scene.participantIds.every((p) => roomOf(context.world, p) === leaverRoom)) return [];
  return closeConversationScene(context, scene.id, leaverId);
}

/**
 * Consult the world's dialogue selector for a conversation act.
 *
 * @param context - The action context (provides world and player)
 * @param target - The addressed NPC
 * @param intent - What the player is conversationally doing
 * @returns A handled selection, or `undefined` to use the action's default
 */
export function consultDialogueSelector(
  context: ActionContext,
  target: IFEntity,
  intent: ConversationIntent,
): DialogueSelectionResult | undefined {
  // D7: no model, no change — unmodeled NPCs never reach the selector.
  if (!target.has(TraitType.CHARACTER_MODEL)) return undefined;

  const registration = context.world.getDialogueSelector();
  if (!registration) return undefined;

  const selection = registration.select(target, intent, selectionContext(context, target));
  return selection?.handled ? selection : undefined;
}

/**
 * A wire event as a semantic event (`character.scene.<kind>`, Phase 9's
 * feed). A line is its speaker's, not the actor's who asked (ADR-400 D12).
 */
function toSceneEvent(context: ActionContext, wire: SceneWireEvent): ISemanticEvent {
  const event = context.event(`character.scene.${wire.kind}`, { ...wire });
  return { ...event, entities: spokenLineEntities(context.world, wire) ?? event.entities };
}

/** The event type of a greeting said before the answer to a first question (ADR-423 change 27). */
export const GREETING_EVENT = 'character.greeting';

/**
 * Put a greeting before the answer it comes with. The selector returns it as an
 * event of its own when a first question has no row to answer it, and the
 * action's line follows it. Called before `placeMannerBeats`, whose beat leads
 * into the greeting.
 *
 * @param events - The action's finished report; mutated in place
 * @param answerEventType - The action's answer event
 */
export function placeGreeting(events: ISemanticEvent[], answerEventType: string): void {
  const from = events.findIndex((event) => event.type === GREETING_EVENT);
  const to = events.findIndex((event) => event.type === answerEventType);
  if (from > to && to >= 0) events.splice(to, 0, ...events.splice(from, 1));
}

/**
 * What a question is about, for a line that names it (ADR-423 change 27): the
 * thing, with its article, or else the player's own words as typed. Undefined
 * when the command has no topic.
 *
 * @param context - The action context
 */
export function topicPhrase(context: ActionContext): NounPhrase | undefined {
  const { topic } = context.command;
  if (!topic) return undefined;
  const thing = topic.entity === undefined ? undefined : context.world.getEntity(topic.entity);
  if (thing) return nounPhraseFor(thing);
  return { kind: 'noun', name: topic.text, number: 'singular', articleType: 'none', properName: true };
}

/** The event type of a manner beat's prose event (GH #710). */
export const MANNER_BEAT_EVENT = 'character.manner.beat';

/**
 * Print the manner beats a firing's report carries (ADR-320 D5; GH #710).
 * A `character.scene.utterance` or `character.scene.rendered-silence`
 * event is wire data the prose pipeline never renders, so each beat key on
 * one becomes a `character.manner.beat` event whose `messageId` is the
 * beat's phrase key: the same split `thread-parting` uses. A beat prints
 * only when its wire event is in the report, so the two cannot disagree.
 *
 * The beat events are inserted AHEAD of the action's answer event: a beat
 * is stage business that leads into the line it colors. The conversation
 * actions call this last, after the interceptor hooks, because a topic
 * table answers through an interceptor and its utterance joins the report
 * only then.
 *
 * @param context - The action context (stamps the events)
 * @param events - The action's finished report; mutated in place
 * @param answerEventType - The action's answer event (`if.event.asked` and its kin)
 */
export function placeMannerBeats(
  context: ActionContext,
  events: ISemanticEvent[],
  answerEventType: string,
): void {
  const beats: ISemanticEvent[] = [];
  for (const event of events) {
    if (
      event.type !== 'character.scene.utterance' &&
      event.type !== 'character.scene.rendered-silence'
    ) {
      continue;
    }
    const wire = event.data as Extract<SceneWireEvent, { kind: 'utterance' | 'rendered-silence' }>;
    for (const beatKey of wire.beats) {
      beats.push(
        context.event(MANNER_BEAT_EVENT, {
          messageId: beatKey,
          params: {},
          sceneId: wire.sceneId,
          speakerId: wire.speakerId,
        }),
      );
    }
  }
  if (beats.length === 0) return;
  const answerAt = events.findIndex((event) => event.type === answerEventType || event.type === GREETING_EVENT);
  events.splice(answerAt < 0 ? 0 : answerAt, 0, ...beats);
}

/**
 * Wire → semantic events for a batch (ADR-320 D12): every kind as data,
 * plus the `character.thread.parting` prose event for a `thread-parting`
 * (D10a, 2026-09-02) — the parked thread's `on parting` line renders
 * on this path exactly as it does on the tick's and the dispatch path's.
 */
function toSceneEvents(context: ActionContext, wire: SceneWireEvent[]): ISemanticEvent[] {
  const events: ISemanticEvent[] = [];
  for (const w of wire) {
    events.push(toSceneEvent(context, w));
    if (w.kind === 'thread-parting') {
      events.push(
        context.event('character.thread.parting', {
          sceneId: w.sceneId,
          ownerId: w.ownerId,
          partnerId: w.partnerId,
          threadKey: w.threadKey,
          messageId: w.messageId,
          params: w.params,
        }),
      );
    }
  }
  return events;
}

/**
 * Resolve the PC's intrusion into a foreign scene (ADR-320 D10; Phase 8):
 * when the addressed NPC is seated in a scene the player is not part of,
 * the scene's grip answers through the registered runtime — `yields` and
 * `protests` close it (the interruption wire carries the protest for
 * rendering and authored reactions), `blocks` refuses: the caller skips
 * the selector consult and the action's default response stands, with
 * `character.scene.intrusion_blocked` on the author channel.
 *
 * @param context - The action context
 * @param target - The addressed NPC
 * @returns Whether the address is blocked, plus the challenge's events
 */
export function resolveSceneIntrusion(
  context: ActionContext,
  target: IFEntity,
): { blocks: boolean; events: ISemanticEvent[] } {
  const runtime = context.world.getSceneRuntime();
  if (!runtime || !target.has(TraitType.CHARACTER_MODEL)) {
    return { blocks: false, events: [] };
  }
  const scene = sceneWith(context.world, target.id);
  if (!scene || scene.participantIds.includes(context.actor.id)) {
    return { blocks: false, events: [] };
  }

  const { outcome, wireEvents } = runtime.resolveIntrusion(scene.id, context.actor.id, false);
  const events = toSceneEvents(context, wireEvents);
  if (outcome === 'blocks') {
    events.push(context.event('character.scene.intrusion_blocked', {
      sceneId: scene.id,
      interrupterId: context.actor.id,
    }));
    return { blocks: true, events };
  }
  return { blocks: false, events };
}

/**
 * Drive scene lifecycle for one conversational firing (ADR-320 D4/D8):
 * opens a scene on first address, stamps the move clock, and applies the
 * selection's directives through the world's registered scene runtime —
 * with `close-scene`/`exit` checked against real exit legality first
 * (D8: leaving is movement and obeys the world; an illegal exit leaves
 * the scene live and surfaces as an author-channel refusal event).
 *
 * No registered runtime or unmodeled target: no scenes, no change.
 *
 * @param context - The action context
 * @param target - The addressed NPC
 * @param selection - The handled selection, if any (its directives and
 *   wire events are processed)
 * @returns Semantic events for everything that happened, in order
 */
export function runConversationScene(
  context: ActionContext,
  target: IFEntity,
  selection: DialogueSelectionResult | undefined,
): ISemanticEvent[] {
  const runtime = context.world.getSceneRuntime();
  if (!runtime || !target.has(TraitType.CHARACTER_MODEL)) return [];

  const events: ISemanticEvent[] = [];
  let scene = sceneWith(context.world, target.id);

  if (!scene) {
    // First conversational contact opens the scene — only when neither
    // side is already seated (a participant is in at most one live scene;
    // intruding on a foreign scene resolved via `resolveSceneIntrusion`
    // before this runs).
    // A held line given now is said outside any conversation (ADR-421 D5).
    if (sceneWith(context.world, context.actor.id)) return toSceneEvents(context, selection?.wireEvents ?? []);
    const opened = runtime.openScene(
      [context.actor.id, target.id],
      { kind: 'address', openerId: context.actor.id },
    );
    scene = opened.scene;
    events.push(...toSceneEvents(context, opened.wireEvents));
  } else if (scene.participantIds.includes(context.actor.id)) {
    // The move clock stamps only for the actor's own scene — a foreign
    // scene's clock is not the actor's to reset (Phase 8 fix; the actor is
    // whoever is speaking, player or NPC, per ADR-328 D2).
    runtime.recordMove(scene.id);
  } else {
    // Foreign scene still live (a `blocks` outcome upstream): no scene
    // bookkeeping for this firing.
    return events;
  }

  // A delivery spoken on the firing that opened the scene (a greeting)
  // could not name its scene when it was selected; it does now (GH #710).
  if (selection?.openingUtterance) {
    events.push(
      toSceneEvent(context, { kind: 'utterance', sceneId: scene.id, ...selection.openingUtterance }),
    );
  }

  events.push(...toSceneEvents(context, selection?.wireEvents ?? []));

  const directives = selection?.sceneDirectives ?? [];
  if (directives.length > 0) {
    const kept: SceneDirective[] = [];
    for (const directive of directives) {
      if (directive.kind === 'close-scene' && directive.boundary === 'exit' && directive.leaverId) {
        const leaver = context.world.getEntity(directive.leaverId);
        if (!leaver || !canActorLeave(context.world, leaver, context.player, context.random)) {
          // D8: the world refuses the exit — going's own validate, run for
          // the leaver, found no direction it would accept (ADR-328 D5).
          // The scene stays live; the selection's rendered response
          // (typically a rendered silence) stands. Author-channel
          // visibility only.
          events.push(context.event('character.scene.exit_refused', {
            sceneId: scene.id,
            leaverId: directive.leaverId,
          }));
          continue;
        }
      }
      kept.push(directive);
    }
    events.push(...toSceneEvents(context, runtime.applyDirectives(scene.id, kept)));
  }

  return events;
}
