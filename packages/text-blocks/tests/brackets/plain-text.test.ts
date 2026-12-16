/**
 * Tests for `extractPlainText` — the one rule for prose read as plain text
 * (ADR-414 D7): what the command line, the banner, a transcript claim and a
 * test tree's claim all print for a styled run.
 */

import { describe, it, expect } from 'vitest';
import { extractPlainText } from '../../src/brackets/plain-text';
import { readBrackets } from '../../src/brackets/reader';
import { PLATFORM_VOCABULARY_NAMES } from '../../src/brackets/platform-vocabulary';

/** The plain text of prose written with brackets. */
const textOf = (prose: string, names: string[] = []): string =>
  extractPlainText(readBrackets(prose, { registered: new Set(names) }));

describe('extractPlainText', () => {
  it('reads a styled run as its words alone', () => {
    expect(textOf('You take [item:the sword], [em:carefully].')).toBe('You take the sword, carefully.');
  });

  it('reads nested runs, a value and a story\'s own class as their words', () => {
    expect(textOf('[strong:[em:OPEN]] [color-red:today], [gilt:GOLD LEAF]', ['gilt'])).toBe('OPEN today, GOLD LEAF');
  });

  it('reads a chosen run as its words', () => {
    expect(extractPlainText(['The window is ', { chosen: true, content: [{ className: 'sharpee-em', content: ['bright'] }] }, '.'])).toBe(
      'The window is bright.',
    );
  });

  it('[br] starts a new line', () => {
    expect(textOf('Signs made[br]and mended.')).toBe('Signs made\nand mended.');
  });

  it('[p] leaves a blank line', () => {
    expect(textOf('and mended.[p]No job too small.')).toBe('and mended.\n\nNo job too small.');
  });

  it('center, right and indent each sit on a line of their own, with or without a value', () => {
    expect(
      textOf('[center:THE SIGNWRITER][right:est. 1887][indent:Lettering][indent=2:Gilding][center=50:All work in oils]'),
    ).toBe('THE SIGNWRITER\nest. 1887\nLettering\nGilding\nAll work in oils');
  });

  it('text before and after a block layout is on its own line too', () => {
    expect(textOf('Above [center:the title] below')).toBe('Above\nthe title\nbelow');
  });

  it('drops the spaces beside a break', () => {
    expect(textOf('one [br] two')).toBe('one\ntwo');
    expect(textOf('one   [p]   two')).toBe('one\n\ntwo');
  });

  it('a break at the very start or the very end prints nothing', () => {
    expect(textOf('[br]one')).toBe('one');
    expect(textOf('one[br]')).toBe('one');
    expect(textOf('[center:alone]')).toBe('alone');
    expect(textOf('[p]')).toBe('');
  });

  it('breaks that meet give the larger one, not their sum', () => {
    expect(textOf('one[br][br]two')).toBe('one\ntwo');
    expect(textOf('one[br][p]two')).toBe('one\n\ntwo');
    expect(textOf('[center:one][p][center:two]')).toBe('one\n\ntwo');
  });

  it('a break inside a styled run still breaks', () => {
    expect(textOf('[strong:Hi[br]There]')).toBe('Hi\nThere');
  });

  it('reads an empty span the assembler wrote with an empty string in it', () => {
    expect(extractPlainText(['a', { className: 'sharpee-br', content: [''] }, 'b'])).toBe('a\nb');
  });

  it('a story\'s own class named like a layout is not a layout', () => {
    expect(extractPlainText(['a', { className: 'center', content: ['b'] }, 'c'])).toBe('abc');
  });

  it('every platform name but the five line-making ones reads as its words, with no break', () => {
    const lineMaking = new Set(['br', 'p', 'indent', 'center', 'right']);
    for (const name of PLATFORM_VOCABULARY_NAMES) {
      if (lineMaking.has(name)) continue;
      expect(textOf(`a [${name}:b] c`), name).toBe('a b c');
    }
  });

  it('gives the empty string for no content', () => {
    expect(extractPlainText([])).toBe('');
  });
});
