# ADR-422: Chord Ava shows a language package's phrases in a tab

**Planning**: IMPLEMENTED

**Summary**: Chord Ava gets a second phrase tab, called Language, beside Phrases; it lists every phrase of the language package the open story plays in (English, until another record adds a way to choose), together with the story's own phrases, each with an editable text; an edit to a package phrase is written as an override in an imported file of the story, `en-us-lang.chord` for English, and the phrase is marked "overridden", and the package is never changed; package phrases have a preview made by the package's own renderer, and their list comes from `sharpee messages`, which grows to cover every message; the whole list can be exported to a CSV or JSON file, edited elsewhere and imported, which writes and undoes overrides to match the file. A language package is a contract: it states each message's variables and marks each one required or not, and the compiler refuses an override that breaks it.

**Status**: **ACCEPTED** (2026-12-26, session a6e6a0, at David's "yes, mark it accepted and commit"). Drafted 2026-12-25, session 85bd59; interview in sessions 71e15d and a6e6a0; reviewed three times in a6e6a0. All seven questions are answered and none is open. Built 2026-12-26 and 2026-12-27, and published 2026-12-28 with Sharpee 5.8.4, Chord 4.5.0 and Chord Ava 3.2.0 (issue 1043). David gave the need and the answers, recorded below. Everything else is Claude's drafting.

**Date**: 2026-12-25

**Kind**: technical

**Scope**: packages/if-domain, packages/lang-en-us, packages/ide-protocol, packages/devkit, packages/story-loader, packages/chord, packages/engine, tools/ide/PaneHost, tools/ide/PaneHost.Tests, tools/repokit/src/commands

## Parent

- **ADR-255** (a story overrides a standard action's message with `override message <alias>`). An edit to a package phrase is written that way (D4).
- **ADR-333 D4a** (`sharpee messages`, the list of overridable messages, made for a click in Play). This record is that list's second reader, and widens it.
- **ADR-411** (the right column, and D1: no surface opens in the editor's place) and **ADR-415 D5** (Phrases is a work tab, for the story's own phrases).
- **ADR-416** (everything Chord Ava changes in the source is a transaction, and a transaction can create a file).
- **ADR-251** (`import "<name>"` brings in `<name>.chord`). The overrides an edit makes are kept in an imported file (D4).

## Context

**The need.** On 2026-12-25 David asked for "all the en-us-lang phrases in an html doc I can change to validate". Claude built a page that lists every phrase of `packages/lang-en-us` with an editable box and a preview (`docs/work/lang-en-us-review/`). David's answer: "we should add this to the IDE as a standard tab for any language package".

**What the code has**, read on 2026-12-25 at `e026353aa`:

- `packages/lang-en-us` registers 1,095 messages. 885 belong to standard actions. The other 210 are sounds (140), characters and NPCs (34), the parser and scope (25), and the rest: save, restore and undo, prompts, the banner and the room description. They were counted by loading the package's source.
- `sharpee messages` prints, as JSON, each overridable message with its id, its ADR-255 alias and the package's template (`packages/devkit/src/commands/messages.ts`). It lists only messages that have an alias. ADR-255 D3 gives one to every standard action's message and to no other, so the 210 are not in it, and a Chord story cannot override them.
- Nothing in `tools/ide/PaneHost` reads that list. It was made for the Swift app, which is retired.
- The Phrases tab lists the phrases the story declares. Its heading says "These are your story's phrases." It does not list the package's.
- English is the only language package, and it is named directly where a language is chosen: `sharpee messages` requires `@sharpee/lang-en-us`, and `packages/bootstrap/src/index.ts` imports its `LanguageProvider`. A Chord story has no line that says which language it plays in. `define phrases <locale>` and `override messages <locale>` name a locale for the story's own text.
- The `LanguageProvider` interface (`packages/if-domain/src/language-provider.ts`) already has an optional method that lists a package's messages, `getAllMessages()`, and the English package has it. The engine's introspection reads it (`packages/engine/src/introspection/introspect.ts:237`). (Corrected 2026-12-26 in review: an earlier draft said there was no such method.)

**What the review page showed.** A preview made by the package's own renderer finds faults that the template hides. With another character acting, seven phrases print "The thief aren'ts holding…" and four print "can sees" or "can hears". The templates look right.

## Decision

**D1. A work tab lists every phrase of the story's language package, and the story's own phrases.** (David: "a standard tab for any language package"; and, answering Q-1 on 2026-12-25: "the tab should show the story's language file and the story's defined phrases and the author can modify either where the language overrides would be in the story as overrides and the tab would show "overridden"".) It is always there, in the right column, so the source stays in view. It shows the package the open story plays in, which is English (D8). Nothing in the tab names English: the language's name, the package's groups and the package's phrases all come from the package.

It is a second tab, called **Language**, beside Phrases (David, 2026-12-26: "d", to the mock "D: a second tab, Language"). One tab with sections, one tab with a switch, and one tab with groups down the side were not chosen. The Phrases tab and its modal stay as ADR-415 D5 has them, for the story's own phrases only. As in the mock, the Language tab lists the story's own phrases first, under "Your story", with a note that they are also in Phrases. The mocks are the fifth row of the canvas "Chord Ava: phrase pills" (https://claude.ai/artifact/5nMiRHCJeoKvd7zjdg8QYX).

Each package phrase shows its name (its alias, which is what an override is written with), its text in an editable box, and a preview. The author can search by words, by name or by id, filter, and jump to a group. The package's groups are those of the review page: one for each action, then characters, sounds, the parser and the system. The actions' help texts are not shown (David, 2026-12-26: "a", to "Leave them out"): they are not registered messages, so a story could not change them. The story's own phrases are listed apart from the package's, each with its name and its text in an editable box.

**D2. The list of the package's phrases comes from `sharpee messages`, and from nowhere else.** The story's own phrases come from the compiler's check, as they do in the Phrases tab today (ADR-415). The command grows in three ways, and its schema version moves:

- It lists every message the package registers, each with its alias (D7).
- Each entry names its group. Help texts are not in the list (D1).
- Each entry has the message's contract (D11).

The command reads the package's messages through `LanguageProvider.getAllMessages()`, which exists and is optional today; a language package has to have it. The code that builds the list takes the package as an argument, and the command gives it the English one (D8). Chord Ava keeps no list of its own. The changes under `packages/` are discussed with David before they are built.

**D3. The preview is the package's own.** A phrase is rendered by the language package, with sample values, and Chord Ava has no renderer. The renderer is given values only for the variables the message's contract states (D11), so a wrong name shows as wrong; the review page gives a value to any name, which hides a misspelling. The sample values belong to the package, because a noun in another language has a gender, a case or a plural that English does not have. The package also names the voices a preview can be shown in. For English these are "you", "I" and another character.

The preview is a command of the `sharpee` tool, `sharpee preview`, which stays running and answers a line at a time, so it answers as the author types. It is not a service built into Chord Ava, as the lexer and completion services are. Chord Ava runs the first `sharpee` on the author's PATH before the copy it ships with (`tools/ide/PaneHost/Hosting/ToolchainResolution.cs`, ADR-279 D4), so a service of its own could show another version's texts and contract than the ones the story is compiled with. The list, the contract, the preview and the check all come from that one tool. When it is too old to have them, the tab says which version it found and that a newer one is needed, and shows no phrases of the package.

**D4. An edit changes the open story, and never the package.** (David, 2026-12-25, quoted in D1.)

- An edit to a package phrase is written as an `override message` (ADR-255) in a file of its own that the story imports, `en-us-lang.chord` for English (David, 2026-12-26: "the overrides should go in en-us-lang.chord as an import"). The story file holds the line `import "en-us-lang"` and none of the overrides the tab makes. Chord needs no change for this: an import is pasted at its line before the story is analyzed, and may hold any whole declaration but the `story` block (ADR-251 D3, D4).
- An override can have several texts under a strategy, or a `while` condition (ADR-255 D1). The tab shows and edits those as the Phrases tab does a phrase with several texts (ADR-415 D5), and an edit to one text leaves the others, the strategy and the condition as they are. (Claude's drafting.)
- A line break in a package phrase's text is written in the override as `{br}`, and shown in the tab and in D9's file as a line break. Chord joins the lines of a paragraph, so a line break written as one is lost. Checked 2026-12-26 by compiling every one of the 1,095 texts as an override: 1,064 came back unchanged, and 26 of the other 31 have line breaks. Written with `{br}`, all 26 rendered the same as the package's text. `verbatim` does not serve, because it prints placeholders as typed.
- The last 5 begin or end with a space (`> `, the prompt after the story ends, and three inventory lists), and Chord drops those spaces. An override of one of them prints without them, and the tab says so at that phrase. (Claude's drafting.)
- An edit to one of the story's own phrases changes its text where the story defines it, by the same rules as the Phrases tab (ADR-415 D6).
- Every edit is a transaction (ADR-416): it leaves unsaved text, and it can be undone.
- The next five points are Claude's drafting:
  - The file is in the story's folder and is named for the package's language: its locale in lower case, then `-lang.chord`.
  - The first edit creates the file and adds the import line at the end of the story file, in one transaction, so one undo takes back both. A later edit adds to the file.
  - Chord Ava finds out whether the file is imported by looking for an `import` line that names it in the story's source files as they are in the editor. Neither the compiler's output nor `compose`'s lists a story's imports (ADR-416 D7), and an import line is a whole line that begins at the left margin, so it cannot be mistaken for prose.
  - If the file is there and nothing imports it, the tab says so and offers to add the import line, and edits to the package's phrases wait until it is there. The check does not read a file nothing imports, so an edit made first could write a second override of a phrase the file already has. If the story or one of its files already imports it, no second line is added, because a file imported twice is pasted twice and its overrides would be reported as duplicates.
  - If the story already overrides the phrase somewhere else, the edit changes that override where it is. It is not moved, and no second one is written.
- A text that breaks the message's contract (D11) is not written. The tab shows the reason beside the box as the author types, with the variables the message has and which of them are required.
- The compiler has the last word, as it has on a rename (ADR-415 D6). An edit needs a clean check of the story as it stands, and is followed by one. If that check is not clean, or does not give back the text that was written, the edit is taken back and the compiler's reason is shown. There is one exception, so that the tab can mend what it reports: when the only errors are overrides that break the contract (D11), the author can still edit and undo overrides, singly or by an import, and such a change stays if it brings no new error. The compiler gives the overrides and their places even when the story has errors (tried 2026-12-26). Tried 2026-12-26: a bracket name the story has not registered, and a text that is only `end override`, do not compile, and a text that is only `or` compiles to an override with no text. (Claude's drafting.)
- A text that names one of the story's own phrases, such as `{my-aside}`, breaks the contract too, because the phrase is not one of the message's variables. Chord compiles such an override today and the engine then prints nothing (tried 2026-12-26, issue 1045). If that issue is fixed by making it work, D11 allows it.

**D5. A package phrase the story overrides is marked "overridden".** (David, 2026-12-25, quoted in D1.) It shows the story's text, with the package's text beside it. The mark is read from the story's source, so an override typed by hand is marked too. An `override messages` block for another locale is not marked, because the story does not use it (D11). The tab has no other mark: the review page's "Right as it is" checkbox and its notes are left out, and no file is kept for them (David, 2026-12-25: "a", to "No").

An overridden phrase has a button that takes the override out, so the package's text is back. David, 2026-12-26: "the button should be clearly a button and labeled "Undo Override"". It is drawn as a button, with a button's border and fill, and not as the coloured text the mocks show; the mocks' label, "Use the English text", is not used. The rest is Claude's drafting: the button removes the override wherever it is written, as one transaction, and an undo puts it back. An override that is a line of an `override messages` block is taken out of the block, and the block goes with its last line. It leaves `en-us-lang.chord` and its import line in place even when no override is left, because a transaction can create a file and cannot delete one (`tools/ide/PaneHost/Shell/SourceTransaction.cs`, read 2026-12-26).

**D6. Shortcut keys are not decided here.** They belong to the accessibility record (issue 897).

**D7. A story can override every message the package registers.** (David, 2026-12-25: "a", to "Yes, all of them".) ADR-255 D3 gave an alias to every standard action's message and to no other. The other 210, which are sounds, character lines, parser and scope replies, save, restore and undo, prompts, the banner and the room description, each get one too, and `override message <alias>` works for them as it does for the rest.

- ADR-255's names follow `<action>-<message-key>`, which does not fit a message with no action. The rule for the new names, and the list made from it, are shown to David before they are built, because each name becomes part of Chord.
- ADR-255 D5's test, that every message has exactly one alias and every alias a message, widens from the actions' messages to all of them.
- An alias is not enough for all of them, because the engine applies an override in one function, `renderViaPhrase` (`packages/engine/src/prose-pipeline/phrase-render.ts`), and some messages are printed without it. Tried 2026-12-26 on the real engine, with an override registered for fifteen of the 210: the undo reply and the room description printed the override, and an unknown verb, a missing noun and an unknown noun printed the package's text. The places found, all in `packages/engine/src`, ask the language package directly: `prose-pipeline/handlers/command-failed.ts` (the replies to a command that is not understood, and the line for a failed story rule), `prose-pipeline/handlers/client-query.ts` (the questions "What do you want to take?" and "Which do you mean"), `turn/render-prose.ts` (the two prompts), and `prose-pipeline/handlers/audibility.ts`, which calls `renderMessage` for the words of a line heard from another room, so a character's overridden line would be heard as the package has it. They are changed to look for the story's override first, through the same function. `packages/devkit/src/commands/play.ts` also reads the end prompt directly, and changes with them. (Claude's drafting.)
- Two of the 210, `core.ambiguous_reference` and `game.started.banner`, are named in no source file of the engine, stdlib, parser, loader, clients or devkit (searched 2026-12-26), so an override of either may never be seen. The plan finds out whether each is printed. One that is not is reported to David and is not given a name until he says.
- This changes `packages/chord`, `packages/story-loader` and `packages/engine`, and is discussed with David before it is built.

**D8. This record adds no way to choose a language.** (David, 2026-12-26: "C", to "None of it yet. The `language:` line moves to the later ADR too, and the tab uses English until then".) A story plays in English, as it does today, and the tab shows the English package. David had ruled the form of the line on 2026-12-25: a story is `en-US` by default, or has a header field such as `language: fr-FR`. That ruling, and the places where English is fixed in the code, are kept in issue 1044 for the record that takes it up. The tab, the list, the preview and the file in D9 take the language's name and its data from the package they are given, so that record does not have to change them.

**D9. The author can export the whole phrase list to a file, edit it elsewhere, and import it again.** (David, 2026-12-26: "the author can export the entire en-us phrase list to a comma-delimited file or json to edit somewhere else and be able to import the same file and write/undo any overrides on that import".) The author chooses CSV or JSON at the export. The rest is Claude's drafting.

- **What the file holds.** One entry for every message of the package that has a name, in the tab's order. A message with no name cannot be overridden, so it is left out (David, 2026-12-27: "b"). The story's own phrases are not in it. Each entry has the phrase's `name` (its alias), its `group` and `section`, `original` (the package's text) and `text` (the text the story uses now: its override, or else the package's). The author edits `text`. The shapes are in D10.
- **What an import does.** It makes the story's overrides match the file:
  - `text` is what an export would write now: nothing changes.
  - `text` is the same as the entry's `original`: the phrase has the package's text, so its override is undone if it has one. The comparison is with `original` in the file and not with the package as it is now, so a file exported from an older package does not turn every phrase the package has since changed into an override.
  - Any other `text`: it is written as an override, or changes the one that is there, by D4's rules.
  - Spaces at the start and end of a text are left out of these comparisons, because Chord does not keep them (D4) and a spreadsheet may drop them.
  - A phrase that is not in the file is left as it is, so an author can import only the rows they worked on.
- **What it does not use.** An entry is skipped, and listed with its reason, when its name is not one of the package's, its name is in the file twice, its text is empty, its text breaks the contract (D11), the compiler does not accept it or does not give it back as written (D4), or it would change the text of an override that has several texts or a condition, which one entry cannot hold. A file that cannot be read as either format, or that has no `name`, `original` or `text`, is refused whole.
- **The author sees it first.** Chord Ava works out the changed files and has the compiler check them, without changing the editor's text. An entry the check reports is skipped like the others. Then, before anything changes, a summary says how many overrides will be written, changed and undone, and lists the skipped entries and any warnings (D11). The author then imports or cancels.
- **It is one transaction** (ADR-416): unsaved text, in every file it touches or in none, and one undo takes the whole import back. An import that changes nothing makes no transaction.
- An export reads the story as Chord Ava holds it, unsaved text included. It writes one file where the author says, and changes nothing in the story. Both need a clean check, because the overrides are read from one, or a check whose only errors are overrides that break the contract (D4).

**D10. The shapes.** (Claude's drafting; the contract's own shape is in D11.) The list, in `packages/ide-protocol/src/messages.ts`, at schema version 2:

```ts
export interface MessageCatalogEntry {
  id: string;        // if.action.taking.taken
  alias: string;     // taking-taken
  group: string;     // Actions
  section: string;   // Taking
  template: string;  // the package's text, as registered
  variables: MessageVariable[];  // the message's contract (D11)
}
export interface PreviewVoice { id: string; label: string }
export interface MessageCatalog {
  schemaVersion: 2;
  locale: string;          // en-US
  languageName: string;    // English
  voices: PreviewVoice[];  // the first is the one shown to begin with
  messages: MessageCatalogEntry[];  // in the order the tab shows them
}
```

`LanguageProvider` gains five optional members, which the English package has and a package needs before the tab can show it. The sample values stay inside the package:

```ts
readonly languageName?: string;
describeMessage?(id: string): { group: string; section: string };
getPreviewVoices?(): PreviewVoice[];
getMessageVariables?(id: string): readonly MessageVariable[];
previewTemplate?(id: string, template: string, voiceId: string): { text: string } | { problem: string };
```

`PreviewVoice` and `MessageVariable` are declared in `packages/if-domain`, and `packages/ide-protocol` imports them. `sharpee preview` reads and writes one JSON object per line, as Chord Ava's completion service does. Its lines are declared in `packages/ide-protocol` beside the list. It answers a text that breaks the contract or cannot be rendered with `problem`, gives D11's warnings beside a text that can, and a line it cannot read with `error`:

```ts
type PreviewRequest  = { id: number; op: 'preview'; messageId: string; template: string; voice: string };
type PreviewResponse = { id: number; op: 'preview'; text: string; warnings: string[] }
                     | { id: number; op: 'preview'; problem: string }
                     | { id: number; error: string };
```

The exported file, as JSON:

```json
{
  "format": "sharpee-phrases",
  "version": 1,
  "language": "en-US",
  "phrases": [
    { "name": "taking-taken", "group": "Actions", "section": "Taking", "original": "Taken.", "text": "Got it." }
  ]
}
```

As CSV, it has a header row and the same five columns:

```csv
name,group,section,original,text
taking-taken,Actions,Taking,Taken.,Got it.
```

The CSV is UTF-8 with a byte order mark, so that Excel reads the accents and quotation marks. A field that holds a comma, a quotation mark or a line break is quoted, and a quotation mark inside it is doubled (RFC 4180). An import reads it with or without the mark, with either line ending, with its columns in any order, and with extra columns ignored. A JSON file for another language is refused; a CSV has no language, so its names decide.

**D11. A language package is a contract, and every override is tested against it.** (David, 2026-12-26: "the language package is a contract. the author can alter the content, but not the contract. we need an ability to test the contract for any saved language overrides"; and "the contract has to mark variables as required or not required".) The rest is Claude's drafting.

- **What the contract is.** For each message: its name, and the variables the platform gives it. Each variable has a name, a kind, and a mark that says whether a text must use it.

```ts
export interface MessageVariable {
  name: string;       // item
  kind: 'noun' | 'text' | 'number' | 'direction' | 'slot';
  required: boolean;  // true: every text of the message must use it
}
```

- **It is what the platform gives, and not only what the package's text uses.** The package's text for `taking-taken` is "Taken.", with no variable in it, and the engine still gives that message `item`: `{You} {take} {the item}.` prints "You take the lamp." (tried 2026-12-26). So `item` is in its contract, not required. A contract copied from the package's texts would refuse an override that works today.
- **The package states it.** Nothing does today: a variable is known by its use in the package's text, or by reading the action's code. The English package gets a table of its messages' variables, and a test fails when a message has no entry, when a text of the package's own breaks its entry, or when a variable has no mark. There is no default for the mark.
- **How each kind may be written.** This is the renderer's grammar (`packages/lang-en-us/src/parser/parse-phrase-template.ts`), and any of a variable's forms counts as using it:

| Kind | Forms |
|---|---|
| `noun` | `{item}`, `{the item}` and the other articles, with or without `capitalize`; `{verb:is item}`; `{verbatim:item}`; `{contents:item}` for a container |
| `text` | `{reason}`, `{verbatim:reason}` |
| `number` | `{count}`, `{number:count}` |
| `direction` | `{direction:way}` |
| `slot` | `{slot:detail}` |

- **What needs no variable.** `{You}` and its kin, verbs, `{pronoun:…}`, `{br}` and brackets are free for any text to use.
- **How much there is to mark.** About 877 variables in 695 messages, counted 2026-12-26 from the package's texts; the other 400 messages use none. The variables no text uses, such as `item` in `taking-taken`, come on top.
- **What each mark means.** Required is for a variable the player cannot do without: `{options}` in "Which do you mean: {options}?", or the description in a room's text. Not required is for one a text may leave out: `Got it.` is a good override of `taking-taken` though it does not use `{the item}`. The marks for the whole package are shown to David before they are built.
- **What breaks it.** The compiler reports each of these as an error, on the override's own text, with the message's variables in the error:
  - a variable the message does not have, in any form that can only be a variable: `{the itme}`, `{verb:take itme}`, `{verbatim:itme}`, `{slot:detial}`;
  - one of the 23 words the package never reads as a verb, such as `{door}`, `{key}` or `{reason}`, when the message has no variable of that name;
  - a variable in the wrong case. `{Item}` is not `{item}`, and the error offers `{capitalize the item}`;
  - a variable used as a kind it is not, such as `{number:item}`;
  - a required variable left out. In an override with several texts, each text must use it. A `verbatim` override prints its braces as typed, so it uses no variable, and a message with a required variable cannot have one;
  - a form the renderer does not have, such as `{zork:item}`, or a name the package has no message for, which is refused already (`analysis.unknown-message-alias`).
- **What gets a warning.** A single word in braces that is not a variable is read as a verb, as `{take}` is, so `{itme}` prints "itme". The compiler cannot be sure that is a mistake. It warns when the word is not one of the verbs the package's own texts use, and offers the variable nearest to it in spelling. An unclosed `{` gets a warning as well, and so do braces in a `verbatim` override, and an `override messages` block whose locale is not the story's language: `fr-FR`, and `en-us` written for `en-US`, compile today and are never used (tried 2026-12-26).
- **Why the compiler.** Every override goes through it: one made in the tab, one imported, and one typed by hand. A story that breaks the contract does not build. Today each break compiles: with `{You} {take} {the itme}.` or `{number:item}` as the override of `taking-taken`, TAKE LAMP prints an empty turn (tried 2026-12-26 on the real engine). `The {door}.` and `{Item}` do the same. In a `cycling` override with one good text and one broken one, the good text is lost as well: every turn is empty.
- **One test, used three times.** `packages/chord` exports the test as a function of an alias and a text. The compiler calls it for each override, `sharpee preview` calls it before it renders, so the tab shows the same reason while the author types, and `sharpee overrides` reports what the compiler found. Nothing else decides whether a text keeps the contract.
- **How the compiler knows it.** `packages/chord` must not depend on a platform package, so it holds a table made from the package's, as it holds the alias names now: each alias with its variables, the verbs the package's texts use, and the 23 words. `repokit aliases` makes it and `repokit verify` fails when it is behind (ADR-335 D4). An `override messages <locale>` block for another language is held to the same contract. The English package's contract is the only one there is; how a second language's package is held to it is for the record in issue 1044.
- **Testing what is saved.** The author can run the test by itself, over the overrides as they are on disk: `sharpee overrides` lists every override with its file and line and says whether it keeps the contract, exits with 1 if any does not, and prints JSON with `--json`. The Language tab has a **Check Overrides** button that runs it and lists the breaks, each opening its override. When a file with overrides has unsaved changes, the tab says that they were not tested. It lists them on a story that has other errors too. Its main use is after an update of Sharpee, when a contract may have changed under overrides that kept the old one.
- **The contract is held to the platform too.** A package can promise a variable that no action gives. A test records the variables the engine is given for each message while the test stories and Dungeo's chain play, and fails when a message is printed without a variable its contract states. It also lists each value a message was given that its contract does not state, which is how the ones no package text uses are found. The engine gives internal values too: `taking-taken` was given `item`, `itemId`, `actor`, `actorId`, `previousLocation`, `container` and the engine's own actor key (recorded 2026-12-26). David sees the list with the marks, and says which join the contract. A message those runs never print is listed and not passed over in silence.

**Corrections, 2026-12-26** (David, session e29bed: "all as proposed, plus the engine English", to the page `docs/work/archive/language-tab/review/gate-a.html`; the rulings are in `docs/work/archive/language-tab/rulings.md`). They change the text above as follows.

- **D11, kinds.** There is a sixth kind, `list`, for a variable such as `{items}` or `{options}`. Its forms are `{items}`, `{bare items}`, `{verbatim:items}` and `{verb:is items}`; it takes no article.
- **D11, forms of a `text`.** They are `{verbatim:reason}`, `{bare reason}` and `{quote:reason}`. A bare `{reason}` is an error that offers them, because the renderer puts an article before it ("Because an it is stuck."). The package's own texts are rewritten to match.
- **D11, a capital letter.** For a `text`, the error offers `{capitalize bare verb}`. `{capitalize verb}` prints "A put it where?".
- **D11, the engine's values.** One joins the contract only when the code that gives it has been read and gives it on every path. A recording is not enough.
- **D11, marks.** A message that never prints has no required variable.
- **D7.** Of the 210 messages, 176 get a name. No code was found that prints the other 34, so they get none. The tab says so at each message that never prints, and lists the phrases that print and have the same words.
- **D7, printing.** An override that cannot be printed gives way to the package's own text, with a warning in the log. The engine's own English sentences are removed.

**Note on D7, 2026-12-28** (David, session ea0a61: "yes", to the rulings in `docs/work/archive/never-printed-messages/plan.md`; built in sessions ea0a61, b6721f and f2fa54, issue 1049). Every message the English package registers is printed by platform code. A message that no code prints is deleted, not listed. A closer search found 317 messages that nothing was known to print: 308 were deleted, eight now print, and one printed already. So every message has a name, and the package no longer says that a message never prints. The tab's note about such messages is gone, and so are the filter's two choices, "Phrases that print" and "Phrases that never print". This replaces the second D7 correction above, about the 34 messages with no name.

## Alternatives not taken

- **Require every variable the package's text uses, or require none.** David: the contract marks each one (D11).
- **Test the contract only in the tab, or when the story is played.** An override typed by hand or changed in another editor would not be tested, or the player would be the one to find it (D11).
- **Ship the review page inside Chord Ava as a web page.** It works today, but its changes come out as a file someone has to apply. In the app they can be source edits with an undo.
- **Have Chord Ava read the package's files.** It would need to know how each package is written, and an installed package holds only built code.
- **Write a renderer in C#.** It would be a second set of English rules, and one more for each language.
- **Make the Phrases tab hold both, in one of three layouts.** Claude recommended one tab with groups down the side. David chose a second tab (D1).
- **Write the overrides into the story file itself.** The mocks showed this. David chose an imported file (D4).
- **Show the actions' help texts, to read only or to edit.** David chose to leave them out (D1). Nothing but tests and the package itself calls `getActionHelp`, which returns them (searched under `packages`, `tools` and `stories`, 2026-12-25).
- **Have an edit change the language package.** David chose the story's override (D4). Chord Ava opens stories and not packages, and an installed package is not the author's to edit.
- **Show the 210 other messages as text that cannot be changed, or open only some groups of them.** David chose all of them (D7).
- **Build the story's language line here, in whole or in part.** Claude recommended accepting `language: en-US` alone. David moved all of it to a later record (D8).
- **Import a file straight away, with no summary first.** One wrong file could change a thousand phrases, and the author would learn of it afterwards (D9).

## Consequences

- An author can read everything the platform says, find a line by its words, and see how it reads, without knowing its id.
- The right column has eight tabs, and the story's own phrases can be edited in two of them.
- A story's changes to the platform's wording are together in one file, apart from the story. Overrides typed by hand elsewhere stay where they are.
- A second language package has to supply its name, groups, sample values and voices as well as its messages.
- `sharpee messages` changes shape. The only program that read it was the retired Swift app; the book shows its output in chapter 22, which changes with it.
- ADR-333 D4a's editing of a platform line in Play is not in Chord Ava today. If it is built, its overrides are written by D4's rules, so they go in the same file.
- An override is written with an alias, so renaming a message id in a package can break a story, as it can now (ADR-255 D5's test guards the English package).
- An export is a copy. Overrides changed in Chord Ava after it was made go back to the file's text when the file is imported, and the summary counts them.
- A story with an override that breaks the contract stops compiling, where today it compiles and prints a blank or a wrong line. A trial of the rule for unknown variables on the 78 `override message` blocks in the test stories, the current book and the docs found none that breaks it (2026-12-26; the same trial reports `{the itme}`). Required variables could not be tried, because none is marked yet. The book already tells authors the rule: "Your override may use the markers its template uses" (chapter 22).
- The guide's page on overrides, chapter 22 of the book and its appendix of messages describe the contract when this ships.
- Taking a variable out of a message, or marking one required, can stop a story compiling, so it is a change to the package's contract and is told in the release note.
- The faults the preview shows are the package's. This record does not fix them.
- The maker of a language package cannot correct or translate it in this tab. Until something else is built, the review page in `docs/work/lang-en-us-review/` is still the way to check the English package as a whole.

## Acceptance

1. `sharpee messages` lists every message the English package registers, compared with the package itself and not with a fixed count, and each entry has its group and its contract (devkit).
2. The code that builds the list, given a small test language package, lists that package's messages and nothing in English (devkit). The test package is a fixture with a few messages and D10's members, and no parser.
3. The tab's package phrases are exactly those the command printed, and its story phrases are exactly those the story defines (PaneHost, against the real command and a real check).
4. The preview of a phrase equals what the engine prints for that phrase with the same values (devkit, against the real package).
5. A text that breaks the contract (`{the itme}`), one the compiler refuses for another reason (`[zork:Taken.]`), and one it empties (`or`) each show the reason, and nothing is left written in any of the three. `{itme}` and an unclosed `{` each show a warning and are written (PaneHost).
6. Given the list and the preview of the test language package, the tab shows that package's language name, voices and sample values (PaneHost).
7. Searching for words that appear only in a preview finds the phrase (PaneHost).
8. In a story with no `en-us-lang.chord`, editing an action's phrase creates that file with an `override message` holding the new text, and adds `import "en-us-lang"` to the story file, both unsaved. The story compiles, and playing it prints the new text. The phrase is marked "overridden". One undo takes out the file, the import line and the mark (PaneHost, with a real check and a real play).
9. Editing a phrase the story already overrides changes that override in the file it is in, and adds no second one. This is shown once for an override in `en-us-lang.chord` and once for one typed in the story file (PaneHost).
10. Editing one of the story's own phrases changes its text where it is defined, and writes no override (PaneHost).
11. An override typed by hand in the source is marked "overridden" after the next clean check (PaneHost).
12. Every message the English package registers has exactly one alias, and every alias names a registered message (story-loader, against the real package).
13. For every place in `packages/engine` and `packages/devkit` that prints a package message, a story's override of a message printed there is what the player reads: an unknown verb, a missing noun, an unknown noun, a choice between two things, a failed story rule, both prompts, a sound, a character's line, the same line heard from another room, an undo and a save (story-loader, on the real engine). A test lists the files that may call `getMessage` or `renderMessage` for a player's text, and fails when another one starts to.
14. Exporting as JSON and as CSV gives one entry for every message in the command's list that has a name, with the story's text for an overridden phrase and the package's for the rest, and changes no source file (PaneHost, against the real command).
15. Importing an unedited export, in each format, changes nothing and makes no transaction. The story used has one override with a comma, a quotation mark and an accent in it, and one with several texts (PaneHost).
16. Importing a file in which one phrase was changed, one override was changed, and one override's text was put back to its `original` writes the first, changes the second and undoes the third. The summary shown first says so. The story compiles, and playing it prints all three texts. One undo restores every file (PaneHost, with a real check and a real play).
17. A second edited phrase is added to the same file, and the story file still has one import line. With the file present, holding an override and not imported, the tab offers the import line and no phrase of the package can be edited; once the line is added, the override in the file shows as overridden (PaneHost).
18. "Undo Override" on an overridden phrase removes its override from the file it is in, the package's text and preview come back, and the mark and the button go. The story compiles, also when that was the file's last override, and playing it prints the package's text. One undo restores the override (PaneHost, with a real check and a real play).
19. The Phrases tab and its modal list the story's own phrases and none of the package's (PaneHost).
20. Importing a file with an unknown name, a name twice, an empty text, a text that breaks the contract, a text the compiler refuses for another reason, and a changed text for an override with several texts lists all six with their reasons, changes none of them, and imports the good entry beside them (PaneHost).
21. A file that is neither format, or has no `text` column, is refused with the reason, and cancelling at the summary changes nothing (PaneHost).
22. A phrase left out of the file keeps its override. An entry whose `text` equals its `original` writes no override when the package's text has changed since the export (PaneHost).
23. An edited package text with a line break in it is written with `{br}`, and plays with the break where the author put it. The same text goes through an export and an import unchanged (PaneHost, with a real play).
24. Each break in D11 is an error on the override's text that names the message's variables: an unknown variable in each form, a word that is never a verb, a wrong case, a wrong kind, a `verbatim` override of a message with a required variable, a required variable left out of the only text, and one left out of the second of two texts. Leaving out a variable marked not required is no error. The same breaks in an `override messages` block are errors. Each warning in D11 is a warning, and the story still compiles (chord).
25. Every message of the English package has a contract entry, every variable in it is marked, and every text of the package keeps its own contract. A message added without an entry fails the test, shown with a fixture (lang-en-us).
26. The compiler's table equals the package's; a change to one alone fails `repokit verify` (repokit).
27. `sharpee overrides` on a saved story with one good and one broken override lists both with file and line and exits with 1. With the broken one mended it exits with 0. An override that kept an older contract is reported after a variable is taken out of the package's, shown by checking the same story against a table with the variable taken out (devkit and chord).
28. **Check Overrides** lists the same breaks as the command, opens the override that is chosen, and says so when a file with overrides is unsaved (PaneHost).
29. A message printed without a variable its contract states fails the recording test, shown with a fixture, and the test lists the messages no run printed (story-loader).
30. In a story whose only errors are two overrides that break the contract, the tab lists both, **Undo Override** mends one and an edit mends the other, and the story then checks clean. With another error in the story, the same edits are refused (PaneHost).
31. With an older `sharpee` first on the PATH, the tab names its version, asks for a newer one and shows no package phrases (PaneHost).
32. For each break and each warning in D11, `sharpee preview` gives the reason the compiler gives for the same text (devkit).

## Session

Session 85bd59, 2026-12-25, branch `main`. Interview: session 71e15d, 2026-12-25, and session a6e6a0, 2026-12-26, branch `main`.
