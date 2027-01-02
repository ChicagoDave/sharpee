# Test set: the Tram Yard

What `tram-yard.story` must let the tests prove. Obligations are numbered on from the last test set.

**Rooms**: 5. **Read by**: `./sharpee test test-stories/tram-yard/tram-yard.story`, and rows C15, C17 to C22, G34, G37, G39, G40 and G56 of `docs/work/reduced-chord-syntax/capabilities.md`.

## A stage says how long it lasts

- **OB-169.** PUSH BELL starts the final call. Nothing is said for three turns, "Ten minutes" on the first turn of the next stage, and "Last call" two turns after it.
- **OB-170.** SMELL BELL runs the arm of the stage the call is in: the first stage as soon as the bell is pushed.
- **OB-171.** The final call expires when its stages are used up, and says so once.
- **OB-172.** The bell's chimes restart themselves. On every turn TURN BELL is answered by one of their two stages.

## A text names a value

- **OB-173.** COUNT PURSE prints its pence, and TOUCH PURSE prints them after the clause has lowered them.
- **OB-174.** TURN CLOCK prints a trait's own field, and a counter of the thing that carries the trait.
- **OB-175.** TOUCH CLOCK prints two values the line passes, and TAKE CLOCK refuses with two.
- **OB-176.** LOOK with the lamp lit prints a value in the room's description and one in its detail.

## A thing's own words by its situation

- **OB-177.** The harbour has a description for the lamp out and one for the lamp lit.
- **OB-178.** EXAMINE PURSE has an answer for a full purse and one for a thin one. Between the two neither holds, and the platform's own line is printed.
- **OB-179.** PUSH BELL has words for the lamp out and words for the lamp lit.

## Places

- **OB-180.** OUT of the ferry leads to the near bank, then through the iron gate to the far bank once the rope is hauled, and nowhere once it is adrift. The gate refuses while it is closed. Each bank has its way back. UNDO brings the far bank back.
- **OB-181.** The works tram goes to the gate when the points are set north and back when they are set south. While they are unset it stays where it is.
- **OB-182.** EXAMINE SKY is answered on a bank, in the yard and on the ferry.
- **OB-183.** The number nine's arrival at the gate is told once, by the line for the lamp as it is, and not on the next turns.
