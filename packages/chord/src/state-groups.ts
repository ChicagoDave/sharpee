/**
 * state-groups.ts — questions about the state groups of a thing, a trait or
 * the story.
 *
 * Purpose: each `states` line is a fact of its own (ADR-423 change 13), so
 * whatever reads a state asks which group it belongs to. The compiler, the
 * loader, the claims walk and the world index all ask here.
 *
 * Invariant: inside one group a word stands once, and a thing is in exactly
 * one word of each group. Two groups may share a word, and then the bare
 * word does not say which is meant.
 *
 * Public interface: wordsOf, groupsHolding, groupNamed, dialOf.
 * Owner context: @sharpee/chord (language frontend; browser-safe).
 */
import type { IRStateGroup } from './ir.js';

/**
 * Every state word of the groups, each once, in order.
 *
 * @param groups a thing's, a trait's or the story's groups
 * @returns the words
 */
export function wordsOf(groups: readonly IRStateGroup[]): string[] {
  return [...new Set(groups.flatMap((group) => group.states))];
}

/**
 * The groups that have a word as a state.
 *
 * @param groups the groups to look in
 * @param word the state word
 * @returns none when nothing declares it, more than one when the bare word is unclear
 */
export function groupsHolding(groups: readonly IRStateGroup[], word: string): IRStateGroup[] {
  return groups.filter((group) => group.states.includes(word));
}

/**
 * The group of a name.
 *
 * @param groups the groups to look in
 * @param name the group's name
 * @returns the group, or undefined
 */
export function groupNamed(groups: readonly IRStateGroup[], name: string): IRStateGroup | undefined {
  return groups.find((group) => group.name === name);
}

/**
 * The group a `settable` thing is set by: its one reversible group.
 *
 * @param groups the thing's groups
 * @returns the group, or undefined when it has none, or more than one
 */
export function dialOf(groups: readonly IRStateGroup[]): IRStateGroup | undefined {
  const dials = groups.filter((group) => group.reversible && group.trait === undefined);
  return dials.length === 1 ? dials[0] : undefined;
}
