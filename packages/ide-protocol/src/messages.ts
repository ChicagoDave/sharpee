/**
 * messages.ts — what the `sharpee` tool tells Chord Ava about a language
 * package's messages: the catalog `sharpee messages` prints, and the lines
 * `sharpee preview` reads and writes (ADR-422 D2, D3, D10).
 *
 * The catalog lists every message the package registers, with the name a story
 * overrides it by, its place in the list, its text and its contract. Chord Ava
 * keeps no list of its own, and names no language itself.
 *
 * Public interface: MESSAGE_CATALOG_SCHEMA_VERSION, MessageCatalogEntry,
 *   MessageCatalog, isMessageCatalog, PREVIEW_OP, PreviewRequest, PreviewRendered,
 *   PreviewRefused, PreviewUnread, PreviewResponse, isPreviewRequest;
 *   MessageVariable, MessageVariableKind and PreviewVoice from if-domain.
 * Owner context: @sharpee/ide-protocol — the TS emitters (devkit
 *   `messages.ts` and `preview.ts`) import these types directly (DEVARCH 8b);
 *   Chord Ava's are generated from them by `repokit protocol`.
 */
import type { MessageVariable, MessageVariableKind, PreviewVoice } from '@sharpee/if-domain';

export type { MessageVariable, MessageVariableKind, PreviewVoice };

/**
 * Version of the `sharpee messages` payload shape. Bump on any breaking change.
 *
 * 2 (ADR-422): every message is listed, not only an action's, in the order a
 * tool shows them; each has its group, section and contract; the payload has
 * the language's name and voices.
 */
export const MESSAGE_CATALOG_SCHEMA_VERSION = 2 as const;

/** One message of the language package. */
export interface MessageCatalogEntry {
  /** The message's id in the platform (`if.action.taking.taken`). */
  id: string;
  /** The name a story overrides it by (`taking-taken`). Absent when it has none, because it never prints. */
  alias?: string;
  /** The group it is listed under (`Actions`). */
  group: string;
  /** The section of the group (`Taking`). */
  section: string;
  /** The package's text, as registered. */
  template: string;
  /** The message's contract: what it is given, and what every text of it must use. */
  variables: MessageVariable[];
  /** True when Sharpee does not print it, so that an override would do nothing. Present only when true. */
  neverPrints?: boolean;
}

/** Every message of a language package. */
export interface MessageCatalog {
  schemaVersion: typeof MESSAGE_CATALOG_SCHEMA_VERSION;
  /** The package's locale (`en-US`). */
  locale: string;
  /** The language's name, for people. */
  languageName: string;
  /** The voices a preview can be shown in; the first is the one shown to begin with. */
  voices: PreviewVoice[];
  /** In the order a tool shows them: each group together, and each section together in its group. */
  messages: MessageCatalogEntry[];
}

/** What every preview request and its answer say they are. A constant, because the type generator takes a fixed value only from one. */
export const PREVIEW_OP = 'preview' as const;

/** One line `sharpee preview` reads: a text to render as the message would print. */
export interface PreviewRequest {
  /** Given back with the answer. */
  id: number;
  op: typeof PREVIEW_OP;
  messageId: string;
  template: string;
  /** The id of one of the catalog's voices. */
  voice: string;
}

/** The answer for a text that keeps the message's contract. */
export interface PreviewRendered {
  id: number;
  op: typeof PREVIEW_OP;
  /** What a player would read, with the package's sample values. */
  text: string;
  /** What the compiler would warn of. */
  warnings: string[];
}

/** The answer for a text that breaks the contract or cannot be rendered. */
export interface PreviewRefused {
  id: number;
  op: typeof PREVIEW_OP;
  /** Why: the compiler's own words for a broken contract, one break to a line. */
  problem: string;
}

/** The answer for a line that is no preview request. */
export interface PreviewUnread {
  /** The line's id, or -1 when it has none. */
  id: number;
  error: string;
}

/** One line `sharpee preview` writes. */
export type PreviewResponse = PreviewRendered | PreviewRefused | PreviewUnread;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isVariable(value: unknown): boolean {
  return isObject(value) && typeof value.name === 'string' && typeof value.kind === 'string' && typeof value.required === 'boolean';
}

function isEntry(value: unknown): boolean {
  return (
    isObject(value) &&
    [value.id, value.group, value.section, value.template].every((field) => typeof field === 'string') &&
    (value.alias === undefined || typeof value.alias === 'string') &&
    (value.neverPrints === undefined || typeof value.neverPrints === 'boolean') &&
    Array.isArray(value.variables) &&
    value.variables.every(isVariable)
  );
}

/**
 * Structural guard for a decoded catalog.
 *
 * @param value any parsed JSON
 * @returns true when `value` is a `MessageCatalog` at the current schema version
 */
export function isMessageCatalog(value: unknown): value is MessageCatalog {
  return (
    isObject(value) &&
    value.schemaVersion === MESSAGE_CATALOG_SCHEMA_VERSION &&
    typeof value.locale === 'string' &&
    typeof value.languageName === 'string' &&
    Array.isArray(value.voices) &&
    value.voices.every((voice) => isObject(voice) && typeof voice.id === 'string' && typeof voice.label === 'string') &&
    Array.isArray(value.messages) &&
    value.messages.every(isEntry)
  );
}

/**
 * Structural guard for one line `sharpee preview` reads.
 *
 * @param value any parsed JSON
 * @returns true when `value` is a `PreviewRequest`
 */
export function isPreviewRequest(value: unknown): value is PreviewRequest {
  return (
    isObject(value) &&
    typeof value.id === 'number' &&
    value.op === PREVIEW_OP &&
    [value.messageId, value.template, value.voice].every((field) => typeof field === 'string')
  );
}
