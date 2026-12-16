/**
 * Tests for `readBrackets` — prose with brackets → TextContent[] tree.
 *
 * Moved here with the reader from the engine's prose pipeline (ADR-414 D8).
 * The cases that used a name outside the platform's list as an "author
 * class" now register it first: a name is a class only if it is registered
 * (ADR-414 D2, D4), and the last block pins what happens when it is not.
 *
 * @see ADR-174 §Markup syntax
 * @see ADR-174 acceptance criteria AC-1..AC-5, AC-10..AC-12
 * @see ADR-414 D2, D4, D5, D8
 */

import { describe, it, expect } from 'vitest';
import { readBrackets, type UnregisteredBracket } from '../../src/brackets/reader';
import type { IDecoration, TextContent } from '../../src/types';

/** A story's registered names, as the engine hands them to the reader. */
const registered = (...names: string[]): { registered: ReadonlySet<string> } => ({ registered: new Set(names) });

function isDecoration(item: TextContent): item is IDecoration {
  return typeof item === 'object' && item !== null && 'className' in item;
}

/**
 * Assert `item` is a decoration with the given `className` and (when
 * provided) the given flat `content`. Centralizes the
 * `if (!isDecoration(...)) return;` narrowing dance and the two
 * follow-up assertions; without it every parser test repeats five
 * lines of boilerplate.
 */
function expectDecoration(
  item: TextContent,
  className: string,
  content?: TextContent[],
): asserts item is IDecoration {
  expect(isDecoration(item)).toBe(true);
  if (!isDecoration(item)) throw new Error('unreachable: assertion above failed');
  expect(item.className).toBe(className);
  if (content !== undefined) {
    expect(item.content).toEqual(content);
  }
}

describe('readBrackets', () => {
  describe('platform-vocabulary brackets (AC-1)', () => {
    it('P1: [em:Zork] → one IDecoration { className: sharpee-em, content: [Zork] }', () => {
      const result = readBrackets('[em:Zork]');
      expect(result).toHaveLength(1);
      expectDecoration(result[0], 'sharpee-em', ['Zork']);
    });

    it('preserves surrounding text alongside platform brackets', () => {
      const result = readBrackets('This is [em:Zork] center.');
      expect(result).toHaveLength(3);
      expect(result[0]).toBe('This is ');
      expectDecoration(result[1], 'sharpee-em', ['Zork']);
      expect(result[2]).toBe(' center.');
    });
  });

  describe('a story\'s registered names (ADR-174 AC-2, ADR-414 D2)', () => {
    it('P2: [thief-taunt:hi], registered → IDecoration with the bare name as its class', () => {
      const result = readBrackets('[thief-taunt:hi]', registered('thief-taunt'));
      expect(result).toHaveLength(1);
      expectDecoration(result[0], 'thief-taunt', ['hi']);
    });

    it('a registered name nests with a platform name', () => {
      const result = readBrackets('[gilt:GOLD [em:LEAF]]', registered('gilt'));
      expectDecoration(result[0], 'gilt', ['GOLD ', { className: 'sharpee-em', content: ['LEAF'] }]);
    });
  });

  describe('nested decorations (AC-3)', () => {
    it('P3: [em:[strong:bold italic]] → outer sharpee-em containing inner sharpee-strong', () => {
      const result = readBrackets('[em:[strong:bold italic]]');
      expect(result).toHaveLength(1);
      expectDecoration(result[0], 'sharpee-em');
      expect(result[0]).toBeDefined();
      const outer = result[0] as IDecoration;
      expect(outer.content).toHaveLength(1);
      expectDecoration(outer.content[0], 'sharpee-strong', ['bold italic']);
    });

    it('mixes plain text with nested decorations', () => {
      const result = readBrackets('see [item:the [em:brass] lantern]');
      expect(result).toHaveLength(2);
      expect(result[0]).toBe('see ');
      expectDecoration(result[1], 'sharpee-item');
      const item = result[1] as IDecoration;
      expect(item.content).toHaveLength(3);
      expect(item.content[0]).toBe('the ');
      expectDecoration(item.content[1], 'sharpee-em', ['brass']);
      expect(item.content[2]).toBe(' lantern');
    });
  });

  describe('escape sequences (AC-4)', () => {
    it('P4: \\[ literal \\] → "[ literal ]" plain string, no decoration', () => {
      const result = readBrackets('\\[ literal \\]');
      expect(result).toEqual(['[ literal ]']);
    });

    it('escapes a backslash with double-backslash', () => {
      const result = readBrackets('path\\\\file');
      expect(result).toEqual(['path\\file']);
    });

    it('escapes inside a bracket name still parses correctly', () => {
      // \\[ inside the inner content should be a literal [
      const result = readBrackets('[em:open \\[bracket]');
      expect(result).toHaveLength(1);
      expectDecoration(result[0], 'sharpee-em', ['open [bracket']);
    });
  });

  describe('plain templates (AC-5)', () => {
    it('P5: "no markup here" → single-string ["no markup here"]', () => {
      const result = readBrackets('no markup here');
      expect(result).toEqual(['no markup here']);
    });

    it('empty template → empty array', () => {
      expect(readBrackets('')).toEqual([]);
    });
  });

  describe('forgiving rules (AC-10, AC-11, AC-12)', () => {
    it('P6 (AC-10): "hello [em:world" (unclosed) → ["hello [em:world"]', () => {
      const result = readBrackets('hello [em:world');
      expect(result).toEqual(['hello [em:world']);
    });

    it('P7 (AC-11): "hello [em world]" (no colon) → ["hello [em world]"]', () => {
      const result = readBrackets('hello [em world]');
      expect(result).toEqual(['hello [em world]']);
    });

    it('P8 (AC-12): "hello [:world]" (empty class) → ["hello ", "world"]', () => {
      const result = readBrackets('hello [:world]');
      expect(result).toEqual(['hello ', 'world']);
    });

    it('AC-12: empty class with nested decoration unwraps and keeps inner decoration', () => {
      const result = readBrackets('[:plain [em:em-bit]]');
      // Outer empty class → emit inner pieces directly:
      //   readBrackets('plain [em:em-bit]') → ['plain ', { className: 'sharpee-em', content: ['em-bit'] }]
      expect(result).toHaveLength(2);
      expect(result[0]).toBe('plain ');
      expectDecoration(result[1], 'sharpee-em', ['em-bit']);
    });
  });

  describe('edge cases', () => {
    it('multiple sibling brackets in one template', () => {
      const result = readBrackets('[em:a] and [strong:b]');
      expect(result).toHaveLength(3);
      expectDecoration(result[0], 'sharpee-em');
      expect(result[1]).toBe(' and ');
      expectDecoration(result[2], 'sharpee-strong');
    });

    it('bracket with empty content yields a decoration with no content', () => {
      const result = readBrackets('[em:]');
      expect(result).toHaveLength(1);
      expectDecoration(result[0], 'sharpee-em', []);
    });

    it('asterisk syntax is no longer markup — plain * passes through literally', () => {
      const result = readBrackets('this *is* literal');
      expect(result).toEqual(['this *is* literal']);
    });

    it('asterisk doubled is no longer markup either', () => {
      const result = readBrackets('this **was** strong');
      expect(result).toEqual(['this **was** strong']);
    });
  });

  describe('ADR-183 layout macros', () => {
    it('[br] → void decoration sharpee-br with empty content', () => {
      const result = readBrackets('[br]');
      expect(result).toHaveLength(1);
      expectDecoration(result[0], 'sharpee-br', []);
    });

    it('[p] → void decoration sharpee-p with empty content', () => {
      const result = readBrackets('[p]');
      expect(result).toHaveLength(1);
      expectDecoration(result[0], 'sharpee-p', []);
    });

    it('colon-less non-void name stays literal (AC-11 unchanged)', () => {
      expect(readBrackets('[notvoid]')).toEqual(['[notvoid]']);
    });

    it('[center=50:Notice] → sharpee-center carrying value 50', () => {
      const d = readBrackets('[center=50:Notice]')[0];
      expectDecoration(d, 'sharpee-center', ['Notice']);
      if (!isDecoration(d)) throw new Error('unreachable');
      expect(d.value).toBe('50');
    });

    it('[indent=2:x] carries value 2', () => {
      const d = readBrackets('[indent=2:x]')[0];
      if (!isDecoration(d)) throw new Error('unreachable');
      expect(d.className).toBe('sharpee-indent');
      expect(d.value).toBe('2');
    });

    it('[center:Notice] without =value leaves value undefined', () => {
      const d = readBrackets('[center:Notice]')[0];
      if (!isDecoration(d)) throw new Error('unreachable');
      expect(d.className).toBe('sharpee-center');
      expect(d.value).toBeUndefined();
    });

    it('a registered name carries a value verbatim (no sharpee- prefix)', () => {
      const d = readBrackets('[mybox=3:x]', registered('mybox'))[0];
      if (!isDecoration(d)) throw new Error('unreachable');
      expect(d.className).toBe('mybox');
      expect(d.value).toBe('3');
    });

    it('value splits on the first "=" only (value may contain "=")', () => {
      const d = readBrackets('[a=b=c:x]', registered('a'))[0];
      if (!isDecoration(d)) throw new Error('unreachable');
      expect(d.className).toBe('a');
      expect(d.value).toBe('b=c');
    });

    it('nesting composes a parameterized block, inline, and a void break', () => {
      const outer = readBrackets('[center=60:[em:Hi[br]There]]')[0];
      if (!isDecoration(outer)) throw new Error('unreachable');
      expect(outer.className).toBe('sharpee-center');
      expect(outer.value).toBe('60');
      const em = outer.content[0];
      if (!isDecoration(em)) throw new Error('unreachable');
      expect(em.className).toBe('sharpee-em');
      expect(em.content).toEqual(['Hi', { className: 'sharpee-br', content: [] }, 'There']);
    });
  });

  describe('a name in neither list (ADR-414 D2, D4, D5)', () => {
    /** Read `text` and collect what the reader reported. */
    function readReporting(text: string, names: string[] = []): { content: TextContent[]; reported: UnregisteredBracket[] } {
      const reported: UnregisteredBracket[] = [];
      const content = readBrackets(text, {
        registered: new Set(names),
        onUnregistered: (bracket) => reported.push(bracket),
      });
      return { content, reported };
    }

    it('keeps the bracket as typed and reports it once, with its name, source and place', () => {
      const { content, reported } = readReporting('It is [emph:new] today.');
      expect(content).toEqual(['It is [emph:new] today.']);
      expect(reported).toEqual([{ name: 'emph', source: '[emph:new]', index: 6 }]);
    });

    it('keeps prose that only looks like a bracket, and reports it', () => {
      const { content, reported } = readReporting('[Aside: closed Mondays]');
      expect(content).toEqual(['[Aside: closed Mondays]']);
      expect(reported).toEqual([{ name: 'Aside', source: '[Aside: closed Mondays]', index: 0 }]);
    });

    it('a platform class spelled out in full is nobody\'s registered name', () => {
      const { content, reported } = readReporting('[sharpee-verbatim:kept  so]');
      expect(content).toEqual(['[sharpee-verbatim:kept  so]']);
      expect(reported.map((bracket) => bracket.name)).toEqual(['sharpee-verbatim']);
    });

    it('reads nothing inside an unregistered bracket, so a bracket inside it is not reported or styled', () => {
      const { content, reported } = readReporting('[emph:[em:x] and [nope:y]]');
      expect(content).toEqual(['[emph:[em:x] and [nope:y]]']);
      expect(reported).toHaveLength(1);
    });

    it('reports an unregistered bracket inside a registered one at its place in the whole text', () => {
      const text = 'ab [em:cd [emph:ef] gh]';
      const { content, reported } = readReporting(text);
      expectDecoration(content[1], 'sharpee-em', ['cd [emph:ef] gh']);
      expect(reported).toEqual([{ name: 'emph', source: '[emph:ef]', index: text.indexOf('[emph') }]);
    });

    it('the same name is a class once the story registers it, and nothing is reported', () => {
      const { content, reported } = readReporting('[emph:new]', ['emph']);
      expectDecoration(content[0], 'emph', ['new']);
      expect(reported).toEqual([]);
    });

    it('with no report function, the bracket is still kept as typed', () => {
      expect(readBrackets('[emph:new]')).toEqual(['[emph:new]']);
    });

    it('a bracket with no colon is never reported: it was never a decoration', () => {
      const { content, reported } = readReporting('The note reads [sic].');
      expect(content).toEqual(['The note reads [sic].']);
      expect(reported).toEqual([]);
    });
  });
});
