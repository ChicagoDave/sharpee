# ADR-422: Chord Ava shows a language package's phrases in a tab

**Planning**: OPEN

**Summary**: Chord Ava gets a standard work tab that lists every phrase of the language package the open story plays in, together with the story's own phrases, each with an editable text; an edit to a package phrase is written into the story as an override and the phrase is marked "overridden", and the package is never changed; package phrases have a preview made by the package's own renderer, and their list comes from `sharpee messages`, which grows to cover every message and any language package.

**Status**: **DRAFT** (2026-12-25, session 85bd59; interview under way in session 71e15d). Q-1 to Q-4 are answered. Two questions are open; Q-6 was added during the interview. David gave the need and the answers, recorded below. Everything else is Claude's drafting.

**Date**: 2026-12-25

**Kind**: technical

**Scope**: packages/if-domain, packages/lang-en-us, packages/ide-protocol, packages/devkit, packages/story-loader, packages/chord, packages/bootstrap, tools/ide/PaneHost, tools/ide/PaneHost.Tests, tools/ide/editor-bridge, tools/repokit/src/commands

## Parent

- **ADR-255** (a story overrides a standard action's message with `override message <alias>`). An edit to a package phrase is written that way (D4).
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

**D1. A work tab lists every phrase of the story's language package, and the story's own phrases.** (David: "a standard tab for any language package"; and, answering Q-1 on 2026-12-25: "the tab should show the story's language file and the story's defined phrases and the author can modify either where the language overrides would be in the story as overrides and the tab would show "overridden"".) It is always there, in the right column, so the source stays in view. It shows the package the open story plays in. Nothing in the tab names English: the language's name, the package's groups and the package's phrases all come from the package.

Each package phrase shows its id, its text in an editable box, and a preview. The author can search by words or by id, filter, and jump to a group. The package's groups are those of the review page: one for each action, then characters, sounds, the parser and the system. Each action's help text is a group of its own. The story's own phrases are listed apart from the package's, each with its name and its text in an editable box.

**D2. The list of the package's phrases comes from `sharpee messages`, and from nowhere else.** The story's own phrases come from the compiler's check, as they do in the Phrases tab today (ADR-415). The command grows in three ways, and its schema version moves:

- It lists every message the package registers, each with its alias (D7).
- Each entry names its group, and help texts are included.
- It reads the language package it is given, and not one it names itself. Chord Ava gives it the open story's language (D8).

`LanguageProvider` gains a method that lists its message ids, so that a tool does not reach into a private field. Chord Ava keeps no list of its own. This is a change under `packages/` and is discussed with David before it is built.

**D3. The preview is the package's own.** A phrase is rendered by the language package, with sample values, and Chord Ava has no renderer. The sample values belong to the package, because a noun in another language has a gender, a case or a plural that English does not have. The package also names the voices a preview can be shown in. For English these are "you", "I" and another character.

The preview runs in a Node service in `tools/ide/editor-bridge`, beside the lexer and completion services, so it answers as the author types.

**D4. An edit changes the open story, and never the package.** (David, 2026-12-25, quoted in D1.)

- An edit to a package phrase is written into the story's source as an `override message` (ADR-255). If the story already overrides that phrase, the edit changes the override.
- An edit to one of the story's own phrases changes its text where the story defines it, by the same rules as the Phrases tab (ADR-415 D6).
- Every edit is a transaction (ADR-416): it leaves unsaved text, and it can be undone.
- The tab warns before a package phrase breaks. It says when a placeholder has been added or lost, and shows the renderer's own reason when a text cannot be rendered. A text that cannot be rendered is not written anywhere.

**D5. A package phrase the story overrides is marked "overridden".** (David, 2026-12-25, quoted in D1.) It shows the story's text, with the package's text beside it. The mark is read from the story's source, so an override typed by hand is marked too. The tab has no other mark: the review page's "Right as it is" checkbox and its notes are left out, and no file is kept for them (David, 2026-12-25: "a", to "No").

**D6. Shortcut keys are not decided here.** They belong to the accessibility record (issue 897).

**D7. A story can override every message the package registers.** (David, 2026-12-25: "a", to "Yes, all of them".) ADR-255 D3 gave an alias to every standard action's message and to no other. The other 210, which are sounds, character lines, parser and scope replies, save, restore and undo, prompts, the banner and the room description, each get one too, and `override message <alias>` works for them as it does for the rest.

- ADR-255's names follow `<action>-<message-key>`, which does not fit a message with no action. The rule for the new names, and the list made from it, are shown to David before they are built, because each name becomes part of Chord.
- ADR-255 D5's test, that every message has exactly one alias and every alias a message, widens from the actions' messages to all of them.
- This changes `packages/chord` and `packages/story-loader`, and is discussed with David before it is built.

**D8. A story plays in English unless it has a language line.** (David, 2026-12-25: "the story would by default be en-us or have a language line in the story for a different language".) The line is a field of the story's header whose value is a locale, as in `define phrases <locale>` (David, 2026-12-25: "a", to "Yes, `language: fr-FR`"; a plain word such as `french` was not chosen):

```story
story
  title: Le Phare
  authors:
    Test Story
  id: le-phare
  story-version: 0.0.1
  language: fr-FR
```

With no `language:` line the story is `en-US`. The rest of this decision is Claude's drafting.

- The line decides everything that depends on the language: the language package, the parser, which package's phrases the tab lists, and the locale that `define phrase` and `override message` write to. A story with no line behaves exactly as it does today.
- A story that names a language with no package is refused by the compiler, on that line. Until a second package exists, that is every language but English.
- Today the language is fixed in two places: `DEFAULT_LOCALE` in `packages/chord/src/analyzer.ts`, and `packages/bootstrap/src/index.ts`, which creates the English package and the English parser. Both read the story's language instead.
- This adds to Chord's grammar. David approved the form above (ADR-210). The changes under `packages/` are discussed with David before they are built.

## Open Questions

### Q-5: Is this the Phrases tab grown, or a second tab, and what is it called?
- **Why it matters**: There is already a tab called Phrases, which lists and edits the story's own phrases (ADR-415 D5). This tab now lists them too (D1), so a second tab would show the same phrases twice, and the right column would have eight tabs. Claude recommends one tab: the Phrases tab gains the package's phrases and keeps its name. The Phrases grid also opens as a modal, so one tab has to say whether the modal shows the package's phrases as well.
- **Blocks**: D1's label and the explainer text, and whether ADR-415 D5 gets a dated line.

### Q-6: Does the tab show the actions' help texts?
- **Why it matters**: D1 and D2 include them because the review page does. They are not registered messages, so D7 gives them no alias and a story could not change them. Nothing but tests and the package itself calls `getActionHelp`, which returns them (searched under `packages`, `tools` and `stories`, 2026-12-25), so a player does not appear to see them. Claude recommends leaving them out.
- **Blocks**: one group in D1, and one point in D2.

## Alternatives not taken

- **Ship the review page inside Chord Ava as a web page.** It works today, but its changes come out as a file someone has to apply. In the app they can be source edits with an undo.
- **Have Chord Ava read the package's files.** It would need to know how each package is written, and an installed package holds only built code.
- **Write a renderer in C#.** It would be a second set of English rules, and one more for each language.
- **Have an edit change the language package.** David chose the story's override (D4). Chord Ava opens stories and not packages, and an installed package is not the author's to edit.
- **Show the 210 other messages as text that cannot be changed, or open only some groups of them.** David chose all of them (D7).
- **Keep the story's language in a project setting, or leave it to a later record.** David chose a line in the story (D8).

## Consequences

- An author can read everything the platform says, find a line by its words, and see how it reads, without knowing its id.
- A second language package has to supply its sample values and voices as well as its messages.
- `sharpee messages` changes shape. Its only reader was the retired Swift app.
- An override is written with an alias, so renaming a message id in a package can break a story, as it can now (ADR-255 D5's test guards the English package).
- The faults the preview shows are the package's. This record does not fix them.
- The maker of a language package cannot correct or translate it in this tab. Until something else is built, the review page in `docs/work/lang-en-us-review/` is still the way to check the English package as a whole.

## Acceptance

1. `sharpee messages` lists every message the English package registers, compared with the package itself and not with a fixed count, and each entry names its group (devkit).
2. The same command, given a small test language package, lists that package's messages and nothing in English (devkit).
3. The tab's package phrases are exactly those the command printed, and its story phrases are exactly those the story defines (PaneHost, against the real command and a real check).
4. The preview of a phrase equals what the engine prints for that phrase with the same values (editor-bridge, against the real package).
5. A phrase with a placeholder that is not closed shows the reason, and nothing is written (PaneHost).
6. With the test language package, the tab shows that package's language name, voices and sample values (PaneHost).
7. Searching for words that appear only in a preview finds the phrase (PaneHost).
8. Editing an action's phrase puts an `override message` with the new text in the story's source, the story compiles, and playing it prints the new text. The phrase is marked "overridden". Undo takes the override out and the mark with it (PaneHost, with a real check and a real play).
9. Editing a phrase the story already overrides changes that override and adds no second one (PaneHost).
10. Editing one of the story's own phrases changes its text where it is defined, and writes no override (PaneHost).
11. An override typed by hand in the source is marked "overridden" after the next clean check (PaneHost).
12. Every message the English package registers has exactly one alias, and every alias names a registered message (story-loader, against the real package).
13. A story that overrides a parser reply, a sound line, a character line and a save message prints its own text for each when played (story-loader, on the real engine).
14. A story with no language line compiles to the same IR and plays the same as before (chord, and Dungeo's chain).
15. A story whose language line names a language with no package is refused, with the error on that line (chord).
16. A story whose language line names the test language package plays with that package's text, and the tab lists that package's phrases (bootstrap and PaneHost).

## Session

Session 85bd59, 2026-12-25, branch `main`. Interview: session 71e15d, 2026-12-25, branch `main`.
