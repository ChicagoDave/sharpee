/**
 * description-registry.ts — what a story's runtime supplies to a description
 * at the moment it is read (ADR-423 changes 17 and 18).
 *
 * Purpose: two questions only the runtime that owns the story can answer. Which
 * of a thing's descriptions holds now, and what a value named in a description
 * is now. The Chord loader registers an answer for each; the actions and the
 * description resolver ask here. It stands beside `snippet-gate-registry.ts`,
 * which answers the same kind of question for a fragment's condition.
 *
 * Invariant: nothing here is serialized. An answer is a live closure, the
 * runtime registers it on every load, and a save, a restore and an undo need
 * do nothing about it. A new story's load clears the last one's.
 *
 * Public interface: registerDescriptionChoice, registerDescriptionValue,
 * descriptionIdOf, lookupDescriptionValue, clearDescriptionRegistry.
 * Owner context: `@sharpee/stdlib`.
 */
import type { Phrase } from '@sharpee/if-domain';
import { IdentityTrait, type IFEntity } from '@sharpee/world-model';

const choices = new Map<string, () => string | undefined>();
const values = new Map<string, () => Phrase>();

const valueKey = (hostId: string, marker: string): string => `${hostId}\0${marker}`;

/**
 * Register which description a thing has now. The latest registration wins.
 *
 * @param entityId the thing described
 * @param choose returns the message id of the description that holds, or undefined when none does
 */
export function registerDescriptionChoice(entityId: string, choose: () => string | undefined): void {
  choices.set(entityId, choose);
}

/**
 * Register the value one `{snippet:<marker>}` of a thing's description prints.
 *
 * @param hostId the thing whose description names the value
 * @param marker the marker's name in the registered text
 * @param read returns the phrase to print, read as the description is
 */
export function registerDescriptionValue(hostId: string, marker: string, read: () => Phrase): void {
  values.set(valueKey(hostId, marker), read);
}

/**
 * The message id of a thing's description as the world stands: the one that
 * holds when the story registered a choice, else the one on its identity.
 *
 * @param entity the thing described
 * @returns the id, or undefined when it has no description by id
 */
export function descriptionIdOf(entity: IFEntity): string | undefined {
  const choose = choices.get(entity.id);
  return choose ? choose() : entity.getTrait(IdentityTrait)?.descriptionId;
}

/**
 * The resolver's read side: the value registered for a marker, if any.
 *
 * @param hostId the thing being described
 * @param marker the marker being resolved
 * @returns the reader, or undefined when the marker is no value
 */
export function lookupDescriptionValue(hostId: string, marker: string): (() => Phrase) | undefined {
  return values.get(valueKey(hostId, marker));
}

/** Drop every registration, for a new story's load and for tests. */
export function clearDescriptionRegistry(): void {
  choices.clear();
  values.clear();
}
