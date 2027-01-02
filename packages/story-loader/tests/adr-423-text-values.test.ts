/**
 * adr-423-text-values.test.ts — ADR-423 changes 17 and 18 in play, REAL-PATH:
 * real compiler, parser, language layer and engine; no doubles.
 *
 * Behavior Statement — the values a text names
 *   DOES: prints the value in the marker's place, as the world stands when the
 *         line is said; a description reads it when it is described.
 *   WHEN: the braces hold a counter, a thing's counter or field, a trait's own
 *         field, or the name of a value the line passes.
 *   BECAUSE: a text names a value where it stands (R28).
 *   REJECTS WHEN: the name is both a value and a phrase, a line does not pass
 *                 what the text needs, or `number:` stands before a word.
 *
 * Behavior Statement — a thing's own texts
 *   DOES: uses the first text of a name whose `while` holds.
 *   WHEN: the thing has one or more texts of that name.
 *   BECAUSE: a thing's own words may depend on its situation (R29).
 *   REJECTS WHEN: one of several has no `while`, or a plain description stands
 *                 beside them.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/story-loader`.
 */
import { compile } from '@sharpee/chord';
import { describe, expect, it } from 'vitest';
import { bootTurns, messageIdsOf } from './helpers/boot-turns';

const HEAD = `story
  title: The Bank
  authors:
    Test Story
  id: bank
  ifid: 9C2D4B18-77A1-4E0F-9B36-51D0E8F2A6C4
  story-version: 0.0.1

define counter minute starts 40
`;

const PLAYER = `
create Alex
  a person
  playable
  starts in the Bank

  You.

before the game starts
  change the player to Alex
`;

const STORY = `${HEAD}
define trait windable
  data
    winds-needed: number
    maker: entity

  on the player turning
    phrase needs-winding

  phrases en-US
    needs-winding:
      It wants {winds-needed} turns, says {maker}. Cold: {chill}.

create the Bank
  a room

  phrase description while the lamp is not lit:
    Black water, and not a light on it.

  phrase description while the lamp is lit:
    The boats have shadows. It is {minute} past, and the purse has {the purse's pence}.

  phrase detail while the lamp is lit:
    You count {the purse's pence} by its light.

create a lamp
  a thing, singular, light-source, switchable
  in the Bank

create a clock
  a thing, singular, windable with winds-needed 7 and maker the purse
  in the Bank
  counter chill starts 3

create a purse
  a thing, singular
  in the Bank
  counter pence starts 12

  phrase description while the purse's pence is at least 12:
    Full, with {number:the purse's pence words} pence.

  after the player touching
    lower the purse's pence by 1
    phrase pence-left

  on the player taking
    refuse no-eating with what = the purse and why = minute

  after the player smelling
    phrase the-time with hours = 3 and minutes = minute

create a bell
  a thing, singular
  in the Bank

  on the player pushing
    phrase bell-rung

  on the player taking
    refuse bell-rung

  phrase present while the lamp is lit:
    A bell hangs here, worth {the purse's pence} pence.

  phrase present while the lamp is not lit:
    Something hangs here.

  phrase bell-rung while the lamp is lit:
    The bell swings in the light.

  phrase bell-rung while the purse's pence is 11:
    A thin sound.
${PLAYER}
define phrase pence-left
  {the purse's pence} pence left, at {minute} past.

define phrase no-eating
  Not {what}, at {why}.

define phrase the-time
  It is {minutes} past {hours}.
`;

const errorsOf = (source: string): string[] => compile(source).diagnostics.filter((d) => d.severity === 'error').map((d) => d.code);

describe('ADR-423 change 17: a text names a value where it stands', () => {
  it('compiles the whole story clean', () => {
    expect(compile(STORY).diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  });

  it('prints a counter and a thing\'s counter as they are after the clause', async () => {
    const b = await bootTurns(STORY);
    expect((await b.turnText('touch purse')).text).toContain('11 pence left, at 40 past.');
    expect((await b.turnText('touch purse')).text).toContain('10 pence left, at 40 past.');
  });

  it('prints a trait\'s own field and its carrier\'s counter by name (issue 1069)', async () => {
    const b = await bootTurns(STORY);
    expect((await b.turnText('turn clock')).text).toContain('It wants 7 turns, says a purse. Cold: 3.');
  });

  it('prints two passed values joined with `and`, and those of a refusal (faults 25 and 275)', async () => {
    const b = await bootTurns(STORY);
    expect((await b.turnText('smell purse')).text).toContain('It is 40 past 3.');
    expect((await b.turnText('take purse')).text).toContain('Not a purse, at 40.');
  });

  it('reads a value in a description, a detail and a presence line as each is printed', async () => {
    const b = await bootTurns(STORY);
    expect((await b.turnText('examine purse')).text).toContain('Full, with twelve pence.');
    await b.turn('turn on lamp');
    await b.turn('touch purse');
    const { text } = await b.turnText('look');
    expect(text).toContain('It is 40 past, and the purse has 11.');
    expect(text).toContain('You count 11 by its light.');
    expect(text).toContain('A bell hangs here, worth 11 pence.');
  });

  const withText = (text: string, line = 'phrase said'): string => `${HEAD}
create the Bank
  a room

create a purse
  a thing, singular
  in the Bank
  counter pence starts 12

  after the player touching
    ${line}
${PLAYER}
define phrase said
  ${text}

define phrase minute-hand
  Tick.
`;

  it('refuses what it cannot print, each by name', () => {
    expect(errorsOf(withText('{the purse\'s pence}'))).toEqual([]);
    expect(errorsOf(withText('{the purse\'s pense}'))).toContain('analysis.unknown-field');
    expect(errorsOf(withText('{minit}'))).toContain('analysis.unbound-marker');
    expect(errorsOf(withText('{minute}').replace(/minute-hand/, 'minute'))).toContain('analysis.value-or-phrase');
    expect(errorsOf(withText('{a} {b}', 'phrase said with a = 1 with b = 2'))).toContain('parse.second-with');
    expect(errorsOf(withText('{a} {b}', 'phrase said with a = 1\n    phrase said with a = 1 and b = 2'))).toEqual(['analysis.value-not-passed']);
  });

  it('prints the word when `number:` meets one in play (fault 278)', async () => {
    const b = await bootTurns(withText('{number:a}.', 'phrase said with a = "seven"'));
    expect((await b.turnText('touch purse')).text).toContain('seven.');
  });
});

describe('values and own texts, in the places that are not a `phrase` line', () => {
  /** A bank with a lamp, a cat that is out of play, and whatever a test adds. */
  const bank = (more: string, phrases = '', bell = ''): string => `${HEAD}
create the Bank
  a room

  A bank.
${more}
create the Shed
  a room

  A shed.

create a lamp
  a thing, singular, light-source, switchable
  in the Bank

create a cat
  a thing, singular
  in the Shed

  phrase entered while the lamp is lit:
    The cat blinks in the light.

  phrase entered while the lamp is not lit:
    Something soft goes by.

create a purse
  a thing, singular
  in the Bank
  counter pence starts 12

create a bell
  a thing, singular
  in the Bank

  on the player pushing
    move the cat to the Bank
${bell}
${PLAYER}${phrases}`;

  it('narrates an arrival with the text that holds', async () => {
    const b = await bootTurns(bank(''));
    const { text } = await b.turnText('push bell');
    expect(text).toContain('Something soft goes by.');
    expect(text).not.toContain('variants');
  });

  it('prints a value in a blocked way, a heading and a deadly way', async () => {
    const b = await bootTurns(bank(`
  room name:
    Bank at {minute}

  north is blocked: wall
  south is deadly: fall
`, '\ndefine phrase wall\n  A wall, {the purse\'s pence} high.\n\ndefine phrase fall\n  You fall at {minute}.\n'));
    expect((await b.turnText('look')).text).toContain('Bank at 40');
    expect((await b.turnText('north')).text).toContain('A wall, 12 high.');
    expect((await b.turnText('south')).text).toContain('You fall at 40.');
  });

  it('writes a presence line\'s number in words', async () => {
    const b = await bootTurns(bank('', '', '\n  phrase present:\n    A bell worth {number:the purse\'s pence words} hangs here.\n'));
    const { text } = await b.turnText('look');
    expect(text).toContain('A bell worth twelve hangs here.');
  });

  it('gives a phrasebook\'s text what the line passes', async () => {
    const b = await bootTurns(bank('', '\ndefine phrasebook plain\n  said:\n    Book {hours} at {minute}.\n', '\n  on the player touching\n    phrase said with hours = 3\n'));
    expect((await b.turnText('touch bell')).text).toContain('Book 3 at 40.');
  });

  it('refuses, by name, what would print wrongly', () => {
    const wall = '\ndefine phrase wall\n  A wall at {hours}.\n';
    const passes = '\n  on the player touching\n    phrase wall with hours = 3\n';
    expect(errorsOf(bank('\n  north is blocked: wall\n', wall, passes))).toEqual(['analysis.value-not-passed']);
    expect(errorsOf(bank('\n  phrase detail while the lamp is lit:\n    {number:minute words}.\n'))).toEqual(['analysis.number-words-here']);
    expect(errorsOf(bank('', '\noverride message taking-taken\n  Taken at {minute} past.\n'))).toContain('analysis.override-value');
    expect(errorsOf(bank('\n  phrase present while the lamp is lit:\n    Lit.\n\n  phrase present while the lamp is not lit:\n    {The thing} by {You}.\n'))).toContain('analysis.marker-unbindable');
  });

  it('refuses a description with alternatives, and reads a phrase set into one', async () => {
    const shed = (text: string) => bank('').replace('  A shed.\n', text);
    expect(errorsOf(shed('  phrase description:\n    One.\n  or\n    Two.\n'))).toEqual(['analysis.description-variants']);
    const b = await bootTurns(bank('', '\ndefine phrase boats\n  Boats creak.\n').replace('  A bank.\n', '  phrase description while the lamp is not lit:\n    Dark. {boats}\n'));
    expect((await b.turnText('look')).text).toContain('Dark. Boats creak.');
  });

  it('lets a trait pass to its carrier\'s own text', async () => {
    const trait = '\ndefine trait ticking\n  on the player touching\n    phrase wind with turns = 3\n\ndefine phrase wind\n  Wind it {turns} times.\n\ncreate a clock\n  a thing, singular, ticking\n  in the Bank\n\n  phrase wind:\n    The clock needs {turns}.\n';
    expect(errorsOf(bank('', trait))).toEqual([]);
    const b = await bootTurns(bank('', trait));
    expect((await b.turnText('touch clock')).text).toContain('The clock needs 3.');
  });

  it('refuses a trait\'s text said of something that does not carry it', () => {
    const trait = '\ndefine trait windable\n  data\n    winds: number\n\n  on the player turning\n    phrase wind\n\n  phrases en-US\n    wind:\n      Needs {winds}.\n';
    expect(errorsOf(bank('', trait))).toEqual([]);
    expect(errorsOf(bank('', trait, '\n  on the player touching\n    phrase wind\n'))).toEqual(['analysis.trait-text-elsewhere']);
  });
});

describe('ADR-423 change 18: a thing\'s own words by its situation', () => {
  it('describes a room by the first description that holds, and changes as the lamp does', async () => {
    const b = await bootTurns(STORY);
    expect((await b.turnText('look')).text).toContain('Black water');
    await b.turn('turn on lamp');
    const { text } = await b.turnText('look');
    expect(text).toContain('The boats have shadows.');
    expect(text).not.toContain('Black water');
  });

  it('gives the platform\'s line for a thing none of whose descriptions holds', async () => {
    const b = await bootTurns(STORY);
    await b.turn('touch purse');
    const { text } = await b.turnText('examine purse');
    expect(text).not.toContain('Full');
    expect(text).toContain('The purse is just a purse.');
  });

  it('says the first own text that holds, and nothing when none does', async () => {
    const b = await bootTurns(STORY);
    await b.turn('wait');
    const dark = await b.turnText('push bell');
    expect(dark.text.replace('>', '').trim()).toBe('');
    await b.turn('touch purse');
    const thin = await b.turnText('push bell');
    expect(thin.text).toContain('A thin sound.');
    // Whichever holds, it is said under the one name.
    expect(messageIdsOf(thin.events)).toContain('bell.bell-rung');
    await b.turn('turn on lamp');
    const lit = await b.turnText('push bell');
    expect(lit.text).toContain('The bell swings in the light.');
    expect(lit.text).not.toContain('A thin sound.');
    expect(messageIdsOf(lit.events)).toContain('bell.bell-rung');
  });

  it('refuses with the text that holds', async () => {
    const b = await bootTurns(STORY);
    await b.turn('turn on lamp');
    expect((await b.turnText('take bell')).text).toContain('The bell swings in the light.');
  });

  it('refuses a text with no `while` beside another of its name, in any order', () => {
    const bell = (texts: string): string => `${HEAD}
create the Bank
  a room

create a bell
  a thing, singular
  in the Bank
${texts}
${PLAYER}`;
    const when = '\n  phrase description while the bell is here:\n    Near.\n';
    const plain = '\n  phrase description:\n    Plain.\n';
    expect(errorsOf(bell(when))).toEqual([]);
    expect(errorsOf(bell(when + plain))).toEqual(['analysis.own-text-needs-while']);
    expect(errorsOf(bell(plain + when))).toEqual(['analysis.own-text-needs-while']);
    expect(errorsOf(bell(`\n  Plain.\n${when}`))).toEqual(['analysis.description-twice']);
  });
});
