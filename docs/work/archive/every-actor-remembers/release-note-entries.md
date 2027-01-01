# Release note entries: every actor remembers

For the release this ships in. Each phase adds what it changes for authors and players.

## Players

- REMEMBER is a new command. Alone, it asks what to remember. `remember places`, `remember things` and `remember people` list what your character remembers, and `remember the brass key` calls one thing to mind.

## Authors

- An `on the player remembering` clause on a thing, a person or a room gives its own text for REMEMBER.
- A room's first-visit text now belongs to each playable character. When the player changes to someone who has not been in a room, they see its first-visit text.
- Six new messages can be reworded with `override message`: `remembering-what`, `remembering-nothing`, `remembering-listed`, `remembering-none-of-those`, `remembering-remembered` and `remembering-no-memory`.
- A person's block can say how long their memories last, `remembers for 12 turns`, and what they remember from before the story, `remembers the brass key`. Without the first line, memory lasts.
- `make Ann remember the brass key` gives a memory, and `make Ann forget the brass key` takes one away. Both work with `everything`. `make Ann stop remembering`, `make Ann remember for 5 turns` and `make Ann start remembering` change how her memory works from then on.
- Three new conditions: `Ann remembers the brass key`, `Ann has seen the brass key` and `Ann has examined the brass key`. To ask the opposite, put `not` in front: `not Ann has seen the brass key`.
- `the subject must be remembered` in a `define action` lets the player name something out of sight that their character remembers.
- A thing whose name starts with `seen` or `examined` can no longer be asked about with `has`, because `has seen` and `has examined` are now read first.
- New errors name the mistake: something that is not a person given a memory, a region remembered, a length that is not a whole number of turns, and words left over at the end of the line.
- A story that defines its own `remember` command keeps it: a story's grammar is tried before the standard one.
