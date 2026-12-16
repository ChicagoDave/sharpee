/**
 * Platform decoration vocabulary — the closed list of bracket names the
 * platform styles, each given the `sharpee-` prefix as a class. It is the
 * default list of ADR-414 D2: a story adds names of its own, and a bracket
 * whose name is in neither list is no decoration.
 *
 * Public interface: `PLATFORM_VOCABULARY` and `PLATFORM_VOCABULARY_NAMES`
 * (the list), `VOID_MACROS` (the names written with no words),
 * `LINE_START_NAMES` and `BLANK_LINE_NAMES` (the names a surface with no
 * stylesheet answers with a line break, ADR-414 D7).
 *
 * Owner context: `@sharpee/text-blocks` — the bracket reader.
 *
 * @see ADR-174 §Closed platform vocabulary
 * @see ADR-414 D2, D7, D8
 */

const VOCABULARY_NAMES = [
  // Switches — apply on/off, no parameter.
  'em',
  'strong',
  'u',
  'st',
  'code',
  'super',
  'sub',

  // IF-semantic — entity classifiers retained from ADR-091.
  'item',
  'npc',
  'room',
  'direction',
  'command',
  'quote',

  // Class vocabulary — color-* starter palette.
  'color-red',
  'color-blue',
  'color-green',
  'color-yellow',
  'color-magenta',
  'color-cyan',
  'color-white',
  'color-grey',
  'color-black',

  // Class vocabulary — bgcolor-* matching set.
  'bgcolor-red',
  'bgcolor-blue',
  'bgcolor-green',
  'bgcolor-yellow',
  'bgcolor-magenta',
  'bgcolor-cyan',
  'bgcolor-white',
  'bgcolor-grey',
  'bgcolor-black',

  // Class vocabulary — size-*.
  'size-small',
  'size-large',

  // Class vocabulary — font-*.
  'font-mono',

  // Layout macros (ADR-183). `br`/`p` are void (no content); `indent`/`center`
  // accept an optional `=value` (level / width %); `right` is plain. All
  // presentation lives in the platform stylesheet, author-overridable en masse.
  'br',
  'p',
  'indent',
  'center',
  'right',
] as const;

/**
 * Names that take **no content** — written `[br]` / `[p]` (no colon). The
 * parser treats a colon-less `[name]` as a void decoration iff `name` is
 * listed here; any other colon-less bracket stays literal (ADR-174 AC-11).
 *
 * @see ADR-183 §1 — Vocabulary, §2 — Syntax
 */
export const VOID_MACROS: ReadonlySet<string> = Object.freeze(
  new Set<string>(['br', 'p']),
);

/**
 * Names whose span starts a new line on a surface with no stylesheet: the
 * line break itself, and the three block layouts, which a browser draws
 * each on its own line (ADR-414 D7).
 */
export const LINE_START_NAMES: ReadonlySet<string> = Object.freeze(
  new Set<string>(['br', 'indent', 'center', 'right']),
);

/** Names whose span leaves a blank line on a surface with no stylesheet (ADR-414 D7). */
export const BLANK_LINE_NAMES: ReadonlySet<string> = Object.freeze(
  new Set<string>(['p']),
);

/**
 * Frozen set of every name the platform reserves under the `sharpee-`
 * namespace. Adding a new entry requires both updating this list and
 * shipping a corresponding `.sharpee-{name}` rule in the platform CSS.
 */
export const PLATFORM_VOCABULARY: ReadonlySet<string> = Object.freeze(
  new Set<string>(VOCABULARY_NAMES),
);

/**
 * Type-level export of every recognised name; useful for tests that
 * iterate the closed enumeration.
 */
export type PlatformVocabularyName = (typeof VOCABULARY_NAMES)[number];

export const PLATFORM_VOCABULARY_NAMES: ReadonlyArray<PlatformVocabularyName> =
  Object.freeze([...VOCABULARY_NAMES]);
