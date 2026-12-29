/**
 * remembering.test.ts: REMEMBER typed to the real engine, with the standard
 * grammar and the English messages (ADR-418 D8, as Amendment 1 A6 leaves it;
 * Acceptance 10).
 */
import { describe, expect, it } from 'vitest';
import {
  ActorTrait, ContainerTrait, Direction, EntityType, IdentityTrait, MemoryBehavior, RecallBehavior, RoomTrait, SceneryTrait, type IFEntity,
} from '@sharpee/world-model';
import { createMinimalStory, setupTestEngine } from '../test-helpers/setup-test-engine';

/** A hall with the player in it, and a pantry to the east with a brass key, a shelf that is scenery, and the cook. */
async function stage() {
  const { engine, world } = setupTestEngine();
  engine.installStory(createMinimalStory());
  const player = world.playerCharacter;
  player.add(new ContainerTrait());
  const hall = world.getEntity(world.getLocation(player.id)!)!;
  hall.add(new IdentityTrait({ name: 'Hall', article: 'the' }));
  const pantry = world.createEntity('Pantry', EntityType.ROOM);
  pantry.add(new IdentityTrait({ name: 'Pantry', article: 'the' }));
  hall.add(new RoomTrait({ exits: { [Direction.EAST]: { destination: pantry.id } } }));
  pantry.add(new RoomTrait({ exits: { [Direction.WEST]: { destination: hall.id } } }));
  const make = (name: string, place: IFEntity, type: string = EntityType.OBJECT) => {
    const entity = world.createEntity(name, type);
    entity.add(new IdentityTrait({ name }));
    world.moveEntity(entity.id, place.id);
    return entity;
  };
  const key = make('brass key', pantry);
  const shelf = make('shelf', pantry);
  shelf.add(new SceneryTrait());
  const cook = make('cook', pantry, EntityType.ACTOR);
  cook.add(new ActorTrait());
  const printed: string[] = [];
  engine.on('text:output', (blocks) => { printed.push(blocks.map((block) => JSON.stringify(block.content)).join(' ')); });
  await engine.start();
  await engine.runOpening();
  /** What a command printed, without the prompt after it or the brackets of the block's content. */
  const say = async (input: string) => {
    printed.length = 0;
    await engine.executeTurn(input);
    return printed.join(' ').replace(/[[\]"]/g, '').replace(/\\/g, '').trim().replace(/\s*>$/, '');
  };
  const visit = async (...then: string[]) => { for (const input of ['east', ...then, 'west']) await say(input); };
  return { engine, world, player, hall, pantry, key, shelf, cook, make, say, visit };
}

describe('REMEMBER on its own', () => {
  it('asks what to remember, and names only the lists that have something in them', async () => {
    const { say, visit } = await stage();
    expect(await say('remember')).toBe('What do you want to remember: places?');
    await visit();
    expect(await say('remember')).toBe('What do you want to remember: places, things, or people?');
  });

  it('says so when there is nothing to remember', async () => {
    const { player, say } = await stage();
    MemoryBehavior.stopRemembering(player);
    MemoryBehavior.forgetEverything(player);
    expect(await say('remember')).toBe('Nothing comes to mind.');
  });
});

describe('REMEMBER with a list', () => {
  it.each([
    ['remember places', 'You remember the Hall and the Pantry.'],
    ['remember locations', 'You remember the Hall and the Pantry.'],
    ['remember things', 'You remember a brass key.'],
    ['remember objects', 'You remember a brass key.'],
    ['remember people', 'You remember a cook.'],
  ])('%s lists exactly those', async (input, reply) => {
    const { say, visit } = await stage();
    await visit();
    expect(await say(input)).toBe(reply);
  });

  it('counts things that are alike together', async () => {
    const { pantry, make, say, visit } = await stage();
    for (let i = 0; i < 2; i++) make('coin', pantry);
    await visit();
    expect(await say('remember things')).toBe('You remember a brass key and two coins.');
  });

  it('says so when a list is empty, and leaves out what was forgotten', async () => {
    const { player, key, say, visit } = await stage();
    await visit();
    MemoryBehavior.forget(player, key.id);
    expect(await say('remember things')).toBe('Nothing like that comes to mind.');
  });

  it('lists scenery once the player has examined it', async () => {
    const { say, visit } = await stage();
    await visit('examine shelf');
    expect(await say('remember things')).toMatch(/^You remember (a brass key and a shelf|a shelf and a brass key)\.$/);
  });
});

describe('REMEMBER with a name', () => {
  it('says that one thing, person or place is remembered, from another room', async () => {
    const { say, visit } = await stage();
    await visit();
    expect(await say('remember key')).toBe('You remember the brass key.');
    expect(await say('remember the shelf')).toBe('You remember the shelf.');
    expect(await say('remember cook')).toBe('You remember the cook.');
    expect(await say('remember pantry')).toBe('You remember the Pantry.');
  });

  it('has its own words for what was never seen, is forgotten, or does not exist, and no other command does', async () => {
    const { player, key, say, visit } = await stage();
    const none = "You don't remember any such thing.";
    expect(await say('remember key')).toBe(none);
    expect(await say('remember unicorn')).toBe(none);
    expect(await say('remember unicorn and griffin')).toBe(none);
    await visit('examine key');
    MemoryBehavior.forget(player, key.id);
    expect(await say('remember key')).toBe(none);
    expect(await say('remember it')).toBe(none);
    expect(await say('examine key')).toContain("You can't see any");
  });

  it('asks which is meant when a word fits several, and takes the answer', async () => {
    const { pantry, make, say, visit } = await stage();
    make('iron key', pantry);
    await visit();
    expect(await say('remember key')).toBe('Which do you mean: the brass key or the iron key?');
    expect(await say('iron')).toBe('You remember the iron key.');
  });
});

describe('REMEMBER and the turn', () => {
  it('takes a turn in every form, and changes nothing that is remembered', async () => {
    const { engine, world, player, key, say, visit } = await stage();
    await visit();
    for (const input of ['remember', 'remember places', 'remember key']) {
      const before = engine.getContext().currentTurn;
      await say(input);
      expect(engine.getContext().currentTurn, input).toBe(before + 1);
    }
    expect([...RecallBehavior.recalled(player, key.id, world)!.marks]).toEqual(['seen']);
  });
});

describe('EXAMINE', () => {
  it('has the one who examines remember it, and nobody else', async () => {
    const { world, player, key, cook, visit } = await stage();
    await visit('examine key');
    expect(RecallBehavior.hasMark(player, key.id, 'examined', world)).toBe(true);
    expect(RecallBehavior.hasMark(cook, key.id, 'examined', world)).toBe(false);
  });

  it('leaves no memory of oneself, and none for someone who has stopped remembering', async () => {
    const { world, player, key, say } = await stage();
    await say('examine me');
    expect(RecallBehavior.recall(player, player.id, world)).toBe('none');
    MemoryBehavior.stopRemembering(player);
    await say('east');
    await say('examine key');
    expect(RecallBehavior.recall(player, key.id, world)).toBe('none');
  });
});
