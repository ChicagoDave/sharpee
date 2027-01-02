/**
 * head-tail.ts — where the words after an act begin, read from the end of a
 * clause's head.
 *
 * It serves the heads the words themselves do not open: one on `hearing`, and
 * one whose act does not end in "ing".
 *
 * Public interface: splitCounterpartTail, splitAtLastTail.
 * Owner context: @sharpee/chord (the parser's; browser-safe).
 */
import { TAILED_EVENT_VERBS } from './catalog.js';
import type { Token } from './lexer.js';

const ARTICLES = new Set(['the', 'a', 'an', 'some']);
/** Joining words that may stand before an article (`throwing at the gong`). */
const COUNTERPART_PREPOSITIONS = new Set(['at', 'for', 'from', 'about', 'in']);
/** Joining words that open a name with no article (`throwing at Tobias`). */
const COUNTERPART_BARE_PREPOSITIONS = new Set(['at', 'for', 'from']);

/**
 * ADR-372 D1: where a head's counterpart tail starts, read from the end.
 * The tail opens at the head's last article, extended one word left over a
 * preposition standing before it (`at the gong`); with no usable article, at
 * the last bare preposition (`at Tobias`). A tail is taken only when an
 * actor and a gerund — two words — stand before it, so `the player giving`
 * and `the wandering mercenaries giving` take none. Syntactic, never guessed.
 * The one exception is a tailed event verb (ADR-374 D6, `TAILED_EVENT_VERBS`)
 * standing alone and followed by an article: `hearing the depot-klaxon`,
 * where the hearer is the block's owner and has no word of its own.
 *
 * @param words - The head's words (actor, gerund, tail), `to` excluded.
 * @returns `start` (first tail word, preposition included) and `nameStart`
 *   (first word of the counterpart's name), or null when the head has none.
 */
export function splitCounterpartTail(words: readonly Token[]): { start: number; nameStart: number } | null {
  if (words.length >= 3 && TAILED_EVENT_VERBS.has(words[0].text) && ARTICLES.has(words[1].text)) {
    return { start: 1, nameStart: 2 };
  }
  const last = words.length - 1;
  for (let i = last - 1; i >= 2; i--) {
    if (!ARTICLES.has(words[i].text)) continue;
    const start = COUNTERPART_PREPOSITIONS.has(words[i - 1].text) && i - 1 >= 2 ? i - 1 : i;
    return { start, nameStart: i };
  }
  for (let i = last - 1; i >= 2; i--) {
    if (COUNTERPART_BARE_PREPOSITIONS.has(words[i].text)) return { start: i, nameStart: i + 1 };
  }
  return null;
}

/** The place of the first word after the act, for a head read from its end. */
export function splitAtLastTail(words: readonly Token[]): number | undefined {
  return splitCounterpartTail(words)?.start;
}
