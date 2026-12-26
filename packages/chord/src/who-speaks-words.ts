/**
 * who-speaks-words.ts — the words and sentences the parser and the analyzer
 * share for the lines that say who speaks first: `interrupts`, and the
 * priority words of a goal, an `initiative` row and a conversation.
 *
 * Purpose: a mistake in one of these lines may be found by either half, and
 * the author should read the same sentence from both.
 *
 * Public interface: HELD_LINE_WORDS, isPriorityWord, quotedList, PRIORITIES_SENTENCE,
 * isEveryoneWord, interruptsOnePersonMessage.
 * Owner context: @sharpee/chord (language frontend; browser-safe).
 *
 * References:
 * - ADR-421 D2 (the priority words), D3 (`interrupts` names one person).
 */
import { CHARACTER_MANIFEST } from './character-manifest.js';

/** The words after `is` about a character's held line (ADR-421 D4, D6). */
export const HELD_LINE_WORDS: ReadonlySet<string> = new Set(['interrupted', 'asked']);

/** Words an author may write for "all of them", which `interrupts` does not take. */
const EVERYONE_WORDS: ReadonlySet<string> = new Set(['everyone', 'everybody', 'anyone', 'anybody', 'all']);

/**
 * @param word a word as written
 * @returns true when it is one of the four priority words
 */
export function isPriorityWord(word: string): boolean {
  return CHARACTER_MANIFEST.goalPriorities.includes(word.toLowerCase());
}

/**
 * @param words at least one word
 * @returns the words in backticks, with commas and a last `and`
 */
export function quotedList(words: readonly string[]): string {
  const quoted = words.map((word) => `\`${word}\``);
  if (quoted.length === 1) return quoted[0];
  return `${quoted.slice(0, -1).join(', ')} and ${quoted[quoted.length - 1]}`;
}

/** The sentence that lists the priority words. */
export const PRIORITIES_SENTENCE = `The priorities are ${quotedList(CHARACTER_MANIFEST.goalPriorities)}.`;

/**
 * @param word the one word written after `interrupts`
 * @returns true when it means everybody and not one person
 */
export function isEveryoneWord(word: string): boolean {
  return EVERYONE_WORDS.has(word.toLowerCase());
}

/**
 * The message for an `interrupts` line that names more than one person.
 *
 * @param names the names, each with its article, in the order written
 */
export function interruptsOnePersonMessage(names: readonly string[]): string {
  const lines = names.map((name) => `\`interrupts ${name}\``).join(', then ');
  return `\`interrupts\` takes one person. Write a line for each: ${lines}.`;
}
