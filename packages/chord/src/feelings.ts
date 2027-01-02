/**
 * feelings.ts — how each feeling is written (ADR-423 change 31).
 *
 * Purpose: the one table of the forms a feeling takes: in a person's block and
 * a condition (`dislikes`, `is wary of`), in `make` (`dislike`, `wary of`), and
 * after `stop` (`disliking`, `being wary of`). The parser reads a feeling
 * with it, and the fix-its and error messages write one with it.
 *
 * Public interface: NEUTRAL, STRENGTH_WORDS, irStrength(), AttitudeWords, feelingOfVerb(),
 * ATTITUDES, feelingVerbs(), writtenFeeling(), writtenMake().
 * Owner context: @sharpee/chord (language frontend; browser-safe).
 *
 * Invariant: the feelings here are the character manifest's, and each has one
 * row (tests/adr-423-feelings.test.ts).
 */

/** No feeling at all. It is written like an attitude, and is not one of the feelings. */
export const NEUTRAL = 'neutral';

/** The strengths as an author writes them, weakest first; `strongly` is `very` before a verb. */
export const STRENGTH_WORDS: ReadonlySet<string> = new Set(['slightly', 'somewhat', 'very', 'strongly', 'extremely']);

/** A strength as the IR keeps it: `strongly` is `very` before a verb, and none written is absent. */
export function irStrength(written: string | null): { strength?: string } {
  return written === null ? {} : { strength: written === 'strongly' ? 'very' : written };
}

/** Where a feeling verb stands: after its person, after `make <person>`, or after `stop`. */
export type FeelingForm = 'says' | 'make' | 'stop';

/** The feelings that are verbs, each with its three forms. */
const VERBS: readonly Readonly<Record<FeelingForm, string>>[] = [
  { says: 'despises', make: 'despise', stop: 'despising' },
  { says: 'hates', make: 'hate', stop: 'hating' },
  { says: 'dislikes', make: 'dislike', stop: 'disliking' },
  { says: 'likes', make: 'like', stop: 'liking' },
  { says: 'trusts', make: 'trust', stop: 'trusting' },
];

/** One attitude: the feeling's word, and the two words it is written with. */
export interface AttitudeWords {
  readonly feeling: string;
  readonly words: readonly [string, string];
}

/** The feelings written with `is`, and neutral. */
export const ATTITUDES: readonly AttitudeWords[] = [
  { feeling: 'wary of', words: ['wary', 'of'] },
  { feeling: 'devoted to', words: ['devoted', 'to'] },
  { feeling: NEUTRAL, words: ['neutral', 'toward'] },
];

/**
 * The feeling a verb names in one form.
 * @param word the verb as written
 * @param form where it stands
 * @returns the feeling's word, or null when the verb names none
 */
export function feelingOfVerb(word: string, form: FeelingForm): string | null {
  return VERBS.find((verb) => verb[form] === word)?.says ?? null;
}

/**
 * Every feeling verb in one form, in the table's order.
 * @param form where the verb stands
 * @returns the verbs
 */
export function feelingVerbs(form: FeelingForm): string[] {
  return VERBS.map((verb) => verb[form]);
}

/** A feeling in one form, without its target: `dislikes`, `wary of`, `neutral toward`. */
function inForm(feeling: string, form: FeelingForm): string {
  const attitude = ATTITUDES.find((one) => one.feeling === feeling);
  return attitude ? attitude.words.join(' ') : VERBS.find((verb) => verb.says === feeling)?.[form] ?? feeling;
}

/**
 * A feeling as a block or a condition writes it: `dislikes the rower`, `is wary of Hale`.
 * @param feeling the feeling's word, or `neutral`
 * @param target the target as written
 */
export function writtenFeeling(feeling: string, target: string): string {
  const isAttitude = ATTITUDES.some((one) => one.feeling === feeling);
  return `${isAttitude ? 'is ' : ''}${inForm(feeling, 'says')} ${target}`;
}

/**
 * A feeling as `make` writes it: `make Bram trust Tansy`.
 * @param person who feels it, as written
 * @param feeling the feeling's word, or `neutral`
 * @param target the target as written
 */
export function writtenMake(person: string, feeling: string, target: string): string {
  return `make ${person} ${inForm(feeling, 'make')} ${target}`;
}
