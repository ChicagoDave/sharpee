/**
 * ADR-401 on the REAL path: a compiled story, driven by the real engine,
 * where a sound is heard only where the story says. Assertions read the
 * heard events, the states `after hearing` and `can hear` clauses change,
 * and the text the player reads.
 *
 * Covers Acceptance 1 (three rooms in a row, one-way, a closed door),
 * 5 (`can hear` agrees with the delivery), 7 (a spoken line and its sound), 8 (LISTEN, closed containers,
 * save and restore) and the `heard from afar:` line (issue 751).
 *
 * Public interface: none (test module).
 * Owner context: story-loader tests.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CharacterPhaseRegistry } from '@sharpee/character';
import type { ISemanticEvent } from '@sharpee/core';
import { SOUND_EVENT_TYPES, type IAudibilityEvent } from '@sharpee/if-domain';
import { CharacterModelTrait, HearingBehavior, WorldModel } from '@sharpee/world-model';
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

/**
 * Vey talks in the Refectory and Brannoc listens next door. Her thread, a
 * topic table and the lines two others say give every way a line comes out.
 */
const refectory = ({ exit = 'east to the Cloister, audible', light = '', goal = '', player = 'Refectory', price = 'vey-names-price', orrinListens = false } = {}): string => `story
  title: Refectory
  authors:
    T
  id: refectory
  story-version: 0.0.1

create the Refectory
  a room${light}
  ${exit}

  A long room of benches.

create the Cloister
  a room

  A covered walk.
${exit.includes('oak door') ? DOOR : ''}
create Vey
  a person, proper
  in the Refectory
  mood calm

  The keeper.
${goal}
create Orrin
  a person, proper${orrinListens ? ', listener' : ''}
  in the Refectory
  mood calm

  A lay brother.
${orrinListens ? `
  after hearing vey-names-price
    phrase orrin-nods
  end after
` : ''}
create Dora
  a person, proper
  in the Refectory

  A novice.

create Brannoc
  a person, proper, listener
  in the Cloister
  mood calm

  The prior.

  after hearing ${price}
    make Brannoc know the price, told
  end after

create Alex
  a person, playable
  in the ${player}

  You.

before the game starts
  change the player to Alex
end before

define conversation the-bargain for Vey
  about "the page"
  beat:
    phrase vey-has-it
  beat:
    phrase vey-names-price
  on parting:
    phrase vey-parts
  conclusion:
    phrase vey-concluded
end conversation

define topics for Vey
  about "the toll":
    phrase vey-names-price
end topics

define phrase orrin-nods
  Orrin nods.
end phrase

define phrase vey-has-it
  "I have it," says Vey.
end phrase

define phrase vey-names-price
  "Here is my price," says Vey.
end phrase

define phrase vey-concluded
  "Then we've said it," says Vey.
end phrase

define phrase vey-parts
  "Another time," says Vey.
end phrase
`;

const PRICE = '"Here is my price," says Vey.';
const timesIn = (text: string, line: string): number => text.split(line).length - 1;
/** A goal of Vey's that says the price first thing, to someone or to nobody in particular. */
const says = (to?: string): string => `
  goal name-the-price, high
    say vey-names-price${to === undefined ? '' : ` to ${to}`}
  end goal
`;

/** Boot the refectory and read what Brannoc makes of what he hears. */
async function speaking(options?: Parameters<typeof refectory>[0]) {
  const booted = await bootTurns(refectory(options));
  const model = booted.world.getEntity(booted.id('brannoc'))!.get(CharacterModelTrait)!;
  return { ...booted, knowsPrice: () => model.knows('price') };
}

describe('a spoken line is an event with a sound side (Acceptance 7)', () => {
  afterEach(() => vi.restoreAllMocks());

  /** Chord has no word for how loudly someone speaks, so the voice is set where a TypeScript story sets it. */
  const speakDramatically = (id: string): void => {
    const configured = CharacterPhaseRegistry.prototype.getConfig;
    vi.spyOn(CharacterPhaseRegistry.prototype, 'getConfig').mockImplementation(function (this: CharacterPhaseRegistry, entityId) {
      const config = configured.call(this, entityId);
      if (entityId !== id) return config;
      return { ...config, propagationProfile: { tendency: 'mute', audience: 'anyone', pace: 'gradual', coloring: 'dramatic' } };
    });
  };

  it('a player who sees two others talking reads the line as written, and hears no speech', async () => {
    const { turnText } = await speaking({ goal: says('Orrin') });
    const { events, text } = await turnText('wait');
    expect(eventsOfType(events, 'character.scene.utterance').map((e) => e.entities.target)).toEqual(['orrin']);
    expect(timesIn(text, PRICE)).toBe(1);
    expect(text).not.toContain('You hear');
    expect(reached(events)).toEqual({ brannoc: 'full' });
  });

  it('a listener over a marked way hears a line said to the player on the speaker\'s own turn, and acts on it', async () => {
    const { turn, turnText, knowsPrice } = await speaking();
    await turn('ask vey about page');
    expect(knowsPrice()).toBe(false);
    const { events, text } = await turnText('wait');
    expect(reached(events)).toEqual({ brannoc: 'full' });
    expect(knowsPrice()).toBe(true);
    expect(timesIn(text, PRICE)).toBe(1);
  });

  it.each([['a thread', ['ask vey about page', 'ask vey about page']], ['a topic table', ['ask vey about toll']]])(
    'hears the answer to a question, from %s, and the one who asked reads it once',
    async (_from, commands) => {
      const { turnText, knowsPrice } = await speaking();
      let last = await turnText(commands[0]);
      for (const command of commands.slice(1)) last = await turnText(command);
      expect(knowsPrice()).toBe(true);
      expect(timesIn(last.text, PRICE)).toBe(1);
      expect(last.text).not.toContain('You hear');
    },
  );

  it('hears the parting line, which the player walking out over the marked way reads once', async () => {
    const { turn, turnText, knowsPrice } = await speaking({ price: 'vey-parts' });
    await turn('ask vey about page');
    const { text } = await turnText('east');
    expect(timesIn(text, '"Another time," says Vey.')).toBe(1);
    expect(knowsPrice()).toBe(true);
  });

  it.each([
    ['someone with no character model', 'Dora'],
    ['nobody in particular', undefined],
  ])('a line to %s is a line like any other', async (_whom, to) => {
    const { turnText, knowsPrice } = await speaking({ goal: says(to) });
    const { events, text } = await turnText('wait');
    expect(eventsOfType(events, 'character.goal.step')).toEqual([]);
    expect(timesIn(text, PRICE)).toBe(1);
    expect(reached(events)).toEqual({ brannoc: 'full' });
    expect(knowsPrice()).toBe(true);
  });

  it('a line to someone in another room waits until the two are together (ADR-421 D4)', async () => {
    const { world, id, turnText } = await speaking({ goal: says('Brannoc') });
    const apart = await turnText('wait');
    expect(eventsOfType(apart.events, 'character.line.spoken')).toEqual([]);
    expect(reached(apart.events)).toEqual({});
    world.moveEntity(id('brannoc'), id('refectory'));
    expect(timesIn((await turnText('wait')).text, PRICE)).toBe(1);
    expect(timesIn((await turnText('wait')).text, PRICE)).toBe(0);
  });

  it('a normal voice behind a closed door is heard without its words, and the clause does not run', async () => {
    const { turn, knowsPrice } = await speaking({ exit: 'east to the Cloister through the oak door, audible' });
    expect(reached(await turn('ask vey about toll'))).toEqual({ brannoc: 'presence-only' });
    expect(knowsPrice()).toBe(false);
  });

  it('a raised voice behind a closed door arrives muffled, and the clause runs, for an answer and for a line of her own', async () => {
    speakDramatically('vey');
    const answer = await speaking({ exit: 'east to the Cloister through the oak door, audible' });
    const speech = (await answer.turn('ask vey about toll')).filter((e) => e.type === SOUND_EVENT_TYPES.AUDIBILITY_HEARD && e.entities.actor === 'vey');
    expect(reached(speech)).toEqual({ brannoc: 'muffled' });
    expect(answer.knowsPrice()).toBe(true);

    const own = await speaking({ exit: 'east to the Cloister through the oak door, audible', goal: says('Orrin') });
    expect(reached(await own.turn('wait'))).toEqual({ brannoc: 'muffled' });
    expect(own.knowsPrice()).toBe(true);
  });

  it('over an unmarked way nobody hears it', async () => {
    const { turn, knowsPrice } = await speaking({ exit: 'east to the Cloister' });
    expect(reached(await turn('ask vey about toll'))).toEqual({});
    expect(knowsPrice()).toBe(false);
  });

  it('a player next door hears the line two others say', async () => {
    const { turnText } = await speaking({ goal: says('Orrin'), player: 'Cloister' });
    const { events, text } = await turnText('wait');
    expect(reached(events).alex).toBe('full');
    expect(timesIn(text, 'You hear: ""Here is my price," says Vey."')).toBe(1);
    // The line as written is marked as elsewhere, and a client does not show it.
    expect(eventsOfType(events, 'character.line.spoken').map((e) => e.presence)).toEqual(['absent']);
  });

  it.each([['Orrin himself', 'Orrin'], ['someone else in front of him', 'Dora']])(
    'a listener who sees a line said to %s gets it once, by sight',
    async (_whom, to) => {
      const { turnText } = await speaking({ goal: says(to), orrinListens: true });
      const { events, text } = await turnText('wait');
      expect(reached(events)).toEqual({ brannoc: 'full' });
      expect(timesIn(text, 'Orrin nods.')).toBe(1);
    },
  );

  it('in the dark the player hears the line instead of reading it', async () => {
    const { turnText } = await speaking({ goal: says('Orrin'), light: ', dark' });
    const { events, text } = await turnText('wait');
    expect(eventsOfType(events, 'character.line.spoken').map((e) => e.perceived)).toEqual([false]);
    expect(reached(events)).toEqual({ alex: 'full', brannoc: 'full' });
    expect(text).toContain('You hear: ');
    expect(eventsOfType(events, SOUND_EVENT_TYPES.AUDIBILITY_HEARD).filter((e) => e.entities.target === 'alex')).toHaveLength(1);
  });
});
