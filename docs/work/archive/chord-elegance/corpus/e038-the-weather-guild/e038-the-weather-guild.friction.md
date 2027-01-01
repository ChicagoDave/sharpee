# Friction log: The Weather Guild

Told in the second person, so there is no entry about person. Whatever was tried in a scratch story says so.

### F1 — Two traits answer one push of the bell, and one of them is not heard
- Kind: wrong-silently
- Topic: behavior/while-once-before-after
- Construct: two traits with an `on` clause for the same standard verb
- Found by: writer
- Wanted: The bell rings, and then Umber looks up. The ringing belongs to the bell and the looking up belongs to the custom of the office, so each is a trait.
- First attempt:
```chord
define trait ringable
  on the player pushing
    play sound counter-bell-note
    phrase bell-rings
  end on
end trait

define trait summoning
  on the player pushing, after ringable
    phrase umber-looks-up when Umber is busy
    phrase umber-winces when Umber is attentive
    change Umber to attentive
  end on
end trait
```
- What happened: The compile was clean and the state changed, but the game printed only "The bell gives one clear, narrow note." The guide says that a cabinet with two such traits "creaks first, then rings its alarm bell". In a scratch story with two `on the player pushing` clauses, the first `phrase` of the second clause was lost every time, and any later `phrase` in the same clause printed: a clause that said "Rook looks up." and then "Always said." printed only "It rings. Always said." Without `, after noisy` it was the other trait's line that went, depending on the order of the traits on the kind line, and `sharpee test` then reported `"it-rings" was not emitted`. The smallest change that makes both speak is to write the second clause as `after the player pushing`, which leaves `, after ringable` with nothing to order.
- Final form: e038-the-weather-guild.story:842
```chord
define trait summoning
  after the player pushing
    phrase umber-looks-up when Umber is busy
    phrase umber-winces when Umber is attentive
    change Umber to attentive
  end after
end trait
```
- Cost: the ordering form is not used, and the second trait had to become an `after` clause
- Changed the puzzle: no

### F2 — `, after <trait>` on a verb of the story's own
- Kind: diagnostic-misled
- Topic: behavior/while-once-before-after
- Construct: `before`/`after` a trait on a story action
- Found by: writer
- Wanted: RING is a new verb, and the two traits on the bell answer it in a stated order.
- First attempt:
```chord
  on the player ringing, after ringable
```
- What happened: The compiler said "gate-clean". The story then would not load: "`, after ringable` places nothing on this `ringing` clause. An order is stated between clauses that answer a standard action done to the thing". The message is clear, but it comes from the test run and not from the compiler, and the guide page does not say that the order is for standard verbs only. I made RING a wording of PUSH.
- Final form: e038-the-weather-guild.story:822
```chord
extend action pushing
  grammar
    ring or strike the target
```
- Cost: "ring" is now a kind of pushing, so RING HALE is answered as PUSH HALE
- Changed the puzzle: no

### F3 — A state called `wary`
- Kind: diagnostic-misled
- Topic: world/states
- Construct: a declared state that is also a threat word
- Found by: writer
- Wanted: Tansy is wary until you answer her kindly, and then she is trusting.
- First attempt:
```chord
  states: wary, trusting
  ...
    phrase tansy-asks when Tansy is wary
    phrase tansy-on-knots when Tansy is trusting
```
- What happened: `analysis.phrase-overlap`: "`tansy-asks` (line 887) and `tansy-on-knots` can both match the same state — response conditions must be provably exclusive. Split them on a state axis". They were split on a state axis, and Hale's three states in the same shape passed. The difference is the word: `wary` is also a threat level, and the check seems to read it as one. In a scratch story `Rook is wary` read the declared state correctly at run time, so only the check is mistaken. Renaming the state to `doubtful` cured it. Nothing in the message points at the word.
- Final form: e038-the-weather-guild.story:1015
```chord
  states: doubtful, trusting
```
- Cost: a word I had to avoid, and a while spent looking at the wrong thing
- Changed the puzzle: no

### F4 — A beat that is said though its `when` is false
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: `beat, when` in a conversation with `about`
- Found by: writer
- Wanted: The storm tells you about the party while it is gleeful. When it is sulking it does not, and asking about its day cheers it up.
- First attempt:
```chord
define conversation the-party for the storm, passive
  about "party", "wedding", "long hallow"
  opens when the storm is gleeful
  beat, when the storm is gleeful:
    phrase storm-tells-bunting
```
- What happened: This is near K22, whose way round is the condition on each beat. That is not enough. Once a beat has been said, asking about a topic of the thread says it again whatever its `when` holds. With the storm sulky, ASK STORM ABOUT PARTY gave "I WAS TELLING YOU ABOUT THE PARTY," and then, every time, "THEY PUT UP FLAGS," while the state was still `sulky`. The row in `define topics` that cheers it up never ran. A scratch story with two beats and one topic does the same: "First bit." four times over, though its owner was sulky. On the person's own turns the condition is obeyed. The way round is to give the conversation no `about` line at all, and leave the topics to `define topics`.
- Final form: e038-the-weather-guild.story:1207
```chord
define conversation the-party for the storm, passive
  opens when the storm is gleeful
  beat, when the storm is gleeful:
    phrase storm-hello
  beat, when the storm is gleeful:
    phrase storm-tells-bunting
  beat, when the storm is gleeful:
    phrase storm-tells-marquee
  beat, when the storm is gleeful:
    phrase storm-tells-cake
  on parting:
    phrase storm-parting
  on resuming:
    phrase storm-resuming
  conclusion:
    phrase storm-tells-end
end conversation

```
- Cost: the thread no longer knows what it is about, and asking about the party no longer moves it on
- Changed the puzzle: no

### F5 — TELL ME MORE to a storm that wants to go on
- Kind: platform-defect
- Topic: characters-and-conversation/continuation-prompts
- Construct: `tell me more` when the thread is parked
- Found by: writer
- Wanted: The storm has just cheered up and has more to tell. TELL ME MORE lets it.
- First attempt:
```chord
> ask storm about party
> tell me more
```
- What happened: The game answered "Talk to whom?" and in the same turn the storm said "I WAS TELLING YOU ABOUT THE PARTY". The guide promises the prompt looks for a person in the room whose thread has a beat ready. The storm had been scolded and then cheered up, so its thread was parked, and the prompt did not find it although the storm itself did.
- Final form: e038-the-weather-guild.story:1219
```chord
  on resuming:
    phrase storm-resuming
```
- Cost: none in the code: the player reads two answers that contradict each other
- Changed the puzzle: no

### F6 — A clause for the bowl you pour into
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: a trait clause on the second noun of a story verb
- Found by: writer
- Wanted: POUR RAIN INTO BEACON and POUR JAR INTO BEACON. What happens belongs to the beacon.
- First attempt:
```chord
define action pouring
  grammar
    pour the source into the target
    pour the source in the target
    pour [the] rain into the target
    pour [the] rain in the target
```
- What happened: Every pour gave the action's own refusal, "That would only make a mess." The beacon's trait has `on the player pouring` and it never ran. For a standard verb the guide says a clause on either noun fires. For a story verb only the first noun's traits are asked, and which noun is first is settled by the first line of the grammar for all the lines, so even `pour rain into beacon`, which has one noun in it, was seated wrongly. A scratch story with a jar and a bowl gave "Refused." for both forms. Listing the line with one noun first makes the beacon the first noun, and then both work. Nothing warns that the order of grammar lines decides whose clause runs.
- Final form: e038-the-weather-guild.story:780
```chord
define action pouring
  grammar
    pour [the] rain into the target
    pour [the] rain in the target
    pour the source into the target
    pour the source in the target
```
- Cost: an order of lines that matters and should not
- Changed the puzzle: no

### F7 — `{figure}` for the number a dial stands at
- Kind: diagnostic-misled
- Topic: world/prose-paragraphs-and-markers
- Construct: `phrase … with <name> = <value>` and a marker
- Found by: writer
- Wanted: X PARISH DIAL says where it stands.
- First attempt:
```chord
    phrase dial-stands with figure = its state
  ...
  dial-stands:
    It stands at {figure}.
```
- What happened: `analysis.unbound-marker`: "`{figure}` in phrase `dial-stands` is not a declared phrase." It was given on the `phrase` line, which the guide says is enough. In a scratch story `{figure}` failed for a counter as well, which is the guide's own `girth` example. `{number:figure}` worked for the counter, and `{verbatim:figure}` and `{bare figure}` for the state. Those forms are listed on the `define phrase` page, in its part about `override message`. The message should say that the marker needs a form.
- Final form: e038-the-weather-guild.story:682
```chord
    phrase dial-stands with figure = its state
```
- Cost: the reader sees `verbatim:`, which says nothing about dials
- Changed the puzzle: no

### F8 — Dials numbered in figures
- Kind: cannot-be-said
- Topic: world/kinds-traits-and-settings
- Construct: digits as states of a `settable` thing
- Found by: writer
- Wanted: SET PARISH DIAL TO 2.
- First attempt:
```chord
  states, reversible: 1, 2, 3, 4, 5, 6, 7, 8, 9
```
- What happened: `parse.states`: "Expected a comma-separated list of state names.", nine times on one line, and no word that a name may not be a number. Spelled out, the states work, but SET PARISH DIAL TO 2 is refused with "The parish dial goes to one, two, three, four, five, six, seven, eight, or nine." I had the dials "lettered in words", and the docket too, so that the player is not caught by it.
- Final form: e038-the-weather-guild.story:637
```chord
create the parish dial
  a thing, singular, scenery, sending-dial, settable
  in the glass case
  states, reversible: one, two, three, four, five, six, seven, eight, nine

  The third dial, lettered from ONE to NINE in words.
```
- Cost: the prose bends to explain the language: the dials and the docket are written in words
- Changed the puzzle: yes, the address is spelled in words

### F9 — Nine numbers written once for three dials
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: `settable` with the states in a trait
- Found by: writer
- Wanted: All three dials have the same nine settings, so the settings belong to the trait.
- First attempt:
```chord
define trait sending-dial
  states, reversible: one, two, three, four, five, six, seven, eight, nine

create the parish dial
  a thing, singular, scenery, sending-dial, settable, starts five
```
- What happened: `analysis.settable-irreversible`: "`parish dial` is settable but its states march forward only — a dial goes anywhere, so write `states, reversible: …`." The trait's line did say `reversible`. The list on both the trait and the dial is `analysis.state-collision`, once for each number. And `starts five` is `parse.starts-state`: "`five` is not a state `starts` can initialize", so where each dial begins is written far away, in `before the game starts`.
- Final form: e038-the-weather-guild.story:1522
```chord
  change the province dial to four
  change the valley dial to seven
  change the parish dial to five
```
- Cost: the list of nine is written three times, and the three starting positions are at the other end of the file
- Changed the puzzle: no

### F10 — UNDO, and the dial never moves again
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: SET on a `settable` thing after UNDO
- Found by: writer
- Known: K19
- First attempt:
```chord
create the parish dial
  a thing, singular, scenery, settable
```
- What happened: As K19 says, and it does not mend itself: after one UNDO, SET to two, to two again, to three and to two were each reported as done, and the dial stayed at five. A player who tried one wrong address and took it back could never have finished. The way round needs a clause for each setting in each dial's own block, because `to two` on a head is refused in a trait (`analysis.head-value-tail`: "only in the thing's own block"). That is 27 clauses of three lines.
- Final form: e038-the-weather-guild.story:558
```chord
  on the player setting to one
    change the province dial to one
  end on
```

### F11 — Untying a knot in a cord
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: `attached to` a thing that is carried, and UNTIE
- Found by: writer
- Wanted: The three knots are part of the cord and go where it goes, and UNTIE is what you do to them.
- First attempt:
```chord
create the white knot
  a thing, singular, attached to the knotted cord

  on the player untying
    the player must be in the Gale Gallery: not-indoors
    ...
```
- What happened: `attached to` does not place a thing, so with the cord in hand X WHITE KNOT gave "You can't see any such thing." Placed on the cord as scenery instead, the clause's refusals worked, but when it got past them the standard action spoke: "The white knot isn't tied to anything.", and nothing in the clause ran. So a knot must be attached to be untied, and once untied no statement ties it again, which the wrong order needs. I removed UNTIE from the platform's verb and made my own.
- Final form: e038-the-weather-guild.story:1054
```chord
remove from action untying
  untie the item

define action loosening
  grammar
    untie or undo or unknot or loosen the target
  the target must be reachable
  otherwise refuse cannot-untie

```
- Cost: a cord that is a `supporter`, a verb rebuilt from nothing, and a trait that only holds the rule about being out of doors
- Changed the puzzle: no

### F12 — Give it or show it
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: several verbs on one head, with the other noun named
- Found by: writer
- Wanted: Hale answers the form in the same way whether you give it to him or show it to him.
- First attempt:
```chord
  on the player giving, showing the recall form
```
- What happened: `parse.head-gerund`: "Expected one action word after the comma, not `showing the paper`. List the actions with commas: `giving, showing, the, paper`." (scratch story). The advice is to write something that cannot work. The guide does say that a named noun goes on a head with one action. I gave SHOW a line of its own that asks for the form to be put in his hand.
- Final form: e038-the-weather-guild.story:932
```chord
  on the player showing the recall form
    refuse hale-hand-it-over
  end on
```
- Cost: one behaviour became two
- Changed the puzzle: no

### F13 — Handing the form over and getting it back
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: giving a thing to a person who hands it back
- Found by: writer
- Wanted: Hale signs the form and hands it back. If he will not sign, he does not take it.
- First attempt:
```chord
  on the player giving the recall form
    refuse when Hale is offended: hale-offended-still
    change the recall form to signed
    phrase hale-signs
  end on
```
- What happened: I did not compile it in that form, because the guide says that the act goes on after an `on` clause, and so Hale would have kept the form. The refusals go in `on`, and the signing goes in `after`, with a `move` to undo what the player just did. The player also reads "You give the recall form to Hale." first.
- Final form: e038-the-weather-guild.story:926
```chord
  after the player giving the recall form
    change the recall form to signed
    move the recall form to the player
    phrase hale-signs
  end after
```
- Cost: two clauses with the same head for one act, for Hale and again for Umber
- Changed the puzzle: no

### F14 — A cook who will take the form and keep it
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: GIVE to a person with nothing written about giving
- Found by: writer
- Wanted: Nobody takes what is not meant for them.
- First attempt:
```chord
create Bessamy aka cook
  a person, proper, generous
```
- What happened: With nothing written, "You give the recall form to Bessamy." Then TAKE FORM gives "You can't reach the recall form." and ASK BESSAMY FOR FORM gives "Bessamy doesn't seem inclined to hand over the recall form." The game could no longer be finished, and nothing said so. Neither the compiler nor `sharpee test` mentions that anyone in a story will take anything. Because of K34 the general refusal cannot stand beside Hale's `giving the recall form`, so there are two traits: one on the four people who take nothing, and one on the tools that nobody may have.
- Final form: e038-the-weather-guild.story:755
```chord
define trait hands-full
  on the player giving
    refuse no-hands-free
  end on
end trait
```
- Cost: two traits that are not about the story, only about not losing it
- Changed the puzzle: no

### F15 — A person whose name begins a `must` line
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: `<Name> must be <state>`
- Found by: writer
- Wanted: Umber must be attentive before he sees the form.
- First attempt:
```chord
  on the player giving the recall form
    Umber must be attentive: umber-does-not-see
```
- What happened: `parse.unknown-statement`: "Unknown statement `Umber` in `on` block." A `must` line has to begin with a small letter, so it can never be about a person with a proper name. The guide says "The subject opens the line in lowercase", but its message does not say it, and does not offer the other form. I turned the requirement round.
- Final form: e038-the-weather-guild.story:865
```chord
    refuse when Umber is busy: umber-does-not-see
```
- Cost: says what stops it, where I meant what it needs
- Changed the puzzle: no

### F16 — Ask the question only while she is wary
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: `then asks` with a `when`
- Found by: writer
- Wanted: Asked about the cord, Tansy puts her question again if she has not lent it yet.
- First attempt:
```chord
  about "cord", "knots":
    phrase tansy-asks when Tansy is wary
    phrase tansy-on-knots when Tansy is trusting
    then asks wind-question when Tansy is wary
```
- What happened: `parse.then-exchange`: "Expected an exchange key after `then asks` — a single kebab-case word". Every other statement in the row takes a `when`. The question is therefore asked every time, and the answers have to be ready for a Tansy who has already lent the cord. (`then asks` inside a `select` is K24.)
- Final form: e038-the-weather-guild.story:1041
```chord
define exchange wind-question for Tansy, assertive
  answer "yes", "yes they do", "they do", "they mind", "of course":
    phrase tansy-lends when Tansy is doubtful
    move the knotted cord to the player when Tansy is doubtful
    phrase tansy-pleased when Tansy is trusting
    change Tansy to trusting
  answer "no", "no they do not", "they do not", "they don't", "of course not":
    phrase tansy-closes when Tansy is doubtful
    phrase tansy-hurt when Tansy is trusting
  on silence:
    phrase tansy-waits
```
- Cost: three extra phrases and conditions in the exchange, for a question she would not ask
- Changed the puzzle: no

### F17 — A picture on the first screen
- Kind: cannot-be-said
- Topic: world/sound-music-and-images
- Construct: `show image` before the first turn
- Found by: writer
- Wanted: The guildhall is on the screen when the story opens.
- First attempt:
```chord
when the game starts
  show-prologue
  show-banner
  show image guildhall
  do-first-look
end when
```
- What happened: `parse.opening-statement`: "`show image guildhall` cannot go in a `when the game starts` block. The block holds only the opening's routines". `before the game starts` is for the player's role and changes of state. I put it in a sequence, `at turn 1`, so the picture comes with the answer to the first command. The terminal and the test run show nothing for it, so I cannot say that I saw it work.
- Final form: e038-the-weather-guild.story:44
```chord
  at turn 1
    show image guildhall
```
- Cost: the first screen has no picture
- Changed the puzzle: no

### F18 — One pipe in every room of three regions
- Kind: said-awkwardly
- Topic: world/regions
- Construct: a backdrop in several regions
- Found by: writer
- Wanted: The message pipe is in every indoor room of the house.
- First attempt:
```chord
create the message pipe aka pipe
  a thing, singular, scenery
  in the Lower House and the Cloister and the Heights
```
- What happened: `analysis.backdrop-not-room`: "`Lower House` is not a room — a backdrop's list names the rooms it is present in." One region is allowed, and so is a list of rooms, but not a list of regions.
- Final form: e038-the-weather-guild.story:303
```chord
  in the Refectory and the Cable Landing and the Forecourt and the Hall of Enquiries and the Counting Room and the Archive of Orders and the Forms Office and the Stationery Store and the Cloister Walk and the Kitchen and the Snow Cellar and the Airing Cupboard and the Rain Loft and the Cistern and the Winding Stair and the Upper Landing and the Guildmaster's Study and the Rope Walk and the Knot Room and the Sending Room and the Listening Room
```
- Cost: one line that names 21 rooms, and has to be kept up by hand
- Changed the puzzle: no

### F19 — Thunder that belongs to the Heights
- Kind: wrong-silently
- Topic: world/regions
- Construct: `phrase` in a region's `on every turn`
- Found by: writer
- Known: K8
- First attempt:
```chord
create the Heights
  a region

  on every turn while noisy and one chance in 7
    play sound thunder-roll
    phrase thunder-above
  end on
```
- Final form: e038-the-weather-guild.story:19
```chord
  on every turn while noisy and the player is in the Heights and one chance in 10
    play sound thunder-roll
    phrase thunder-above
  end on
```

### F20 — The storm's moods
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: `change mood to` and a mood that must be read later
- Found by: writer
- Known: K2
- First attempt:
```chord
define mood gleeful like cheerful
define mood sulky like angry
define mood homesick like sad
```
- Final form: e038-the-weather-guild.story:1169
```chord
  states, reversible: gleeful, sulky, homesick
```

### F21 — Hale's pride and Hale's excuse are two facts
- Kind: said-awkwardly
- Topic: world/states
- Construct: two independent facts about one person
- Found by: writer
- Wanted: Hale is or is not offended, and he has or has not been given the wind to blame.
- First attempt:
```chord
  mood calm
  states: exposed, excused
  ...
    change mood to angry
```
- What happened: A mood does not hold (K2), and a second list of states can be had only from a trait, which overwrites the first (K1). So both facts went into one list, `guarded, excused, offended`. The intent said he signs once he has an excuse and is not offended. In the story, offending him also loses the excuse, and after you have soothed him you must offer the wind again. It suits him, but it was not what I meant.
- Final form: e038-the-weather-guild.story:909
```chord
  states, reversible: guarded, excused, offended
```
- Cost: one list for two things
- Changed the puzzle: yes, an offence wipes out the excuse

### F22 — A voice in a horn, listed as a person in the room
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: `unlisted` on a person
- Found by: writer
- Wanted: The storm answers in the Listening Room but is not standing in it, so the room does not list it.
- First attempt:
```chord
create the storm
  a person, unlisted, impulsive, curious
```
- What happened: Clean compile, and "You can see a storm here." In a scratch story `unlisted` did nothing for a plain thing either: "You can see Rook and a stone here." The website says it is for a container or a supporter, but the compiler takes it on anything and says nothing. `scenery` works, though a storm is not scenery.
- Final form: e038-the-weather-guild.story:1165
```chord
  a person, scenery, impulsive, curious, scolded-easily, hands-full
```
- Cost: the wrong word in the first line about the storm
- Changed the puzzle: no

### F23 — A claim that Hale was told about the wind
- Kind: wrong-silently
- Topic: tooling/claims
- Construct: `was asked about` when the player used TELL
- Found by: writer
- Wanted: A claim that the player has offered Hale the wind to blame.
- First attempt:
```chord
  claim Hale has been asked about the wind
    Hale was asked about "wind"
```
- What happened: Tried in a scratch copy. The winning line types TELL HALE ABOUT WIND, and the same row answers ASK and TELL. The report said "UNPROVEN  Hale has been asked about the wind — not reached by any line". An earlier run, with a set of nine rooms and three things, had printed nothing about its claims when I stopped it after 110 seconds. With one room and one thing it ended at once. The two claims about states were good: "HELD  the storm can be brought home — by line "main line" at turn 97", with no walk.
- Final form: e038-the-weather-guild.story:962
```chord
  about "wind", "winds":
    phrase hale-wind-late when Hale is offended
    phrase hale-wind when Hale is not offended
    change Hale to excused when Hale is not offended
```
- Cost: none in the story, which carries no claims
- Changed the puzzle: no

### F24 — What Hale is like, written down and never seen
- Kind: said-awkwardly
- Topic: characters-and-conversation/personality-and-temperament
- Construct: personality words, `temperament`, `honor`, `never` and `knows` with nothing that reads them
- Found by: writer
- Wanted: Hale is proud and never admits a fault. Umber never lies. Tansy keeps a confidence. The people should behave so because it is said about them.
- First attempt:
```chord
  a person, proper, very vain, stubborn
  temperament honor over duty
  honor before anyone
  knows the-wrong-dial, witnessed, certain
```
- What happened: It compiles, and nothing shows. I took every personality word, `temperament`, `honor`, `never`, `answers honestly`, `feels` and `knows` line out of a scratch copy and played the same 241 cards: the output was the same to the letter. Hale's refusals to admit anything are all in his topic rows and his states. The guide does say these lines are read by the conversation layers and do nothing on their own, but the compiler could say that nothing in this story reads them.
- Final form: e038-the-weather-guild.story:906
```chord
  temperament honor over duty
  honor before anyone
  knows the-wrong-dial, witnessed, certain
```
- Cost: the lines describe the person truly and do nothing, so a reader may think they are why he behaves as he does
- Changed the puzzle: no

### F25 — What you are carrying
- Kind: platform-defect
- Topic: world/creating-things
- Construct: a list of things carried
- Found by: writer
- Known: K10
- First attempt:
```chord
> i
```
- What happened: "a lantern, docket, rain jar, recall form, knotted cord"
- Final form: e038-the-weather-guild.story:210
```chord
create the docket aka order
  a thing, singular, guild-issue, readable with text "ONE STORM, LARGE. For: the farms at Long Fallow. Address for the dials: province FOUR, valley SEVEN, parish TWO."
```

### F26 — The last thing put right, whatever it is
- Kind: read-well
- Topic: vocabulary/define-condition
- Construct: a named condition over four things
- Final form: e038-the-weather-guild.story:40
```chord
define condition storm-can-come: the beacon is lit and dials-right and the knotted cord is spent and the storm is homesick
```

### F27 — Snow on the rack, snow on the range
- Kind: read-well
- Topic: world/states
- Construct: `on every turn while` a thing is somewhere in a state
- Final form: e038-the-weather-guild.story:399
```chord
  on every turn while the rain jar is snowy and the rain jar is in the slatted rack
    change the rain jar to rainy
    phrase jar-rains
  end on
```

### F28 — News in order
- Kind: read-well
- Topic: flow/sequences
- Construct: `N turns later`
- Final form: e038-the-weather-guild.story:43
```chord
define sequence news from Long Hallow
  at turn 1
    show image guildhall
  3 turns later
    phrase news-bunting
  12 turns later
    phrase news-marquee
  12 turns later
    phrase news-cake
  12 turns later
    phrase news-bandstand
    change the story to noisy
end sequence

create the Lower House
```

### F29 — The handbook
- Kind: read-well
- Topic: behavior/topic-tables
- Construct: a topic table on a readable thing
- Final form: e038-the-weather-guild.story:410
```chord
define topics for the handbook
  about "snow", "rain", "jars": phrase book-snow
  about "knots", "winds", "cord", "wind": phrase book-knots
  about "dials", "sending dials", "addresses": phrase book-dials
  about "forms", "recall", "form": phrase book-forms
  about "beacon", "light", "lamp": phrase book-beacon
end topics
```

### F30 — Osk and the inkwell
- Kind: read-well
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: a passive influence with `on witnessed`
- Final form: e038-the-weather-guild.story:911
```chord
  influence authority, passive, room
    phrase osk-shrinks on witnessed
  end influence
```

### F31 — Umber's small gestures
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: `define manner` with beats
- Final form: e038-the-weather-guild.story:878
```chord
define manner for Umber
  when Umber is calm:
    beat "He squares a sheet of paper against the edge of the counter."
    beat "He looks at the clock, which is right."
end manner
```

### F32 — "Strike the bell" is not a fight
- Kind: read-well
- Topic: vocabulary/remove-from-action
- Construct: `remove from action`
- Final form: e038-the-weather-guild.story:826
```chord
remove from action attacking
  strike the target
```

### F33 — Knots that have gone are still listed on the cord
- Kind: wrong-silently
- Topic: world/placing-and-wearing
- Construct: `scenery` on a supporter or in a container
- Found by: reader
- Wanted: The three knots are part of the cord and are described in its paragraph. When one is untied it is gone.
- First attempt:
```chord
create the white knot
  a thing, singular, scenery
  on the knotted cord
```
- What happened: (From the compile log, compile 9.) Scenery placed in a room is not listed, but scenery on a supporter or in an open container is. With the last knot untied, X CORD prints "It is only string now." and then "On the knotted cord you see a white knot, a grey knot, and a black knot." The Forms Office, whose prose already has the counter bell in it, adds "On the counter you see a counter bell.", and the open case lists its three dials. In a scratch copy `unlisted` beside `scenery` changed nothing. `concealed` took the knot off the list, and then UNTIE GREY KNOT gave "You can't see any grey knot here." I found no way to have a part that can be examined and is not listed.
- Final form: e038-the-weather-guild.story:1084
```chord
create the white knot
  a thing, singular, scenery, wind-knot
  on the knotted cord
```
- Cost: the cord contradicts itself from the first knot to the end of the game
- Changed the puzzle: no

### F34 — The storm laughs before it has cheered up
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: a manner `beat` on a topic row that changes the state it reads
- Found by: reader
- Wanted: While the storm sulks it speaks flatly. It laughs once it is gleeful again.
- First attempt:
```chord
  about "what it has been doing", "party", "wedding", "long hallow", "fun", "its day":
    phrase storm-cheers-up when the storm is sulky
    ...
    change the storm to gleeful when the storm is sulky
```
- What happened: (From the story.) The beat is chosen by the state after the row has run, and printed before the row's words. Asked about the party while it is sulky, the storm gives "Something large falls over at the other end, and it laughs." and only then "It is trying to go on sulking and cannot." The other way about, telling a gleeful storm of Long Fallow prints no beat, because by then it is homesick. The guide does not say when the mood is read.
- Final form: e038-the-weather-guild.story:1192
```chord
define manner for the storm
  when the storm is gleeful:
    beat "Something large falls over at the other end, and it laughs."
    beat "Rain goes past the horn sideways."
  when the storm is sulky:
    voice flat
end manner
```
- Cost: none in the code: the turn on which the mood changes reads in the wrong order
- Changed the puzzle: no

### F35 — Four traits, each worn by one thing
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: `on the player <story verb>` in a thing's own block
- Found by: reader
- Wanted: What Hale does when he is praised or scolded is written with Hale.
- First attempt:
```chord
  on the player praising
    phrase hale-thaws when Hale is offended
```
- What happened: (The line the intent suggests, tried in a scratch copy inside `create Hale`.) `analysis.story-action-on-clause`: "`on the player praising` in `Hale`'s block would never run: `praising` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause." The message is clear, and the primer says a trait with one carrier is normal. The same clause for a standard verb goes in the block, as `giving the recall form` does. So `proud`, `scolded-easily`, `rain-burning` and `warmable` each exist for one thing, and their bodies name Hale, the storm and the rain jar outright.
- Final form: e038-the-weather-guild.story:941
```chord
define trait proud
  on the player praising
    phrase hale-thaws when Hale is offended
    phrase hale-agrees when Hale is not offended
    change Hale to guarded when Hale is offended
  end on
```
- Cost: four traits that no second thing uses, and Hale's behaviour in two places
- Changed the puzzle: no

### F36 — Said to his face, or asked about: the same offence twice
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: a topic row and a clause with the same body
- Found by: reader
- Wanted: If you tell Hale it was his mistake, he takes offence. If you flatter him, he thaws. Both hold however the player puts it.
- First attempt:
```chord
  about "mistake", "his mistake", "error":
    the player scolds Hale
```
- What happened: (The line the intent suggests, not compiled; the guide says an acting statement's actor is never the player.) A topic row and a clause cannot share a body, and neither can call the other. SCOLD HALE and ASK HALE ABOUT MISTAKE are written out separately, and so are PRAISE HALE and ASK HALE ABOUT LETTERS, three lines each. The storm's scolding is written twice as well, at 1181 and 1240.
- Final form: e038-the-weather-guild.story:966
```chord
  about "mistake", "his mistake", "error", "dials", "who set the dials", "spectacles", "wrong address", "address":
    change Hale to offended
    phrase hale-takes-offence
```
- Cost: three reactions written twice, to be kept alike by hand
- Changed the puzzle: no

### F37 — What the black knot does, one condition to a line
- Kind: two-ways
- Topic: flow/select-on-a-value
- Construct: `when` on every line, or `select on` a state
- Found by: reader
- Wanted: The knot does one thing for each state of the cord.
- First attempt:
```chord
    phrase knot-is-out when the knotted cord is spent
    phrase winds-snap-back when the knotted cord is bound or the knotted cord is softened
```
- What happened: (From the story, the same lines as the final form.) The cord's state is tested seven times in six lines. In a scratch copy `select on the knotted cord's state`, with an arm for each state, played the whole script the same. It is on the guide page `flow/select-on-a-value`. Neither that page nor the one on the `when` suffix says when to prefer which.
- Final form: e038-the-weather-guild.story:1127
```chord
  after the player loosening
    phrase knot-is-out when the knotted cord is spent
    phrase winds-snap-back when the knotted cord is bound or the knotted cord is softened
    phrase black-goes when the knotted cord is steadied
    phrase road-while-lit when the knotted cord is steadied and the beacon is lit
    change the knotted cord to bound when the knotted cord is softened
    change the knotted cord to spent when the knotted cord is steadied
  end after
```
- Cost: a list of conditions where the intent has a list of cases
- Changed the puzzle: no

### F38 — One ending, written out twice
- Kind: two-ways
- Topic: behavior/the-statements
- Construct: `win` with a phrase, or `phrase` and then `win`
- Found by: reader
- Wanted: The story has one ending. Its first paragraph depends on whether you are in the tower.
- First attempt:
```chord
    win storm-delivered when the player is in the Beacon Tower
    win storm-delivered-below when the player is not in the Beacon Tower
```
- What happened: (From the compile log, compile 1, and never changed.) Both phrases end with the same paragraph, "By evening there is a slip in the message pipe", copied whole. In a scratch copy two `phrase` lines with those conditions, followed by one `win storm-received` holding the shared paragraph, printed the ending in the right order. The guide says that `win` may speak a phrase, and does not say that a `phrase` before it in the same clause is printed too.
- Final form: e038-the-weather-guild.story:14
```chord
  on every turn while storm-can-come
    win storm-delivered when the player is in the Beacon Tower
    win storm-delivered-below when the player is not in the Beacon Tower
  end on
```
- Cost: a paragraph copied, and one ending counted as two
- Changed the puzzle: no

### F39 — "There is no free hand there"
- Kind: two-ways
- Topic: vocabulary/define-trait
- Construct: naming the person in a trait's refusal
- Found by: reader
- Wanted: Bessamy has no free hand to take it, or Osk has none.
- First attempt:
```chord
  no-hands-free:
    That is kindly meant, but there is no free hand there to take it, and you may want it yourself.
```
- What happened: (From the compile log, compile 15.) The sentence goes round the person, though four people share it. In a scratch copy "but {the recipient} has no free hand to take it" printed "but Osk has no free hand to take it", and "but Bessamy has". The page on traits shows `{the item}` in a trait's phrase, and the page on `define action` lists `recipient` among the standard slot names, but neither says that a clause on giving may use it.
- Final form: e038-the-weather-guild.story:1319
```chord
  no-hands-free:
    That is kindly meant, but there is no free hand there to take it, and you may want it yourself.
```
- Cost: a vague sentence where a name was wanted
- Changed the puzzle: no

### F40 — "the mistake" and "mistake" are one topic
- Kind: diagnostic-misled
- Topic: behavior/topic-tables
- Construct: an article in a quoted topic
- Found by: reader
- Wanted: The row answers whether or not the player types the article.
- First attempt:
```chord
  about "mistake", "the mistake", "his mistake", "the error", "error", "the dials", "dials", "who set the dials", "spectacles", "wrong address", "the address":
```
- What happened: (From the compile log, compile 2.) `analysis.duplicate-topic`, 37 times in one compile: "'the mistake' is already declared in this table (line 820) — aliases included, a topic answers in one place." The line it names is the line itself, and it does not say that the article is dropped, so the two spellings look different to the author. The primer says so in its section on topics. The guide says only "normalized whole-topic equality", and its own example writes "the folly".
- Final form: e038-the-weather-guild.story:966
```chord
  about "mistake", "his mistake", "error", "dials", "who set the dials", "spectacles", "wrong address", "address":
```
- Cost: none in the finished code
- Changed the puzzle: no

### F41 — Hale does not respond
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: TALK TO after ASK
- Found by: reader
- Known: K21
- First attempt:
```chord
> ask hale about dials
> talk to hale
```
- What happened: (Scratch copy: the player asks before greeting him.) "Hale doesn't respond." His opening speech, which sets the player's task, is not heard.
- Final form: e038-the-weather-guild.story:954
```chord
define greetings for Hale
  first time:
    phrase hale-hello
  on return:
    phrase hale-again
end greetings
```
