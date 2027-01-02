# Test set: the Fish Market

What `fish-market.story` must let the tests prove. Obligations are numbered on from the last test set.

**Rooms**: 2. **Read by**: `./sharpee test test-stories/fish-market/fish-market.story`, and rows L95, C5 to C10 and C35 of `docs/work/reduced-chord-syntax/capabilities.md`.

## Each reason is a clause of its own

- **OB-140.** POUR JAR INTO BEACON is refused for three reasons, each a clause of its own with its own text. They are read from the top: with no jar in hand and the jar dry, only the first is given. With the jar in hand and dry, the second. With rain in the jar and the beacon full, the third.
- **OB-141.** With the jar in hand, rain in it and the beacon low, none of the three holds, and the clause below them does the pouring.
- **OB-142.** Two clauses for one act both hold while the gull is hungry and the tray is full. TOUCH GULL prints the text of the first only, and raises only the first one's counter. The ledger prints both counters.
- **OB-143.** Once the gull is fed, only the second holds. Its text is printed, and its counter is raised.
- **OB-144.** With the gull fed and the tray empty, neither holds. TOUCH GULL prints the platform's own line, and neither counter changes.
- **OB-145.** While the crate is tied, a trait's clause refuses PUSH CRATE. The crate's own clause for the same act would raise a counter, and does not. Once it is untied, the crate's clause raises it.
- **OB-146.** A condition written out in a clause's `while`, with `not` and `or`: the scales refuse the medal while it is neither silver nor gold, and take it once it is silver.

## What a story's own action says by default

- **OB-147.** MEND names nothing. The game asks in the story's words, "Mend what?", and not in the platform's. Typing CRATE next mends the crate, as it does after the platform's own question.
- **OB-148.** The far net is in a shut glass case, in sight and out of reach. MEND FAR NET prints the story's line with the net's name. TAKE FAR NET prints the platform's line.
- **OB-149.** Nothing in the story answers MEND THE CRATE, so the phrase under `no answer` is printed, with the crate's name.
- **OB-150.** What the headings are not about keeps the platform's words: a thing that is not there (MEND SAIL), a second thing left out (MEND CRATE WITH), and a story verb with no such heading (WEIGH).

## Whatever the player names may answer

- **OB-151.** WHISTLE names nothing, so the room's clause answers it.
- **OB-152.** One clause in Corvin's block, `showing or giving the waiting slip to Corvin`, answers both acts. Its score stands on the slip and is paid once.
- **OB-153.** ASK OZZIE FOR LEAD gets his clause, and ASK OZZIE ABOUT LEAD his topic.
- **OB-154.** ICE CRATE AND COLD BOX asks each thing: the crate gives the `no answer` line, and the box's own clause fills it. The box prints its counter, 60.
- **OB-155.** Two menders carry a trait with a score worth 5. Each pays once, however often they are thanked. With the slip, the score is 15.
- **OB-156.** With the cask in hand, TAKE ROPE is refused by a trait that the porter carries.
- **OB-157.** Away from the market, `on anyone icing` refuses while the box is empty, and the box prints 0.
