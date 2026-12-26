/**
 * reader.test.ts: the reader of a message's `{…}` markers (ADR-422 D11).
 */
import { describe, expect, it } from 'vitest';
import { kindTakes, readMarkers } from '../../src';

const read = (text: string) => readMarkers(text).map((m) => `${m.form}${m.name === undefined ? '' : ` ${m.name}`}`);

describe('readMarkers', () => {
  it.each([
    ['{take}', 'word take'], ["{can't}", "word can't"], ['{the item}', 'article item'], ['{capitalize the item}', 'article item'],
    ['{capitalize item}', 'capitalize item'], ['{bare reason}', 'bare reason'], ['{capitalize bare verb}', 'bare verb'],
    ['{verb:is item}', 'verb item'], ['{verbatim:reason}', 'verbatim reason'], ['{quote:line !}', 'quote line'], ['{number:coins words}', 'number coins'],
    ['{direction:way}', 'direction way'], ['{slot:detail clause or}', 'slot detail'], ['{contents:box or}', 'contents box'],
    ['{You}', 'free'], ["{you're}", 'free'], ['{br}', 'free'], ['{pronoun:subject}', 'free'],
    ['{zork:item}', 'unknown'], ['{}', 'unknown'], ['{very item}', 'unknown'], ['{verb:is}', 'unknown'], ['{verbatim:}', 'unknown'],
    ['{verbatim:reason extra}', 'unknown'], ['{number:coins zork}', 'unknown'], ['{number:coins words more}', 'unknown'], ['{quote:line zork}', 'unknown'],
    ['{slot:detail zork}', 'unknown'], ['{contents:box zork}', 'unknown'], ['{direction:way up}', 'unknown'], ['{pronoun:zork}', 'unknown'], ['{pronoun:}', 'unknown'],
    ['{capitalize pronoun:zork}', 'unknown'], ['{capitalize pronoun:subject}', 'free'],
  ])('%s is %s', (text, form) => {
    expect(read(text)).toEqual([form]);
  });

  it('gives each marker its place, and an unclosed brace the rest of the text', () => {
    expect(readMarkers('A {the item} b {oops')).toEqual([
      { raw: '{the item}', start: 2, end: 12, form: 'article', name: 'item' },
      { raw: '{oops', start: 15, end: 20, form: 'unclosed' },
    ]);
  });
});

describe('kindTakes', () => {
  const FORMS = ['word', 'article', 'bare', 'capitalize', 'verb', 'verbatim', 'quote', 'number', 'direction', 'slot', 'contents', 'free', 'unknown', 'unclosed'] as const;
  it.each([
    ['noun', ['word', 'article', 'bare', 'capitalize', 'verb', 'verbatim', 'contents']],
    ['list', ['word', 'bare', 'verb', 'verbatim']],
    // Not `word`: a lone `{reason}` prints an article before the words.
    ['text', ['bare', 'verbatim', 'quote']],
    ['number', ['word', 'verbatim', 'number']],
    ['direction', ['direction']],
    ['slot', ['slot']],
  ] as const)('a %s takes these forms and no other', (kind, taken) => {
    expect(FORMS.filter((form) => kindTakes(kind, form))).toEqual(taken);
  });
});
