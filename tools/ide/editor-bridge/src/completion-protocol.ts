/**
 * completion-protocol.ts — the lines the completion service reads and writes
 * (ADR-415 D8; ADR-358 D4's protocol as David ruled it, 2026-12-18: D-28).
 *
 * One JSON object per line each way. What a request asks and what an answer
 * holds are the compiler's own types, imported and never written again here,
 * so the service cannot answer in a shape the compiler does not give.
 *
 * INVARIANT: types only, and none of a runtime's own (`Buffer`, a stream).
 * The service and its tests both import this file; the C# host decodes the
 * same lines and its real-path test holds it to them.
 *
 * Public interface: CompletionReady, CompleteRequest, CompleteResponse, CompletionRefusal.
 * Owner context: tools/ide — the editor bridge.
 */
import type { CompletionAnswer, CompletionRequest } from '@chord/completion.js';

/** The service's first line, written once when it has loaded. */
export interface CompletionReady {
  ready: true;
  service: 'completion';
  /** The Chord language version of the compiler built into the service. */
  chord: string;
}

/** Editor → service: one caret to answer. Ids rise, and the editor acts only on the answer to its latest. */
export type CompleteRequest = { id: number; op: 'complete' } & CompletionRequest;

/** Service → editor: the answer to the request with this id, and how long the compiler took. */
export type CompleteAnswered = { id: number; op: 'complete'; ms: number } & CompletionAnswer;

/** Service → editor: a request it could not answer. The id is -1 when the line was not JSON or carried none. */
export interface CompletionRefusal {
  id: number;
  error: string;
}

export type CompleteResponse = CompleteAnswered | CompletionRefusal;
