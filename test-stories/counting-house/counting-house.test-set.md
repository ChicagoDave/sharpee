# Test set: the Counting House

What `counting-house.story` must let the tests prove. Obligations are numbered on from the last test set.

**Rooms**: 2. **Read by**: `./sharpee test test-stories/counting-house/counting-house.story`, and rows C11 to C14, C16, C39, G54 and G55 of `docs/work/reduced-chord-syntax/capabilities.md`.

## Each `states` line is a fact of its own

- **OB-158.** The clerk has two groups, his comfort and his honesty. Giving him the biscuit makes him fed and leaves him silent. Touching him then makes him confessed and leaves him fed. Pins hold both at once, by the group's name and by the bare word.
- **OB-159.** The story has two groups. Counting the ledgers makes its trade brisk, and its hour stays morning.
- **OB-168.** TOUCH BELL has several lines under one situation, one of them a choice on the story's trade: nobody comes while it is quiet, and buyers look round once it is brisk.
- **OB-160.** The tin mouse has a group of its own, its paint, beside one that a trait brings, its spring. Winding it changes the spring only.

## How a condition is written

- **OB-161.** COUNT THE LEDGERS is answered by a clause with `are`: the first time it counts them, and the second time it says so.
- **OB-162.** EXAMINE BRACKET is answered by a clause with `has not examined`.
- **OB-163.** The clerk begins `unfed`, a word that is the opposite of another state.

## A machine is asked its state

- **OB-164.** PUSH STARTER makes the start sequence flow, and LOOK prints a line about the presses.
- **OB-165.** UNDO puts the machine back, and LOOK no longer prints the line. A push after that makes it flow again.

## The word a thing was placed with

- **OB-166.** EXAMINE LANTERN says it hangs there while it is on the bracket, and says something else once it is taken.
- **OB-167.** EXAMINE LAMP has three answers: on the floor, in the player's hand, and in the drawer.
