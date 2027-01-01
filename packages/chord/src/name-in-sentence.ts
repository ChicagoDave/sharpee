/**
 * name-in-sentence.ts — how a diagnostic names a thing the story has created.
 *
 * A `create` line may say `a coin`, `some salt` or no article at all (ADR-423
 * change 1). A message that speaks of that thing says `the coin`, `the salt`,
 * or the bare name, which is also what an author writes to name it elsewhere.
 *
 * Public interface: nameInSentence().
 * Owner context: @sharpee/chord (language frontend; browser-safe, no imports).
 */

/**
 * @param article the article of the `create` line, or null when it has none
 * @param name the name without its article
 * @returns the name as a sentence uses it
 */
export function nameInSentence(article: string | null, name: string): string {
  return article === null ? name : `the ${name}`;
}
