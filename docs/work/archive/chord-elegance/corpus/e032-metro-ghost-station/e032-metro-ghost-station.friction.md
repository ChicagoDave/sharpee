# Friction log: The Closed Station

File names are relative to this directory. Two overrides, checked with `sharpee overrides`: "Overrides: 2. Broken: 0."

### F1 — A train that stops there only for a red signal
- Kind: said-awkwardly
- Topic: world/vehicles
- Construct: while on a stop in a line vehicle
- Found by: writer
- Wanted: One line of three stops, and the train makes the middle one only while the signal is red.
- First attempt:
```chord
  movement: line
  stops: the Cordwain Road Platform, Signal Fifty-One while the signal handle is danger, the Harbour Cross Platform
```
- What happened: "No entity named `Signal Fifty-One while the signal handle is danger`." A line vehicle visits every stop. The way round was to call the train a `flight`, which goes from any place to any other and is nowhere in between.
- Final form: places/tunnels.chord:6
```chord
  movement: flight
  drive: control
  destinations: the Cordwain Road Platform, Signal Fifty-One, the Harbour Cross Platform
```
- Cost: A train on rails is declared as something that flies, and its route is no longer written in one place (see F2).
- Changed the puzzle: no

### F2 — Where the train goes next
- Kind: said-awkwardly
- Topic: world/vehicles
- Construct: send to the next destination
- Found by: writer
- Wanted: Two on the bell, and the train goes on to the next place along the line. In the intent file you tell Ferhat to go on; I made it a bell push, because the five lines would have been wanted again on his topic row.
- First attempt:
```chord
    start the train
```
- What happened: `start` runs a `line`; a `flight` has to be told each destination. So the timetable became a list of conditions, one for each place it might be standing.
- Final form: places/tunnels.chord:38
```chord
    send the train to Signal Fifty-One when the train is at the Cordwain Road Platform and the signal handle is danger
    send the train to the Harbour Cross Platform when the train is at the Cordwain Road Platform and the signal handle is clear
    start the Front Carriage's slowdown when the train is at the Cordwain Road Platform and the signal handle is clear
    send the train to the Harbour Cross Platform when the train is at Signal Fifty-One
    send the train to the Cordwain Road Platform when the train is at the Harbour Cross Platform
```
- Cost: Five conditional lines for "go on", and speaking to Ferhat was dropped as a way to say it.
- Changed the puzzle: no

### F3 — A timetable that goes round
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: repeating timer, repeated turn name
- Found by: writer
- Wanted: Quiet, quiet, a rumble in the wall, quiet, the rail sings, the train goes through, and round again.
- First attempt:
```chord
define timer eastbound traffic for the eastbound rail, repeating
  quiet
  quiet
  rumbling
  fading
  quiet
  singing
  shaking
  roaring
end timer
```
- What happened: "Expected `define timer <name> [for <owner>]` and nothing more on the line", which was about both the two-word name and `repeating`, and did not say that a name is one word. Then "The timer `eastbound` already has a turn named `quiet`." The guide page for timers shows heads such as `define timer waiting for the player`, so I took the name to be free text.
- Final form: places/tunnels.chord:180
```chord
  when traffic expires
    restart traffic
  end when

define timer traffic for the eastbound rail
  quiet
  still
  rumbling
  fading
  settling
  singing
  shaking
  roaring
end timer
```
- Cost: Three invented words, `still`, `fading` and `settling`, for turns that are the same to the player, and named conditions to join them up again.
- Changed the puzzle: no

### F4 — The turn between two runs of a timer has no name
- Kind: wrong-silently
- Topic: flow/timers
- Construct: restart in when-expires
- Found by: writer
- Wanted: On every turn the rail is in exactly one of its named moments.
- First attempt:
```chord
define condition rail-quiet: the eastbound rail's traffic is quiet or the eastbound rail's traffic is still or the eastbound rail's traffic is settling
```
- What happened: Once in each round none of the names was true, so LISTEN fell to the platform: "You can hear a handlamp operating nearby." Scratch story: a two-turn timer restarted from its own `when loop expires`, touched every turn, answered "None. One. Two. None. One. Two." The restart takes effect on the turn after, and the turn it is done on belongs to no name.
- Final form: places/tunnels.chord:88
```chord
define condition rail-quiet: not wall-train and not train-near
```
- Cost: The quiet had to be defined as "none of the others", and the round is nine turns and not eight.
- Changed the puzzle: no

### F5 — What a named turn says
- Kind: wrong-silently
- Topic: flow/timers
- Construct: phrase under a timer turn
- Found by: writer
- Wanted: Two of the turns say the same line, so that only listening tells the trains apart.
- First attempt:
```chord
  rumbling
    phrase a-train-somewhere
  fading
  settling
  singing
    phrase a-train-somewhere
```
- What happened: It compiled. In a scratch story the player reads the words "phrase hello". Everything under a turn is prose, though a sequence step, which looks just the same, takes a `phrase` line.
- Final form: e032-metro-ghost-station.story:10
```chord
  on every turn while beside-the-line and the eastbound rail's traffic is rumbling
    phrase a-train-somewhere
  end on
  on every turn while beside-the-line and the eastbound rail's traffic is singing
    phrase a-train-somewhere
  end on
```
- Cost: Three clauses in the story header in place of two lines in the timer.
- Changed the puzzle: no

### F6 — A timer on something present in several rooms
- Kind: wrong-silently
- Topic: flow/timers
- Construct: timer for a backdrop
- Found by: writer
- Wanted: The rail runs past four rooms, and what its timer says is heard in whichever of them you stand.
- First attempt:
```chord
define timer traffic for the eastbound rail
  rumbling
    Air stirs in the tunnel. There is a train about, somewhere.
```
- What happened: Nothing was printed on the platform through a whole round. Scratch story: a rail `in the Yard and the Barn` with a timer. In the Yard, "Two prose rail." In the Barn, nothing. The timer speaks only in the first room of the list, although the rail can be examined in both.
- Final form: places/tunnels.chord:89
```chord
define condition beside-the-line: the player is in the Refuge or the player is in the Vesper Street Platform or the player is in the Platform End
```
- Cost: A hand-written list of the rooms beside the line, repeating the rail's own `in` line.
- Changed the puzzle: no

### F7 — Choosing by the turn a timer is on
- Kind: wrong-silently
- Topic: flow/select-on-a-value
- Construct: select on a timer
- Found by: writer
- Wanted: Listening gives one answer for each moment in the timetable.
- First attempt:
```chord
  on the player listening
    select on the eastbound rail's traffic's state
      when rumbling
        phrase wall-rumbles
      when singing
        phrase rail-sings
    end select
  end on
```
- What happened: It compiled, and in play: "One of the story's rules failed here: Field `traffic's state` is not supported here." `is singing` reads the same timer without trouble.
- Final form: places/tunnels.chord:95
```chord
    phrase rail-is-still when rail-quiet
    phrase wall-rumbles when wall-train
    phrase rail-sings when rail-train
    phrase rail-roars when the eastbound rail's traffic is roaring
```
- Cost: A `select` became four `when` lines over named conditions.
- Changed the puzzle: no

### F8 — One rule for every dark place
- Kind: wrong-silently
- Topic: world/regions
- Construct: on the player entering in a region
- Found by: writer
- Wanted: No one goes into the tunnels without a light, said once, on the region.
- First attempt:
```chord
create the Tunnels
  a region

  on the player entering while the handlamp is not lit
    refuse barked-shins
  end on
```
- What happened: It compiled and never ran: with the lamp out, WEST walked into the Running Tunnel and printed "It is pitch dark." Scratch story: a region whose whole body is `on the player entering` / `refuse no-entry`, and NORTH goes in. The guide lists only `after` for regions, but the compiler does not say so. K8 is about a region's `on every turn`; this one is not run at all.
- Final form: places/tunnels.chord:109
```chord
  west is blocked while no-light: barked-shins
```
- Cost: The same blocked line on four exits. A fifth way in would need a fifth line.
- Changed the puzzle: no

### F9 — The driver speaks first when you board
- Kind: wrong-silently
- Topic: characters-and-conversation/initiative
- Construct: initiative on arrival
- Found by: writer
- Wanted: When you first board, Ferhat speaks first, without being asked.
- First attempt:
```chord
define initiative for Ferhat
  on arrival:
    phrase ferhat-hello
end initiative
```
- What happened: It compiled and he said nothing. The guide warns that act words other than `harm` "compile but the row never runs", so the warning exists in the page and not in the compiler. Meeting somebody is the first occasion an author would look for, and there is none.
- Final form: people/railway.chord:14
```chord
  goal say-hello, medium
    active when the player is in the Front Carriage
    say ferhat-hello to the player
  end goal
```
- Cost: A greeting written as a plan with one step.
- Changed the puzzle: no

### F10 — A goal that is done stays done
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: goal, once
- Found by: writer
- Wanted: The controller says his piece, Nils blurts his, and that is over.
- First attempt:
```chord
  goal ask-for-it-in-writing, high
    active when the player is in the Control Room
    say controller-greets to the player
  end goal
```
- What happened: The whole scene, the interruption with it, played again word for word on each visit, even after the train had been halted. There is no `once` for a goal, and a `change` cannot stand in one: "Unrecognized goal line: `change Dot to delighted`".
- Final form: people/railway.chord:53
```chord
  goal ask-for-it-in-writing, high
    active when the player is in the Control Room and not the player has seen the enamel sign
    say controller-greets to the player
  end goal
```
- Cost: Each goal is gated on some other fact that happens to go false in time. Ferhat's is let run every time, with a second wording for later boardings.
- Changed the puzzle: no

### F11 — The controller cuts you off
- Kind: cannot-be-said
- Topic: characters-and-conversation/interruptions
- Construct: interrupts the player
- Found by: writer
- Wanted: When you raise Vesper Street, he stops you before you finish.
- First attempt:
```chord
  interrupts the player:
    phrase controller-cuts-in
```
- What happened: "The player cannot be interrupted, because a line of the player's is never held back. Name another person." The message is clear. The player's own broken-off sentence is only words in a phrase.
- Final form: people/railway.chord:48
```chord
  interrupts Nils:
    phrase controller-cuts-nils
```
- Cost: I added Nils, a junior signaller who is not in the catalogue entry or the intent file, so that there was somebody who could be interrupted. He carries the hint for the signal handle.
- Changed the puzzle: no; a person was added

### F12 — A number on a tag
- Kind: diagnostic-misled
- Topic: world/kinds-traits-and-settings
- Construct: number passed to a phrase
- Found by: writer
- Wanted: Each key has a number, and the kind prints it.
- First attempt:
```chord
  phrase tag-reads with number = its old-number

  tag-reads:
    An old steel key. The brass tag says VS {number}.
```
- What happened: "`{number}` in phrase `tag-reads` is not a declared phrase", and the same for `{figure}`. The name was right and the form was wrong: a number needs `{number:figure}`. The message speaks of phrases and does not mention the value passed on the line, and the table of forms is on another page, where it gives `{count}` alone as good for a number.
- Final form: places/archive.chord:7
```chord
  phrases en-US
    tag-reads:
      An old steel key. The brass tag says VS {number:figure}.

  on the player examining, reading
    phrase tag-reads with figure = its old-number
  end on
```
- Cost: Four compiles.
- Changed the puzzle: no

### F13 — Dot will not lend a second key
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: refuse in an exchange answer
- Found by: writer
- Wanted: If you still have one of her keys she says so, and that is the end of it.
- First attempt:
```chord
  answer "seven", "7":
    refuse when any key-in-hand: dot-one-at-a-time
    move the seven key to the player
    phrase dot-lends
```
- What happened: It compiled and the refusal was passed over: "Dot goes to the cage and comes back with it", twice, and the player had both keys. Scratch story: `refuse when red-held: refused-red`, and even a bare `refuse refused-red`, print nothing in an `answer` row and the row runs on. The same `refuse when` in a topic row works.
- Final form: places/archive.chord:179
```chord
  answer "seven", "7", "vs 7", "number seven":
    phrase dot-one-at-a-time when any key-in-hand
    phrase dot-lends when not any key-in-hand
    move the seven key to the player when not any key-in-hand
```
- Cost: The condition is written three times in each of three answers. The `move` must come last, because it makes the condition true.
- Changed the puzzle: no

### F14 — `no` and `any` are not seen as opposites
- Kind: diagnostic-misled
- Topic: behavior/conditions
- Construct: no beside any in one row
- Found by: writer
- Wanted: One line when she has a key out with you, the other when there is none.
- First attempt:
```chord
    phrase dot-one-at-a-time when any key-in-hand
    phrase dot-lends when no key-in-hand
```
- What happened: "`dot-one-at-a-time` (line 172) and `dot-lends` can both match the same state — response conditions must be provably exclusive." They cannot both hold. `not any` was accepted.
- Final form: places/archive.chord:176
```chord
    phrase dot-one-at-a-time when any key-in-hand
    phrase dot-lends when not any key-in-hand
```
- Cost: `not any`, where English and the guide both say `no`.
- Changed the puzzle: no

### F15 — Asking which key only when she has her record
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: then asks with when
- Found by: writer
- Wanted: Until Dot is delighted she will not talk about keys; after that she asks which one.
- First attempt:
```chord
    phrase dot-no-keys when Dot is not delighted
    then asks which-key when Dot is delighted
```
- What happened: "Expected an exchange key after `then asks` — a single kebab-case word". Then I tried `Dot must be delighted: dot-no-keys`, as in a clause: "Unknown statement `Dot` in `topics` block." A topic row takes `refuse when` and not `must`.
- Final form: places/archive.chord:166
```chord
    refuse when Dot is humming: dot-no-keys
    refuse when Dot is searching: dot-no-keys
    phrase dot-which-key
    then asks which-key
```
- Cost: One refusal for each state she is not yet out of. The row does read well in the end.
- Changed the puzzle: no

### F16 — READ on something that is only described
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: readable without text
- Found by: writer
- Wanted: The paper has words on it, and reading it shows them.
- First attempt:
```chord
create the closure order aka order
  a thing, singular, readable

  VESPER STREET STATION, MILE FOUR, CHAIN ELEVEN, to be closed to passengers ...
```
- What happened: "The fault book reads:" and then nothing. `readable` alone compiles without a word. The other way about is silent too: `on the player reading` on a thing that is not `readable` never runs, and the key with a number stamped on it said "There's nothing written on the seven key."
- Final form: places/vesper.chord:169
```chord
  a thing, singular, needed, readable with text "VESPER STREET STATION, MILE FOUR, CHAIN ELEVEN, to be closed to passengers from midnight on 31 March 1932. THE LINE THROUGH IT REMAINS IN THE CARE OF THE RAILWAY."
```
- Cost: Every document has its words twice, once as a very long quoted line that cannot be wrapped, and once as a description.
- Changed the puzzle: no

### F17 — Whoever is given a thing hands it back
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: giving to anyone but one person
- Found by: writer
- Wanted: Nobody but the right person keeps something you need.
- First attempt:
```chord
define trait needed
  on the player giving
    refuse when the recipient does not want it: handed-back
  end on
end trait
```
- What happened: "Expected a predicate (is, has, holds, wears) after the subject", and "No entity named `recipient does not want it`". No word stands for the person given to, and K5 and K34 rule out naming one. Without a rule, anybody accepts anything and keeps it: GIVE TICKET TO COLETTE, "You give the old ticket to Colette", and the story could not be finished. Letting the gift happen and undoing it works. But the trait speaks before the person's own clause: "You give the closure order to the controller. / You get it back after a look. / The controller reads the closure order twice."
- Final form: places/cordwain.chord:5
```chord
define trait needed
  after the player giving
    move it to the player
    phrase handed-back
  end after
end trait
```
- Cost: The thing is returned before it has been read, and the phrase had to be made vague enough to stand in that place.
- Changed the puzzle: no

### F18 — Showing it or giving it
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: one response to two verbs with a named noun
- Found by: writer
- Wanted: The player may show the order or hand it over, and it comes to the same.
- First attempt:
```chord
  on the player showing, giving the closure order
```
- What happened: "Expected one action word after the comma, not `giving the closure order`. List the actions with commas: `showing, giving, the, closure, order`." The form it offers is nonsense. The guide has the real rule: a tail goes on a head with one action only.
- Final form: people/railway.chord:58
```chord
  on the player showing the closure order
    phrase controller-reads-order when the story is running
    phrase controller-gives-way when the story is halted
    win back-on-the-map when the story is halted and the controller is unaware
    win back-on-the-map-without-her when the story is halted and the controller is told
  end on

  after the player giving the closure order
    phrase controller-reads-order when the story is running
    phrase controller-gives-way when the story is halted
    win back-on-the-map when the story is halted and the controller is unaware
    win back-on-the-map-without-her when the story is halted and the controller is told
  end after
```
- Cost: The most important clause in the story is written out twice, and Dot has the same pair for the ticket.
- Changed the puzzle: no

### F19 — What the character lines do
- Kind: wrong-silently
- Topic: characters-and-conversation/principles
- Construct: never lies, feels, knows, mood
- Found by: writer
- Wanted: The controller is moved only by the written rule, Colette is wary, and Ferhat is worn down by what he knows.
- First attempt:
```chord
  about "the wave":
    phrase ferhat-confesses when Ferhat is breaking
    phrase ferhat-excuse
```
- What happened: The first attempt was not kept, because of K11. I then took every one of these lines out of a scratch copy: `never lies`, `never breaks a promise`, `answers honestly`, `honest`, `burdened by`, both `knows`, `feels wary of`, and every mood set to calm. I played the whole script on it, 247 cards. The output was the same to the byte. Nothing tells the author that the lines did nothing.
- Final form: people/railway.chord:43
```chord
  mood calm
  never lies
  never breaks a promise
  answers honestly
  states: unaware, told
```
- Cost: What the people are is carried by `states:` and conditions. The character lines remain as notes to the reader.
- Changed the puzzle: no

### F20 — Ferhat owns up
- Kind: said-awkwardly
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  about "the wave":
    phrase ferhat-confesses when Ferhat is breaking
    phrase ferhat-excuse
```
- Final form: people/railway.chord:28
```chord
    phrase ferhat-knows-you-know when Ferhat is owned-up
    phrase ferhat-confesses when Ferhat is hiding-it and the player has seen the enamel sign
    phrase ferhat-excuse when Ferhat is hiding-it and not the player has seen the enamel sign
```

### F21 — Dot leaves the room without a word
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a person going out
- Found by: writer
- Known: K18
- First attempt:
```chord
    move to the Plan Stacks
```
- Final form: words/phrases.chord:54
```chord
    Dot stops humming. "Vesper Street," she reads, and turns it over, and turns it back. "I have a
    gap on the shelf with that name on it. Wait there. No, sit down. No, wait there."
    She goes off through the arch, still talking.
```

### F22 — Halting the train and stopping the timetable
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: order of when lines
- Found by: writer
- Wanted: If the rail is singing, then all of this happens.
- First attempt:
```chord
    phrase swung-in-time when the player is in the Platform End and rail-train
    reset the eastbound rail's traffic when the player is in the Platform End and rail-train
    change the story to halted when the player is in the Platform End and rail-train
```
- What happened: The brakes screamed, and the check said: the story is "running", expected "halted". The reset had made `rail-train` false, so the line under it was skipped. Each `when` is asked again.
- Final form: people/colette.chord:58
```chord
    phrase swung-in-time when the player is in the Platform End and rail-train
    move the ballast train to the Platform End when the player is in the Platform End and rail-train
    change the story to halted when the player is in the Platform End and rail-train
    reset the eastbound rail's traffic when the story is halted
```
- Cost: One condition is copied onto each line, and the line that spoils it has to be kept to the end.
- Changed the puzzle: no

### F23 — A place called Signal Fifty-One
- Kind: platform-defect
- Topic: world/vehicles
- Construct: proper on a room
- Found by: writer
- Wanted: "The train arrives at Signal Fifty-One."
- First attempt:
```chord
create Signal Fifty-One
  a room, proper
```
- What happened: "The train arrives at the Signal Fifty-One." `proper` is accepted on the room, and the sentence still has the article.
- Final form: words/phrases.chord:181
```chord
override message going-vehicle-arrived
  {capitalize the vehicle} slows, and stops at {bare stop}.
end override
```
- Cost: A platform line replaced for one word. It costs nothing here, since none of the stops needs its article.
- Changed the puzzle: no

### F24 — Placing something in a room that has no article
- Kind: diagnostic-misled
- Topic: world/regions
- Construct: in <name> without the
- Found by: writer
- Wanted: The signal lamp is in Signal Fifty-One, and the platform is in Vesper Street.
- First attempt:
```chord
create Vesper Street
  a region

create the Vesper Street Platform
  a room
  in Vesper Street
```
- What happened: "Trait `in vesper street` is not declared (`define trait in vesper street`) and is not a v1 adjective", nine times, and "Region `Vesper Street` has no rooms". `west to` and `destinations:` both take the name without its article. The second message does show the form, by writing `in the Vesper Street`.
- Final form: places/tunnels.chord:115
```chord
create the red signal aka signal, iron post, post
  a thing, singular, scenery
  in the Signal Fifty-One
```
- Cost: "in the Signal Fifty-One" is not English. I renamed the region the Closed Station, so that the article would be right.
- Changed the puzzle: no

### F25 — The dark has a grue in it
- Kind: platform-defect
- Topic: vocabulary/define-phrase
- Construct: going into a dark room
- Found by: writer
- Wanted: A plain sentence about darkness.
- First attempt:
```chord
create the Running Tunnel
  a room, dark
```
- What happened: "It is pitch dark. You are likely to be eaten by a grue." It is the standard line for every story that has a dark room, and it is a joke from another game.
- Final form: words/phrases.chord:177
```chord
override message going-too-dark
  You step out of the light, and the dark closes over you.
end override
```
- Cost: One override, which an author only knows to write after seeing it.
- Changed the puzzle: no

### F26 — Two reasons why one way is shut
- Kind: read-well
- Topic: world/exits-and-blocked-exits
- Construct: two blocked lines on one exit
- Final form: places/tunnels.chord:145
```chord
  north to the Eastbound Track
  north is blocked while no-light: barked-shins
  north is blocked while train-near: thrown-back
```

### F27 — Colette in four tempers
- Kind: read-well
- Topic: vocabulary/define-phrasebook
- Construct: phrasebook while a person is in a state
- Final form: words/colette-voices.chord:24
```chord
define phrasebook colette-guarded while Colette is guarded
  colette-on-gate:
    "Locked," says Colette. "It was locked when I came."
```

### F28 — Dot finds the ledger
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: goal steps in the words of actions
- Final form: places/archive.chord:150
```chord
  goal find-the-ledger, high
    active when Dot is searching
    move to the Plan Stacks
    act dot-opens-drawers
    search the plan drawers
    move to the Reading Room
    put the ledger on the long table
    say dot-found-it to the player
  end goal
```

### F29 — Whether you have been there
- Kind: read-well
- Topic: characters-and-conversation/conscience
- Construct: the player has seen
- Final form: people/railway.chord:31
```chord
    change Ferhat to owned-up when the player has seen the enamel sign
```

### F30 — The controller holds Nils back
- Kind: read-well
- Topic: characters-and-conversation/interruptions
- Construct: interrupts <person>
- Final form: people/railway.chord:48
```chord
  interrupts Nils:
    phrase controller-cuts-nils
```

### F31 — The platform is cleaner once she trusts you
- Kind: read-well
- Topic: world/states
- Construct: phrase detail on a room
- Final form: places/vesper.chord:19
```chord
  phrase detail while Colette is warm:
    Someone has wiped the dust from every lamp on the platform.
```

### F32 — The story in five kinds of file
- Kind: read-well
- Topic: project/multi-file-stories
- Construct: import
- Final form: e032-metro-ghost-station.story:27
```chord
import "places/tunnels"
import "places/vesper"
import "places/archive"
import "people/railway"
```

### F33 — The lantern does not wait for the order
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: one event waiting on two others
- Found by: writer
- Wanted: The intent file says the loaded train comes after you have found the closure order and seen the crack.
- First attempt:
```chord
    change the story to halted when the player is in the Platform End and rail-train and the player has examined the crack and the player has the closure order
```
- What happened: I never compiled this. The condition would have gone on five lines, each beside the one already there, and a player who swung the lantern rightly but early would have had to be told why it failed. So the train can be halted in either order, and the controller asks for both things at the end.
- Final form: people/colette.chord:52
```chord
  on the player waving
    refuse when the story is halted: swung-already
```
- Cost: The story is looser than the intent, and I think better for it.
- Changed the puzzle: yes: the lantern and the order may come in either order

### F34 — Colette must be warm
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must with a person's name as subject
- Found by: reader
- Wanted: She lends you the lantern only when she trusts you.
- First attempt: the line the intent suggests, tried in a scratch copy. The compile log has the same line for Dot, `Dot must be delighted: dot-no-keys`, at compile 4.
```chord
  on the player taking
    Colette must be warm: lantern-is-hers
  end on
```
- What happened: "Unknown statement `Colette` in `on` block." It is the missing article that stops it, and the message does not say so. In the scratch copy `colette must be warm` fails the same way, while `the Colette must be warm` compiles and plays correctly, and so does `the controller must be told`. The requirements page says a name may open the line and shows only names with an article. F15 met the same message and took it to mean that a topic row has no `must`. It has: `the Dot must be delighted: dot-no-keys` works in that row.
- Final form: people/colette.chord:47
```chord
  on the player taking
    refuse when Colette is guarded: lantern-is-hers
    refuse when Colette is cold: lantern-is-hers
  end on
```
- Cost: One refusal for each state she is not yet out of, here and in Dot's row. `refuse when Colette is not warm: lantern-is-hers` would have done it in one line (scratch copy), but the refusals page says that a negated `refuse when` is flagged, so an author would not try it.
- Changed the puzzle: no

### F35 — Unless you tell him
- Kind: cannot-be-said
- Topic: behavior/topic-tables
- Construct: a topic row for TELL and not ASK
- Found by: reader
- Wanted: The controller never learns that Colette lives there unless you tell him. In the same way, she grows colder if you threaten to report her.
- First attempt: the line the intent suggests, tried in a scratch copy.
```chord
  telling about "colette", "the woman":
    change the controller to told
    phrase controller-on-colette
```
- What happened: "Unrecognized line in `define topics`". One row serves ASK and TELL. `on the player telling about "colette"` is refused as well: "`the player telling` is not the player or a character." A plain `on the player telling` does run apart from ASK, but it cannot name the topic, and a row for the topic would answer first (K23). So in the finished story ASK CONTROLLER ABOUT COLETTE prints "'A person living on the line,' says the controller, and writes it down", and a question has given her away.
- Final form: people/railway.chord:79
```chord
  about "colette", "the woman":
    change the controller to told
    phrase controller-on-colette
```
- Cost: A player who only asks gets the worse ending. Asking Colette about the controller also turns her cold.
- Changed the puzzle: yes: asking counts as telling

### F36 — There is only one controller
- Kind: platform-defect
- Topic: world/people
- Construct: the article of a person known by a job
- Found by: reader
- Wanted: "You can see the controller and Nils Torrick here."
- First attempt: the line in the story, unchanged since compile 3.
```chord
create the controller
  a person
```
- What happened: "You can see a controller and Nils Torrick here." In a scratch copy `proper` gives "You can see controller and Nils Torrick here." The people page says that the article on the `create` line is never read, and offers `proper` only. Neither form gives "the", though the story's own phrases call him "the controller" throughout.
- Final form: people/railway.chord:39
```chord
create the controller
  a person
```
- Cost: A wrong article on each visit to the Control Room.
- Changed the puzzle: no

### F37 — Dot is pleased when she has found it
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: change as a goal step
- Found by: reader
- Wanted: She walks to the stacks, finds the ledger, comes back with it, and is delighted.
- First attempt: compile 10.
```chord
    put the ledger on the long table
    change Dot to delighted
    say dot-found-it to the player
```
- What happened: "Unrecognized goal line: `change Dot to delighted`". F10 quotes the message in passing; this is what it cost. A step can only be something she does, so what comes of it moved to a clause on the drawers.
- Final form: places/archive.chord:74
```chord
  after Dot searching
    move the ledger to Dot
    change Dot to delighted
  end after
```
- Cost: The plan reads whole (F28), but its result is in another thing's block, and she is delighted three steps before she says so.
- Changed the puzzle: no

### F38 — He waves only once
- Kind: wrong-silently
- Topic: flow/timers
- Construct: start on an expired timer
- Found by: reader
- Known: K7
- First attempt: the line in the finished story. In a scratch copy the second ride with the signal clear prints only "Time passes..." where the first has the tiles and the lifted hand. With `restart` both rides have them.
```chord
    start the Front Carriage's slowdown when the train is at the Cordwain Road Platform and the signal handle is clear
```
- Final form: places/tunnels.chord:40
```chord
    start the Front Carriage's slowdown when the train is at the Cordwain Road Platform and the signal handle is clear
```

### F39 — Dot takes back any key
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: giving to a named person in a trait
- Found by: reader
- Known: K5
- First attempt: the lines the intent suggests, once, in the `tagged-key` trait.
```chord
  after the player giving to Dot
    move it to the Key Cage
    phrase dot-takes-key-back
  end after
```
- Final form: places/archive.chord:100
```chord
  after the player giving to Dot
    move the three key to the Key Cage
    phrase dot-takes-key-back
  end after
```

### F40 — What you are carrying
- Kind: platform-defect
- Topic: world/creating-things
- Construct: articles in a list
- Found by: reader
- Known: K10
- First attempt: the inventory on the winning play: "a handlamp, flat battery, fault book, old ticket, ledger, seven key, red lantern".
```chord
  carries the handlamp
```
- Final form: e032-metro-ghost-station.story:40
```chord
  carries the handlamp
```
