# lang-en-us — Claude Instructions

> Scoped to `packages/lang-en-us/`. See the root `CLAUDE.md` for project-wide policy.

## Language Layer Separation (lang side)

**All user-facing text lives here.** Code in engine/stdlib/world-model emits semantic events with message IDs; this package maps those IDs to actual English prose.

- lang-en-us provides text via message ID → string/function mapping.
- stdlib defines the message IDs in `*-messages.ts` files; never hardcodes English.
- Other language implementations follow the same pattern.

## Entity-Valued Template Parameters (ADR-158)

Pass `entityInfoFrom(entity)`, not `entity.name`. Bare strings strip the `nounType`/`properName`/`article` metadata the formatter chain (`{the:cap:item}`, `{a:item}`, `{some:item}`) needs to choose the correct article. Use the formatter chain at sentence-start positions in templates.

## Parser vs Language Layer

Patterns in `lang-en-us` action files are for **documentation/help**, not parsing. Grammar lives in `parser-en-us`. See `packages/parser-en-us/CLAUDE.md` for grammar conventions.

`data/verbs.ts` is different from the per-action `patterns` lists: it feeds the parser's **verb classification** — comma-chained command splitting ("take sword, drop sword") and word lookup for candidates/failures. It is NOT what makes grammar literals parse (verified 2026-07-20: `restart` parsed with no entry), but a grammar action missing here silently breaks chaining for its verbs. The `grammar-vocabulary-sync` test in parser-en-us enforces that every core-grammar action id has an entry. The parser registers these into its own `VocabularyRegistry`, one per parser instance (ADR-387 D4); there is no shared registry to clear.

## The One Word Table (ADR-387)

**`data/words.ts` is the one home of every English word the parser, the matcher and the validator read**: articles, determiners (each possessive with whose it is), pronouns, self words, all and except words, list separators, manner adverbs, name stopwords, the direction table (ids are world-model's `Direction` constants; words and abbreviations exactly as the standard grammar accepts them) and the number words. `EnglishLanguageProvider` is the only reader of the file; every other package asks the provider (`getDeterminers`, `getDirections`, `getListSeparators`, `getMannerAdverbs`, `getLanguageWords`, `parseCardinal`, …), and world-model receives its words (`selfWords`, `nameStopwords`) from the engine at install. `tests/one-home.test.ts` fails on a second declaration of any list anywhere under `packages/*/src`, and on any lang-en-us import in parser-en-us. To change a word, change it here and nowhere else.

**The rules that work out a singular or a plural for matching live there too** (`englishFormRules`, ADR-409 D2). The Chord compiler applies them once, when a story compiles, and refuses an ending they do not cover. They are not `pluralize` and `singularize`, which rendering and the lens use.

**The parser's seat questions, its reply to an unknown verb and its scope refusals are templates here too** (`language-provider.ts`, core messages): `parser.error.unknownVerb`, `missingObject` (+ `.noVerb`), `missingIndirect` (+ `.noVerb`), and the three `scopeViolation.*` ids. Any other parse failure has no message of its own: the parser gives its code, and the engine prints a `core.*` message. The parser hands the engine an id and its bindings (`verb`, `noun`, `slot`); `{capitalize bare verb}` gives a capitalised word. They all print through the phrase path, as an action's texts do. Every message needs a hand-written name in `packages/story-loader/src/message-alias-map.ts`, an action's or not. `tests/parser-error-templates.test.ts` pins the wording.

## Every Message Prints (ADR-422 D7)

**Every message this package registers is printed by platform code.** Add a message in the same change as the code that prints it. When the last code that prints a message goes, delete the message, with its contract line and its name. There is no list of messages that do not print.

## The Message Contract (ADR-422 D11)

**Every message has a line in `src/message-contract.ts`**: the variables the platform gives it, each marked `required` or `optional`. An author's override is tested against it when a story compiles, so a wrong line refuses a good override or passes one that prints a blank turn.

- A new message needs its line. `tests/message-contract.test.ts` fails without one, and when a text uses a variable its line does not mark.
- A variable the text does not use may be added only after reading the code that gives it: it must be given on every path.
- Plain words are written `{verbatim:reason}` or `{bare reason}`. A lone `{reason}` is read as a thing and prints with an article ("Because an it is stuck.").
- After a change to a text or a line, run `./repokit aliases`: the Chord compiler holds a copy, and `./repokit verify` fails when it is behind.
- Taking a variable out, or marking one required, can stop a story compiling. Say so in the release note.
