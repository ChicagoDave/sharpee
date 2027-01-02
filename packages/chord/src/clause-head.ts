/**
 * clause-head.ts — reads the head of an `on` or `after` clause the way the
 * player types the command.
 *
 * `the player showing or giving the waiting slip to Corvin` is who acts, the
 * acts, and the words that name things. This module splits a head into those
 * three and says which act of the platform or the story the words are: an act
 * of two words has no underscore (`looking under`), and the joining word of
 * `asking … for …` is part of the act (ADR-423 changes 5 and 6). Which thing
 * the last words name is the analyzer's to say, because it knows the names.
 *
 * Public interface: HeadWord, ClauseHead, readClauseHead, matchAct,
 * actInWords, JOINING_WORDS.
 * Owner context: @sharpee/chord (the parser and the analyzer call it;
 * browser-safe).
 */
import type { Token } from './lexer.js';
import { splitAtLastTail } from './head-tail.js';

/** One word of a head, with its place. */
export type HeadWord = Pick<Token, 'text' | 'span'>;

/** A head in its three parts. */
export interface ClauseHead {
  /** Who acts; empty when the head names nobody. */
  actor: Token[];
  /** Each act as written. The last one may run on into `things`. */
  acts: Token[][];
}

const ARTICLES = new Set(['the', 'a', 'an', 'some']);

/** The words that may stand between the two things of a head. */
export const JOINING_WORDS: ReadonlySet<string> = new Set([
  'to', 'for', 'from', 'at', 'in', 'into', 'inside', 'on', 'onto', 'with', 'about', 'under', 'over', 'through', 'against', 'off', 'out', 'of', 'upon', 'behind', 'around', 'using',
]);

/** Words that end a verb of two words when they close a head: `switching the lamp on`. */
const CLOSING_PARTICLES = new Set(['on', 'off', 'under']);

const LOOKS_LIKE_AN_ACT = /^[a-z][a-z-]*ing(?:_[a-z]+)*$/;

/** The act's place among the words before any comma. Undefined when no word looks like one. */
function actAt(words: readonly Token[]): number | undefined {
  if (words[0]?.text === 'the' && words[1]?.text === 'player' && words.length > 2) return 2;
  if (words[0]?.text === 'anyone' && words.length > 1) return 1;
  const found = words.flatMap((word, at) => (LOOKS_LIKE_AN_ACT.test(word.text) && (at === 0 || !ARTICLES.has(words[at - 1].text)) ? [at] : []));
  // A word of a name may end in "ing" too. What follows an act is the end of
  // the head, a thing or a joining word.
  const followed = found.find((at) => {
    const next = words[at + 1]?.text;
    return next === undefined || ARTICLES.has(next) || next === 'anything' || next === 'it' || next === 'or' || JOINING_WORDS.has(next) || /^[A-Z]/.test(next);
  });
  return followed ?? found[0];
}

/**
 * Split a head into who acts and the acts.
 * @param tokens the head's words and commas, up to its `while` or its modifiers
 * @returns the parts, or null when there are no words
 */
export function readClauseHead(tokens: readonly Token[]): ClauseHead | null {
  const comma = tokens.findIndex((token) => token.kind === 'comma');
  const first = comma < 0 ? tokens : tokens.slice(0, comma);
  if (first.length === 0) return null;
  // An act that does not end in "ing" stands last, or before the head's tail.
  const at = actAt(first) ?? (splitAtLastTail(first) ?? first.length) - 1;
  const acts: Token[][] = [[]];
  for (const token of tokens.slice(Math.max(at, 0))) {
    if (token.kind === 'comma' || token.text === 'or') {
      if (acts[acts.length - 1].length > 0) acts.push([]);
    } else {
      acts[acts.length - 1].push(token);
    }
  }
  return { actor: tokens.slice(0, Math.max(at, 0)), acts };
}

/** The act a run of words opens with, and how many of the words are its own. */
export interface ActMatch {
  /** The act's name as its id has it: two words joined by an underscore. */
  action: string;
  /** The words that name things. */
  things: HeadWord[];
}

/**
 * Which act the words are: the longest name the platform or the story has.
 * @param words an act and what follows it
 * @param isAct whether a name is an act
 */
export function matchAct(words: readonly HeadWord[], isAct: (name: string) => boolean): ActMatch {
  const [first, second] = words;
  const rest = words.slice(1);
  if (second && isAct(`${first.text}_${second.text}`)) return { action: `${first.text}_${second.text}`, things: words.slice(2) };
  const last = rest[rest.length - 1];
  if (rest.length > 1 && CLOSING_PARTICLES.has(last.text) && isAct(`${first.text}_${last.text}`)) {
    return { action: `${first.text}_${last.text}`, things: rest.slice(0, -1) };
  }
  // `asking Ozzie for the jumper lead`
  if (rest.slice(1, -1).some((word) => word.text === 'for') && isAct(`${first.text}_for`)) return { action: `${first.text}_for`, things: rest };
  return { action: first.text, things: rest };
}

/** An act as an author writes it: `looking_under` is `looking under`. */
export function actInWords(action: string): string {
  return action.replace(/_/g, ' ');
}
