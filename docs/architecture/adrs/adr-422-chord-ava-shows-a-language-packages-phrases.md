# ADR-422: Chord Ava shows a language package's phrases in a tab

**Planning**: OPEN

**Summary**: Chord Ava gets a standard work tab that lists every phrase of the language package the open story plays in, each with an editable text and a preview made by that package's own renderer; the list comes from `sharpee messages`, which grows to cover every message and any language package, and what an edit changes is an open question.

**Status**: **DRAFT** (2026-12-25, session 85bd59). Five questions are open. On hold: David, 2026-12-25, "422 can hold for now"; the interview has not started. David gave the need, quoted below. Everything else is Claude's drafting.

**Date**: 2026-12-25

**Kind**: technical

**Scope**: packages/if-domain, packages/lang-en-us, packages/ide-protocol, packages/devkit, packages/story-loader, packages/chord, tools/ide/PaneHost, tools/ide/PaneHost.Tests, tools/ide/editor-bridge, tools/repokit/src/commands

## Parent

- **ADR-255** (a story overrides a standard action's message with `override message <alias>`). An edit in this tab may be written that way (Q-1).
- **ADR-333 D4a** (`sharpee messages`, the list of overridable messages, made for a click in Play). This record is that list's second reader, and widens it.
- **ADR-411** (the right column, and D1: no surface opens in the editor's place) and **ADR-415 D5** (Phrases is a work tab, for the story's own phrases).
- **ADR-416** (everything Chord Ava changes in the source is a transaction).

## Context

**The need.** On 2026-12-25 David asked for "all the en-us-lang phrases in an html doc I can change to validate". Claude built a page that lists every phrase of `packages/lang-en-us` with an editable box and a preview (`docs/work/lang-en-us-review/`). David's answer: "we should add this to the IDE as a standard tab for any language package".

**What the code has**, read on 2026-12-25 at `e026353aa`:

- `packages/lang-en-us` registers 1,095 messages. 885 belong to standard actions. The other 210 are sounds (140), characters and NPCs (34), the parser and scope (25), and the rest: save, restore and undo, prompts, the banner and the room description. They were counted by loading the package's source.
- `sharpee messages` prints, as JSON, each overridable message with its id, its ADR-255 alias and the package's template (`packages/devkit/src/commands/messages.ts`). It lists only messages that have an alias. ADR-255 D3 gives one to every standard action's message and to no other, so the 210 are not in it, and a Chord story cannot override them.
- Nothing in `tools/ide/PaneHost` reads that list. It was made for the Swift app, which is retired.
- The Phrases tab lists the phrases the story declares. Its heading says "These are your story's phrases." It does not list the package's.
- English is the only language package, and it is named directly where a language is chosen: `sharpee messages` requires `@sharpee/lang-en-us`, and `packages/bootstrap/src/index.ts` imports its `LanguageProvider`. A Chord story has no line that says which language it plays in. `define phrases <locale>` and `override messages <locale>` name a locale for the story's own text.
- The `LanguageProvider` interface (`packages/if-domain/src/language-provider.ts`) has no way to list a package's messages. The review page reads a private field.

**What the review page showed.** A preview made by the package's own renderer finds faults that the template hides. With another character acting, seven phrases print "The thief aren'ts holding…" and four print "can sees" or "can hears". The templates look right.

## Decision

**D1. A work tab lists every phrase of the story's language package.** (David: "a standard tab for any language package".) It is always there, in the right column, so the source stays in view. It shows the package the open story plays in. Nothing in the tab names English: the language's name, the groups and the phrases all come from the package.

Each phrase shows its id, its text in an editable box, and a preview. The author can search by words or by id, filter, and jump to a group. Groups are those of the review page: one for each action, then characters, sounds, the parser and the system. Each action's help text is a group of its own.

**D2. The list comes from `sharpee messages`, and from nowhere else.** The command grows in three ways, and its schema version moves:

- It lists every message the package registers. A message a story cannot override has no alias, and says so.
- Each entry names its group, and help texts are included.
- It reads the language package it is given, and not one it names itself.

`LanguageProvider` gains a method that lists its message ids, so that a tool does not reach into a private field. Chord Ava keeps no list of its own. This is a change under `packages/` and is discussed with David before it is built.

**D3. The preview is the package's own.** A phrase is rendered by the language package, with sample values, and Chord Ava has no renderer. The sample values belong to the package, because a noun in another language has a gender, a case or a plural that English does not have. The package also names the voices a preview can be shown in. For English these are "you", "I" and another character.

The preview runs in a Node service in `tools/ide/editor-bridge`, beside the lexer and completion services, so it answers as the author types.

**D4. The tab warns before a phrase breaks.** It says when a placeholder has been added or lost, and shows the renderer's own reason when a text cannot be rendered. A text that cannot be rendered is not written anywhere.

**D5. The story's own phrases stay in the Phrases tab.** The two tabs do not list each other's phrases. A phrase the story overrides is marked here, and shows the story's text with the package's text beside it.

**D6. Shortcut keys are not decided here.** They belong to the accessibility record (issue 897).

## Open Questions

### Q-1: What does an edit in this tab change?
- **Why it matters**: An author and the maker of a language package want different things. An author wants this story to read differently. That is an `override message` in the story's source, and it already exists. The maker wants to correct or translate the package itself, for every story. Chord Ava opens stories today, not packages, and an installed package is not the author's to edit. Claude recommends the story's override first, with editing a package as a later step that opens a package as its own kind of project.
- **Blocks**: D4's writing, D5, the plan's size, and the acceptance criteria for an edit.

### Q-2: Can a story override the 210 phrases that are not an action's?
- **Why it matters**: If not, the tab shows about a fifth of the phrases as text that cannot be changed: every parser reply, sound, character line and save message. If so, ADR-255 D3 widens to all of them, and each gets an alias. Claude recommends giving them aliases.
- **Blocks**: the change to `packages/chord` and `packages/story-loader`, and what the box does for those phrases.

### Q-3: How does a story say which language it plays in?
- **Why it matters**: "Any language package" needs an answer, and today it is always English. It could be a line in the story's header, or a setting of the project. Claude recommends building the tab so that nothing in it is English, and leaving the story's line to its own record when a second package exists.
- **Blocks**: D2's third point, and whether this record changes Chord's grammar.

### Q-4: Does the tab keep "Right as it is" marks and notes?
- **Why it matters**: The review page has both. They help someone checking a whole package, and mean little to an author changing five lines. If kept, they need a file: beside the story, as `<story>.world-ignore.json` is, or with the package. Claude recommends leaving them out until Chord Ava can open a package.
- **Blocks**: one filter, and one more file format.

### Q-5: What is the tab called?
- **Why it matters**: There is already a tab called Phrases, and the right column would have eight tabs. "Language" is short, but could be read as Chord. "Standard phrases" says what they are. The two could also be one Phrases tab with a switch between the story's and the standard ones, which would change D1 and D5. Claude recommends "Standard phrases" as its own tab, since David asked for a tab.
- **Blocks**: D1's label and the explainer text.

## Alternatives not taken

- **Ship the review page inside Chord Ava as a web page.** It works today, but its changes come out as a file someone has to apply. In the app they can be source edits with an undo.
- **Have Chord Ava read the package's files.** It would need to know how each package is written, and an installed package holds only built code.
- **Write a renderer in C#.** It would be a second set of English rules, and one more for each language.

## Consequences

- An author can read everything the platform says, find a line by its words, and see how it reads, without knowing its id.
- A second language package has to supply its sample values and voices as well as its messages.
- `sharpee messages` changes shape. Its only reader was the retired Swift app.
- An override is written with an alias, so renaming a message id in a package can break a story, as it can now (ADR-255 D5's test guards the English package).
- The faults the preview shows are the package's. This record does not fix them.
- When Chord Ava has the tab, `docs/work/lang-en-us-review/` has no further use.

## Acceptance

Criteria for what an edit writes wait on Q-1 and Q-2.

1. `sharpee messages` lists every message the English package registers, compared with the package itself and not with a fixed count, and each entry names its group (devkit).
2. The same command, given a small test language package, lists that package's messages and nothing in English (devkit).
3. The tab lists what the command printed, and shows no phrase that it did not print (PaneHost, against the real command).
4. The preview of a phrase equals what the engine prints for that phrase with the same values (editor-bridge, against the real package).
5. A phrase with a placeholder that is not closed shows the reason, and nothing is written (PaneHost).
6. With the test language package, the tab shows that package's language name, voices and sample values (PaneHost).
7. Searching for words that appear only in a preview finds the phrase (PaneHost).

## Session

Session 85bd59, 2026-12-25, branch `main`.
