/**
 * remembered-refusals.test.ts: a refusal does not differ for a thing the
 * player remembers (ADR-418 D3, Acceptance 2). Each command is played twice
 * on the real engine with the real parser and texts: once by a player who
 * remembers what is next door, and once by one who has forgotten it all.
 */
import { describe, expect, it } from 'vitest';
import {
  ActorTrait, ContainerTrait, Direction, EdibleTrait, EntityType, IdentityTrait, MemoryBehavior, RecallBehavior, RoomTrait,
} from '@sharpee/world-model';
import { setupTestEngineWithStory } from '../test-helpers/setup-test-engine';

/** What a command prints in the hall, after a visit next door. */
async function reply(command: string, remembers: boolean, nextDoor?: string): Promise<string> {
  const { engine, world, player } = setupTestEngineWithStory();
  player.add(new ContainerTrait());
  const hall = world.getEntity(world.getLocation(player.id)!)!;
  const pantry = world.createEntity('Pantry', EntityType.ROOM);
  hall.add(new RoomTrait({ exits: { [Direction.EAST]: { destination: pantry.id } } }));
  pantry.add(new RoomTrait({ exits: { [Direction.WEST]: { destination: hall.id } } }));
  const make = (name: string, type: string, place: string, aliases: string[] = []) => {
    const entity = world.createEntity(name, type);
    entity.add(new IdentityTrait({ name, aliases }));
    world.moveEntity(entity.id, place);
    return entity;
  };
  const key = make('brass key', EntityType.OBJECT, pantry.id);
  make('cheese', EntityType.OBJECT, pantry.id).add(new EdibleTrait());
  make('cook', EntityType.ACTOR, pantry.id).add(new ActorTrait());
  // Answers to `ladder` by a word of an alias, while the thing named exactly that is next door (GH #206).
  make('ladder', EntityType.OBJECT, pantry.id);
  make('bent spoon', EntityType.OBJECT, hall.id, ['ladder spoon']);

  const printed: string[] = [];
  engine.on('text:output', (blocks) => { printed.push(JSON.stringify(blocks)); });
  await engine.start();
  await engine.executeTurn('east');
  if (nextDoor) await engine.executeTurn(nextDoor);
  await engine.executeTurn('west');
  if (!remembers) MemoryBehavior.erase(player, 'everything', world);
  expect(RecallBehavior.recall(player, { kind: 'entity', id: key.id }, world)).toBe(remembers ? 'held' : 'none');
  printed.length = 0;
  await engine.executeTurn(command);
  expect(printed.length).toBeGreaterThan(0);
  return printed.join('');
}

describe('a refusal is the same for a thing that is remembered', () => {
  it.each([
    'take key', 'examine key', 'drop key', 'take ladder', 'kiss ladder', 'examine ladder', 'search ladder', 'smell cheese', 'listen to cook',
    'talk to cook', 'ask cook about key', 'say goodbye to cook', 'put spoon in key', 'examine pantry',
  ])('%s', async (command) => {
    expect(await reply(command, true)).toBe(await reply(command, false));
  });

  // `it` is a thing already found, so only the validator's second check can refuse it.
  it.each(['smell it', 'listen to it', 'take it', 'examine it'])('%s, for a thing examined next door', async (command) => {
    expect(await reply(command, true, 'examine cheese')).toBe(await reply(command, false, 'examine cheese'));
  });
});
