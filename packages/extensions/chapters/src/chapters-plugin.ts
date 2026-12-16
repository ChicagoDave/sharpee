/**
 * chapters-plugin.ts — the turn plugin that begins chapters (ADR-330 D2–D4).
 *
 * Once per turn, after the scheduler has stepped its timers and daemons (the
 * watchers band, ADR-332), every chapter row that has
 * not yet fired is checked against world state: is the player standing in the
 * room the row waits for, has the row's timer expired, has the row's owner
 * reached the row's state, or is this the game's first turn. A row whose
 * moment holds fires exactly once (a `chord.chapter.fired.<name>` flag). If
 * the row is later than the current chapter it BEGINS: the current chapter
 * moves to it and a `story.chapter_began` event carries name, title,
 * description, and ordinal for the `story.chapter` channel. If it is not — an
 * earlier chapter's moment arriving late — nothing changes and the non-fatal
 * `runtime.chapter-stale` event names the row (D3).
 *
 * No plugin-private state: the current chapter, the fired flags, and the
 * announced chapter are world state, so save/restore and undo carry them and
 * a restore never re-fires. Each holds the chapter's NAME, never its ordinal
 * (ADR-388 D3): "later than the current chapter" resolves the stored name to
 * this run's rows at read time, so a chapter inserted ahead of the saved one
 * renumbers nothing a save depends on. A stored name no row carries reads as
 * no chapter begun; the restore reconciler reports it (ADR-388 D5). The
 * opening row is seeded current by the loader before the first turn; the
 * plugin's job is only to announce it: from `onOpening` when a new game's
 * opening has a first look, otherwise on turn 1.
 *
 * Public interface: createChaptersPlugin, ChapterRow, ChapterRuntimeTrigger,
 * CHAPTERS_PLUGIN_ID, CHAPTER_BEGAN_EVENT, CHAPTER_STALE_EVENT,
 * CHAPTER_CURRENT_KEY, CHAPTER_FIRED_PREFIX, ChapterBeganData.
 * Owner context: @sharpee/ext-chapters (trusted extension runtime).
 */
import { createEvent, type ISemanticEvent } from '@sharpee/core';
import { TURN_BANDS, type TurnPlugin, type TurnPluginContext } from '@sharpee/plugins';
import type { TextContent } from '@sharpee/text-blocks';

/** The plugin's id — stable for save compatibility. */
export const CHAPTERS_PLUGIN_ID = 'sharpee.ext.chapters';

/** The event a chapter beginning emits; the `story.chapter` channel projects it. */
export const CHAPTER_BEGAN_EVENT = 'story.chapter_began';

/** The non-fatal diagnostic for a trigger arriving after a later chapter began (ADR-330 D3). */
export const CHAPTER_STALE_EVENT = 'runtime.chapter-stale';

/** World-state key holding the current chapter's NAME (absent until the opening row fires; ADR-388 D3). */
export const CHAPTER_CURRENT_KEY = 'chord.chapter.current';

/** World-state key prefix for a row's fired flag: `chord.chapter.fired.<name>`. */
export const CHAPTER_FIRED_PREFIX = 'chord.chapter.fired.';

/**
 * World-state key holding the NAME of the chapter the `story.chapter_began`
 * packet was last emitted for. The loader seeds the opening row as current BEFORE the
 * first turn (ADR-327 D10's start moment, so `during <opener>` holds while
 * turn 1 renders); the plugin announces whatever `current` is on the first
 * turn it differs from this key — once, and never again after a restore.
 */
export const CHAPTER_ANNOUNCED_KEY = 'chord.chapter.announced';

/**
 * A chapter's trigger, lowered to what the runtime can read directly: the
 * world-state key a room's visited fact, a timer record, or a state value
 * lives under. The loader does the lowering from `ir.chapters` (it alone knows
 * the ids and the key scheme); this package never sees IR.
 *
 * `first-visit` reads the visited fact the loader stamps off the arrival event
 * (walked or authored) — never the player's end-of-turn location, which a
 * room's own entering clause can have moved on from (GH #368; ADR-330's "rides
 * the same arrival event `after the player entering, once` rides").
 */
export type ChapterRuntimeTrigger =
  | { kind: 'game-starts' }
  | { kind: 'first-visit'; stateKey: string }
  | { kind: 'timer-expires'; stateKey: string }
  | { kind: 'becomes'; stateKey: string; state: string };

/**
 * One chapter as the plugin needs it. The title and the description are
 * styled text (ADR-414 D9): the content a prose entry holds, plain strings
 * and decorations, already read for brackets by whoever built the row. A
 * row with no description has an empty list.
 */
export interface ChapterRow {
  name: string;
  title: TextContent[];
  description: TextContent[];
  ordinal: number;
  trigger: ChapterRuntimeTrigger;
}

/** The `story.chapter_began` event's data — and the `story.chapter` packet, verbatim. */
export interface ChapterBeganData extends Record<string, unknown> {
  name: string;
  /** The title as styled text (ADR-414 D9). */
  title: TextContent[];
  /** The description as styled text; empty when the row has none. */
  description: TextContent[];
  ordinal: number;
}

/** Does the row's moment hold this turn? */
function holds(trigger: ChapterRuntimeTrigger, ctx: TurnPluginContext): boolean {
  switch (trigger.kind) {
    case 'game-starts':
      return true;
    case 'first-visit':
      return ctx.world.getStateValue(trigger.stateKey) === true;
    case 'timer-expires': {
      const record = ctx.world.getStateValue(trigger.stateKey) as { phase?: string } | undefined;
      return record?.phase === 'expired';
    }
    case 'becomes':
      return ctx.world.getStateValue(trigger.stateKey) === trigger.state;
  }
}

/**
 * Build the chapters plugin over the lowered rows.
 *
 * @param rows - every chapter, in declaration order (the chapters' order)
 * @returns the plugin to register on the engine's plugin registry
 */
export function createChaptersPlugin(rows: readonly ChapterRow[]): TurnPlugin {
  const ordered = [...rows].sort((a, b) => a.ordinal - b.ordinal);
  /** The ordinal a stored chapter name has in THIS run's rows; -1 for none stored or a name no row carries. */
  const ordinalOf = (stored: unknown): number => (typeof stored === 'string' ? (ordered.find((r) => r.name === stored)?.ordinal ?? -1) : -1);
  /**
   * Announce the current chapter once: the `story.chapter_began` event for
   * `current` when it differs from the announced mark, which is then moved
   * to it. Nothing when no chapter is current, when it is already
   * announced, or when no row carries the stored name.
   */
  const announce = (world: TurnPluginContext['world'], current: string | undefined): ISemanticEvent[] => {
    const announced = world.getStateValue(CHAPTER_ANNOUNCED_KEY) as string | undefined;
    if (current === undefined || announced === current) return [];
    const row = ordered.find((r) => r.name === current);
    if (!row) return [];
    world.setStateValue(CHAPTER_ANNOUNCED_KEY, current);
    const data: ChapterBeganData = { name: row.name, title: row.title, description: row.description, ordinal: row.ordinal };
    return [createEvent(CHAPTER_BEGAN_EVENT, data)];
  };
  return {
    id: CHAPTERS_PLUGIN_ID,
    // Watchers band (ADR-332): a chapter observes the turn's timers and
    // state changes after they have happened, last of the watchers.
    priority: TURN_BANDS.watchers.floor + 10,
    onAfterAction(ctx: TurnPluginContext): ISemanticEvent[] {
      const world = ctx.world;
      let current = world.getStateValue(CHAPTER_CURRENT_KEY) as string | undefined;
      const out: ISemanticEvent[] = [];
      for (const row of ordered) {
        if (world.getStateValue(CHAPTER_FIRED_PREFIX + row.name)) continue;
        if (!holds(row.trigger, ctx)) continue;
        world.setStateValue(CHAPTER_FIRED_PREFIX + row.name, true);
        if (row.ordinal > ordinalOf(current)) {
          current = row.name;
          world.setStateValue(CHAPTER_CURRENT_KEY, current);
        } else {
          out.push(
            createEvent(CHAPTER_STALE_EVENT, {
              message: `Chapter \`${row.name}\` reached its moment after a later chapter had begun — the chapter did not change (ADR-330 D3).`,
              chapter: row.name,
              ordinal: row.ordinal,
              current,
              turn: ctx.turn,
            }),
          );
        }
      }
      out.push(...announce(world, current));
      return out;
    },
    // A new game's opening (ADR-404 decision 8): the opener the loader seeded
    // is announced just ahead of the first look, outside any tick. It writes
    // the same announced mark, so the first command's `onAfterAction` finds
    // the chapter already announced and prints no second card.
    onOpening(ctx: TurnPluginContext): ISemanticEvent[] {
      return announce(ctx.world, ctx.world.getStateValue(CHAPTER_CURRENT_KEY) as string | undefined);
    },
  };
}
