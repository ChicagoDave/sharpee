/**
 * completion-server.ts — the Chord compiler's completion entry point as a
 * line-oriented service (ADR-415 D8; ADR-358 D4).
 *
 * Reads one JSON request per line on stdin and writes one JSON response per
 * line on stdout, as the lexer service beside it does. The answer comes from
 * `packages/chord/src/completion.ts`, the same compiler `sharpee compose`
 * runs, so the editor offers a phrase name only where the compiler takes one.
 *
 * First line:  {"ready":true,"service":"completion","chord":"4.3.0"}
 * Request:     {"id":7,"op":"complete","story":"story …","imports":{"back-shelf.chord":"…"},"line":83,"column":13}
 * Response:    {"id":7,"op":"complete","ms":1.9,"quiet":false,"replace":{"line":83,"column":12,"endColumn":13},"entries":[…]}
 * Refusal:     {"id":7,"error":"complete: line 900 is not in the story file"}
 *
 * Nothing is kept between requests: each one carries the story's whole text
 * and its imported files' (David, 2026-12-18: D-27). A request the service
 * cannot answer gets a refusal with its id, and the service carries on.
 *
 * Public interface: stdin/stdout NDJSON, in the shapes of completion-protocol.ts.
 * Owner context: tools/ide — the editor bridge.
 */
import { createInterface } from 'node:readline';
import { complete } from '@chord/completion.js';
import { CHORD_LANGUAGE_VERSION } from '@chord/version.js';
import type { CompleteAnswered, CompleteResponse, CompletionReady } from './completion-protocol.js';

const write = (line: CompletionReady | CompleteResponse): void => {
  process.stdout.write(JSON.stringify(line) + '\n');
};

/** A value as a line of JSON carries it. */
type Json = string | number | boolean | null | Json[] | { [name: string]: Json };

/** A request as it arrives: an object whose fields are checked one by one before they are used. */
type Arrived = { [name: string]: Json | undefined };

/** Whether a value is a table of texts by name. */
function isTexts(value: Json): value is Record<string, string> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    && Object.values(value).every((text) => typeof text === 'string');
}

write({ ready: true, service: 'completion', chord: CHORD_LANGUAGE_VERSION });

createInterface({ input: process.stdin }).on('line', (line) => {
  if (line.length === 0) return;
  let request: Arrived;
  try {
    const parsed: Json = JSON.parse(line);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('a request is one JSON object');
    request = parsed;
  } catch (error) {
    write({ id: -1, error: String(error) });
    return;
  }

  const id = typeof request.id === 'number' ? request.id : -1;
  if (request.op !== 'complete') {
    write({ id, error: `the completion service has no "${typeof request.op === 'string' ? request.op : ''}" request` });
    return;
  }
  const { story, imports, file, line: caretLine, column } = request;
  if (typeof story !== 'string' || typeof caretLine !== 'number' || typeof column !== 'number'
    || !(imports === undefined || isTexts(imports)) || !(file === undefined || typeof file === 'string')) {
    write({ id, error: 'a complete request needs story (text), line and column (numbers); imports (texts by name) and file (a name) are optional' });
    return;
  }

  try {
    const started = performance.now();
    const answer = complete({ story, imports, file, line: caretLine, column });
    const answered: CompleteAnswered = { id, op: 'complete', ms: Math.round((performance.now() - started) * 1000) / 1000, ...answer };
    write(answered);
  } catch (error) {
    write({ id, error: error instanceof Error ? error.message : String(error) });
  }
});
