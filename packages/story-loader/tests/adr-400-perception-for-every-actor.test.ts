/**
 * What an NPC of a Chord story perceives: nothing of an event in another
 * room, and a played sound when the story marks it a `listener`. A character
 * with a mood thinks less of someone it sees take a thing.
 *
 * REAL-PATH: real chord compile, the loader's real binding and
 * `GameEngine.executeTurn`. The tests add only behaviors: one writes down
 * what its NPC perceived, one takes the bell.
 *
 * Public interface: none (test module).
 * Owner context: story-loader tests
 *
 * References: ADR-400 D2 and D6, Acceptances 4 and 5.
 */
import { describe, expect, it } from 'vitest';
import { IFActions, type Percept } from '@sharpee/stdlib';
import { CharacterModelTrait, ConcealedStateTrait, NpcTrait } from '@sharpee/world-model';
import { bootTurns } from './helpers/boot-turns';

const SOURCE = `story
  title: Belfry
  authors:
    T
  id: belfry
  story-version: 0.0.1

before the game starts
  change the player to Ringer
end before

define sound tolling
  heard: The bell tolls, close and enormous.
end sound

create the Belfry
  a room
  east to the Yard

  A belfry.

create the Yard
  a room
  west to the Belfry

  A yard.

create Ringer
  a person
  playable
  starts in the Belfry

  You.

create Orrin
  a person, passive, listener
  in the Belfry

  Orrin.

create Vey
  a person, passive
  in the Belfry

  Vey.

create Brannoc
  a person, passive
  in the Yard

  Brannoc.

create the bell rope aka rope
  a thing, singular, scenery, pullable
  in the Belfry

  A rope.

  after the player pulling
    play sound tolling
  end after
`;

describe('what an NPC of a Chord story perceives (ADR-400)', () => {
  it('sees an act in its room, hears a sound only as a listener, and gets nothing from the next room', async () => {
    const booted = await bootTurns(SOURCE);
    const seen: Record<string, Percept[]> = { orrin: [], vey: [], brannoc: [] };
    const names = Object.fromEntries(Object.keys(seen).map((name) => [booted.id(name), name]));
    booted.engine.getNpcService().registerBehavior({
      id: 'test-notes',
      onTurn: (context) => { seen[names[context.npc.id]]?.push(...context.perceived); },
    });
    for (const id of Object.keys(names)) booted.world.getEntity(id)!.get(NpcTrait)!.behaviorId = 'test-notes';
    await booted.turn('wait');
    Object.values(seen).forEach((list) => { list.length = 0; });

    await booted.turn('pull rope');
    await booted.turn('wait');

    const from = (name: string, type: string) => seen[name].filter((p) => p.event.type === type);
    expect(from('orrin', 'if.event.pulled')).toHaveLength(1);
    expect(from('vey', 'if.event.pulled')).toHaveLength(1);
    expect(from('orrin', 'sound.audibility.heard')).toEqual([
      expect.objectContaining({ presence: 'present', perceived: true, sense: 'hearing' }),
    ]);
    expect(from('orrin', 'sound.audibility.heard')[0].event.entities.target).toBe(booted.id('orrin'));
    expect(from('vey', 'sound.audibility.heard')).toEqual([]);
    expect(seen.brannoc).toEqual([]);
  });
});

const REFECTORY = `story
  title: Refectory
  authors:
    T
  id: refectory-theft
  story-version: 0.0.1

before the game starts
  change the player to Alex
end before

create the Refectory
  a room
  east to the Cloister

  A long room of benches.

create the Cloister
  a room
  west to the Refectory

  A covered walk.

create the bell
  a thing, singular
  in the Refectory

  A brass handbell.

create Orrin
  a person, proper
  in the Refectory
  mood calm

  A lay brother.

create Vey
  a person, proper, passive
  in the Refectory

  The keeper.

create Alex
  a person
  playable
  starts in the Cloister

  You.
`;

/** Vey takes the bell on the first turn, with the player next door. */
async function veyTakesTheBell(arrange: (booted: Awaited<ReturnType<typeof bootTurns>>) => void = () => undefined) {
  const booted = await bootTurns(REFECTORY);
  const { world, engine, id } = booted;
  engine.getNpcService().registerBehavior({
    id: 'test-taker',
    onTurn: (context) => {
      const bell = world.getEntity(id('bell'))!;
      if (world.getLocation(bell.id) !== context.npc.id) context.act(IFActions.TAKING, { directObject: bell });
    },
  });
  world.getEntity(id('vey'))!.get(NpcTrait)!.behaviorId = 'test-taker';
  arrange(booted);
  const feelingForVey = (): number =>
    world.getEntity(id('orrin'))!.get(CharacterModelTrait)!.getDispositionValue(id('vey'));
  return { ...booted, feelingForVey };
}

describe('a character answers what another character does (ADR-400 D5)', () => {
  it('Orrin sees Vey take the bell, and thinks less of Vey on his next turn', async () => {
    const { world, turn, id, feelingForVey } = await veyTakesTheBell();
    await turn('wait');
    expect(world.getLocation(id('bell'))).toBe(id('vey'));
    expect(feelingForVey()).toBe(0);

    await turn('wait');
    expect(feelingForVey()).toBe(-5);

    await turn('wait');
    expect(feelingForVey()).toBe(-5);
  });

  it('thinks no less of Vey when he cannot see who took it', async () => {
    const { world, turn, id, feelingForVey } = await veyTakesTheBell(({ world, id }) => {
      world.getEntity(id('vey'))!.add(
        new ConcealedStateTrait({ targetId: id('refectory'), position: 'behind', quality: 'good' }),
      );
    });
    await turn('wait');
    await turn('wait');
    expect(world.getLocation(id('bell'))).toBe(id('vey'));
    expect(feelingForVey()).toBe(0);
  });
});
