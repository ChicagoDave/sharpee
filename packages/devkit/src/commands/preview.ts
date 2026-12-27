/**
 * preview.ts — `sharpee preview`: stays running, and renders a text as one of
 * the language package's messages would print it (ADR-422 D3, D10).
 *
 * It reads one JSON request to a line and writes one JSON answer to a line. A
 * text is tested by the compiler's own contract function before it is
 * rendered, so a reason given here is the one the compiler gives. It ends when
 * its input does.
 *
 * Request:   {"id":7,"op":"preview","messageId":"if.action.taking.taken","template":"Got {the item}.","voice":"you"}
 * Answer:    {"id":7,"op":"preview","text":"Got the brass lamp.","warnings":[]}
 * Refusal:   {"id":7,"op":"preview","problem":"…"}
 * Unread:    {"id":-1,"error":"…"}
 *
 * Public interface: createPreviewer(), runPreview().
 * Owner context: @sharpee/devkit — the standalone `sharpee` CLI.
 */
import { createInterface } from 'node:readline';
import { PREVIEW_OP, isPreviewRequest, type PreviewResponse } from '@sharpee/ide-protocol';
import { englishMessages, type LanguageMessages } from './messages.js';

/**
 * Make the function that answers one line.
 *
 * @param messages the language package, and the names of its messages
 * @returns a function from a request line to its answer; it never throws
 */
export function createPreviewer({ language, names }: LanguageMessages): (line: string) => PreviewResponse {
  const { checkMessageText } = require('@sharpee/chord') as typeof import('@sharpee/chord');
  const { withLineBreaks } = require('@sharpee/story-loader') as typeof import('@sharpee/story-loader');
  const registered = language.getAllMessages();
  const aliases = new Map(Object.entries(names).map(([alias, id]) => [id, alias]));

  return (line) => {
    let id = -1;
    try {
      const request: unknown = JSON.parse(line);
      if (typeof request === 'object' && request !== null && 'id' in request && typeof request.id === 'number') id = request.id;
      if (!isPreviewRequest(request)) return { id, error: 'not a preview request: it needs id, op "preview", messageId, template and voice' };
      const { messageId, template, voice } = request;
      if (!registered.has(messageId)) return { id, error: `the ${language.languageCode} pack has no message "${messageId}"` };

      // A message with no name cannot be overridden, so the compiler has no contract for it.
      const alias = aliases.get(messageId);
      const problems = alias === undefined ? [] : checkMessageText(alias, template);
      const breaks = problems.filter((problem) => problem.severity === 'error');
      if (breaks.length > 0) return { id, op: PREVIEW_OP, problem: breaks.map((problem) => problem.message).join('\n') };

      const shown = language.previewTemplate(messageId, withLineBreaks(template), voice);
      if ('problem' in shown) return { id, op: PREVIEW_OP, problem: shown.problem };
      return { id, op: PREVIEW_OP, text: shown.text, warnings: problems.map((problem) => problem.message) };
    } catch (error) {
      return { id, error: error instanceof Error ? error.message : String(error) };
    }
  };
}

/**
 * Answer requests from stdin until it closes.
 *
 * @returns process exit code, always 0
 */
export async function runPreview(): Promise<number> {
  const answer = createPreviewer(englishMessages());
  for await (const line of createInterface({ input: process.stdin })) {
    if (line.trim().length > 0) process.stdout.write(JSON.stringify(answer(line)) + '\n');
  }
  return 0;
}
