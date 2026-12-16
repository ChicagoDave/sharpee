## Lexer corpus: a story's own bracket names, and brackets in prose.

story
  title: The Gilder's Bench
  authors:
    Test Story
  id: gilders-bench
  story-version: 0.0.1
  description: A bench of [em:gilded] letters.
  prologue:
    The size is tacky.[br]The leaf is ready.

    [center:[strong:DO NOT BREATHE]]

define browser classes
  gilt
  chalk-hand
  note-2
end classes

define phrase bench-label
  The label says [gilt:GOLD LEAF], and under it [chalk-hand:do not shake].

  A line[br]and another.[p][center=50:A centred close] and \[a printed bracket\].
end phrase

define phrase tip, cycling
  The tip is [em:steady].
or
  The tip is [strong:steadier], [note-2:mostly].
end phrase

define phrase stencil, verbatim
  [A]  [B]
    [em:not read here]
end phrase

create the Bench
  a room

  A bench that smells of [em:size]. {tip}

create the leaf book
  a thing, singular
  in the Bench

  Twenty-five sheets, [gilt:untouched].

  after the player examining
    phrase bench-label
  end after

create the gilder
  a person
  playable
  starts in the Bench

  You.

before the game starts
  change the player to the gilder
end before
