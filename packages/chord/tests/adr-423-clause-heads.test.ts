/**
 * adr-423-clause-heads.test.ts — what the compiler reads and refuses in a
 * clause's head (ADR-423 changes 5, 6, 7a and 10) and a score's plain name
 * (change 35).
 *
 * Behavior Statement — reading a head
 *   DOES: lowers who acts, each act by its id, and the things named, with the
 *         grammar slot each fills in a story's own act.
 *   WHEN: the head is the command as the player types it.
 *   REJECTS WHEN: an act has an underscore, `the one who acts` stands where
 *                 the head says who acts, two clauses can fit one command and
 *                 one has no `while`, or a score has two owners.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/chord`.
 */
import { describe, expect, it } from 'vitest';
import { compile } from '../src';

const story = (lamp: string, rest = '') => `story
  title: T
  authors:
    N
  id: t
  story-version: 0.0.1
  use scoring

create the Yard
  a room

  A yard.

create an old lamp
  a thing, singular, switchable
  in the Yard

  A lamp.

${lamp}
create a bucket
  a thing, singular
  in the Yard

  A bucket.

create Sorting King
  a person
  in the Yard

  A man.

create Ann
  a person, playable
  in the Yard

  You.

before the game starts
  change the player to Ann

define action pouring
  grammar
    pour the source into the target
    fill the target with the source
  phrase said

define action saying grace
  grammar
    say grace

define phrases en-US
  said:
    Said.

${rest}`;

const lampClauses = (lamp: string, rest = '') => {
  const result = compile(story(lamp, rest));
  const errors = result.diagnostics.filter((d) => d.severity === 'error').map((d) => `${d.code}: ${d.message}`);
  if (errors.length > 0) throw new Error(errors.join('\n'));
  return result.ir.entities.find((e) => e.id === 'old-lamp')!.onClauses;
};
const codes = (lamp: string, rest = '') => compile(story(lamp, rest)).diagnostics.filter((d) => d.severity === 'error').map((d) => d.code);
const clause = (head: string) => `  ${head}\n    phrase said\n`;

describe('acts of two words', () => {
  it.each([
    ['on the player switching on', 'switching_on'],
    ['on the player switching off the old lamp', 'switching_off'],
    ['on the player switching the old lamp on', 'switching_on'],
    ['on the player looking under', 'looking_under'],
    ['on the player looking under the old lamp', 'looking_under'],
    ['on the player saying grace', 'saying_grace'],
  ])('`%s` is %s', (head, action) => {
    expect(lampClauses(clause(head))).toMatchObject([{ action }]);
  });

  it('are listed as one-word acts are', () => {
    expect(lampClauses(clause('on the player switching on, switching off or touching the old lamp')).map((c) => c.action)).toEqual(['switching_on', 'switching_off', 'touching']);
  });

  it('are a machine\'s trigger too', () => {
    const machine = 'define machine light\n  starts dark\n\n  state dark\n    when switching on the old lamp: bright\n\n  state bright\n';
    expect(compile(story('', machine)).ir.machines[0].states[0].transitions[0].trigger).toEqual({ kind: 'action', action: 'switching_on', target: 'old-lamp' });
  });

  it('are refused with an underscore, in a head, a trigger and an action\'s name', () => {
    expect(codes(clause('on the player switching_on'))).toEqual(['parse.removed-act-underscore']);
    expect(codes('', 'define machine light\n  starts dark\n\n  state dark\n    when switching_on the old lamp: bright\n\n  state bright\n')).toContain('parse.removed-act-underscore');
    expect(codes('', 'define action saying_hello\n  grammar\n    say hello\n  phrase said\n')).toEqual(['parse.removed-act-underscore']);
  });
});

describe('who acts', () => {
  it('a name with a word in "ing" is not taken for the act', () => {
    expect(lampClauses(clause('on Sorting King touching'))).toMatchObject([{ action: 'touching', actor: { kind: 'entity', id: 'sorting-king' } }]);
  });

  it('`anyone` is whoever acts, in the id too, and `the one who acts` and `holding` are asked of them', () => {
    const [anyone] = lampClauses(clause('on anyone touching while the one who acts is in the Yard and holding the bucket'));
    expect(anyone).toMatchObject({ id: 'old-lamp.on-touching-by-anyone', actor: { kind: 'slot', name: 'actor' } });
    expect(JSON.stringify(anyone.condition).match(/"kind":"slot","name":"actor"/g)).toHaveLength(2);
  });

  it('`anyone` stands beside a clause about one person, so each needs its `while`', () => {
    expect(codes(`${clause('on anyone touching')}\n${clause('on the player touching while the bucket is in the Yard')}`)).toEqual(['analysis.clause-needs-while']);
  });

  it('`the one who acts` is refused where the head says who', () => {
    expect(codes(clause('on the player touching while the one who acts is in the Yard'))).toContain('analysis.one-who-acts');
  });

  it('a person\'s own act names no thing', () => {
    expect(codes('', 'define trait careful\n  on taking the bucket\n    refuse said\n')).toEqual(['analysis.head-self-names-thing']);
  });
});

describe('the things of a story\'s own act', () => {
  it('each fills the slot its words give it, in either order of the grammar', () => {
    expect(lampClauses(clause('on the player pouring the bucket into the old lamp'))).toMatchObject([{ counterpart: 'bucket', seats: [{ owner: 'target', other: 'source' }] }]);
    expect(lampClauses(clause('on the player pouring the bucket with the old lamp'))).toMatchObject([{ counterpart: 'bucket', seats: [{ owner: 'source', other: 'target' }] }]);
  });

  it('a second thing that only `extend action` adds may be named', () => {
    const extended = 'define action dusting\n  grammar\n    dust the target\n  phrase said\n\nextend action dusting\n  grammar\n    dust the target with the cloth\n';
    expect(lampClauses(clause('on the player dusting the old lamp with the bucket'), extended)).toMatchObject([{ counterpart: 'bucket', seats: [{ owner: 'target', other: 'cloth' }] }]);
  });

  it('a slot that only a clause naming both things asks for is used', () => {
    const unused = (head: string) => compile(story(clause(head))).diagnostics.filter((d) => d.code === 'analysis.slot-unused').length;
    expect(unused('on the player pouring the bucket into the old lamp')).toBe(0);
    expect(unused('on the player touching')).toBe(1);
  });

  it('a joining word that is not in its grammar is refused, a platform act\'s too', () => {
    expect(codes(clause('on the player putting the bucket under the old lamp'))).toEqual(['analysis.head-counterpart-unknown']);
    expect(codes(clause('on the player pouring the bucket under the old lamp'))).toEqual(['analysis.head-counterpart-unknown']);
  });
});

describe('a platform act with a tool', () => {
  it('may name both', () => {
    expect(lampClauses(clause('after the player cutting the bucket with the old lamp'))).toMatchObject([{ action: 'cutting', counterpart: 'bucket', ownerPlace: 'second' }]);
  });
});

describe('a head that would say less than it seems to', () => {
  it('`anything` alone is refused', () => {
    expect(codes(clause('on the player cutting anything'))).toEqual(['analysis.head-anything-alone']);
  });

  it('a trait\'s own act, when no person carries the trait, is a warning', () => {
    const trait = 'define trait roped\n  on opening\n    refuse said\n\ncreate a crate\n  a thing, singular, roped\n  in the Yard\n\n  A crate.\n';
    expect(compile(story('', trait)).diagnostics.filter((d) => d.code === 'analysis.trait-act-without-person')).toHaveLength(1);
  });
});

describe('a score\'s plain name', () => {
  const award = '  after the player touching\n    award bright-idea\n';
  const owns = (thing: string) => `create ${thing}\n  a thing, singular\n  in the Yard\n  score bright-idea worth 5\n\n  A thing.\n`;

  it('finds the one owner that has it', () => {
    expect(lampClauses(award, owns('a bulb'))[0].body).toMatchObject([{ kind: 'award', expression: ['bulb.bright-idea'] }]);
  });

  it('a trait\'s score counts once for each carrier when a rank is checked', () => {
    const ranked = (carriers: string[]) =>
      compile(story('', `define trait bright\n  score shone worth 5\n\n  after the player touching\n    award shone\n\n${carriers.map((name) => `create a ${name}\n  a thing, singular, bright\n  in the Yard\n\n  A thing.\n\n`).join('')}`).replace('  use scoring\n', '  use scoring\n    rank "Star" at 10\n'))
        .diagnostics.map((d) => d.code);
    expect(ranked(['bulb'])).toContain('analysis.rank-above-max');
    expect(ranked(['bulb', 'fuse'])).not.toContain('analysis.rank-above-max');
  });

  it('is refused when two have it', () => {
    expect(codes(award, `${owns('a bulb')}\n${owns('a fuse')}`)).toEqual(['analysis.score-has-two-owners']);
  });
});
