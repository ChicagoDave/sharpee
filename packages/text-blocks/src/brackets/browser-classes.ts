/**
 * The rules a story's own list of class names must keep (ADR-414 D3, D4, D5).
 *
 * Purpose: one check for a story's registered names, used by the Chord
 * compiler on a `define browser classes` block and by the engine on a
 * story's config, so a Chord story and a TypeScript story are held to the
 * same rules.
 *
 * Public interface: `checkBrowserClassNames`, `BrowserClassProblem`,
 * `BrowserClassRule`, `PLATFORM_CLASS_PREFIX`.
 *
 * Owner context: `@sharpee/text-blocks` — the bracket reader's registry.
 */

import { PLATFORM_VOCABULARY } from './platform-vocabulary.js';

/** The prefix every platform class carries. No story name may begin with it (ADR-414 D5). */
export const PLATFORM_CLASS_PREFIX = 'sharpee-';

/**
 * Which rule a name broke:
 *  - `spelling` — not lowercase letters, digits and hyphens, starting with a letter;
 *  - `prefix` — begins `sharpee-`, which belongs to the platform;
 *  - `platform` — already a platform name (a story restyles one in its
 *    stylesheet, with no listing);
 *  - `repeat` — listed earlier in the same list.
 */
export type BrowserClassRule = 'spelling' | 'prefix' | 'platform' | 'repeat';

/** One name in a story's list that breaks a rule. */
export interface BrowserClassProblem {
  /** The name as listed. */
  readonly name: string;
  /** Its place in the list handed to `checkBrowserClassNames`. */
  readonly index: number;
  /** The first rule it broke, in the order `BrowserClassRule` gives them. */
  readonly rule: BrowserClassRule;
  /** For `repeat`: the place of the earlier listing. */
  readonly firstIndex?: number;
}

/** The shape every platform name has, and every registered name must have. */
const NAME_SHAPE = /^[a-z][a-z0-9-]*$/;

/**
 * Check a story's own list of class names.
 *
 * @param names the list, in the order the story gave it
 * @returns one problem for each name that breaks a rule, in list order;
 *   empty when the list may be registered as it stands
 */
export function checkBrowserClassNames(names: ReadonlyArray<string>): BrowserClassProblem[] {
  const problems: BrowserClassProblem[] = [];
  const firstSeen = new Map<string, number>();
  names.forEach((name, index) => {
    if (!NAME_SHAPE.test(name)) {
      problems.push({ name, index, rule: 'spelling' });
    } else if (name.startsWith(PLATFORM_CLASS_PREFIX)) {
      problems.push({ name, index, rule: 'prefix' });
    } else if (PLATFORM_VOCABULARY.has(name)) {
      problems.push({ name, index, rule: 'platform' });
    } else if (firstSeen.has(name)) {
      problems.push({ name, index, rule: 'repeat', firstIndex: firstSeen.get(name) });
    }
    if (!firstSeen.has(name)) firstSeen.set(name, index);
  });
  return problems;
}
