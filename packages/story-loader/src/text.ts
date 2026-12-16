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
 * Prose the loader binds as a value (a `present` phrase's text) has its
 * brackets read here, with the story's registered names (ADR-414 D1). A
 * variant of a phrase a statement names is not bound as a value: it is a
 * template the language provider reads (`templateChoiceOf`, issue 943).
 *
 * Public interface: withLineBreaks(), verbatimText(), VERBATIM_CLASS,
 * storyBrackets(), proseVariant().
 * Owner context: @sharpee/story-loader (loader-internal text policy).
 */
import type { StoryIR } from '@sharpee/chord';
import { prosePhrase, type Phrase, type Verbatim } from '@sharpee/if-domain';
import type { BracketReadOptions, UnregisteredBracket } from '@sharpee/text-blocks';

/**
 * The bracket options the loader reads a story's bound prose with (ADR-414
 * D1, D4): the story's registered class names, and a warning in the log for
 * a bracket whose name is in neither list.
 *
 * A Chord story's list comes from its compiled form (its `define browser
 * classes` block), so the loader is the list's source and this is not a
 * second copy of it: the same list goes onto the story's config for the
 * engine. The compiler has already refused a bracket outside both lists, so
 * the warning is for compiled IR written by hand or by an older compiler.
 *
 * @param ir the compiled story
 * @returns the options for `proseVariant`
 */
export function storyBrackets(ir: StoryIR): BracketReadOptions {
  const storyId = ir.meta.fields.id ?? ir.meta.title;
  return {
    registered: new Set(ir.browserClasses ?? []),
    onUnregistered: (bracket: UnregisteredBracket): void => {
      // eslint-disable-next-line no-console
      console.warn(
        `[brackets] story '${storyId}': "${bracket.source}" is printed as typed, because "${bracket.name}" is neither a platform name nor one of the story's browser classes`,
      );
    },
  };
}

/**
 * The phrase for one piece of prose the loader binds as a value: a
 * `present` phrase's text, one variant at a time. `{br}` becomes a line
 * break and brackets are read; no other marker is, because nothing binds a
 * marker on that path.
 *
 * Not for a `verbatim` phrase's text, which is bound whole by `verbatimText`,
 * and not for a variant of a phrase a statement names, which is a template.
 *
 * @param text the variant's text as the compiler kept it
 * @param brackets the story's bracket options (`storyBrackets`)
 * @returns the phrase to bind; a plain `Literal` when the text has no bracket
 */
export function proseVariant(text: string, brackets: BracketReadOptions): Phrase {
  return prosePhrase(withLineBreaks(text), { brackets });
}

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
