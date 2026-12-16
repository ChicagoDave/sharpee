/**
 * Tests for `resolveClassName` — the name in a bracket → the class a page is
 * given, or nothing.
 *
 * Moved here with the resolver from the engine's prose pipeline (ADR-414
 * D8). R2 used to pin that any name outside the platform's list passed
 * through as an author class; under ADR-414 D2 such a name is a class only
 * when the story registered it.
 *
 * @see ADR-174 §Platform vs author classes
 * @see ADR-414 D2, D5
 */

import { describe, it, expect } from 'vitest';
import { readBrackets } from '../../src/brackets/reader';
import { resolveClassName } from '../../src/brackets/resolver';
import { PLATFORM_VOCABULARY_NAMES } from '../../src/brackets/platform-vocabulary';

describe('resolveClassName', () => {
  it.each([
    ['em', 'sharpee-em'],
    ['strong', 'sharpee-strong'],
    ['u', 'sharpee-u'],
    ['st', 'sharpee-st'],
    ['code', 'sharpee-code'],
    ['super', 'sharpee-super'],
    ['sub', 'sharpee-sub'],
  ])('R1 (platform Switch): %s → %s', (input, expected) => {
    expect(resolveClassName(input)).toBe(expected);
  });

  it.each([['thief-taunt'], ['blink'], ['story-glow'], ['color-stripey']])(
    'R2 (a registered name is its own class): %s',
    (name) => {
      expect(resolveClassName(name, new Set([name]))).toBe(name);
    },
  );

  it.each([['thief-taunt'], ['blink'], ['color-stripey'], ['Aside'], ['sharpee-em'], ['sharpee-verbatim']])(
    'R2b (a name in neither list is no class): %s → null',
    (name) => {
      expect(resolveClassName(name)).toBeNull();
      expect(resolveClassName(name, new Set(['gilt']))).toBeNull();
    },
  );

  it.each([
    ['item', 'sharpee-item'],
    ['npc', 'sharpee-npc'],
    ['room', 'sharpee-room'],
    ['direction', 'sharpee-direction'],
    ['command', 'sharpee-command'],
    ['quote', 'sharpee-quote'],
  ])('R3 (IF-semantic): %s → %s', (input, expected) => {
    expect(resolveClassName(input)).toBe(expected);
  });

  it.each([
    ['color-red', 'sharpee-color-red'],
    ['bgcolor-cyan', 'sharpee-bgcolor-cyan'],
    ['size-small', 'sharpee-size-small'],
    ['font-mono', 'sharpee-font-mono'],
  ])('R4 (class-vocabulary color/bgcolor/size/font): %s → %s', (input, expected) => {
    expect(resolveClassName(input)).toBe(expected);
  });

  it('every entry in PLATFORM_VOCABULARY_NAMES resolves to its prefixed form', () => {
    for (const name of PLATFORM_VOCABULARY_NAMES) {
      expect(resolveClassName(name)).toBe(`sharpee-${name}`);
    }
  });

  it('a platform name keeps its prefix even if a story also lists it', () => {
    expect(resolveClassName('em', new Set(['em']))).toBe('sharpee-em');
  });

  it('returns empty string for empty input', () => {
    expect(resolveClassName('')).toBe('');
  });

  // David's ruling of 2026-12-16 on ADR-183's "no `[pre]`" (issue 935): the
  // class a Chord `verbatim` phrase carries (`sharpee-verbatim`, ADR-413 D4)
  // is put on by the story loader and is not a bracket name, so the platform
  // offers no bracket that keeps whitespace. Under ADR-414 D2 `verbatim` is
  // not even an author class unless a story registers that bare name, and
  // then it is the story's own class, never the platform's.
  it('`verbatim` is not a platform name: [verbatim:…] never gives sharpee-verbatim', () => {
    expect(PLATFORM_VOCABULARY_NAMES).not.toContain('verbatim');
    expect(resolveClassName('verbatim')).toBeNull();
    expect(readBrackets('[verbatim:  kept  ]')).toEqual(['[verbatim:  kept  ]']);
    expect(readBrackets('[verbatim:  kept  ]', { registered: new Set(['verbatim']) })).toEqual([
      { className: 'verbatim', content: ['  kept  '] },
    ]);
  });
});
