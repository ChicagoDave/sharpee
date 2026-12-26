/**
 * @sharpee/text-blocks
 *
 * Structured text output for the Sharpee IF platform: the shape the engine's
 * prose pipeline produces and every client consumes (`ITextBlock`,
 * `IDecoration`), and the small code that belongs with that shape.
 *
 * Public interface:
 *  - the types and their guards;
 *  - the bracket reader (`readBrackets`), the platform's default list of
 *    bracket names, and the check of a story's own list
 *    (`checkBrowserClassNames`) — ADR-414 D8;
 *  - the reader of a message's `{…}` markers (`readMarkers`, `kindTakes`) —
 *    ADR-422 D11;
 *  - `extractPlainText`, the one rule for prose read as plain text (ADR-414 D7).
 *
 * Owner context: a contract package. INVARIANT: no dependencies and nothing
 * tied to a runtime, so the engine, a browser bundle and the Chord compiler
 * all import it.
 *
 * @packageDocumentation
 * @see ADR-133: Structured Text Output
 * @see ADR-174: Decoration and Prose Pipeline
 * @see ADR-414: Brackets in Chord prose and registered class names
 */

// Core types
export type { TextContent, IDecoration, IChosen, ITextBlock, IBlockSource } from './types.js';

export { CORE_BLOCK_KEYS } from './types.js';

// Alias for text-service compatibility
export { CORE_BLOCK_KEYS as BLOCK_KEYS } from './types.js';

// Type guards and utilities
export {
  isDecoration,
  isChosen,
  isTextBlock,
  hasKeyPrefix,
  isStatusBlock,
  isRoomBlock,
  isActionBlock,
} from './guards.js';

// The bracket reader and its registry (ADR-414 D2, D4, D5, D8)
export { readBrackets, type BracketReadOptions, type UnregisteredBracket } from './brackets/reader.js';
export { resolveClassName } from './brackets/resolver.js';
export {
  PLATFORM_VOCABULARY,
  PLATFORM_VOCABULARY_NAMES,
  VOID_MACROS,
  LINE_START_NAMES,
  BLANK_LINE_NAMES,
  type PlatformVocabularyName,
} from './brackets/platform-vocabulary.js';
export {
  checkBrowserClassNames,
  PLATFORM_CLASS_PREFIX,
  type BrowserClassProblem,
  type BrowserClassRule,
} from './brackets/browser-classes.js';

// Prose read as plain text (ADR-414 D7)
export { extractPlainText } from './brackets/plain-text.js';

// Block key prefixes for routing
export const BLOCK_KEY_PREFIXES = {
  STATUS: 'status.',
  ROOM: 'room.',
  ACTION: 'action.',
} as const;

// The reader of a message's `{…}` markers (ADR-422 D11)
export { readMarkers, kindTakes, type ReadMarker, type MarkerForm, type MessageVariableKind } from './markers/reader.js';
