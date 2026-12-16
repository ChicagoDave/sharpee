/**
 * A story's registered bracket names, at install (ADR-414 D4, D5).
 *
 * Purpose: take the list a story's config carries, refuse a list that breaks
 * a rule, and make the one set of options every bracket read in this engine
 * is given. The Chord compiler holds a `define browser classes` block to the
 * same rules through the same check, so a TypeScript story cannot register
 * what a Chord story could not.
 *
 * Second in the list on purpose, straight after the config is known to be
 * whole: a bad list refuses the story before any of it is installed.
 *
 * Public interface: `browserClassesStep`, `registerBrowserClasses`.
 *
 * Owner context: `@sharpee/engine` — story installation.
 */

import {
  checkBrowserClassNames,
  type BracketReadOptions,
  type BrowserClassProblem,
  type UnregisteredBracket,
} from '@sharpee/text-blocks';
import type { InstallStep } from './context.js';

/** What is wrong with one listed name, in words an author can act on. */
function describeProblem(problem: BrowserClassProblem): string {
  switch (problem.rule) {
    case 'spelling':
      return `"${problem.name}" is not a class name: use lowercase letters, digits and hyphens, starting with a letter`;
    case 'prefix':
      return `"${problem.name}" begins "sharpee-", which belongs to the platform`;
    case 'platform':
      return `"${problem.name}" is already a platform name: style it in the story's stylesheet without listing it`;
    case 'repeat':
      return `"${problem.name}" is listed twice`;
  }
}

/**
 * Register a story's own bracket names.
 *
 * @param storyId the story's id, for the error and the warning
 * @param names the story's `browserClasses`, or undefined when it lists none
 * @returns the options every bracket read for this story is given: the
 *   registered names, and a warning in the log for a bracket whose name is
 *   in neither list (the bracket itself is printed as typed)
 * @throws Error naming each name that breaks a rule; the story is not installed
 */
export function registerBrowserClasses(storyId: string, names: readonly string[] | undefined): BracketReadOptions {
  const listed = names ?? [];
  const problems = checkBrowserClassNames(listed);
  if (problems.length > 0) {
    throw new Error(
      `Story '${storyId}' cannot be installed: its browser classes break the rules for a registered class name. ` +
        problems.map(describeProblem).join('; ') +
        '.',
    );
  }
  return {
    registered: new Set(listed),
    onUnregistered: (bracket: UnregisteredBracket): void => {
      // A turn in play cannot be failed the way a compile can (ADR-414 D4):
      // the bracket prints as typed and the log says why.
      // eslint-disable-next-line no-console
      console.warn(
        `[brackets] story '${storyId}': "${bracket.source}" is printed as typed, because "${bracket.name}" is neither a platform name nor one of the story's browser classes`,
      );
    },
  };
}

/**
 * The step: register the story's own bracket names, or refuse the story.
 * The options it makes travel in the draft for the engine to adopt.
 */
export const browserClassesStep: InstallStep = {
  name: 'browser-classes',
  requires: ['validate-config'],
  run(context) {
    context.draft.brackets = registerBrowserClasses(context.story.config.id, context.story.config.browserClasses);
  },
};
