/**
 * What an NPC of a Chord story perceives: nothing of an event in another
 * room, and a played sound when the story marks it a `listener`. A character
 * with a mood thinks less of someone it sees take a thing, and one that
 * perceives a line learns from it.
 *
 * REAL-PATH: real chord compile, the loader's real binding and
 * `GameEngine.executeTurn`. The tests add only behaviors: one writes down
 * what its NPC perceived, one takes the bell.
 *
 * Public interface: none (test module).
 * Owner context: story-loader tests
 *
 * References: ADR-400 D2, D6 and D12, Acceptances 3, 4 and 5.
 */
import { describe, expect, it } from 'vitest';
import type { ISemanticEvent } from '@sharpee/core';
import { IFActions, type Percept } from '@sharpee/stdlib';
import { CharacterModelTrait, ConcealedStateTrait, NpcTrait } from '@sharpee/world-model';
import { bootTurns, eventsOfType } from './helpers/boot-turns';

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

/** The story David approved on 2026-12-24 for the two learning forms. */
const BARGAIN = `story
  title: Refectory
  authors:
    T
  id: refectory
  story-version: 0.0.1

define sound tolling

create the Refectory
  a room
  west to the Cloister
  down to the Undercroft

  A long room of benches.

create the Cloister
  a room
  east to the Refectory

  A covered walk.

create the Undercroft
  a room, dark
  up to the Refectory

  Black as a well.

create the bell
  a thing, singular
  in the Refectory

  A brass handbell.

  after the player taking
    play sound tolling
    phrase orrin-frowns when Orrin can see the player
  end after

create Vey
  a person, proper
  in the Refectory
  mood calm

  The keeper.

create Orrin
  a person, proper
  in the Refectory
  mood calm

  A lay brother on the far bench.

  after hearing vey-names-price
    make Orrin know the price, told
  end after

  goal fetch-the-prior, medium
    active when Orrin knows the price
    move to the Cloister
    say orrin-tells-brannoc
  end goal

create Brannoc
  a person, proper, listener
  in the Cloister

  The prior.

  after hearing the tolling, once
    phrase brannoc-looks-up
  end after

create the mole
  a person, night-vision
  in the Undercroft

  It sees you perfectly well.

create Alex
  a person
  playable
  starts in the Refectory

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
  conclusion:
    phrase vey-concluded
end conversation

define phrase vey-has-it
  "I have it," says Vey.
end phrase

define phrase vey-names-price
  "Here is my price," says Vey.
end phrase

define phrase vey-concluded
  "Then we've said it," says Vey.
end phrase

define phrase orrin-frowns
  Orrin frowns at you from the bench.
end phrase

define phrase orrin-tells-brannoc
  "She has named a price," says Orrin.
end phrase

define phrase brannoc-looks-up
  In the cloister, Brannoc looks up.
end phrase
`;

const LEARNS = `  after hearing vey-names-price
    make Orrin know the price, told
  end after
`;

/** A second topic, answered from a table with the line that names the price. */
const TOLL = `
define topics for Vey
  about "the toll":
    phrase vey-names-price
end topics

`;

/** The source with one passage changed; the passage must be there once. */
function swap(source: string, passage: string, by: string): string {
  if (source.split(passage).length !== 2) throw new Error(`not in the story exactly once: ${passage}`);
  return source.replace(passage, () => by);
}

/** Boot the bargain and read what Orrin knows. */
async function bargain(source: string = BARGAIN) {
  const booted = await bootTurns(source);
  const { world, id } = booted;
  const model = world.getEntity(id('orrin'))!.get(CharacterModelTrait)!;
  return {
    ...booted,
    model,
    room: () => world.getContainingRoom(id('orrin'))!.id,
    hideVey: () => world.getEntity(id('vey'))!.add(
      new ConcealedStateTrait({ targetId: id('refectory'), position: 'behind', quality: 'good' }),
    ),
  };
}

describe('a character learns from a line it perceives (ADR-400 D12)', () => {
  it('Orrin knows the price once Vey names it on her own turn, and sets off on his next', async () => {
    const { turn, model, room, id } = await bargain();
    await turn('ask vey about page');
    expect(model.knows('price')).toBe(false);

    await turn('wait');
    expect(model.getFact('price')).toMatchObject({ source: 'told', confidence: 'believes' });
    expect(room()).toBe(id('refectory'));

    await turn('wait');
    expect(room()).toBe(id('cloister'));
  });

  it('learns it as well when Vey names it as the answer to a question', async () => {
    const { turn, model } = await bargain();
    await turn('ask vey about page');
    await turn('ask vey about page');
    expect(model.knows('price')).toBe(true);
  });

  it('names Vey, her room and her listener on the answer, not the player who asked', async () => {
    const { turn, id } = await bargain();
    await turn('ask vey about page');
    const [said] = eventsOfType(await turn('ask vey about page'), 'character.scene.utterance');
    expect(said.data).toMatchObject({ messageId: 'vey-names-price' });
    expect(said.entities).toMatchObject({ actor: id('vey'), target: id('alex'), location: id('refectory'), others: [id('alex')] });
  });

  it('does not learn it from an answer given while he is next door', async () => {
    const { world, turn, model, id } = await bargain();
    world.moveEntity(id('orrin'), id('cloister'));
    await turn('ask vey about page');
    await turn('ask vey about page');
    expect(model.knows('price')).toBe(false);
  });

  it('learns from an answer in a topic table', async () => {
    const { turn, model } = await bargain(BARGAIN + TOLL);
    await turn('ask vey about toll');
    expect(model.knows('price')).toBe(true);
  });

  it('learns from the line a character says on breaking off a thread', async () => {
    const source = swap(BARGAIN, '  conclusion:\n', '  on parting:\n    phrase vey-parts\n  conclusion:\n')
      + TOLL + 'define phrase vey-parts\n  "Another time," says Vey.\nend phrase\n';
    const { turn, model } = await bargain(swap(source, 'after hearing vey-names-price', 'after hearing vey-parts'));
    await turn('ask vey about page');
    expect(model.knows('price')).toBe(false);
    await turn('ask vey about toll');
    expect(model.knows('price')).toBe(true);
  });

  it('does not make the speaker hear her own line', async () => {
    const { world, turn, model, id } = await bargain(swap(BARGAIN, '  The keeper.\n',
      `  The keeper.\n\n${LEARNS.replace('make Orrin', 'make Vey')}`));
    await turn('ask vey about page');
    await turn('wait');
    expect(model.knows('price')).toBe(true);
    expect(world.getEntity(id('vey'))!.get(CharacterModelTrait)!.knows('price')).toBe(false);
  });

  it('teaches the player from a clause in the player character\'s own block', async () => {
    const { world, turn, id } = await bargain(swap(BARGAIN, '  starts in the Refectory\n\n  You.\n',
      `  starts in the Refectory\n  mood calm\n\n  You.\n\n${LEARNS.replace('make Orrin', 'make the player')}`));
    const alex = world.getEntity(id('alex'))!.get(CharacterModelTrait)!;
    await turn('ask vey about page');
    expect(alex.knows('price')).toBe(false);
    await turn('ask vey about page');
    expect(alex.knows('price')).toBe(true);
  });

  it('learns from a line said to another character, when he sees her say it (ADR-401 D6)', async () => {
    const { engine, model, id } = await bargain();
    const said: ISemanticEvent = {
      id: 'said-to-brannoc',
      type: 'character.scene.utterance',
      timestamp: 0,
      entities: { actor: id('vey'), target: id('brannoc'), location: id('refectory'), others: [id('brannoc')] },
      data: { kind: 'utterance', sceneId: 'none', speakerId: id('vey'), addresseeId: id('brannoc'), messageId: 'vey-names-price', beats: [] },
    };
    expect(model.knows('price')).toBe(false);
    engine.getEventProcessor().processEvents([said]);
    expect(model.knows('price')).toBe(true);

    const unseen = await bargain();
    unseen.hideVey();
    unseen.engine.getEventProcessor().processEvents([said]);
    expect(unseen.model.knows('price')).toBe(false);
  });

  it('learns nothing when the statement\'s `when` is false', async () => {
    const { turn, model } = await bargain(swap(BARGAIN, 'the price, told\n', 'the price, told when Orrin can see the mole\n'));
    await turn('ask vey about page');
    await turn('wait');
    expect(model.knows('price')).toBe(false);
  });

  it('does not learn it without the clause', async () => {
    const { turn, model, room, id } = await bargain(swap(BARGAIN, LEARNS, ''));
    await turn('ask vey about page');
    await turn('wait');
    await turn('wait');
    expect(model.knows('price')).toBe(false);
    expect(room()).toBe(id('refectory'));
  });

  it('does not learn it when he cannot see Vey', async () => {
    const { turn, model, room, id, hideVey } = await bargain();
    await turn('ask vey about page');
    hideVey();
    await turn('wait');
    await turn('wait');
    expect(model.knows('price')).toBe(false);
    expect(room()).toBe(id('refectory'));
  });

  it('leaves what he already knew as he learned it', async () => {
    const { turn, model } = await bargain();
    model.addFact('price', 'witnessed', 'certain', 0);
    await turn('ask vey about page');
    await turn('wait');
    expect(model.getFact('price')).toMatchObject({ source: 'witnessed', confidence: 'certain' });
  });
});
