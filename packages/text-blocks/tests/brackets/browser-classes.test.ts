/**
 * Tests for `checkBrowserClassNames` — the rules a story's own list of class
 * names must keep (ADR-414 D3, D4, D5). The Chord compiler and the engine
 * both use this one check, so these cases are the rules for both.
 */

import { describe, it, expect } from 'vitest';
import { checkBrowserClassNames } from '../../src/brackets/browser-classes';
import { PLATFORM_VOCABULARY_NAMES } from '../../src/brackets/platform-vocabulary';

describe('checkBrowserClassNames', () => {
  it('accepts lowercase letters, digits and hyphens starting with a letter', () => {
    expect(checkBrowserClassNames(['gilt', 'chalk-hand', 'note-2', 'a'])).toEqual([]);
  });

  it('accepts an empty list', () => {
    expect(checkBrowserClassNames([])).toEqual([]);
  });

  it.each([['ChalkHand'], ['chalk_hand'], ['2note'], ['-gilt'], ['chalk hand'], [''], ['gilt!']])(
    'refuses a name with the wrong spelling: %j',
    (name) => {
      expect(checkBrowserClassNames(['gilt', name])).toEqual([{ name, index: 1, rule: 'spelling' }]);
    },
  );

  it('refuses a name beginning sharpee-, which belongs to the platform', () => {
    expect(checkBrowserClassNames(['sharpee-color-orange', 'sharpee-verbatim'])).toEqual([
      { name: 'sharpee-color-orange', index: 0, rule: 'prefix' },
      { name: 'sharpee-verbatim', index: 1, rule: 'prefix' },
    ]);
  });

  it('refuses every platform name', () => {
    const problems = checkBrowserClassNames(PLATFORM_VOCABULARY_NAMES);
    expect(problems.map((problem) => problem.rule)).toEqual(PLATFORM_VOCABULARY_NAMES.map(() => 'platform'));
    expect(problems.map((problem) => problem.name)).toEqual([...PLATFORM_VOCABULARY_NAMES]);
  });

  it('refuses a name listed twice, naming the place of the first', () => {
    expect(checkBrowserClassNames(['gilt', 'chalk-hand', 'gilt'])).toEqual([
      { name: 'gilt', index: 2, rule: 'repeat', firstIndex: 0 },
    ]);
  });

  it('reports every bad name in list order, one problem each', () => {
    expect(checkBrowserClassNames(['Gilt', 'em', 'ok', 'sharpee-x', 'ok'])).toEqual([
      { name: 'Gilt', index: 0, rule: 'spelling' },
      { name: 'em', index: 1, rule: 'platform' },
      { name: 'sharpee-x', index: 3, rule: 'prefix' },
      { name: 'ok', index: 4, rule: 'repeat', firstIndex: 2 },
    ]);
  });
});
