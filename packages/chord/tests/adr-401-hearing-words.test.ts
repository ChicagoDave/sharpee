/**
 * ADR-401 compile-time surface: `, audible` on every exit form, the
 * `acute-hearing` adjective, `use action-sounds`, and `<subject> can hear
 * <thing>`, each with its diagnostics. The first story is the one David
 * approved on 2026-12-24, as he approved it.
 *
 * Owner context: @sharpee/chord tests.
 */

import { describe, expect, it } from 'vitest';
import { compile } from '../src';
import type { IRExit, StoryIR } from '../src/ir';

const REFECTORY = `## The refectory: what is heard from the next room, and by whom.

story
  title: Refectory
  authors:
    T
  id: refectory
  story-version: 0.0.1
  use action-sounds

define sound tolling

create the Refectory
  a room
  west to the Cloister, audible

  A long room of benches.

create the Cloister
  a room
  east to the Refectory

  A covered walk.

create the bell
  a thing, singular
  in the Refectory

  A brass handbell.

  after the player taking
    play sound tolling
  end after

create the monk
  a person, playable
  in the Refectory

  A novice of the house.

create Brannoc
  a person, proper, listener
  in the Cloister

  The prior.

  after hearing the tolling, once
    phrase brannoc-looks-up
  end after

  on every turn while Brannoc can hear the bell and one chance in 2
    phrase brannoc-listens
  end on

create the hound
  a person, acute-hearing
  in the Cloister

  It has one ear up.

define phrase brannoc-looks-up
  In the cloister, Brannoc looks up.
end phrase

define phrase brannoc-listens
  Brannoc tilts his head toward the refectory.
end phrase

before the game starts
  change the player to the monk
end before
`;

/** A small house whose Hall, region and extra blocks each test fills in. */
const house = (parts: { hall?: string; region?: string; extra?: string; header?: string }) => `story
  title: House
  authors:
    T
  id: house
  story-version: 0.0.1
${parts.header ?? ''}
define sound knock

create the House
  a region
${parts.region ?? ''}
create the Hall
  a room
  in the House
${parts.hall ?? ''}
  A hall.

create the Study
  a room
  in the House

  A study.

create the Attic
  a room

  An attic.

create the monk
  a person, playable
  in the Hall

  A novice.

${parts.extra ?? ''}
before the game starts
  change the player to the monk
end before
`;

const compiled = (source: string): StoryIR => {
  const result = compile(source);
  expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return result.ir!;
};
const errorsOf = (source: string): string[] =>
  compile(source).diagnostics.filter((d) => d.severity === 'error').map((d) => d.code);
const hallExits = (source: string): IRExit[] => compiled(source).entities.find((e) => e.id === 'hall')!.exits;

describe('the approved listing', () => {
  it('compiles as shown, with no diagnostic', () => {
    const result = compile(REFECTORY);
    expect(result.diagnostics).toEqual([]);
    const ir = result.ir!;
    expect(ir.uses).toEqual(['action-sounds']);
    expect(ir.entities.find((e) => e.id === 'refectory')!.exits[0].audible).toBe(true);
    expect(ir.entities.find((e) => e.id === 'cloister')!.exits[0]).not.toHaveProperty('audible');
    expect(ir.entities.find((e) => e.id === 'hound')!.traits.map((t) => t.name)).toContain('acute-hearing');
  });
});

describe('`, audible` on an exit', () => {
  it('marks a single exit, and an exit without it is unmarked', () => {
    const [marked, plain] = hallExits(house({ hall: '  north to the Study, audible\n  up to the Attic\n' }));
    expect(marked.audible).toBe(true);
    expect(marked).not.toHaveProperty('oneWay');
    expect(plain).not.toHaveProperty('audible');
  });

  it.each(['one-way, audible', 'audible, one-way'])('goes with one-way in either order: `, %s`', (marks) => {
    const [exit] = hallExits(house({ hall: `  north to the Study, ${marks}\n` }));
    expect(exit).toMatchObject({ audible: true, oneWay: true });
  });

  it('stands after a door and before `while`', () => {
    const [exit] = hallExits(house({
      hall: '  north to the Study through the oak door, audible while the monk is in the Hall\n',
      extra: 'create the oak door\n  a door, singular\n  openable\n\n  An oak door.\n\n',
    }));
    expect(exit).toMatchObject({ audible: true, via: 'oak-door' });
    expect(exit.condition).toBeDefined();
  });

  it('stands before `admits`', () => {
    const [exit] = hallExits(house({ hall: '  north to the Study, audible admits pushing\n' }));
    expect(exit).toMatchObject({ audible: true, admits: ['pushing'] });
  });

  it.each([
    ['audible', { audible: true }],
    ['one-way, audible', { audible: true, oneWay: true }],
    ['audible, one-way', { audible: true, oneWay: true }],
  ])('marks every exit on an `exits, %s:` line', (marks, expected) => {
    const exits = hallExits(house({ hall: `  exits, ${marks}: north to the Study, up to the Attic\n` }));
    expect(exits).toHaveLength(2);
    for (const exit of exits) expect(exit).toMatchObject(expected);
  });

  it('marks every exit in an `exits, audible` table, beside a plain table', () => {
    const ir = compiled(house({
      region: '\n  exits, audible\n    the Hall: north to the Study\n\n  exits\n    the Hall: up to the Attic\n',
    }));
    const [north, up] = ir.entities.find((e) => e.id === 'hall')!.exits;
    expect(north.audible).toBe(true);
    expect(up).not.toHaveProperty('audible');
  });

  it('marks a passage by a line in its block', () => {
    const [exit] = hallExits(house({ hall: '  passage to the Attic\n    grammar\n      climb the rope\n    audible\n  end passage\n' }));
    expect(exit).toMatchObject({ audible: true, passage: expect.arrayContaining(['climb the rope']) });
  });

  it.each([
    ['twice on one exit', { hall: '  north to the Study, audible, audible\n' }, 'parse.exit-trailing'],
    ['on one exit of an `exits:` line', { hall: '  exits: north to the Study, audible, up to the Attic\n' }, 'parse.exits-line-audible'],
    ['on one exit of a table row', { region: '\n  exits\n    the Hall: north to the Study, audible\n' }, 'parse.exit-row-audible'],
    ['on a passage head', { hall: '  passage to the Attic, audible\n    grammar\n      climb the rope\n  end passage\n' }, 'parse.exit-trailing'],
    ['twice in a passage block', { hall: '  passage to the Attic\n    grammar\n      climb the rope\n    audible\n    audible\n  end passage\n' }, 'parse.passage-line-duplicate'],
    ['on two tables of one head', { region: '\n  exits, audible\n    the Hall: north to the Study\n\n  exits, audible\n    the Study: up to the Attic\n' }, 'analysis.exit-table-duplicate'],
  ])('is refused %s', (_what, parts, code) => {
    expect(errorsOf(house(parts))).toEqual([code]);
  });

  it('is refused on an exit `to outside`', () => {
    expect(errorsOf(house({ hall: '  out to outside, audible\n' }))).toContain('analysis.audible-outside');
    expect(errorsOf(house({ hall: '  out to outside\n' }))).not.toContain('analysis.audible-outside');
  });
});

describe('`acute-hearing`', () => {
  const person = (traits: string, body = '') => house({ extra: `create the hound\n  a person, ${traits}\n  in the Study\n\n  A hound.\n${body}\n` });
  const reaction = '\n  after hearing the knock\n    phrase pricks-up\n  end after\n\ndefine phrase pricks-up\n  Its ears prick up.\nend phrase\n';

  it('makes a person a hearer without `listener`', () => {
    const ir = compiled(person('acute-hearing', reaction));
    expect(ir.entities.find((e) => e.id === 'hound')!.traits.map((t) => t.name)).toEqual(['acute-hearing']);
  });

  it('leaves everyone else refused a reaction to a sound', () => {
    expect(errorsOf(person('proper', reaction))).toEqual(['analysis.hearing-not-listener']);
  });

  it('is for people only', () => {
    expect(errorsOf(house({ extra: 'create the horn\n  a thing, singular, acute-hearing\n  in the Study\n\n  A horn.\n\n' })))
      .toEqual(['analysis.acute-hearing-not-person']);
  });

  it('takes no `while`', () => {
    expect(errorsOf(person('acute-hearing while the monk is in the Hall'))).toEqual(['analysis.conditional-composition-unsupported']);
  });
});

describe('`use action-sounds`', () => {
  it('is admitted, and takes no body', () => {
    expect(compiled(house({ header: '  use action-sounds\n' })).uses).toEqual(['action-sounds']);
    expect(errorsOf(house({ header: '  use action-sounds\n    loud\n' }))).toEqual(['parse.use-body']);
  });

  it('leaves an unknown name refused', () => {
    expect(errorsOf(house({ header: '  use action-sound\n' }))).toEqual(['analysis.unknown-extension']);
  });
});

describe('`can hear`', () => {
  const when = (condition: string) => house({
    extra: `define phrase heard\n  Heard.\nend phrase\n\ncreate the clock\n  a thing, singular\n  in the Study\n\n  A clock.\n\n  on every turn while ${condition}\n    phrase heard\n  end on\n\n`,
  });

  it('lowers to its own predicate', () => {
    const clause = compiled(when('the monk can hear the clock')).entities.find((e) => e.id === 'clock')!.onClauses[0];
    expect(clause.condition).toMatchObject({
      kind: 'predicate',
      pred: 'can-hear',
      negated: false,
      subject: { kind: 'entity', id: 'monk' },
      object: { kind: 'entity', id: 'clock' },
    });
  });

  it('leaves another word after `can` refused, and names the three it takes', () => {
    const errors = compile(when('the monk can smell the clock')).diagnostics.filter((d) => d.severity === 'error');
    expect(errors[0].code).toBe('parse.predicate-can');
    expect(errors[0].message).toBe('Expected `see`, `reach` or `hear` after `can`.');
  });
});
