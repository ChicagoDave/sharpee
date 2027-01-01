# Friction log, e025-mail-ship-to-tristan

F1 to F10 were written before the first compile and finished afterwards. The rest were met on the way.

### F1 — Fore and aft are directions on a boat
- Kind: read-well
- Topic: vocabulary/extend-action
- Construct: means direction on an extended going
- Found by: writer
- Wanted: On the ketch the player goes fore, aft, port and starboard; ashore, by the compass.
- First attempt:
```chord
create the Side Deck
  a room
  fore to the Foredeck
  aft to the Cockpit
```
- What happened: ``Trait `fore to the forepeak` is not declared (`define trait fore to the forepeak`) and is not a v1 adjective.`` The rooms have to be joined by compass words, so the bow is always north. After that a `means direction` line under `extend action going` gave all four words in one place, for every room. No guide page shows `means` with a standard action's own direction; it was a guess that worked.
- Final form: e025-mail-ship-to-tristan.story:79
```chord
extend action going
  grammar
    fore or forward
      means direction north
    port
      means direction west
```
- Cost: the map is written north and south, and the words live somewhere else
- Changed the puzzle: no

### F2 — She will not come about until she is trimmed
- Kind: said-awkwardly
- Topic: world/sailing
- Construct: refuse one sailing command, not all of them
- Found by: writer
- Wanted: COME ABOUT is the sailing command; the ketch refuses it while she is out of trim or nobody is at the jib. She opens the story already under way.
- First attempt:
```chord
create the Constant Ellen
  a vehicle, singular, proper
  commands: naval

  on the player coming about
    refuse when head-heavy: misses-stays
    Hal must be in the Foredeck: nobody-at-the-jib
  end on
```
- What happened: `come about`, `starboard 225` and `ahead` are all one action, `steering`, and a clause cannot tell which was typed. In a scratch story `on the player steering` with the refusal answered every one of them with "She misses stays." Also, under `drive: player` the story cannot open with the ship moving: "`start` is not a statement of `Constant Ellen`, `movement: open` under `drive: player`." So the ketch became `drive: control`, the player lost the helm except for this one order, and the platform's own words had to be removed before mine would compile: "`come about` is already the standard `steering` grammar, so this action would take that command from it."
- Final form: e025-mail-ship-to-tristan.story:112
```chord
remove from action steering
  come about

define action tacking
  grammar
    come or go or put about
  refuse when head-heavy: misses-stays
  refuse when bow-light: falls-off
  refuse when Hal is not in the Foredeck: nobody-at-the-jib
  send the Constant Ellen to the Anchorage
```
- Cost: the `naval` commands, and with them the player's freedom to sail her
- Changed the puzzle: yes; the player gives one order, and the story steers

### F3 — One bag forward and two aft
- Kind: said-awkwardly
- Topic: vocabulary/define-condition
- Construct: exactly two of a set
- Found by: writer
- Wanted: She is in trim when exactly one mailbag is in the Forepeak and two are in the Lazarette.
- First attempt:
```chord
define condition in-trim: exactly one forward-bag and exactly two after-bag
```
- What happened: "Expected a predicate (is, has, holds, wears) after the subject." and "No entity named `exactly one forward-bag and exactly two after-bag`." There is `any` and `no`, and nothing between them. With three bags the cases can be written out, each naming every bag.
- Final form: e025-mail-ship-to-tristan.story:70
```chord
define condition canvas-forward: the canvas bag is in the Forepeak and the leather bag is in the Lazarette and the tarred bag is in the Lazarette
define condition leather-forward: the leather bag is in the Forepeak and the canvas bag is in the Lazarette and the tarred bag is in the Lazarette
define condition tarred-forward: the tarred bag is in the Forepeak and the canvas bag is in the Lazarette and the leather bag is in the Lazarette
define condition in-trim: canvas-forward or leather-forward or tarred-forward
```
- Cost: a condition for each bag, naming every other bag
- Changed the puzzle: no

### F4 — A clock that reads like a clock
- Kind: diagnostic-misled
- Topic: vocabulary/define-phrase
- Construct: a counter in a phrase
- Found by: writer
- Wanted: The chronometer moves on five minutes a turn and reads 14:05.
- First attempt:
```chord
    phrase clock-reads with hours = the hours and minutes = the minutes

  clock-reads:
    The hands stand at {hours}:{minutes}.
```
- What happened: "`{hours}` in phrase `clock-reads` is not a declared phrase." The value was passed on the line above, as the guide shows, so the message sends one looking at the `with`. What it wants is `{number:hours}`. A scratch story with one counter and one marker shows the same: `{h}` fails, `{number:h}` and `{verbatim:h}` work. The guide says so only in the table for overrides. Then five past prints as "15:5", because nothing pads a number, so the clock speaks in words.
- Final form: e025-mail-ship-to-tristan.story:403
```chord
    phrase clock-reads with minutes = the minutes with hours = the hours when the minutes is more than 0

  clock-reads:
    The hands stand at {number:minutes} minutes past the hour of {number:hours}.
```
- Cost: a second phrase for the exact hour, and three failed compiles
- Changed the puzzle: no

### F5 — A person who is only a voice
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: unlisted person moved in and out
- Final form: e025-mail-ship-to-tristan.story:804
```chord
create the Cape operator aka operator, voice, cape
  a person, unlisted
  mood calm
  states: waiting, heard

  A voice, and a hiss behind it. You have never met.
```

### F6 — Has Penhallow heard about the beach?
- Kind: wrong-silently
- Topic: world/sound-music-and-images
- Construct: after hearing a line, while talking to someone else
- Found by: player
- Wanted: When Agnes tells you what the beach is, Penhallow, on the other bench, hears it too.
- First attempt:
```chord
  after hearing agnes-on-the-beach
    make Mr Penhallow know the-beach, told, certain
    phrase penhallow-overhears
  end after
```
- What happened: It read well and worked until the player had spoken to Penhallow first. Then Agnes said her whole speech in front of him and he learned nothing, and his next line was "It is one beach. I was never told that anybody minded about it." The guide does mention the case, in the middle of a paragraph: an answer "given while the player is still in a conversation with someone else" is missed. Here the someone else is the listener himself, so a player who has just talked to a person cannot be overheard by that person. When it did run, its phrase came out above the line he was reacting to: "On the other bench Mr Penhallow has stopped moving. He heard every word of that." and then "There's one beach," says Agnes Rook.
- Final form: e025-mail-ship-to-tristan.story:952
```chord
    make Mr Penhallow know the-beach, told, certain when Agnes Rook is not offended and Mr Penhallow is here
```
- Cost: what Penhallow hears is written in Agnes's topic table
- Changed the puzzle: no

### F7 — Conscience that builds as he listens
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  burdened by the-survey
    phrase penhallow-own-name when Mr Penhallow is breaking
```
- Final form: e025-mail-ship-to-tristan.story:998
```chord
  burdened by the-survey
  states: composed, shaken, owned-up, relieved
```

### F8 — Order Hal forward
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: an order to another person
- Found by: writer
- Wanted: The skipper gives the deckhand an order and he goes.
- First attempt:
```chord
  on the player ordering forward
    refuse when Hal is bristling: hal-too-proud
    Hal goes fore
  end on
```
- What happened: `hal, go forward` gives "I don't understand that." There is no form for speaking to somebody and telling them to act, although `Hal goes north` exists for the author. So it is a verb of the story's own with four wordings, a trait with one carrier, and a `move`, since "an `on` clause is deciding whether the triggering action happens, and cannot perform another."
- Final form: e025-mail-ship-to-tristan.story:131
```chord
define action ordering
  grammar
    send or order the crewman forward or fore
    tell the crewman to go forward or fore
  the crewman must be visible
  otherwise refuse not-crew
```
- Cost: a verb, a trait, and the wording a player is most likely to type
- Changed the puzzle: no

### F9 — A letter's own weight and postmark
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: trait speaks, thing overrides
- Final form: e025-mail-ship-to-tristan.story:634
```chord
define trait letter
  on the player weighing
    the player must reach the letter scale: needs-scale
    phrase weighs
  end on
```

### F10 — Two gestures to throw a letter away
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: refuse the first time only
- Found by: writer
- Wanted: The first THROW LETTER OVERBOARD asks if you are sure; the second does it.
- First attempt:
```chord
    first time
      refuse sure-of-that
    second time
      lose letter-drowned
```
- What happened: "Refusal inside a `first time` block — it never fires, because refusals are decided before any branch runs." The message is clear, but its advice, to move the refusal to the top, refuses every time. A refusal also cannot count, because nothing may run before it. So the warning is a success that does nothing, and a counter remembers it. The pouch in the Post Room needs the same again: the action goes through, and the pouch is moved back to the player.
- Final form: e025-mail-ship-to-tristan.story:782
```chord
  on the player jettisoning
    lose letter-drowned when the long envelope's second-thoughts is at least 1
    phrase sure-of-that when the long envelope's second-thoughts is 0
    raise the long envelope's second-thoughts by 1
  end on
```
- Cost: two counters that exist only to remember a question; the order of the three lines matters
- Changed the puzzle: no

### F11 — Which refusal comes first
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: must line above refuse when in an action
- Found by: writer
- Wanted: Calling the Cape from the deck says the radio is below; only at the set does the hour matter.
- First attempt:
```chord
define action calling
  the player must be in the Radio Nook: not-at-the-set
  the radio must be on: set-is-off
  refuse when cape-deaf: only-static
```
- What happened: On the Side Deck, with the set off, `call the cape` gave "You call, and call again. Nothing comes back but static." Every `refuse when` is tried before any `must`, whatever order they are written in. A scratch story with one of each, `must be in the Yard` above `refuse when loud`, prints "Too loud." in the Hall. The compiler asks for a `must` where a requirement is meant, so following its advice is what brings this on.
- Final form: e025-mail-ship-to-tristan.story:797
```chord
  refuse when the player is not in the Radio Nook: not-at-the-set
  refuse when the radio is off: set-is-off
  refuse when cape-deaf: only-static
```
- Cost: requirements written as prohibitions
- Changed the puzzle: no

### F12 — The operator who is short with you
- Kind: wrong-silently
- Topic: characters-and-conversation/topic-recency
- Construct: is fresh on a quoted topic
- Found by: writer
- Wanted: Ask the Cape the same thing twice running and the voice is short with you.
- First attempt:
```chord
  about "the letter", "letters", "the mail":
    refuse when the-letter is fresh: cape-said-that
```
- What happened: It compiled, and the second asking gave the whole speech again. In a scratch story a topic asked about twice running was not `fresh`, not `recent` and not `stale`, though `bed was discussed` was true of the same topic. The three words only read a topic the person knows: after `make Ann know the-price` it was fresh on the next turn and recent a few turns later. The guide says the opposite: "Recency lets a row care about *when* something last came up." Nothing warns that the name is no known topic. It is also only the first time: knowing it again does not make it fresh again.
- Final form: e025-mail-ship-to-tristan.story:813
```chord
    refuse when the-wire is fresh: cape-said-that
    refuse when the-wire is recent: cape-said-that
    make the Cape operator know the-wire, told, certain
```
- Cost: the operator is made to learn, on saying it, what the operator already knew
- Changed the puzzle: no

### F13 — A thing to read
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: readable without text
- Found by: writer
- Wanted: READ NOTICE gives the words on the notice.
- First attempt:
```chord
create the notice
  a thing, singular, scenery, readable
  in the Post Room

  LETTERS ARE DELIVERED WHEN THEY HAVE CROSSED THIS COUNTER.
```
- What happened: `read notice` printed "The notice reads:" and nothing after it. The primer lists `readable` as a bare word, and the compiler accepts it. The longer form, `readable with text "..."`, is only met in passing on the topic tables page.
- Final form: e025-mail-ship-to-tristan.story:1166
```chord
  on the player reading, examining
    phrase notice-says
  end on
```
- Cost: the same three lines on four things
- Changed the puzzle: no

### F14 — Keeping up with the skipper
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: seek the player, as a standing habit
- Found by: writer
- Wanted: Ashore, Agnes goes where you go. Aboard, she stays where she is.
- First attempt:
```chord
  a person, proper, follower while agnes-tags-along
```
- What happened: "Conditional composition isn't supported for `follower` — move the condition inside the trait". A `follower` has no inside for an author to write in, so I tried a goal, `seek the player`, active while both are ashore. She never moved: she was beside the player when it began, so it was done for good. Made active only while she is not here, she followed once and then stayed behind. A scratch story of three rooms and `active when Ann is not here` does the same: Ann comes to the Yard at once, does not come to the Lane after two turns, and later follows a turn late.
- Final form: e025-mail-ship-to-tristan.story:910
```chord
  on every turn while agnes-tags-along
    move Agnes Rook here
  end on
```
- Cost: she is put beside you, and does not walk
- Changed the puzzle: no

### F15 — Two lines he might react to
- Kind: diagnostic-misled
- Topic: characters-and-conversation/interruptions
- Construct: two after hearing clauses in one person
- Found by: writer
- Wanted: Agnes says her line one way or the other, and Penhallow reacts to either.
- First attempt:
```chord
  after hearing agnes-dock-road
    make Agnes Rook know the-dock-road
  end after

  after hearing agnes-dock-road-asked
    make Agnes Rook know the-dock-road
  end after
```
- What happened: "A `after hearing` clause is already declared on mr penhallow at line 946 — a second one would silently mask it. Merge the bodies". The two name different phrases, so there is nothing to merge. The guide's interruptions page says to do exactly this: "write an `after hearing` clause for each phrase she might use to say it." A person can hear one line in the whole story.
- Final form: e025-mail-ship-to-tristan.story:916
```chord
    say to the player:
      phrase agnes-dock-road-asked when Agnes Rook is asked
      phrase agnes-dock-road
    wait for Mr Penhallow is relieved
```
- Cost: the last step holds the goal open so that she does not say it again every time the envelope passes
- Changed the puzzle: no

### F16 — A state called angry
- Kind: diagnostic-misled
- Topic: characters-and-conversation/mood
- Construct: a declared state with a mood's name
- Found by: writer
- Wanted: Agnes is guarded, angry or softened, and says one thing for each.
- First attempt:
```chord
  states, reversible: guarded, angry, softened

    phrase agnes-too-angry when Agnes Rook is angry
    phrase agnes-snaps when Agnes Rook is guarded
```
- What happened: "`agnes-too-angry` (line 845) and `agnes-snaps` can both match the same state — response conditions must be provably exclusive." They are two states of one list. The word `angry` is also a mood, and it was the word that did it: with `offended` in its place the same rows compiled, and putting `angry` back into the finished story, in a scratch copy, brings the error back. Nothing says that a name is being read as a mood.
- Final form: e025-mail-ship-to-tristan.story:896
```chord
  states, reversible: guarded, offended, softened
```
- Cost: a word I had to avoid. The state is there at all because a mood drifts (K2)
- Changed the puzzle: no

### F17 — Give it to Ruth and to nobody else
- Kind: said-awkwardly
- Topic: behavior/what-a-clause-can-bind
- Construct: a refusal for every recipient but one
- Found by: writer
- Wanted: The pouch goes to Ruth. Offer it to anyone else and you keep it.
- First attempt:
```chord
  on the player giving
    refuse when the recipient is not a postmistress: pouch-is-for-the-post-room
  end on
```
- What happened: "No entity named `recipient`." In a clause on a thing the other noun of a standard action has no name, though the guide's define action page lists `recipient` among the standard slot names. The guide's own role form fails as written: `on showing anything as the viewer` gives "A role head names who acts", and then "`viewer` is not a role of `showing` — roles: (none)." So the clause is copied for each person there is. A new character added later would take the pouch and keep it.
- Final form: e025-mail-ship-to-tristan.story:690
```chord
  on the player giving to Hal
    refuse pouch-is-for-the-post-room
  end on

  on the player giving to Agnes Rook
    refuse pouch-is-for-the-post-room
  end on
```
- Cost: four copies of one refusal
- Changed the puzzle: no

### F18 — Showing him the wrong letter
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: a named second noun in a trait's clause
- Found by: writer
- Known: K5
- First attempt:
```chord
  on the player showing to Mr Penhallow
    phrase penhallow-too-relieved
  end on
```
- Final form: e025-mail-ship-to-tristan.story:648
```chord
  on the player showing
    phrase penhallow-too-relieved when Mr Penhallow is here
  end on
```

### F19 — The anchor goes down when she arrives
- Kind: said-awkwardly
- Topic: world/vehicles
- Construct: when a vehicle arrives
- Found by: writer
- Wanted: As the ketch comes in under the island, she anchors and the dinghy goes over the side.
- First attempt:
```chord
define sequence landfall
  when the Constant Ellen becomes at the Anchorage
    change the story to anchored
    phrase anchor-down
end sequence
```
- What happened: "`at` is not a declared state of constant ellen." There are anchors for `becomes under way` and `comes into sight`, and none for arriving. An `on every turn` in the header does it, but it runs before the ship moves: "The Constant Ellen arrives at the Anchorage." prints on one turn and the anchor goes down on the next, with a turn between in which the dinghy is still lashed.
- Final form: e025-mail-ship-to-tristan.story:37
```chord
  on every turn while running and the Constant Ellen is at the Anchorage
    change the story to anchored
    phrase anchor-down
  end on
```
- Cost: a turn late, and a story state to stop it repeating
- Changed the puzzle: no

### F20 — She picks up speed on the new tack
- Kind: wrong-silently
- Topic: world/sailing
- Construct: pace after a change of heading
- Found by: writer
- Wanted: Close-hauled she crawls. As soon as she is about she runs.
- First attempt:
```chord
  sailing
    45 to 60 degrees: 12 turns
    61 to 180 degrees: 1 turn
```
- What happened: She had eighteen units to go, at two units a turn, and she took more than twenty turns over it. The guide says that after every step the band "sets the pace of the next", so the first step on the new heading is made at the old speed. `stop` before `send` did not change it. I did not trace each step; that the wait is the old band's twelve turns is what the figures fit. The player sees a long run of WAIT and no reason for it.
- Final form: e025-mail-ship-to-tristan.story:209
```chord
    0 to 44 degrees: stopped
    45 to 60 degrees: 8 turns
    61 to 180 degrees: 1 turn
```
- Cost: the island had to be moved closer and the slow band made quicker, to keep the wait short
- Changed the puzzle: no

### F21 — Down the ladder at sea
- Kind: platform-defect
- Topic: world/expanses
- Construct: an exit to outside in the open sea
- Found by: writer
- Wanted: At sea the way down to the dinghy is refused.
- First attempt:
```chord
create the Cockpit
  a room
  down to outside
```
- What happened: With the ketch in the expanse and not at a landmark, `down` prints "The undefined can't go that way." Steps, in a scratch story: an expanse, an open vehicle in it with `aboard: the Cockpit`, `down to outside` in the Cockpit, and type `down`.
- Final form: e025-mail-ship-to-tristan.story:308
```chord
  down to the Anchorage while the Constant Ellen is at the Anchorage
```
- Cost: the exit names the one place it can lead
- Changed the puzzle: no

### F22 — Asking her while you are still talking to him
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: a thread's topic while another person has the floor
- Found by: player
- Wanted: Once Agnes is softened, ASK AGNES ABOUT RUTH begins the story of the quarrel.
- First attempt:
```chord
define conversation the-quarrel for Agnes Rook, passive
  about "ruth", "her sister", "the quarrel"
  beat, when Agnes Rook is softened:
    phrase agnes-the-boat
```
- What happened: Straight after a question to Mr Penhallow, `ask agnes about ruth` gave: Agnes Rook says, "I don't know anything about that." The thread does not begin while somebody else has the player's conversation, and the topic table, which had no row for her in this state, gave the stock denial. `goodbye` first, and it works. No player would guess it. The way round is a row that says so. The derived test for that row fails, because with nobody else talking the thread answers, as it should; that failure is accepted.
- Final form: e025-mail-ship-to-tristan.story:955
```chord
    phrase agnes-one-moment when Agnes Rook is softened
```
- Cost: a row for a rule of the platform, and Agnes tells the player to say goodbye to Mr Penhallow
- Changed the puzzle: no

### F23 — Too proud to be sick
- Kind: cannot-be-said
- Topic: characters-and-conversation/personality-and-temperament
- Construct: read a personality word in a condition
- Found by: writer
- Wanted: Hal refuses the order because he is vain, and Penhallow lies because fear comes before duty in him.
- First attempt:
```chord
    refuse when Hal is vain: hal-will-not-hear
```
- What happened: In a scratch story, "`vain` is not a state of ann or a known trait." No condition reads a personality or a temperament, and I saw neither change a line in play. The guide says temperament "decides what a person actually does under pressure". `very vain, stubborn` and `temperament fear over duty` are in the story as description, and removing them would change nothing that a player could see.
- Final form: e025-mail-ship-to-tristan.story:833
```chord
  a person, proper, deckhand, very vain, stubborn
  states, reversible: steady, bristling
```
- Cost: the pride is a state
- Changed the puzzle: no

### F24 — Switching on the set
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: a two-word verb on a clause head
- Found by: writer
- Wanted: When the set is switched on it crackles.
- First attempt:
```chord
  after the player switching on
    play sound radio-static
  end after
```
- What happened: "`the player switching` is not the player or a character. A head is `after <who acts> <action>`: the actor first, then the action word (here `on`) — e.g. `after the player on`." That is advice to write nonsense. The next guess, `switching-on`, compiled as gate-clean and then the story would not load: "no standard action consults `if.action.switching-on`, so this clause would never fire." The word is `switching_on`, with an underscore, where every other name in Chord takes a hyphen. The guide has it in one paragraph of the on and after page.
- Final form: e025-mail-ship-to-tristan.story:459
```chord
  after the player switching_on
    play sound radio-static
  end after
```
- Cost: two compiles and a failed load
- Changed the puzzle: no

### F25 — An island with no article
- Kind: diagnostic-misled
- Topic: world/regions
- Construct: a region whose name has no the
- Found by: writer
- Wanted: The rooms ashore are in Skerrow.
- First attempt:
```chord
create the Landing Beach
  a room
  in Skerrow
```
- What happened: "Trait `in skerrow` is not declared (`define trait in skerrow`) and is not a v1 adjective.", once for each room. In a condition `the player is in Skerrow` is accepted and is true. In a room's block it must be `in the Skerrow`, though nobody would say it.
- Final form: e025-mail-ship-to-tristan.story:1095
```chord
  in the Skerrow
```
- Cost: ten lines that read wrong
- Changed the puzzle: no

### F26 — The deck and the cabins are both the ketch
- Kind: said-awkwardly
- Topic: world/regions
- Construct: a region inside a region
- Found by: writer
- Wanted: The ketch can be examined anywhere aboard, and the sea only on deck.
- First attempt:
```chord
create the Vessel
  a region

create the Deck
  a region
  in the Vessel
```
- What happened: "A region has no location — its place IS its member rooms, so regions do not nest. Remove this line." The conditions page of the guide says that `is in` holds "in any member room, through nested regions". `in the Deck and the Cabins` on the scenery is refused too: "`Deck` is not a room".
- Final form: e025-mail-ship-to-tristan.story:247
```chord
  in the Cockpit, the Side Deck, the Foredeck, the Bowsprit, the Lazarette, the Companionway, the Saloon and the Forepeak
```
- Cost: a list of rooms to be kept in step with the map
- Changed the puzzle: no

### F27 — There is no way through there
- Kind: two-ways
- Topic: tooling/sharpee-overrides
- Construct: several messages with the same text
- Found by: writer
- Wanted: One line of my own when there is no exit.
- First attempt:
```chord
override message going-no-exit
  There is no way through there.
end override
```
- What happened: `sharpee messages` has four messages that all read "{You} {can't} go that way.": `going-no-exit`, `going-no-exit-that-way`, `going-destination-not-found` and `going-cant-go`. Nothing says when each is printed, and `sharpee overrides` reports an override that never prints as "no errors". The second one, picked by guess, was the one the game used.
- Final form: e025-mail-ship-to-tristan.story:106
```chord
override message going-no-exit-that-way
  There is no way through there.
end override
```
- Cost: a guess, checked by playing
- Changed the puzzle: no

### F28 — He talks across her
- Kind: read-well
- Topic: characters-and-conversation/interruptions
- Construct: interrupts while a condition holds
- Final form: e025-mail-ship-to-tristan.story:1000
```chord
  interrupts Agnes Rook while the player has the long envelope and Mr Penhallow is composed:
    phrase penhallow-cuts-in
```

### F29 — Fewer words each time
- Kind: read-well
- Topic: vocabulary/define-phrase
- Construct: a stopping phrase
- Final form: e025-mail-ship-to-tristan.story:880
```chord
define phrase hal-not-sick, stopping
  "Sick?" says Hal. "I've never been sick at sea in my life. It was the bacon."
or
  "I'm not sick," says Hal.
or
  "No," says Hal.
end phrase
```

### F30 — Speak to her twice
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: talk to, while the talk is open
- Found by: writer
- Known: K21
- First attempt:
```chord
define greetings for Hal
  first time:
    phrase hal-greets
  on return:
    phrase hal-greets-again
```
- Final form: e025-mail-ship-to-tristan.story:851
```chord
define greetings for Hal
  first time:
    phrase hal-greets
  on return:
    phrase hal-greets-again
end greetings
```

### F31 — Where the finished story left the intent
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: a refusal that costs something
- Found by: writer
- Wanted: A failed tack costs time and a wetting. Hal speaks up about the bow and about the sea. The ketch shows how she sits when you look at the sea from the Foredeck.
- First attempt:
```chord
  refuse when head-heavy: misses-stays
  raise the minutes by 15 when head-heavy
```
- What happened: With the two lines in either order: "Refusal below `raise` — it runs before the action's body whatever line it is written on, so it must lead the block." A refusal ends the action, so a failed tack can say that you are wet and cannot make the clock lose a quarter of an hour. It costs the one turn that any command costs. Hal speaks on his own only about the bow. Her trim shows on the tiller, the bow and the ketch, not on the sea. The warning in the Post Room is Ruth's. These last three are choices of mine, not of the language.
- Final form: e025-mail-ship-to-tristan.story:124
```chord
  refuse when head-heavy: misses-stays
  refuse when bow-light: falls-off
```
- Cost: a wetting without a consequence
- Changed the puzzle: yes; a failed tack costs one turn

### F32 — The first half of every even hour
- Kind: said-awkwardly
- Topic: vocabulary/define-condition
- Construct: a counter that is even
- Found by: reader
- Wanted: The Cape listens in the first half of every even hour.
- First attempt:
```chord
define condition cape-deaf: the hours is not even or the minutes is at least 30
```
- What happened: The line is taken from the intent and was tried in a scratch copy: "`even` is not a state or a known trait — did you mean `open`?." A counter can only be compared with a number. So the chronometer has two states that say nothing except whether the hour is odd or even, and the story turns them over at each hour. The first compile in the log already has them. The same clause also carries the minutes into the hours by hand, and `set the minutes to 0` has to be its last line, because the two `change` lines test the minutes.
- Final form: e025-mail-ship-to-tristan.story:19
```chord
    select on the chronometer's state
      when quiet-hour
        change the chronometer to cape-hour when the minutes is at least 60
      when cape-hour
        change the chronometer to quiet-hour when the minutes is at least 60
    end select
    set the minutes to 0 when the minutes is at least 60
```
- Cost: two states and ten lines to keep a clock; the order of the lines matters
- Changed the puzzle: no

### F33 — The weather and the voyage in one list
- Kind: wrong-silently
- Topic: world/the-story-header
- Construct: two states lines on the story
- Found by: reader
- Wanted: The sea rises by steps and the gale stays a gale. Separately, the ketch is on the long board, then about, then at anchor.
- First attempt:
```chord
  states: swell, cross-sea, gale
  states: hove, running, anchored
```
- What happened: This is the reader's attempt, from the intent, in a scratch copy. It compiles with no message. The two lists share one value: `swell` was true at the start and `hove` was not, and after `change the story to running` `swell` was no longer true. The writer put both facts in one list from the first compile. So the gale stops when she goes about, although the intent says it stays, and each step of the weather needs `when swell` or `when cross-sea` to keep it from undoing `running`. It is like K1, but there the second list comes from a trait, and here both are on the story.
- Final form: e025-mail-ship-to-tristan.story:6
```chord
  states: swell, cross-sea, gale, running, anchored
```
- Cost: the weather is lost once she is about; six `when` suffixes in the sequence
- Changed the puzzle: no

### F34 — She reads the postmark through a closed pouch
- Kind: wrong-silently
- Topic: behavior/conditions
- Construct: has, for a thing in a closed container
- Found by: reader
- Wanted: When you handle the letter in front of them, Agnes remarks on its postmark and Mr Penhallow breaks in.
- First attempt:
```chord
    active when the player has the long envelope and Agnes Rook is here
```
- What happened: `has` is true of a letter inside a closed pouch that the player carries. TAKE POUCH, never opened, then AFT, gives Mr Penhallow "looking at the mail in your hand", and TALK TO AGNES gives "the mark on that envelope is Dock Road" (scratch copy, story unchanged). The compile log shows the words being changed from "the envelope in your hand" to "the typed envelope you are carrying", and the condition left alone. A plainer form was there: with `Agnes Rook can see the long envelope` in a scratch copy she said nothing until the letter was taken out of the pouch, and then spoke at once. The conditions page lists `can see`, but says of `has` only that it tests possession.
- Final form: e025-mail-ship-to-tristan.story:915
```chord
    active when the player has the long envelope and Agnes Rook is here
```
- Cost: two people react to a letter nobody has seen
- Changed the puzzle: no

### F35 — Does the skipper know about the beach yet?
- Kind: two-ways
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: what the player has learned
- Found by: reader
- Wanted: You can tell Mr Penhallow what the beach means once you know it yourself, from Agnes, Enoch or the pilot book.
- First attempt:
```chord
define condition beach-understood: Agnes Rook is softened or the island pilot is consulted or Enoch Marl is heeded
```
- What happened: It works, but the skipper's knowledge is kept as a state on each of the three sources, and two of those states, `consulted` and `heeded`, exist for nothing else. The player can know a thing like anybody else. In a scratch copy, with `mood calm` on the Skipper, `make the player know the-beach, told, certain` in the pilot book and `the player knows the-beach` as the condition gave the same answers before and after reading. The story already does this for Mr Penhallow and the same topic. The statements page says that `make` takes "a person with at least one character line", and nothing there or on the knowledge page shows it used for the player.
- Final form: e025-mail-ship-to-tristan.story:939
```chord
define condition beach-understood: Agnes Rook is softened or the island pilot is consulted or Enoch Marl is heeded
```
- Cost: two states used only as flags; a new source needs a new state and a longer condition
- Changed the puzzle: no

### F36 — When he has the form, five things happen
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: several statements under one condition
- Found by: reader
- Wanted: If it was Mr Penhallow you gave the form to, he signs it, takes the letter and is relieved. Anybody else hands it back.
- First attempt:
```chord
  after the player giving to Mr Penhallow
    move the long envelope to Mr Penhallow
    move the withdrawal form to the player
    change the withdrawal form to signed
    change Mr Penhallow to relieved
    phrase form-signed
  end after
```
- What happened: This is compile 9, and it reads like the intent. It has no room for "anybody else": in a scratch copy a second clause, `after the player giving`, ran for Mr Penhallow too, and he signed the form and then "You are handed it back." So there is one clause for everybody, with the condition written on each line. `when Mr Penhallow has the withdrawal form` with the lines indented under it gives "Unknown statement `when` in `after` block." The line that gives the form back must come last, or the condition stops being true partway. The same three conditions about her trim are written out under the tiller twice and the bow once.
- Final form: e025-mail-ship-to-tristan.story:510
```chord
  after the player giving
    phrase form-is-for-the-sender when not Mr Penhallow has the withdrawal form
    phrase form-signed when Mr Penhallow has the withdrawal form
    move the long envelope to Mr Penhallow when Mr Penhallow has the withdrawal form
    change the withdrawal form to signed when Mr Penhallow has the withdrawal form
    change Mr Penhallow to relieved when Mr Penhallow has the withdrawal form
    move the withdrawal form to the player
  end after
```
- Cost: one condition written five times; the order of the lines matters
- Changed the puzzle: no

### F37 — Putting it on the counter
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: the preposition before the other noun on a head
- Found by: reader
- Wanted: When the pouch is put on the counter, Ruth asks for it by hand.
- First attempt:
```chord
  after the player putting on the counter
```
- What happened: The attempt is the reader's, in a scratch copy: "`on` acts on one thing, so this head cannot name `the counter` as a second", and then "the action word (here `on`) — e.g. `after the player on`." The form that works leaves the word out, and "the player putting the counter" says that the counter is what is put. The compile log shows the same trouble with giving. `giving Hal` was answered "Name the other noun with `the`, or with `at`, `for` or `from`: `after the player giving at Hal`", which does not mention the `to` that works. `giving Mr Penhallow` got a different message, that `the player giving Mr` is not a character.
- Final form: e025-mail-ship-to-tristan.story:706
```chord
  after the player putting the counter
    phrase ruth-waits
  end after
```
- Cost: a line that says the wrong thing in English
- Changed the puzzle: no

### F38 — In the rack or on the rack
- Kind: said-awkwardly
- Topic: world/placing-and-wearing
- Construct: a thing that takes both in and on
- Found by: reader
- Wanted: The skipper sets a letter aside in the wire rack, and either word will do.
- First attempt:
```chord
create the wire rack aka rack
  a supporter, singular, scenery
  holds 1
```
- What happened: The log has this up to compile 14, where it became a container. In a scratch copy the supporter answers PUT BLUE LETTER IN RACK with "You can't insert things into the wire rack." In the finished story the container answers PUT BLUE LETTER ON RACK with "You can't put things on the wire rack." The author's own `is in the wire rack` is right for both kinds, so nothing in the code shows that one of the player's two words is refused.
- Final form: e025-mail-ship-to-tristan.story:588
```chord
create the wire rack aka rack
  a container, singular, scenery
  in the Skipper's Berth
  holds 1
```
- Cost: the solving move of a puzzle is refused for a preposition
- Changed the puzzle: no

### F39 — You can see Constant Ellen here
- Kind: platform-defect
- Topic: world/people
- Construct: a proper name that takes the
- Found by: reader
- Wanted: From the dinghy you can see the Constant Ellen.
- First attempt:
```chord
create the Constant Ellen
  a vehicle, singular, proper
```
- What happened: At the Anchorage the game prints "You can see Constant Ellen here." A few turns before it printed "The Constant Ellen arrives at the Anchorage." Without `proper`, in a scratch copy, it is "You can see a Constant Ellen here." No form gives a name that always has its article, as ships' names do, although the `create` line is written with one. The people page says that article is never read.
- Final form: e025-mail-ship-to-tristan.story:196
```chord
create the Constant Ellen
  a vehicle, singular, proper
```
- Cost: a wrong sentence on the winning line
- Changed the puzzle: no

### F40 — Taking it twice
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: a thing taken first, on the way to another act
- Found by: reader
- Wanted: The long envelope goes from the pouch into the rack.
- First attempt:
```chord
  after the player inserting
    phrase not-this-one when it is in the wire rack and the Cape operator is heard
```
- What happened: PUT LONG ENVELOPE IN RACK, with the letter in the pouch, prints "(first taking the long envelope)", then "You take the long envelope from the registered pouch.", then "You put the long envelope in the wire rack.", and only then the author's line. The first two sentences say the same thing. It happens on the solving turn, and on every letter put or shown straight from the pouch.
- Final form: e025-mail-ship-to-tristan.story:652
```chord
  after the player inserting
    phrase nothing-to-go-on when it is in the wire rack and the Cape operator is waiting
    phrase not-this-one when it is in the wire rack and the Cape operator is heard
```
- Cost: three platform lines before the one that matters
- Changed the puzzle: no
