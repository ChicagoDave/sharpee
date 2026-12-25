/**
 * adr-421-who-speaks.test.ts — who speaks first, on the real engine: compiled
 * Chord, the real loader, parser, language and turn cycle (ADR-421).
 *
 * With today's goal and initiative syntax: priority and file order between
 * characters (criterion 2), everyone with a row reacting (the first half of
 * 18), and a reaction's line that waits with its question.
 *
 * Owner context: story-loader tests
 */
import { describe, expect, it } from 'vitest';
import type { IRCondition } from '@sharpee/chord';
import type { ISemanticEvent } from '@sharpee/core';
import { CharacterModelTrait, sceneWith } from '@sharpee/world-model';
import { CHORD_RNG_KEY } from '../src';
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
