/**
 * @file ADR-414 D1 — a template's brackets, parsed and realized.
 *
 * Derived from the Behavior Statement:
 *   DOES   `parsePhraseTemplate` reads brackets before placeholders: a
 *          decorated span becomes a `Sequence` carrying `decorations`, a void
 *          an empty `Verbatim` atom carrying its class; a placeholder inside a
 *          bracket is still bound. The Assembler realizes the tree to content
 *          in which one bracket is ONE span, however many runs fill it, and a
 *          slot's contributions keep their decorations.
 *   WHEN   a template (a phrase, a message, a phrasebook entry, the prologue)
 *          is rendered with the story's bracket options.
 *   BECAUSE the player reads converted brackets (David, 2026-12-16), and a
 *          name is a class only if it is registered (ADR-414 D2).
 *   REJECTS an unregistered bracket stays as typed and is reported; a
 *          placeholder error is still a `PhraseParseError`.
 *
 * Every assertion is on the realized content tree (the wire shape a client
 * draws) or on the parsed phrase, never on a mock.
 */

import { describe, it, expect } from 'vitest';
import type { Phrase, RenderContext } from '@sharpee/if-domain';
import type { BracketReadOptions, TextContent } from '@sharpee/text-blocks';
import { PLATFORM_VOCABULARY_NAMES, VOID_MACROS, extractPlainText } from '@sharpee/text-blocks';
import { parsePhraseTemplate, PhraseParseError } from '../../src/parser';
import { EnglishAssembler } from '../../src/assembler';

function makeCtx(staged: Record<string, Phrase[]> = {}): RenderContext {
  return {
    world: { getEntity: () => undefined, getEntityContents: () => [], getContainingRoom: () => undefined },
    params: {},
    settings: {},
    narrative: { person: 'third' },
    reference: { lastMentioned: () => undefined, note: () => undefined },
    textState: { get: () => undefined, set: () => undefined },
    contribute: () => undefined,
    slotContributions: (key) => staged[key] ?? [],
  };
}

const asm = new EnglishAssembler();

/** Parse a template and realize it; return each block's content. */
function blocksOf(
  template: string,
  params: Record<string, unknown> = {},
  brackets?: BracketReadOptions,
  staged: Record<string, Phrase[]> = {},
): TextContent[][] {
  return asm.realize(parsePhraseTemplate(template, params, brackets), makeCtx(staged)).map((block) => [...block.content]);
}

/** The one block's content, for a template that makes one block. */
function contentOf(template: string, params: Record<string, unknown> = {}, brackets?: BracketReadOptions): TextContent[] {
  const blocks = blocksOf(template, params, brackets);
  expect(blocks).toHaveLength(1);
  return blocks[0];
}

const span = (className: string, content: TextContent[], value?: string): TextContent =>
  value !== undefined ? { className, content, value } : { className, content };

describe('parsePhraseTemplate reads brackets (ADR-414 D1)', () => {
  it('a template with no bracket parses exactly as before', () => {
    expect(parsePhraseTemplate('You wait.')).toEqual({ kind: 'literal', text: 'You wait.' });
    expect(parsePhraseTemplate('')).toEqual({ kind: 'literal', text: '' });
    expect(parsePhraseTemplate('You take {the item}.', { item: 'lamp' })).toEqual({
      kind: 'seq',
      parts: [
        { kind: 'literal', text: 'You take ' },
        { kind: 'noun', name: 'lamp', number: 'singular', articleType: 'definite' },
        { kind: 'literal', text: '.' },
      ],
    });
  });

  it('a bracket becomes a Sequence carrying its decoration', () => {
    expect(parsePhraseTemplate('The paint [em:still] has not dried.')).toEqual({
      kind: 'seq',
      parts: [
        { kind: 'literal', text: 'The paint ' },
        { kind: 'seq', parts: [{ kind: 'literal', text: 'still' }], decorations: [{ className: 'sharpee-em', content: [] }] },
        { kind: 'literal', text: ' has not dried.' },
      ],
    });
  });

  it('a placeholder inside a bracket is bound, and the result is styled', () => {
    const params = { thing: { kind: 'noun', name: 'gilt jar', number: 'singular', articleType: 'indefinite' } };
    expect(contentOf('You turn [strong:{the thing}] in your hand.', params)).toEqual([
      'You turn ',
      span('sharpee-strong', ['the gilt jar']),
      ' in your hand.',
    ]);
  });

  it('the value a placeholder binds is never read for brackets', () => {
    const params = { output: 'WEST -> Kitchen [via: window] and [em:not styled]' };
    expect(contentOf('{verbatim:output}', params)).toEqual(['WEST -> Kitchen [via: window] and [em:not styled]']);
  });

  it('an unbound placeholder inside a bracket is still a parse error', () => {
    expect(() => parsePhraseTemplate('[em:{the missing}]', {})).toThrow(PhraseParseError);
  });
});

describe('a template\'s brackets, realized (ADR-414 D1, AC-1)', () => {
  it.each(PLATFORM_VOCABULARY_NAMES.filter((name) => !VOID_MACROS.has(name)).map((name) => [name]))(
    'the platform name %s styles its words with sharpee-<name>',
    (name) => {
      expect(contentOf(`before [${name}:words] after`)).toEqual(['before ', span(`sharpee-${name}`, ['words']), ' after']);
    },
  );

  it('a value reaches the span beside its class', () => {
    expect(contentOf('[center=50:All work in oils]')).toEqual([span('sharpee-center', ['All work in oils'], '50')]);
    expect(contentOf('[indent=2:Gilding]')).toEqual([span('sharpee-indent', ['Gilding'], '2')]);
  });

  it('a bracket inside a bracket is a span inside a span', () => {
    expect(contentOf('[center:[strong:OPEN TODAY]]')).toEqual([span('sharpee-center', [span('sharpee-strong', ['OPEN TODAY'])])]);
  });

  it('one bracket is one span, however many runs fill it', () => {
    expect(contentOf('[center:The [em:Back] Room]')).toEqual([
      span('sharpee-center', ['The ', span('sharpee-em', ['Back']), ' Room']),
    ]);
  });

  it('two brackets side by side are two spans, even with the same name', () => {
    expect(contentOf('[center:THE SIGNWRITER][center:est. 1887]')).toEqual([
      span('sharpee-center', ['THE SIGNWRITER']),
      span('sharpee-center', ['est. 1887']),
    ]);
  });

  it('both voids reach the content as empty spans, in the middle of a paragraph', () => {
    expect(contentOf('Signs made[br]and mended.[p]No job too small.')).toEqual([
      'Signs made',
      span('sharpee-br', []),
      'and mended.',
      span('sharpee-p', []),
      'No job too small.',
    ]);
  });

  it('a void keeps the spaces written beside it out of the way of the words', () => {
    expect(extractPlainText(contentOf('one [br] two'))).toBe('one\ntwo');
  });

  it('a template holding only a void is not empty: it is the void', () => {
    expect(blocksOf('[br]')).toEqual([[span('sharpee-br', [])]]);
  });

  it('an empty template is still one empty block', () => {
    expect(blocksOf('')).toEqual([['']]);
  });

  it('a backslash before a bracket prints the bracket, and a bracket with no colon is as typed', () => {
    expect(contentOf('The note reads [sic], and then \\[Aside: closed Mondays\\].')).toEqual([
      'The note reads [sic], and then [Aside: closed Mondays].',
    ]);
    expect(contentOf('A backslash \\\\ here.')).toEqual(['A backslash \\ here.']);
  });

  it('a line break inside a bracket gives each line its own span', () => {
    expect(blocksOf('[center:line one\nline two]')).toEqual([
      [span('sharpee-center', ['line one'])],
      [span('sharpee-center', ['line two'])],
    ]);
  });

  it('sentence punctuation and collapsing are untouched around a span', () => {
    expect(extractPlainText(contentOf('You   wait.   The paint  [em:still]  has not dried.'))).toBe(
      'You wait. The paint still has not dried.',
    );
  });
});

describe('a story\'s registered names in a template (ADR-414 D2, D4)', () => {
  it('a registered name styles its words with the bare name', () => {
    const brackets = { registered: new Set(['gilt', 'chalk-hand']) };
    expect(contentOf('The label says [gilt:GOLD LEAF], and [chalk-hand:do not shake].', {}, brackets)).toEqual([
      'The label says ',
      span('gilt', ['GOLD LEAF']),
      ', and ',
      span('chalk-hand', ['do not shake']),
      '.',
    ]);
  });

  it('an unregistered name stays as typed, is reported once, and its placeholder is still filled', () => {
    const reported: string[] = [];
    const brackets: BracketReadOptions = { onUnregistered: (bracket) => reported.push(bracket.source) };
    const params = { thing: { kind: 'noun', name: 'jar', number: 'singular', articleType: 'indefinite' } };
    expect(contentOf('It is [emph:{the thing}] and [sharpee-verbatim:kept].', params, brackets)).toEqual([
      'It is [emph:the jar] and [sharpee-verbatim:kept].',
    ]);
    expect(reported).toEqual(['[emph:{the thing}]', '[sharpee-verbatim:kept]']);
  });
});

describe('a slot\'s contributions keep their decorations (a `detail` or `present` phrase)', () => {
  const brackets = undefined;
  const deco = (className: string, text: string): Phrase => ({
    kind: 'seq',
    parts: [{ kind: 'literal', text }],
    decorations: [{ className, content: [] }],
  });
  const lit = (text: string): Phrase => ({ kind: 'literal', text });

  it('sentence mode: a decorated contribution is a span among the chosen text', () => {
    const staged = { detail: [{ kind: 'seq', parts: [lit('It burns with a '), deco('sharpee-color-yellow', 'yellow'), lit(' flame.')] } as Phrase] };
    const [content] = blocksOf('A brass lamp.{slot:detail}', {}, brackets, staged);
    expect(content).toEqual([
      'A brass lamp.',
      { chosen: true, content: [' It burns with a '] },
      { chosen: true, content: [span('sharpee-color-yellow', ['yellow'])] },
      { chosen: true, content: [' flame.'] },
    ]);
    expect(extractPlainText(content)).toBe('A brass lamp. It burns with a yellow flame.');
  });

  it('a slot with no decoration in it is the one chosen run it always was', () => {
    const staged = { here: [lit('Sam is here.'), lit('A parrot eyes you.')] };
    expect(blocksOf('You hear birdsong.{slot:here}', {}, brackets, staged)).toEqual([
      ['You hear birdsong.', { chosen: true, content: [' Sam is here. A parrot eyes you.'] }],
    ]);
  });

  it('clause mode joins decorated contributions under the list rule', () => {
    const staged = { detail: [deco('sharpee-em', 'humming'), lit('warm'), lit('silent')] };
    const [content] = blocksOf('A radio{slot:detail clause or}.', {}, brackets, staged);
    expect(extractPlainText(content)).toBe('A radio, humming, warm, or silent.');
    expect(content).toContainEqual({ chosen: true, content: [span('sharpee-em', ['humming'])] });
  });

  it('clause mode writes the same joins the list rule does, for two and for three, with and without the serial comma', () => {
    const three = { detail: [lit('humming'), deco('sharpee-em', 'warm'), lit('silent')] };
    const two = { detail: [deco('sharpee-em', 'humming'), lit('silent')] };
    const textWith = (staged: Record<string, Phrase[]>, template: string, serialComma: boolean): string =>
      extractPlainText(
        asm.realize(parsePhraseTemplate(template), { ...makeCtx(staged), settings: { serialComma } })[0].content,
      );
    expect(textWith(three, 'A radio{slot:detail clause}.', true)).toBe('A radio, humming, warm, and silent.');
    expect(textWith(three, 'A radio{slot:detail clause}.', false)).toBe('A radio, humming, warm and silent.');
    expect(textWith(two, 'A radio{slot:detail clause or}.', true)).toBe('A radio, humming or silent.');
    expect(textWith(two, 'A radio{slot:detail clause or}.', false)).toBe('A radio, humming or silent.');
  });

  it('a contribution holding only a void is absorbed, as an empty one is', () => {
    const staged = { here: [{ kind: 'verbatim', text: '', decorations: [{ className: 'sharpee-br', content: [] }] } as Phrase] };
    expect(blocksOf('Quiet.{slot:here}', {}, brackets, staged)).toEqual([['Quiet.']]);
  });
});

describe('the class a verbatim phrase carries is untouched (ADR-413 D4)', () => {
  it('a decorated Verbatim atom keeps one span per line, with its spaces', () => {
    const text: Phrase = { kind: 'verbatim', text: '[A]  [B]\n  [em:cut]', decorations: [{ className: 'sharpee-verbatim', content: [] }] };
    expect(asm.realize(parsePhraseTemplate('{verbatim:text}', { text }), makeCtx()).map((b) => b.content)).toEqual([
      [span('sharpee-verbatim', ['[A]  [B]'])],
      [span('sharpee-verbatim', ['  [em:cut]'])],
    ]);
  });
});
