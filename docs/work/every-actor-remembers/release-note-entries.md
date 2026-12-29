# Release note entries: every actor remembers

For the release this ships in. Each phase adds what it changes for authors and players.

## Players

- REMEMBER is a new command. Alone, it asks what to remember. `remember places`, `remember things` and `remember people` list what your character remembers, and `remember the brass key` calls one thing to mind.

## Authors

- An `on the player remembering` clause on a thing, a person or a room gives its own text for REMEMBER.
- A room's first-visit text now belongs to each playable character. When the player changes to someone who has not been in a room, they see its first-visit text.
- Six new messages can be reworded with `override message`: `remembering-what`, `remembering-nothing`, `remembering-listed`, `remembering-none-of-those`, `remembering-remembered` and `remembering-no-memory`.
- A story that defines its own `remember` command keeps it: a story's grammar is tried before the standard one.
