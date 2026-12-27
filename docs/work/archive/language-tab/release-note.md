# Release note for the Language tab and the message rules

For the release note of Sharpee 5.8.4, Chord 4.5.0 and the new Chord Ava, which publish together (issue 1043). It traces to ADR-422 and issue 1046.

## What shipped

A story can now change every line the platform prints, and Chord Ava has a tab for doing it. The compiler now checks which variables an override uses. **An override that breaks the rules used to print a blank turn, and now stops the story compiling.**

## Details

- **Every message that prints has a name.** Until now only the standard actions' messages could be overridden. The parser's replies, sounds, lines about characters, save and undo, and the prompts now have names too, and `override message` works on them.
- **An override is checked against its message's variables.** Each message has a list of the variables an override may use, and some are required. It is an error to use a variable the message does not have, to get its capital letters wrong, to write it in a form it does not take, or to leave out a required one. A word in braces that is read as an unfamiliar verb, an unclosed `{`, braces in a `verbatim` override, and an `override messages` block for a locale the story does not use each give a warning.
- **`sharpee overrides`** lists every override in a story with its file and line, says whether it keeps to its message's variables, and exits with 1 when one does not. `--json` prints the list for a program.
- **`sharpee messages`** now lists every message the platform has, with its group, section and variables. The shape of its JSON changed: `schemaVersion` is 2.
- **`sharpee preview`** shows how a text would read as one of the platform's messages. It reads and writes one line of JSON at a time, and Chord Ava uses it.
- **Chord Ava has a Language tab.** It lists everything Sharpee says to a player, shows how each line reads, and writes a change into the story as an override. Every line a story can override can be exported to a CSV or JSON file, edited elsewhere and imported again.

## Upgrading

- Run `sharpee overrides` on your story after you update. If it lists a broken override, the message says what to write instead.
- A variable that holds words, and not a thing, is written `{verbatim:reason}` or `{bare reason}`. A plain `{reason}` used to print a stray "a" or "an" and is now an error.
- A program that reads `sharpee messages` needs to read schema version 2.
- From this release on, taking a variable out of a message, or marking one required, can stop a story compiling. If a later release does either, its release note will tell you.
