# @sharpee/text-blocks

Structured text output (`ITextBlock`, `IDecoration`) for the Sharpee Interactive Fiction platform, with the bracket reader and the plain-text rule that belong to that shape.

## Installation

```bash
npm install @sharpee/text-blocks
```

## Overview

- **No dependencies** - TypeScript interfaces, type guards, and a little code that needs nothing else, so the engine, a browser bundle and the Chord compiler all import it.
- **`readBrackets`** - the one reader of bracket decorations (ADR-414): `[name:words]` becomes a decoration when `name` is a platform name or one the story registered, and stays as typed otherwise.
- **`checkBrowserClassNames`** - the rules a story's own list of class names must keep; the Chord compiler and the engine both use it.
- **`extractPlainText`** - prose read as plain text, by the one rule every text surface shares: a class reads as its words; `[br]`, `center`, `right` and `indent` each start a new line; `[p]` leaves a blank line.
- **`ITextBlock`** - a unit of structured output carrying a semantic `key` (its channel) and `content`.
- **`IDecoration`** - decorated content with a fully-resolved CSS class name; per ADR-174 and ADR-414 the bracket form `[name:content]` resolves to a `sharpee-`-prefixed class (a platform name) or the bare name (one the story registered), with no inline styles and no semantic HTML on the wire.
- **`TextContent`** - either a plain string or an `IDecoration`, nestable for rich content.
- These interfaces are the contract between the engine prose pipeline (which produces `ITextBlock[]`) and the renderers that route blocks by key to UI regions.

## Usage

```typescript
import {
  ITextBlock,
  IDecoration,
  TextContent,
  CORE_BLOCK_KEYS,
  isDecoration,
  isStatusBlock,
  extractPlainText,
} from '@sharpee/text-blocks';

// A decorated item name (resolved from `[item:brass lantern]`)
const item: IDecoration = {
  className: 'sharpee-item',
  content: ['brass lantern'],
};

// An action-result block mixing plain text and decoration
const block: ITextBlock = {
  key: CORE_BLOCK_KEYS.ACTION_RESULT,
  content: ['You take the ', item, '.'],
};

// Route and inspect blocks
if (isStatusBlock(block)) {
  // send to the status bar
}

const plain = extractPlainText(block.content); // "You take the brass lantern."
```

## Key Exports

| Export | Description |
|--------|-------------|
| `ITextBlock` | A block of output with a semantic `key` and `content` array |
| `IDecoration` | Decorated content with a resolved `className` (ADR-174) |
| `TextContent` | `string \| IDecoration` |
| `CORE_BLOCK_KEYS` | Platform-defined block keys (`room.name`, `action.result`, etc.) |
| `BLOCK_KEY_PREFIXES` | Routing prefixes (`status.`, `room.`, `action.`) |
| `isDecoration`, `isTextBlock`, `isStatusBlock`, `isRoomBlock`, `isActionBlock`, `hasKeyPrefix` | Type guards |
| `extractPlainText` | Content as plain text, with a line break where a void or a block layout puts one |
| `readBrackets` | Prose with brackets → strings and decorations, given a story's registered names |
| `checkBrowserClassNames` | The rules a story's own list of class names must keep |
| `PLATFORM_VOCABULARY_NAMES` | The platform's default list of bracket names |

## Related Packages

- [@sharpee/channel-service](https://www.npmjs.com/package/@sharpee/channel-service) - Carries blocks over channels
- [@sharpee/core](https://www.npmjs.com/package/@sharpee/core) - Core types and event system
- [@sharpee/sharpee](https://www.npmjs.com/package/@sharpee/sharpee) - Full platform bundle

## License

MIT
