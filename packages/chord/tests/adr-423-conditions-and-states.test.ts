/**
 * adr-423-conditions-and-states.test.ts — ADR-423 changes 11, 12, 13, 14, 16
 * and 39 as the compiler reads them: state groups and their names, `are`,
 * `not` where English puts it, a machine asked its state, and the word a
 * place takes. Real parser and analyzer.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/chord`.
 */
import { describe, expect, it } from 'vitest';
import { compile } from '../src/index';
import { compileClaims } from '../src/claims';
import { claimCone } from '../src/claims-cone';

interface Parts { header?: string; top?: string; clerk?: string; does?: string; room?: string }

const story = ({ header = '', top = '', clerk = '', does = '', room = '' }: Parts = {}) => `story
  title: T
  authors:
    N
  id: t
  story-version: 0.0.1
${header}
${top}
create the Office
  a room

  An office.
${room}
define machine the start sequence
  role starter is the starter button
  starts idle

  state idle
    when pushing the starter: flowing

  state flowing
    when pushing the starter: idle

create a starter button
  a thing, singular, pushable
  in the Office

create a high bench
  a supporter, singular
  in the Office

create a drawer
  a container, singular
  in the Office

create a cart
  a vehicle, singular
  movement: streets
  carries: on
  drive: player
  commands: compass
  in the Office

create a lamp
  a thing, singular
  on the high bench

create some ledgers
  a thing, plural
  in the Office
  states: uncounted, counted

create the clerk
  a person
  in the Office
  comfort states: hungry, fed
  honesty states: silent, confessed
${clerk}
  on the player touching
    phrase done
${does}
create Alex
  a person
  playable
  starts in the Office

before the game starts
  change the player to Alex

define phrase done
  Done.
`;

const found = (parts: Parts) => compile(story(parts)).diagnostics.filter((d) => d.severity === 'error');
const codes = (parts: Parts) => found(parts).map((d) => d.code);
const does = (line: string) => ({ does: `    ${line}\n` });
const ir = (parts: Parts) => {
  const result = compile(story(parts));
  expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return result.ir!;
};
const bodyOf = (parts: Parts) => ir(parts).entities.find((e) => e.id === 'clerk')!.onClauses[0].body;
const condition = (text: string) => {
  const [, second] = bodyOf(does(`phrase done when ${text}`));
  return second.kind === 'phrase' ? second.stmtWhen : undefined;
};

describe('each `states` line is a fact of its own (change 13)', () => {
  it('a thing keeps its groups apart, by name', () => {
    expect(ir({}).entities.find((e) => e.id === 'clerk')!.stateGroups).toEqual([
      { name: 'comfort', states: ['hungry', 'fed'], reversible: false },
      { name: 'honesty', states: ['silent', 'confessed'], reversible: false },
    ]);
  });

  it('one line needs no name, and two without names are both refused', () => {
    expect(codes({})).toEqual([]);
    expect(codes({ clerk: '  states: awake, asleep\n' })).toEqual(['analysis.states-unnamed']);
    expect(codes({ header: '  states: dawn, dusk\n  states: calm, stormy' })).toEqual(['analysis.states-unnamed', 'analysis.states-unnamed']);
  });

  it('a trait\'s line always has a name, and a thing\'s own line needs one beside it', () => {
    expect(codes({ top: 'define trait wound\n  states: slack, tight\n' })).toEqual(['analysis.states-unnamed']);
    const toy = 'define trait wound\n  spring states: slack, tight\n\ncreate a toy\n  a thing, singular, wound\n  in the Office\n';
    expect(codes({ top: `${toy}  states: whole, dented\n` })).toEqual(['analysis.states-unnamed']);
    expect(codes({ top: `${toy}  body states: whole, dented\n` })).toEqual([]);
  });

  it('refuses two groups of one name, and a name that already reads something else', () => {
    expect(codes({ clerk: '  comfort states: warm, cold\n' })).toEqual(['analysis.state-group-collision']);
    expect(codes({ clerk: '  counter comfort\n' })).toEqual(['analysis.state-group-name']);
    expect(codes({ clerk: '  mood states: merry, glum\n' })).toEqual(['analysis.state-group-name']);
  });

  it('`change` names the group, or finds it by the word', () => {
    expect(bodyOf(does("change the clerk's honesty to confessed"))[1]).toMatchObject({ kind: 'change', entity: { kind: 'entity', id: 'clerk' }, state: 'confessed', group: 'honesty' });
    expect(bodyOf(does('change the clerk to fed'))[1]).toMatchObject({ kind: 'change', state: 'fed', group: 'comfort' });
  });

  it('refuses a state the named group does not have, and a group there is not', () => {
    expect(codes(does("change the clerk's honesty to fed"))).toEqual(['analysis.undeclared-state']);
    expect(codes(does("change the clerk's temper to fed"))).toEqual(['analysis.unknown-state-group']);
    expect(codes(does("phrase done when the clerk's honesty is fed"))).toEqual(['analysis.undeclared-state']);
  });

  it('refuses a bare word that two groups have, and shows both forms', () => {
    const both = { clerk: '  pay states: owed, fed\n' };
    for (const line of ['change the clerk to fed', 'phrase done when the clerk is fed']) {
      const [error, ...rest] = found({ ...both, ...does(line) });
      expect(rest).toEqual([]);
      expect(error.code).toBe('analysis.ambiguous-state');
      expect(error.message).toContain("`the clerk's comfort` or `the clerk's pay`".replace(/the clerk/g, 'clerk'));
    }
    expect(codes({ ...both, ...does("phrase done when the clerk's pay is fed") })).toEqual([]);
  });

  it('`select on` a thing with two groups is refused, and on one of them is read', () => {
    const arms = '\n      when silent\n        phrase done\n      when confessed\n        phrase done';
    expect(codes(does(`select on the clerk${arms}`))).toContain('analysis.ambiguous-state');
    expect(bodyOf(does(`select on the clerk's honesty${arms}`))[1]).toMatchObject({ kind: 'select-on', subject: { kind: 'state', base: { kind: 'entity', id: 'clerk' }, group: 'honesty' } });
  });

  it('the story has groups by the same rules', () => {
    const header = '  hour states: dawn, dusk\n  weather states: calm, stormy';
    expect(bodyOf({ header, ...does("change the story's weather to stormy") })[1]).toMatchObject({ kind: 'change', entity: { kind: 'story' }, state: 'stormy', group: 'weather' });
    const [, second] = bodyOf({ header, ...does("phrase done when the story's weather is stormy") });
    expect(second).toMatchObject({ stmtWhen: { kind: 'story-state', state: 'stormy', group: 'weather' } });
  });

  it('two states of one group never both hold, and states of two groups may', () => {
    const rows = (a: string, b: string) => `\ndefine topics for the clerk\n  about "pay":\n    phrase done when ${a}\n    phrase other when ${b}\n\ndefine phrase other\n  Other.\n\n`;
    const overlap = (a: string, b: string) => codes({ does: rows(a, b) }).includes('analysis.phrase-overlap');
    expect(overlap('the clerk is hungry', 'the clerk is fed')).toBe(false);
    expect(overlap("the clerk's honesty is silent", "the clerk's honesty is confessed")).toBe(false);
    expect(overlap('the clerk is fed', 'the clerk is confessed')).toBe(true);
    // The bare word and the group's name are one test.
    expect(overlap('the clerk is silent', "the clerk's honesty is confessed")).toBe(false);
  });

  it('a bare word in two of the story\'s groups is refused wherever it is asked', () => {
    const header = '  sea states: calm, rough\n  town states: uneasy, calm';
    for (const text of ['calm', 'the story is calm']) expect(codes({ header, ...does(`phrase done when ${text}`) })).toEqual(['analysis.ambiguous-state']);
    expect(codes({ header, ...does("phrase done when the story's sea is calm") })).toEqual([]);
  });

  it('a thing known only in play may not have the bare word in two groups, asked or changed', () => {
    const top = 'define condition odd: it is a thing\n\ncreate a cat\n  a thing, singular\n  in the Office\n  meal states: hungry, eaten\n  day states: eaten, sour\n';
    for (const line of ['change the match to eaten', 'phrase done when the match is eaten']) expect(codes({ top, ...does(`each odd\n      ${line}`) })).toEqual(['analysis.ambiguous-state']);
    expect(codes({ top, ...does("each odd\n      phrase done when the match's meal is eaten") })).toEqual([]);
  });

  it('a chapter and a sequence that wait for a state name its group', () => {
    const wait = ir({ header: '  use chapters\n  hour states: dawn, dusk', top: 'define chapters\n  first - I\n    begins when the game starts\n  second - II\n    begins when the clerk becomes confessed\n  third - III\n    begins when the story becomes dusk\n\ndefine sequence reckoning\n  when the clerk\'s comfort becomes fed\n    phrase done\n' });
    expect(wait.chapters?.map((c) => c.trigger)).toMatchObject([{ kind: 'game-starts' }, { kind: 'becomes', owner: 'clerk', state: 'confessed', group: 'honesty' }, { kind: 'becomes', owner: 'story', state: 'dusk', group: 'hour' }]);
    expect(wait.sequences[0].steps[0].anchor).toEqual({ owner: 'clerk', state: 'fed', group: 'comfort' });
  });

  it('`select on the story` reads its one group, and is refused with two', () => {
    const arms = '\n      when dawn\n        phrase done\n      when dusk\n        phrase done';
    expect(codes({ header: '  states: dawn, dusk', ...does(`select on the story${arms}`) })).toEqual([]);
    expect(codes({ header: '  hour states: dawn, dusk\n  sea states: calm, rough', ...does(`select on the story${arms}`) })).toContain('analysis.ambiguous-state');
  });

  it('a group may not take the name of a field its thing gets from a trait', () => {
    expect(codes({ top: 'define trait wound\n  data\n    spring: number, starts 3\n\ncreate a toy\n  a thing, singular, wound\n  in the Office\n  spring states: slack, tight\n' })).toEqual(['analysis.state-group-name']);
  });

  it('`its <group>` in a trait needs the group on every thing that carries it', () => {
    const carriers = (dog: string) => `define trait watchful\n  on the player waking while its truth is loud\n    phrase done\n\ncreate a cat\n  a thing, singular, watchful\n  in the Office\n  truth states: silent, loud\n\ncreate a dog\n  a thing, singular, watchful\n  in the Office\n${dog}`;
    expect(codes({ top: carriers('') })).toEqual(['analysis.unknown-state-group']);
    expect(codes({ top: carriers('  truth states: mute, loud\n') })).toEqual([]);
  });

  it('a thing whose own name has an `\'s` is changed by that name, short or whole', () => {
    const top = "create the clerk's felt hat\n  a thing, singular\n  in the Office\n  states: clean, dirty\n";
    for (const name of ["the clerk's felt hat", "the clerk's hat"]) expect(bodyOf({ top, ...does(`change ${name} to dirty`) })[1]).toMatchObject({ kind: 'change', entity: { kind: 'entity', id: "clerk's-felt-hat" }, state: 'dirty' });
  });

  it('a settable thing has one dial', () => {
    const dial = (lines: string) => ({ top: `create a dial\n  a thing, singular, settable\n  in the Office\n${lines}\n` });
    expect(codes(dial('  reading states, reversible: low, high\n  wear states: new, worn-out'))).toEqual([]);
    expect(codes(dial('  reading states, reversible: low, high\n  wear states, reversible: new, worn-out'))).toEqual(['analysis.settable-two-dials']);
    const set = (word: string) => codes(dial(`  reading states, reversible: low, high\n  wear states: new, worn-out\n\n  on the player setting to ${word}\n    phrase done`));
    expect(set('high')).toEqual([]);
    expect(set('worn-out')).toEqual(['analysis.setting-tail-unknown']);
  });

  it('a sentence of prose that says `states:` stays prose', () => {
    expect(codes({ room: '\n  Two states: war and peace.\n' })).toEqual([]);
  });
});

describe('what a state is called (change 14)', () => {
  it('a word and its opposite are allowed; true, yes and the platform\'s pairs are not', () => {
    expect(codes({ clerk: '  match states: unmatched, matched\n' })).toEqual([]);
    expect(codes({ clerk: '  match states: true, sure\n' })).toEqual(['analysis.boolean-state']);
    expect(codes({ clerk: '  match states: open, closed\n' })).toEqual(['analysis.shadow-state']);
  });
});

describe('`are` and `do` for a plural thing (change 11)', () => {
  it('reads the same as `is`, which still works', () => {
    expect(condition('the ledgers are counted')).toEqual(condition('the ledgers is counted'));
    expect(condition('the ledgers are not counted')).toEqual(condition('the ledgers is not counted'));
    expect(condition('the ledgers are in the drawer')).toEqual(condition('the ledgers is in the drawer'));
  });

  it('is refused for a singular thing', () => {
    const [error] = found(does('phrase done when the lamp are in the drawer'));
    expect(error.code).toBe('analysis.plural-word');
    expect(codes(does('phrase done when the clerk do not have the lamp'))).toEqual(['analysis.plural-word']);
    expect(codes(does('phrase done when the ledgers do not have the lamp'))).toEqual([]);
  });
});

describe('`not` where English puts it (change 12)', () => {
  it.each([
    ['the clerk has not seen the lamp', 'not the clerk has seen the lamp'],
    ['the clerk has not examined the lamp', 'not the clerk has examined the lamp'],
    ['the clerk does not have the lamp', 'not the clerk has the lamp'],
    ['the clerk does not hold the lamp', 'not the clerk holds the lamp'],
    ['the clerk does not wear the lamp', 'not the clerk wears the lamp'],
    ['the clerk does not know the murder', 'not the clerk knows the murder'],
    ['the clerk does not remember the lamp', 'not the clerk remembers the lamp'],
    ['the clerk cannot see the lamp', 'not the clerk can see the lamp'],
    ['the clerk cannot reach the lamp', 'not the clerk can reach the lamp'],
    ['the clerk cannot hear the lamp', 'not the clerk can hear the lamp'],
  ])('`%s` is `%s`', (written, before) => {
    expect(condition(written)).toEqual(condition(before));
    expect(condition(written)).toMatchObject({ kind: 'not' });
  });

  it('joins with `and`, and refuses a verb it does not take', () => {
    expect(condition('the clerk does not have the lamp and the clerk is fed')).toMatchObject({ kind: 'and', operands: [{ kind: 'not' }, { pred: 'is' }] });
    expect(codes(does('phrase done when the clerk does not juggle the lamp'))).toContain('parse.predicate-does-not');
  });
});

describe('a machine is asked its state (change 16)', () => {
  it('by its name, with or without its article', () => {
    const asked = { kind: 'predicate', pred: 'is', negated: false, subject: { kind: 'machine', name: 'the start sequence' }, object: { kind: 'symbol', name: 'flowing' } };
    expect(condition('the start sequence is flowing')).toEqual(asked);
    expect(condition('start sequence is flowing')).toEqual(asked);
  });

  it('refuses a word that is no state of it, and can be selected on', () => {
    expect(codes(does('phrase done when the start sequence is frozen'))).toEqual(['analysis.undeclared-state']);
    expect(codes(does('select on the start sequence\n      when idle\n        phrase done\n      when flowing\n        phrase done'))).toEqual([]);
  });
});

describe('the word a place takes (change 39)', () => {
  it('`on` for a surface and a vehicle that carries on it, `in` for the rest', () => {
    for (const text of ['the lamp is on the high bench', 'the player is on the cart', 'the lamp is in the drawer', 'the lamp is in the Office', 'the lamp is not on the high bench']) expect(codes(does(`phrase done when ${text}`))).toEqual([]);
  });

  it.each([
    ['the lamp is in the high bench', 'is on high bench'],
    ['the player is in the cart', 'is on cart'],
    ['the lamp is on the drawer', 'is in drawer'],
    ['the lamp is on the Office', 'is in office'],
  ])('refuses `%s`, and says what to write', (text, instead) => {
    const errors = found(does(`phrase done when ${text}`));
    expect(errors.map((e) => e.code)).toEqual(['analysis.place-word']);
    expect(errors[0].message).toContain(instead);
  });
});

describe('the claims walk follows each group by itself (change 13)', () => {
  const bell = (group: string, state: string) => `create a brass bell\n  a thing, singular\n  in the Office\n\n  on the player touching\n    change the clerk's ${group} to ${state}\n    phrase done\n`;
  const inert = (top: string) => claimCone(ir({ top }), { name: 'owned up', state: { entity: 'clerk', value: 'confessed', group: 'honesty' } }, { rooms: ['office'], things: ['brass-bell'], verbs: ['touch'] }).inert;

  it('a rule about his comfort bears nothing on a claim about his honesty', () => {
    expect(inert(bell('comfort', 'fed'))).toEqual(['brass-bell']);
    expect(inert(bell('honesty', 'confessed'))).toEqual([]);
  });
});

describe('a claim names a group', () => {
  const claimed = (line: string) => compileClaims(story(), `claims\n  needs rooms: the Office\n  needs things: the clerk\n  needs verbs: touch\n\n  claim the clerk owned up\n    ${line}\n`);
  it('lowers the named group, and the bare word to its group', () => {
    expect(claimed("the clerk's honesty is confessed").claims?.claims[0]).toMatchObject({ state: { entity: 'clerk', value: 'confessed', group: 'honesty' } });
    expect(claimed('the clerk is fed').claims?.claims[0]).toMatchObject({ state: { entity: 'clerk', value: 'fed', group: 'comfort' } });
  });
  it('refuses a group there is not, a word the group does not have, and the wrong word for a place', () => {
    const refused = (line: string) => claimed(line).diagnostics.filter((d) => d.severity === 'error').map((d) => d.code);
    expect(refused("the clerk's temper is calm")).toEqual(['claims.state-unknown']);
    expect(refused("the clerk's honesty is fed")).toEqual(['claims.state-unknown']);
    expect(refused('the lamp is in the high bench')).toEqual(['claims.place-word']);
    expect(refused('the lamp is on the drawer')).toEqual(['claims.place-word']);
  });
});
