/**
 * lens-words.ts — the examinable lens's words, declared once: each class's
 * title, a source's owner-and-kind words, and the soundness footer. The
 * console form (`examinable-report.ts`) and Chord Writer's Testing tab both
 * read them, so the CLI and the tab cannot drift (ADR-408 Consequences;
 * D-3(a) of the lens-findings-select-phrase plan: one vocabulary).
 *
 * Browser-safe: it imports types only, so the testing surface's bundle can
 * alias it from source, as it does `claim-report` (ADR-355). It must never
 * import `examinable-classify.ts` or anything else that reaches world-index,
 * `fs`, Node types or the DOM.
 *
 * Public interface: `EXAMINABLE_CLASS_TITLES`, `examinableClassTitle`,
 *   `LENS_SOURCE_KIND_WORDS`, `lensSourceWords`, `singularPluralFixWords`,
 *   `singularPluralFixLabel`, `LENS_SOUNDNESS_FOOTER`.
 * Owner context: @sharpee/branch-tester — the lenses (ADR-408 D3).
 */

import type { ExaminableKind, LensSource, LensSourceKind, SingularPluralSuggestion } from '@sharpee/ide-protocol';

/**
 * Each class's title, as an author reads it. `resolved-described` is the one
 * class that is not a finding; it is shown only when every row is asked for.
 */
export const EXAMINABLE_CLASS_TITLES: Readonly<Record<ExaminableKind, string>> = {
  'resolved-default': 'No text',
  'not-in-scope': 'Not answered',
  'singular-plural': 'Singular/plural',
  ambiguous: 'Ambiguous',
  unclassified: 'Unclassified',
  'resolved-described': 'Described',
};

/**
 * A class's title.
 *
 * @param kind the class id, as the lens document and the run events carry it
 * @returns its title; the id itself for a class this module does not know,
 *   so a newer producer's class is shown rather than dropped
 */
export function examinableClassTitle(kind: ExaminableKind | string): string {
  return (EXAMINABLE_CLASS_TITLES as Readonly<Record<string, string>>)[kind] ?? kind;
}

/** Each passage kind, as it follows its owner's name (`Scullery description`). */
export const LENS_SOURCE_KIND_WORDS: Readonly<Record<LensSourceKind, string>> = {
  description: 'description',
  'first-visit': 'first-visit text',
  state: 'state text',
};

/**
 * A source as an author names it: its owner, then its kind.
 *
 * @param source a lens source
 * @returns the owner's display name and the kind's words (`Scullery description`)
 */
export function lensSourceWords(source: LensSource): string {
  return `${source.ownerName} ${LENS_SOURCE_KIND_WORDS[source.kind]}`;
}

/**
 * A singular-plural finding's fix, as an author reads it (ADR-409 D5): what
 * the prose says, then what to write.
 *
 * @param phrase the prose's phrase, which nothing answered
 * @param suggestion what the lens read from the answering thing's declaration
 * @returns `the prose says "mice"; write \`singular of mice\`` or
 *   `the prose says "pricket"; add \`pricket\` to aka`
 */
export function singularPluralFixWords(phrase: string, suggestion: SingularPluralSuggestion): string {
  return `the prose says ${JSON.stringify(phrase)}; ${singularPluralFixAction(suggestion)}`;
}

/**
 * A singular-plural fix's label: the edit's own words, which the Testing
 * tab's card and the edit it applies both carry (ADR-409 D7.4).
 *
 * @param suggestion what the lens read from the answering thing's declaration
 * @returns `Write \`singular of mice\`` or `Add \`pricket\` to aka`
 */
export function singularPluralFixLabel(suggestion: SingularPluralSuggestion): string {
  const action = singularPluralFixAction(suggestion);
  return action.charAt(0).toUpperCase() + action.slice(1);
}

function singularPluralFixAction(suggestion: SingularPluralSuggestion): string {
  return suggestion.where === 'declaration' ? `write \`${suggestion.text}\`` : `add \`${suggestion.text}\` to aka`;
}

/** The soundness footer (ADR-322 D7): findings are real, absence is not proof. */
export const LENS_SOUNDNESS_FOOTER: readonly string[] = [
  'Each finding was really typed into your story, in the room as it is when a',
  'player first walks in. A clean list is not proof: rooms the check could not',
  'walk to, and text that only shows in other states, were not checked.',
];
