/**
 * message-overrides.ts: every message a story overrides, where it is written,
 * and whether it keeps the message's contract (ADR-422 D5, D11).
 *
 * The analyzer turns what is found here into its diagnostics, and `compile`
 * returns the same list, on a story that has errors too. So `sharpee
 * overrides`, `sharpee compose --json` and the compiler's own errors come from
 * one test.
 *
 * Public interface: MessageOverride, MessageOverrideText,
 * MessageOverrideProblem, MessageOverrideProblemCode, checkOverrides,
 * unknownMessageText, unusedLocaleText.
 * Owner context: @sharpee/chord (language frontend; browser-safe).
 */
import type { OverrideMessage, OverrideMessages, TextValue } from './ast.js';
import { nearest } from './edit-distance.js';
import { MESSAGE_OVERRIDE_ALIASES } from './message-alias-catalog.js';
import { checkMessageText, type MessageContractTables, type MessageTextProblemCode } from './message-contract.js';
import type { Span } from './span.js';

/** What is wrong with an override: with one of its texts, its name or its locale. */
export type MessageOverrideProblemCode = MessageTextProblemCode | 'unknown-message' | 'locale-unused';

/** One thing wrong with an override, and where. */
export interface MessageOverrideProblem {
  code: MessageOverrideProblemCode;
  /** An error breaks the contract; a warning does not. */
  severity: 'error' | 'warning';
  message: string;
  /** The marker at fault, or the text when no marker is, or the override. */
  span: Span;
  /** The variable the problem is about, when it is about one. */
  variable?: string;
  /** What could be written instead. */
  offer?: string;
}

/** One text of an override, and where it is written. */
export interface MessageOverrideText {
  text: string;
  span: Span;
}

/** One override, as the story writes it. */
export interface MessageOverride {
  /** The message's name, as written. */
  name: string;
  locale: string;
  /** Its own `override message` block, or a line of an `override messages` block. */
  written: 'block' | 'entry';
  strategy: string | null;
  verbatim: boolean;
  /** True when a `while` says when it applies. */
  conditional: boolean;
  texts: MessageOverrideText[];
  problems: MessageOverrideProblem[];
  /** The whole block, or the whole line. */
  span: Span;
}

/**
 * Why a name is refused, with the nearest name there is.
 *
 * @param name the name as written
 * @returns the error's text
 */
export function unknownMessageText(name: string): string {
  const near = nearest(name, [...MESSAGE_OVERRIDE_ALIASES]);
  return `\`${name}\` is not the name of a message a story can override${near ? ` — did you mean \`${near}\`?` : ''}.`;
}

/**
 * Why overrides for a locale do nothing.
 *
 * @param storyLocale the locale the story plays in
 * @param locale the locale the overrides are for
 * @returns the warning's text
 */
export function unusedLocaleText(storyLocale: string, locale: string): string {
  return `This story plays in \`${storyLocale}\`, so an override for \`${locale}\` is never used.`;
}

/**
 * Read one override declaration and test each of its texts.
 *
 * @param decl an `override message` or an `override messages` block
 * @param storyLocale the locale the story plays in
 * @param tables the contract to test against; the package's when left out
 * @returns the overrides in it, in the order written; one with no name is left
 *   out, because the parser has reported it
 */
export function checkOverrides(
  decl: OverrideMessage | OverrideMessages,
  storyLocale: string,
  tables?: MessageContractTables,
): MessageOverride[] {
  if (decl.kind === 'override-message') {
    const { alias: name, strategy, verbatim, span } = decl;
    if (!name) return [];
    return [{
      name, locale: storyLocale, written: 'block', strategy, verbatim, conditional: decl.condition !== null,
      texts: decl.variants.map(textOf), problems: problemsOf(name, decl.variants, verbatim, span, tables), span,
    }];
  }
  return decl.entries.filter((entry) => entry.key).map(({ key: name, value, span }): MessageOverride => {
    const problems = problemsOf(name, [value], false, span, tables);
    if (decl.locale !== storyLocale) {
      problems.unshift({ code: 'locale-unused', severity: 'warning', span, message: unusedLocaleText(storyLocale, decl.locale) });
    }
    return { name, locale: decl.locale, written: 'entry', strategy: null, verbatim: false, conditional: false, texts: [textOf(value)], problems, span };
  });
}

const textOf = ({ text, span }: TextValue): MessageOverrideText => ({ text, span });

/** What is wrong with an override's name and texts, each placed in the source. */
function problemsOf(name: string, texts: readonly TextValue[], verbatim: boolean, whole: Span, tables?: MessageContractTables): MessageOverrideProblem[] {
  if (!MESSAGE_OVERRIDE_ALIASES.has(name)) {
    return [{ code: 'unknown-message', severity: 'error', message: unknownMessageText(name), span: whole }];
  }
  return texts.flatMap((text) => checkMessageText(name, text.text, { verbatim, tables }).map(({ marker, ...problem }): MessageOverrideProblem => {
    let span = text.span;
    if (marker) {
      // The parser's markers carry the places in the source; the check's carry
      // places in the joined text. The nth writing of a marker is the same in both.
      const nth = text.text.slice(0, marker.start).split(marker.raw).length - 1;
      span = text.markers.filter((m) => `{${m.content}}` === marker.raw)[nth]?.span ?? text.span;
    }
    return { ...problem, span };
  }));
}
