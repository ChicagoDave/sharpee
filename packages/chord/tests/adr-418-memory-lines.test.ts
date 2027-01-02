/**
 * adr-418-memory-lines.test.ts: the forms that say what a person remembers
 * (ADR-418 Amendment 1, A2), each lowered to the compiled story, and each
 * mistake reported once, where it is.
 *
 * Every assertion reads the compiled IR or the diagnostic list.
 */
import { describe, expect, it } from 'vitest';
import { compile, memoryQuestions, type IREntity, type IRStatement } from '../src';

interface Parts {
  /** Lines in Ann's block. */
  ann?: string[];
  /** Lines in the key's block. */
  key?: string[];
  /** The one statement of `after the player taking` on the key. */
  does?: string;
  /** A top-level block. */
  top?: string;
}

const lines = (texts: string[] = []) => texts.map((text) => `  ${text}\n`).join('');

const story = ({ ann, key, does = 'phrase got', top = '' }: Parts) => `story
  title: T
  authors:
    N
  id: t
  story-version: 0.0.1

create the Old Town
  a region

create the Yard
  a room
  in the Old Town

  A yard.

create a brass key
  a thing, singular
  in the Yard
${lines(key)}
  A key.

  after the player taking
    ${does}

create Ann
  a person
  playable
  starts in the Yard
${lines(ann)}
  You.

define phrases en-US
  got:
    Got.
${top}
before the game starts
  change the player to Ann
`;

const compiled = (parts: Parts) => {
  const result = compile(story(parts));
  expect(result.diagnostics.map((d) => `${d.span.line} ${d.code} ${d.message}`)).toEqual([]);
  return result.ir;
};
const entity = (parts: Parts, id: string): IREntity => compiled(parts).entities.find((e) => e.id === id)!;
const statement = (does: string): IRStatement => entity({ does }, 'brass-key').onClauses[0].body[0];
/** Each diagnostic as its code and the text it points at. */
const problems = (parts: Parts) => {
  const source = story(parts);
  return compile(source).diagnostics.map((d) => [d.code, source.split('\n')[d.span.line - 1].slice(d.span.column - 1, d.span.endColumn - 1)]);
};

const ANN = { kind: 'entity', id: 'ann' };
const KEY = { kind: 'entity', id: 'brass-key' };

describe('a person\'s `remembers` lines', () => {
  it('say how long a memory lasts, and what is remembered from before the story, with no character model', () => {
    const ann = entity({ ann: ['remembers for 12 turns', 'remembers the brass key', 'remembers the Yard', 'remembers the player'] }, 'ann');
    expect(ann.memory).toEqual({ turns: 12, subjects: ['brass-key', 'yard', 'player'] });
    expect(ann.character).toBeUndefined();
    expect(ann.traits).toEqual([]);
  });

  it('may be left out, and one turn reads as `1 turn`', () => {
    expect(entity({}, 'ann')).not.toHaveProperty('memory');
    expect(entity({ ann: ['remembers for 1 turn'] }, 'ann').memory).toEqual({ turns: 1, subjects: [] });
  });

  it.each([
    ['remembers for 0 turns', 'parse.memory-length', '0 turns'],
    ['remembers for 2.5 turns', 'parse.memory-length', '2.5 turns'],
    ['remembers for -3 turns', 'parse.memory-length', '-3 turns'],
    ['remembers for five turns', 'parse.memory-length', 'five turns'],
    ['remembers for 12', 'parse.memory-length', '12'],
    ['remembers', 'parse.memory-subject', 'remembers'],
    ['remembers the brass key, seen', 'parse.remembers-trailing', ', seen'],
    ['remembers the Old Town', 'analysis.memory-subject', 'the Old Town'],
    ['remembers the moon', 'analysis.unknown-entity', 'the moon'],
  ])('`%s` is %s', (line, code, at) => {
    const [found, ...more] = problems({ ann: [line] });
    expect(found[0]).toBe(code);
    expect(at).toContain(found[1].replace(/^, /, ''));
    expect(more).toEqual([]);
  });

  it('are a person\'s alone, and the error names what is not one', () => {
    expect(problems({ key: ['remembers Ann'] })).toEqual([['analysis.memory-not-person', 'remembers Ann']]);
    expect(problems({ key: ['remembers for 5 turns'] })).toEqual([['analysis.memory-not-person', 'remembers for 5 turns']]);
    expect(compile(story({ key: ['remembers Ann'] })).diagnostics[0].message).toContain('`the brass key` is not a person');
  });

  it('are written once each', () => {
    expect(problems({ ann: ['remembers for 3 turns', 'remembers for 4 turns'] })).toEqual([['analysis.remembers-duplicate', 'remembers for 4 turns']]);
    expect(problems({ ann: ['remembers the brass key', 'remembers key'] })).toEqual([['analysis.remembers-duplicate', 'remembers key']]);
  });
});

describe('the memory statements', () => {
  it.each([
    ['make Ann remember the brass key', { kind: 'remember', person: ANN, subject: KEY }],
    ['make Ann remember everything', { kind: 'remember', person: ANN, subject: null }],
    ['make Ann forget the brass key', { kind: 'forget', person: ANN, subject: KEY }],
    ['make the player forget everything', { kind: 'forget', person: { kind: 'player' }, subject: null }],
    ['make Ann stop remembering', { kind: 'set-remembering', person: ANN, to: 'stopped' }],
    ['make Ann remember for 5 turns', { kind: 'set-remembering', person: ANN, to: 5 }],
    ['make Ann start remembering', { kind: 'set-remembering', person: ANN, to: 'as-usual' }],
  ])('`%s`', (does, expected) => {
    expect(statement(does)).toMatchObject({ ...expected, stmtWhen: null });
  });

  it.each(['make Ann remember everything', 'make Ann forget the brass key', 'make Ann stop remembering', 'make Ann remember for 2 turns'])('`%s` takes `when`', (does) => {
    expect(statement(`${does} when Ann remembers the Yard`).stmtWhen).toMatchObject({ kind: 'predicate', pred: 'remembers' });
  });

  it('leave `wear`, `take off` and `know` as they were', () => {
    expect(problems({ does: 'make Ann wear the brass key' })).toEqual([['analysis.wear-not-wearable', 'the brass key']]);
  });

  it.each([
    ['make Ann remember for 0 turns', 'parse.memory-length', '0 turns'],
    ['make Ann forget', 'parse.memory-subject', 'make Ann forget'],
    ['make Ann forget the brass key, lasting', 'parse.memory-trailing', ', lasting'],
    ['make Ann stop remembering the brass key', 'parse.memory-trailing', 'the brass key'],
    ['make the brass key forget Ann', 'analysis.memory-not-person', 'the brass key'],
    ['make Ann forget the Old Town', 'analysis.memory-subject', 'the Old Town'],
    ['make Ann forget the moon', 'analysis.unknown-entity', 'the moon'],
    ['make Ann stop', 'parse.make-verb', 'make Ann stop'],
  ])('`%s` is %s', (does, code, at) => {
    expect(problems({ does })).toEqual([[code, at]]);
  });
});

describe('the memory conditions', () => {
  const when = (condition: string) => statement(`phrase got when ${condition}`).stmtWhen;

  it.each([
    ['Ann remembers the brass key', 'remembers'],
    ['Ann has seen the brass key', 'has-seen'],
    ['Ann has examined the brass key', 'has-examined'],
  ])('`%s`', (condition, pred) => {
    expect(when(condition)).toEqual({ kind: 'predicate', pred, negated: false, subject: ANN, object: KEY });
    expect(when(`not ${condition}`)).toMatchObject({ kind: 'not', operand: { pred } });
  });

  it.each([
    ['Ann has not seen the brass key', 'has-seen'],
    ['Ann has not examined the brass key', 'has-examined'],
    ['Ann does not remember the brass key', 'remembers'],
  ])('`%s` is the same as `not` before the whole condition', (condition, pred) => {
    expect(when(condition)).toEqual({ kind: 'not', operand: { kind: 'predicate', pred, negated: false, subject: ANN, object: KEY } });
  });

  it('leave `has <thing>` as it was, and join with `and`', () => {
    expect(when('Ann has the brass key and Ann remembers the Yard')).toMatchObject({ kind: 'and', operands: [{ pred: 'has' }, { pred: 'remembers' }] });
  });

  it('may be asked of anyone in an open condition', () => {
    const ir = compiled({ top: '\ndefine condition bereft: it is a person and not it remembers the brass key\n' });
    expect(ir.conditions[0]).toMatchObject({ open: true });
  });

  it.each([
    ['Ann has seen', 'parse.memory-subject', undefined],
    ['the brass key has examined Ann', 'analysis.memory-not-person', 'the brass key'],
    ['the player remembers the Old Town', 'analysis.memory-subject', 'the Old Town'],
  ])('`%s` is %s', (condition, code, at) => {
    const found = problems({ does: `phrase got when ${condition}` });
    expect(found.map(([c]) => c)).toEqual([code]);
    if (at) expect(found[0][1]).toBe(at);
  });
});

describe('what a story asks about memory', () => {
  it('is a clause on remembering, on a thing or on a trait', () => {
    expect(memoryQuestions(compiled({ key: ['on the player remembering', '  phrase got', ''] }))).toEqual([{ person: 'player', subject: 'brass-key' }]);
    expect(memoryQuestions(compiled({ top: '\ndefine trait haunting\n  on the player remembering\n    phrase got\n' }))).toEqual([{ person: 'player', subject: null }]);
  });

  it('is each condition, each statement that brings a memory back, each `remembered` slot and each clause on remembering', () => {
    expect(memoryQuestions(compiled({ ann: ['remembers the brass key'], does: 'make Ann forget the brass key' }))).toEqual([]);
    expect(memoryQuestions(compiled({ does: 'make Ann remember everything when the player has seen the brass key' }))).toEqual([
      { person: 'ann', subject: null },
      { person: 'player', subject: 'brass-key', mark: 'seen' },
    ]);
    expect(memoryQuestions(compiled({ top: '\ndefine action fetching\n  grammar\n    fetch the subject\n  the subject must be remembered\n  phrase got\n' }))).toEqual([{ person: 'player', subject: null }]);
    expect(memoryQuestions(compiled({ top: '\ndefine condition bereft: it is a person and not it remembers the brass key\n' }))).toEqual([{ person: null, subject: 'brass-key' }]);
  });
});
