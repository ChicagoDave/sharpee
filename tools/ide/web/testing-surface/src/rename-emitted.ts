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
 * The shell numbers each request with an `id`, and the answer carries the
 * same `id`. That is how the shell tells two answers apart, and how it knows
 * an answer that came after it stopped waiting.
 *
 * Renaming back (a check that failed, or an undo) is the same request with
 * the names swapped and the cards the rename changed, so a card recorded
 * since is left alone.
 *
 * Public interface: RenameEmittedRequest, RenameRefusal, RenamedAnswer,
 *   RenameTarget, RenamePageState, RenamePage, readRenameRequest,
 *   renameEmittedStep, renameEmittedOnPage.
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
  /** The shell's name for this request; the answer carries it back. */
  id?: string;
}

/**
 * Why the page did not rename: `busy` while it is replaying a line or a test
 * run is going, `locked` when the tree on disk is one this build must not
 * write, `malformed` when the request is not a rename request.
 */
export type RenameRefusal = 'busy' | 'locked' | 'malformed';

/** The body of the page's `renamed` post: what it did, and the request's `id` when it had one. */
export type RenamedAnswer = ({ cards: string[] } | { refused: RenameRefusal }) & { id?: string };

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
  const { from, to, things, cards, id } = value as Record<string, unknown>;
  if (!isOneWord(from) || !isOneWord(to) || !isStringList(things)) return undefined;
  if (cards !== undefined && !isStringList(cards)) return undefined;
  if (id !== undefined && typeof id !== 'string') return undefined;
  return { from, to, things, ...(cards !== undefined ? { cards } : {}), ...(id !== undefined ? { id } : {}) };
}

/** The `id` of what the shell sent, when it has one, whether or not the rest is a request. */
function requestId(value: unknown): { id?: string } {
  if (typeof value !== 'object' || value === null) return {};
  const { id } = value as Record<string, unknown>;
  return typeof id === 'string' ? { id } : {};
}

/**
 * Make the rename in the page's model, or refuse it. The caller then posts
 * the files that changed and, after them, the answer. Pure of the DOM, so
 * the test drives exactly what the page drives.
 *
 * @param model the tree-session model
 * @param value what `renameEmitted` was called with
 * @param state what the page is doing now
 * @returns the cards that changed, or why nothing did, with the request's `id`
 */
export function renameEmittedStep(model: RenameTarget, value: unknown, state: RenamePageState): RenamedAnswer {
  const id = requestId(value);
  const request = readRenameRequest(value);
  if (request === undefined) return { refused: 'malformed', ...id };
  if (state.writeLocked) return { refused: 'locked', ...id };
  if (state.busy) return { refused: 'busy', ...id };
  return { cards: model.renameEmitted(request.from, request.to, request.things, request.cards), ...id };
}

/** What the page does around a rename: its own undo, its redraw and its posts. */
export interface RenamePage {
  /** Empty the page's own undo. */
  clearUndo(): void;
  /** Redraw, and post the tree files that changed. */
  update(): void;
  /** Post the `renamed` answer. */
  post(answer: RenamedAnswer): void;
}

/**
 * The whole of the page's rename, in the order the shell relies on: the
 * rename in the model, then the page's own undo emptied, then the redraw
 * that posts the changed files, then the answer. The answer is last because
 * it tells the shell the files are on disk.
 *
 * The page's own undo is emptied because the rename's undo is the source's:
 * an older capture of the claims would put the old name back. A request that
 * is refused, or that changes no card, empties nothing and posts no file.
 *
 * @param model the tree-session model
 * @param value what `renameEmitted` was called with
 * @param state what the page is doing now
 * @param page the page's own undo, redraw and post
 */
export function renameEmittedOnPage(model: RenameTarget, value: unknown, state: RenamePageState, page: RenamePage): void {
  const answer = renameEmittedStep(model, value, state);
  if ('cards' in answer && answer.cards.length > 0) {
    page.clearUndo();
    page.update();
  }
  page.post(answer);
}
