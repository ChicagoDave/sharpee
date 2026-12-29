/**
 * remembered-slot.test.ts: a command whose slot asks only to be remembered,
 * typed to the real engine: the parser's gate and the validator together
 * (ADR-418 D3 and its note of 2026-12-29).
 */
import { describe, expect, it } from 'vitest';
import type { Action } from '@sharpee/stdlib';
import { ScopeLevel } from '@sharpee/stdlib';
import {
  ActorTrait, ContainerTrait, Direction, DoorTrait, EntityType, IdentityTrait, MemoryBehavior, OpenableTrait, RoomTrait, type IFEntity,
} from '@sharpee/world-model';
import { createMinimalStory, setupTestEngine } from '../test-helpers/setup-test-engine';

const FETCHING = 'test.action.fetching';

/** A hall, a pantry to the east with a brass key and a ladder in it, and what `fetch` was given. */
async function stage() {
  const fetched: string[] = [];
  const fetching = {
    id: FETCHING, group: 'test', requiredMessages: [], metadata: { requiresDirectObject: true, requiresIndirectObject: false, directObjectScope: ScopeLevel.REMEMBERED },
    validate: () => ({ valid: true }),
    execute: (context) => { fetched.push(context.command.directObject!.entity!.name); },
    report: () => [],
  } as unknown as Action;
  const { engine, world, parser } = setupTestEngine();
  engine.installStory({
    ...createMinimalStory(),
    getCustomActions: () => [fetching],
    getCustomVocabulary: () => ({ verbs: [{ actionId: FETCHING, verbs: ['fetch'] }] }),
  });
  // The program that hosts a story calls its `extendParser`; the engine does not.
  parser.getStoryGrammar().define('fetch :target').where('target', (scope) => scope.remembered()).mapsTo(FETCHING).build();
  const player = world.playerCharacter;
  player.add(new ContainerTrait());
  const hall = world.getEntity(world.getLocation(player.id)!)!;
  const [pantry, attic] = ['Pantry', 'Attic'].map((name) => {
    const room = world.createEntity(name, EntityType.ROOM);
    room.add(new IdentityTrait({ name }));
    return room;
  });
  hall.add(new RoomTrait({ exits: { [Direction.EAST]: { destination: pantry.id } } }));
  pantry.add(new RoomTrait({ exits: { [Direction.WEST]: { destination: hall.id } } }));
  attic.add(new RoomTrait());
  const make = (name: string, place: IFEntity, aliases: string[] = [], type: string = EntityType.OBJECT) => {
    const entity = world.createEntity(name, type);
    entity.add(new IdentityTrait({ name, aliases }));
    world.moveEntity(entity.id, place.id);
    return entity;
  };
  const key = make('brass key', pantry);
  const printed: string[] = [];
  engine.on('text:output', (blocks) => { printed.push(JSON.stringify(blocks)); });
  await engine.start();
  const visit = async (...then: string[]) => { for (const command of ['east', ...then, 'west']) await engine.executeTurn(command); };
  /** What `fetch` was given, or the reply when it was given nothing. */
  const fetch = async (words: string): Promise<string> => {
    [fetched, printed].forEach((list) => { list.length = 0; });
    await engine.executeTurn(`fetch ${words}`);
    return fetched[0] ?? printed.join('');
  };
  return { engine, world, player, hall, pantry, attic, key, make, visit, fetch };
}

describe('a slot that asks only to be remembered', () => {
  it('takes a thing and a place seen before, and refuses one never seen', async () => {
    const { attic, make, visit, fetch } = await stage();
    make('rope', attic);
    expect(await fetch('key')).toContain("You can't see any key here.");
    await visit();
    expect(await fetch('key')).toBe('brass key');
    expect(await fetch('pantry')).toBe('Pantry');
    expect(await fetch('rope')).toContain("You can't see any rope here.");
    expect(await fetch('attic')).toContain("You can't see any attic here.");
  });

  it('takes the thing in the room when one there and one remembered answer to the word', async () => {
    const { hall, make, visit, fetch } = await stage();
    await visit();
    make('steel key', hall);
    expect(await fetch('key')).toBe('steel key');
    expect(await fetch('brass key')).toBe('brass key');
  });

  it('does not take a thing never seen because its name fits better than what is here (GH #206)', async () => {
    const { hall, attic, make, fetch } = await stage();
    make('ladder', attic);
    make('bent spoon', hall, ['ladder spoon']);
    expect(await fetch('ladder')).toBe('bent spoon');
  });

  it('takes someone smelled through an open door and never seen, and nobody behind a closed one', async () => {
    const { world, hall, pantry, make, fetch } = await stage();
    const door = make('door', hall, [], EntityType.DOOR);
    door.add(new DoorTrait({ room1: hall.id, room2: pantry.id }));
    door.add(new OpenableTrait({ isOpen: false }));
    make('cook', pantry, [], EntityType.ACTOR).add(new ActorTrait());
    expect(await fetch('cook')).toContain("You can't see any cook here.");
    world.getEntity(door.id)!.get(OpenableTrait)!.isOpen = true;
    expect(await fetch('cook')).toBe('cook');
  });

  it('takes a thing the author has put in scope from here', async () => {
    const { hall, attic, make, fetch } = await stage();
    make('beacon', attic).setMinimumScope(ScopeLevel.VISIBLE, [hall.id]);
    expect(await fetch('beacon')).toBe('beacon');
  });

  it('takes `it`, and does not name it back once it is out of reach of memory', async () => {
    const { world, player, key, visit, fetch } = await stage();
    await visit('examine key');
    expect(await fetch('it')).toBe('brass key');
    MemoryBehavior.block(player, { subject: { kind: 'entity', id: key.id } }, world);
    const reply = await fetch('it');
    expect(reply).toContain("You can't see any");
    expect(reply).not.toContain('brass');
  });
});
