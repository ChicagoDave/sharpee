# Glasshouse Nine in the draft: notes

The story is [`e009-glasshouse-nine.reduced.story`](e009-glasshouse-nine.reduced.story). It is the whole of the 4.5.0 story. Nothing was compiled or played. Where these notes say what 4.5.0 does, that is read from the story and from the account of the draft, and not from a run.

There were three passes. The text of P1 to P19 is from the first, and "the draft" in it is the draft as it stood then. The line that begins "Second pass" says what the draft did after its first correction, and "Third pass" what it does now that no clause or row may be a default. A finding with no "Third pass" line did not change. P20 to P24 are from the second pass, and P25 and P26 from the third. The story, and sections 4 to 6, are as of the third pass.

## 1. What the draft could not carry

### P1. A default response has no phrase name and no language

4.5.0, the action, and then its text among the `en-US` phrases:

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:832
define action accusing
  grammar
    accuse the suspect
  the suspect must be visible
  otherwise refuse not-a-suspect
```

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:1164
  not-a-suspect:
    I have been alone with this too long. That did not kill anybody.
```

The draft:

```chord
  default responses
    cannot be accused:
      I have been alone with this too long. That did not kill anybody.
```

In 4.5.0 the text is a named phrase inside `define phrases en-US`. In the draft it is prose under a heading, with no name and no locale. A second language, a phrasebook or an `override message` has nothing to point at. The same happened to `name-unknown`, `praise-wasted` and `insult-wasted`, so four of the story's lines are now outside its `en-US` block.

**Second pass**: settled. Under `no answer:` there may be a phrase, so all four texts are named phrases in the `en-US` block again, where the original had them.

### P2. Lionel's honor

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:970
  temperament desire over honor
  honor before Priya
```

The draft has no line for either. Both were left out. The account says that honor never did anything in play, so the loss is in what the author can say about Lionel: his pride in his name is what the story is about, and only `very vain` is left to say it.

**Second pass**: not settled. The two lines still have no form, by ruling (R60).

## 2. What it carried worse

### P3. One requirement for a dial is repeated for each mark on it

4.5.0 says once that the player must know the hour, and then has one short clause for each hour:

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:526
  on the player setting
    the pressed sheet must be timed: which-hour
  end on

  on the player setting to noon
    change the hour clock to noon
  end on

  on the player setting to six
    change the hour clock to six
  end on
```

The draft:

```chord
  on the player setting while the pressed sheet is not timed
    refuse which-hour

  on the player setting to noon while the pressed sheet is timed
    change the hour clock to noon

  on the player setting to six while the pressed sheet is timed
    change the hour clock to six
```

The requirement was written once, and is now written seven times, once with `not` and six times without. An hour added later without its `while` would set the clock before the player knows anything, and nothing would look wrong. This is the worst case of repetition in the story.

**Second pass**: settled. The requirement is written once, in the first clause, and the six settings have no `while`. An hour added below it is safe. What the order now carries is P20.

**Third pass**: open again. The six settings have `while the pressed sheet is timed` once more, so the requirement is written seven times. A new hour written without its `while` now breaks a rule of the draft, where in the first pass it only broke the story. Whether the six need it at all is P25.

**Afterwards** (main session): settled. `setting to noon` and plain `setting` are different acts, so the six settings stand alone and need no `while`. The requirement is written once.

### P4. Two refusals and the rest of an action

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:723
  the player must be in the Records Office: no-keyboard
  refuse when the terminal is unlocked: log-already-open
```

The draft:

```chord
  on the player typing while the player is not in the Records Office
    refuse no-keyboard

  on the player typing while the player is in the Records Office and the terminal is unlocked
    refuse log-already-open
```

Two lines became four, and the second head repeats the first one's condition the other way round. A third requirement would repeat both.

**Second pass**: settled. The second clause is `on the player typing while the terminal is unlocked`, and states only its own reason.

### P5. A topic row in an action cannot state its situation

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:728
  about "staghorn fern", "staghorn", "fern":
    phrase name-taken when the terminal is one-name
    phrase name-refused when the terminal is not one-name
    change the terminal to locked-out when the terminal is not one-name
    change the terminal to two-names when the terminal is one-name
```

The draft has the same five lines, without change. Everywhere else a situation is now the head of a clause, but a topic row takes no `while`. So this action uses both styles. Its rows still depend on the order of their lines: `change the terminal to two-names` has to come last, because any line after it is asked about the new state. They also silently assume that the player is at the terminal and that it is locked, which only the two clauses above them say. That is the leaning on another clause that R18 forbids.

**Second pass**: settled. A topic row may have a `while`. The fern and queen rows are now two rows each, and the order of the lines inside a row no longer matters. What it costs is P21.

**Third pass**: still settled. The second fern row says `while the terminal is not one-name`, and the second queen row `while the terminal is not two-names`.

### P6. Two things shown to one person make four clauses

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:894
  on the player showing the flower press
    phrase sato-thaws when Dr Imre Sato is guarded
    phrase sato-again when Dr Imre Sato is thawed
    change Dr Imre Sato to thawed
  end on

  on the player showing the pressed sheet
    phrase sato-thaws when Dr Imre Sato is guarded
    phrase sato-again when Dr Imre Sato is thawed
    change Dr Imre Sato to thawed
  end on
```

The draft:

```chord
  on the player showing the flower press to Dr Imre Sato while Dr Imre Sato is guarded
    phrase sato-thaws
    change Dr Imre Sato to thawed

  on the player showing the flower press to Dr Imre Sato while Dr Imre Sato is thawed
    phrase sato-again

  on the player showing the pressed sheet to Dr Imre Sato while Dr Imre Sato is guarded
    phrase sato-thaws
    change Dr Imre Sato to thawed

  on the player showing the pressed sheet to Dr Imre Sato while Dr Imre Sato is thawed
    phrase sato-again
```

Acts may be joined with `or`, but things may not, so the copy that 4.5.0 already had is now split again by situation. The name `Dr Imre Sato` is written ten times here, and was written six times before. The heads are the longest in his block, inside a block that already says who he is.

**Second pass**: settled in part. The second clause of each pair has no `while`, so the condition is no longer repeated, and the name is written eight times and not ten. Things still cannot be joined with `or`, so there are still four clauses and each body is still there twice. These are now the longest heads in the story.

**Third pass**: still settled only in part, and longer again. The second clause of each pair says `while Dr Imre Sato is thawed`, so the four heads are those of the first pass, and the name is written ten times.

### P7. The heading of a default response can say the opposite of its text

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:857
define action praising
  grammar
    praise or flatter or compliment or thank the person
  the person must be visible
  otherwise refuse praise-wasted
```

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:1171
  praise-wasted:
    A kind word is received, and changes nothing.
```

The draft:

```chord
  default responses
    cannot be praised:
      A kind word is received, and changes nothing.
```

The person was praised, and was not moved by it. In 4.5.0 the phrase was called `praise-wasted`, which is right. `cannot be praised` is the only heading that fits the case, and it is false of it. `cannot be insulted` has the same fault.

**Second pass**: settled. The heading is `no answer`, which is true of all four actions.

### P8. A long negative at the head of a clause

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:507
  on the player examining
    phrase sheet-flowers when not the player has examined the brass plate
    phrase sheet-hour when the player has examined the brass plate
    change the pressed sheet to timed when the player has examined the brass plate
    award read-the-hour when the pressed sheet is timed
  end on
```

The draft:

```chord
  on the player examining while not the player has examined the brass plate
    phrase sheet-flowers

  on the player examining while the player has examined the brass plate
    phrase sheet-hour
    change the pressed sheet to timed
    award read-the-hour
```

The bodies are plainer. The first head is hard to read, because `has examined` has no negative of its own in `predicate`, and `not` has to stand before the whole clause. In 4.5.0 the same words stood in the middle of a line. With one clause for each situation they are the first thing read.

**Second pass**: settled. The head is `while the player has not examined the brass plate`, and the clause after it has no `while`.

**Third pass**: still settled. The second clause now says `while the player has examined the brass plate`, which is the first head without its `not`.

### P9. The author now chooses between `a` and `an`, and loses `the`

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:666
create the queen of the night aka queen, night cactus, spent flower
  a thing, singular of queens of the night, scenery, readable with text "QUEEN OF THE NIGHT. Came to Carrow 1954."
```

The draft:

```chord
create a queen of the night aka queen, night cactus, spent flower
  a thing, scenery, readable with text "QUEEN OF THE NIGHT. Came to Carrow 1954."
```

To keep what a list prints, 36 `create the` lines became `create a` or `create an`: `an hour clock`, `an urn`, `an ultraviolet lamp`. For things there is one of, such as the queen of the night, the garden gate and the founder's key, `a` reads as one of many, and every other line in the story still says `the`. Keeping `the` costs the word `singular` and changes what a list prints.

**Second pass**: settled in part. The draft now says that a name created with `a`, `an` or `some` takes "the" in a sentence, so the player never reads "a queen of the night" outside a list. The author still chooses between `a` and `an`, and still writes `a` for a thing there is one of.

### P20. The order of the clauses now carries meaning, and nothing shows it

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:526
  on the player setting
    the pressed sheet must be timed: which-hour
  end on

  on the player setting to noon
    change the hour clock to noon
  end on
```

The draft, second pass:

```chord
  on the player setting while the pressed sheet is not timed
    refuse which-hour

  on the player setting to noon
    change the hour clock to noon
```

`on the player setting to noon` now reads as if noon can always be set. That it cannot is known only from the clause above it. If an author moves the refusal below the six settings, the clock can be set from the start and no line looks wrong. The same holds for `on the player examining` on the pressed sheet, which scores 20 points, if it is moved above the clause for a player who has not read the plate. The draft says that a clause with no `while` may stand last. It does not say what happens when one stands first and hides the rest.

**Third pass**: settled. No clause here depends on standing last. The sheet's two heads are opposites, and so are the hour clock's, so moving one above the other changes nothing. A clause with no `while` stands alone.

### P21. A subject's words are repeated for each situation

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:728
  about "staghorn fern", "staghorn", "fern":
    phrase name-taken when the terminal is one-name
    phrase name-refused when the terminal is not one-name
    change the terminal to locked-out when the terminal is not one-name
    change the terminal to two-names when the terminal is one-name
```

The draft, second pass:

```chord
  about "staghorn fern", "staghorn", "fern" while the terminal is one-name:
    phrase name-taken
    change the terminal to two-names
  about "staghorn fern", "staghorn", "fern":
    phrase name-refused
    change the terminal to locked-out
```

The bodies are much clearer, but the list of words is written twice and has to stay the same in both. A word left out of the first row would refuse a right answer. For this reason the rows of Dr Sato, Bea, Lionel and Priya, some with six words, were left as one row with `when` lines, as in the account's own scene. Only rows that change something in just one situation were split: two for the terminal and one for Tamsin's flask.

**Third pass**: not settled, and a little worse. The list of words is still written twice, and each copy now has its own condition too. Three subjects in the topics and one answer are written twice. A word left out of the second row now gets no answer from either row in that situation.

## 3. What the draft does not say

### P10. Which default response a word that is not listed gets

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:742
  otherwise refuse name-unknown
```

The draft, guessed:

```chord
  default responses
    cannot be typed:
      NO SUCH PLANT AT CARROW, says the screen, and waits.
```

The slot `the word` is a topic and not a thing. The three headings are about things: nothing named, out of reach, and `cannot be` something. None is plainly "a word that no row lists". It was guessed that `cannot be typed` covers it. The account does not say either whether 4.5.0's `otherwise refuse` also answered a bare TYPE, or what now does. No `nothing named` was written, so the platform's own line stays.

**Second pass**: settled. `no answer` is said when nothing in the story answers, and a word that no row lists is that case. `nothing named` is the heading for a bare TYPE, and without it the platform's own line stays.

### P11. Whether an action's clauses are read before its topic rows

The clauses are those of P4, and the rows are at `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:725` and below. The account says that a clause on asking or telling with a `while` is read before the topics (R37), but only for a person. For an action nothing is said. If the rows came first, the terminal would take names from any room. It was guessed that the clauses come first.

**Second pass**: settled in part. A story's own action asks its own clauses first, which gives the order this story needs. The rule does not name topic rows. It was read as putting them after the clauses, with the bare lines.

**Third pass**: settled. The draft now says that an action asks its own clauses before its topic rows.

### P12. How `setting to noon` ranks against `setting`

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:572
  on the player setting to idle
    change the mister dial to idle
  end on
```

The draft has the four clauses of the mister dial as they were, with no `while`. The rule is that the first clause from the top whose `while` holds answers. It does not say that the value after `to` is part of the situation. Read literally, `setting to idle` has no `while`, stands first, and answers every setting of the dial. It was guessed that the value counts. The hour clock needs the same guess: once the pressed sheet is timed, six clauses all have a `while` that holds.

**Second pass**: settled. The value is part of the act and counts when a clause is chosen. The hour clock also needs plain `setting` to answer for every value. The rule does not say so in words, but nothing contradicts it.

**Third pass**: still settled for choosing between the values. How a plain `setting` stands beside them is P25.

### P13. How the act `asking_for` is written with two things

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:1108
  on the player asking_for
    phrase tamsin-gives
    move the flask to the player
  end on
```

The draft, guessed:

```chord
  on the player asking anything for the flask
    phrase tamsin-gives
    move the flask to the player
```

4.5.0 has an act whose name is two words with an underscore. The draft says that a clause is written as the player types it, and that the joining word comes from the action's grammar. It does not say what becomes of an act like this one. As guessed, only the word `for` tells it apart from asking about something. `anything` stands for the person asked, which reads badly, but `clause-thing` has no `anyone`. `asking Tamsin for the flask` would read well and would be narrower than 4.5.0.

**Second pass**: settled for the underscore, which is gone. The clause is now `on the player asking for the flask`, which names nobody, as in 4.5.0, and does not need `anything` for a person. Whether that short form is allowed beside `asking Ozzie for the jumper lead` is P23.

**Third pass**: settled. The longest name of an act that the story or the platform has is the act, so this head is the act `asking for` with one thing.

### P14. Whether `some` is an article

The draft, for the keys at `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:798`:

```chord
create some guard keys aka key ring, my keys, keys
  a thing, plural
```

The rules at the top of the grammar, which EBNF cannot show, name `some` as a way to create a thing. The token `ARTICLE` is only `the`, `a` and `an`. By the productions the thing is named "some guard keys", and `carries the guard keys` does not find it. The rule at the top was followed. These keys are carried from the first turn, so the player will see the word in a list. It is also not known from the three files that 4.5.0 lists them as "some guard keys". The other plural things here are fixed in place, and kept `the`.

**Second pass**: settled. `some` is in `ARTICLE`.

### P15. `singular of` is both gone and present

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:311
create the moss aka ferns, floor
  a thing, singular of mosses, scenery
  in the Fern House
```

The account says `singular` is asked for only where the article does not tell, and the note over `composition` says "`singular of` never". The production under that note still has `( "plural" | "singular" ) "of"`. The story had it three times: for the moss, the flower press and the queen of the night. All three were taken off, and the moss keeps a plain `singular`. The account does not say what then becomes of the plural forms given there, "queens of the night" among them.

**Second pass**: settled. `singular of` may be written and is never asked for. The three were put back as they were in 4.5.0.

### P16. What the article on a room or region prints

The rule is about what a list prints, and `singular` or `plural` is asked for "a thing or door". Rooms and regions are not mentioned. The story has `create the Gatehouse` at `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:98` and, with no article, `create Glasshouse Nine` at `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:53`. If the article is printed as written, a room heading might become "The Gatehouse". It was guessed that it does not, and all 24 rooms and the four regions keep the article they had. A supporter and a container are not mentioned either, and here they were treated as things.

**Second pass**: settled. A room's heading prints no article, as in 4.5.0, and every kind but a person, a room and a region counts as a thing.

### P17. How often a goal runs when it does not say

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:990
  goal lean-on-priya, medium
    active when lodge-empty
    seek Priya
    act lionel-leans
    act lionel-lingers
    act lionel-lingers
    act lionel-straightens
    move to the Founder's Lodge
  end goal
```

The draft gives a goal the words `repeating` and `once`, and does not say what a goal with neither does. Lionel should walk over again each time he has been home and the lodge has emptied. `repeating` is described as starting again each time the goal ends, which might mean at once. Neither word was added, and it was guessed that the goal runs as in 4.5.0.

**Second pass**: settled. A goal with neither word runs once each time its `active when` becomes true, as in 4.5.0. That is what Lionel needs.

### P18. What `content` is in a marker

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:472
  The brass is worn, but it reads:{br}
  EVENING PRIMROSE, six in the evening.{br}
  MOONFLOWER, eight.{br}
```

`MARKER` is a value or `content`. The comment says `content` is every marker of 4.5.0, and no production defines it, although the size table counts no undefined name. So `{br}` can be read as the line break or as a value named `br`. It was kept as the line break.

**Second pass**: not settled. `content` still has no production, and the size table still counts no undefined name.

### P19. Whether a second `award` pays again

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:686
    award found-the-place
```

In 4.5.0 this line runs on every push. The grammar has `award`, with `, once` as an extra, and neither file says what `once` adds or what happens without it. In the draft the line stands only in the clause for the plant that has not been moved. That is the same if a score pays once, which the ranks suggest, since the last is at 100 and the five scores make 100.

**Second pass**: not settled. Nothing says what `, once` adds. The account does say of a trait's score that each thing pays once, which supports the guess.

### P22. An answer to a question takes no `while`

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:1034
  answer "no", "of course not":
    phrase priya-hushed when overheard
    phrase priya-rhyme when not overheard
    change Priya to trusting when not overheard
```

The draft has these lines as they were. Clauses and topic rows may now have a `while`, read from the top. An `answer` row in an exchange may not, and nor may a greeting. So Priya's answer keeps its three `when` lines, two of them with `not overheard`. The draft does not say whether the difference is meant.

**Third pass**: settled. An answer may have a `while`. Priya's `no` is now two rows, which reads better: `not overheard` is written once and not twice. The greetings needed none.

### P23. How many words an act may have, and whether the person asked may be left out

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:1108
  on the player asking_for
```

The draft, second pass:

```chord
  on the player asking for the flask
```

A `gerund` is now one word or more, with no limit. By the productions this head is the act `asking for` and one thing. The account's example is the act `asking` with two things and `for` between them. The draft does not say that both are the same act. A name may also be written without its article, so `after the player giving flask to Bea Nolan` could be read as an act called "giving flask". Only a list of the known acts can settle it, and the draft does not say that one is used.

**Third pass**: settled. The longest known name of an act is the act, so `giving flask to Bea Nolan` is the act `giving`.

### P24. Places where the account and the grammar were not brought up to date

These do not touch this story, apart from the feeling at `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:888`. Change 9 in the account points twice to "change 7" for the clauses of a refusal, which is now change 8, and change 26 does the same. The predicates have `does not have` and `does not know`, but not `does not trust` or `does not dislike`, and the account's own example in change 30 still says `while not Priya trusts Lionel Carrow`.

**Third pass**: settled in part. The two pointers to "change 7" are gone. There is still no `does not trust` or `does not dislike`, and the account's example, now in change 31, still says `while not Priya trusts Lionel Carrow`.

### P25. Whether `setting to noon` stands beside `setting`

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:526
  on the player setting
    the pressed sheet must be timed: which-hour
  end on

  on the player setting to noon
    change the hour clock to noon
  end on
```

The draft, third pass:

```chord
  on the player setting while the pressed sheet is not timed
    refuse which-hour

  on the player setting to noon while the pressed sheet is timed
    change the hour clock to noon
```

A clause that stands beside another for the same act has its `while`, and one that stands alone has none. The draft says that the value in `setting to noon` is part of the act. By that, `setting` and `setting to noon` are two acts, the six settings stand alone, and none needs a `while`. But the plain `setting` has to answer for noon too, or it could not refuse, and then the two are beside each other. The second reading was followed, because `on the player setting to noon` with no `while` would mean "every time", and that is not true here. The game plays the same either way, since a refusal is asked first. The cost is six copies of one condition.

### P26. Nothing says what happens when no clause's reason holds

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:683
  on the player pushing, pulling, turning
    phrase queen-moved when the queen of the night is planted
    phrase queen-again when the queen of the night is shifted
    award found-the-place
    change the queen of the night to shifted
  end on
```

The draft, third pass:

```chord
  on the player pushing, pulling or turning while the queen of the night is planted
    phrase queen-moved
    award found-the-place
    change the queen of the night to shifted

  on the player pushing, pulling or turning while the queen of the night is shifted
    phrase queen-again
```

These two cover everything, because the plant has two states. If an author later gives it a third, neither clause answers, and the player gets whatever the platform says for pushing scenery. Writing the second as `while the queen of the night is not planted` would avoid that, but says less plainly what is so. The draft does not say whether anything warns an author of a case that no clause covers. Every group in this story was checked by hand, and each covers all its cases.

## 4. What it carried better

- **Dozing in the gatehouse.** At `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:104` the two `change` lines had to be in reverse order, or one doze would have run into the next. The draft has three clauses, one for each part of the night, and their order does not matter.
- **The hour clock, the queen of the night, the green button and the pressed sheet.** Each clause says one reason and one result, and can be read without the ones above it.
- **The terminal.** The fern row had four lines with a `when` and the queen row had five. They have none now.
- **Priya's answer.** One row for when Lionel is listening and one for when he is not.
- **The chart.** Its two states only copied the machine. The draft asks `while the retrial is proved`, and the states, the `on enter` block and one `change` are gone.
- **Lionel's answers.** The traits `guilty` and `proud` each served only Lionel. Accusing, praising and insulting are now in Lionel's own block. `blameless` serves four people and `potted` three plants, so both stay.
- **Small things.** Bea's round has a line for each room. `Priya asks did-i-do-it`, `dislikes Lionel`, `the vents are closed`, `asking for the flask` and `has not examined` all read better. The 46 `end` lines are not missed.

## 5. What would play differently

- **Nothing is known to print differently.** The two guesses that could have broken the story, P11 and P12, are now answered. Each last clause was checked against the cases it used to catch: every group is a condition and its opposite, or all the states a thing has, two for the queen of the night and Dr Sato and three for the flower bed. The terminal's two refusals are followed by its rows.
- **Priya starts `burdened`** (R61), because of `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:1027`. No line of the story asks about it, so no text of the story depends on it. Whether the platform shows a burdened person in some other way is not in the three files.
- **Lionel's temperament is gone** (P2). The account says it had no effect.
- **Two improvements were not made, because they would change play.** `Priya asks did-i-do-it` could end with `when not overheard`, but 4.5.0 opens the question even while Lionel is in the room. A clause `on the player asking or telling while Lionel Carrow is affronted` could replace two lines in the topics at `docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:1002`, but it would also silence him on every topic that has no row.
- **The timed night is unchanged.** It is a `sequence` counted in turns, and the story has no timer, so neither stages with a length nor a clock was used. Steps of a sequence take no `while`, so their lines keep `when`.

## 6. Counts

| | 4.5.0 | First pass | Second pass | Third pass |
|---|---|---|---|---|
| Non-blank lines | 997 | 932 | 943 | 944 |
| `end` lines | 46 | 0 | 0 | 0 |
| Clauses that begin `on` or `after` | 44 | 54 | 54 | 54 |
| Of those, with a `while` on the head | 10 | 34 | 22 | 34 |
| Longest clause head, in characters | 76 | 91 | 85 | 85 |
| Longest clause head, in words | 16 | 17 | 17 | 17 |
| Lines with a `when` in them, text included | 73 | 52 | 40 | 37 |
| `about` rows | 15 | 15 | 18 | 18 |
| `about` rows with a `while` | 0 | 0 | 3 | 6 |
| `answer` rows | 2 | 2 | 2 | 3 |
| `answer` rows with a `while` | 0 | 0 | 0 | 2 |
| Traits | 4 | 2 | 2 | 2 |

The clause counts in the first two passes of these notes were 50, 60 and 60. They were too high by six, because they took in five greeting rows, `on return:`, and one answer row, `on leaving:`. They are corrected here.

The longest heads were, in order: `on every turn while the player is in the Glasshouse Nine and one chance in 9`; `on the player typing while the player is in the Records Office and the terminal is unlocked`; and, in the second and third passes, `on the player showing the pressed sheet to Dr Imre Sato while Dr Imre Sato is guarded`.

The third pass is 53 lines shorter than 4.5.0. 46 of them are `end` lines, so everything else together saved 7. It is one line longer than the second pass, because Priya's answer became two rows. The 12 clauses that gained a `while` are the six settings of the hour clock, the two for Dr Sato, and one each for the pressed sheet, the green button, the queen of the night and accusing Lionel. The 20 clauses with none each stand alone.

Every `create` block (88), action (4), topic, greeting, exchange and sequence row (31, four of them now split in two), score (5) and text of the original is in the draft. What is not there as it was: the traits `guilty` and `proud`, whose clauses moved; the chart's `states` line; and the two honor lines.

Draft forms used:

| Form | First pass | Second pass | Third pass |
|---|---|---|---|
| `create a` or `create an`, without plain `singular` | 36 | 36 | 36 |
| `create some` | 1 | 1 | 1 |
| `proper` taken off | 6 | 6 | 6 |
| `singular of` taken off | 3 | 0 | 0 |
| A name without the article it had (`Glasshouse Nine`) | 5 | 5 | 5 |
| Acts joined with `or` | 3 | 3 | 3 |
| Clauses that name two things | 6 | 5 | 5 |
| Last clauses with no `while`, after one that has it | 0 | 6 | 0 |
| Default responses | 4 | 4 | 4 |
| A machine asked its state | 3 | 3 | 3 |
| `has not examined` | 0 | 1 | 1 |
| A feeling line | 1 | 1 | 1 |
| A `route` section | 1 | 1 | 1 |
| `<person> asks` | 1 | 1 | 1 |
| `are` for a plural thing | 3 | 3 | 3 |
| A trait moved into its one owner | 2 | 2 | 2 |
| Stages of a timer, or a clock | 0 | 0 | 0 |
