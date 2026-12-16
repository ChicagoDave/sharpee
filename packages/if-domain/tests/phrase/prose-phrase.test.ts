/**
 * @file ADR-414 D1 — prose with brackets → a phrase.
 *
 * Derived from the Behavior Statement:
 *   DOES   turn read brackets into a phrase: a decorated span is a `Sequence`
 *          carrying `decorations` (class and value, no content); a void is an
 *          empty `Verbatim` atom carrying its class; plain text is whatever
 *          the leaf makes of it, called once per run in reading order.
 *   WHEN   a template is parsed (`bracketsToPhrase` with the marker parser as
 *          leaf) or prose is bound as a value (`prosePhrase`).
 *   BECAUSE the assembler realizes `decorations` already; brackets must reach
 *          it as structure, never be recovered from realized text (ADR-202).
 *   REJECTS never — a bracket whose name is in neither list stays text.
 */

import { describe, it, expect } from 'vitest';
import { readBrackets } from '@sharpee/text-blocks';
import { bracketsToPhrase, prosePhrase } from '../../src/prose-phrase';
import type { Phrase } from '../../src/phrase';

describe('prosePhrase (ADR-414 D1)', () => {
  it('prose with no bracket is the one atom it always was', () => {
    expect(prosePhrase('A brass lamp.')).toEqual({ kind: 'literal', text: 'A brass lamp.' });
    expect(prosePhrase('A brass lamp.', { whitespace: 'verbatim' })).toEqual({ kind: 'verbatim', text: 'A brass lamp.' });
  });

  it('empty prose is an empty atom', () => {
    expect(prosePhrase('')).toEqual({ kind: 'literal', text: '' });
  });

  it('a decorated span is a Sequence carrying its class, between the text around it', () => {
    expect(prosePhrase('A [strong:brass] lamp.')).toEqual({
      kind: 'seq',
      parts: [
        { kind: 'literal', text: 'A ' },
        { kind: 'seq', parts: [{ kind: 'literal', text: 'brass' }], decorations: [{ className: 'sharpee-strong', content: [] }] },
        { kind: 'literal', text: ' lamp.' },
      ],
    });
  });

  it('a lone bracket is its decorated Sequence, with no wrapper around it', () => {
    expect(prosePhrase('[em:all of it]')).toEqual({
      kind: 'seq',
      parts: [{ kind: 'literal', text: 'all of it' }],
      decorations: [{ className: 'sharpee-em', content: [] }],
    });
  });

  it('a value rides on the carried decoration', () => {
    const phrase = prosePhrase('[center=50:All work in oils]') as Extract<Phrase, { kind: 'seq' }>;
    expect(phrase.decorations).toEqual([{ className: 'sharpee-center', content: [], value: '50' }]);
  });

  it('brackets nest as Sequences inside Sequences', () => {
    expect(prosePhrase('[center:[strong:OPEN TODAY]]')).toEqual({
      kind: 'seq',
      decorations: [{ className: 'sharpee-center', content: [] }],
      parts: [
        { kind: 'seq', decorations: [{ className: 'sharpee-strong', content: [] }], parts: [{ kind: 'literal', text: 'OPEN TODAY' }] },
      ],
    });
  });

  it('a void is an empty Verbatim atom carrying its class', () => {
    expect(prosePhrase('Signs made[br]and mended.[p]No job too small.')).toEqual({
      kind: 'seq',
      parts: [
        { kind: 'literal', text: 'Signs made' },
        { kind: 'verbatim', text: '', decorations: [{ className: 'sharpee-br', content: [] }] },
        { kind: 'literal', text: 'and mended.' },
        { kind: 'verbatim', text: '', decorations: [{ className: 'sharpee-p', content: [] }] },
        { kind: 'literal', text: 'No job too small.' },
      ],
    });
  });

  it('verbatim whitespace binds every run of text as a Verbatim atom', () => {
    expect(prosePhrase('Smells of [em:linseed].', { whitespace: 'verbatim' })).toEqual({
      kind: 'seq',
      parts: [
        { kind: 'verbatim', text: 'Smells of ' },
        { kind: 'seq', parts: [{ kind: 'verbatim', text: 'linseed' }], decorations: [{ className: 'sharpee-em', content: [] }] },
        { kind: 'verbatim', text: '.' },
      ],
    });
  });

  it('a registered name is carried bare; an unregistered one stays text and is reported', () => {
    const reported: string[] = [];
    const brackets = { registered: new Set(['gilt']), onUnregistered: (b: { name: string }) => reported.push(b.name) };
    expect(prosePhrase('[gilt:GOLD] and [chalk:x]', { brackets })).toEqual({
      kind: 'seq',
      parts: [
        { kind: 'seq', parts: [{ kind: 'literal', text: 'GOLD' }], decorations: [{ className: 'gilt', content: [] }] },
        { kind: 'literal', text: ' and [chalk:x]' },
      ],
    });
    expect(reported).toEqual(['chalk']);
  });

  it('reads no marker: braces are text', () => {
    expect(prosePhrase('[em:{the thing}]')).toEqual({
      kind: 'seq',
      parts: [{ kind: 'literal', text: '{the thing}' }],
      decorations: [{ className: 'sharpee-em', content: [] }],
    });
  });

  it('an escaped bracket is the character, and no decoration', () => {
    expect(prosePhrase('\\[Aside: closed Mondays\\]')).toEqual({ kind: 'literal', text: '[Aside: closed Mondays]' });
  });
});

describe('bracketsToPhrase', () => {
  it('calls the leaf once for each run of text, in reading order, through nesting', () => {
    const seen: string[] = [];
    bracketsToPhrase(readBrackets('one [em:two [strong:three] four] five'), (text) => {
      seen.push(text);
      return { kind: 'literal', text };
    });
    expect(seen).toEqual(['one ', 'two ', 'three', ' four', ' five']);
  });

  it('gives the leaf the empty string for empty content', () => {
    expect(bracketsToPhrase([], (text) => ({ kind: 'literal', text: `<${text}>` }))).toEqual({ kind: 'literal', text: '<>' });
  });

  it('the leaf decides the phrase, so a template parser can bind a marker inside a bracket', () => {
    const phrase = bracketsToPhrase(readBrackets('[strong:{item}]'), (text) =>
      text === '{item}' ? { kind: 'noun', name: 'jar', number: 'singular', articleType: 'definite' } : { kind: 'literal', text },
    );
    expect(phrase).toEqual({
      kind: 'seq',
      parts: [{ kind: 'noun', name: 'jar', number: 'singular', articleType: 'definite' }],
      decorations: [{ className: 'sharpee-strong', content: [] }],
    });
  });
});
