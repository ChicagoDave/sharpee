/**
 * adr-421-who-speaks.test.ts — who speaks first, on the real engine: compiled
 * Chord, the real loader, parser, language and turn cycle (ADR-421).
 *
 * Priority and file order between characters (criteria 2, 11), who is
 * interrupted and when the cut-in prints (5, 18, 20), what becomes of a held
 * line (4, 12, 14, 15, 17, 19, 21), a teller who is interrupted (13), and the
 * player asking for a held line (3, 4, 7, 8, 12, 16, 21, 22, 25).
 *
 * Owner context: story-loader tests
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { IRCondition } from '@sharpee/chord';
import type { ISemanticEvent } from '@sharpee/core';
import { isInterrupted, threadStateFor } from '@sharpee/character';
import { CharacterModelTrait, sceneWith } from '@sharpee/world-model';
import { CHORD_RNG_KEY, CHORD_STATE_PREFIX, CHORD_STORY_STATE_KEY } from '../src';
import { counterKey } from '../src/state-keys';
import { storyOracle } from '../src/build/characters';
import type { BuildContext } from '../src/build/context';
import { bootTurns, type BootedTurns } from './helpers/boot-turns';
import { putToActors } from './helpers/perceive';

/** A character in the Parlor, with whatever else the test gives them. */
const person = (name: string, rest = ''): string => `
create ${name}
  a person, proper
  in the Parlor
  mood calm

  ${name}.
${rest}`;

const goal = (line: string, priority: string, to = 'Cara'): string => `
  goal speak-up, ${priority}
    say ${line} to ${to}
  end goal
`;

const parlor = (people: string): string => `story
  title: Parlor
  authors:
    T
  id: parlor
  story-version: 0.0.1

before the game starts
  change the player to Alex
end before

create the Parlor
  a room

  A parlor.

create Alex
  a person, playable
  in the Parlor

  You.
${people}
define phrase william-speaks
  "William's line."
end phrase

define phrase alice-speaks
  "Alice's line."
end phrase

define phrase william-objects
  "William objects."
end phrase

define phrase alice-objects
  "Alice objects. Well?"
end phrase

define phrase alice-is-glad
  "Alice is glad."
end phrase
`;

/** The lines of a turn's text, in the order they are printed. */
const linesIn = (text: string): string[] => text.match(/"(William|Alice)[^"]*"/g) ?? [];
const WILLIAM = '"William\'s line."';
const ALICE = '"Alice\'s line."';

/** Let every actor see the player strike Cara, and then take a turn. */
async function strikeCara(game: BootedTurns) {
  const attack: ISemanticEvent = {
    id: 'evt-attack', type: 'if.event.attacked', timestamp: 0,
    entities: { actor: game.player.id, location: game.id('parlor') }, data: { target: game.id('cara') },
  };
  putToActors(game.world, [attack]);
  return game.turnText('wait');
}

describe('two goals to speak to one person (criterion 2)', () => {
  it.each([
    ['the higher priority is created second', [['William', 'medium'], ['Alice', 'high']], [ALICE, WILLIAM]],
    ['the higher priority is created first', [['Alice', 'high'], ['William', 'medium']], [ALICE, WILLIAM]],
    ['equal words, William first in the file', [['William', 'medium'], ['Alice', 'medium']], [WILLIAM, ALICE]],
    ['equal words, Alice first in the file', [['Alice', 'medium'], ['William', 'medium']], [ALICE, WILLIAM]],
  ])('%s', async (_case, speakers, expected) => {
    const people = speakers.map(([name, priority]) => person(name, goal(`${name.toLowerCase()}-speaks`, priority)));
    const { turnText } = await bootTurns(parlor(people.join('') + person('Cara')));
    expect(linesIn((await turnText('wait')).text)).toEqual(expected);
    expect(linesIn((await turnText('wait')).text)).toEqual([]);
  });
});

describe('reactions', () => {
  const objects = (name: string, more = ''): string => `
define initiative for ${name}
  on harm:
    phrase ${name.toLowerCase()}-objects
${more}end initiative
`;
  const QUESTION = `
define exchange the-question for Alice
  answer "yes":
    phrase alice-is-glad
end exchange
`;

  it('everyone with a row for the act reacts (criterion 18)', async () => {
    const game = await bootTurns(parlor(person('William') + person('Alice') + person('Cara') + objects('William') + objects('Alice')));
    expect(linesIn((await strikeCara(game)).text)).toEqual(['"William objects."', '"Alice objects. Well?"']);
  });

  it('a row is counted in a save under its head, and not under its place in the block (ADR-388 D2)', async () => {
    const rows = `
define initiative for Alice
  on dropping:
    phrase alice-is-glad
  on harm, when Alice is calm:
    phrase alice-objects
end initiative
`;
    const game = await bootTurns(parlor(person('Alice') + person('Cara')) + rows);
    const key = 'chord.occurrence.row.alice.initiative.on-harm-when-alice-is-calm';
    expect(game.world.getStateValue(key)).toBeUndefined();
    expect(linesIn((await strikeCara(game)).text)).toEqual(['"Alice objects. Well?"']);
    expect(game.world.getStateValue(key)).toBe(1);
  });

  it('a claim is recorded when the line that makes it is said, not while it waits', async () => {
    const source = parlor(
      person('Alice', goal('alice-speaks', 'high', 'the player')).replace('  mood calm\n', '  mood calm\n  thinks the culprit is William, certain\n')
      + person('William') + person('Cara') + objects('Alice'),
    )
      .replace('create the Parlor', 'define fact the culprit\n  William, nobody\nend fact\n\ncreate the Parlor')
      .replace('define phrase alice-objects', 'define phrase alice-objects, claims the culprit is nobody');
    const game = await bootTurns(source);
    const alice = game.world.getEntity(game.id('alice'))!.get(CharacterModelTrait)!;

    await strikeCara(game);
    expect(alice.pendingLines).toHaveLength(1);
    expect(alice.ledger).toEqual([]);
    await game.turnText('wait');
    expect(alice.ledger).toMatchObject([{ audience: game.player.id, claimedValue: 'nobody' }]);
  });

  it('a look ahead at a chance leaves the story\'s random stream where it was', async () => {
    const game = await bootTurns(parlor(person('Cara')));
    const oracle = storyOracle((game.story as unknown as { build: BuildContext }).build);
    const draw = () => oracle.evalCondition({ kind: 'chance', n: 1000 } as IRCondition, { self: game.id('cara'), world: game.world });
    const cursor = () => game.world.getStateValue(CHORD_RNG_KEY);

    draw();
    const before = cursor();
    oracle.lookAhead!(game.world, () => { draw(); draw(); });
    expect(cursor()).toBe(before);
    draw();
    expect(cursor()).not.toBe(before);
  });

  it('a line that waits behind the person\'s own keeps its question, which opens when it is said', async () => {
    const game = await bootTurns(parlor(
      person('Alice', goal('alice-speaks', 'high', 'the player')) + person('Cara')
      + objects('Alice', '    then asks the-question\n') + QUESTION,
    ));
    const alice = game.world.getEntity(game.id('alice'))!.get(CharacterModelTrait)!;

    expect(linesIn((await strikeCara(game)).text)).toEqual([ALICE]);
    expect(alice.pendingLines).toMatchObject([{ source: { kind: 'reaction' }, question: 'the-question' }]);
    expect(alice.heldLines()).toEqual([]);
    expect(sceneWith(game.world, game.id('alice'))).toBeUndefined();

    expect(linesIn((await game.turnText('wait')).text)).toEqual(['"Alice objects. Well?"']);
    expect(sceneWith(game.world, game.id('alice'))!.openExchange).toMatchObject({ exchangeId: 'alice.the-question' });
    expect(alice.pendingLines).toEqual([]);
    expect((await game.turnText('yes')).text).toContain('"Alice is glad."');
  });
});

/** A phrase whose text is its own name in quotes, so what prints names what was said. */
const phrases = (...names: string[]): string => names.map((name) => `
define phrase ${name}
  "${name}"
end phrase
`).join('');
/** The phrases a turn printed, in order. */
const saidIn = (text: string): string[] => [...text.matchAll(/"([a-z]+(?:-[a-z]+)+)"/g)].map((m) => m[1]);
const cutsIn = '  interrupts Alice:\n    phrase william-cuts-in\n';
/** A goal that says these lines to the player, one a turn. */
const tells = (name: string, priority: string, ...lines: string[]): string => `
  goal ${name}, ${priority}
${lines.map((line) => `    say ${line} to the player\n`).join('')}  end goal
`;
/** A person in the Parlor; `lines` go among their own lines, `goals` after their description. */
const someone = (name: string, { lines = '', goals = '' } = {}): string =>
  person(name, goals).replace('  mood calm\n', `  mood calm\n${lines}`);

/** The parlor with a Hall to its north, a lamp to take, and a story state. */
const house = (people: string, more = ''): string => parlor(people)
  .replace('  story-version: 0.0.1\n', '  story-version: 0.0.1\n  states: before, met\n')
  .replace('  A parlor.\n', '  north to the Hall\n\n  A parlor.\n')
  + `
create the Hall
  a room
  south to the Parlor

  A hall.
${more}`;
const modelOf = (game: BootedTurns, id: string) => game.world.getEntity(game.id(id))!.get(CharacterModelTrait)!;
const setStory = (game: BootedTurns, state: string) => game.world.setStateValue(CHORD_STORY_STATE_KEY, state);
const WILLIAM_ONCE = someone('William', { lines: cutsIn, goals: tells('alibi', 'medium', 'william-one') });
const WORDS = phrases('william-cuts-in', 'william-one', 'william-two', 'william-three', 'alice-one', 'alice-two', 'alice-late', 'alice-again');

describe('the Drawing Room listing, when the player looks at Alice first', () => {
  it('prints as the ADR has it', async () => {
    const { turnText } = await bootTurns(readFileSync(resolve(__dirname, '../../chord/tests/fixtures/drawing-room.story'), 'utf8'));
    const entered = (await turnText('north')).text;
    expect(entered.indexOf('"I\'m sorry, Alice, I must speak first."')).toBeGreaterThan(-1);
    expect(entered.indexOf('"Detective, I can assure you')).toBeGreaterThan(entered.indexOf('"I\'m sorry, Alice'));
    expect(entered).not.toContain('I heard the kitchen door');

    const looked = (await turnText('look at alice')).text;
    expect(looked).toContain('Alice clearly has something to say. She\'s staring at you intensely.');
    expect(looked).toContain('"Detective, please. I heard the kitchen door."');
    expect((await turnText('look at alice')).text).not.toContain('clearly has something to say');
    for (const command of ['south', 'north', 'wait']) expect((await turnText(command)).text).not.toContain('Detective');
  });
});

describe('who is interrupted', () => {
  it('William does not cut in on a turn when Alice has nothing to say (criterion 5)', async () => {
    const { turnText } = await bootTurns(house(WILLIAM_ONCE + someone('Alice')) + WORDS);
    expect(saidIn((await turnText('wait')).text)).toEqual(['william-one']);
  });

  it('in different rooms both lines are said (criterion 5)', async () => {
    const game = await bootTurns(house(
      WILLIAM_ONCE + someone('Alice', { goals: goal('alice-one', 'medium') }) + someone('Cara')) + WORDS);
    for (const name of ['alice', 'cara']) game.world.moveEntity(game.id(name), game.id('hall'));
    const { events } = await game.turnText('wait');
    const said = events.filter((e) => e.type === 'character.line.spoken').map((e) => (e.data as { messageId: string }).messageId);
    expect(said.sort()).toEqual(['alice-one', 'william-one']);
  });

  it('he cuts in on the first turn only, and there is no event or sound for the held line (criteria 4, 20)', async () => {
    const game = await bootTurns(house(
      someone('William', { lines: cutsIn, goals: tells('alibi', 'medium', 'william-one', 'william-two', 'william-three') })
      + someone('Alice', { goals: tells('speak-up', 'critical', 'alice-one') })) + WORDS);
    const turns = [];
    for (let i = 0; i < 4; i++) turns.push(await game.turnText('wait'));
    expect(turns.map((t) => saidIn(t.text))).toEqual([['william-cuts-in', 'william-one'], ['william-two'], ['william-three'], ['alice-one']]);
    expect(JSON.stringify(turns[0].events.filter((e) => !e.type.startsWith('character.author.')))).not.toContain('alice-one');
  });

  it('with two people first held, one cut-in prints, for the higher priority (criterion 20)', async () => {
    const both = '  interrupts Alice:\n    phrase william-cuts-in\n  interrupts Cara:\n    phrase william-two\n';
    const { turnText } = await bootTurns(house(
      someone('William', { lines: both, goals: tells('alibi', 'medium', 'william-one') })
      + someone('Alice', { goals: tells('speak-up', 'low', 'alice-one') })
      + someone('Cara', { goals: tells('speak-up', 'high', 'alice-two') })) + WORDS);
    expect(saidIn((await turnText('wait')).text)).toEqual(['william-two', 'william-one']);
    expect(saidIn((await turnText('wait')).text)).toEqual(['alice-two', 'alice-one']);
  });

  it('a declared state named `interrupted` keeps the word', async () => {
    const game = await bootTurns(house(
      WILLIAM_ONCE + someone('Alice', { lines: '  states: quiet, interrupted\n', goals: tells('speak-up', 'medium', 'alice-one') })) + WORDS);
    await game.turnText('wait');
    const oracle = storyOracle((game.story as unknown as { build: BuildContext }).build);
    const reads = () => oracle.evalCondition({
      kind: 'predicate', pred: 'is', subject: { kind: 'entity', id: 'alice' }, object: { kind: 'symbol', name: 'interrupted' }, negated: false,
    } as IRCondition, { self: game.id('alice'), world: game.world });
    expect(isInterrupted(game.world, game.id('alice'))).toBe(true);
    expect(reads()).toBe(false);
    game.world.setStateValue(`${CHORD_STATE_PREFIX}alice`, 'interrupted');
    expect(reads()).toBe(true);
  });
});

describe('priority on a reaction and a thread (criterion 11)', () => {
  const row = (priority: string): string => `
define initiative for Alice
  on harm${priority}:
    phrase alice-one
end initiative
`;
  const thread = (priority: string): string => `
define conversation the-warning for Alice${priority}
  about "manners"
  opens when Alice is calm
  beat:
    phrase alice-one
  conclusion:
    phrase alice-two
end conversation
`;
  const people = someone('William', { goals: tells('alibi', 'high', 'william-one') }) + someone('Alice') + someone('Cara');

  it.each([[', critical', ['alice-one', 'william-one']], ['', ['william-one', 'alice-one']]])('a row with `%s`', async (priority, expected) => {
    expect(saidIn((await strikeCara(await bootTurns(house(people) + row(priority) + WORDS))).text)).toEqual(expected);
  });

  it.each([[', critical', ['alice-one', 'william-one']], ['', ['william-one', 'alice-one']]])('a thread with `%s`', async (priority, expected) => {
    const { turnText } = await bootTurns(house(people) + thread(priority) + WORDS);
    expect(saidIn((await turnText('wait')).text)).toEqual(expected);
  });
});

describe('a teller who is interrupted (criterion 13)', () => {
  const teller = (william: string): string => house(
    william
    + someone('Alice', { lines: '  knows the fire, witnessed, certain\n  spreads chatty to anyone, except William\n' })
    + someone('Cara', { lines: '  spreads nothing\n' })) + WORDS;

  it('passes nothing, holds no line, and tells it on the first turn nobody interrupts her', async () => {
    const game = await bootTurns(teller(WILLIAM_ONCE));
    const first = await game.turnText('wait');
    expect(saidIn(first.text)).toEqual(['william-one']);
    expect(modelOf(game, 'cara').knows('fire')).toBe(false);
    expect(isInterrupted(game.world, game.id('alice'))).toBe(false);

    const second = await game.turnText('wait');
    expect(modelOf(game, 'cara').knows('fire')).toBe(true);
    const told = [...second.events, ...(await game.turnText('wait')).events].filter((e) => e.type === 'character.line.spoken');
    expect(told).toHaveLength(1);
  });

  it('with no `interrupts` in the story, it is passed the same turn', async () => {
    const game = await bootTurns(teller(someone('William', { goals: tells('alibi', 'medium', 'william-one') })));
    await game.turnText('wait');
    expect(modelOf(game, 'cara').knows('fire')).toBe(true);
  });
});

describe('a held line', () => {
  it('goes with her when a goal walks her out, and is said once when they are together again (criterion 14)', async () => {
    const game = await bootTurns(house(WILLIAM_ONCE + someone('Alice', { goals: `
  goal go-out, critical
    active when met
    move to the Hall
  end goal

  goal speak-up, medium
    say to the player:
      phrase alice-again when Alice is interrupted
      phrase alice-one
  end goal
` })) + WORDS);
    expect(saidIn((await game.turnText('wait')).text)).toEqual(['william-cuts-in', 'william-one']);
    setStory(game, 'met');
    const left = await game.turnText('wait');
    expect(game.world.getLocation(game.id('alice'))).toBe(game.id('hall'));
    expect(saidIn(left.text)).toEqual([]);
    expect(isInterrupted(game.world, game.id('alice'))).toBe(true);
    expect(saidIn((await game.turnText('north')).text)).toEqual(['alice-again']);
    expect(saidIn((await game.turnText('wait')).text)).toEqual([]);
  });

  it('says the phrase that applies when it is said, on a state that changed while it was held (criterion 15)', async () => {
    const game = await bootTurns(house(WILLIAM_ONCE + someone('Alice', { goals: `
  goal speak-up, medium
    say to the player:
      phrase alice-late when met
      phrase alice-one
  end goal
` })) + WORDS);
    await game.turnText('wait');
    setStory(game, 'met');
    expect(saidIn((await game.turnText('wait')).text)).toEqual(['alice-late']);
  });

  it('is dropped when the one it is for is removed, and her next line is said (criterion 17)', async () => {
    const lamp = `
create the lamp
  a thing, singular
  in the Parlor

  A lamp.

  after the player taking
    remove Cara
  end after
`;
    const game = await bootTurns(house(WILLIAM_ONCE
      + someone('Alice', { goals: goal('alice-one', 'high') + tells('tell-him', 'low', 'alice-two') }) + someone('Cara'), lamp) + WORDS);
    await game.turnText('wait');
    expect(modelOf(game, 'alice').heldLines()).toHaveLength(2);
    expect(saidIn((await game.turnText('take lamp')).text)).toEqual(['alice-two']);
    expect(modelOf(game, 'alice').pendingLines).toEqual([]);
    expect(isInterrupted(game.world, game.id('alice'))).toBe(false);
  });

  it('while the one it is for is only elsewhere, her other lines are said (criterion 17)', async () => {
    const game = await bootTurns(house(WILLIAM_ONCE
      + someone('Alice', { goals: goal('alice-one', 'high') + tells('tell-him', 'low', 'alice-two') }) + someone('Cara')) + WORDS);
    await game.turnText('wait');
    game.world.moveEntity(game.id('cara'), game.id('hall'));
    expect(saidIn((await game.turnText('wait')).text)).toEqual(['alice-two']);
    expect(isInterrupted(game.world, game.id('alice'))).toBe(true);
  });

  it('is let go by `hold their tongue`, and stays when nothing applies (criterion 21)', async () => {
    const says = (list: string) => house(WILLIAM_ONCE + someone('Alice', { goals: `
  goal speak-up, medium
    say to the player:
${list}    say alice-two to the player
  end goal
` })) + WORDS;
    const drops = await bootTurns(says('      hold their tongue when Alice is interrupted\n      phrase alice-one\n'));
    await drops.turnText('wait');
    expect(saidIn((await drops.turnText('wait')).text)).toEqual([]);
    expect(isInterrupted(drops.world, drops.id('alice'))).toBe(false);
    expect(saidIn((await drops.turnText('wait')).text)).toEqual(['alice-two']);

    const stays = await bootTurns(says('      phrase alice-late when met\n      phrase alice-one when Alice is not interrupted and before\n'));
    await stays.turnText('wait');
    expect(saidIn((await stays.turnText('wait')).text)).toEqual([]);
    expect(isInterrupted(stays.world, stays.id('alice'))).toBe(true);
    setStory(stays, 'met');
    expect(saidIn((await stays.turnText('wait')).text)).toEqual(['alice-late']);
  });
});

describe('a reaction and a beat run once, and what they say waits (D4)', () => {
  const QUESTION = `
define exchange the-question for Alice
  answer "yes":
    phrase alice-late
end exchange
`;
  const BODY = `    phrase alice-one
    change Alice to shaken
    raise Alice's tally by 1
    then asks the-question
`;
  const ALICE = someone('Alice', { lines: '  states: steady, shaken\n  counter tally starts 0\n' });
  const tally = (game: BootedTurns) => game.world.getStateValue(counterKey('tally', 'alice')) ?? 0;
  const shaken = (game: BootedTurns) => game.world.getStateValue(`${CHORD_STATE_PREFIX}alice`);

  it('two people with a row both react, by priority; with `interrupts` one speaks and the other is held (criterion 18)', async () => {
    const row = (name: string, phrase: string, priority = '') => `
define initiative for ${name}
  on harm${priority}:
    phrase ${phrase}
end initiative
`;
    const rows = row('William', 'william-one') + row('Alice', 'alice-one', ', high') + WORDS;
    const free = await bootTurns(house(someone('William') + someone('Alice') + someone('Cara')) + rows);
    expect(saidIn((await strikeCara(free)).text)).toEqual(['alice-one', 'william-one']);
    const held = await bootTurns(house(someone('William', { lines: cutsIn }) + someone('Alice') + someone('Cara')) + rows);
    expect(saidIn((await strikeCara(held)).text)).toEqual(['william-cuts-in', 'william-one']);
    expect(isInterrupted(held.world, held.id('alice'))).toBe(true);
    expect(saidIn((await held.turnText('wait')).text)).toEqual(['alice-one']);
  });

  it('an interrupted reaction changes things at once, and says its line and asks later (criterion 12)', async () => {
    const game = await bootTurns(house(WILLIAM_ONCE + ALICE + someone('Cara'))
      + `\ndefine initiative for Alice\n  on harm:\n${BODY}end initiative\n` + QUESTION + WORDS);
    expect(saidIn((await strikeCara(game)).text)).toEqual(['william-cuts-in', 'william-one']);
    expect([shaken(game), tally(game)]).toEqual(['shaken', 1]);
    expect(sceneWith(game.world, game.id('alice'))).toBeUndefined();

    expect(saidIn((await game.turnText('wait')).text)).toEqual(['alice-one']);
    expect(sceneWith(game.world, game.id('alice'))!.openExchange).toMatchObject({ exchangeId: 'alice.the-question' });
    expect(tally(game)).toBe(1);
  });

  it('an interrupted beat does the same, and its thread is on that beat until then (criterion 12)', async () => {
    const game = await bootTurns(house(WILLIAM_ONCE + ALICE) + `
define conversation the-warning for Alice
  about "manners"
  opens when Alice is steady
  beat:
${BODY}  conclusion:
    phrase alice-two
end conversation
` + QUESTION + WORDS);
    const state = () => threadStateFor(game.world, game.id('alice'), game.player.id, 'the-warning');
    expect(saidIn((await game.turnText('wait')).text)).toEqual(['william-cuts-in', 'william-one']);
    expect([shaken(game), tally(game), state()]).toEqual(['shaken', 1, undefined]);

    expect(saidIn((await game.turnText('wait')).text)).toEqual(['alice-one']);
    expect(state()).toMatchObject({ status: 'active', beatCursor: 1 });
    expect(tally(game)).toBe(1);
    expect(saidIn((await game.turnText('yes')).text)).toEqual(['alice-late']);
    expect(saidIn((await game.turnText('wait')).text)).toEqual(['alice-two']);
    expect(state()).toMatchObject({ status: 'concluded' });
  });

  it('the player\'s own question about a held beat\'s topic gets its words, and nothing runs twice', async () => {
    const game = await bootTurns(house(WILLIAM_ONCE + ALICE) + `
define conversation the-warning for Alice
  about "manners"
  opens when Alice is steady
  beat:
    phrase alice-again
  beat, when Alice is steady:
${BODY}  conclusion:
    phrase alice-two
end conversation
` + QUESTION + WORDS);
    await game.turnText('wait'); // the first beat is held
    expect(tally(game)).toBe(0);
    expect(saidIn((await game.turnText('ask alice about manners')).text)).toEqual(['alice-again']);
    expect(modelOf(game, 'alice').pendingLines).toEqual([]);
    expect(saidIn((await game.turnText('ask alice about manners')).text)).toEqual(['alice-one']);
    expect(tally(game)).toBe(1);
  });

  it('a `when` is read where it stands, and again only if the line waits', async () => {
    const rows = `
define initiative for Alice
  on harm:
    phrase alice-one when Alice is steady
    phrase alice-two when Alice is shaken
    change Alice to shaken
end initiative
`;
    const free = await bootTurns(house(someone('William') + ALICE + someone('Cara')) + rows + WORDS);
    expect(saidIn((await strikeCara(free)).text)).toEqual(['alice-one']);
    const held = await bootTurns(house(WILLIAM_ONCE + ALICE + someone('Cara')) + rows + WORDS);
    expect(saidIn((await strikeCara(held)).text)).toEqual(['william-cuts-in', 'william-one']);
    expect(saidIn((await held.turnText('wait')).text)).toEqual(['alice-two']);
  });

  it('a row in which nothing applies as it runs says nothing, then or later', async () => {
    const game = await bootTurns(house(ALICE + someone('Cara')) + `
define initiative for Alice
  on harm:
    phrase alice-one when Alice is shaken
end initiative
` + WORDS);
    expect(saidIn((await strikeCara(game)).text)).toEqual([]);
    expect(modelOf(game, 'alice').pendingLines).toEqual([]);
    game.world.setStateValue(`${CHORD_STATE_PREFIX}alice`, 'shaken');
    expect(saidIn((await game.turnText('wait')).text)).toEqual([]);
  });

  it('a phrase inside `first time` is chosen when the row fires, and waits as it is', async () => {
    const game = await bootTurns(house(WILLIAM_ONCE + ALICE + someone('Cara')) + `
define initiative for Alice
  on harm:
    first time
      phrase alice-again
end initiative
` + WORDS);
    await strikeCara(game);
    expect(modelOf(game, 'alice').heldLines()).toMatchObject([{ say: { kind: 'phrase', messageId: 'alice-again' } }]);
    expect(saidIn((await game.turnText('wait')).text)).toEqual(['alice-again']);
  });

  it('a `high` goal goes before her `medium` reaction, which waits, is not interrupted, and is said once (criterion 19)', async () => {
    const game = await bootTurns(house(
      someone('Alice', { goals: tells('speak-up', 'high', 'alice-one', 'alice-two') }) + someone('Cara')) + `
define initiative for Alice
  on harm:
    phrase alice-again
end initiative
` + WORDS);
    const said = [];
    for (const turn of [() => strikeCara(game), () => strikeCara(game), () => game.turnText('wait'), () => game.turnText('wait')]) {
      said.push(saidIn((await turn()).text));
      expect(isInterrupted(game.world, game.id('alice'))).toBe(false);
    }
    expect(said).toEqual([['alice-one'], ['alice-two'], ['alice-again'], []]);
  });
});

describe('a thread that is interrupted, set aside and taken up again', () => {
  /** William has a line every turn, and interrupts Alice only while she is bothered. */
  const lines = Array.from({ length: 12 }, () => 'william-one');
  const WILLIAM_ALWAYS = someone('William', {
    lines: '  interrupts Alice while Alice is bothered\n', goals: tells('alibi', 'low', ...lines),
  });
  const ALICE = someone('Alice', { lines: '  states: steady, bothered, shaken\n  counter tally starts 0\n' });
  const ASKS = `
define exchange the-question for Alice
  answer "yes":
    phrase alice-late
end exchange
`;
  const thread = (body: string) => `
define conversation the-warning for Alice
  about "manners"
${body}end conversation
` + ASKS + WORDS;
  const boot = (body: string, people = WILLIAM_ALWAYS + ALICE) => bootTurns(house(people) + thread(body));
  const alice = (game: BootedTurns, state: string) => game.world.setStateValue(`${CHORD_STATE_PREFIX}alice`, state);
  const tally = (game: BootedTurns) => game.world.getStateValue(counterKey('tally', 'alice')) ?? 0;
  /** What Alice says on a turn. */
  const hers = async (game: BootedTurns, command = 'wait') =>
    saidIn((await game.turnText(command)).text).filter((phrase) => phrase.startsWith('alice'));
  const status = (game: BootedTurns) => threadStateFor(game.world, game.id('alice'), game.player.id, 'the-warning');

  it('a held beat keeps its place while the thread is set aside, and does not run again', async () => {
    const game = await boot(`  opens when before
  beat:
    phrase alice-one
  beat:
    phrase alice-two
    raise Alice's tally by 1
  on resuming:
    phrase alice-again
  conclusion:
    phrase alice-late
`);
    expect(await hers(game)).toEqual(['alice-one']);
    alice(game, 'bothered');
    expect(await hers(game)).toEqual([]);
    expect(tally(game)).toBe(1);
    await game.turnText('north');
    expect(status(game)).toMatchObject({ status: 'parked', beatCursor: 1 });
    expect(await hers(game, 'south')).toEqual([]); // interrupted as she takes it up again
    expect(modelOf(game, 'alice').heldLines()).toMatchObject([{ say: { listId: 'thread.alice.the-warning.beat.1' } }]);
    alice(game, 'steady');
    expect([await hers(game), await hers(game), await hers(game)]).toEqual([['alice-again'], ['alice-two'], ['alice-late']]);
    expect(tally(game)).toBe(1);
  });

  it('a held `on resuming` runs once, also when the player takes the thread up', async () => {
    const game = await boot(`  opens when before
  beat:
    phrase alice-one
  on resuming:
    phrase alice-again
    raise Alice's tally by 1
  conclusion:
    phrase alice-late
`);
    await game.turnText('wait');
    await game.turnText('north');
    alice(game, 'bothered');
    expect(await hers(game, 'south')).toEqual([]);
    expect([tally(game), modelOf(game, 'alice').heldLines().length, status(game)!.status]).toEqual([1, 1, 'parked']);
    expect(await hers(game, 'ask alice about manners')).toEqual(['alice-again']);
    expect([tally(game), modelOf(game, 'alice').pendingLines.length, status(game)!.status]).toEqual([1, 0, 'active']);
    expect(game.world.getStateValue('chord.occurrence.thread.alice.the-warning.resuming')).toBe(1);
  });

  it('a beat that shuts its own `opens when` as the thread resumes still asks its question', async () => {
    const game = await boot(`  opens when Alice is steady
  beat:
    phrase alice-one
  beat:
    phrase alice-two
    change Alice to shaken
    then asks the-question
  conclusion:
    phrase alice-again
`, ALICE);
    expect(await hers(game)).toEqual(['alice-one']);
    await game.turnText('north');
    expect(status(game)!.status).toBe('parked');
    expect(await hers(game, 'south')).toEqual(['alice-two']);
    expect(sceneWith(game.world, game.id('alice'))!.openExchange).toMatchObject({ exchangeId: 'alice.the-question' });
    expect(await hers(game, 'yes')).toEqual(['alice-late']);
  });

  it('when the player asks and none of a held beat\'s phrases applies, the beat stays held', async () => {
    const game = await boot(`  opens when Alice is steady
  beat:
    phrase alice-one when Alice is steady
    change Alice to shaken
  conclusion:
    phrase alice-late
`, WILLIAM_ONCE + ALICE);
    expect(await hers(game)).toEqual([]);
    expect(await hers(game, 'ask alice about manners')).toEqual([]);
    expect(modelOf(game, 'alice').heldLines()).toHaveLength(1);
    expect(status(game)).toBeUndefined();
    alice(game, 'steady');
    expect(await hers(game, 'ask alice about manners')).toEqual(['alice-one']);
    expect(modelOf(game, 'alice').pendingLines).toEqual([]);
  });

  it('a held beat whose own gate has shut is still given to the player who asks', async () => {
    const game = await boot(`  opens when before
  beat, when Alice is steady:
    phrase alice-one
    change Alice to shaken
    raise Alice's tally by 1
  conclusion:
    phrase alice-late
`, WILLIAM_ONCE + ALICE);
    await game.turnText('wait');
    expect(await hers(game, 'ask alice about manners')).toEqual(['alice-one']);
    expect([tally(game), status(game)!.beatCursor]).toEqual([1, 1]);
  });

  it('an interrupted beat with no words asks its question at once, and holds nothing', async () => {
    const game = await bootTurns(house(someone('William', { lines: '  interrupts Alice\n' }) + ALICE + someone('Cara')) + `
define initiative for William
  on harm:
    phrase william-one
end initiative
` + thread(`  opens when before
  beat:
    phrase alice-one when Alice is shaken
    raise Alice's tally by 1
    then asks the-question
  conclusion:
    phrase alice-late
`));
    expect(saidIn((await strikeCara(game)).text)).toEqual(['william-one']);
    expect([tally(game), status(game)!.beatCursor, modelOf(game, 'alice').pendingLines]).toEqual([1, 1, []]);
    expect(sceneWith(game.world, game.id('alice'))!.openExchange).toMatchObject({ exchangeId: 'alice.the-question' });
  });

  it('a `leave` in a row or a beat ends the conversation after the line', async () => {
    const BODY = '    phrase alice-one\n    leave\n';
    const beat = await boot(`  opens when before\n  beat:\n${BODY}  conclusion:\n    phrase alice-late\n`, ALICE);
    expect(await hers(beat)).toEqual(['alice-one']);
    expect(sceneWith(beat.world, beat.id('alice'))).toBeUndefined();
    const row = await bootTurns(house(ALICE + someone('Cara')) + `\ndefine initiative for Alice\n  on harm:\n${BODY}end initiative\n` + WORDS);
    expect(saidIn((await strikeCara(row)).text)).toEqual(['alice-one']);
    expect(sceneWith(row.world, row.id('alice'))).toBeUndefined();
  });

  it('a beat and `on resuming` may share a phrase', async () => {
    const game = await boot(`  opens when before
  beat:
    first time
      phrase alice-again
  on resuming:
    phrase alice-again
  conclusion:
    phrase alice-late
`, WILLIAM_ONCE + ALICE);
    expect([await hers(game), await hers(game), await hers(game)]).toEqual([[], ['alice-again'], ['alice-late']]);
  });

  it('a beat\'s claim is recorded when its line is said, not while it is held', async () => {
    const source = (house(WILLIAM_ONCE + ALICE.replace('  mood calm\n', '  mood calm\n  thinks the culprit is William, certain\n')) + thread(`  opens when before
  beat:
    phrase alice-one
  conclusion:
    phrase alice-late
`))
      .replace('create the Parlor', 'define fact the culprit\n  William, nobody\nend fact\n\ncreate the Parlor')
      .replace('define phrase alice-one', 'define phrase alice-one, claims the culprit is nobody');
    const game = await bootTurns(source);
    await game.turnText('wait');
    expect(modelOf(game, 'alice').ledger).toEqual([]);
    expect(await hers(game)).toEqual(['alice-one']);
    expect(modelOf(game, 'alice').ledger).toMatchObject([{ audience: game.player.id, claimedValue: 'nobody' }]);
  });
});

describe('the Drawing Room listing, when the player asks at once (criterion 3)', () => {
  it('prints as the ADR has it, and nobody repeats a line', async () => {
    const { turnText } = await bootTurns(readFileSync(resolve(__dirname, '../../chord/tests/fixtures/drawing-room.story'), 'utf8'));
    await turnText('north');
    const asked = (await turnText('talk to alice')).text;
    expect(asked).toContain('"He\'s wrong, Detective. I heard the kitchen door, just before the');
    expect(asked).not.toContain('Detective, please');
    for (const command of ['wait', 'south', 'north', 'wait']) expect((await turnText(command)).text).not.toContain('Detective');
  });
});

describe('the player asks for a held line (D5)', () => {
  /** William has a line every turn, so whoever he interrupts stays held. */
  const EVERY_TURN = Array.from({ length: 12 }, () => 'william-one');
  const WILLIAM_ALWAYS = someone('William', { lines: '  interrupts Alice\n', goals: tells('alibi', 'low', ...EVERY_TURN) });
  /** A goal whose line depends on how it comes to be said, and then another line. */
  const LIST = `
  goal speak-up, medium
    say to the player:
      phrase alice-late when Alice is interrupted and Alice is asked
      phrase alice-again when Alice is interrupted and Alice is not asked
      phrase alice-one
    say alice-two to the player
  end goal
`;
  const ALICE_LIST = someone('Alice', { goals: LIST });
  const hers = async (game: BootedTurns, command = 'wait') =>
    saidIn((await game.turnText(command)).text).filter((phrase) => phrase.startsWith('alice'));
  const stepOf = (game: BootedTurns, goalId: string) => modelOf(game, 'alice').goalState[goalId]?.currentStep;

  it('she gives the phrase for being asked, once, with one line event and one sound (criterion 4)', async () => {
    const game = await bootTurns(house(WILLIAM_ALWAYS + ALICE_LIST) + WORDS);
    await game.turnText('wait');
    expect([isInterrupted(game.world, game.id('alice')), stepOf(game, 'speak-up')]).toEqual([true, 0]);

    const { text, events } = await game.turnText('talk to alice');
    expect(saidIn(text)).toEqual(['alice-late', 'william-one']);
    const wire = events.filter((e) => e.type === 'character.scene.utterance' && (e.data as { speakerId: string }).speakerId === game.id('alice'));
    expect(wire).toHaveLength(1);
    expect(events.filter((e) => e.type === 'if.event.talked')).toMatchObject([{ data: { messageId: 'alice-late' } }]);
    expect(events.filter((e) => e.type === 'character.author.line_released')).toHaveLength(1);
    expect(isInterrupted(game.world, game.id('alice'))).toBe(false);
    expect([modelOf(game, 'alice').pendingLines, stepOf(game, 'speak-up')]).toEqual([[], 1]);
  });

  it('it starts no pause, and her goal goes on from the next turn', async () => {
    const game = await bootTurns(house(WILLIAM_ONCE + ALICE_LIST) + WORDS);
    await game.turnText('wait');
    expect(await hers(game, 'talk to alice')).toEqual(['alice-late']);
    expect(modelOf(game, 'alice').activeConversation).toBeUndefined();
    expect(modelOf(game, 'alice').saidDuringCommand).toBeUndefined();
    expect(await hers(game)).toEqual(['alice-two']);
  });

  it('a goal whose line was given does not act again on that turn', async () => {
    const game = await bootTurns(house(WILLIAM_ONCE + someone('Alice', { goals: `
  goal speak-up, medium
    say alice-one to the player
    move to the Hall
  end goal
` })) + WORDS);
    await game.turnText('wait');
    expect(await hers(game, 'talk to alice')).toEqual(['alice-one']);
    expect(game.world.getLocation(game.id('alice'))).toBe(game.id('parlor'));
    await game.turnText('wait');
    expect(game.world.getLocation(game.id('alice'))).toBe(game.id('hall'));
  });

  it('with several held, they come out one at a time, the highest priority first', async () => {
    const game = await bootTurns(house(WILLIAM_ALWAYS + someone('Alice', {
      goals: tells('small', 'low', 'alice-one') + tells('large', 'high', 'alice-two') })) + WORDS);
    await game.turnText('wait'); // `large` comes to its line, and uses the turn
    await game.turnText('wait');
    expect(modelOf(game, 'alice').heldLines()).toHaveLength(2);
    expect(await hers(game, 'talk to alice')).toEqual(['alice-two']);
    expect(isInterrupted(game.world, game.id('alice'))).toBe(true);
    expect(await hers(game, 'talk to alice')).toEqual(['alice-one']);
    expect((await game.turnText('talk to alice')).text).toContain('Alice doesn\'t respond');
  });

  it('a topic is answered from the table and leaves the line held; it is said next turn, without the pause (criterion 7)', async () => {
    const game = await bootTurns(house(WILLIAM_ONCE + ALICE_LIST) + `
define topics for Alice
  about "the kitchen":
    phrase alice-two
end topics
` + WORDS);
    await game.turnText('wait');
    expect(await hers(game, 'ask alice about the kitchen')).toEqual(['alice-two']);
    expect(isInterrupted(game.world, game.id('alice'))).toBe(true);
    expect(await hers(game)).toEqual(['alice-again']);
  });

  it('a save and an undo keep the held line, and it can still be asked for (criterion 8)', async () => {
    type Saver = { createSaveData(): unknown; loadSaveData(data: unknown): void };
    const source = house(WILLIAM_ALWAYS + ALICE_LIST) + WORDS;
    const first = await bootTurns(source);
    await first.turnText('wait');
    const save = JSON.parse(JSON.stringify((first.engine as unknown as Saver).createSaveData()));
    const second = await bootTurns(source);
    (second.engine as unknown as Saver).loadSaveData(save);
    expect(isInterrupted(second.world, second.id('alice'))).toBe(true);
    expect(await hers(second, 'talk to alice')).toEqual(['alice-late']);

    expect(await hers(first, 'talk to alice')).toEqual(['alice-late']);
    expect(isInterrupted(first.world, first.id('alice'))).toBe(false);
    expect(first.engine.undo()).toBe(true);
    expect(isInterrupted(first.world, first.id('alice'))).toBe(true);
    expect(await hers(first, 'talk to alice')).toEqual(['alice-late']);
  });

  it('a list in which nothing applies when she is asked gives the usual reply, and the line stays (criterion 21)', async () => {
    const game = await bootTurns(house(WILLIAM_ALWAYS + someone('Alice', { goals: `
  goal speak-up, medium
    say to the player:
      phrase alice-late when met
  end goal
` })) + WORDS);
    setStory(game, 'met');
    await game.turnText('wait');
    setStory(game, 'before');
    expect((await game.turnText('talk to alice')).text).toContain('Alice doesn\'t respond');
    expect(modelOf(game, 'alice').heldLines()).toHaveLength(1);
    setStory(game, 'met');
    expect(await hers(game, 'talk to alice')).toEqual(['alice-late']);
  });

  it('`hold their tongue` chosen as she is asked lets the line go, and she gives her usual reply (criterion 21)', async () => {
    const game = await bootTurns(house(WILLIAM_ALWAYS + someone('Alice', { goals: `
  goal speak-up, medium
    say to the player:
      hold their tongue when Alice is interrupted and Alice is asked
      phrase alice-one
    say alice-two to the player
  end goal
` })) + WORDS);
    await game.turnText('wait');
    const { text, events } = await game.turnText('talk to alice');
    expect(text).toContain('Alice doesn\'t respond');
    expect(events.filter((e) => e.type === 'character.author.line_dropped')).toHaveLength(1);
    expect([modelOf(game, 'alice').pendingLines, stepOf(game, 'speak-up')]).toEqual([[], 1]);
  });

  it('only a phrase for being asked: she is quiet until the player asks (criterion 21)', async () => {
    const game = await bootTurns(house(WILLIAM_ONCE + someone('Alice', { goals: `
  goal speak-up, medium
    say to the player:
      phrase alice-late when Alice is asked
      phrase alice-one when Alice is not interrupted
  end goal
` })) + WORDS);
    await game.turnText('wait');
    expect([await hers(game), await hers(game)]).toEqual([[], []]);
    expect(await hers(game, 'talk to alice')).toEqual(['alice-late']);
  });

  describe('a line meant for Cara (criterion 16)', () => {
    const TO_CARA = `
  goal warn-her, medium
    say to Cara:
      phrase alice-late when Alice is interrupted and Alice is asked
      phrase alice-one
  end goal
`;
    const boot = () => bootTurns(house(WILLIAM_ONCE + someone('Alice', { goals: TO_CARA }) + someone('Cara')) + WORDS);

    it('with Cara there, the reply does for her too', async () => {
      const game = await boot();
      await game.turnText('wait');
      expect(await hers(game, 'talk to alice')).toEqual(['alice-late']);
      expect(modelOf(game, 'alice').pendingLines).toEqual([]);
      expect([await hers(game), await hers(game)]).toEqual([[], []]);
    });

    it('with Cara elsewhere, it is no longer held, and Alice still tells her when they meet', async () => {
      const game = await boot();
      await game.turnText('wait');
      game.world.moveEntity(game.id('cara'), game.id('hall'));
      expect(await hers(game, 'talk to alice')).toEqual(['alice-late']);
      expect([isInterrupted(game.world, game.id('alice')), stepOf(game, 'warn-her')]).toEqual([false, 0]);
      expect((await game.turnText('talk to alice')).text).toContain('Alice doesn\'t respond');
      game.world.moveEntity(game.id('cara'), game.id('parlor'));
      expect(await hers(game)).toEqual(['alice-one']);
      expect(await hers(game)).toEqual([]);
    });

    it('Cara, who hears the words from the next room, has been told', async () => {
      const source = (house(WILLIAM_ONCE + someone('Alice', { goals: TO_CARA }) + someone('Cara')) + WORDS)
        .replace('  north to the Hall\n', '  north to the Hall, audible\n')
        .replace('  south to the Parlor\n', '  south to the Parlor, audible\n')
        .replace('create Cara\n  a person, proper\n', 'create Cara\n  a person, proper, listener\n');
      const game = await bootTurns(source);
      await game.turnText('wait');
      game.world.moveEntity(game.id('cara'), game.id('hall'));
      expect(await hers(game, 'talk to alice')).toEqual(['alice-late']);
      expect(modelOf(game, 'alice').pendingLines).toEqual([]);
    });
  });

  describe('a reaction and a beat', () => {
    const QUESTION = `
define exchange the-question for Alice
  answer "yes":
    phrase alice-again
end exchange
`;
    const ALICE = someone('Alice', { lines: '  states: steady, shaken\n  counter tally starts 0\n' });
    const BODY = `    phrase alice-late when Alice is asked
    phrase alice-one when Alice is not interrupted
    change Alice to shaken
    raise Alice's tally by 1
    then asks the-question
`;
    const tally = (game: BootedTurns) => game.world.getStateValue(counterKey('tally', 'alice')) ?? 0;
    const ROW = `\ndefine initiative for Alice\n  on harm:\n${BODY}end initiative\n`;
    const THREAD = `
define conversation the-warning for Alice
  about "manners"
  opens when Alice is steady
  beat:
${BODY}  conclusion:
    phrase alice-two
end conversation
`;
    const openQuestion = (game: BootedTurns) => sceneWith(game.world, game.player.id)?.openExchange;

    it('a reaction is said and its question opens; what it changed does not happen again (criterion 12)', async () => {
      const game = await bootTurns(house(WILLIAM_ALWAYS + ALICE + someone('Cara')) + ROW + QUESTION + WORDS);
      await strikeCara(game);
      expect([tally(game), openQuestion(game)]).toEqual([1, undefined]);
      expect(await hers(game, 'talk to alice')).toEqual(['alice-late']);
      expect(openQuestion(game)).toMatchObject({ exchangeId: 'alice.the-question' });
      expect(tally(game)).toBe(1);
      expect(await hers(game, 'yes')).toEqual(['alice-again']);
    });

    it('a beat is the same, and its thread moves on when it is given (criterion 12)', async () => {
      const game = await bootTurns(house(WILLIAM_ALWAYS + ALICE) + THREAD + QUESTION + WORDS);
      const state = () => threadStateFor(game.world, game.id('alice'), game.player.id, 'the-warning');
      await game.turnText('wait');
      expect([tally(game), state()]).toEqual([1, undefined]);
      expect(await hers(game, 'talk to alice')).toEqual(['alice-late']);
      expect([tally(game), state()]).toMatchObject([1, { status: 'active', beatCursor: 1 }]);
      expect(openQuestion(game)).toMatchObject({ exchangeId: 'alice.the-question' });
    });

    it('`is asked` is true also when the player asks about the thread\'s own topic', async () => {
      const game = await bootTurns(house(WILLIAM_ALWAYS + ALICE) + THREAD + QUESTION + WORDS);
      await game.turnText('wait');
      expect(await hers(game, 'ask alice about manners')).toEqual(['alice-late']);
      expect(tally(game)).toBe(1);
      expect(modelOf(game, 'alice').pendingLines).toEqual([]);
    });

    it('a question closes the player\'s other conversation first, when it yields', async () => {
      const game = await bootTurns(house(WILLIAM_ALWAYS + ALICE + someone('Cara')) + ROW + QUESTION + WORDS);
      await strikeCara(game);
      await game.turnText('talk to william');
      expect(sceneWith(game.world, game.player.id)!.participantIds).toContain(game.id('william'));
      expect(await hers(game, 'talk to alice')).toEqual(['alice-late']);
      expect(sceneWith(game.world, game.id('william'))).toBeUndefined();
      expect(openQuestion(game)).toMatchObject({ exchangeId: 'alice.the-question' });
    });

    it('and stays held, with her usual reply, when it does not', async () => {
      const grip = `
define conversation the-grip for William, blocking
  about "tea"
  beat:
    phrase william-two
  beat, when met:
    phrase william-three
  conclusion:
    phrase william-three
end conversation
`;
      const game = await bootTurns(house(WILLIAM_ALWAYS + ALICE + someone('Cara')) + ROW + grip + QUESTION + WORDS);
      await strikeCara(game);
      expect(saidIn((await game.turnText('ask william about tea')).text)).toContain('william-two');
      expect((await game.turnText('talk to alice')).text).toContain('Alice doesn\'t respond');
      expect(modelOf(game, 'alice').heldLines()).toHaveLength(1);
      expect(sceneWith(game.world, game.player.id)!.participantIds).toContain(game.id('william'));
    });
  });

  it('while the player is in a conversation with William, the line has its events and sound, and Cara\'s clause runs (criterion 25)', async () => {
    const game = await bootTurns(house(WILLIAM_ALWAYS + someone('Alice', { goals: tells('speak-up', 'medium', 'alice-one') })
      + someone('Cara', { lines: '  states: calm-faced, aware\n', goals: `
  after hearing alice-one
    change Cara to aware
  end after
` })) + WORDS);
    await game.turnText('wait');
    await game.turnText('talk to william');
    expect(sceneWith(game.world, game.player.id)!.participantIds).toContain(game.id('william'));
    const { text, events } = await game.turnText('talk to alice');
    expect(saidIn(text)[0]).toBe('alice-one');
    expect(events.filter((e) => e.type === 'character.scene.utterance' && (e.data as { messageId: string }).messageId === 'alice-one')).toHaveLength(1);
    expect(game.world.getStateValue(`${CHORD_STATE_PREFIX}cara`)).toBe('aware');
    expect(sceneWith(game.world, game.player.id)!.participantIds).toContain(game.id('william'));
  });

  describe('`go on` with nobody named (criterion 22)', () => {
    const threadFor = (name: string) => `
define conversation the-story for ${name}
  about "tea"
  beat:
    phrase ${name.toLowerCase()}-two
  beat:
    phrase ${name.toLowerCase()}-late
  conclusion:
    phrase ${name.toLowerCase()}-again
end conversation
`;
    const MORE = phrases('william-late', 'william-again', 'cara-one');

    it('goes on with William\'s running thread before Alice\'s held line', async () => {
      const game = await bootTurns(house(WILLIAM_ALWAYS + someone('Alice', { goals: tells('speak-up', 'critical', 'alice-one') }))
        + threadFor('William') + WORDS + MORE);
      await game.turnText('ask william about tea');
      expect(modelOf(game, 'alice').heldLines()).toHaveLength(1);
      expect(saidIn((await game.turnText('go on')).text)[0]).toBe('william-late');
    });

    it('goes on with a person\'s own thread before the line they hold, which `talk to` gives first', async () => {
      const source = house(WILLIAM_ALWAYS + someone('Alice', { goals: tells('speak-up', 'critical', 'alice-one') })) + threadFor('Alice') + WORDS;
      const [goesOn, talksTo] = [await bootTurns(source), await bootTurns(source)];
      for (const game of [goesOn, talksTo]) {
        await game.turnText('wait'); // her goal's line is held before her thread starts
        expect(await hers(game, 'ask alice about tea')).toEqual(['alice-two']);
        expect(modelOf(game, 'alice').heldLines()).toMatchObject([{ source: { kind: 'goal' } }]);
      }
      expect(await hers(goesOn, 'go on')).toEqual(['alice-late']);
      expect(await hers(talksTo, 'talk to alice')).toEqual(['alice-one']);
    });

    it('with no thread, two held lines come by priority, and one who cannot be reached is passed over', async () => {
      const both = '  interrupts Alice\n  interrupts Cara\n';
      const source = house(someone('William', { lines: both, goals: tells('alibi', 'low', ...EVERY_TURN) })
        + someone('Alice', { goals: tells('speak-up', 'medium', 'alice-one') })
        + someone('Cara', { goals: tells('speak-up', 'high', 'cara-one') })) + WORDS + MORE;
      const game = await bootTurns(source);
      await game.turnText('wait');
      expect(saidIn((await game.turnText('go on')).text)[0]).toBe('cara-one');
      expect(saidIn((await game.turnText('go on')).text)[0]).toBe('alice-one');

      const away = await bootTurns(source);
      await away.turnText('wait');
      away.world.moveEntity(away.id('cara'), away.id('hall'));
      expect(saidIn((await away.turnText('go on')).text)[0]).toBe('alice-one');
    });

    it('`talk to` reaches her on a sofa', async () => {
      const game = await bootTurns(house(WILLIAM_ALWAYS + someone('Alice', { goals: tells('speak-up', 'medium', 'alice-one') }), `
create the sofa
  a supporter, enterable, singular
  in the Parlor

  A sofa.
`) + WORDS);
      game.world.moveEntity(game.id('alice'), game.id('sofa'));
      await game.turnText('wait');
      expect(await hers(game, 'talk to alice')).toEqual(['alice-one']);
    });
  });

  describe('what is let go, and what is given after it', () => {
    /** A goal whose line is let go as she is asked, and what follows it. */
    const quiet = (rest = '') => `
  goal quiet, high
    say to the player:
      hold their tongue when Alice is interrupted and Alice is asked
      phrase alice-one
${rest}  end goal
`;

    it('the next line is given, and neither goal acts again that turn', async () => {
      const game = await bootTurns(house(WILLIAM_ALWAYS + someone('Alice', {
        goals: quiet('    move to the Hall\n') + tells('small', 'medium', 'alice-two') })) + WORDS);
      await game.turnText('wait');
      await game.turnText('wait');
      expect(modelOf(game, 'alice').heldLines()).toHaveLength(2);
      expect(await hers(game, 'talk to alice')).toEqual(['alice-two']);
      expect(modelOf(game, 'alice').pendingLines).toEqual([]);
      expect(game.world.getLocation(game.id('alice'))).toBe(game.id('parlor'));
    });

    it('a thread\'s held beat is given after it', async () => {
      const game = await bootTurns(house(WILLIAM_ALWAYS + someone('Alice', { goals: quiet() })) + `
define conversation the-warning for Alice
  about "manners"
  opens when before
  beat:
    phrase alice-two
  conclusion:
    phrase alice-late
end conversation
` + WORDS);
      await game.turnText('wait');
      expect(modelOf(game, 'alice').heldLines()).toHaveLength(2);
      expect(await hers(game, 'talk to alice')).toEqual(['alice-two']);
      expect(modelOf(game, 'alice').pendingLines).toEqual([]);
      expect(threadStateFor(game.world, game.id('alice'), game.player.id, 'the-warning')).toMatchObject({ beatCursor: 1 });
    });
  });

  describe('claims', () => {
    const claiming = (value: string, people: string, rest = '') => (house(people) + rest + WORDS)
      .replace('create Alice\n  a person, proper\n  in the Parlor\n  mood calm\n', 'create Alice\n  a person, proper\n  in the Parlor\n  mood calm\n  thinks the culprit is William, certain\n')
      .replace('create the Parlor', 'define fact the culprit\n  William, nobody\nend fact\n\ncreate the Parlor')
      .replace('define phrase alice-one', `define phrase alice-one, claims the culprit is ${value}`);

    it('the claim is recorded against the player who asked', async () => {
      const game = await bootTurns(claiming('nobody', WILLIAM_ALWAYS + someone('Alice', { goals: goal('alice-one', 'medium') }) + someone('Cara')));
      await game.turnText('wait');
      expect(modelOf(game, 'alice').ledger).toEqual([]);
      expect(await hers(game, 'talk to alice')).toEqual(['alice-one']);
      expect(modelOf(game, 'alice').ledger).toMatchObject([{ audience: game.player.id, claimedValue: 'nobody' }]);
    });

    it('a goal\'s line said on her own turn records its claim, against whoever it is said to', async () => {
      const game = await bootTurns(claiming('nobody', someone('Alice', { goals: goal('alice-one', 'medium') }) + someone('Cara')));
      expect(await hers(game)).toEqual(['alice-one']);
      expect(modelOf(game, 'alice').ledger).toMatchObject([{ audience: game.id('cara'), claimedValue: 'nobody' }]);
    });

    it('a lie she keeps to with the player stops a line that was meant for William', async () => {
      const game = await bootTurns(claiming('William', WILLIAM_ALWAYS + someone('Alice') + someone('Cara'), `
define initiative for Alice
  on harm:
    phrase alice-one
end initiative
`));
      const attack: ISemanticEvent = {
        id: 'evt-attack', type: 'if.event.attacked', timestamp: 0,
        entities: { actor: game.id('william'), location: game.id('parlor') }, data: { target: game.id('cara') },
      };
      putToActors(game.world, [attack]);
      await game.turnText('wait');
      const alice = modelOf(game, 'alice');
      expect(alice.heldLines()).toHaveLength(1);
      const { build } = game.story as unknown as { build: BuildContext };
      const claim = (build.runtime as unknown as { topicTables: { claimsFor(key: string): { factId: string } } }).topicTables.claimsFor('alice-one');
      alice.ledger.push({ ...claim, kind: 'claim', audience: game.player.id, claimedValue: 'nobody', turnMinted: 1, pinned: true });
      expect((await game.turnText('talk to alice')).text).toContain('Alice doesn\'t respond');
      expect(alice.heldLines()).toHaveLength(1);
      expect(alice.ledger).toMatchObject([{ claimedValue: 'nobody', pinned: true }]);
    });
  });

  it('checking whether she holds a line, and a `go on` that finds nothing, leave the random stream where it was', async () => {
    const game = await bootTurns(house(WILLIAM_ALWAYS + someone('Alice', { goals: `
  goal speak-up, medium
    say to the player:
      phrase alice-one when one chance in 2
  end goal
` })) + WORDS);
    for (let i = 0; i < 6 && !isInterrupted(game.world, game.id('alice')); i++) await game.turnText('wait');
    expect(isInterrupted(game.world, game.id('alice'))).toBe(true);
    const before = game.world.getStateValue(CHORD_RNG_KEY);
    const pending = JSON.stringify(modelOf(game, 'alice').pendingLines);
    const ready = () => game.world.getSceneRuntime()!.heldLineReady!(game.id('alice'), game.player.id);
    expect(ready()).toBe(ready());
    expect(game.world.getStateValue(CHORD_RNG_KEY)).toBe(before);
    expect(JSON.stringify(modelOf(game, 'alice').pendingLines)).toBe(pending);
  });

  it('only the player is given a line, and nobody is given one whose listener is gone', async () => {
    const game = await bootTurns(house(WILLIAM_ALWAYS + someone('Alice', { goals: goal('alice-one', 'medium') }) + someone('Cara')) + WORDS);
    await game.turnText('wait');
    const runtime = game.world.getSceneRuntime()!;
    expect(runtime.heldLineReady!(game.id('alice'), game.id('cara'))).toBeUndefined();
    expect(runtime.giveLine!(game.id('alice'), game.id('cara'))).toBeUndefined();
    expect(runtime.heldLineReady!(game.id('alice'), game.player.id)).toBe('medium');
    game.world.removeEntity(game.id('cara'));
    expect(runtime.heldLineReady!(game.id('alice'), game.player.id)).toBeUndefined();
    expect(modelOf(game, 'alice').heldLines()).toHaveLength(1);
  });

  it('the line comes with her manner beat, and a `leave` after it ends the conversation', async () => {
    const game = await bootTurns(house(WILLIAM_ALWAYS + someone('Alice') + someone('Cara')) + `
define initiative for Alice
  on harm:
    phrase alice-one
    leave
end initiative

define manner for Alice
  when Alice is calm:
    beat "She twists her glove."
end manner
` + WORDS);
    await strikeCara(game);
    const { text } = await game.turnText('talk to alice');
    expect(text.indexOf('She twists her glove.')).toBeGreaterThan(-1);
    expect(text.indexOf('"alice-one"')).toBeGreaterThan(text.indexOf('She twists her glove.'));
    expect(sceneWith(game.world, game.id('alice'))).toBeUndefined();
  });

  it('a beat whose `leave` is refused is still her thread\'s one move that turn', async () => {
    const game = await bootTurns(parlor(someone('Alice')) + `
define conversation the-warning for Alice
  about "manners"
  beat:
    phrase alice-one
    leave
  beat:
    phrase alice-two
  conclusion:
    phrase alice-late
end conversation
` + WORDS);
    const { text, events } = await game.turnText('ask alice about manners');
    expect(saidIn(text)).toEqual([]);
    expect(events.filter((e) => e.type === 'character.scene.thread-beat')).toHaveLength(1);
    expect(threadStateFor(game.world, game.id('alice'), game.player.id, 'the-warning')).toMatchObject({ beatCursor: 1 });
  });

  it('that someone spoke during the command is forgotten by the end of the turn, also when they are the player by then', async () => {
    const game = await bootTurns(house(someone('Alice').replace('a person, proper', 'a person, proper, playable')) + WORDS);
    modelOf(game, 'alice').saidDuringCommand = { goalIds: ['speak-up'] };
    game.world.changePlayer(game.id('alice'));
    await game.turnText('wait');
    expect(modelOf(game, 'alice').saidDuringCommand).toBeUndefined();
  });

  it('a confession given on asking releases its pressure', async () => {
    const game = await bootTurns(house(WILLIAM_ALWAYS + someone('Alice', { goals: tells('speak-up', 'medium', 'alice-one') })) + WORDS);
    await game.turnText('wait');
    const alice = modelOf(game, 'alice');
    alice.pressure = { value: 90, band: 'breaking' };
    const { build } = game.story as unknown as { build: BuildContext };
    build.characterRegistry!.getGoalManager(game.id('alice'))!.getActiveGoals(alice)[0].def.discharges = true;
    await game.turnText('talk to alice');
    expect(alice.pressure.band).toBe('clear');
  });
});
