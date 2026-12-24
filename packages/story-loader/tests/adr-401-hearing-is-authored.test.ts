/**
 * ADR-401 on the REAL path: a compiled story, driven by the real engine,
 * where a sound is heard only where the story says. Assertions read the
 * heard events, the states `after hearing` and `can hear` clauses change,
 * and the text the player reads.
 *
 * Covers Acceptance 1 (three rooms in a row, one-way, a closed door),
 * 5 (`can hear` agrees with the delivery), 8 (LISTEN, closed containers,
 * save and restore) and the `heard from afar:` line (issue 751).
 *
 * Public interface: none (test module).
 * Owner context: story-loader tests.
 */
import { describe, expect, it } from 'vitest';
import type { ISemanticEvent } from '@sharpee/core';
import { SOUND_EVENT_TYPES, type IAudibilityEvent } from '@sharpee/if-domain';
import { HearingBehavior, WorldModel } from '@sharpee/world-model';
import { CHORD_STATE_PREFIX } from '../src/state-keys';
import { bootTurns, eventsOfType, type BootedTurns } from './helpers/boot-turns';

/** A hearer with a state per way of asking: the sound reached it, and the condition holds. */
const hearer = (name: string, trait: string, room: string): string => `
create the ${name} friar
  a person${trait ? `, ${trait}` : ''}
  in the ${room}
  states: idle, rung

  A friar.
${trait ? `
  after hearing the tolling
    change the ${name} friar to rung
  end after
` : ''}
create the ${name} board
  a thing, singular, scenery
  in the Hall
  states: blank, heard

  A board.

  on every turn while the ${name} friar can hear the bell
    change the ${name} board to heard
  end on
`;

/** Hall, Cell and Yard in a row, with the bell in the Hall and the player where told. */
const priory = (hallExit: string, cellExit: string, player = 'Hall'): string => `story
  title: Priory
  authors:
    T
  id: priory
  story-version: 0.0.1

define sound tolling
  heard: The bell tolls over your head.
  heard from afar: A bell tolls in another room.
end sound

create the Hall
  a room
  ${hallExit}

  A hall.

create the Cell
  a room
  ${cellExit}

  A cell.

create the Yard
  a room

  A yard.

create the oak door
  a door, singular, openable

  An oak door.

create the bell
  a thing, singular, scenery
  in the Hall

  A bell.

  on every turn
    play sound tolling
  end on
${hearer('near', 'listener', 'Cell')}${hearer('far', 'listener', 'Yard')}${hearer('keen', 'acute-hearing', 'Yard')}${hearer('deaf', '', 'Hall')}
create the monk
  a person, playable
  in the ${player}

  A novice.

before the game starts
  change the player to the monk
end before
`;

/** The door's own block, taken out of a story whose exits do not use it. */
const DOOR = '\ncreate the oak door\n  a door, singular, openable\n\n  An oak door.\n';

const stateOf = (booted: BootedTurns, id: string) => booted.world.getStateValue(CHORD_STATE_PREFIX + booted.id(id));

/** Who the bell reached this turn, with how clearly. */
const reached = (events: ISemanticEvent[]): Record<string, string> =>
  Object.fromEntries(eventsOfType(events, SOUND_EVENT_TYPES.AUDIBILITY_HEARD)
    .map((e) => [e.entities.target!, (e.data as IAudibilityEvent).audibilityTier]));

describe('a sound crosses a way the story marks (Acceptance 1)', () => {
  it('reaches a listener over the marked way, an acute hearer over any, and nobody else beyond', async () => {
    const booted = await bootTurns(priory('north to the Cell, audible', 'north to the Yard').replace(DOOR, ''));
    expect(reached(await booted.turn('wait'))).toEqual({ monk: 'full', 'near-friar': 'full', 'keen-friar': 'fragments' });
    expect(['near', 'far', 'keen', 'deaf'].map((name) => stateOf(booted, `${name}-friar`))).toEqual(['rung', 'idle', 'rung', 'idle']);
  });

  it('crosses two marked ways in a row, less clearly', async () => {
    const booted = await bootTurns(priory('north to the Cell, audible', 'north to the Yard, audible').replace(DOOR, ''));
    expect(reached(await booted.turn('wait'))['far-friar']).toBe('fragments');
  });

  it('a one-way marked exit carries only the way it leads', async () => {
    const out = await bootTurns(priory('north to the Cell, one-way, audible', 'north to the Yard').replace(DOOR, ''));
    expect(reached(await out.turn('wait'))['near-friar']).toBe('full');
    const back = await bootTurns(priory('west to the Yard', 'south to the Hall, one-way').replace(DOOR, ''));
    expect(reached(await back.turn('wait'))['near-friar']).toBeUndefined();
  });

  it('a closed door on a marked way lowers the tier, and opening it raises it', async () => {
    const booted = await bootTurns(priory('north to the Cell through the oak door, audible', 'north to the Yard'));
    expect(reached(await booted.turn('wait'))['near-friar']).toBe('presence-only');
    expect(reached(await booted.turn('open door'))['near-friar']).toBe('full');
  });
});

describe('`can hear` and the delivery give one answer (Acceptance 5)', () => {
  it.each([
    ['marked', 'north to the Cell, audible'],
    ['unmarked', 'north to the Cell'],
  ])('over a way that is %s', async (_what, exit) => {
    const booted = await bootTurns(priory(exit, 'north to the Yard').replace(DOOR, ''));
    const heard = reached(await booted.turn('wait'));
    for (const name of ['near', 'far', 'keen', 'deaf']) {
      expect([name, stateOf(booted, `${name}-board`) === 'heard']).toEqual([name, heard[`${name}-friar`] !== undefined]);
    }
    expect(heard['near-friar'] !== undefined).toBe(exit.endsWith('audible'));
  });
});

describe('the line the player reads says where the sound is (issues 751 and 753)', () => {
  it('prints `heard:` in the sound\'s own room', async () => {
    const booted = await bootTurns(priory('north to the Cell, audible', 'north to the Yard').replace(DOOR, ''));
    const { text } = await booted.turnText('wait');
    expect(text).toContain('The bell tolls over your head.');
    expect(text).not.toContain('in another room');
  });

  it('prints `heard from afar:` in the next room, though the sound arrives in full', async () => {
    const booted = await bootTurns(priory('north to the Cell, audible', 'north to the Yard', 'Cell').replace(DOOR, ''));
    const { events, text } = await booted.turnText('wait');
    expect(reached(events).monk).toBe('full');
    expect(text).toContain('A bell tolls in another room.');
    expect(text).not.toContain('over your head');
  });

  it('prints nothing in the next room when the sound states no `heard from afar:`', async () => {
    const source = priory('north to the Cell, audible', 'north to the Yard', 'Cell').replace(DOOR, '')
      .replace('  heard from afar: A bell tolls in another room.\n', '');
    expect(source).not.toContain('heard from afar');
    const { events, text } = await (await bootTurns(source)).turnText('wait');
    expect(reached(events).monk).toBe('full');
    expect(text).not.toContain('toll');
  });

  it('prints neither over an unmarked way', async () => {
    const booted = await bootTurns(priory('north to the Cell', 'north to the Yard', 'Cell').replace(DOOR, ''));
    expect((await booted.turnText('wait')).text).not.toContain('bell tolls');
  });
});

/** The player in the Hall, a chime next door, and two things shut in a box. */
const listening = (mark: string): string => `story
  title: Chimes
  authors:
    T
  id: chimes
  story-version: 0.0.1

define sound ticking
  heard: Tick, tick.
end sound

create the Hall
  a room
  north to the Porch${mark}

  A hall.

create the Porch
  a room

  A porch.

create the chime
  a thing, singular, loud
  in the Porch

  A chime.

create the box
  a container, singular, openable
  in the Hall

  A box.

create the watch
  a thing, singular
  in the box

  A watch.

  on every turn
    play sound ticking
  end on

create the alarm
  a thing, singular, loud
  in the box

  An alarm.

create the hound
  a person, acute-hearing
  in the Porch

  A hound.

create the monk
  a person, playable
  in the Hall

  A novice.

before the game starts
  change the player to the monk
end before
`;

describe('LISTEN and closed containers follow the same rule (Acceptance 8)', () => {
  it('LISTEN names a sounding thing over a marked way, by name and on its own', async () => {
    const booted = await bootTurns(listening(', audible'));
    expect((await booted.turnText('listen to chime')).text).toContain('chime is making a noise');
    expect((await booted.turnText('listen')).text).toContain('chime');
  });

  it('LISTEN refuses it over an unmarked way', async () => {
    const booted = await bootTurns(listening(''));
    expect((await booted.turnText('listen to chime')).text).toContain("can't see any such thing");
    expect((await booted.turnText('listen')).text).not.toContain('chime');
  });

  it('a quiet thing in a closed box is not heard by the command, the condition or the delivery, until it is open', async () => {
    const booted = await bootTurns(listening(''));
    const { world, id } = booted;
    const canHear = (thing: string) => HearingBehavior.canHear(world.playerCharacter, world.getEntity(id(thing))!, world);
    const shut = await booted.turnText('listen to watch');
    expect(shut.text).toContain("can't see any such thing");
    expect(shut.text).not.toContain('Tick, tick.');
    expect(reached(shut.events).monk).toBeUndefined();
    expect([canHear('watch'), canHear('alarm')]).toEqual([false, true]);
    expect((await booted.turnText('listen to alarm')).text).toContain('alarm is making a noise');

    const opened = await booted.turnText('open box');
    expect(canHear('watch')).toBe(true);
    expect(opened.text).toContain('Tick, tick.');
  });

  it('a raised sound made in a closed box is delivered', async () => {
    const booted = await bootTurns(listening(''));
    const { world, id, engine } = booted;
    const made = { sourceEntity: id('alarm'), sourceLocation: id('hall'), kind: 'ringing' };
    const heardAt = (volumeTier: 'normal' | 'raised') =>
      reached(engine.soundDispatcher.dispatch([{ ...made, volumeTier }], world, 1)).monk;
    expect([heardAt('normal'), heardAt('raised')]).toEqual([undefined, 'full']);
  });

  it('a save restores the marked way and the acute hearer', async () => {
    const { world, id } = await bootTurns(listening(', audible'));
    const restored = new WorldModel();
    restored.loadJSON(world.toJSON());
    const chime = restored.getEntity(id('chime'))!;
    expect(HearingBehavior.canHear(restored.getEntity(id('monk'))!, chime, restored)).toBe(true);
    const unmarked = await bootTurns(listening(''));
    const later = new WorldModel();
    later.loadJSON(unmarked.world.toJSON());
    const box = later.getEntity(id('box'))!;
    expect(HearingBehavior.canHear(later.getEntity(id('monk'))!, later.getEntity(id('chime'))!, later)).toBe(false);
    expect(HearingBehavior.canHear(later.getEntity(id('hound'))!, box, later)).toBe(true);
  });
});
