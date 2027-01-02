/**
 * The sound side of an act: what a hearer gets of it when they cannot see
 * who acts.
 *
 * An action's descriptor says how loud it is. In a story that turned action
 * sounds on, a successful act makes one sound at that loudness, or one for
 * each thing it was done to, named as the sound of the event that tells of it. A conversation act makes a `speech` sound
 * in every story, and so does each line a character says in the report of an
 * act, an answer or a parting word. The engine's sound stage decides who hears it.
 *
 * Public interface: `soundAct`, `soundSpokenLines`, `noteDelegatedReport`,
 * `noteConsequence`, `primaryEventType`, `reportsRefusal`,
 * `delegatedReportOf`, `consequencesOf`.
 * Owner: stdlib standard-action infrastructure.
 *
 * References: ADR-401 D3 (the sound side, off by default; amended
 * 2026-12-24 for conversation), D4 (one side of an act per hearer), D6 (a
 * spoken line's sound side).
 */

import type { EntityId, ISemanticEvent } from '@sharpee/core';
import { SPEECH_SOUND_KIND } from '@sharpee/if-domain';
import { spokenLineOf, spokenLineSound } from '@sharpee/world-model';
import type { ActionContext } from '../enhanced-types.js';
import type { ActionLifecycleDescriptor } from './descriptor.js';

/**
 * The event type that says an act succeeded.
 *
 * @param descriptor - The action's descriptor
 * @param context - The context the act was reported in
 */
export function primaryEventType(descriptor: ActionLifecycleDescriptor, context: ActionContext): string {
  const primary = descriptor.reportEventType;
  return typeof primary === 'function' ? primary(context) : primary;
}

/** Whether an event reports an act that was refused or came to nothing. */
export function reportsRefusal(event: ISemanticEvent): boolean {
  const data = event.data as { blocked?: boolean; failed?: boolean } | undefined;
  return data?.blocked === true || data?.failed === true;
}

/**
 * Make the sound of an act that has just been reported: one, or one for each
 * thing when the action takes several. An act that was refused, or that has
 * no loudness and no speech, makes none.
 *
 * @param context - The acting context, whose actor and room the sound has
 * @param descriptor - The descriptor of the action that acted
 * @param events - What the act reported
 * @returns whether the act reported that it happened
 */
function makeActSounds(
  context: ActionContext,
  descriptor: ActionLifecycleDescriptor,
  events: readonly ISemanticEvent[]
): boolean {
  const { sound, speech, toldBy, contracts } = descriptor;
  const types = toldBy?.act ?? [primaryEventType(descriptor, context)];
  const told = events.filter((event) => types.includes(event.type) && !reportsRefusal(event));
  const arrivalEvent = events.find((event) => event.type === toldBy?.arrival)?.id;
  // One act can report its primary event twice: a throw, and its target's anger.
  for (const { id: ofEvent } of contracts?.handlesMultiObject ? told : told.slice(0, 1)) {
    const act = { ofEvent, ...(arrivalEvent ? { arrivalEvent } : {}) };
    if (speech) {
      context.emitSound({ kind: SPEECH_SOUND_KIND, volumeTier: 'normal', ...act, statement: speech.statement?.(context) });
    } else if (sound && context.world.hasActionSounds()) {
      context.emitSound({ kind: descriptor.actionId, volumeTier: sound, ...act });
    }
  }
  return told.length > 0;
}

/** Reserved sharedData key: what an action this one handed the act to reported. */
const DELEGATED_REPORT_KEY = '_delegatedReport';

/** An inner action's report, inside the action that delegated to it. */
export interface DelegatedReport {
  descriptor: ActionLifecycleDescriptor;
  /** The context the inner action ran in. */
  context: ActionContext;
  /** The inner action's primary event type, for the command it was given. */
  primary: string;
  events: readonly ISemanticEvent[];
}

/**
 * Note what an inner action reported, for the sound of the act.
 *
 * @param outer - The context of the action that handed the act over
 * @param report - What the inner action is and reported
 */
export function noteDelegatedReport(outer: ActionContext, report: DelegatedReport): void {
  outer.sharedData[DELEGATED_REPORT_KEY] = report;
}

/** What the action this one handed the act to reported, if it handed it over. */
export function delegatedReportOf(context: ActionContext): DelegatedReport | undefined {
  return context.sharedData[DELEGATED_REPORT_KEY] as DelegatedReport | undefined;
}

/** Reserved sharedData key: the acts this one caused, in order. */
const CONSEQUENCES_KEY = '_consequences';

/** An act another act caused (a blow breaks a vase), and what it reported. */
export interface Consequence {
  descriptor: ActionLifecycleDescriptor;
  /** What it happened to. */
  thingId: EntityId;
  events: readonly ISemanticEvent[];
}

/**
 * Note an act this one caused, so that its sound follows its cause's.
 *
 * @param context - The causing action's context
 * @param consequence - What was caused, and what it reported
 */
export function noteConsequence(context: ActionContext, consequence: Consequence): void {
  context.sharedData[CONSEQUENCES_KEY] = [...consequencesOf(context), consequence];
}

/** The acts this one caused, in order. */
export function consequencesOf(context: ActionContext): readonly Consequence[] {
  return (context.sharedData[CONSEQUENCES_KEY] as Consequence[] | undefined) ?? [];
}

/**
 * Make the sound of an act that succeeded, once it is all reported, and then
 * the sounds of what it caused. An
 * action that handed the whole act to another sounds as the other: a lamp lit
 * by its switch clicks. When both name the same primary event the act keeps
 * its own sound: inserting is putting, and sounds as inserting.
 *
 * @param context - The acting context
 * @param own - The descriptor of the action the command named
 * @param events - Everything the act reported
 */
export function soundAct(
  context: ActionContext,
  own: ActionLifecycleDescriptor,
  events: readonly ISemanticEvent[]
): void {
  soundOwnAct(context, own, events);
  for (const caused of consequencesOf(context)) makeActSounds(context, caused.descriptor, caused.events);
}

/** The sound of the act itself, without what it caused. */
function soundOwnAct(
  context: ActionContext,
  own: ActionLifecycleDescriptor,
  events: readonly ISemanticEvent[]
): void {
  const delegated = delegatedReportOf(context);
  const inner = new Set(delegated?.events.map((event) => event.id));
  if (makeActSounds(context, own, events.filter((event) => !inner.has(event.id))) || !delegated) return;
  const sameEvent = delegated.primary === primaryEventType(own, context);
  const soundsAs = sameEvent ? { ...own, contracts: delegated.descriptor.contracts } : delegated.descriptor;
  makeActSounds(context, soundsAs, delegated.events);
}

/** Who already read a line in an act's report: a parting word prints to the one it is said to. */
function readerOf(context: ActionContext, event: ISemanticEvent): string {
  const { partnerId } = event.data as { partnerId?: string };
  return partnerId ?? context.actor.id;
}

/** The params a line's phrase was given: its own event's, or those of the event that prints it. */
function paramsOfLine(phraseKey: string, events: readonly ISemanticEvent[]): Record<string, unknown> | undefined {
  for (const { data } of events) {
    const printed = data as { messageId?: string; params?: Record<string, unknown> } | undefined;
    if (printed?.messageId === phraseKey && printed.params) return printed.params;
  }
  return undefined;
}

/**
 * Make the sound of every line said in an act's report, at its speaker's
 * loudness. The one it answers has read it, and does not hear it as well.
 *
 * @param context - The acting context
 * @param events - Everything the act reported, refused or not
 */
export function soundSpokenLines(context: ActionContext, events: readonly ISemanticEvent[]): void {
  for (const event of events) {
    const said = spokenLineOf(event);
    if (!said) continue;
    const loudness = context.world.getSceneRuntime()?.loudnessOf?.(said.speakerId) ?? 'normal';
    const sound = spokenLineSound(event, loudness, {
      params: paramsOfLine(said.phraseKey, events),
      toldTo: readerOf(context, event),
    });
    if (sound) context.emitSound(sound);
  }
}
