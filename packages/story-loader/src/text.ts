/**
 * text.ts — Chord text-formatting mapping (grammar log 2026-07-10).
 *
 * Purpose: translate Chord's formatting constructs onto the platform's
 * newline conventions before registration/emission: `{br}` (hard line
 * break) becomes `\n`, which the engine prose pipeline lifts to a `tight`
 * block; paragraph breaks arrive from the compiler as `\n\n` and map to
 * paragraph blocks (engine `createBlocks` splitting policy).
 *
 * A phrase declared `verbatim` is the other case: its text is bound whole,
 * as one atom the whitespace authority leaves alone, and it carries the
 * platform class that tells a browser to keep its spaces (ADR-413 D4).
 *
 * Public interface: withLineBreaks(), verbatimText(), VERBATIM_CLASS.
 * Owner context: @sharpee/story-loader (loader-internal text policy).
 */
import type { Verbatim } from '@sharpee/if-domain';

/**
 * Replace the built-in `{br}` marker with a hard line break. Spaces around
 * the marker are absorbed — the break replaces the inter-word space the
 * prose join inserted between source lines.
 */
export function withLineBreaks(text: string): string {
  return text.replace(/ *\{br\} */g, '\n');
}

/**
 * The class every line of a `verbatim` phrase carries across the wire. The
 * platform stylesheet (`decorations.css`) gives it `white-space: pre-wrap`.
 *
 * The loader is its only writer. It is deliberately not a name in the
 * engine's bracket vocabulary, so no template can ask for it with
 * `[verbatim:…]` (David's ruling of 2026-12-16 on ADR-183's "no `[pre]`").
 */
export const VERBATIM_CLASS = 'sharpee-verbatim';

/**
 * The value bound to a `{verbatim:text}` template for a phrase declared
 * `verbatim`, in `define phrase` or in a phrasebook entry: the authored text
 * as one whitespace-exempt atom, marked with {@link VERBATIM_CLASS}. The
 * assembler splits it into one block per line and wraps each line's text in
 * the mark, so the spaces written before a line survive in a browser.
 *
 * This is the one place the mark is made. The `{verbatim:…}` atom of a
 * platform message template (a room description, a name) is bound to a plain
 * string and is never marked.
 *
 * @param text the phrase's text as the compiler kept it, line breaks and all
 * @returns the atom to bind as the template's `text` param
 */
export function verbatimText(text: string): Verbatim {
  return { kind: 'verbatim', text, decorations: [{ className: VERBATIM_CLASS, content: [] }] };
}
