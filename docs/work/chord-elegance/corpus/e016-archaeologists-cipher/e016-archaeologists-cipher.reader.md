# Second reading: The Cartouche Forger

## Added: F32 to F43

- `platform-defect`: F32 (showing the chip takes it unpaid), F42 (a second greeting gets "doesn't respond")
- `wrong-silently`: F33 (a price does not stop taking), F40 (the catch-all hears ASK and not TELL), F43 (character lines that nothing reads)
- `said-awkwardly`: F34 (traits with one carrier), F38 (the lantern "in" the ledge)
- `two-ways`: F35 (the jug as a chemical), F36 (two ladders for one), F37 (the purse's description)
- `cannot-be-said`: F39 (a row for ASK only)
- `diagnostic-misled`: F41 ("the key" and "key")

I compared the final form of every entry, F1 to F43, with the story by program. Every line number is right.

## Disputed

- F27 is marked `read-well`, but its line says "the lantern is in the low ledge". The three-part condition does read well; that part of it does not. See F38.
- F12 is marked `wrong-silently`, but the writer says the line was never compiled. It records a known failure and not one that was met here.
- F24 is right about the gap, and the story still has it: see the first fault below.

## Faults in the finished story, left as they are

- `read card` in the darkroom prints "The recipe card reads:" and nothing after it. The card is `readable` with no text (line 444), and it holds the clue to the second puzzle. `x card` works.
- The chip can be had without paying: `show chip to yusra` (F32).
- The chip or the scarab, once bought and dropped, cannot be picked up again with `take` (F33). Both good endings need the chip, so dropping it in an empty room may lose the game.
- After the soda goes in, the game says "The bath stays clear." and then "the whole bath takes on the colour of weak tea." Line 82 prints before line 84 has changed the state.
- A dish with some of the chemicals in it is "already empty", because only the muck counts as contents. It can be emptied only after it is spoiled.
- `praise girgis` answers "It takes no notice."
- `praise wick` once he doubts the stone still gives "Ask me anything about the grammar."
- The intent says that admiring her carving wins Yusra round. `admire copies` gives "It takes no notice."; only `praise yusra` or asking about her work does it.

## Words

I found nothing that breaks the rules: no record numbers, no remarks about Chord, no real people.

## What reads best as Chord

- `dark while the iron door is closed` (line 566) is the intent's sentence almost word for word.
- `the player has examined its lesson` (line 44), with each sign giving its own `sound-spelling`.
- The goal `make-the-print` (line 1108), step by step in the order she does it.
- The exchange that opens with "Did the Professor send you to hurry me?" (line 1150).
