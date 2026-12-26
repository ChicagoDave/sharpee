/**
 * The prose stage: render the turn's stored events into text blocks.
 *
 * Runs after platform operations so their completion events render in
 * the same turn. The prose pipeline turns the turn's events into blocks,
 * the prompt block is appended, the blocks join the result, and
 * `text:output` fires when there is anything to show. Without a text
 * service the turn renders nothing and leaves no blocks for the channel
 * packet.
 *
 * Public interface: `renderProseStage`, `appendPromptBlock`.
 * Owner context: `@sharpee/engine` — the turn cycle.
 *
 * References: ADR-133 (structured text blocks); ADR-137 (the prompt block).
 */

import { BLOCK_KEYS, type ITextBlock } from '@sharpee/text-blocks';
import { EndGamePrompt } from '@sharpee/if-domain';
import { flattenBlocks } from '../prose-pipeline/phrase-render.js';
import type { TurnStage, TurnEngine } from './context.js';

/**
 * Append the prompt block to a turn's rendered blocks: the world's
 * current prompt, a story's override of it included (ADR-422 D7). Nothing
 * is appended when the message has no text, or before a text service is set.
 *
 * A message is printed without the space at its end, and the prompt's
 * space is what stands between it and what the player types. So the space
 * the package's text ends with is put back, and an override gets it too: an
 * author has no way to write one.
 *
 * A world that carries an Ending gets the end-game prompt instead of its
 * own (ADR-347 D3a) — derived, not stored, because a story's last prompt
 * is the wrong one to show at a prompt the story has finished with, and
 * because deriving means an UNDO back to a live turn restores the normal
 * prompt with no second rule to remember.
 *
 * @param engine the turn-facing engine surface
 * @param blocks the rendered blocks, extended in place
 */
export function appendPromptBlock(engine: TurnEngine, blocks: ITextBlock[]): void {
  const { languageProvider, textService, world } = engine;
  if (!languageProvider || !textService || !world) return;

  const prompt = world.getEnding() ? EndGamePrompt : world.getPrompt();
  const printed = textService.renderStandalone?.({ messageId: prompt.messageId, params: prompt.params }, BLOCK_KEYS.PROMPT);
  if (!printed) return;

  const space = /\s*$/.exec(languageProvider.getTemplate?.(prompt.messageId) ?? '')![0];
  blocks.push({ key: BLOCK_KEYS.PROMPT, content: [flattenBlocks(printed).trimEnd() + space] });
}

export const renderProseStage: TurnStage = {
  name: 'render-prose',
  requires: ['platform-operations', 'player-switch'],
  async run(context) {
    const { engine, turn } = context;
    if (engine.textService) {
      const turnEvents = engine.turnEventsOf(turn);
      const blocks = engine.textService.processTurn(turnEvents);
      appendPromptBlock(engine, blocks);
      context.blocks = blocks;
      context.result!.blocks = blocks;
      if (blocks.length > 0) {
        engine.emit('text:output', blocks, turn);
      }
    }
    return 'continue';
  }
};
