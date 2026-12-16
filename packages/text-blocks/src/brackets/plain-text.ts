/**
 * Prose read as plain text — what a surface with no stylesheet prints for a
 * run of text content (ADR-414 D7).
 *
 * Purpose: the one rule every text surface shares. The command line, the
 * banner's title and description, a transcript's claim and a test tree's
 * claim all read prose through `extractPlainText`, so they cannot disagree
 * about what a styled run says.
 *
 * Public interface: `extractPlainText`.
 *
 * Owner context: `@sharpee/text-blocks`, beside the list of names the rule
 * is keyed on.
 *
 * The rule:
 *  - `[br]`, and a `center`, `right` or `indent` span, each start a new line
 *    (a span's own words sit on a line of their own);
 *  - `[p]` leaves a blank line;
 *  - spaces beside a break are dropped, as a browser drops them;
 *  - every other class, and a chosen run, reads as its words.
 * A break at the very start or the very end of the content prints nothing:
 * there is no line to break from, or none to break to.
 */

import { PLATFORM_CLASS_PREFIX } from './browser-classes.js';
import { BLANK_LINE_NAMES, LINE_START_NAMES } from './platform-vocabulary.js';
import type { TextContent } from '../types.js';

/** The text built so far, and the line breaks owed before the next word. */
interface TextState {
  out: string;
  pending: number;
}

/** How many line breaks a class asks for around its span: 0, 1 or 2. */
function breaksFor(className: string): number {
  if (!className.startsWith(PLATFORM_CLASS_PREFIX)) return 0;
  const name = className.slice(PLATFORM_CLASS_PREFIX.length);
  if (BLANK_LINE_NAMES.has(name)) return 2;
  if (LINE_START_NAMES.has(name)) return 1;
  return 0;
}

function append(text: string, state: TextState): void {
  if (state.pending === 0) {
    state.out += text;
    return;
  }
  const words = text.replace(/^ +/, '');
  // Spaces alone beside a break are dropped, and the break stays owed.
  if (words === '') return;
  if (state.out !== '') {
    state.out = state.out.replace(/ +$/, '') + '\n'.repeat(state.pending);
  }
  state.pending = 0;
  state.out += words;
}

function walk(content: ReadonlyArray<TextContent>, state: TextState): void {
  for (const node of content) {
    if (typeof node === 'string') {
      append(node, state);
      continue;
    }
    const breaks = 'className' in node ? breaksFor(node.className) : 0;
    state.pending = Math.max(state.pending, breaks);
    walk(node.content, state);
    state.pending = Math.max(state.pending, breaks);
  }
}

/**
 * Read text content as the plain text a surface with no stylesheet prints.
 *
 * @example
 * extractPlainText(['You take ', { className: 'sharpee-item', content: ['the sword'] }, '.']);
 * // "You take the sword."
 * extractPlainText(['Signs made', { className: 'sharpee-br', content: [] }, 'and mended.']);
 * // "Signs made\nand mended."
 *
 * @param content the content of a block, a prose entry or a decoration
 * @returns its words, with a line break where the rule above puts one
 */
export function extractPlainText(content: ReadonlyArray<TextContent>): string {
  const state: TextState = { out: '', pending: 0 };
  walk(content, state);
  return state.out;
}
