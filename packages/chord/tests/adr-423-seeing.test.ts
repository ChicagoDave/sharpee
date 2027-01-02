/**
 * adr-423-seeing.test.ts — ADR-423 D12 as the compiler reads it: a feeling
 * with a `while`, `after seeing <person> <act>`, and `makes them <feeling>
 * <target>` in an influence. Real parser and analyzer.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/chord`.
 */
import { describe, expect, it } from 'vitest';
import { compile } from '../src/index';

interface Parts { ann?: string; bell?: string; top?: string; alex?: string; annKind?: string }

const story = ({ ann = '', bell = '', top = '', alex = '' }: Parts) => `story
  title: T
  authors:
    N
  id: t
  story-version: 0.0.1
${top}
create the Hall
  a room

  A hall.

create Ann
  a person
  in the Hall
  mood calm
${ann}

create Bea
  a person
  in the Hall
  mood calm

create a bell
  a thing, singular
  in the Hall
  states, reversible: quiet, loud
${bell}

create a coin
  a thing, singular
  in the Hall

create Alex
  a person
  playable
  starts in the Hall
${alex}

before the game starts
  change the player to Alex

define phrases en-US
  done:
    Done.
`;

const errorsOf = (parts: Parts): string[] => compile(story(parts)).diagnostics.filter((d) => d.severity === 'error').map((d) => d.code);
const entityOf = (parts: Parts, id = 'ann') => {
  const { ir, diagnostics } = compile(story(parts));
  expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return ir!.entities.find((entity) => entity.id === id)!;
};
const clause = (head: string, body = 'phrase done'): string => `\n  ${head}\n    ${body}\n`;

describe('a feeling with a `while`', () => {
  it('keeps its condition, and may stand beside the same feeling', () => {
    const { character } = entityOf({ ann: '  likes Bea\n  strongly likes Bea while the bell is loud\n  is wary of the bell while the bell is loud\n' });
    expect(character!.feels.map((one) => [one.feeling, one.strength, one.while?.kind])).toEqual([
      ['likes', undefined, undefined], ['likes', 'very', 'predicate'], ['wary of', undefined, 'predicate'],
    ]);
  });

  it('refuses neutral, and the same plain line twice', () => {
    expect(errorsOf({ ann: '  is neutral toward Bea while the bell is loud\n' })).toEqual(['analysis.neutral-while']);
    expect(errorsOf({ ann: '  likes Bea while the bell is loud\n  likes Bea\n  likes Bea\n' })).toEqual(['analysis.feeling-duplicate']);
  });

  it('refuses feelings that wait on each other, and not one that waits on another', () => {
    const circle = 'analysis.feeling-circle';
    expect(errorsOf({ ann: '  likes Bea while Ann likes Bea\n' })).toEqual([circle]);
    expect(errorsOf({ ann: '  likes Bea while Ann is not wary of the bell\n  is wary of the bell while Ann likes Bea\n' })).toEqual([circle, circle]);
    expect(errorsOf({ ann: '  likes Bea while Ann is neutral toward Bea\n' })).toEqual([circle]);
    expect(errorsOf({ ann: '  likes Bea while fond\n', top: '\ndefine condition fond: Ann likes Bea\n' })).toEqual([circle]);
    expect(errorsOf({ ann: '  likes Bea while Ann is wary of the bell\n  is wary of the bell while the bell is loud\n' })).toEqual([]);
  });
});

describe('`makes them <feeling> <target>`', () => {
  const influence = (...lines: string[]): string => `\n  influence gloom, passive, room\n${lines.map((line) => `    ${line}\n`).join('')}`;

  it('keeps each feeling with its strength, beside the other effects', () => {
    const { character } = entityOf({ ann: influence('makes mood sad', 'makes them dislike Ann', 'makes them very wary of the bell') });
    expect(character!.influences[0]).toMatchObject({
      effect: { mood: 'sad' },
      feelings: [{ feeling: 'dislikes', target: { kind: 'entity', id: 'ann' } }, { feeling: 'wary of', strength: 'very', target: { kind: 'entity', id: 'bell' } }],
    });
  });

  it('refuses neutral, a word that is no feeling, the same twice, and a `while` of its own', () => {
    expect(errorsOf({ ann: influence('makes them neutral toward Bea') })).toEqual(['analysis.influence-neutral']);
    expect(errorsOf({ ann: influence('makes them sad') })).toEqual(['parse.influence-feeling']);
    expect(errorsOf({ ann: influence('makes them like Bea', 'makes them strongly like Bea') })).toEqual(['analysis.influence-effect-duplicate']);
    expect(errorsOf({ ann: influence('makes them like Bea while the bell is loud') })).toEqual(['parse.influence-feeling-trailing']);
  });
});

describe('`after seeing <person> <act>`', () => {
  const seen = (head: string, parts: Parts = {}) => entityOf({ ...parts, ann: clause(`after seeing ${head}`) }).onClauses.map(({ action, actor, seen: act, routing }) => ({ action, actor, routing, ...act }));

  it('keeps who acts, the act and the things in the order they are typed', () => {
    const base = { action: 'seeing', routing: null };
    const anyone = { kind: 'slot', name: 'actor' };
    expect(seen('anyone taking the coin')).toEqual([{ ...base, actor: anyone, act: 'taking', things: ['coin'] }]);
    expect(seen('Bea giving anything to the player')).toEqual([{ ...base, actor: { kind: 'entity', id: 'bea' }, act: 'giving', things: [null, 'player'] }]);
    expect(seen('the player putting the coin in the bell')).toEqual([{ ...base, actor: { kind: 'player' }, act: 'inserting', things: ['coin', 'bell'] }]);
    expect(seen('anyone looking under the bell')).toEqual([{ ...base, actor: anyone, act: 'looking_under', things: ['bell'] }]);
    expect(seen('Bea going')).toEqual([{ ...base, actor: { kind: 'entity', id: 'bea' }, act: 'going', things: [] }]);
    expect(seen('anyone taking or dropping the coin').map(({ act }) => act)).toEqual(['taking', 'dropping']);
  });

  it('reads a verb of the story\'s own, with its two things', () => {
    const top = '\ndefine action gluing\n  grammar\n    glue the item on the target\n\n  on anyone gluing\n    phrase done\n';
    expect(seen('Bea gluing the coin on the bell', { top })[0]).toMatchObject({ act: 'gluing', things: ['coin', 'bell'], seats: [{ first: 'item', second: 'target' }] });
  });

  it('gives each clause an id by what it is about', () => {
    const ann = clause('after seeing anyone taking the coin') + clause('after seeing Bea taking the bell');
    expect(entityOf({ ann }).onClauses.map((one) => one.id)).toEqual(['ann.after-seeing-taking-by-anyone-with-coin', 'ann.after-seeing-taking-by-bea-with-bell']);
  });

  it('names the one who acts, in the `while` and the body, whoever the head names', () => {
    for (const who of ['anyone', 'Bea']) {
      expect(errorsOf({ ann: clause(`after seeing ${who} taking the coin while the one who acts has the bell`, 'make Ann dislike the one who acts') }), who).toEqual([]);
    }
  });

  it('two that can fit one act each need a `while`, and two that cannot do not', () => {
    const needs = 'analysis.clause-needs-while';
    const two = (first: string, second: string) => errorsOf({ ann: clause(`after seeing ${first}`) + clause(`after seeing ${second}`) });
    expect(two('anyone taking the coin', 'Bea taking anything')).toEqual([needs, needs]);
    expect(two('anyone taking the coin', 'anyone taking')).toEqual([needs, needs]);
    expect(two('anyone taking the coin', 'anyone taking the bell')).toEqual([]);
    expect(two('Bea taking the coin', 'the player taking the coin')).toEqual([]);
    expect(two('anyone taking the coin', 'anyone dropping the coin')).toEqual([]);
  });

  it('refuses what cannot be seen, and a place where nobody sees', () => {
    const refused = (head: string, parts: Parts = {}) => errorsOf({ ...parts, ann: clause(head) });
    expect(refused('on seeing anyone taking the coin')).toEqual(['analysis.seeing-after-only']);
    expect(refused('after seeing taking the coin')).toEqual(['analysis.seeing-needs-actor']);
    expect(refused('after seeing Ann taking the coin')).toEqual(['analysis.seeing-self']);
    expect(refused('after seeing the bell taking the coin')).toEqual(['analysis.head-actor']);
    expect(refused('after seeing anyone juggling the coin')).toEqual(['analysis.seeing-unknown-act']);
    expect(refused('after seeing anyone taking the crown')).toEqual(['analysis.seeing-unknown-thing']);
    expect(refused('after seeing anyone asking Bea about the coin')).toEqual(['analysis.seeing-subject']);
    expect(refused('after seeing anyone taking the coin, before sly')).toContain('analysis.seeing-order');
    expect(refused('after seeing anyone setting the bell to loud')).toEqual(['analysis.seeing-value']);
    expect(errorsOf({ top: '\ndefine trait sly\n  after seeing anyone taking\n    phrase done\n' })).toContain('analysis.seeing-not-person');
    expect(errorsOf({ bell: clause('after seeing anyone taking the coin') })).toEqual(['analysis.seeing-not-person']);
    expect(errorsOf({ alex: clause('after seeing the player taking the coin') })).toEqual(['analysis.seeing-self']);
  });

  it('`seeing` and `hearing` cannot name an action', () => {
    for (const name of ['seeing', 'hearing']) {
      expect(errorsOf({ top: `\ndefine action ${name}\n  grammar\n    spy the item\n\n  on anyone ${name}\n    phrase done\n` }), name).toContain('analysis.action-name-reserved');
    }
  });
});
