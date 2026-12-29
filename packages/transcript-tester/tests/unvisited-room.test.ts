/**
 * unvisited-room.test.ts: with traits asked for, a room is printed as
 * `unvisited` until the player remembers having been in it (ADR-418 D16).
 *
 * The world is a real one. The game around it is a stub in this suite's
 * convention, whose command names two rooms in one event.
 *
 * Owner context: transcript-tester test suite (tooling).
 */
import { describe, expect, it } from 'vitest';
import { ActorTrait, EntityType, MemoryBehavior, RoomTrait, WorldModel } from '@sharpee/world-model';
import { parseTranscript } from '../src/parser.js';
import { runTranscript } from '../src/runner.js';
import { formatEntityTraitLines } from '../src/trait-formatter.js';

describe('a room among the printed traits', () => {
  it('is unvisited until the player has been in it, whoever else has', async () => {
    const world = new WorldModel();
    const [hall, cellar] = ['Hall', 'Cellar'].map((name) => world.createEntity(name, EntityType.ROOM));
    hall.add(new RoomTrait());
    cellar.add(new RoomTrait({ requiresLight: true }));
    const [player, maid] = ['You', 'Maid'].map((name) => world.createEntity(name, EntityType.ACTOR));
    player.add(new ActorTrait({ isPlayer: true }));
    maid.add(new ActorTrait());
    world.setPlayer(player.id);
    MemoryBehavior.mark(player, hall.id, 'been-in', world);
    MemoryBehavior.mark(maid, cellar.id, 'been-in', world);
    const game = {
      world,
      openingPending: false,
      lastEvents: [{ type: 'test.passed', data: { from: hall.id, to: cellar.id } }],
      executeCommand: (input: string) => {
        if (input === 'down') MemoryBehavior.mark(player, cellar.id, 'been-in', world);
        return 'Done.';
      },
    };
    const script = 'title: T\n---\n> wait\n[OK: contains "Done"]\n\n> down\n[OK: contains "Done"]\n';

    const result = await runTranscript(parseTranscript(script, '/tmp/rooms.transcript'), game as never, { emitTraits: true });

    const roomLines = result.commands.map((command) =>
      command.actualEvents.flatMap((event) => formatEntityTraitLines(event.entityTraits ?? [])).filter((line) => line.includes('room:')));
    expect(roomLines).toEqual([
      ['│ room: no exits', '│ room: no exits; dark, unvisited'],
      ['│ room: no exits', '│ room: no exits; dark'],
    ]);
  });
});
