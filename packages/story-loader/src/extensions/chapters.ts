/**
 * chapters.ts — the `use chapters` registry entry.
 *
 * Three moments. `registerChannels` installs the `story.chapter` channel.
 * `seedWorldFromIR` makes the opening chapter current from the moment the
 * game starts — before the first turn, so `during <opener>` holds while
 * turn 1 renders; the plugin announces it on turn 1. A restored world
 * already carries these keys and is never re-seeded (world build runs once
 * per boot, before any restore). `installFromIR` lowers each chapter's
 * trigger to what the plugin can read directly — a room's world id, a timer
 * record's key, a state value's key — and registers the chapters plugin
 * over the rows.
 *
 * Public interface: CHAPTERS_EXTENSION.
 * Owner context: @sharpee/story-loader (language-neutral IR consumer).
 *
 * References:
 * - ADR-330 D2 — the opener is current before the first turn.
 * - ADR-388 D3 — the current chapter is persisted by name.
 * - ADR-215 — the channel slot is the contract's third contribution part.
 * - ADR-335 D3 — IR-shaped construction lives in the registry entry.
 */
import type { IRChapterTrigger, StoryIR } from '@sharpee/chord';
import {
  CHAPTER_CURRENT_KEY,
  CHAPTER_FIRED_PREFIX,
  createChaptersPlugin,
  registerChaptersChannels,
  type ChapterRow,
  type ChapterRuntimeTrigger,
} from '@sharpee/ext-chapters';
import type { IChannelRegistry } from '@sharpee/if-domain';
import { readBrackets } from '@sharpee/text-blocks';
import type { ExtensionRegistration } from '../extension-registry.js';
import { storyBrackets } from '../text.js';
import { CHORD_STATE_PREFIX, CHORD_STORY_STATE_KEY, CHORD_VISITED_PREFIX, timerKey } from '../state-keys.js';

export const CHAPTERS_EXTENSION: ExtensionRegistration = {
  registerChannels: (registry) => registerChaptersChannels(registry as IChannelRegistry),
  seedWorldFromIR: (ir, world) => {
    const opener = (ir.chapters ?? []).find((c) => c.trigger.kind === 'game-starts');
    if (opener && world.getStateValue(CHAPTER_CURRENT_KEY) === undefined) {
      world.setStateValue(CHAPTER_FIRED_PREFIX + opener.name, true);
      // ADR-388 D3: the current chapter is stored by NAME, never by ordinal.
      world.setStateValue(CHAPTER_CURRENT_KEY, opener.name);
    }
  },
  installFromIR: (ir: StoryIR, engine, context) => {
    if ((ir.chapters ?? []).length === 0) return;
    const lower = (t: IRChapterTrigger): ChapterRuntimeTrigger => {
      switch (t.kind) {
        case 'game-starts':
          return { kind: 'game-starts' };
        case 'first-visit':
          // GH #368: the visit is the ARRIVAL, stamped as a visited fact on both
          // paths (walked and authored), so a row holds even when the room's own
          // entering clause moves the player on in the same turn.
          return { kind: 'first-visit', stateKey: CHORD_VISITED_PREFIX + t.room };
        case 'timer-expires':
          return { kind: 'timer-expires', stateKey: timerKey(t.timer) };
        case 'becomes':
          return { kind: 'becomes', stateKey: t.owner === 'story' ? CHORD_STORY_STATE_KEY : CHORD_STATE_PREFIX + t.owner, state: t.state };
      }
    };
    // ADR-414 D1, D9: a chapter's title and description are author prose, so
    // their brackets are read here, with the story's registered names, and
    // the plugin and its channel carry styled text. No marker is read.
    const brackets = storyBrackets(ir);
    const rows: ChapterRow[] = ir.chapters!.map((c) => ({
      name: c.name,
      title: readBrackets(c.title, brackets),
      description: readBrackets(c.description, brackets),
      ordinal: c.ordinal,
      trigger: lower(c.trigger),
    }));
    engine.getPluginRegistry().register(createChaptersPlugin(rows));
  },
};
