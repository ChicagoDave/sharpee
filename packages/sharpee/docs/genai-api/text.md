# Text System

Text blocks, decorations, rendering.

---

### types

```typescript
/**
 * @sharpee/text-blocks
 *
 * The interfaces of structured text output, and the core block keys.
 * This file holds types and one constant; the package's code (the bracket
 * reader, the plain-text rule) lives under `brackets/`.
 *
 * @see ADR-133: Structured Text Output
 * @see ADR-174: Decoration and Prose Pipeline
 */
/**
 * Content within a text block - either plain string or decorated content.
 *
 * @example
 * // Plain text
 * const plain: TextContent = "You take the sword.";
 *
 * // Decorated content (post ADR-174)
 * const decorated: TextContent = {
 *   className: 'sharpee-item',
 *   content: ['brass lantern']
 * };
 */
export type TextContent = string | IDecoration | IChosen;
/**
 * A span whose text was *selected from alternatives* by consulting world state
 * (ADR-364 D4) — a conditional `room name` arm, a presence-gated snippet, a
 * state-derived detail clause, a slot's occupant contribution, a `Choice` pick.
 *
 * This is provenance, not presentation. It is deliberately NOT an `IDecoration`:
 * a decoration is an author's CSS hook and a renderer styles it, while this says
 * only "the world chose this text this turn" and every renderer passes through it
 * transparently, exactly as though the span were bare. Conflating the two would
 * give one type two reasons to change.
 *
 * Its consumer is auto-assertion (ADR-364 D4): a synthesized claim pins the
 * spans that came out the same way regardless and skips these, so a test does
 * not break when an NPC walks off or a gate flips. Nothing a player sees
 * depends on it.
 */
export interface IChosen {
    /** Discriminator — always `true`; its presence is the whole signal. */
    readonly chosen: true;
    /** The selected content. May nest decorations, which keep their meaning. */
    readonly content: ReadonlyArray<TextContent>;
}
/**
 * Decorated content with a final, fully-resolved CSS class name.
 *
 * Per ADR-174, the bracket parser resolves bracketed names against a
 * closed platform vocabulary at parse time:
 *  - Platform names (e.g. `em`, `item`, `color-red`) become
 *    `sharpee-{name}` and are styled by the platform CSS bundle.
 *  - Author names pass through verbatim and the story owns their CSS.
 *
 * Renderers translate `IDecoration` to their target output (HTML span
 * for browser, ANSI for terminal, ignored for audio).
 *
 * @example
 * // Platform emphasis (resolved from `[em:carefully]`)
 * { className: 'sharpee-em', content: ['carefully'] }
 *
 * // Platform item name
 * { className: 'sharpee-item', content: ['brass lantern'] }
 *
 * // Author class
 * { className: 'thief-taunt', content: ["You'll regret this."] }
 *
 * // Nested decorations
 * { className: 'sharpee-item', content: [
 *   { className: 'sharpee-em', content: ['glowing'] },
 *   ' lantern'
 * ]}
 */
export interface IDecoration {
    /**
     * Final, fully-resolved CSS class name. Already prefixed with
     * `sharpee-` for platform-vocabulary names; bare for author names.
     * @see ADR-174 §Wire shape
     */
    readonly className: string;
    /**
     * Content within the decoration.
     * Can contain nested decorations or plain strings.
     */
    readonly content: ReadonlyArray<TextContent>;
    /**
     * Optional value carried by a parameterized decoration (ADR-183) —
     * e.g. the width `%` for `sharpee-center`, the level for
     * `sharpee-indent`. Renderers emit it as a `data-value` attribute,
     * never as an inline style. Absent for non-parameterized decorations.
     * @see ADR-183 §3 — Wire + render
     */
    readonly value?: string;
}
/**
 * A block of text output with semantic key (channel).
 *
 * Keys act as channels (FyreVM pattern). Clients route blocks by key:
 * - `room.name` - Room title
 * - `room.description` - Room description
 * - `room.contents` - Items in room
 * - `action.result` - Action outcome
 * - `action.blocked` - Why action failed
 * - `status.room` - Current location (status bar)
 * - `status.score` - Current score (status bar)
 * - `status.turns` - Turn count (status bar)
 * - `error` - System errors
 * - `prompt` - Command prompt
 * - Story-defined keys: 'dungeo.thief.taunt', etc.
 *
 * @example
 * // Room name block
 * {
 *   key: 'room.name',
 *   content: [{ className: 'sharpee-room', content: ['West of House'] }]
 * }
 *
 * // Action result with decorated item
 * {
 *   key: 'action.result',
 *   content: [
 *     'You take ',
 *     { className: 'sharpee-item', content: ['the brass lantern'] },
 *     '.'
 *   ]
 * }
 *
 * // Status bar block
 * {
 *   key: 'status.score',
 *   content: ['42']
 * }
 */
/**
 * Where a block's text came from (ADR-333 D1): the message id the prose
 * pipeline rendered to produce it — a Chord phrase key, a platform
 * message id, or a story override's id. The id is the whole stamp; a
 * consumer that holds the story's IR or a language pack resolves it to a
 * source span or a template (ADR-333 D2). Absent on blocks that were not
 * rendered from a message (inline fallback text, banner pieces) — absence
 * means "not a message", never "unknown".
 */
export interface IBlockSource {
    /** The message id the block was rendered from. Never empty. */
    readonly messageId: string;
    /**
     * The primitive facts the source event carried beside its message —
     * its top-level string, number, and boolean fields (`targetId`,
     * `targetName`, `topic`, …), never the rendering `params`, the inline
     * `message`/`text`, or the id itself. A consumer that wants to know WHO
     * a reply was about and WHAT it concerned reads these (ADR-333 D1 as
     * amended 2026-09-06: the id names the message; the facts name the
     * occasion). Absent when the event carried none.
     */
    readonly facts?: Readonly<Record<string, string | number | boolean>>;
}
export interface ITextBlock {
    /**
     * Semantic key identifying the block type/channel.
     * Clients route blocks to UI regions based on key prefix.
     */
    readonly key: string;
    /**
     * Block content - array of plain strings and decorations.
     */
    readonly content: ReadonlyArray<TextContent>;
    /**
     * Visual continuation hint. When `true`, the renderer must collapse
     * the paragraph margin between this block and its predecessor so the
     * two lines appear flush (no inter-line gap beyond `line-height`).
     *
     * Used to express multi-line content where every line is its own
     * block (so blocks carry no intra-content `\n`), while preserving
     * the tight visual stacking that single-block-with-newlines used to
     * provide. Invariant: a `tight` block must not appear first in a
     * packet — the renderer relies on a predecessor to collapse against.
     */
    readonly tight?: boolean;
    /**
     * Optional semantic CSS class applied to the rendered element by the
     * browser main-channel renderer (in addition to `main-entry`). Used
     * for content with its own visual identity — game banner pieces
     * (`game-title`, `story-version`, `platform-version`, `sub-title`,
     * `author-list`, `banner-spacer`), and similar future categories.
     * Author classes (no `sharpee-` prefix) flow through unchanged so
     * stories can define their own.
     */
    readonly className?: string;
    /**
     * The player's presence relative to where the narrated event happened
     * (ADR-328 D3). Copied by the prose pipeline from the source event's
     * `presence` tag; absent on blocks whose event carried no tag (the
     * player's own actions, system messages). The union mirrors
     * `@sharpee/core`'s `Presence` verbatim — this package has no
     * dependencies, so it cannot import it.
     *
     * Presentation is the client's: the default renderers hide `absent`
     * and show `present`/`concealed`; an omniscient client shows all.
     */
    readonly presence?: 'present' | 'absent' | 'concealed';
    /**
     * `false` when the player was where the narrated event happened and did
     * not perceive it (ADR-400 D9). Copied by the prose pipeline from the
     * source event, only alongside `presence`; absent otherwise. The default
     * renderers hide such a block; an omniscient client shows it.
     */
    readonly perceived?: boolean;
    /**
     * The id of the place the narrated event happened in (ADR-328 D3) —
     * a room or region entity id, from the source event's
     * `entities.location`. Set only alongside `presence`. A client that
     * shows off-stage narration labels it by this location.
     */
    readonly location?: string;
    /**
     * The message the block was rendered from (ADR-333 D1). Stamped by the
     * engine's phrase path on every block it realizes; carried unchanged
     * through the channel wire so a client can address the paragraph's
     * source. See {@link IBlockSource}.
     */
    readonly source?: IBlockSource;
}
/**
 * Core block keys defined by the platform.
 * Stories can emit custom keys.
 */
export declare const CORE_BLOCK_KEYS: {
    /** Room title */
    readonly ROOM_NAME: 'room.name';
    /** Room description */
    readonly ROOM_DESCRIPTION: 'room.description';
    /** Items visible in room */
    readonly ROOM_CONTENTS: 'room.contents';
    /** Action success result */
    readonly ACTION_RESULT: 'action.result';
    /** Action blocked message */
    readonly ACTION_BLOCKED: 'action.blocked';
    /** Current room (status bar) */
    readonly STATUS_ROOM: 'status.room';
    /** Current score (status bar) */
    readonly STATUS_SCORE: 'status.score';
    /** Turn count (status bar) */
    readonly STATUS_TURNS: 'status.turns';
    /** System error */
    readonly ERROR: 'error';
    /** Command prompt */
    readonly PROMPT: 'prompt';
    /** Game/story message */
    readonly GAME_MESSAGE: 'game.message';
    /** Game opening banner */
    readonly GAME_BANNER: 'game.banner';
};
```

### guards

```typescript
/**
 * Type Guards for TextBlock types
 *
 * Utilities for safely working with TextContent, IDecoration, and ITextBlock.
 */
import type { TextContent, IDecoration, IChosen, ITextBlock } from './types.js';
/**
 * Check if content is a decoration (not a plain string).
 *
 * @example
 * const content: TextContent = getContent();
 * if (isDecoration(content)) {
 *   console.log(content.className); // TypeScript knows this is IDecoration
 * }
 */
export declare function isDecoration(content: TextContent): content is IDecoration;
/**
 * Check if content is a chosen span — text the world selected from alternatives
 * this turn (ADR-364 D4).
 *
 * A renderer does not need this: `IChosen` carries no presentation and every
 * renderer passes through it transparently. Auto-assertion needs it, to pin the
 * spans around it and skip this one.
 *
 * @example
 * if (isChosen(node)) {
 *   // skip it when synthesizing a claim; render it normally
 * }
 */
export declare function isChosen(content: TextContent): content is IChosen;
/**
 * Check if a value is a valid TextBlock.
 *
 * @example
 * if (isTextBlock(value)) {
 *   console.log(value.key);
 * }
 */
export declare function isTextBlock(value: unknown): value is ITextBlock;
/**
 * Check if a block key starts with a given prefix.
 *
 * @example
 * if (hasKeyPrefix(block, 'status.')) {
 *   // Render to status bar
 * }
 */
export declare function hasKeyPrefix(block: ITextBlock, prefix: string): boolean;
/**
 * Check if a block is a status block.
 */
export declare function isStatusBlock(block: ITextBlock): boolean;
/**
 * Check if a block is a room-related block.
 */
export declare function isRoomBlock(block: ITextBlock): boolean;
/**
 * Check if a block is an action-related block.
 */
export declare function isActionBlock(block: ITextBlock): boolean;
```

### brackets/reader

```typescript
/**
 * The bracket reader — prose holding `[name:words]` brackets becomes a
 * `TextContent[]` tree of plain strings and decorations.
 *
 * Purpose: the one reader of bracket decorations (ADR-414 D8). The engine's
 * inline path, the phrase template parser, every place prose is bound as a
 * value and the Chord compiler all call it, so none can disagree about what
 * a bracket is.
 *
 * Public interface: `readBrackets(text, options?)`, `BracketReadOptions`,
 * `UnregisteredBracket`. Pure: the same text and options give the same tree.
 *
 * Owner context: `@sharpee/text-blocks`. It depends on nothing, so a
 * browser bundle and the Chord compiler can both import it.
 *
 * INVARIANT: every decoration this reader returns carries either
 * `sharpee-<a platform name>` or a name in `options.registered`. A bracket
 * with any other name is returned as the text it was written as (ADR-414
 * D2, D4), so no unregistered name ever reaches the page as a class.
 *
 * @see ADR-174 — one decoration mechanism, a span with one class
 * @see ADR-183 — a value (`[center=50:…]`) and the two voids (`[br]`, `[p]`)
 * @see ADR-414 — registered names; the reader's home
 */
import type { TextContent } from '../types.js';
/**
 * A bracket whose name is in neither the platform's list nor the story's.
 */
export interface UnregisteredBracket {
    /** The name as written between `[` and `:` (before any `=value`). */
    readonly name: string;
    /** The whole bracket as written, from `[` to its `]`. */
    readonly source: string;
    /** Where the bracket's `[` sits in the text handed to `readBrackets`. */
    readonly index: number;
}
/**
 * What a caller tells the reader about the story it is reading for.
 */
export interface BracketReadOptions {
    /**
     * The story's own registered class names (ADR-414 D3, D4). The platform's
     * default list is always in force and is not repeated here. Absent means
     * the story registered none.
     */
    readonly registered?: ReadonlySet<string>;
    /**
     * Called once for each bracket whose name is in neither list. The reader
     * keeps such a bracket as typed whether or not this is given; a running
     * game logs a warning here, and the Chord compiler reports an error.
     */
    readonly onUnregistered?: (bracket: UnregisteredBracket) => void;
}
/**
 * Read the brackets in a piece of prose.
 *
 * `[name:words]` becomes a decoration when `name` is a platform name (class
 * `sharpee-<name>`) or a registered one (class `name`); its words are read
 * in turn, so brackets nest. `[name=value:words]` carries `value` beside the
 * class. `[br]` and `[p]` are decorations with no words. `\[`, `\]` and `\\`
 * give the character.
 *
 * Left as typed:
 *  - a bracket whose name is in neither list, which is also reported through
 *    `options.onUnregistered`. Nothing inside it is read;
 *  - a `[` with no matching `]`;
 *  - a bracket with no colon that is not `[br]` or `[p]`.
 *
 * A bracket with an empty name (`[:words]`) gives its words with no
 * decoration around them.
 *
 * @param text the prose as the author wrote it
 * @param options the story's registered names and what to do about a
 *   bracket outside them
 * @returns plain strings and decorations, in reading order
 */
export declare function readBrackets(text: string, options?: BracketReadOptions): TextContent[];
```

### brackets/resolver

```typescript
/**
 * Class-name resolver — the name written in a bracket becomes the class a
 * page is given, or nothing.
 *
 * Public interface: `resolveClassName`. The reader calls it for every
 * bracket with a name, so the class on the wire is ready for a renderer.
 *
 * Owner context: `@sharpee/text-blocks` — the bracket reader.
 *
 * @see ADR-174 §Platform vs author classes
 * @see ADR-414 D2, D5 — a name is a class only if it is registered
 */
/**
 * Resolve the name written in a bracket to its class.
 *
 * A platform name gets the `sharpee-` prefix. A name the story registered
 * is the class as written. Any other name is no class at all: nobody
 * registers a name beginning `sharpee-`, so a platform class spelled out in
 * full (`sharpee-verbatim`) lands here too (ADR-414 D5).
 *
 * @param rawName the name as written between `[` and `:`, e.g. `em`, `gilt`
 * @param registered the story's own registered names, if it has any
 * @returns the class for `IDecoration.className`; the empty string for an
 *   empty name (the reader gives such a bracket's words with no decoration);
 *   null when the name is in neither list
 */
export declare function resolveClassName(rawName: string, registered?: ReadonlySet<string>): string | null;
```

### brackets/platform-vocabulary

```typescript
/**
 * Platform decoration vocabulary — the closed list of bracket names the
 * platform styles, each given the `sharpee-` prefix as a class. It is the
 * default list of ADR-414 D2: a story adds names of its own, and a bracket
 * whose name is in neither list is no decoration.
 *
 * Public interface: `PLATFORM_VOCABULARY` and `PLATFORM_VOCABULARY_NAMES`
 * (the list), `VOID_MACROS` (the names written with no words),
 * `LINE_START_NAMES` and `BLANK_LINE_NAMES` (the names a surface with no
 * stylesheet answers with a line break, ADR-414 D7).
 *
 * Owner context: `@sharpee/text-blocks` — the bracket reader.
 *
 * @see ADR-174 §Closed platform vocabulary
 * @see ADR-414 D2, D7, D8
 */
declare const VOCABULARY_NAMES: readonly ['em', 'strong', 'u', 'st', 'code', 'super', 'sub', 'item', 'npc', 'room', 'direction', 'command', 'quote', 'color-red', 'color-blue', 'color-green', 'color-yellow', 'color-magenta', 'color-cyan', 'color-white', 'color-grey', 'color-black', 'bgcolor-red', 'bgcolor-blue', 'bgcolor-green', 'bgcolor-yellow', 'bgcolor-magenta', 'bgcolor-cyan', 'bgcolor-white', 'bgcolor-grey', 'bgcolor-black', 'size-small', 'size-large', 'font-mono', 'br', 'p', 'indent', 'center', 'right'];
/**
 * Names that take **no content** — written `[br]` / `[p]` (no colon). The
 * parser treats a colon-less `[name]` as a void decoration iff `name` is
 * listed here; any other colon-less bracket stays literal (ADR-174 AC-11).
 *
 * @see ADR-183 §1 — Vocabulary, §2 — Syntax
 */
export declare const VOID_MACROS: ReadonlySet<string>;
/**
 * Names whose span starts a new line on a surface with no stylesheet: the
 * line break itself, and the three block layouts, which a browser draws
 * each on its own line (ADR-414 D7).
 */
export declare const LINE_START_NAMES: ReadonlySet<string>;
/** Names whose span leaves a blank line on a surface with no stylesheet (ADR-414 D7). */
export declare const BLANK_LINE_NAMES: ReadonlySet<string>;
/**
 * Frozen set of every name the platform reserves under the `sharpee-`
 * namespace. Adding a new entry requires both updating this list and
 * shipping a corresponding `.sharpee-{name}` rule in the platform CSS.
 */
export declare const PLATFORM_VOCABULARY: ReadonlySet<string>;
/**
 * Type-level export of every recognised name; useful for tests that
 * iterate the closed enumeration.
 */
export type PlatformVocabularyName = (typeof VOCABULARY_NAMES)[number];
export declare const PLATFORM_VOCABULARY_NAMES: ReadonlyArray<PlatformVocabularyName>;
export {};
```

### brackets/browser-classes

```typescript
/**
 * The rules a story's own list of class names must keep (ADR-414 D3, D4, D5).
 *
 * Purpose: one check for a story's registered names, used by the Chord
 * compiler on a `define browser classes` block and by the engine on a
 * story's config, so a Chord story and a TypeScript story are held to the
 * same rules.
 *
 * Public interface: `checkBrowserClassNames`, `BrowserClassProblem`,
 * `BrowserClassRule`, `PLATFORM_CLASS_PREFIX`.
 *
 * Owner context: `@sharpee/text-blocks` — the bracket reader's registry.
 */
/** The prefix every platform class carries. No story name may begin with it (ADR-414 D5). */
export declare const PLATFORM_CLASS_PREFIX = "sharpee-";
/**
 * Which rule a name broke:
 *  - `spelling` — not lowercase letters, digits and hyphens, starting with a letter;
 *  - `prefix` — begins `sharpee-`, which belongs to the platform;
 *  - `platform` — already a platform name (a story restyles one in its
 *    stylesheet, with no listing);
 *  - `repeat` — listed earlier in the same list.
 */
export type BrowserClassRule = 'spelling' | 'prefix' | 'platform' | 'repeat';
/** One name in a story's list that breaks a rule. */
export interface BrowserClassProblem {
    /** The name as listed. */
    readonly name: string;
    /** Its place in the list handed to `checkBrowserClassNames`. */
    readonly index: number;
    /** The first rule it broke, in the order `BrowserClassRule` gives them. */
    readonly rule: BrowserClassRule;
    /** For `repeat`: the place of the earlier listing. */
    readonly firstIndex?: number;
}
/**
 * Check a story's own list of class names.
 *
 * @param names the list, in the order the story gave it
 * @returns one problem for each name that breaks a rule, in list order;
 *   empty when the list may be registered as it stands
 */
export declare function checkBrowserClassNames(names: ReadonlyArray<string>): BrowserClassProblem[];
```

### brackets/plain-text

```typescript
/**
 * Prose read as plain text — what a surface with no stylesheet prints for a
 * run of text content (ADR-414 D7).
 *
 * Purpose: the one rule every text surface shares. The command line, the
 * banner's title and description, a transcript's claim and a test tree's
 * claim all read prose through `extractPlainText`, so they cannot disagree
 * about what a styled run says.
 *
 * Public interface: `extractPlainText`.
 *
 * Owner context: `@sharpee/text-blocks`, beside the list of names the rule
 * is keyed on.
 *
 * The rule:
 *  - `[br]`, and a `center`, `right` or `indent` span, each start a new line
 *    (a span's own words sit on a line of their own);
 *  - `[p]` leaves a blank line;
 *  - spaces beside a break are dropped, as a browser drops them;
 *  - every other class, and a chosen run, reads as its words.
 * A break at the very start or the very end of the content prints nothing:
 * there is no line to break from, or none to break to.
 */
import type { TextContent } from '../types.js';
/**
 * Read text content as the plain text a surface with no stylesheet prints.
 *
 * @example
 * extractPlainText(['You take ', { className: 'sharpee-item', content: ['the sword'] }, '.']);
 * // "You take the sword."
 * extractPlainText(['Signs made', { className: 'sharpee-br', content: [] }, 'and mended.']);
 * // "Signs made\nand mended."
 *
 * @param content the content of a block, a prose entry or a decoration
 * @returns its words, with a line break where the rule above puts one
 */
export declare function extractPlainText(content: ReadonlyArray<TextContent>): string;
```

### markers/reader

```typescript
/**
 * reader.ts: the one reader of the `{…}` markers a message's text is written
 * with, and which markers each kind of value may be written in (ADR-422 D11).
 *
 * The language packages' contracts and the Chord compiler's check of an
 * override both read a text through it. It gives no meaning to a marker and
 * prints nothing: the language package's own parser does that.
 *
 * Public interface: readMarkers, ReadMarker, MarkerForm, kindTakes,
 * MessageVariableKind.
 * Owner context: @sharpee/text-blocks, beside the one bracket reader. No
 * dependencies.
 */
/** What sort of value a variable holds, which decides how a text may write it. */
export type MessageVariableKind = 'noun' | 'list' | 'text' | 'number' | 'direction' | 'slot';
/** How a marker is written. `word` is a single word, which may be a verb. */
export type MarkerForm = 'word' | 'article' | 'bare' | 'capitalize' | 'verb' | 'verbatim' | 'quote' | 'number' | 'direction' | 'slot' | 'contents' | 'free' | 'unknown' | 'unclosed';
/** One `{…}` in a text, with where it stands. */
export interface ReadMarker {
    /** The marker as written, braces included. */
    raw: string;
    /** Offset of the opening brace in the text. */
    start: number;
    /** Offset just past the closing brace; the text's end for an unclosed one. */
    end: number;
    form: MarkerForm;
    /** The variable, or the single word, it names. Absent for `free`, `unknown` and `unclosed`. */
    name?: string;
}
/**
 * Read every marker of a text, in order. It gives no meaning to a single
 * word: whether `{take}` is a verb or a variable depends on the message.
 *
 * @param text a message's template, or an override's text
 * @returns the markers, with their places
 */
export declare function readMarkers(text: string): ReadMarker[];
/**
 * Whether a variable of this kind may be written in this form.
 *
 * @param kind the variable's kind
 * @param form the marker's form
 */
export declare function kindTakes(kind: MessageVariableKind, form: MarkerForm): boolean;
```

### index

```typescript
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
export type { TextContent, IDecoration, IChosen, ITextBlock, IBlockSource } from './types.js';
export { CORE_BLOCK_KEYS } from './types.js';
export { CORE_BLOCK_KEYS as BLOCK_KEYS } from './types.js';
export { isDecoration, isChosen, isTextBlock, hasKeyPrefix, isStatusBlock, isRoomBlock, isActionBlock, } from './guards.js';
export { readBrackets, type BracketReadOptions, type UnregisteredBracket } from './brackets/reader.js';
export { resolveClassName } from './brackets/resolver.js';
export { PLATFORM_VOCABULARY, PLATFORM_VOCABULARY_NAMES, VOID_MACROS, LINE_START_NAMES, BLANK_LINE_NAMES, type PlatformVocabularyName, } from './brackets/platform-vocabulary.js';
export { checkBrowserClassNames, PLATFORM_CLASS_PREFIX, type BrowserClassProblem, type BrowserClassRule, } from './brackets/browser-classes.js';
export { extractPlainText } from './brackets/plain-text.js';
export declare const BLOCK_KEY_PREFIXES: {
    readonly STATUS: 'status.';
    readonly ROOM: 'room.';
    readonly ACTION: 'action.';
};
export { readMarkers, kindTakes, type ReadMarker, type MarkerForm, type MessageVariableKind } from './markers/reader.js';
```
