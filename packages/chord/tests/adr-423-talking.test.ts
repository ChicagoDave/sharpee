/**
 * adr-423-talking.test.ts — the talking forms of the reduced syntax (ADR-423
 * changes 23 to 29, and issue 1085): what each becomes, and what is refused.
 */
import { describe, expect, it } from 'vitest';
import { compile } from '../src';
import type { IREntity } from '../src';

const WORLD = `story
  title: T
  authors:
    T
  id: t
  story-version: 0.0.1

create the Hall
  a room

  A hall.

create Alex
  a person
  playable
  in the Hall

  Me.

before the game starts
  change the player to Alex

create the lift
  a thing, singular
  in the Hall
  states: waiting, moving

  A lift.

create a book
  a thing, singular, readable
  in the Hall

  A book.

define phrase one
  One.

define phrase two
  Two.

`;

/** Ozzie, with these lines in his block. */
const ozzie = (lines = '') => `create Ozzie\n  a person\n  in the Hall\n  states, reversible: awake, asleep\n\n  A man.\n\n${lines}\n\n`;
const WHICH_FLOOR = 'define exchange which-floor for Ozzie\n  answer "one":\n    phrase one\n\n';

const codesOf = (body: string) =>
  compile(WORLD + body).diagnostics.filter((d) => d.severity === 'error').map((d) => d.code);
const messageOf = (body: string, code: string) =>
  compile(WORLD + body).diagnostics.find((d) => d.code === code)?.message;

/** Ozzie as the compiler has him; the story has no error. */
function compiledOzzie(body: string): IREntity {
  const result = compile(WORLD + body);
  expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return result.ir.entities.find((e) => e.id === 'ozzie')!;
}

describe('<person> asks <question> (change 23)', () => {
  it('is a statement of a row, of a block inside it, and of a clause, with its `when`', () => {
    const made = compiledOzzie(ozzie('  after the player kissing Ozzie\n    Ozzie asks which-floor when the lift is waiting') + WHICH_FLOOR
      + 'define topics for Ozzie\n  about "x":\n    phrase one\n    first time\n      Ozzie invites which-floor\n');
    expect(made.onClauses[0].body[0]).toMatchObject({ kind: 'then-open', word: 'asks', exchange: 'which-floor', stmtWhen: { kind: 'predicate' } });
    expect(made.topics[0].body[1]).toMatchObject({ kind: 'ordinal', body: [{ kind: 'then-open', word: 'invites', exchange: 'which-floor' }] });
  });

  it('is refused in another person\'s block, once, and for a question the person does not have', () => {
    expect(codesOf(WHICH_FLOOR + ozzie() + 'create Bea\n  a person\n  in the Hall\n\n  B.\n\n  on the player kissing Bea\n    Ozzie asks which-floor\n')).toEqual(['analysis.question-not-own']);
    expect(codesOf(ozzie('  on the player kissing Ozzie\n    Ozzie asks nothing-here'))).toEqual(['analysis.then-target']);
  });

  it('is refused where the talk is over, inside a block too (fault 265)', () => {
    expect(codesOf(ozzie() + WHICH_FLOOR + 'define greetings for Ozzie\n  on leaving:\n    first time\n      Ozzie asks which-floor\n')).toEqual(['analysis.question-at-the-end']);
    expect(codesOf(ozzie() + WHICH_FLOOR + 'define conversation c for Ozzie\n  about "x"\n  beat:\n    phrase one\n  on parting:\n    Ozzie asks which-floor\n  conclusion:\n    phrase one\n')).toEqual(['analysis.question-at-the-end']);
  });

  it('takes the place of `then asks`, which is refused with the line written out', () => {
    const old = ozzie() + WHICH_FLOOR + 'define topics for Ozzie\n  about "x":\n    phrase one\n    then asks which-floor\n';
    expect(codesOf(old)).toEqual(['analysis.removed-then-asks']);
    expect(messageOf(old, 'analysis.removed-then-asks')).toContain('`Ozzie asks which-floor`');
  });
});

describe('beat, when asked (change 24)', () => {
  it('marks the beat, and leaves the other two kinds as they were', () => {
    const { beats } = compiledOzzie(ozzie() + 'define conversation c for Ozzie\n  about "x"\n  beat:\n    phrase one\n  beat, when asked:\n    phrase two\n  beat, when the lift is moving:\n    phrase two\n  conclusion:\n    phrase one\n').conversations![0];
    expect(beats.map((beat) => [beat.asked, beat.condition?.kind])).toEqual([[undefined, undefined], [true, undefined], [undefined, 'predicate']]);
  });
});

describe('told about, asked about (change 25)', () => {
  it('are not beside each other, and say which act they answer', () => {
    const { topics } = compiledOzzie(ozzie() + 'define topics for Ozzie\n  told about "the fire":\n    phrase one\n  asked about "the fire":\n    phrase two\n  about the lift:\n    phrase one\n');
    expect(topics.map((row) => row.by)).toEqual(['told', 'asked', undefined]);
  });

  it('are both beside an `about` row, even when a third row stands between', () => {
    expect(codesOf(ozzie() + 'define topics for Ozzie\n  told about "a":\n    phrase one\n  asked about "a":\n    phrase two\n  about "a":\n    phrase one\n')).toContain('analysis.duplicate-topic');
    expect(codesOf(ozzie() + 'define topics for Ozzie\n  told about "a":\n    phrase one\n  asked about "a":\n    phrase two\n  asked about "a":\n    phrase one\n')).toEqual(['analysis.duplicate-topic', 'analysis.duplicate-topic']);
  });

  it('are refused in a book, and a deflection does not lead to a told row', () => {
    expect(codesOf('define topics for the book\n  told about "a":\n    phrase one\n')).toEqual(['analysis.topic-act-word']);
    expect(codesOf(ozzie() + 'define topics for Ozzie\n  told about "a":\n    phrase one\n  about "b":\n    deflect to "a"\n')).toEqual(['analysis.deflect-target']);
  });
});

describe('a `while` on an answer and on a greeting (change 28)', () => {
  const ANSWERS = (last: string) => `define exchange e for Ozzie\n  answer "ground", "g" while the lift is waiting:\n    phrase one\n  answer "g"${last}:\n    phrase two\n`;
  const GREETINGS = (last: string) => `define greetings for Ozzie\n  on return, after days while the lift is waiting:\n    phrase one\n  on return, after days${last}:\n    phrase two\n`;

  it('is carried by each row', () => {
    expect(compiledOzzie(ozzie() + ANSWERS(' while the lift is moving')).exchanges![0].rows.map((row) => row.condition?.kind)).toEqual(['predicate', 'predicate']);
    expect(compiledOzzie(ozzie() + GREETINGS(' while the lift is moving')).greetings!.map((row) => row.condition?.kind)).toEqual(['predicate', 'predicate']);
  });

  it('is needed by every row for the same words, the last too', () => {
    expect(codesOf(ozzie() + ANSWERS(''))).toEqual(['analysis.row-needs-while']);
    expect(codesOf(ozzie() + GREETINGS(''))).toEqual(['analysis.row-needs-while']);
  });
});

describe('two phrase lines for two states of one thing (issue 1085)', () => {
  const ROW = (a: string, b: string) => ozzie() + `define topics for Ozzie\n  about "x":\n    phrase one when ${a}\n    phrase two when ${b}\n`;

  it('exclude each other, whoever the thing is', () => {
    expect(codesOf(ROW('the lift is waiting', 'the lift is moving'))).toEqual([]);
  });

  it('do not when they are the same word, or the states of two things', () => {
    expect(codesOf(ROW('the lift is waiting', 'the lift is waiting'))).toContain('analysis.phrase-overlap');
    expect(codesOf(ROW('the lift is waiting', 'Ozzie is asleep'))).toContain('analysis.phrase-overlap');
  });
});

describe('a person\'s default responses (change 27)', () => {
  it('hold what a topic row holds', () => {
    const made = compiledOzzie(ozzie('  default responses\n    no answer:\n      phrase one\n      move Ozzie to the Hall\n      Ozzie asks which-floor') + WHICH_FLOOR);
    expect(made.noAnswer!.body.map((stmt) => stmt.kind)).toEqual(['phrase', 'move', 'then-open']);
  });

  it('hold plain text, which may begin with a name and `asks`', () => {
    const result = compile(WORLD + ozzie('  default responses\n    no answer:\n      Ozzie asks nobody in particular.')
      + 'create Bea\n  a person\n  in the Hall\n\n  B.\n\n  default responses\n    no answer:\n      Not me.\n');
    expect(result.ir.entities.find((e) => e.id === 'ozzie')!.noAnswer!.body).toHaveLength(1);
    const texts = result.ir.phrases.locales['en-US'];
    expect(texts['ozzie.no-answer-text'].variants[0].text).toBe('Ozzie asks nobody in particular.');
    expect(texts['bea.no-answer-text'].variants[0].text).toBe('Not me.');
  });

  it('have one heading, once, and only for a person', () => {
    expect(codesOf(ozzie('  default responses\n    cannot be used:\n      phrase one'))).toEqual(['parse.person-default-responses']);
    expect(codesOf(ozzie('  default responses\n    no answer:\n      phrase one\n    no answer:\n      phrase two'))).toEqual(['parse.person-default-responses']);
    expect(codesOf('create a box\n  a thing, singular\n  in the Hall\n\n  B.\n\n  default responses\n    no answer:\n      phrase one\n')).toEqual(['analysis.no-answer-host']);
  });
});

describe('asking and telling about anything (change 29)', () => {
  it('compiles for both acts, for one, and with `after` and `while`', () => {
    const made = compiledOzzie(ozzie('  on the player asking or telling Ozzie about anything while Ozzie is asleep\n    phrase one\n\n  after the player asking Ozzie about anything\n    phrase two'));
    expect(made.onClauses.map((c) => [c.clauseKind, c.action, c.condition?.kind])).toEqual([['on', 'asking', 'predicate'], ['on', 'telling', 'predicate'], ['after', 'asking', undefined]]);
  });

  it('is what a bare head is told to become, and one subject is sent to the topics', () => {
    for (const head of ['asking', 'asking Ozzie']) {
      const bare = ozzie(`  on the player ${head}\n    phrase one`);
      expect(codesOf(bare)).toEqual(['analysis.removed-bare-asking']);
      expect(messageOf(bare, 'analysis.removed-bare-asking')).toContain('`on the player asking Ozzie about anything`');
    }
    expect(codesOf(ozzie('  on the player asking Ozzie about the lift\n    phrase one'))).toEqual(['analysis.asking-names-subject']);
  });

  it('is not joined with talking, which stays by itself', () => {
    expect(codesOf(ozzie('  on the player talking or asking Ozzie about anything\n    phrase one'))).toEqual(['analysis.talking-names-subject']);
    expect(codesOf(ozzie('  on the player talking\n    phrase one'))).toEqual([]);
  });
});
