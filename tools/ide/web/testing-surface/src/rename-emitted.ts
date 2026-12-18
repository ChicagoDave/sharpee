/**
 * rename-emitted.ts — the Testing page's half of renaming a phrase
 * (ADR-415 D6).
 *
 * Purpose: when the author renames a phrase in the Phrases grid, the shell
 *   asks this page to rename it in the test tree's `emitted` claims, because
 *   the page holds the tree while it is open. The page renames in its model
 *   through branch-tester's `renameEmittedClaims`, posts the changed files as
 *   it posts any change, and then posts `{renamed:{cards}}`, which tells the
 *   shell it has finished. A rename the page cannot make now is answered
 *   with `{renamed:{refused}}` and changes nothing, so the shell can take
 *   the source change back.
 *
 * Renaming back (a check that failed, or an undo) is the same request with
 * the names swapped and the cards the rename changed, so a card recorded
 * since is left alone.
 *
 * Public interface: RenameEmittedRequest, RenameRefusal, RenamedAnswer,
 *   RenameTarget, RenamePageState, readRenameRequest, renameEmittedStep.
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

/** What the shell asks for. */
export interface RenameEmittedRequest {
  /** The phrase's name before the rename. */
  from: string;
  /** The phrase's name after it. */
  to: string;
  /** The ids of the things that have their own text under the name. */
  things: string[];
  /** When given, only these cards are rewritten. */
  cards?: string[];
}

/**
 * Why the page did not rename: `busy` while it is replaying a line or a test
 * run is going, `locked` when the tree on disk is one this build must not
 * write, `malformed` when the request is not a rename request.
 */
export type RenameRefusal = 'busy' | 'locked' | 'malformed';

/** The body of the page's `renamed` post. */
export type RenamedAnswer = { cards: string[] } | { refused: RenameRefusal };

/** The slice of the tree-session model a rename touches. */
export interface RenameTarget {
  renameEmitted(from: string, to: string, things: readonly string[], cards?: readonly string[]): string[];
}

/** What the page is doing when the request arrives. */
export interface RenamePageState {
  /** A line is being replayed, or a test run is in flight. */
  busy: boolean;
  /** The tree on disk is newer than this build reads, or pinned at another seed. */
  writeLocked: boolean;
}

/** Whether a value is a list of strings. */
function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
}

/** Whether a value is one word: not empty, and no white space. */
function isOneWord(value: unknown): value is string {
  return typeof value === 'string' && value !== '' && !/\s/.test(value);
}

/**
 * Read the shell's request. The shell writes it into a script, so it is
 * checked here before anything is renamed.
 *
 * @param value what `renameEmitted` was called with
 * @returns the request, or undefined when it is not one
 */
export function readRenameRequest(value: unknown): RenameEmittedRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { from, to, things, cards } = value as Record<string, unknown>;
  if (!isOneWord(from) || !isOneWord(to) || !isStringList(things)) return undefined;
  if (cards !== undefined && !isStringList(cards)) return undefined;
  return { from, to, things, ...(cards !== undefined ? { cards } : {}) };
}

/**
 * Make the rename in the page's model, or refuse it. The caller then posts
 * the files that changed and, after them, the answer. Pure of the DOM, so
 * the test drives exactly what the page drives.
 *
 * @param model the tree-session model
 * @param value what `renameEmitted` was called with
 * @param state what the page is doing now
 * @returns the cards that changed, or why nothing did
 */
export function renameEmittedStep(model: RenameTarget, value: unknown, state: RenamePageState): RenamedAnswer {
  const request = readRenameRequest(value);
  if (request === undefined) return { refused: 'malformed' };
  if (state.writeLocked) return { refused: 'locked' };
  if (state.busy) return { refused: 'busy' };
  return { cards: model.renameEmitted(request.from, request.to, request.things, request.cards) };
}
