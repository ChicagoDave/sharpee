# 5.8.4 - characters perceive what happens, sound goes where the story says, and people can interrupt each other

**Status**: DRAFT, not published. It moves to `docs/releases/release-5.8.4.md` once 5.8.4 is on npm.
**Published**: (the date the publish lands)
**Chord language**: 4.5.0
**Traces to**: ADR-400 · ADR-401 · ADR-421 · ADR-422 · [#747](https://github.com/ChicagoDave/sharpee/issues/747) · [#1026](https://github.com/ChicagoDave/sharpee/issues/1026) · [#1028](https://github.com/ChicagoDave/sharpee/issues/1028) · [#1031](https://github.com/ChicagoDave/sharpee/issues/1031) · [#275](https://github.com/ChicagoDave/sharpee/issues/275) · [#1039](https://github.com/ChicagoDave/sharpee/issues/1039) · [#1046](https://github.com/ChicagoDave/sharpee/issues/1046)

## What shipped

Characters now perceive what happens around them by the same rules as the player, sound is heard
in another room only where the story says so, and one character can interrupt another. Chord moves
to 4.5.0 with new forms for all three. A story can also change every line the platform prints, and
Chord Ava has a tab for doing it.

Three things can change in a story you already have. A sound heard from another room now needs
`audible` on the way between. A row that could say either of two lines no longer compiles. **An
override that breaks its message's rules used to print a blank turn, and now stops the story
compiling.**

## Details

- **Sound carries where you say it does.** A sound leaves its room only by an exit marked
  `audible`, as in `west to the Cloister, audible`. A person with `acute-hearing` hears through
  every exit. Use `can hear` in a condition to check whether someone would hear a thing. (ADR-401)
- **Actions can be heard.** With `use action-sounds` in the header, the player hears what somebody
  does out of sight, such as something being picked up in the next room. It is off unless your
  story has that line. (ADR-401)
- **Characters react to each other.** A character notices what it can see or hear, whoever did it,
  so moods and threat can now change because of what another character did. A character reacts to
  the player on the same turn, and to another character on its next turn. (ADR-400)
- **The player reads only what they perceive.** What another character does where the player cannot
  see it is no longer printed. (ADR-400)
- **A bystander can learn from a line.** `after hearing <phrase-key>` reacts to a line said in a
  conversation with the player, and `make <character> know <topic>` gives a character knowledge
  during play. (ADR-400)
- **People can interrupt each other.** `interrupts <person>` in someone's block holds that
  person's line back, and the line is said on a later turn or when the player asks for it. `is
  interrupted` and `is asked` can be used in conditions. (ADR-421)
- **You decide who speaks first.** An `initiative` row and a `define conversation` can have a
  priority, `critical`, `high`, `medium` or `low`, as goals already could. A goal's `say` can hold
  a list of phrases, each with its own `when`. (ADR-421)
- **A goal's line is no longer lost.** A goal could move on although its line was never said. It
  now waits until the line is said. A goal's line whose phrase has variants prints correctly.
  (#1026, #1031)
- **`when the subject changes:` works when the player changes the subject.** Before, the row did
  not run then. (#275)
- **`deflect to` works in an `initiative` row and in a thread's beat.** It compiled there before,
  and the turn stopped with an error when the row ran. (#1039)
- **Three standard lines about characters are reworded**: someone who leaves something out,
  someone who cannot speak clearly, and one character influencing another.
- **Every message that prints has a name.** Until now only the standard actions' messages could be
  overridden. The parser's replies, sounds, lines about characters, save and undo, and the prompts
  now have names too, and `override message` works on them. (ADR-422)
- **An override is checked against its message's variables.** Each message has a list of the
  variables an override may use, and some are required. It is an error to use a variable the
  message does not have, to get its capital letters wrong, to write it in a form it does not take,
  or to leave out a required one. A word in braces that is read as an unfamiliar verb, an unclosed
  `{`, braces in a `verbatim` override, and an `override messages` block for a locale the story
  does not use each give a warning. (ADR-422)
- **`sharpee overrides`** lists every override in a story with its file and line, says whether it
  keeps to its message's variables, and exits with 1 when one does not. `--json` prints the list
  for a program.
- **`sharpee messages`** now lists every message the platform has, with its group, section and
  variables. The shape of its JSON changed: `schemaVersion` is 2.
- **`sharpee preview`** shows how a text would read as one of the platform's messages. It reads and
  writes one line of JSON at a time, and Chord Ava uses it.
- **Chord Ava 3.2.0 has a Language tab.** It lists every default phrase contained in the
  English-United States language package. It shows how each one reads, and writes a change into the
  story as an override. Every line a story can override can be exported to a CSV or JSON file,
  edited elsewhere and imported again. (ADR-422)
- **The compiled story format moved** to `story language 9`.

## Upgrading

- Build the story again with 5.8.4, because the compiled format moved.
- If a sound is meant to be heard from another room, add `, audible` to the exit between them.
  Without it the sound stays in its own room, and nothing warns you.
- A quiet sound is now quiet in its own room too: a whisper there is only a faint noise.
- If the compiler reports that two `phrase` lines of an `initiative` row or of a thread's
  `conclusion:` can both apply, change one `when` so that only one of them can. A check of 217
  stories found none.
- In a story with several characters, play the scenes where they are together. They can now react
  to each other, several can speak on one turn, and their lines can come in another order.
- A story that uses `one chance in` or phrases chosen at random can give different results from the
  same seed than it did before.
- Run `sharpee overrides` on your story after you update. If it lists a broken override, the
  message says what to write instead.
- A variable that holds words, and not a thing, is written `{verbatim:reason}` or `{bare reason}`.
  A plain `{reason}` used to print a stray "a" or "an" and is now an error.
- A program that reads `sharpee messages` needs to read schema version 2.
- From this release on, taking a variable out of a message, or marking one required, can stop a
  story compiling. If a later release does either, its release note will tell you.
