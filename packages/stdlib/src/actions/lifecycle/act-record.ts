/**
 * The record of an act: who did it, where, which act it was and to what.
 *
 * An action's own event does not say which act made it: taking and removing
 * both record `if.event.taken`. In a world that asks for them, each act that
 * succeeds makes one `if.event.acted` more, or one for each thing it was done
 * to. It has no message, so nothing prints it, and it is perceived by the one
 * perception service like any other event.
 *
 * Public interface: `ACTED_EVENT`, `ActedData`, `recordActs`, `actedOf`.
 * Owner: stdlib standard-action infrastructure.
 *
 * References: ADR-423 D12 (`after seeing`), ADR-400 (perception).
 */

import type { EntityId, ISemanticEvent } from '@sharpee/core';
import type { ImplicitTakeEventData } from '../../events/event-registry.js';
import { IFActions } from '../constants.js';
import type { Action, ActionContext } from '../enhanced-types.js';
import { consequencesOf, delegatedReportOf, primaryEventType, reportsRefusal } from './act-sound.js';
import type { ActionLifecycleDescriptor } from './descriptor.js';
import { getMultiObjectLifecycle } from './multi-object-lifecycle.js';
import { lifecycleDescriptorFor } from './registry.js';

/** The event that records one act. */
export const ACTED_EVENT = 'if.event.acted';

/** What an act was, and what it was done to. */
export interface ActedData {
  /**
   * Every action id the act answers to, the same ones the thing's own clauses
   * answer: taking a coin from a box is `if.action.removing` and
   * `if.action.taking`.
   */
  acts: readonly string[];
  /** What the command named first. */
  direct?: EntityId;
  /** What it named second. */
  indirect?: EntityId;
  /** What it was done with. */
  instrument?: EntityId;
}

/** The events that say whether an action happened, or came to nothing. */
function outcomeTypes(context: ActionContext, descriptor: ActionLifecycleDescriptor): string[] {
  return [primaryEventType(descriptor, context), descriptor.blockedEventType, ...(descriptor.toldBy?.act ?? [])];
}

/**
 * Whether an action that was not refused still came to nothing: every event
 * that tells of it, or of the action it handed the act to, tells of a refusal.
 * A move stopped by its exit is one.
 */
function cameToNothing(types: ReadonlySet<string>, events: readonly ISemanticEvent[]): boolean {
  const told = events.filter((event) => types.has(event.type));
  return told.length > 0 && told.every(reportsRefusal);
}

/** The takings an act began with: `(first taking the spoon)`. */
function takenFirst(events: readonly ISemanticEvent[]): ActedData[] {
  return events
    .filter((event) => event.type === 'if.event.implicit_take')
    .map((event) => ({ acts: [IFActions.TAKING], direct: (event.data as ImplicitTakeEventData).item }));
}

/**
 * The records of an act that has just been reported, in a world that keeps
 * them. A story's own action done to a list records each thing itself,
 * because only it knows which of them answered.
 *
 * @param action - The action that acted
 * @param context - Its context
 * @param events - Everything it reported
 * @returns the records, where the act was done and where a move arrived; none
 *   when the act came to nothing or the world keeps no records
 */
export function recordActs(action: Action, context: ActionContext, events: readonly ISemanticEvent[]): ISemanticEvent[] {
  if (!context.world.hasActRecords()) return [];
  const own = lifecycleDescriptorFor(action.id);
  const { directObject, indirectObject, instrument } = context.command;
  if (!own && context.command.parsed.structure.directObject?.isList) return [];

  const delegated = delegatedReportOf(context);
  const acts = [...new Set([
    action.id,
    ...(own?.slots.flatMap((slot) => slot.actionIds) ?? []),
    ...(delegated ? [delegated.descriptor.actionId] : []),
  ])];
  const seats = {
    ...(indirectObject?.entity ? { indirect: indirectObject.entity.id } : {}),
    ...(instrument?.entity ? { instrument: instrument.entity.id } : {}),
  };

  const items = getMultiObjectLifecycle(context) ?? (delegated && getMultiObjectLifecycle(delegated.context));
  const types = new Set([
    ...(own ? outcomeTypes(context, own) : []),
    ...(delegated ? outcomeTypes(delegated.context, delegated.descriptor) : []),
  ]);
  const done: ActedData[] = [];
  if (items) {
    done.push(...items.filter((item) => item.success).map((item) => ({ acts, direct: item.entity.id, ...seats })));
  } else if (!cameToNothing(types, events)) {
    done.push({ acts, ...(directObject?.entity ? { direct: directObject.entity.id } : {}), ...seats });
  }
  for (const { descriptor, thingId } of consequencesOf(context)) {
    done.push({ acts: [descriptor.actionId], direct: thingId });
  }

  // A move is seen by those left behind and by those it comes to.
  const arrival = own?.toldBy?.arrival ?? delegated?.descriptor.toldBy?.arrival;
  const arrivedAt = arrival && events.find((event) => event.type === arrival)?.entities.location;
  return [...takenFirst(events).map((data) => context.event(ACTED_EVENT, { ...data })), ...done.flatMap((data) => [
    context.event(ACTED_EVENT, { ...data }),
    ...(arrivedAt ? [context.event(ACTED_EVENT, { ...data }, { location: arrivedAt })] : []),
  ])];
}

/**
 * Who did what, when an event is the record of an act.
 *
 * @param event any event
 * @returns whoever acted and what the act was, or undefined when it is none
 */
export function actedOf(event: ISemanticEvent): (ActedData & { actorId: EntityId }) | undefined {
  const actorId = event.entities?.actor;
  if (event.type !== ACTED_EVENT || actorId === undefined) return undefined;
  return { ...(event.data as ActedData), actorId };
}
