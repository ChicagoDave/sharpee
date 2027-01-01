# Friction log: Lot Forty

Runs marked "scratch story" were made in small stories of my own with the same tools. The rest are seeded runs of the story itself.

### F1 — Fenella stops for an answer and then walks on
- Kind: wrong-silently
- Topic: flow/timers
- Construct: start on a stopped timer
- Found by: writer
- Wanted: Fenella's round of the rooms holds still while she waits for a yes or a no, and then carries on from where it was.
- First attempt:
```chord
    stop Fenella Voss's stroll when it is noticed
...
    start Fenella Voss's stroll
```
- What happened: It compiled, and she never walked again: twenty turns of waiting in the Long Store after the bluff, and nobody came. In a scratch story a timer stopped at its second turn and started again printed "Started." and then said nothing on the next three turns. The guide says `stop` "holds where it is", which reads as if something could let it go on, and that `start` on a running timer does nothing; it does not say the same of a stopped one. This differs from K7, where the timer had run out. The smallest change is `restart`, which begins again at the first step.
- Final form: e004-auction-lot-forty.story:284
```chord
    restart Fenella Voss's stroll
```
- Cost: Her round can only be started from the beginning, so this works because the desks happen to be in its first room. A timer stopped anywhere else could not be resumed.
- Changed the puzzle: no

### F2 — Knock down one lot and call the next in the same breath
- Kind: wrong-silently
- Topic: vocabulary/define-phrasebook
- Construct: phrasebook chosen at the end of the turn
- Found by: writer
- Wanted: Each lot has a book of Mr Lusk's patter: called, going once, going twice, knocked down.
- First attempt:
```chord
    phrase knocked-down
    change Mr Lusk to calling-bureau
    phrase lot-called
```
- What happened: The guide says the book is chosen from the state at the end of the turn, and it is, so the line spoken before the change comes from the book after it. In a scratch story with the lines "Pike sold." and "Desk sold." in two books, this order printed "Desk sold." and then "Desk called.", for a pike. Nothing warns.
- Final form: e004-auction-lot-forty.story:20
```chord
    select on Mr Lusk's state
      when calling-pike
        phrase pike-sold when the gavel is with-nobody
        phrase pike-yours when the gavel is with-you
        move the stuffed pike to Nell Harker when the gavel is with-you
        lower Nell Harker's coins by 2 when the gavel is with-you
        change the gavel to with-nobody
        change Mr Lusk to calling-bureau
        phrase lot-called
        restart hammer
```
- Cost: "Knocked down" could not live in the books with the other three lines. It became seven separate phrases outside them, picked by an arm for each lot.
- Changed the puzzle: no

### F3 — A timer step that says a phrase
- Kind: wrong-silently
- Topic: flow/timers
- Construct: phrase as the body of a timer step
- Found by: writer
- Wanted: At the step called once, Mr Lusk says his going-once line, whichever lot it is.
- First attempt:
```chord
define timer hammer
  once
    {going-once}
  twice
    {going-twice}
end timer
```
- What happened: It compiled and the step printed nothing. With a few words round the marker the compiler refuses it properly: "`{going-once}` in phrase `hammer.once` names another phrase, but a phrase body cannot invoke a phrase — the marker would print literally." When the marker is the whole text there is no message and no output. Both were scratch stories.
- Final form: e004-auction-lot-forty.story:67
```chord
define timer hammer
  once
  twice
  meanwhile
    phrase going-once when hammer is once
    phrase going-twice when hammer is twice
end timer
```
- Cost: `meanwhile`, with each step named a second time in a `when`.
- Changed the puzzle: no

### F4 — How many coins, in words
- Kind: cannot-be-said
- Topic: vocabulary/define-phrase
- Construct: printing a counter
- Found by: writer
- Wanted: "You have six coins", and "one coin" when there is one.
- First attempt:
```chord
    phrase purse-count with count = Nell Harker's coins
...
  purse-count:
    You have {count} coins.
```
- What happened: "`{count}` in phrase `purse-a` is not a declared phrase", although the statement above it gives `count` a value. The guide shows `{number:count}` only for platform messages; it works here, and prints a figure. I guessed `{words:count}`: the story compiled, and the whole phrase was dropped from the output with no message (scratch story: "You have {words:count} coins." printed nothing, and the next phrase printed).
- Final form: e004-auction-lot-forty.story:1122
```chord
  purse-count:
    Fifty-pence pieces in the purse: {number:count}.
```
- Cost: A figure, and a sentence built so that it needs neither a word for the number nor a singular.
- Changed the puzzle: yes, the purse shows a figure and not a word

### F5 — A score for each of the four marks
- Kind: wrong-silently
- Topic: flow/scoring
- Construct: score on a trait with several carriers
- Found by: writer
- Wanted: Three points for each wren the player finds, twelve in all.
- First attempt:
```chord
define trait wren-marked
  score found-a-wren worth 3
  on the player looking_under
    award found-a-wren
```
- What happened: The guide says a trait "owns a score every entity composed with it can grant". Four carriers can grant it, but it is one score: the compiler counted 41 points and refused my rank at 50, which is how I found out. In a scratch story, pushing two buttons with a three-point trait gave "You have achieved a perfect score of 3 points!". Without a rank near the top I would have shipped it.
- Final form: e004-auction-lot-forty.story:211
```chord
  score found-the-wrens worth 12

  on the player looking_under
    phrase mark-again when it is copied
    phrase mark-found when it is unread
    change it to copied
    award found-the-wrens when no wren-to-find
  end on
```
- Cost: One award of twelve for the whole set. The player hears nothing about the first three.
- Changed the puzzle: no

### F6 — The drawer goes where the desk goes
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: attached to a thing that is moved
- Found by: writer
- Wanted: The drawer is fixed to the desk, so when the porters carry the desk away the drawer goes with it.
- First attempt:
```chord
create the desk drawer
  a container, singular, attached to the plain desk
...
    move the plain desk to the Collection Room
```
- What happened: In a scratch story the desk was moved to the Shed and the drawer stayed in the Hall, still listed there: "You can see ... a drawer, and a bell here." It is attached to something in another room, and nothing says so.
- Final form: e004-auction-lot-forty.story:55
```chord
            move the plain desk to the Collection Room
            move the desk drawer to the Collection Room
```
- Cost: The drawer, the panel and the small drawer are each moved by hand. Before the sale they are nowhere at all, so the player cannot be told that the drawer in the Long Store is locked: it is only words in the description.
- Changed the puzzle: no

### F7 — Fenella asks and the player says no
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: answering a question asked outside a conversation
- Found by: writer
- Wanted: She sees you look, asks whether it has caught your eye, and you say yes or no. She can ask again another time.
- First attempt:
```chord
define conversation the-interest for Fenella Voss
  opens when any noticed-decoy
  beat:
    phrase fenella-asks
    then asks caught-your-eye
  conclusion:
    phrase fenella-moves-on
end conversation
```
- What happened: This asked once and never again: a conversation has one conclusion, and an exchange can only be opened from a conversation, a topic row or an initiative row, none of which means "when she sees you do this". So I had her ask in plain narration and put `on the player saying_no` in her block. It answered "Nobody asked you anything.", because `no` goes to a person only if the two of you are already talking, and to the room if you are not. On the room alone, it failed the other way round as soon as the player had spoken to her first.
- Final form: e004-auction-lot-forty.story:274
```chord
define trait hears-your-answer
  on the player saying_no while Fenella Voss is here and any noticed-decoy
    each coveted-decoy
      change the match to overlooked
    end each
    each noticed-decoy
      change the match to coveted
    end each
    phrase fenella-hooked
    award bluffed
    restart Fenella Voss's stroll
  end on
```
- Cost: One trait, worn by the Furniture Room and by Fenella herself, because the same answer has to be caught in two places. The trait can only be named for what it is for.
- Changed the puzzle: no

### F8 — She asks the moment she sees you look
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a goal line held back by a conversation
- Found by: writer
- Wanted: Fenella speaks on the turn you look at the desk.
- First attempt:
```chord
  goal ask-what-you-saw, high
    active when any noticed-decoy
    say fenella-asks to the player
  end goal
```
- What happened: It worked until the player had just spoken to her. Then `examine bureau` printed only the description, and there was no question for the next YES to answer. In an earlier version it came late, as the auction was starting, because I had also forgotten `viewing and`. The guide does say that a conversation suspends goals. Nothing lets one line be marked as worth saying at once.
- Final form: e004-auction-lot-forty.story:229
```chord
  after the player examining while viewing and Fenella Voss is here
    phrase fenella-asks when it is overlooked
    change it to noticed when it is overlooked
    stop Fenella Voss's stroll when it is noticed
  end after
```
- Cost: The question is printed by the desk and is not something Fenella says, so `interrupts` and manners do not apply to it.
- Changed the puzzle: no

### F9 — Fenella walks round the rooms until the sale begins
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a repeated walk while a condition holds
- Found by: writer
- Wanted: She walks round five rooms, stopping to look, all through the viewing and not after it.
- First attempt:
```chord
  a person, proper, patrol with route [the Furniture Room, the Clock Room, the China Room, the Tea Room] while viewing
```
- What happened: "Conditional composition isn't supported for `patrol` — move the condition inside the trait (`on the player <action>` clauses can test it) or split the behavior." I cannot get inside `patrol`. Without the `while` she patrolled out of the saleroom in the middle of the auction. Four `move to` steps in a goal walked the round once and stopped for good, although `active when viewing` was still true (scratch story: she was away on turns 2 and 3, back on turn 4, and still there on turn 9).
- Final form: e004-auction-lot-forty.story:238
```chord
define timer stroll for Fenella Voss
  looking-round
  still-looking
  to-clocks
  among-clocks
  from-clocks
  looking-again
  to-store
  in-store
  from-store
  to-saleroom
  to-china
  among-china
  from-china
  to-tea
  over-tea
  from-tea
  to-furniture
  meanwhile
    phrase fenella-wanders-off when Fenella Voss is here and not fenella-standing
    Fenella Voss goes east when stroll is to-clocks or stroll is to-china or stroll is from-tea
    Fenella Voss goes west when stroll is from-clocks or stroll is from-china or stroll is to-tea
    Fenella Voss goes north when stroll is to-store or stroll is to-furniture
    Fenella Voss goes south when stroll is from-store or stroll is to-saleroom
    phrase fenella-wanders-in when Fenella Voss is here and not fenella-standing
end timer
```
- Cost: Seventeen named turns, four lines of compass directions that must agree with the map, and a condition that lists her seven standing turns.
- Changed the puzzle: no

### F10 — You see Fenella come and go
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a person entering or leaving the room
- Found by: writer
- Known: K18
- First attempt:
```chord
    Fenella Voss goes east when stroll is to-clocks
```
- Final form: e004-auction-lot-forty.story:257
```chord
    phrase fenella-wanders-off when Fenella Voss is here and not fenella-standing
```

### F11 — What happens at each price
- Kind: cannot-be-said
- Topic: flow/select-on-a-value
- Construct: select on a counter
- Found by: writer
- Wanted: At three the Major bids four. At five he stops, and Fenella bids six if she still can. At seven she bids eight.
- First attempt:
```chord
      select on the plain desk's price
        when 3
          phrase you-bid-three
          change the gavel to with-major
          raise the plain desk's price by 1
```
- What happened: "Expected a value after `when` in the select arm", fourteen errors in all, one for each line of the block. The guide says the value after `on` is "any value expression".
- Final form: e004-auction-lot-forty.story:142
```chord
      phrase you-bid-three when the plain desk's price is 3
      change the gavel to with-major when the plain desk's price is 3
      raise the plain desk's price by 1 when the plain desk's price is 3
      phrase you-bid-five when the plain desk's price is 5
      phrase major-shakes-head when the plain desk's price is 5
      phrase fenella-bids-six when the plain desk's price is 5 and fenella-free
      change the gavel to with-fenella when the plain desk's price is 5 and fenella-free
      raise the plain desk's price by 1 when the plain desk's price is 5 and fenella-free
      phrase you-bid-seven when the plain desk's price is 7
      change the gavel to with-fenella when the plain desk's price is 7
      raise the plain desk's price by 1 when the plain desk's price is 7
```
- Cost: Every line repeats its price, and the order matters: the line that raises the price must be the last of its group, or the lines below it test the new price and are skipped. With an arm for each number neither would be true.
- Changed the puzzle: no

### F12 — Pay what you bid
- Kind: cannot-be-said
- Topic: world/scores-live-on-owners
- Construct: changing one counter by another
- Found by: writer
- Wanted: When the hammer falls the price comes out of the purse.
- First attempt:
```chord
    lower Nell Harker's coins by the plain desk's price
```
- What happened: "Expected a non-negative number after `by`." from a scratch story that lowered one counter by another.
- Final form: e004-auction-lot-forty.story:53
```chord
            lower Nell Harker's coins by 5
```
- Cost: The number 5 is written out. It is right only because the bidding can be won at no other price, and it would be silently wrong if the Major went higher.
- Changed the puzzle: no

### F13 — Is there enough in the purse?
- Kind: diagnostic-misled
- Topic: behavior/conditions
- Construct: comparing two counters
- Found by: writer
- Wanted: Refuse a bid when the coins are fewer than the next price.
- First attempt:
```chord
define condition too-dear: (the plain desk's price is 2 and Nell Harker's coins is less than 3) or (the plain desk's price is 4 and Nell Harker's coins is less than 5) or (the plain desk's price is 6 and Nell Harker's coins is less than 7)
```
- What happened: No message. The grammar file gives a comparison as a number on the right (`compare-op NUMBER`), and the guide shows only numbers, so I wrote out every price. Then I tried a counter on the right in a scratch story and it compiled and was correct (8 against 2: "More." and "Least.", and not "Most."). The language is better here than its documents say.
- Final form: e004-auction-lot-forty.story:128
```chord
  refuse when on-forty and Nell Harker's coins is at most the plain desk's price: bid-too-poor
```
- Cost: A condition of three clauses, thrown away once I had tried what the grammar told me not to.
- Changed the puzzle: no

### F14 — The clerk's desk's price
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: a name with an apostrophe before a possessive
- Found by: writer
- Wanted: Lot forty is called the clerk's desk, and it has a price.
- First attempt:
```chord
  raise the clerk's desk's price by 1
```
- What happened: "`desk's price` is not a counter of `miss-pruett`." The name is split at its first apostrophe, and `clerk` was another name for Miss Pruett. Without that other name the message is "No entity named `clerk`." In conditions the same words gave no error.
- Final form: e004-auction-lot-forty.story:732
```chord
create the plain desk aka ink stain, stain, desk, clerk's desk, lot forty, lot 40
```
- Cost: The desk is the plain desk in the code and the clerk's desk in every line the player reads.
- Changed the puzzle: no

### F15 — The poster in Station Road
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: placing a thing in a room whose name has no article
- Found by: writer
- Wanted: The poster is in Station Road.
- First attempt:
```chord
create the poster
  a thing, singular, scenery
  in Station Road
```
- What happened: "Trait `in station road` is not declared (`define trait in station road`) and is not a v1 adjective." It suggests that I define a trait called in-station-road. Exits take the bare name (`west to Van Lane`), and a person may be `starts in Station Road`.
- Final form: e004-auction-lot-forty.story:308
```chord
  in the Station Road
```
- Cost: An article that the name does not have, on two lines.
- Changed the puzzle: no

### F16 — A verb that nothing listens to
- Kind: diagnostic-misled
- Topic: tooling/sharpee-compose
- Construct: an unknown gerund on a clause head
- Found by: writer
- Wanted: To be told at once when a clause names an action that does not exist.
- First attempt:
```chord
  on the player ringing
```
- What happened: In a scratch story with no such action the compiler said "gate-clean", and the story then failed to load: "`on ringing it` — no standard action consults `if.action.ringing`, so this clause would never fire." The message is a good one, and it comes from the wrong tool: every other error of this sort comes from the compile. The finished story has no such clause. The line below is one of its clauses with a gerund that does exist, for comparison.
- Final form: e004-auction-lot-forty.story:213
```chord
  on the player looking_under
```
- Cost: A second place to look for errors.
- Changed the puzzle: no

### F17 — Talking to Alf twice running
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: asked again
- Found by: writer
- Wanted: The second TALK TO ALF gets "You again."
- First attempt:
```chord
define greetings for Alf
  first time: phrase alf-hello
  asked again: phrase alf-again
```
- What happened: "Alf doesn't respond." In a scratch story with every greeting row the guide lists, four TALK TO ALF in a row gave "Hello." and then "Alf doesn't respond." three times. `asked again` and `asked many times` never ran. The guide says a greeting row like this is "worth authoring ... since the alternative is the same opening line forever"; what comes is worse than that.
- Final form: e004-auction-lot-forty.story:788
```chord
  first time: phrase alf-hello
  on return, again so soon: phrase alf-again
  on return: phrase alf-hello-back
```
- Cost: A man who has just said good evening ignores the next word said to him. "You again." is heard only by a player who leaves and comes straight back.
- Changed the puzzle: no

### F18 — Each denial costs Dora something
- Kind: said-awkwardly
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
define topics for Dora Kemp
  about "promise":
    phrase dora-tells when Dora Kemp is breaking
    phrase dora-denies when Dora Kemp is not breaking
```
- Final form: e004-auction-lot-forty.story:1049
```chord
define condition dora-will-tell: Dora Kemp is not guarded or Dora Kemp's denials is at least 3
```

### F19 — Alf speaks of the wardrobe before and after
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: two lines for the two states of another thing
- Found by: writer
- Known: K16
- First attempt:
```chord
    phrase alf-names-price when the wardrobe is blocking
    phrase alf-done when the wardrobe is shifted
```
- Final form: e004-auction-lot-forty.story:772
```chord
    phrase alf-names-price when wardrobe-in-the-way
    phrase alf-done when not wardrobe-in-the-way
```

### F20 — Mr Lusk talks over everybody
- Kind: cannot-be-said
- Topic: characters-and-conversation/interruptions
- Construct: interrupting an answer to the player
- Found by: writer
- Wanted: Whoever you are talking to in the Saleroom, Mr Lusk cuts across them with a remark about chairs or coughs.
- First attempt:
```chord
  after the player asking
    phrase lusk-on-coughs
  end after
```
- What happened: `interrupts` holds back a line a person says on their own. An answer to ASK is never interrupted. I put the clause above in the Major's block, and in a scratch story it ran only when no topic matched: ASK MAJOR ABOUT CHEESE gave "Coughs.", and ASK MAJOR ABOUT INDIA gave only "India." A line about it would have to be written into every topic row.
- Final form: e004-auction-lot-forty.story:945
```chord
  interrupts Major Tuffnell:
    phrase lusk-cuts-in
```
- Cost: He interrupts the Major once, when the Major would have spoken first.
- Changed the puzzle: yes, he does not break into the player's own conversations

### F21 — Mr Lusk will not talk while he is selling
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: one refusal for a whole topic table
- Found by: writer
- Wanted: Once the sale has begun, any question to Mr Lusk gets the same line.
- First attempt:
```chord
  on the player asking
    refuse when selling: lusk-busy
  end on
```
- What happened: A matching row answers first and the clause never runs. In a scratch story with a clause that always refuses, a listed topic was answered as usual and only an unlisted one was refused. The guide says so ("on a hit the row fully owns the response"), but there is no head for a table that says when it applies.
- Final form: e004-auction-lot-forty.story:958
```chord
    phrase lusk-on-forty when viewing
    phrase lusk-busy when not viewing
```
- Cost: The same pair of conditions on each of his three topics. An unlisted topic during the sale still gets the platform's reply.
- Changed the puzzle: no

### F22 — Show her the deed, or give it to her
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: several verbs on a head that names the other noun
- Found by: writer
- Wanted: Showing the deed to Dora and giving it to her are the same moment.
- First attempt:
```chord
  on the player showing, giving to Dora Kemp
```
- What happened: "A head that names the other noun takes one action word — split it into one clause per action."
- Final form: e004-auction-lot-forty.story:923
```chord
  on the player showing to Dora Kemp
    phrase dora-relieved when Dora Kemp is confessed
    phrase dora-cold when Dora Kemp is not confessed
    award found-the-deed
    win freehold
  end on

  on the player giving to Dora Kemp
    phrase dora-relieved when Dora Kemp is confessed
    phrase dora-cold when Dora Kemp is not confessed
    award found-the-deed
    win freehold
```
- Cost: The ending is written out twice, word for word.
- Changed the puzzle: no

### F23 — Stand up
- Kind: diagnostic-misled
- Topic: vocabulary/remove-from-action
- Construct: a grammar line the platform already has
- Found by: writer
- Wanted: STAND, STAND UP and GET UP, to be told that nobody gets up while Mr Lusk is selling.
- First attempt:
```chord
define action standing
  grammar
    stand
    stand up
    get up
```
- What happened: "`stand up` is already the standard `revealing` grammar, so this action would take that command from it." There is no hint of what revealing is, or why standing up belongs to it, and the first advice is to write `on the player revealing`, which is about coming out of a hiding place. The third advice worked.
- Final form: e004-auction-lot-forty.story:180
```chord
remove from action revealing
  stand up

extend action standing
  grammar
    stand up
```
- Cost: Two more blocks for two words. Coming out of hiding loses STAND UP, which this story does not need.
- Changed the puzzle: no

### F24 — Sit down
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: sitting on a chair
- Found by: writer
- Wanted: The player sits on a chair, and is then on it, and cannot get up until the sale is over.
- First attempt:
```chord
create the rows of chairs
  a supporter, singular, scenery, enterable
  on the player entering
    the player must hold the bidding paddle: no-paddle
```
- What happened: In a scratch story with an enterable chair, SIT and SIT ON CHAIR both gave "I don't know the verb "sit"." There is no bare form of entering that means the only seat in the room.
- Final form: e004-auction-lot-forty.story:155
```chord
define action sitting
  grammar
    sit
    sit down
    sit [down] on [a] chair
    sit [down] in [a] chair
    take [a] seat
  the player must be in the Saleroom: sit-nowhere
  refuse when selling: already-seated
  refuse when settled: sale-over
  the player must hold the bidding paddle: no-paddle
  change the story to selling
  phrase you-sit
  phrase lot-called
  stop Fenella Voss's stroll
  move Fenella Voss to the Saleroom
  start hammer
```
- Cost: Sitting is the state of the story and not of the player. The chairs are scenery and nobody is ever on one.
- Changed the puzzle: no

### F25 — Where the finished story and the intent part
- Kind: said-awkwardly
- Topic: world/states
- Construct: design changes found while playing
- Found by: writer
- Wanted: The story to match the intent file sentence for sentence.
- First attempt:
```chord
  on the player pushing
    refuse when the desk drawer is attached: drawer-bare
```
- What happened: Nothing in the language caused most of these. Fenella can be bluffed with the roll-top desk as well as the bureau, because both wear one trait and refusing the second would have been extra code. The Yard is southeast of the Loading Bay and not east, because I had put it east of two rooms that are one behind the other. PUSH PANEL before the drawer is out finds no such thing, because the panel is brought into the room by the pull. The deed earns the points that the panel was to have earned. Dora gives way at her fourth denial even without the spectacles.
- Final form: e004-auction-lot-forty.story:745
```chord
  after the player examining while viewing and Fenella Voss is here
    each coveted-decoy
      change the match to overlooked
    end each
    phrase fenella-wants-forty
  end after
```
- Cost: none that the player would notice
- Changed the puzzle: yes, in the small ways listed

### F26 — A book of patter for each lot
- Kind: read-well
- Topic: vocabulary/define-phrasebook
- Construct: phrasebook while a person is in a state
- Final form: e004-auction-lot-forty.story:102
```chord
define phrasebook forty-patter while Mr Lusk is calling-forty
  lot-called:
    "Lot forty, clerk's desk, deal, ink-stained, honest, which is what we say when we can't think of anything else. Three coins, who'll give me three?"
  going-once:
    "Lot forty, going once—"
  going-twice:
    "Lot forty, going twice, the hammer's up—"
end phrasebook
```

### F27 — Mr Lusk will not let the Major finish
- Kind: read-well
- Topic: characters-and-conversation/interruptions
- Construct: interrupts with a line
- Final form: e004-auction-lot-forty.story:945
```chord
  interrupts Major Tuffnell:
    phrase lusk-cuts-in
```

### F28 — Things on sale for a coin
- Kind: read-well
- Topic: world/kinds-traits-and-settings
- Construct: costs, and buying
- Final form: e004-auction-lot-forty.story:433
```chord
create the bidding paddle aka paddle
  a thing, singular, for-sale, costs 1 coins
  in the Office

  A wooden bat with 114 painted on it.

  after the player buying
    phrase paddle-bought
```

### F29 — One trait finds the mark, each piece says how
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: a phrase of the thing over the phrase of the trait
- Final form: e004-auction-lot-forty.story:624
```chord
  phrase mark-found:
    You get down on the tiles and look up. Under the back rail is a little bird with its tail cocked, cut in three strokes: a wren. You copy it into your notebook.
```

### F30 — Dora gives herself away with her hands
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: beats while a person is in a state
- Final form: e004-auction-lot-forty.story:1061
```chord
define manner for Dora Kemp
  when Dora Kemp is guarded:
    beat "She moves a cufflink a quarter of an inch, and moves it back."
    beat "She does not look at you while she says it."
end manner
```

### F31 — One bird does not make a joiner
- Kind: read-well
- Topic: behavior/conditions
- Construct: any and no over a named condition
- Final form: e004-auction-lot-forty.story:1108
```chord
  on the player showing to Mr Pym
    phrase pym-no-marks when no copied-piece
    phrase pym-wants-four when any copied-piece and any wren-to-find
    phrase pym-names-wren when no wren-to-find
    award named-the-maker when no wren-to-find
    change Mr Pym to satisfied when no wren-to-find
  end on
```

### F32 — A drawer that locks, opens and pulls right out
- Kind: read-well
- Topic: world/kinds-traits-and-settings
- Construct: lockable, openable, attached, detachable
- Final form: e004-auction-lot-forty.story:877
```chord
  a container, singular, openable, lockable with the brass key, starts locked, attached to the plain desk, detachable, unlisted
```

### F33 — The sandwich can be eaten without paying
- Kind: wrong-silently
- Topic: behavior/refusals
- Construct: refusing to take, and a command that takes first
- Found by: reader
- Wanted: Nothing on a counter can be used until its coin is paid. The intent gives the sandwich, the tea and the rest a price of one coin each.
- First attempt:
```chord
create the bacon sandwich
  a thing, singular of bacon sandwiches, edible, costs 1 coins
```
- What happened: The attempt is the line the intent suggests. `costs` lets a thing be bought but does not stop it being taken, so the writer made the trait `for-sale` to refuse TAKE. The refusal does not hold when another command does the taking. Scratch copy, nothing bought: EAT SANDWICH printed "(first taking the bacon sandwich)", "Taken." and "You eat the bacon sandwich.", and the purse still held 8. DRINK TEA worked from the counter, with no taking at all. The smallest case is a bun with `on the player taking` and a plain `refuse` in it: TAKE BUN was refused, and EAT BUN on the next turn took it and ate it (scratch story). Nothing warns.
- Final form: e004-auction-lot-forty.story:198
```chord
  on the player taking
    refuse when it is on-offer: pay-first
  end on
```
- Cost: A trait, two states and two clauses to say "not until you have paid", and it still leaks. A player who eats the only sandwich unpaid can never move the wardrobe. The refusal would have to be repeated on `eating` and `drinking`.
- Changed the puzzle: no

### F34 — Nobody's bid and the Major's bid end the same way
- Kind: wrong-silently
- Topic: flow/select-on-a-value
- Construct: two values on one select arm
- Found by: reader
- Wanted: If the hammer falls on no bid or on the Major's, the Major has the desk.
- First attempt:
```chord
        select on the gavel's state
          when with-nobody or with-major
            lose outbid-by-major
```
- What happened: The attempt is mine, in a scratch copy; the writer's earlier version was `lose outbid-by-major when the gavel is with-nobody or the gavel is with-major`, and moving to `select` turned it into two arms. The joined arm compiles as "gate-clean". It ran for `with-nobody`. For `with-major` the hammer fell and nothing happened: no line, no ending, and the play script reported "the story did not end". `when with-nobody, with-major` and even `when with-nobody or banana` are gate-clean too, so a word after the first is not checked. The guide only hints at it, in the words "each `or`-free arm".
- Final form: e004-auction-lot-forty.story:45
```chord
          when with-nobody
            lose outbid-by-major
          when with-major
            lose outbid-by-major
```
- Cost: The same ending under two arms. An author who joins them gets a sale that never finishes, with no message.
- Changed the puzzle: no

### F35 — The drawer is part of the desk and should not be listed
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: unlisted
- Found by: reader
- Wanted: The drawer is mentioned in the desk's description, so the room should not list it by itself.
- First attempt:
```chord
  a container, singular, openable, lockable with the brass key, starts locked, attached to the plain desk, detachable, unlisted
```
- What happened: The writer added `unlisted` at compile 8, and it is still there. The room says "You can see a desk drawer and Dora Kemp here." on every look, before and after the drawer is pulled out. In a scratch story an `unlisted` box was listed when it was plain, when it was attached to a table, and when it was moved in later; a `scenery` box was not. With `scenery` in place of `unlisted` in a scratch copy the drawer was no longer listed, and it still unlocked, opened and pulled free. The primer has `unlisted` in its list of trait words and says nothing of what it does; the guide does not mention it.
- Final form: e004-auction-lot-forty.story:877
```chord
  a container, singular, openable, lockable with the brass key, starts locked, attached to the plain desk, detachable, unlisted
```
- Cost: A word that reads as the answer and does nothing. The player sees the desk in the room's prose and its drawer in a list, as if it lay on the floor.
- Changed the puzzle: no

### F36 — What Dora is like, and what she knows
- Kind: wrong-silently
- Topic: characters-and-conversation/personality-and-temperament
- Construct: personality, temperament and knows with nothing to read them
- Found by: reader
- Wanted: Dora knows her father meant the workshop for the player, and it is on her conscience. Fenella wants whatever somebody else wants.
- First attempt:
```chord
create Dora Kemp aka dora
  a person, proper, honest, remorseful
  temperament fear over honor
  knows the-promise, witnessed, certain
  burdened by the-promise
```
- What happened: All of it is still in the story. In a scratch copy I took out these words from Dora, and `cunning, very vain` and `temperament desire over honor` from Fenella. It compiled, and the output of all 269 cards was the same, letter for letter. `burdened by` is K11; the rest is not on that list. An honest, remorseful woman denies the promise three times and nothing in her character is consulted. The guide says personality and temperament do not generate behaviour "on their own", but the compiler does not say that nothing in this story reads them.
- Final form: e004-auction-lot-forty.story:1028
```chord
  a person, proper, honest, remorseful
  temperament fear over honor
  pronouns she
  mood nervous
  in the Valuation Room
  states: guarded, softened, confessed
  knows the-promise, witnessed, certain
  burdened by the-promise
  counter denials
```
- Cost: The lines that read most like the intent are the ones that do nothing. The states `guarded, softened, confessed` and the counter do all the work.
- Changed the puzzle: no

### F37 — Alf still asks for his supper after he has had it
- Kind: cannot-be-said
- Topic: characters-and-conversation/exchanges
- Construct: then asks with a condition
- Found by: reader
- Wanted: Alf asks for a sandwich while the wardrobe is in the way, and asks nothing once it is moved.
- First attempt:
```chord
    phrase alf-names-price when wardrobe-in-the-way
    phrase alf-done when not wardrobe-in-the-way
    then asks a-favour when wardrobe-in-the-way
```
- What happened: The attempt is mine, in a scratch copy: "Expected an exchange key after `then asks` — a single kebab-case word naming a `define exchange` of the same owner." Almost every other line of a row takes a `when`. The finished story opens the question every time. After the wardrobe is moved, ASK ALF ABOUT WARDROBE gives "There she is, all clear.", and then YES gives "No you haven't. I'd smell it." and NO gives "Shame. Nor have I." (scratch copy of the play script). A second row for the same topic is not allowed, so the row cannot be split.
- Final form: e004-auction-lot-forty.story:774
```chord
    then asks a-favour
```
- Cost: The finished story answers a question nobody asked. The way round is to repeat the wardrobe's condition on every answer in the exchange.
- Changed the puzzle: no

### F38 — Who has the bid
- Kind: said-awkwardly
- Topic: world/states
- Construct: a state that remembers which person
- Found by: reader
- Wanted: The bid is with nobody, with the player, with the Major or with Fenella, and the hammer falls on whoever has it.
- First attempt:
```chord
  change the bidder to Major Tuffnell
```
- What happened: The attempt is the line the intent suggests; the writer never tried one. The story keeps the bidder as a state of the gavel, a piece of scenery, with one hyphenated word for each person. The word `with-major` has no tie to Major Tuffnell, and a new bidder needs a new state and a new arm. I found no form in the primer or the guide for a value that is a person.
- Final form: e004-auction-lot-forty.story:549
```chord
  states, reversible: with-nobody, with-you, with-major, with-fenella
```
- Cost: Four states on a thing that has no part in the question, changed on six lines. EXAMINE GAVEL shows none of it.
- Changed the puzzle: no

### F39 — Looking behind a thing finds nothing under it
- Kind: said-awkwardly
- Topic: vocabulary/extend-action
- Construct: new wording on a standard action, and the platform's reply
- Found by: reader
- Wanted: You find a mark by looking under or behind the piece.
- First attempt:
```chord
extend action looking_under
  grammar
    look behind the target
```
- What happened: This is the finished form. LOOK BEHIND CLOCK works for the pieces with a clause of their own. For everything else the platform answers in the words of the old command. In the Collection Room, LOOK BEHIND DRAWER, which is the very thing the letter tells the player to do, printed "You find nothing under the desk drawer." (scratch copy).
- Final form: e004-auction-lot-forty.story:187
```chord
extend action looking_under
  grammar
    look behind the target
    turn over the target
    turn the target over
```
- Cost: The added words share the reply of the words they were added to. Saying "behind" needs a separate action, and every `looking_under` clause would then have to name both.
- Changed the puzzle: no

### F40 — Ask about the sale, or about sale
- Kind: diagnostic-misled
- Topic: behavior/topic-tables
- Construct: a topic with and without its article
- Found by: reader
- Wanted: Miss Pruett answers about the rules, however the player puts it.
- First attempt:
```chord
  about "paddle", "paddles", "bidding", "the rules", "rules", "the sale": phrase pruett-rules
```
- What happened: From compile 1, which gave twenty errors like this one: "\"rules\" is already declared in this table (line 396) — aliases included, a topic answers in one place." Line 396 is the line the error is on, and the word stands on it once. The message does not say that "the rules" and "rules" are one topic. The primer does ("Topic matching drops the article"); the guide says only "normalized whole-topic equality", and its own examples are written with the article.
- Final form: e004-auction-lot-forty.story:458
```chord
  about "paddle", "paddles", "bidding", "rules", "sale": phrase pruett-rules
```
- Cost: Twenty of the first compile's thirty-one errors. The writer removed the articles from every table.
- Changed the puzzle: no

### F41 — Mr Pym names the maker, and that is worth five
- Kind: diagnostic-misled
- Topic: world/scores-live-on-owners
- Construct: awarding another owner's score
- Found by: reader
- Wanted: The score for the maker's name belongs to Mr Pym, who gives it.
- First attempt:
```chord
create Mr Pym aka pym
  score named-the-maker worth 5
...
create the notebook
  on the player showing to Mr Pym
    award named-the-maker when no wren-to-find
```
- What happened: From compile 1: "`named-the-maker` is not a declared score of this owner or the story — did you mean `named-the-maker`?." It suggests the word that was written. The score did exist, on Mr Pym, and the message does not say so.
- Final form: e004-auction-lot-forty.story:1096
```chord
  score named-the-maker worth 5
```
- Cost: The score moved to the notebook, because the clause is there. In the same way the points for Alf's help belong to the sandwich, and the points for the spectacles to the spectacles.
- Changed the puzzle: no

### F42 — The plural of a mug of tea
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: singular of, for a name with a small word in it
- Found by: reader
- Wanted: There is one mug of tea.
- First attempt:
```chord
create the mug of tea aka tea, mug
  a thing, singular, for-sale, drinkable, costs 1 coins
```
- What happened: In a scratch copy: "`mug of tea`: write `singular of <its plural>` — a name with a small word inside it has its head before its last word, so the rule cannot tell its other form." The message is clear. It asks for a word that no player of this story has a use for. The writer supplied it from the start, and on four more things: straws, honesty boxes, bacon sandwiches and purses. None of those four is needed. All compiled without it, and nothing says so.
- Final form: e004-auction-lot-forty.story:572
```chord
  a thing, singular of mugs of tea, for-sale, drinkable, costs 1 coins
```
- Cost: Six other forms written out, of which the compiler wants two.
- Changed the puzzle: no

### F43 — Fenella is already walking when the story begins
- Kind: two-ways
- Topic: flow/sequences
- Construct: starting a timer at the beginning
- Found by: reader
- Wanted: Fenella walks round the viewing rooms by herself, from the first turn.
- First attempt:
```chord
before the game starts
  change the player to Nell Harker
  start Fenella Voss's stroll
end before
```
- What happened: The attempt is mine, in a scratch copy: it compiles, and she walks, one turn ahead of the finished story. The writer used a sequence with one step and a name that nothing else reads. `before the game starts` is described in `world/the-player-role`, with `change` and `move` for its examples. The timers page says how to start a timer but not how to have one running from the beginning.
- Final form: e004-auction-lot-forty.story:267
```chord
define sequence the viewing
  at turn 1
    start Fenella Voss's stroll
end sequence
```
- Cost: A named block of four lines for one line.
- Changed the puzzle: no

### F44 — The purse says how many coins, and also what it is
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: adding to a description or replacing it
- Found by: reader
- Wanted: Looking at the purse tells you how many coins are left. Looking at the open drawer tells you it is short.
- First attempt:
```chord
  A leather purse, thinner than it was this morning.

  on the player examining
    phrase purse-count with count = Nell Harker's coins
  end on
```
- What happened: This is the finished form. A phrase in `on the player examining` takes the place of the description, so "A leather purse, thinner than it was this morning." is in the story and is never printed. In a scratch copy `after the player examining` printed the description and then the count. For the drawer the writer copied the description's sentence into `drawer-short` to get it back; `phrase detail while the desk drawer is open:` added the new sentence and needed no copy (scratch copy). The writer used `phrase detail` for rooms. The on-and-after page does not say that a phrase in `on` replaces the description, and nothing reports a description that cannot be seen.
- Final form: e004-auction-lot-forty.story:1090
```chord
  on the player examining
    phrase purse-count with count = Nell Harker's coins
  end on
```
- Cost: A description that no player will read, and a copied sentence in the drawer's phrase at line 1318.
- Changed the puzzle: no

### F45 — The desk before it is proven
- Kind: diagnostic-misled
- Topic: world/states
- Construct: a state whose name begins with un-
- Found by: reader
- Wanted: The desk is unproven until the player finds the wren on it.
- First attempt:
```chord
  states: unproven, proven
```
- What happened: From compile 1: "`unproven` names the absence of `proven`, not a condition of clerk's desk. Name what it IS when not proven — feedable's answer was `hungry`/`content`." `feedable` is an example trait on the guide's `define-trait` page. The message does not say so, and nothing in this story has that name. The rule is not applied by meaning: `unread, copied` and `unsearched, emptied` are both in the finished story and pass, because their second words are different.
- Final form: e004-auction-lot-forty.story:736
```chord
  states: anonymous, proven
```
- Cost: A word chosen to satisfy the check. A desk is not anonymous.
- Changed the puzzle: no
