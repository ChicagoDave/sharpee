/**
 * ADR-401's Chord words on the REAL path: a compiled story, loaded through
 * the loader and driven by the real engine. Assertions read the world's
 * exits and traits, and the state a `can hear` clause changes.
 *
 * Behavior Statements:
 *   wireExit   DOES set `audible` on the world's exit for a line that says
 *              so, and on the exit back unless the line is one-way. When
 *              both rooms write the exit, either line may say it, in either
 *              order. REJECTS: an unmarked exit, a passage's way back.
 *   acute-hearing  DOES lower to AcuteHearingTrait.
 *   can hear   DOES answer as HearingBehavior does, at the thing's loudness.
 *              REJECTS (false): an unmarked way, a subject who hears nothing.
 *
 * Owner context: story-loader tests.
 */
import { describe, expect, it } from 'vitest';
import { Direction, type ExitKey, HearingBehavior, RoomBehavior, TraitType, type WorldModel } from '@sharpee/world-model';
import { CHORD_STATE_PREFIX } from '../src/state-keys';
import { bootTurns } from './helpers/boot-turns';

const HEADER = `story
  title: Priory
  authors:
    T
  id: priory
  story-version: 0.0.1
  use action-sounds
`;

const CLOSING = `
create the monk
  a person, playable
  in the Hall

  A novice.

before the game starts
  change the player to the monk
end before
`;

/** Two rooms joined by the given lines, the Hall declared first or last. */
const pair = (hallLine: string, cellLine: string, hallFirst = true): string => {
  const hall = `\ncreate the Hall\n  a room\n${hallLine}\n  A hall.\n`;
  const cell = `\ncreate the Cell\n  a room\n${cellLine}\n  A cell.\n`;
  const door = hallLine.includes('oak door') ? '\ncreate the oak door\n  a door, singular\n  openable\n\n  An oak door.\n' : '';
  return HEADER + (hallFirst ? hall + cell : cell + hall) + door + CLOSING;
};

/** Whether a room's exit carries sound, or that the room has no such exit. */
const audible = (world: WorldModel, roomId: string, way: ExitKey): boolean | 'no exit' => {
  const exit = RoomBehavior.getExit(world.getEntity(roomId)!, way);
  return exit ? exit.audible === true : 'no exit';
};

const bothWays = async (source: string): Promise<{ out: boolean | 'no exit'; back: boolean | 'no exit' }> => {
  const { world, id } = await bootTurns(source);
  return { out: audible(world, id('hall'), Direction.NORTH), back: audible(world, id('cell'), Direction.SOUTH) };
};

describe('an `audible` exit in the world', () => {
  it.each([
    ['one line', '  north to the Cell, audible\n', '', { out: true, back: true }],
    ['no mark', '  north to the Cell\n', '', { out: false, back: false }],
    ['a one-way line', '  north to the Cell, one-way, audible\n', '', { out: true, back: 'no exit' }],
    ['both lines, the Hall says it', '  north to the Cell, audible\n', '  south to the Hall\n', { out: true, back: true }],
    ['both lines, the Cell says it', '  north to the Cell\n', '  south to the Hall, audible\n', { out: true, back: true }],
    ['both one-way, the Hall says it', '  north to the Cell, one-way, audible\n', '  south to the Hall, one-way\n', { out: true, back: false }],
    ['a one-way line says it, and a plain line leads back', '  north to the Cell, one-way, audible\n', '  south to the Hall\n', { out: true, back: false }],
    ['a door, one line', '  north to the Cell through the oak door, audible\n', '', { out: true, back: true }],
    ['a door, only the line back says it', '  north to the Cell through the oak door\n', '  south to the Hall through the oak door, audible\n', { out: true, back: true }],
  ])('%s', async (_what, hallLine, cellLine, expected) => {
    expect(await bothWays(pair(hallLine, cellLine))).toEqual(expected);
    // The answer does not depend on which room the story declares first.
    expect(await bothWays(pair(hallLine, cellLine, false))).toEqual(expected);
  });

  it('a passage carries its own way only', async () => {
    const { world, id } = await bootTurns(pair(
      '  north to the Cell\n  passage to the Cell\n    grammar\n      climb the rope\n    audible\n  end passage\n',
      '',
    ));
    expect(audible(world, id('hall'), 'passage:climb-the-rope' as ExitKey)).toBe(true);
    expect(audible(world, id('hall'), Direction.NORTH)).toBe(false);
    expect(audible(world, id('cell'), Direction.SOUTH)).toBe(false);
  });
});

/** Everyone who might hear the clock, and a board per hearer their `can hear` clause changes. */
const HEARERS = `${HEADER}
create the Hall
  a room
  north to the Cell, audible
  east to the Yard

  A hall.

create the Cell
  a room

  A cell.

create the Yard
  a room

  A yard.

create the clock
  a thing, singular
  in the Hall

  A clock.
${[
  ['near', 'listener', 'Cell'],
  ['far', 'listener', 'Yard'],
  ['keen', 'acute-hearing', 'Yard'],
  ['deaf', '', 'Hall'],
].map(([name, trait, room]) => `
create the ${name} friar
  a person${trait ? `, ${trait}` : ''}
  in the ${room}

  A friar.

create the ${name} board
  a thing, singular, scenery
  in the Hall
  states: blank, heard

  A board.

  on every turn while the ${name} friar can hear the clock
    change the ${name} board to heard
  end on
`).join('')}${CLOSING}`;

describe('acute-hearing and `can hear`', () => {
  it('`acute-hearing` gives the person its trait, and nobody else', async () => {
    const { world, id } = await bootTurns(HEARERS);
    expect(world.getEntity(id('keen-friar'))!.has(TraitType.ACUTE_HEARING)).toBe(true);
    expect(world.getEntity(id('near-friar'))!.has(TraitType.ACUTE_HEARING)).toBe(false);
  });

  it('is true over a marked way and for an acute hearer, and false over an unmarked way and for someone who hears nothing', async () => {
    const { world, id, turn } = await bootTurns(HEARERS);
    const board = (name: string) => world.getStateValue(CHORD_STATE_PREFIX + id(`${name}-board`));
    for (const name of ['near', 'far', 'keen', 'deaf']) expect(board(name)).toBe('blank');
    await turn('wait');
    expect({ near: board('near'), far: board('far'), keen: board('keen'), deaf: board('deaf') })
      .toEqual({ near: 'heard', far: 'blank', keen: 'heard', deaf: 'blank' });
  });
});

describe('loudness, and an exit that comes and goes', () => {
  const thing = (name: string, traits: string) => `
create the ${name}
  a thing, singular${traits}
  in the box
  states: quiet, heard

  Small.

  on every turn while the monk can hear the ${name}
    change the ${name} to heard
  end on
`;

  it('the player hears a `loud` thing in a closed box, and not an ordinary one', async () => {
    const { world, id, turn } = await bootTurns(`${HEADER}
create the Hall
  a room

  A hall.

create the box
  a container, singular, openable
  in the Hall

  A box.
${thing('alarm', ', loud')}${thing('watch', '')}${CLOSING}`);
    const state = (name: string) => world.getStateValue(CHORD_STATE_PREFIX + id(name));
    await turn('wait');
    expect([state('alarm'), state('watch')]).toEqual(['heard', 'quiet']);
    await turn('open box');
    await turn('wait');
    expect(state('watch')).toBe('heard');
  });

  it('an `audible` exit carries sound only while its `while` holds', async () => {
    const { world, id, turn } = await bootTurns(`${HEADER}
create the Hall
  a room
  north to the Cell, audible while the clock is struck

  A hall.

create the Cell
  a room

  A cell.

create the clock
  a thing, singular
  in the Hall
  states: idle, struck

  A clock.

  on the player examining
    change the clock to struck
  end on

create the friar
  a person, listener
  in the Cell

  A friar.
${CLOSING}`);
    const hears = () => HearingBehavior.canHear(world.getEntity(id('friar'))!, world.getEntity(id('clock'))!, world);
    expect(hears()).toBe(false);
    await turn('examine clock');
    expect(hears()).toBe(true);
  });
});
