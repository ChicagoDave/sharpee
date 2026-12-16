/**
 * @file Prose with brackets → a phrase (ADR-414 D1).
 *
 * Purpose: the one mapping from read bracket decorations to the phrase
 * model. A decorated span becomes a `Sequence` carrying `decorations`; a
 * void (`[br]`, `[p]`) becomes an empty `Verbatim` atom carrying its class,
 * which the whitespace authority leaves in place. The template parser uses
 * the mapping with its marker parser as the leaf; every place prose is bound
 * as a value uses `prosePhrase`, whose leaf is the text itself.
 *
 * Public interface: `bracketsToPhrase`, `prosePhrase`, `ProseOptions`.
 *
 * Owner context: `@sharpee/if-domain`, beside the phrase contract. INVARIANT:
 * no locale logic and no runtime types. Brackets are read by the one reader
 * in `@sharpee/text-blocks`; this file never looks for a bracket itself, and
 * it reads no `{…}` marker.
 *
 * @see ADR-192 — `PhraseBase.decorations` survive composition
 * @see ADR-202 — structure is carried, never recovered from realized text
 * @see ADR-414 D1, D8
 */

import { readBrackets, type BracketReadOptions, type IDecoration, type TextContent } from '@sharpee/text-blocks';
import type { Literal, Phrase, Verbatim } from './phrase.js';

/** How `prosePhrase` reads a piece of prose. */
export interface ProseOptions {
  /** The story's registered names and what to do about a bracket outside them. */
  readonly brackets?: BracketReadOptions;
  /**
   * `verbatim` binds each run of text as a `Verbatim` atom, exempt from
   * whitespace collapse — how a description has always been bound. Default
   * `normal`: a `Literal`.
   */
  readonly whitespace?: 'normal' | 'verbatim';
}

/** The decoration a phrase carries for a read bracket: its class and value, no content. */
function carried(node: IDecoration): IDecoration {
  return node.value !== undefined
    ? { className: node.className, content: [], value: node.value }
    : { className: node.className, content: [] };
}

function nodePhrase(node: TextContent, leaf: (text: string) => Phrase): Phrase {
  if (typeof node === 'string') return leaf(node);
  if (!('className' in node)) {
    // A chosen run is never read out of prose; pass its content through.
    return { kind: 'seq', parts: node.content.map((child) => nodePhrase(child, leaf)) };
  }
  if (node.content.length === 0) {
    // A void: no words, but a place in the text. An empty `Literal` would be
    // dropped by whitespace collapse, so it is an empty `Verbatim` atom.
    return { kind: 'verbatim', text: '', decorations: [carried(node)] };
  }
  return {
    kind: 'seq',
    parts: node.content.map((child) => nodePhrase(child, leaf)),
    decorations: [carried(node)],
  };
}

/**
 * Turn read brackets into a phrase.
 *
 * `leaf` is called once for each run of plain text, in reading order, so a
 * leaf that keeps state across the text (the description splitter's join
 * sites) sees the text in the order the author wrote it.
 *
 * @param content what `readBrackets` returned for a piece of prose
 * @param leaf builds the phrase for one run of plain text
 * @returns the phrase: `leaf('')` for empty content, the one node's phrase
 *   when there is one, otherwise a `Sequence` of them
 */
export function bracketsToPhrase(content: ReadonlyArray<TextContent>, leaf: (text: string) => Phrase): Phrase {
  if (content.length === 0) return leaf('');
  if (content.length === 1) return nodePhrase(content[0], leaf);
  return { kind: 'seq', parts: content.map((node) => nodePhrase(node, leaf)) };
}

/**
 * Turn a piece of author prose into a phrase with its brackets read and no
 * marker read. Prose with no bracket gives the one atom it always gave.
 *
 * Call this where prose is bound as a value (a description, a `present` or
 * `detail` phrase). It is not for a name, for a `verbatim` phrase's text, or
 * for any other bound value: those stay opaque (ADR-200, ADR-414 D1). Nor is
 * it for a variant of a phrase a statement names, which is a template
 * (`TemplateChoice`).
 *
 * @param text the prose as the author wrote it
 * @param options the bracket reader's options, and how whitespace is kept
 * @returns the phrase to bind
 */
export function prosePhrase(text: string, options: ProseOptions = {}): Phrase {
  const leaf =
    options.whitespace === 'verbatim'
      ? (run: string): Verbatim => ({ kind: 'verbatim', text: run })
      : (run: string): Literal => ({ kind: 'literal', text: run });
  return bracketsToPhrase(readBrackets(text, options.brackets), leaf);
}
