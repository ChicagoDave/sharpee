/**
 * The bracket reader — prose holding `[name:words]` brackets becomes a
 * `TextContent[]` tree of plain strings and decorations.
 *
 * Purpose: the one reader of bracket decorations (ADR-414 D8). The engine's
 * inline path, the phrase template parser, every place prose is bound as a
 * value and the Chord compiler all call it, so none can disagree about what
 * a bracket is.
 *
 * Public interface: `readBrackets(text, options?)`, `BracketReadOptions`,
 * `UnregisteredBracket`. Pure: the same text and options give the same tree.
 *
 * Owner context: `@sharpee/text-blocks`. It depends on nothing, so a
 * browser bundle and the Chord compiler can both import it.
 *
 * INVARIANT: every decoration this reader returns carries either
 * `sharpee-<a platform name>` or a name in `options.registered`. A bracket
 * with any other name is returned as the text it was written as (ADR-414
 * D2, D4), so no unregistered name ever reaches the page as a class.
 *
 * @see ADR-174 — one decoration mechanism, a span with one class
 * @see ADR-183 — a value (`[center=50:…]`) and the two voids (`[br]`, `[p]`)
 * @see ADR-414 — registered names; the reader's home
 */

import { resolveClassName } from './resolver.js';
import { VOID_MACROS } from './platform-vocabulary.js';
import type { IDecoration, TextContent } from '../types.js';

/**
 * A bracket whose name is in neither the platform's list nor the story's.
 */
export interface UnregisteredBracket {
  /** The name as written between `[` and `:` (before any `=value`). */
  readonly name: string;
  /** The whole bracket as written, from `[` to its `]`. */
  readonly source: string;
  /** Where the bracket's `[` sits in the text handed to `readBrackets`. */
  readonly index: number;
}

/**
 * What a caller tells the reader about the story it is reading for.
 */
export interface BracketReadOptions {
  /**
   * The story's own registered class names (ADR-414 D3, D4). The platform's
   * default list is always in force and is not repeated here. Absent means
   * the story registered none.
   */
  readonly registered?: ReadonlySet<string>;
  /**
   * Called once for each bracket whose name is in neither list. The reader
   * keeps such a bracket as typed whether or not this is given; a running
   * game logs a warning here, and the Chord compiler reports an error.
   */
  readonly onUnregistered?: (bracket: UnregisteredBracket) => void;
}

/**
 * Read the brackets in a piece of prose.
 *
 * `[name:words]` becomes a decoration when `name` is a platform name (class
 * `sharpee-<name>`) or a registered one (class `name`); its words are read
 * in turn, so brackets nest. `[name=value:words]` carries `value` beside the
 * class. `[br]` and `[p]` are decorations with no words. `\[`, `\]` and `\\`
 * give the character.
 *
 * Left as typed:
 *  - a bracket whose name is in neither list, which is also reported through
 *    `options.onUnregistered`. Nothing inside it is read;
 *  - a `[` with no matching `]`;
 *  - a bracket with no colon that is not `[br]` or `[p]`.
 *
 * A bracket with an empty name (`[:words]`) gives its words with no
 * decoration around them.
 *
 * @param text the prose as the author wrote it
 * @param options the story's registered names and what to do about a
 *   bracket outside them
 * @returns plain strings and decorations, in reading order
 */
export function readBrackets(text: string, options: BracketReadOptions = {}): TextContent[] {
  return readFrom(text, options, 0);
}

/**
 * The reader's body. `base` is where `text` starts in the text the caller
 * handed to `readBrackets`, so a bracket found inside another is reported
 * at its true place.
 */
function readFrom(text: string, options: BracketReadOptions, base: number): TextContent[] {
  if (!text) return [];

  const result: TextContent[] = [];
  let current = '';
  let i = 0;

  const flush = (): void => {
    if (current.length > 0) {
      result.push(current);
      current = '';
    }
  };

  while (i < text.length) {
    const char = text[i];

    const escapeChar = consumeEscape(text, i);
    if (escapeChar !== null) {
      current += escapeChar;
      i += 2;
      continue;
    }

    if (char === '[') {
      const bracket = readBracketAt(text, i, options, base);
      if (bracket.kind === 'literal') {
        current += bracket.text;
        i = bracket.nextIndex;
        continue;
      }
      flush();
      if (bracket.kind === 'children') {
        result.push(...bracket.children);
      } else {
        result.push(bracket.decoration);
      }
      i = bracket.nextIndex;
      continue;
    }

    current += char;
    i++;
  }

  flush();

  return result;
}

/**
 * Inspect `text[i..i+1]` for an escape sequence (`\[`, `\]`, `\\`). Returns
 * the literal character to emit, or null if no escape applies.
 */
function consumeEscape(text: string, i: number): string | null {
  if (text[i] !== '\\' || i + 1 >= text.length) return null;
  const next = text[i + 1];
  if (next !== '[' && next !== ']' && next !== '\\') return null;
  return next;
}

type BracketResult =
  | { kind: 'literal'; text: string; nextIndex: number }
  | { kind: 'children'; children: TextContent[]; nextIndex: number }
  | { kind: 'decoration'; decoration: IDecoration; nextIndex: number };

/**
 * Read the `[...]` segment starting at `openIndex`. The caller has already
 * checked that `text[openIndex] === '['`.
 *
 * Outcomes:
 *  - `literal` — an unclosed bracket (the `[` alone), a bracket without `:`
 *    that is not a void, or a bracket whose name is unregistered (the whole
 *    segment, as typed).
 *  - `children` — an empty name (`[:words]`); the words are read and given
 *    with no decoration around them.
 *  - `decoration` — a well-formed bracket with a platform or registered name.
 */
function readBracketAt(
  text: string,
  openIndex: number,
  options: BracketReadOptions,
  base: number,
): BracketResult {
  const closeIndex = findMatchingBracket(text, openIndex);
  if (closeIndex === -1) {
    // ADR-174 AC-10: unclosed bracket → emit the `[` literal, advance one char.
    return { kind: 'literal', text: text[openIndex], nextIndex: openIndex + 1 };
  }

  const inner = text.slice(openIndex + 1, closeIndex);
  const colonIndex = indexOfUnescapedColon(inner);
  const nextIndex = closeIndex + 1;
  const asTyped = (): BracketResult => ({ kind: 'literal', text: text.slice(openIndex, nextIndex), nextIndex });

  if (colonIndex === -1) {
    // ADR-183: a colon-less `[name]` is a void (`[br]`, `[p]`) iff the name is
    // one; otherwise ADR-174 AC-11 applies and the whole segment is literal.
    if (VOID_MACROS.has(inner)) {
      return {
        kind: 'decoration',
        decoration: { className: `sharpee-${inner}`, content: [] },
        nextIndex,
      };
    }
    return asTyped();
  }

  const namePart = inner.slice(0, colonIndex);
  const innerContent = inner.slice(colonIndex + 1);
  // Where the words start in the caller's text: past `[`, the name and `:`.
  const innerBase = base + openIndex + 1 + colonIndex + 1;

  // ADR-183: an optional `=value` in the name segment carries a parameter
  // (e.g. `[center=50:…]`). Split on the first `=`; the value may itself
  // contain `=`. The words (after the colon) are unaffected.
  let rawName = namePart;
  let value: string | undefined;
  const eqIndex = namePart.indexOf('=');
  if (eqIndex !== -1) {
    rawName = namePart.slice(0, eqIndex);
    value = namePart.slice(eqIndex + 1);
  }

  if (rawName === '') {
    // ADR-174 AC-12: empty name → the words as plain entries (value ignored).
    return { kind: 'children', children: readFrom(innerContent, options, innerBase), nextIndex };
  }

  const className = resolveClassName(rawName, options.registered);
  if (className === null) {
    // ADR-414 D2, D4: a name in neither list is no class. The bracket stays
    // as typed and the caller is told once; nothing inside it is read.
    options.onUnregistered?.({
      name: rawName,
      source: text.slice(openIndex, nextIndex),
      index: base + openIndex,
    });
    return asTyped();
  }

  const content = readFrom(innerContent, options, innerBase);
  const decoration: IDecoration = value !== undefined ? { className, content, value } : { className, content };

  return { kind: 'decoration', decoration, nextIndex };
}

/**
 * Find the matching `]` for the `[` at `openIndex`, respecting nested
 * brackets and `\[` / `\]` escapes. Returns -1 if no match exists (the
 * string ends mid-bracket).
 */
function findMatchingBracket(text: string, openIndex: number): number {
  let depth = 1;
  let i = openIndex + 1;

  while (i < text.length) {
    const char = text[i];

    if (char === '\\' && i + 1 < text.length) {
      i += 2;
      continue;
    }

    if (char === '[') {
      depth++;
    } else if (char === ']') {
      depth--;
      if (depth === 0) return i;
    }

    i++;
  }

  return -1;
}

/**
 * Find the first unescaped `:` in `inner`. Returns -1 if none.
 *
 * A backslash is a one-character escape everywhere in a bracket, so `\:`
 * is a literal colon in a name.
 */
function indexOfUnescapedColon(inner: string): number {
  let i = 0;
  while (i < inner.length) {
    const char = inner[i];
    if (char === '\\' && i + 1 < inner.length) {
      i += 2;
      continue;
    }
    if (char === ':') return i;
    i++;
  }
  return -1;
}
