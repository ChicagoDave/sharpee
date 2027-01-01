/**
 * memory-words.ts: the sentences the compiler's parts share about what a
 * person remembers. A `remembers` line, a `make` statement and a condition
 * all name a person and what they remember, and an author who names the
 * wrong thing in any of them reads the same sentence.
 *
 * Public interface: Remembering, memoryNotPersonMessage, memorySubjectMessage.
 * Owner context: @sharpee/chord (language frontend; browser-safe).
 *
 * References:
 * - ADR-418 Amendment 1, A2 and A3.
 */

/** How a statement sets a person's memory: nothing new goes in, as usual, or each memory lasts this many turns. */
export type Remembering = 'stopped' | 'as-usual' | number;

/**
 * @param name what was named in place of a person, as written
 * @returns the message for `analysis.memory-not-person`
 */
export function memoryNotPersonMessage(name: string): string {
  return `\`${name}\` is not a person, and only a person remembers. Name a person.`;
}

/**
 * @param name what was named as the thing remembered, as written
 * @returns the message for `analysis.memory-subject`
 */
export function memorySubjectMessage(name: string): string {
  return `\`${name}\` cannot be remembered. Name a thing, a person or a room.`;
}
