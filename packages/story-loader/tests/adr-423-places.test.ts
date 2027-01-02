/**
 * adr-423-places.test.ts — ADR-423 changes 19 to 22 in play, REAL-PATH: real
 * compiler, parser, language layer and engine, real save, restore and undo.
 *
 * Behavior Statement — a vehicle's position
 *   DOES: moves the vehicle to the stop of the first row that holds.
 *   WHEN: a turn ends. With no row holding, it moves nothing.
 *   REJECTS WHEN: a row begins with `otherwise`.
 *
 * Behavior Statement — several exits in one direction
 *   DOES: moves whoever goes that way by the first line whose `while` holds,
 *         through that line's own door.
 *   REJECTS WHEN: either line has no `while` (compile); none holds (in play).
 *
 * Behavior Statement — a vehicle's arrival
 *   DOES: runs the first clause that holds, once for each arrival, however
 *         the vehicle came.
 *   REJECTS WHEN: the mover is no vehicle, the place no room it can reach, or
 *         the line stands in some other block.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/story-loader`.
 */
import type { ISaveData } from '@sharpee/core';
import { compile } from '@sharpee/chord';
import { describe, expect, it } from 'vitest';
import { bootTurns, messageIdsOf } from './helpers/boot-turns';

const HEAD = `story
  title: The Banks
  authors:
    Test Story
  id: banks
  ifid: 2E7B90C4-5A1D-4F68-B3C2-8D6E4A1F7093
  story-version: 0.0.1
`;

const ROOMS = `
create the Riverside
  a region

create the Near Bank
  a room
  in the Riverside
  north to the Yard
  in to the Ferry while the rope is slack

  Mud.

create the Far Bank
  a room
  in the Riverside

  Reeds.

create the Ferry
  a room
  out to the Near Bank while the rope is slack
  out to the Far Bank through the iron gate while the rope is hauled

  A deck.

create the iron gate
  a door, singular, openable
  starts closed

create the Yard
  a room
  north to the Gate

  Rails.

create the Gate
  a room
  admits: the cart

  Posts.

create a rope
  a thing, singular, scenery
  in the Riverside and the Ferry
  states, reversible: slack, hauled, adrift

  A wet rope.

  on the player pulling
    change the rope to hauled
    phrase done

  on the player pushing
    change the rope to adrift
    phrase done

  on the player smelling
    change the rope to slack
    phrase done
`;

const TRAMS = `
create some points
  a thing, plural, scenery
  in the Yard
  states, reversible: unset, set-north, set-south

  Points.

  on the player pulling
    change the points to set-north
    phrase done

  on the player pushing
    change the points to unset
    phrase done

  on the player smelling
    change the points to set-south
    phrase done

create a works tram
  a vehicle, singular
  in the Yard
  movement: line
  carries: in
  drive: state
  stops: the Yard, the Gate
  direction: both

  A tram.

  position
    when the points are set-north: the Gate
    when the points are set-south: the Yard

  when the works tram moves
    phrase tram-moved

  when the works tram arrives at the Gate while the rope is slack
    phrase gate-slack

  when the works tram arrives at the Gate while the rope is not slack
    phrase gate-taut

create a cart
  a vehicle, singular
  in the Yard
  movement: streets
  carries: in
  drive: player
  commands: compass

  A cart.

  when the cart arrives at the Gate
    phrase cart-in

create a horn
  a thing, singular
  in the Yard

  A horn.

  on the player pushing
    move the cart to the Gate
    phrase done

  when the cart moves
    phrase cart-moved
`;

const TAIL = (start: string) => `
create Alex
  a person
  playable
  starts in the ${start}

  You.

before the game starts
  change the player to Alex

define phrase done
  Done.

define phrase tram-moved
  A bell clangs.

define phrase gate-slack
  Halt, slack.

define phrase gate-taut
  Halt, taut.

define phrase cart-in
  The cart is in.

define phrase cart-moved
  The horn hears the cart.
`;

const STORY = (start: string) => HEAD + ROOMS + TRAMS + TAIL(start);
const errorsOf = (source: string): string[] => compile(source).diagnostics.filter((d) => d.severity === 'error').map((d) => d.code);
type B = Awaited<ReturnType<typeof bootTurns>>;
const where = (b: B, id: string) => b.world.getLocation(id);
const count = (text: string, words: string): number => text.split(words).length - 1;

describe('ADR-423 change 20: one direction, two places', () => {
  it('compiles', () => {
    expect(compile(STORY('Ferry')).diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  });

  it('leads by the line that holds, through its own door, and nowhere when none does', async () => {
    const b = await bootTurns(STORY('Ferry'));
    await b.turn('out');
    expect(where(b, b.player.id)).toBe('near-bank');
    await b.turn('in');
    expect(where(b, b.player.id)).toBe('ferry');
    await b.turn('pull rope');
    await b.turn('out');
    expect(where(b, b.player.id)).toBe('ferry'); // the gate is closed
    await b.turn('open gate');
    await b.turn('out');
    expect(where(b, b.player.id)).toBe('far-bank');
    await b.turn('in'); // the inferred way back, with the line's condition
    expect(where(b, b.player.id)).toBe('ferry');
    await b.turn('push rope');
    await b.turn('out');
    expect(where(b, b.player.id)).toBe('ferry');
  });

  it('hides each way back while its own line does not hold', async () => {
    const b = await bootTurns(STORY('Near Bank'));
    await b.turn('pull rope');
    await b.turn('in');
    expect(where(b, b.player.id)).toBe('near-bank');
  });

  it('follows the world across a save and a restore, and the path finder asks it', async () => {
    const b = await bootTurns(STORY('Ferry'));
    expect(b.world.findPath('ferry', 'near-bank')).not.toBeNull();
    expect(b.world.findPath('ferry', 'far-bank')).toBeNull();
    const engine = b.engine as unknown as { createSaveData(): ISaveData; loadSaveData(data: ISaveData): void };
    await b.turn('pull rope');
    expect(b.world.findPath('ferry', 'far-bank')).not.toBeNull();
    await b.turn('open gate');
    const save = engine.createSaveData();
    await b.turn('smell rope');
    engine.loadSaveData(save);
    await b.turn('out');
    expect(where(b, b.player.id)).toBe('far-bank');
  });

  it('refuses two lines when either has no `while`', () => {
    const plain = STORY('Ferry').replace('out to the Near Bank while the rope is slack', 'out to the Near Bank');
    expect(errorsOf(plain)).toContain('analysis.duplicate-exit');
  });
});

describe('ADR-423 change 21: scenery in several regions', () => {
  it('is in every room of its region and in the room named beside it, and nowhere else', async () => {
    const b = await bootTurns(STORY('Near Bank'));
    expect((await b.turnText('examine rope')).text).toContain('A wet rope.');
    await b.turn('in');
    expect((await b.turnText('examine rope')).text).toContain('A wet rope.');
    await b.turn('out');
    await b.turn('north');
    expect((await b.turnText('examine rope')).text).not.toContain('A wet rope.');
  });

  it('refuses a list that names a thing', () => {
    expect(errorsOf(STORY('Ferry').replace('in the Riverside and the Ferry', 'in the Riverside and the iron gate'))).toContain('analysis.backdrop-not-room');
  });
});

describe('ADR-423 changes 19 and 22: a position, and an arrival', () => {
  it('stays put while no row holds, and arrives once when one does', async () => {
    const b = await bootTurns(STORY('Yard'));
    await b.turn('wait');
    expect(where(b, 'works-tram')).toBe('yard');
    const go = await b.turnText('pull points');
    expect(go.text.indexOf('The works tram arrives at the Gate.')).toBeGreaterThan(-1);
    expect(go.text.indexOf('The works tram arrives at the Gate.')).toBeLessThan(go.text.indexOf('Halt, slack.'));
    expect(where(b, 'works-tram')).toBe('gate');
    expect(messageIdsOf(go.events).filter((id) => id === 'gate-slack')).toHaveLength(1);
    expect(messageIdsOf(go.events).filter((id) => id === 'tram-moved')).toHaveLength(1);
    expect(messageIdsOf(await b.turn('wait'))).not.toContain('gate-slack');
    await b.turn('push points');
    expect(where(b, 'works-tram')).toBe('gate');
    await b.turn('undo');
    await b.turn('smell points');
    expect(where(b, 'works-tram')).toBe('yard');
  });

  it('runs when the player drives it, after the room, and prints no arrival of the platform\'s', async () => {
    const b = await bootTurns(STORY('Yard'));
    await b.turn('enter cart');
    const { text } = await b.turnText('north');
    expect(where(b, 'cart')).toBe('gate');
    expect(count(text, 'The cart is in.')).toBe(1);
    expect(text.indexOf('Posts.')).toBeLessThan(text.indexOf('The cart is in.'));
    expect(text).not.toContain('arrives at');
    expect(count(text, 'The horn hears the cart.')).toBe(1);
  });

  it('runs once for `move`, and `when … moves` beside it (issue 1079)', async () => {
    const b = await bootTurns(STORY('Yard'));
    const ids = messageIdsOf(await b.turn('push horn'));
    expect(ids.filter((id) => id === 'cart-in')).toHaveLength(1);
    expect(ids.filter((id) => id === 'cart-moved')).toHaveLength(1);
    expect(messageIdsOf(await b.turn('push horn'))).not.toContain('cart-in');
  });

  it('refuses each line that cannot be', () => {
    const S = STORY('Yard');
    expect(errorsOf(S.replace('    when the points are set-south: the Yard', '    otherwise: the Yard'))).toContain('parse.removed-position-otherwise');
    expect(errorsOf(S.replace('when the cart arrives at the Gate\n', 'when Alex arrives at the Gate\n'))).toContain('analysis.arrival-not-a-vehicle');
    expect(errorsOf(S.replace('when the cart arrives at the Gate\n', 'when the cart arrives at the Riverside\n'))).toContain('analysis.arrival-place');
    expect(errorsOf(S.replace('  when the cart moves\n', '  when the cart arrives at the Gate\n'))).toContain('analysis.arrival-elsewhere');
    expect(errorsOf(S.replace('arrives at the Gate while the rope is slack', 'arrives at the Gate'))).toContain('analysis.clause-needs-while');
  });
});

describe('ways that share a direction, written and implied', () => {
  const small = (rooms: string, start: string, more = ''): string => `${HEAD}
${rooms}
create a lever
  a thing, singular, scenery
  in the Attic and the Cellar and the Barn
  states, reversible: red, green, blue

  A lever.

  on the player pulling
    change the lever to green

  on the player pushing
    change the lever to blue
${more}${TAIL(start)}`;
  const room = (name: string, lines = ''): string => `create the ${name}\n  a room\n${lines}\n  ${name} floor.\n\n`;
  const DOOR = 'create an oak door\n  a door, singular, openable\n  starts closed\n\n';

  it('two lines to one room: each way back is its own line\'s, door and all', async () => {
    const b = await bootTurns(small(
      room('Attic', '  north to the Cellar through the oak door while the lever is red\n  north to the Cellar while the lever is green\n') + room('Cellar') + room('Barn') + DOOR, 'Attic'));
    await b.turn('north');
    expect(where(b, b.player.id)).toBe('attic'); // the door is closed
    await b.turn('pull lever');
    await b.turn('north');
    expect(where(b, b.player.id)).toBe('cellar');
    await b.turn('south');
    expect(where(b, b.player.id)).toBe('attic');
  });

  it('two rooms that make one way back: it leads to the one whose line holds', async () => {
    const b = await bootTurns(small(
      room('Attic', '  north to the Cellar while the lever is red\n') + room('Barn', '  north to the Cellar while the lever is green\n') + room('Cellar'), 'Attic'));
    await b.turn('north');
    await b.turn('south');
    expect(where(b, b.player.id)).toBe('attic');
    await b.turn('north');
    await b.turn('pull lever');
    await b.turn('south');
    expect(where(b, b.player.id)).toBe('barn');
  });

  it('a save restores into a story that has a second line, with its door and its way back', async () => {
    const before = small(room('Attic', '  north to the Cellar while the lever is red\n') + room('Cellar') + room('Barn'), 'Attic');
    const after = small(room('Attic', '  north to the Cellar while the lever is red\n  north to the Barn through the oak door while the lever is green\n') + room('Cellar') + room('Barn') + DOOR, 'Attic');
    type Saver = { createSaveData(): ISaveData; loadSaveData(data: ISaveData): void };
    const old = await bootTurns(before);
    await old.turn('wait');
    const save = (old.engine as unknown as Saver).createSaveData();
    const b = await bootTurns(after);
    (b.engine as unknown as Saver).loadSaveData(save);
    await b.turn('pull lever');
    await b.turn('open oak door');
    await b.turn('north');
    expect(where(b, b.player.id)).toBe('barn');
    await b.turn('south');
    expect(where(b, b.player.id)).toBe('attic');
  });

  it('two passages that begin alike keep their own words', async () => {
    const passage = (to: string, words: string, state: string) => `\n  passage to the ${to}\n    grammar\n      scramble up\n      ${words}\n    while the lever is ${state}\n`;
    const source = small(room('Attic', passage('Cellar', 'climb the rope', 'red') + passage('Barn', 'shin up', 'green')) + room('Cellar') + room('Barn'), 'Attic');
    const red = await bootTurns(source);
    await red.turn('shin up');
    expect(where(red, red.player.id)).toBe('attic');
    await red.turn('scramble up');
    expect(where(red, red.player.id)).toBe('cellar');
    const green = await bootTurns(source);
    await green.turn('pull lever');
    await green.turn('scramble up');
    expect(where(green, green.player.id)).toBe('barn');
  });

  it('refuses a passage with no `while` beside either of two it shares words with', () => {
    const p = (words: string[], tail: string) => `\n  passage to the Cellar\n    grammar\n${words.map((w) => `      ${w}\n`).join('')}${tail}`;
    const source = small(room('Attic', p(['scramble up'], '    while the lever is red\n') + p(['scramble up', 'shin up'], '    while the lever is green\n') + p(['shin up'], '')) + room('Cellar') + room('Barn'), 'Attic');
    expect(errorsOf(source)).toEqual(['analysis.duplicate-exit']);
  });
});

describe('a player who rides in', () => {
  it('meets the room\'s `after the player entering`, and stays in the cart', async () => {
    const source = STORY('Yard').replace('  Posts.\n', '  Posts.\n\n  after the player entering\n    phrase gate-slack\n').replace('create a cart\n', 'create a cart\n');
    const b = await bootTurns(source);
    await b.turn('enter cart');
    const ids = messageIdsOf(await b.turn('north'));
    expect(ids.filter((id) => id === 'gate-slack')).toHaveLength(1);
    expect(where(b, b.player.id)).toBe('cart');
    expect(where(b, 'cart')).toBe('gate');
  });
});
