/**
 * visited-guard.test.ts: each actor's first visit is their own (ADR-418 D16).
 * A non-player actor walking into or looking at a room remembers having been
 * there, and the player's first-visit description (Chord's `first time` prose,
 * `RoomTrait.initialDescription`) is not spent.
 *
 * REAL-PATH: real WorldModel, the real context factory with a non-player
 * actor, the real going/looking actions. Assertions are on world state.
 */
import { describe, it, expect } from 'vitest';
import {
  WorldModel,
  EntityType,
  ActorTrait,
  ContainerTrait,
  RoomTrait,
  MemoryBehavior,
  RecallBehavior,
  Direction,
  type IFEntity,
} from '@sharpee/world-model';
import { captureRoomSnapshot } from '../../../src/actions/base/snapshot-utils';
import { goingAction } from '../../../src/actions/standard/going';
import { lookingAction } from '../../../src/actions/standard/looking';
import { IFActions } from '../../../src/actions/constants';
import { createActionContext } from '../../../src/actions/enhanced-context';
import { createCommand } from '../../test-utils';
import { createFixtureRandomService } from '../../test-utils/fixture-random-service';

/** English, handed to hand-built worlds as the language's words (ADR-387 D2). */
const ENGLISH_WORDS = { selfWords: ['me', 'myself', 'self', 'yourself'], nameStopwords: ['the', 'a', 'an', 'of'] };

function buildWorld() {
  const world = new WorldModel();
  world.setLanguageWords(ENGLISH_WORDS);
  const hall = world.createEntity('Hall', EntityType.ROOM);
  const cellar = world.createEntity('Cellar', EntityType.ROOM);
  hall.add(new RoomTrait({ exits: { [Direction.NORTH]: { destination: cellar.id } } }));
  cellar.add(new RoomTrait({ exits: { [Direction.SOUTH]: { destination: hall.id } } }));

  const player = world.createEntity('You', EntityType.ACTOR);
  player.add(new ActorTrait({ isPlayer: true }));
  player.add(new ContainerTrait());
  world.moveEntity(player.id, hall.id);
  world.setPlayer(player.id);

  const npc = world.createEntity('mercenary', EntityType.ACTOR);
  npc.add(new ActorTrait());
  npc.add(new ContainerTrait());
  world.moveEntity(npc.id, hall.id);

  return { world, hall, cellar, player, npc };
}

describe('each actor has a first visit of their own (ADR-418 D16)', () => {
  const beenIn = (world: WorldModel, actor: IFEntity, room: IFEntity) => RecallBehavior.hasMark(actor, room.id, 'been-in', world);

  it('an NPC walking into a room has been there and the player has not; the player then does', () => {
    const { world, cellar, player, npc } = buildWorld();
    const random = createFixtureRandomService(1);

    const asNpc = createCommand(IFActions.GOING);
    asNpc.parsed.extras = { direction: Direction.NORTH };
    const npcContext = createActionContext(world, player, goingAction, asNpc, random, undefined, npc);
    expect(goingAction.validate(npcContext).valid).toBe(true);
    goingAction.execute(npcContext);

    expect(world.getLocation(npc.id)).toBe(cellar.id);
    expect(beenIn(world, npc, cellar)).toBe(true);
    expect(beenIn(world, player, cellar)).toBe(false);

    const asPlayer = createCommand(IFActions.GOING);
    asPlayer.parsed.extras = { direction: Direction.NORTH };
    const playerContext = createActionContext(world, player, goingAction, asPlayer, random);
    expect(goingAction.validate(playerContext).valid).toBe(true);
    goingAction.execute(playerContext);

    expect(world.getLocation(player.id)).toBe(cellar.id);
    expect(playerContext.sharedData.isFirstVisit).toBe(true);
    expect(beenIn(world, player, cellar)).toBe(true);
  });

  it('a room snapshot says whether the player has been there, whoever it is taken for', () => {
    const { world, cellar, player, npc } = buildWorld();
    MemoryBehavior.mark(npc, cellar.id, 'been-in', world);
    expect(captureRoomSnapshot(cellar, world).isVisited).toBe(false);
    MemoryBehavior.mark(player, cellar.id, 'been-in', world);
    expect(captureRoomSnapshot(cellar, world).isVisited).toBe(true);
  });

  it('a look is the looker\'s own', () => {
    const { world, hall, cellar, player, npc } = buildWorld();
    const random = createFixtureRandomService(1);
    world.moveEntity(npc.id, cellar.id);

    const npcContext = createActionContext(world, player, lookingAction, createCommand(IFActions.LOOKING), random, undefined, npc);
    expect(lookingAction.validate(npcContext).valid).toBe(true);
    lookingAction.execute(npcContext);
    expect(beenIn(world, npc, cellar)).toBe(true);
    expect(beenIn(world, player, cellar)).toBe(false);

    const playerContext = createActionContext(world, player, lookingAction, createCommand(IFActions.LOOKING), random);
    expect(lookingAction.validate(playerContext).valid).toBe(true);
    lookingAction.execute(playerContext);
    expect(beenIn(world, player, hall)).toBe(true);
    expect(beenIn(world, player, cellar)).toBe(false);
  });
});
