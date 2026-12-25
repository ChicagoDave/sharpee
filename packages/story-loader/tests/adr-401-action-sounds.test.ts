/**
 * ADR-401 D3 and D4 on the REAL path: a compiled story, driven by the real
 * engine, where the act of someone out of sight is heard when the story says
 * `use action-sounds`. Assertions read the heard events, the text the player
 * reads, what an NPC perceived, and what a character knows.
 *
 * Covers Acceptance 3 (a story without the line: no action makes a sound,
 * apart from speech) and Acceptance 4 (one side of an act per hearer).
 *
 * The tests add only two behaviors: one runs the act the test asks for, one
 * writes down what its NPC perceived.
 *
 * Public interface: none (test module).
 * Owner context: story-loader tests.
 */
import { describe, expect, it } from 'vitest';
import type { ISemanticEvent } from '@sharpee/core';
import { SOUND_EVENT_TYPES, type IAudibilityEvent } from '@sharpee/if-domain';
import { IFActions, type ActSlots, type Percept } from '@sharpee/stdlib';
import { CharacterModelTrait, Direction, type DirectionType, ListenerTrait, NpcTrait, OpenableTrait } from '@sharpee/world-model';
import { bootTurns, eventsOfType } from './helpers/boot-turns';

/** A cellar, lit or dark, and a yard over an audible way. */
const cellar = (use: string, light: string): string => `story
  title: Cellar
  authors:
    T
  id: cellar
  story-version: 0.0.1${use}

create the Cellar
  a room${light}
  north to the Yard, audible

  A cellar.

create the Yard
  a room

  A yard.

create the bell
  a thing, singular
  in the Cellar

  A bell.

create the vase
  a thing, singular
  in the Cellar

  A vase.

create the chest
  a container, singular, openable
  in the Cellar

  A chest.

create Vey
  a person, proper, passive, night-vision
  in the Cellar

  Vey.

create Orrin
  a person, proper, passive, listener
  in the Cellar
  mood calm

  Orrin.

create Brannoc
  a person, proper, passive, listener
  in the Yard
  mood calm

  Brannoc.

create the intercom
  a thing, singular, scenery
  in the Cellar

  An intercom.

create Alex
  a person, playable
  in the Cellar

  You.

before the game starts
  change the player to Alex
end before
`;

const ON = '\n  use action-sounds';
const heardBy = (events: ISemanticEvent[], kind?: string): Record<string, string> => Object.fromEntries(
  eventsOfType(events, SOUND_EVENT_TYPES.AUDIBILITY_HEARD)
    .filter((e) => kind === undefined || (e.data as IAudibilityEvent).kind === kind)
    .map((e) => [e.entities.target!, (e.data as IAudibilityEvent).audibilityTier]),
);

async function boot(use: string, light: string) {
  const booted = await bootTurns(cellar(use, light));
  const { world, engine, id } = booted;
  world.getEntity(id('intercom'))!.add(new ListenerTrait());
  let next: { actionId: string; slots?: ActSlots } | undefined;
  const perceived: Percept[] = [];
  engine.getNpcService().registerBehavior({
    id: 'test-doer',
    onTurn: (context) => {
      const act = next;
      next = undefined;
      if (act) context.act(act.actionId, act.slots);
    },
  });
  engine.getNpcService().registerBehavior({ id: 'test-notes', onTurn: (context) => { perceived.push(...context.perceived); } });
  world.getEntity(id('vey'))!.get(NpcTrait)!.behaviorId = 'test-doer';
  world.getEntity(id('orrin'))!.get(NpcTrait)!.behaviorId = 'test-notes';
  /** Vey does one thing while the player waits. */
  const veyDoes = (actionId: string, thing?: string) => {
    next = { actionId, slots: thing === undefined ? undefined : { directObject: world.getEntity(id(thing))! } };
    return booted.turnText('wait');
  };
  /** Vey walks one way while the player waits. */
  const veyGoes = (direction: DirectionType) => {
    next = { actionId: IFActions.GOING, slots: { direction } };
    return booted.turnText('wait');
  };
  return { ...booted, veyDoes, veyGoes, perceived };
}

describe('an act by someone out of sight (Acceptance 4)', () => {
  it('in the dark, the player reads its heard line at the loudness of the act', async () => {
    const { veyDoes, world, id } = await boot(ON, ', dark');
    const taken = await veyDoes(IFActions.TAKING, 'bell');
    expect(world.getLocation(id('bell'))).toBe(id('vey'));
    expect(heardBy(taken.events).alex).toBe('presence-only');
    expect(taken.text).toContain('You hear a small movement.');

    const opened = await veyDoes(IFActions.OPENING, 'chest');
    expect(heardBy(opened.events).alex).toBe('fragments');
    expect(opened.text).toContain('You hear a creak.');

    expect((await veyDoes(IFActions.JUMPING)).text).toContain('You hear someone landing on both feet.');
  });

  it('in the light, the player sees it, and gets no sound', async () => {
    const { veyDoes, id } = await boot(ON, '');
    const { events, text } = await veyDoes(IFActions.OPENING, 'chest');
    expect(eventsOfType(events, 'if.event.opened').map((e) => e.entities.actor)).toEqual([id('vey')]);
    expect(heardBy(events).alex).toBeUndefined();
    expect(text).not.toContain('You hear');
  });

  it('a listener in the dark finds the hearing in what it perceived, and not the act; in the light, the reverse', async () => {
    for (const [light, expected] of [[', dark', [SOUND_EVENT_TYPES.AUDIBILITY_HEARD]], ['', ['if.event.opened']]] as const) {
      const { veyDoes, turn, perceived } = await boot(ON, light);
      await veyDoes(IFActions.OPENING, 'chest');
      await turn('wait');
      const ofTheAct = perceived.map((p) => p.event.type)
        .filter((type) => type === 'if.event.opened' || type === SOUND_EVENT_TYPES.AUDIBILITY_HEARD);
      expect([light, ofTheAct]).toEqual([light, expected]);
    }
  });

  it('a listener next door hears it over an audible way, and a listener that is a thing always hears it', async () => {
    const { veyDoes } = await boot(ON, '');
    const { events } = await veyDoes(IFActions.JUMPING);
    expect(heardBy(events)).toEqual({ brannoc: 'full', intercom: 'full' });
  });

  it('someone in an open chest is heard from the room around it, and in a closed one is not heard outside', async () => {
    const { veyDoes, world, id } = await boot(ON, ', dark');
    await veyDoes(IFActions.OPENING, 'chest');
    world.moveEntity(id('vey'), id('chest'));
    expect(heardBy((await veyDoes(IFActions.JUMPING)).events)).toMatchObject({ alex: 'full', brannoc: 'full' });
    world.getEntity(id('chest'))!.get(OpenableTrait)!.isOpen = false;
    const { events } = await veyDoes(IFActions.JUMPING);
    expect(eventsOfType(events, 'if.event.jumped')).toHaveLength(1);
    expect(heardBy(events)).toEqual({});
  });

  it('the player makes no sound to themselves, seen or not', async () => {
    const { turnText } = await boot(ON, ', dark');
    const { events, text } = await turnText('jump');
    expect(heardBy(events)).toEqual({ orrin: 'full', brannoc: 'full', intercom: 'full' });
    expect(text).not.toContain('You hear');
  });

  it('a refused act makes no sound', async () => {
    const { veyDoes } = await boot(ON, ', dark');
    await veyDoes(IFActions.OPENING, 'chest');
    expect(heardBy((await veyDoes(IFActions.OPENING, 'chest')).events)).toEqual({});
  });

  it('someone walking off in the dark is heard by who did not see it, where the walk began', async () => {
    const { veyGoes, world, id } = await boot(ON, ', dark');
    const { events, text } = await veyGoes(Direction.NORTH);
    expect(world.getLocation(id('vey'))).toBe(id('yard'));
    expect(heardBy(events, IFActions.GOING)).toEqual({ alex: 'fragments', orrin: 'fragments', intercom: 'fragments' });
    expect(text).toContain('You hear');
  });

  it('who sees either end of a walk gets no footsteps', async () => {
    const { veyGoes } = await boot(ON, '');
    expect(heardBy((await veyGoes(Direction.NORTH)).events, IFActions.GOING)).toEqual({ intercom: 'fragments' });
  });

  it('a walk that is refused makes no sound', async () => {
    const { veyGoes, world, id } = await boot(ON, ', dark');
    const { events } = await veyGoes(Direction.SOUTH);
    expect(world.getLocation(id('vey'))).toBe(id('cellar'));
    expect(heardBy(events)).toEqual({});
  });

  it('`take all` makes one sound for each thing taken', async () => {
    const { turn, id } = await boot(ON, '');
    const events = await turn('take bell and vase');
    expect(eventsOfType(events, 'if.event.taken').map((e) => e.entities.actor)).toEqual([id('alex'), id('alex')]);
    expect(eventsOfType(events, SOUND_EVENT_TYPES.AUDIBILITY_HEARD).map((e) => [e.entities.target, (e.data as IAudibilityEvent).kind]))
      .toEqual([['intercom', IFActions.TAKING], ['intercom', IFActions.TAKING]]);
  });
});

describe('a story without `use action-sounds` (Acceptance 3)', () => {
  it('no act makes a sound, seen or not', async () => {
    const { veyDoes, turnText } = await boot('', ', dark');
    for (const { events, text } of [
      await veyDoes(IFActions.TAKING, 'bell'), await veyDoes(IFActions.OPENING, 'chest'), await veyDoes(IFActions.JUMPING), await turnText('jump'),
    ]) {
      expect(heardBy(events)).toEqual({});
      expect(text).not.toContain('You hear');
    }
  });

  it('the player\'s TELL is speech all the same: who cannot see the teller hears it and learns', async () => {
    const { turnText, turn, world, id } = await boot('', '');
    const knowledge = (name: string) => Object.values(world.getEntity(id(name))!.get(CharacterModelTrait)!.knowledge);
    const { events, text } = await turnText('tell vey about the fire');
    expect(eventsOfType(events, 'if.event.told')).toHaveLength(1);
    expect(heardBy(events)).toEqual({ brannoc: 'full', intercom: 'full' });
    expect(text).not.toContain('You hear');

    await turn('wait');
    expect(knowledge('brannoc')).toEqual([expect.objectContaining({ source: 'told' })]);
  });
});
