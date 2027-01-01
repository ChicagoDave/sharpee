# Friction log: e068-breadfruit-and-radio

### F1 — Talking on the telephone to someone who is not in the room
- Kind: cannot-be-said
- Topic: characters-and-conversation/conversation-threads
- Construct: talk to a person at a distance
- Found by: writer
- Wanted: The announcer answers the telephone and talks to Granny Fetu, who is on her veranda. On the hill she remembers what was said.
- First attempt:
```chord
  on the player asking while the telephone is engaged

> ask fetu about the news
```
- What happened: It compiles, but the clause is never reached. While she is on her veranda, every line to her from the Studio answers "You can't see any such thing." An exit marked `audible` carries a voice, but there is no way to say that two places are joined by a telephone, or that a person may be spoken to from elsewhere. A second person called "the voice" would have her own memory, and the thread would begin again on the hill.
- Final form: verbs.chord:63
```chord
  move Granny Fetu to the Studio
  change the telephone to engaged
  phrase fetu-picks-up
```
- Cost: She is really in the Studio while she is on the line. She is scenery so that the room does not list her, her description has two versions, showing her a paper has to be refused by hand, and two clauses send her home (hanging up and walking away). Her veranda has to announce her with `phrase detail`.
- Changed the puzzle: no

### F2 — A topic she has just been asked about
- Kind: wrong-silently
- Topic: characters-and-conversation/topic-recency
- Construct: fresh, recent, stale after asking
- Found by: writer
- Wanted: If you ask Granny Fetu again about what she has just told you, she says so. If you ask much later, she tells it again gladly.
- First attempt:
```chord
  about "the hiss", "the station", "the radio":
    phrase fetu-just-said when the-hiss is fresh
    phrase fetu-on-hiss when not the-hiss is fresh
```
- What happened: It compiled, and she told it in full every time. Scratch story, three facts. (1) With no `knows` line for the topic, `fresh`, `recent` and `stale` are all false for ever, although `was discussed` turns true. (2) With `knows goat, told`, the first question already finds it fresh, before anybody has raised it; the second and third find it recent; a topic asked about for the first time on turn 7 is recent, and by turn 9 a topic is stale. (3) Asking again does not make it fresh again. So the words count from when the person learned the thing, and not from when it last came up, which is what the guide page says they mean.
- Final form: people/fetu.chord:44
```chord
define timer told-of-the-hiss for Granny Fetu
  just-said
  still-warm
  cooling
  half-forgotten
end timer

define condition hiss-just-told: Granny Fetu's told-of-the-hiss has started and not Granny Fetu's told-of-the-hiss has expired
```
- Cost: A timer with four invented turn names and a condition, for each topic. Only the hiss has one, so the intent is kept for one topic and not for the others.
- Changed the puzzle: no

### F3 — The same arrival rule for five rooms on the water
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: after entering in a trait on a room
- Found by: writer
- Wanted: Whenever the player comes to a room on the water, the canoe is there too.
- First attempt:
```chord
define trait on-the-water
  after the player entering
    move the canoe here
  end after
end trait
```
- What happened: It compiled, and EXAMINE CANOE in the next room answered "You can't see any such thing." In a scratch story a `phrase` in the clause never printed, with `after the player entering` or with `on the player entering`. The same clause written in the room's own block runs. `on every turn` in the same trait runs. Smallest change that shows it: move the clause out of the trait into the room.
- Final form: regions/lagoon.chord:3
```chord
define trait on-the-water
  on every turn while the player is in it
    move the canoe to it
  end on
end trait
```
- Cost: It says "every turn, put the canoe here", which is not what I mean.
- Changed the puzzle: no

### F4 — The hum plays from the first moment
- Kind: wrong-silently
- Topic: world/sound-music-and-images
- Construct: play ambient before the game starts
- Found by: writer
- Wanted: The station's hum plays under everything from the start.
- First attempt:
```chord
before the game starts
  change the player to the announcer
  play ambient station-hum in station-bed
end before
```
- What happened: It is gate-clean, and nothing plays. Scratch story, with a claim on the page's channel: at the opening and again after the first command, `Channel "ambient:station-bed" said nothing this turn`. The same statement in a turn's clause fills the channel, and it stays filled on later turns. In `when the game starts` it is refused: "cannot go in a `when the game starts` block. The block holds only the opening's routines".
- Final form: e068-breadfruit-and-radio.story:14
```chord
  on every turn, once
    play ambient station-hum in station-bed
  end on
```
- Cost: The prologue and the first look are silent, and the hum begins after the first command.
- Changed the puzzle: no

### F5 — Taking one beach off the map
- Kind: cannot-be-said
- Topic: world/sound-music-and-images
- Construct: hide a named image layer
- Found by: writer
- Wanted: When the stakes come out of a beach, its layer goes from the map.
- First attempt:
```chord
    hide image in turtle-layer
```
- What happened: "error [parse.media] Unexpected trailing text: `in`." An ambient bed can be stopped by name, and an image can be shown in a layer by name, but `hide image` takes no layer. Bare `hide image` empties only the main picture. Scratch story: after it, `image:main` is null and `image:turtle-layer` still holds the stakes. The guide's table lists `hide image` and does not say that a named layer cannot be hidden.
- Final form: regions/shore.chord:61
```chord
    show image clear-sheet in turtle-layer
```
- Cost: An extra picture that is entirely transparent.
- Changed the puzzle: no

### F6 — The same stakes on three beaches
- Kind: said-awkwardly
- Topic: world/sound-music-and-images
- Construct: image layer as a trait field
- Found by: writer
- Wanted: Stakes are one sort of thing. Pull them, and their beach is free and their layer goes.
- First attempt:
```chord
define trait staked
  data
    sheet: layer

  on the player pulling
    show image clear-sheet in its sheet
  end on
end trait
```
- What happened: "error [parse.trait-field-type] Expected a field type: entity, number, name, or `one of …`." and "error [parse.media] Unexpected trailing text: `sheet`." A layer or an image has to be written out as a word, so the clause cannot be shared.
- Final form: regions/shore.chord:58
```chord
  on the player pulling, taking
    change Turtle Beach to free
    move the turtle stakes offstage
    show image clear-sheet in turtle-layer
    phrase stakes-up
  end on
```
- Cost: The clause is written three times, the staking step three times, and the ending needs three more lines.
- Changed the puzzle: no

### F7 — A misspelt theme
- Kind: wrong-silently
- Topic: world/the-story-header
- Construct: theme and template names are not checked
- Found by: writer
- Wanted: To choose a theme and a page template, and be told if there is none of that name.
- First attempt:
```chord
  theme: papre
  template: nonsense
```
- What happened: Scratch story: gate-clean, with no warning. Every other header field I tried is checked: `auto-assertion: location-and-inventory` and `publish-source: maybe` are both errors that list the right words. The guide gives the two fields one table row and names no theme and no template, so I found `paper` by looking in the theme folder. I never saw the page, because I was told not to build.
- Final form: e068-breadfruit-and-radio.story:9
```chord
  theme: paper
  template: browser
```
- Cost: I cannot say from the text whether `browser` is right.
- Changed the puzzle: no

### F8 — A new test claims where you are and what you carry
- Kind: cannot-be-said
- Topic: tooling/sharpee-test
- Construct: auto-assertion policies
- Found by: writer
- Wanted: A newly recorded test claims by itself where the player is and what they are carrying.
- First attempt:
```chord
  auto-assertion: location-and-inventory
```
- What happened: "error [parse.header-field-bad-value] `auto-assertion:` takes `all-emitted-text`, `room-description` or `room-name-and-description`, got `location-and-inventory`. Omit the field for "let me decide"." All three claim text; none claims a fact about the world. The last sentence also disagrees with the guide, which says that leaving the field out gives `room-name-and-description`.
- Final form: e068-breadfruit-and-radio.story:12
```chord
  auto-assertion: room-description
```
- Cost: The recorded claim is about words, and will break when the prose is edited.
- Changed the puzzle: no

### F9 — A test for the dial
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: claim on a channel that carries a number
- Found by: writer
- Wanted: A card claims that the dial reads 60 after the wheel is turned.
- First attempt:
```chord
"channels": [{ "id": "signal-dial", "is": 60 }]
```
- What happened: The tree refuses the number: "'…assertions.channels[0].is' must be a string". With "60" the card fails: "Channel "signal-dial" carries a number (60), but the assertion compares it to a string — write is 60 to compare like with like". What the second message tells you to write is what the first refuses. So a dial's value cannot be claimed by `is`. The failure message did show me that the dial works.
- Final form: e068-breadfruit-and-radio.story:43
```chord
define channel signal-dial
  mode replace
  return strength from signal-changed
end channel
```
- Cost: The value is seen only in a failing message in a scratch copy: 30, 60, 95, then 60 and 30 past the peak.
- Changed the puzzle: no

### F10 — Every hour the telephone rings
- Kind: wrong-silently
- Topic: flow/timers
- Construct: every N turns
- Found by: writer
- Wanted: The telephone rings every hour.
- First attempt:
```chord
  every 12 turns
    phrase telephone-rings
```
- What happened: In a thing's block, after its description, this compiles without a word and becomes part of the description. Scratch story, EXAMINE WHEEL: "A wheel. every 2 turns phrase turned". With an `end` line it is at last an error, but about the end line only: "Unrecognized line in `create` block: `end on`." `on every 2 turns` gives "`on every` names no actor". There is no such form. A timer would need fourteen named turns.
- Final form: regions/station.chord:81
```chord
  on every turn while the telephone is quiet
    raise the telephone's minutes by 1
    change the telephone to ringing when the telephone's minutes is at least 14
  end on
```
- Cost: A counter, a second clause that counts how long it has been ringing, and three places that set the counter back to 0.
- Changed the puzzle: no

### F11 — The transmitter is warm
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: read a machine's state in a condition
- Found by: writer
- Wanted: The transmitter looks and sounds different when it is cold, warming, warm and on the air.
- First attempt:
```chord
    phrase transmitter-hums when transmitter-works is warm
```
- What happened: Scratch story: "error [analysis.unknown-entity] No entity named `works`." and "`warm` is not a state or a known trait — did you mean `wary`?." A machine's state can be seen by nobody outside the machine. The guide page does not say so.
- Final form: regions/lagoon.chord:254
```chord
  state warm
    on enter
      change the transmitter to warm
      phrase valves-warm
    end on
```
- Cost: The same states are listed twice, on the machine and on the cabinet, and each state of the machine has to copy itself across. An `=` line in a test can read only the copy.
- Changed the puzzle: no

### F12 — Any other way, you touch coral
- Kind: said-awkwardly
- Topic: world/exits-and-blocked-exits
- Construct: every other exit
- Found by: writer
- Wanted: From each passage there is one right way. Any other way scrapes on coral and you drift back to the Inner Lagoon.
- First attempt:
```chord
  every other way to the Coral Heads, one-way: scraped
```
- What happened: No form for the ways not listed. My line is read as a list of traits (scratch story): "Trait `every other way to the yard` is not declared". A blocked exit prints a line and leaves you where you are, and no exit both prints a line and takes you somewhere else.
- Final form: regions/lagoon.chord:12
```chord
  exits, one-way: north to the Coral Heads, west to the Coral Heads, northeast to the Coral Heads, northwest to the Coral Heads, southeast to the Coral Heads, southwest to the Coral Heads
```
- Cost: A room that nobody stays in, whose name and description print each time ("Coral Heads. Coral, everywhere."), and six exits written out in each of three rooms.
- Changed the puzzle: no

### F13 — Tomasi comes with you once he knows the part
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: follower while a condition holds
- Found by: writer
- Wanted: When you have worked out the fault, he follows you to the island, but not up the mast.
- First attempt:
```chord
  a person, proper, follower while tomasi-comes-along
```
- What happened: "error [analysis.conditional-composition-unsupported] Conditional composition isn't supported for `follower` — move the condition inside the trait (`on the player <action>` clauses can test it) or split the behavior." It is a platform word, so I have no trait to move anything into. The guide says "A trait can be conditional" and gives no list of those that can. `scenery while …` is refused in the same way (scratch story).
- Final form: e068-breadfruit-and-radio.story:17
```chord
  on every turn while tomasi-comes-along and not Tomasi is here
    move Tomasi here
    phrase tomasi-catches-up
  end on
```
- Cost: The follower is written again by hand, and it has to be in the story header, far from Tomasi, for his line to print.
- Changed the puzzle: no

### F14 — In Canoe Beach
- Kind: diagnostic-misled
- Topic: world/placing-and-wearing
- Construct: placement needs the article
- Found by: writer
- Wanted: The canoe is in Canoe Beach, which is a name and has no "the".
- First attempt:
```chord
  in Canoe Beach
```
- What happened: "error [analysis.trait-not-declared] Trait `in canoe beach` is not declared (`define trait in canoe beach`) and is not a v1 adjective." It took the line for a trait word and offered to have me declare a trait of that name. The missing article is the whole trouble. `move … to Turtle Beach` and `north to Toa Landing` do without it.
- Final form: regions/shore.chord:49
```chord
  in the Canoe Beach
```
- Cost: "in the Granny Fetu's Veranda" is not English.
- Changed the puzzle: no

### F15 — Not ready to go on the air
- Kind: said-awkwardly
- Topic: behavior/requirements
- Construct: a requirement on a named condition
- Found by: writer
- Wanted: You cannot broadcast until something hangs on every peg.
- First attempt:
```chord
  refuse when not ready-to-go: pegs-not-full
```
- What happened: "error [analysis.negated-requirement] State requirements positively — `refuse when not …` is not a form. Write `<subject> must <predicate>: <phrase-key>` for the requirement". A named condition has no subject, so the advice cannot be followed: `ready-to-go must be true` is "Unknown statement". The way round is to define the opposite condition and refuse on that, which is the same negation in another place.
- Final form: verbs.chord:220
```chord
define condition peg-still-bare: it is a programme and not it is in the first peg and not it is in the second peg and not it is in the third peg and not it is in the last peg
```
- Cost: An empty trait to name the four things, and a condition that is all "not".
- Changed the puzzle: no

### F16 — Compare the paper with the book, or the book with the paper
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: an action that is the same both ways round
- Found by: writer
- Wanted: Comparing two things means the same whichever is named first.
- First attempt:
```chord
define trait signed-paper
  on the player comparing
    phrase paper-against-book when the other is a the-family-record
  end on
end trait
```
- What happened: Only the first noun's trait answers. Scratch story, with the trait on the paper alone: COMPARE GREEN PAPER WITH LEDGER prints "A match.", and COMPARE LEDGER WITH GREEN PAPER prints the action's own refusal. Here that would have told the player that the two have nothing to say to each other, which is untrue. There is no way to give one rule to a pair.
- Final form: verbs.chord:17
```chord
define trait the-family-record
  on the player comparing
    phrase paper-against-book when the other is a signed-paper
    change it to telling when the other is a signed-paper
    phrase compare-nothing when not the other is a signed-paper
  end on
end trait
```
- Cost: Every match is written twice, and three of the four traits exist only to name one thing each, because an action may not ask which thing was named.
- Changed the puzzle: no

### F17 — Comparing with something that is not here
- Kind: platform-defect
- Topic: vocabulary/define-action
- Construct: out-of-scope noun in a two-noun story action
- Found by: writer
- Wanted: If one of the two is not here, the game says which.
- First attempt:
```chord
    compare the item with the other
```
- What happened: Scratch story, with the green paper in another room: COMPARE GREEN PAPER WITH LEDGER gives "You can't see any green paper with ledger here." The whole tail of the command is read as one name. The other way about it is right: "You can't see any green paper here."
- Final form: verbs.chord:43
```chord
  grammar
    compare the item with the other
    compare the item to the other
    check the item against the other
```
- Cost: A bad sentence that I cannot reach.
- Changed the puzzle: no

### F18 — A notebook taken by its owner's name
- Kind: platform-defect
- Topic: world/people
- Construct: proper name in the first-taking line
- Found by: writer
- Wanted: The notebook is called "Tomasi's notebook", and is never "the Tomasi's notebook".
- First attempt:
```chord
create Tomasi's notebook
  a thing, singular, proper
```
- What happened: The room's list of things respects `proper`. Scratch story, READ NOTEBOOK: "(first taking the Tomasi's notebook)".
- Final form: regions/station.chord:178
```chord
create Tomasi's notebook aka notebook
  a thing, singular, proper
```
- Cost: None now, because READ is a form of EXAMINE in this story and takes nothing.
- Changed the puzzle: no

### F19 — Reading a card that is described
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: readable without text
- Found by: writer
- Wanted: The card, the papers and the lease can be read, and the words are in their descriptions.
- First attempt:
```chord
  a thing, singular, readable, scenery
```
- What happened: It compiled. READ CARD gave "The instruction card reads:" and then nothing. `readable` with no `with text "…"` prints an empty reading and no warning. The text form takes one quoted string with no way to write a quotation mark in it, and these papers are full of quotation marks.
- Final form: verbs.chord:144
```chord
extend action examining
  grammar
    read the target
```
- Cost: `readable` is gone from every paper, and the one extension covers them all. It is better than what I first wrote, but nothing led me to it except the guide page on `extend action`.
- Changed the puzzle: no

### F20 — The state of the hiss before it is understood
- Kind: said-awkwardly
- Topic: world/states
- Construct: a state for a thing not yet known
- Found by: writer
- Wanted: The story needs to know whether the player has told Tomasi the right part.
- First attempt:
```chord
  states: unexplained, explained
```
- What happened: "error [analysis.negated-state] `unexplained` names the absence of `explained`, not a condition of hiss." The puzzle is exactly that absence. It could not go on Tomasi either: he has one list of states, which is about his shame, and a man can be eased before the fault is found. In my first version, kindness about the mast made him follow me without the clamp.
- Final form: regions/station.chord:62
```chord
  states: mysterious, explained
```
- Cost: The fact is kept on a piece of scenery called "the hiss".
- Changed the puzzle: no

### F21 — The clamp goes on, and the test puts it in
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: derived test for putting on a supporter
- Found by: writer
- Wanted: The clause for putting the clamp on the feeder is tested by itself.
- First attempt:
```chord
  after the player putting the brass clamp
    change the aerial feeder to clamped
    phrase clamp-goes-on
  end after
```
- What happened: The derived test types "put brass clamp in aerial feeder" and fails: "the standard action refused first: if.action.inserting.not_container". The feeder is a supporter, and in play PUT or FIT CLAMP ON FEEDER works. Accepted.
- Final form: regions/lagoon.chord:225
```chord
  after the player putting the brass clamp
    change the aerial feeder to clamped
    phrase clamp-goes-on
  end after
```
- Cost: One accepted failure.
- Changed the puzzle: no

### F22 — Signing a paper that somebody else is carrying
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: derived test for a carried thing
- Found by: writer
- Wanted: The clause for signing the lease is tested by itself.
- First attempt:
```chord
  on the player signing
    lose station-signed-away
  end on
```
- What happened: The derived test puts the player beside Mr Sterling, who still has the paper, and types "sign station paper": "parse failure: Parse failed: SCOPE_VIOLATION". It does not give the paper to the player first. In play it works once he has handed it over. Accepted.
- Final form: verbs.chord:34
```chord
define trait signable
  on the player signing
    lose station-signed-away
  end on
end trait
```
- Cost: One accepted failure.
- Changed the puzzle: no

### F23 — Offering the gift only to someone who has not got it
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: then asks with when
- Found by: writer
- Wanted: When the microphone comes up, he offers it again, unless you have it.
- First attempt:
```chord
    then asks the-gift when not the player has the chrome microphone
```
- What happened: "error [parse.then-exchange] Expected an exchange key after `then asks` — a single kebab-case word naming a `define exchange` of the same owner." The key is right; it is the `when` that is refused, and the message does not mention it.
- Final form: people/sterling.chord:43
```chord
  answer "yes", "thank you", "please":
    phrase sterling-proud when the player has the chrome microphone
    phrase sterling-gives when not the player has the chrome microphone
    move the chrome microphone to the player
```
- Cost: He asks a question he knows the answer to, and the answer has to sort it out.
- Changed the puzzle: no

### F24 — Losing face in front of the wharf
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: make a face-act happen
- Found by: writer
- Wanted: If you accuse Mr Sterling with nothing to show, you lose a little face. If you show him the proof, he is caught lying in front of people, and they know it.
- First attempt:
```chord
    Mr Sterling is caught lying
```
- What happened: "error [parse.unknown-statement] Unknown statement" (scratch story). The guide lists the face-acts, calls them "observable events rather than declarations", and never shows how one happens. I found no statement that makes one, for him or for the player.
- Final form: people/sterling.chord:23
```chord
    phrase sterling-caught when case-made
    change Mr Sterling to caught when case-made
```
- Cost: A state of his own. Nobody who saw it knows it, and your own loss of face is one sentence of prose.
- Changed the puzzle: yes, bystanders do not treat him or you differently

### F25 — Tomasi's fright that wears off
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood to a word
- Found by: writer
- Known: K2
- First attempt:
```chord
  phrase detail while Tomasi is anxious:
    He jumps when the wind bangs the door.
```
- Final form: people/tomasi.chord:17
```chord
  phrase detail while Tomasi is ashamed:
    He jumps whenever the wind gusts.
```

### F26 — Moana's mood kept up by hand
- Kind: said-awkwardly
- Topic: characters-and-conversation/manner
- Construct: manner that follows a mood
- Found by: writer
- Known: K2
- First attempt:
```chord
  on every turn while Moana is here
    change mood to cool when the player has the chrome microphone
    change mood to content when transmitting and not the player has the chrome microphone
  end on
```
- Final form: people/moana.chord:20
```chord
  on every turn while Moana is here
    change mood to cool when the player has the chrome microphone
    change mood to anxious when silent and not the player has the chrome microphone
    change mood to content when not silent and not the player has the chrome microphone
  end on
```

### F27 — The signature that weighs on Tomasi
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  about "canoe beach":
    phrase tomasi-confesses when Tomasi is breaking
```
- Final form: people/tomasi.chord:101
```chord
define condition tomasi-ready-to-tell: Tomasi is eased or Tomasi is confessed or Tomasi is breaking
```

### F28 — Telling Tomasi about a part in the next room
- Kind: wrong-silently
- Topic: behavior/topic-tables
- Construct: topic row naming a thing that is not here
- Found by: writer
- Known: K4
- First attempt:
```chord
  about the brass clamp:
    phrase tomasi-takes-clamp
```
- Final form: people/tomasi.chord:77
```chord
  about "the clamp", "the brass clamp", "the loose clamp":
```

### F29 — Moana cool like suspicious
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: define mood like
- Found by: writer
- Known: K3
- First attempt:
```chord
define mood cool like suspicious
```
- Final form: people/moana.chord:3
```chord
define mood cool like suspicious, but darker
```

### F30 — Mr Sterling charms the wharf
- Kind: wrong-silently
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: active influence
- Found by: writer
- Known: K13
- First attempt:
```chord
  influence charm, active, proximity
```
- Final form: people/sterling.chord:15
```chord
  influence charm, passive, proximity
```

### F31 — Which refusal comes first in a broadcast
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: order of must and refuse when
- Found by: writer
- Known: K47
- First attempt:
```chord
  the tuning wheel must be peak: air-too-weak
  refuse when any peg-still-bare: pegs-not-full
```
- Final form: verbs.chord:122
```chord
  refuse when signal is less than 95: air-too-weak
  refuse when any peg-still-bare: pegs-not-full
```

### F32 — Has he explained it or not
- Kind: diagnostic-misled
- Topic: behavior/the-when-suffix
- Construct: two topic lines for the two states of another thing
- Found by: writer
- Known: K16
- First attempt:
```chord
    phrase tomasi-already when the hiss is explained
    phrase tomasi-takes-clamp when the hiss is unexplained
```
- Final form: people/tomasi.chord:78
```chord
    phrase tomasi-already when the hiss is explained
    phrase tomasi-takes-clamp when not the hiss is explained
```

### F33 — What the story does not keep of the intent
- Kind: said-awkwardly
- Topic: reading
- Construct: a drift from the intent file
- Found by: writer
- Wanted: Eleven small things in the intent file, held against the code at the end.
- First attempt:
```chord
  about "the valve", "the spare valve", "the dead valve":
    phrase tomasi-not-valve
```
- What happened: These are my own design changes, not refusals by Chord, and I tried no other form for them. (1) Tomasi tells you to listen again and does not take you to the receiver. (2) Mr Sterling is annoyed about the stakes only if you ask him about them. (3) Turtle Beach gained a path northeast to the Rest House, so that he can walk his round. (4) Granny Fetu notices a repeated question only about the hiss. (5) Granny Fetu does not take up the story later "gladly" in different words: the words are the same. (6) The canoe is never anywhere but with you, so only the paddle is asked for. (7) After the player has crossed once, the reef is exactly as hard as it was. (8) The dial is sent nothing until the transmitter first comes on. (9) Nobody sees Moana leave; the player is on the other island and finds her in the Meeting House. (10) Mr Sterling does not notice that the folder has gone. (11) The person in the church tower is still in the Vestry when you go to look.
- Final form: people/tomasi.chord:83
```chord
  about "the valve", "the spare valve", "the dead valve":
    phrase tomasi-not-valve
```
- Cost: None to the puzzles.
- Changed the puzzle: no

### F34 — The log sheet in columns
- Kind: read-well
- Topic: vocabulary/define-phrase
- Construct: verbatim phrase
- Final form: regions/station.chord:258
```chord
define phrase log-columns, verbatim
  RADIO LAGOON     LOG SHEET     YESTERDAY

  TIME    CALLER         LINE        SUBJECT
  12.00   Granny Fetu    telephone   goat in church
```

### F35 — The transmitter warms up
- Kind: read-well
- Topic: flow/state-machines
- Construct: define machine with roles and guards
- Final form: regions/lagoon.chord:259
```chord
    when pulling the tension while the aerial feeder is clamped: running
    when pulling the tension while the aerial feeder is loose: tripped
```

### F36 — The right order for a broadcast
- Kind: read-well
- Topic: behavior/conditions
- Construct: define condition
- Final form: verbs.chord:142
```chord
define condition order-right: conch-first and granny-second and the folder is in the third peg and call-last
```

### F37 — The door Mr Sterling sits in front of
- Kind: read-well
- Topic: world/exits-and-blocked-exits
- Construct: is blocked while
- Final form: regions/village.chord:56
```chord
  east is blocked while Mr Sterling is in the Rest House Veranda: sterling-in-the-way
```

### F38 — Granny Fetu's three pieces of news
- Kind: read-well
- Topic: characters-and-conversation/conversation-threads
- Construct: define conversation
- Final form: people/fetu.chord:28
```chord
define conversation the-hourly-news for Granny Fetu, passive
  about "the news"
  beat:
    phrase fetu-beat-hiss
  beat:
    phrase fetu-beat-lagoon
```

### F39 — Three callers, one after another
- Kind: read-well
- Topic: flow/timers
- Construct: timer that speaks where a thing is
- Final form: verbs.chord:88
```chord
define timer sightings for the telephone
  granny-sees
    The standby set crackles, and the first caller is on.
```

### F40 — Throwing the lever
- Kind: read-well
- Topic: vocabulary/extend-action
- Construct: extend action
- Final form: verbs.chord:148
```chord
extend action pulling
  grammar
    throw the target
    haul the target
```

### F41 — Mr Sterling's round
- Kind: read-well
- Topic: world/kinds-traits-and-settings
- Construct: patrol with route
- Final form: people/sterling.chord:4
```chord
  a person, proper, very vain, cunning, patrol with route [the Rest House Veranda, the Wharf, the Rest House Veranda, Turtle Beach] and wait-turns 9 and announces-movement true
```

### F42 — A charm that stops when he is caught
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence while a condition holds
- Found by: reader
- Wanted: If you show Mr Sterling the proof, he stops smiling.
- First attempt:
```chord
  influence charm, passive, proximity while Mr Sterling is charming
```
- What happened: The intent suggests this line; the writer did not try it. Scratch copy: "error [parse.influence-header] Unexpected trailing text in the `influence` header: `while`." A condition on the phrase line, `phrase sterling-charms on witnessed when Mr Sterling is charming`, gives "error [parse.influence-phrase] Expected `on witnessed`, `on resisted`, or `on expired` after the phrase key." So the influence cannot be turned off by a state. In the scratch copy, after "Mr Sterling stops smiling. It takes years off his charm.", going west and east again prints "Mr Sterling asks after somebody's mother by name, and gets the name right." The guide page does not say that an influence takes no condition.
- Final form: people/sterling.chord:15
```chord
  influence charm, passive, proximity
    makes mood content
    phrase sterling-charms on witnessed
    phrase sterling-charm-resisted on resisted
  end influence
```
- Cost: He goes on charming people after he has been caught.
- Changed the puzzle: no

### F43 — Granny Fetu picks up where you left off
- Kind: said-awkwardly
- Topic: characters-and-conversation/conversation-threads
- Construct: on resuming takes the whole turn
- Found by: reader
- Wanted: When you answer the telephone she takes up the subject where the two of you left it.
- First attempt:
```chord
  on resuming:
    phrase fetu-resumes
  fetu-resumes:
    "Where was I?" says Granny Fetu.
```
- What happened: This is what the compile log shows up to compile 6. The resuming line is all she says on that turn, and the beat waits until the player asks again. At compile 7 the writer changed the words so that she tells the player to: "Where was I?" says Granny Fetu. "Yes. The news. Ask me again." Scratch copy with the `on resuming:` row taken out: the first question after the second call goes straight to "Second. The lagoon has lost its markers," so the row is what delays the news. The guide says the row is "how it is picked back up", and not that it stands in place of the next beat.
- Final form: people/fetu.chord:38
```chord
  on resuming:
    phrase fetu-resumes
```
- Cost: The player types the same question twice, and a person who is eager to talk has to ask for it.
- Changed the puzzle: no

### F44 — Asking for the news when it has all been told
- Kind: platform-defect
- Topic: characters-and-conversation/conversation-threads
- Construct: asking about a concluded conversation's topic
- Found by: reader
- Wanted: Granny Fetu has told you all the news, and says so if you ask again.
- First attempt:
```chord
  conclusion:
    phrase fetu-concludes
```
- What happened: The first attempt is the line the story has. Scratch copy, asking once more after "That is all the news,": 'Granny Fetu says, "I don't know anything about that."' She has just told it. The thread gives up its topic when it concludes, and the platform's answer for an unknown topic takes over. Way round, tried in the scratch copy: a topic row `about "the news":` with `phrase fetu-concludes when the-hourly-news is concluded`. It works, and the thread still answers before then.
- Final form: people/fetu.chord:40
```chord
  conclusion:
    phrase fetu-concludes
```
- Cost: A false sentence in the finished story, on a question the player is likely to repeat.
- Changed the puzzle: no

### F45 — Talking to Granny Fetu in the middle of a talk
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: second TALK TO while the talk is open
- Found by: reader
- Known: K21
- First attempt:
```chord
  on return:
    phrase fetu-again
```
- Final form: people/fetu.chord:24
```chord
  on return:
    phrase fetu-again
```

### F46 — The heaters that hum too soon
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: the platform's line for switching on
- Found by: reader
- Wanted: You switch on the heaters, wait until the transmitter hums, then throw the lever.
- First attempt:
```chord
  a thing, singular of heater switches, scenery, switchable
```
- What happened: SWITCH ON HEATERS prints "The heater switch hums to life." The card on the wall says "WAIT till she hums", so the platform's sentence gives the signal at once, and a player who believes it is answered with "BANG." A round switch does not hum. The line is a guess about the thing, made for every `switchable`. Scratch copy: an `on the player switching_on` clause with a phrase on the switch replaces it, and the machine still warms up.
- Final form: regions/lagoon.chord:126
```chord
  a thing, singular of heater switches, scenery, switchable
```
- Cost: The game gives a false clue to its own puzzle.
- Changed the puzzle: no

### F47 — The bang comes after the glow
- Kind: wrong-silently
- Topic: flow/state-machines
- Construct: machine's enter block and a timer on the same turn
- Found by: reader
- Wanted: If you throw the lever too early, the breaker trips.
- First attempt:
```chord
    when pulling the tension: tripped
```
- What happened: The timer speaks between the act and its result. Card `banged`: "You haul the red lever down." then "Behind the glass, one by one, the valves begin to glow." then "BANG. You jump. The breaker has thrown itself out, the glow dies". The state's `on enter` resets the timer, but the timer has already taken its step for the turn. The guide page says that an action's transition fires "in the same turn's output as the clause that made it succeed", and does not say that a timer's line can come in between.
- Final form: regions/lagoon.chord:262
```chord
  state tripped
    on enter
      play sound breaker-bang
      phrase breaker-trips
      reset the transmitter's warm-up
```
- Cost: The lever and the bang are cut apart by a line about something else.
- Changed the puzzle: no

### F48 — The same line of stakes on three beaches
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: phrase detail in a trait
- Found by: reader
- Wanted: A beach that is staked shows the stakes.
- First attempt:
```chord
define trait beachfront
  states, reversible: free, staked, saved

  phrase detail while it is staked:
    Red-topped stakes run across the sand in a line.
end trait
```
- What happened: The intent suggests this; the writer added the three copies at compile 6. Scratch copy: "error [parse.trait-section] Unrecognized line in `define trait`: `phrase detail while it is staked:` — expected data, states, score, phrases, or an `on`/`after` clause." A trait can own the state and cannot own what the state looks like. This is apart from F6, which is about naming a picture in a trait.
- Final form: regions/shore.chord:26
```chord
  phrase detail while Breadfruit Beach is staked:
    Red-topped stakes run across the sand in a line.
```
- Cost: The sentence is written three times, with only the beach's name changed.
- Changed the puzzle: no

### F49 — A broadcast in the wrong order
- Kind: two-ways
- Topic: vocabulary/define-action
- Construct: refuse when, or phrase with when on every line after it
- Found by: reader
- Wanted: In the wrong order something particular goes wrong, and you are told what. In the right order it works.
- First attempt:
```chord
  phrase air-no-conch when not conch-first
  phrase air-call-early when conch-first and not call-last
  phrase air-papers-early when conch-first and call-last and not granny-second
  change the story to heard when order-right
```
- What happened: This is the form from compile 1 onwards, and it works. But a `phrase` does not end the action, so each wrong order has to deny the ones above it, and every line of the success repeats `when order-right`. `refuse when` does end it, and the action already uses it for four other checks. Scratch copy: `refuse when conch-late: air-no-conch`, and two more like it, with the plain words for the opposites in `define condition`. Then no line after them needs a condition. The whole play script gave the same 68 passes. The define-action page documents `refuse when`, but nothing says that it is also the way to stop. A natural first line, `refuse when not conch-first`, is refused for its `not` (F15).
- Final form: verbs.chord:126
```chord
  phrase air-no-conch when not conch-first
  phrase air-call-early when conch-first and not call-last
  phrase air-papers-early when conch-first and call-last and not granny-second
  change the story to heard when order-right
  each beachfront-place
    change the match to saved when order-right
  end each
```
- Cost: `when order-right` six times, and a wrong order that has to know about the others.
- Changed the puzzle: no

### F50 — Start the broadcast
- Kind: diagnostic-misled
- Topic: vocabulary/define-action
- Construct: the article in a grammar line makes a slot
- Found by: reader
- Wanted: The player can type START THE BROADCAST.
- First attempt:
```chord
  grammar
    start the broadcast
```
- What happened: Compile 1: "error [analysis.repeats-standard-grammar] `start :broadcast` is already the standard `switching_on` grammar, so this action would take that command from it." The word `the` had turned "broadcast" into a slot. The message shows this only as a colon, which is not Chord, and its three suggestions are all about switching things on. The writer dropped the wording. Scratch copy: `start [the] broadcast` compiles and works. The define-action page says that optional words go in square brackets.
- Final form: verbs.chord:117
```chord
  grammar
    broadcast
    go on air
    go on the air
```
- Cost: START THE BROADCAST answers "You can't see any such thing."
- Changed the puzzle: no

### F51 — The needle stands at a number
- Kind: diagnostic-misled
- Topic: vocabulary/define-phrase
- Construct: number passed to a phrase with `with`
- Found by: reader
- Wanted: The meter shows the strength of the signal.
- First attempt:
```chord
    A round glass meter. The needle stands at {amount}.
```
- What happened: Compile 1: "error [analysis.unbound-marker] `{amount}` in phrase `meter-reads` is not a declared phrase." The value was passed on the line that speaks it, `phrase meter-reads with amount = signal`. The message does not say that a number needs `{number:amount}`. The only table of these forms is under "What an override may use", and it gives `{count}` and `{number:count}` as equals. The guide's own example of passing a number, `phrase tape-reading with girth = the pumpkin's tally`, does not show the phrase.
- Final form: regions/lagoon.chord:317
```chord
  meter-reads:
    A round glass meter. The needle stands at {number:amount}.
```
- Cost: None once the form is known.
- Changed the puzzle: no

### F52 — Words written where they are spoken
- Kind: diagnostic-misled
- Topic: behavior/the-statements
- Construct: phrase text under a clause with two verbs
- Found by: reader
- Wanted: The receipt book says its three lines when it is read or examined.
- First attempt:
```chord
  on the player reading, examining
    phrase receipt-lines
      Three entries, all paid for by MR STERLING, all collected yesterday.
```
- What happened: Compile 1: "error [analysis.duplicate-phrase] Phrase `receipt-book.receipt-lines` is declared twice in en-US." It is written once. Scratch copy: with one verb on the head the same lines compile, and with two (`pulling, examining`) the error comes back, so the clause is copied for each verb and its text with it. The message does not say so. The guide offers this form for "a phrase used in only one place".
- Final form: regions/village.chord:49
```chord
  on the player examining
    phrase receipt-lines
  end on
```
- Cost: The words are 150 lines away from the book, in the phrases block, though the clause now has one verb and no longer needs that.
- Changed the puzzle: no
