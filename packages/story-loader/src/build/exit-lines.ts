/**
 * exit-lines.ts — several exits in one direction (ADR-423 change 20).
 *
 * A room's stored data holds one exit for each direction. A direction has
 * several when the author wrote them, each with its own `while`, and also when
 * the two-way lines of other rooms each make a way back in it. Both kinds are
 * kept here with what each says (its room, door, sound and admittance), and
 * the runtime registers which is the way now. The first stands in the stored
 * data, for whatever lists a room's directions. Nothing here is saved: a load
 * builds it again from the story.
 *
 * Invariant: a direction is kept only when it has two ways or more and one of
 * them has a condition. Every other direction is the stored exit alone.
 *
 * Public interface: waysOf, keepExitLines (the `exit-lines` step),
 * storeFirstLines, exitLinesOf, exitInfoOfLine, ExitLine.
 * Owner context: @sharpee/story-loader (language-neutral IR consumer).
 */
import { exitRoomId, type IRExit, type StoryIR } from '@sharpee/chord';
import { type ExitKey, type IExitInfo, isPassageKey, getOppositeDirection, RoomBehavior, type IFEntity, type WorldModel } from '@sharpee/world-model';
import { exitKeyOfWord } from '../direction-words.js';
import type { BuildContext } from './context.js';

/** One way out of a room, and the line that makes it: the room's own, or a far room's whose way back it is. */
export interface Way {
  exit: IRExit;
  /** The room that wrote the line, by its id. */
  writer: string;
  destination: string;
}

/** A way of a direction that has several, and the exit it is. */
export interface ExitLine extends Way {
  info: IExitInfo;
}

const wayKey = (roomId: string, key: ExitKey): string => `${roomId}\0${key}`;

/**
 * Every way of every room, written and implied, by room and direction. A way
 * back is implied by a two-way line, unless the room it leads from writes its
 * own line in that direction. Ways `to outside` are the vehicle's to decide.
 *
 * @param ir the compiled story
 * @returns the ways of each direction, in the order the lines are written
 */
export function waysOf(ir: StoryIR): Map<string, { room: string; key: ExitKey; ways: Way[] }> {
  const all = new Map<string, { room: string; key: ExitKey; ways: Way[] }>();
  const add = (room: string, key: ExitKey, way: Way): void => {
    const at = wayKey(room, key);
    const entry = all.get(at) ?? { room, key, ways: [] };
    entry.ways.push(way);
    all.set(at, entry);
  };
  for (const room of ir.entities) {
    for (const exit of room.exits) {
      const key = exitKeyOfWord(exit.direction);
      const destination = exitRoomId(exit);
      if (!key || destination === undefined) continue;
      add(room.id, key, { exit, writer: room.id, destination });
      if (exit.oneWay || isPassageKey(key)) continue;
      const back = getOppositeDirection(key);
      const far = ir.entities.find((e) => e.id === destination);
      if (far?.exits.some((e) => exitKeyOfWord(e.direction) === back)) continue;
      add(destination, back, { exit, writer: room.id, destination: room.id });
    }
  }
  return all;
}

/**
 * The `exit-lines` step, after every exit is wired.
 * @param story the build context, whose `exitLines` it fills
 * @param world the world being built
 */
export function keepExitLines(story: BuildContext, world: WorldModel): void {
  story.exitLines.clear();
  for (const [at, { room, key, ways }] of waysOf(story.ir)) {
    if (ways.length < 2 || ways.every(({ exit }) => !exit.condition)) continue;
    const far = (id: string) => story.ir.entities.find((e) => e.id === id);
    story.exitLines.set(at, ways.map((way): ExitLine => {
      const back = isPassageKey(key) ? undefined : getOppositeDirection(key);
      const lineBack = way.writer === room
        ? far(way.destination)?.exits.find((e) => exitKeyOfWord(e.direction) === back && exitRoomId(e) === room)
        : undefined;
      return {
        ...way,
        info: {
          destination: way.destination,
          ...(way.exit.via ? { via: way.exit.via } : {}),
          ...(way.exit.audible || (lineBack?.audible && !lineBack.oneWay) ? { audible: true } : {}),
        },
      };
    }));
  }
  storeFirstLines(story, world);
}

/** Put the first line of each direction that has several into its room's stored data. */
export function storeFirstLines(story: BuildContext, world: WorldModel): void {
  for (const [at, [first]] of story.exitLines) {
    const [roomId, key] = at.split('\0') as [string, ExitKey];
    const room = world.getEntity(roomId);
    if (room) RoomBehavior.setExit(room, key, first.info.destination, first.info.via, first.info.audible);
  }
}

/** The lines of a direction that has several, in the order written; undefined when it has one or none. */
export function exitLinesOf(story: BuildContext, roomId: string, key: ExitKey): readonly ExitLine[] | undefined {
  return story.exitLines.get(wayKey(roomId, key));
}

/** The exit a line makes out of a room, its own or a way back, wherever it is kept. */
export function exitInfoOfLine(story: BuildContext, room: IFEntity, key: ExitKey, exit: IRExit): IExitInfo | null {
  return exitLinesOf(story, room.id, key)?.find((line) => line.exit === exit)?.info ?? RoomBehavior.getExit(room, key);
}
