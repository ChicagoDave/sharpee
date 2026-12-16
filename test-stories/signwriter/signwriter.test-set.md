# Test set: signwriter

**Carries**: OB-73 to OB-93
**Read by**: nothing yet. The readers are to be written with the work that makes brackets live in Chord prose: `packages/story-loader/tests/brackets-real-path.test.ts` (the story on the real compiler, loader and engine), `scripts/__tests__/brackets-heads.test.ts` (the command line, on the bundle), `packages/platform-browser/tests/brackets-real-path.test.ts` (a browser page in jsdom), `packages/platform-browser/tests/visual/brackets.spec.ts` (a page built by the author tool, measured in Chromium), and a compiler test in `packages/chord/tests/` over the copies under `seeded/`.
**Seed**: 42

A bracket is written `[name:words]`, or `[name]` for the two that hold no words. "Styled" below means the words reach the prose as a span carrying one class, and are printed without the brackets.

## Obligations

### Every name the platform has

- OB-73: each emphasis name styles its words with the class `sharpee-` and the name: `em`, `strong`, `u`, `st`, `code`, `super`, `sub`; the sample board, whose reading prints one phrase holding all seven. No reader yet.
- OB-74: each colour name does the same, as text colour and as background: `color-` and `bgcolor-` with red, blue, green, yellow, magenta, cyan, white, grey and black, and with them `size-small`, `size-large` and `font-mono`; the colour card. No reader yet.
- OB-75: each name that says what a word is does the same: `item`, `npc`, `room`, `direction`, `command`, `quote`; the ledger. No reader yet.
- OB-76: each layout name does the same, with and without a value: `center`, `right`, `indent`, `[center=50:…]` and `[indent=2:…]`, the value reaching the span beside its class; the shop sign. No reader yet.
- OB-77: the two brackets that hold no words reach the prose as empty spans, `[br]` as `sharpee-br` and `[p]` as `sharpee-p`, in the middle of a paragraph; the shop sign's second paragraph. No reader yet.
- OB-78: between them the story uses every name in the platform's list at least once, so a test can walk the list and find each class somewhere in what the story prints. No reader yet.

### How brackets combine

- OB-79: a bracket inside a bracket gives a span inside a span; the prologue's `[center:[strong:OPEN TODAY]]`. No reader yet.
- OB-80: a value marker inside a bracket is filled in and the result is styled; examining the gilt jar prints `[strong:{the thing}]` as "the gilt jar" in a `sharpee-strong` span. No reader yet.
- OB-81: a backslash before a bracket prints the bracket, and a bracket with no colon is printed as typed; the note by the door, which prints "[sic]" and "[Aside: closed Mondays]". No reader yet.

### A story's own names

- OB-82: a name listed in the story's `define browser classes` block styles its words with that bare name as the class: `gilt` and `chalk-hand`; the gilt jar's label. No reader yet.
- OB-83: in a browser, a span with one of the story's own classes takes the rule the story's stylesheet gives it; `browser/signwriter.css`, which sets `letter-spacing` on `gilt`. No reader yet.

### Every place prose is written

- OB-84: the header's description is styled as it was before this work, and the header's prologue is styled: its `[br]`, and its nested centred line. No reader yet.
- OB-85: a chapter's title and its description are both styled; the opening chapter, "Chapter I: [em:Morning]". No reader yet.
- OB-86: a room's description, its `first time` text and its `room name:` heading are each styled; the Shop and the Back Room. No reader yet.
- OB-87: a phrase set into a room's description is styled, and so is each variant of a phrase with a strategy; `window-light`, cycling, whose two variants carry different names, so two looks at the description, one after the other, show one each. No reader yet.
- OB-88: a thing's description, its `detail` phrase and its `present` phrase are each styled; the sample board, the lamp when it is on, and Mrs Aldous. No reader yet.
- OB-89: a refusal, a sound's `heard:` line, a phrasebook entry and a changed standard message are each styled; taking the gilding book without the brush, pushing the shop bell, the phrase `closing-up` that only the phrasebook covers, and waiting. No reader yet.

### Where brackets are left alone

- OB-90: a phrase declared `verbatim` prints its brackets as typed, with the spaces it was written with, and carries no class but the one every verbatim phrase carries; the stencil card. No reader yet.

### What each surface shows

- OB-91: on the command line every styled run prints as its words alone; `[br]`, `center`, `right` and `indent` each start a new line; `[p]` leaves a blank line; and a test's claim on that text reads the same words. The shop sign prints as five lines, a blank line, two lines, a blank line and one line. No reader yet.
- OB-92: on a page built by the author tool, in Chromium: an `em` span is italic and a `strong` span bold; a `center` span is a block with centred text; text after `[br]` starts lower on the page than the text before it; a `[center=50:…]` span carries `data-value="50"`. With the platform's decoration rules taken out of the page, the same checks fail. No reader yet.

### What the compiler refuses

- OB-93: each copy under `seeded/` differs from the story by one line and fails to compile, with an error on that line. No reader yet.
  - `seeded/signwriter-unregistered.story`: a bracket whose name is in neither list, `[emph:new]`.
  - `seeded/signwriter-prose-bracket.story`: prose that looks like a bracket, `[Aside: closed Mondays]`, with no backslash.
  - `seeded/signwriter-full-class.story`: a bracket that spells out a platform class in full, `[sharpee-verbatim:kept  so]`.
  - `seeded/signwriter-block-spelling.story`: a name in the block with a capital letter, `ChalkHand`.
  - `seeded/signwriter-block-platform.story`: a platform name in the block, `em`.
  - `seeded/signwriter-block-repeat.story`: `gilt` listed twice in the block.
  - `seeded/signwriter-block-prefix.story`: a name in the block beginning `sharpee-`.
  - `seeded/signwriter-second-block.story`: a second `define browser classes` block.

## Not carried here

- A TypeScript story's list of names, and a bracket with an unregistered name met while a game is running. A Chord story cannot reach either: its compiler refuses first. They belong to tests of the loader and the bracket reader.
- A bracket in a name. The story has none, and what a `create` line does with one is a compiler test.
- The other in-repository stories. Nothing here says anything about them.

## What the story's parts are for

- Two rooms, the Shop and the Back Room. Everything but the brush is in the Shop; the Back Room exists for its `room name:` heading and to hold the brush.
- The header's `description:` and `prologue:`, and `use chapters` with one chapter that begins when the game starts: the three parts of an opening that take prose.
- The sample board, the colour card, the ledger and the shop sign: four readable things, one for each family of platform names, each printing one phrase when read.
- The gilt jar: the story's own two names on its label, and a value marker inside a bracket.
- The note by the door: the backslash, the bracket with no colon, and the phrase only the phrasebook covers.
- The stencil card: a `verbatim` phrase with brackets in it.
- The lamp, switchable: a `detail` phrase that is printed only while it is on.
- The shop bell: pushing it plays a sound whose `heard:` line has a bracket.
- The gilding book and the brush: a refusal, printed when the book is taken without the brush.
- Mrs Aldous: a `present` phrase.
- The phrase `window-light`, cycling, set into the Shop's description: a bracket in each variant of a phrase with a strategy.
- The phrasebook `shop-voice` and the changed message for waiting: the two remaining places a phrase can come from.
- `browser/signwriter.css`: one rule for each of the story's own names.
- `seeded/`: whole copies of the story, each differing by the one line its obligation names. Regenerate them from `signwriter.story` whenever it changes.

## Order of writing

Today's compiler does not know the `define browser classes` block, and a bracket is read only in the title block and in a room's heading; everywhere else it is printed as typed, a backslash before it included. So the story is written in two steps.

1. Before brackets are read: the story without the block, and no copies under `seeded/`. It compiles, and what it prints, brackets and all, is recorded as the "before". OB-90, the header description's half of OB-84 and the heading's third of OB-86 already hold at this step; nothing else does.
2. With the work that reads brackets: the block is added in the same change that makes an unregistered name an error, the copies under `seeded/` are written, and the readers above are written against OB-73 to OB-93.
