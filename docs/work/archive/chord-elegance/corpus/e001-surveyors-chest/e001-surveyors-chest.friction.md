# The Surveyor's Chest: friction log

Entries F1 to F12 were begun before the first compile, from the lines I would most have liked to write. Evidence marked "scratch story" comes from small stories under `/tmp/elegance/e001-surveyors-chest/`, run at seed 42.

### F1 — A landmark answers a verb that has no noun
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: a story action with no noun, answered by the room
- Found by: writer
- Wanted: Each of the three landmark rooms says what taking a bearing there does.
- First attempt:
```chord
create the Chimney Foot
  a room

  after the player sighting
    select on the borrowed map's state
      when blank
        change the borrowed map to one-line
        phrase first-line-drawn
```
- What happened: It compiled. In play `take bearing` at the chimney printed "You can't do that." and the clause never ran. A trait on the room does not work either: in a scratch story `create the Yard` / `a room, landmark`, with `on the player sighting` in the trait, printed the action's `otherwise refuse` phrase. The guide (behavior/on-and-after, "Verbs with nothing to act on") says a verb with no object is written on the room; that is true of the standard verbs only, and nothing tells the author so.
- Final form: e001-surveyors-chest.story:863
```chord
define action sighting
  grammar
    take [a] bearing or sighting
    take [a] bearing or sighting from here
    sight
    use or sight [the] compass
  the player must have the brass compass: no-compass
  the player must have the borrowed map: no-map
  refuse when the borrowed map is crossed: spot-already-fixed
  refuse when bearings-missing: bearings-not-known
  refuse when no-landmark-here: nothing-to-sight-on
  score fixed-the-spot worth 10
  select on the borrowed map's state
    when blank
      phrase first-line-drawn when at-the-chimney
      phrase line-spoiled when not at-the-chimney
      change the borrowed map to one-line when at-the-chimney
    when one-line
      phrase second-line-drawn when at-the-tower
      phrase line-spoiled when not at-the-tower
      change the borrowed map to two-lines when at-the-tower
      change the borrowed map to blank when not at-the-tower
    when two-lines
      phrase third-line-drawn when at-the-bridge
      phrase line-spoiled when not at-the-bridge
      award fixed-the-spot when at-the-bridge
      change the borrowed map to crossed when at-the-bridge
      change the borrowed map to blank when not at-the-bridge
  end select
```
- Cost: The puzzle left the three landmarks and became one block in the verb, with four named conditions for where the player is standing. A fourth landmark would mean editing the verb.
- Changed the puzzle: no

### F2 — Pike follows once you have met him
- Kind: said-awkwardly
- Topic: world/people
- Construct: follower with a while condition
- Found by: writer
- Wanted: Pike stands at the Market Cross until you meet him, then follows a step behind.
- First attempt:
```chord
create Desmond Pike
  a person, proper, follower while Desmond Pike is not unmet
```
- What happened: `error [analysis.conditional-composition-unsupported] Conditional composition isn't supported for `follower` — move the condition inside the trait (`on the player <action>` clauses can test it) or split the behavior.` The trait is the platform's, so there is no inside to move it to. Plain `follower` printed "Desmond Pike follows you." after every single step.
- Final form: e001-surveyors-chest.story:23
```chord
  on every turn while pike-is-left-behind
    move Desmond Pike here
    phrase pike-catches-up
  end on
```
- Cost: The following is done by hand: a named condition, a move and a cycling phrase in the story header, away from Pike.
- Changed the puzzle: no

### F3 — Pike will not go up the tower
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: another person entering a room, refused
- Found by: writer
- Wanted: Pike follows you everywhere, but he will not climb the tower stair.
- First attempt:
```chord
create the Church Tower
  a room

  on Desmond Pike entering
    refuse pike-no-stairs
  end on
```
- What happened: It compiled. With `follower` on Pike the game printed "Church Tower ... Desmond Pike follows you." The refusal was never asked for.
- Final form: e001-surveyors-chest.story:1110
```chord
define condition pike-is-left-behind: Desmond Pike is not unmet and Desmond Pike is not here and the player is in the Drowned Village and the player is not in the Church Tower
```
- Cost: The tower is one more term in the condition that moves him, and the line about his cuffs is a separate clause on the tower.
- Changed the puzzle: no

### F4 — A room refuses to be entered
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: on the player entering in a room, with refuse or must
- Found by: writer
- Wanted: The soft middle of the flat will not take you until the hurdle is down.
- First attempt:
```chord
create the Soft Middle
  a room

  on the player entering
    the sheep hurdle must be in the Near Flat: nothing-to-stand-on
  end on
```
- What happened: It compiled and the player walked in. Smallest case (scratch story): `create the Pen` / `a room` / `on the player entering` / `refuse when the player has the plank: no-planks`. With the plank in hand, `east` printed "Pen / A pen." The primer says that on a room `entering` is the player's arrival, and `on` clauses may refuse, so the two together read as a promise.
- Final form: e001-surveyors-chest.story:722
```chord
  south is blocked while the sheep hurdle is not in the Near Flat or the player has the sheep hurdle: nothing-to-stand-on
```
- Cost: The rule moved off the mud and on to the exit that leads to it.
- Changed the puzzle: no

### F5 — The hurdle is lying in the room, not in your arms
- Kind: wrong-silently
- Topic: behavior/conditions
- Construct: is in a room, of a thing somebody is carrying
- Found by: writer
- Wanted: You can cross only when the hurdle has been laid on the near flat.
- First attempt:
```chord
  south is blocked while the sheep hurdle is not in the Near Flat: nothing-to-stand-on
```
- What happened: It compiled, and the player crossed with the hurdle still under one arm. Scratch story: `phrase plank-in-yard when the plank is in the Yard` printed "IN YARD." both before and after `take plank`. `is in` counts what the player carries, and no form says "lying here".
- Final form: e001-surveyors-chest.story:722
```chord
  south is blocked while the sheep hurdle is not in the Near Flat or the player has the sheep hurdle: nothing-to-stand-on
```
- Cost: A second test, "or the player has the sheep hurdle", which would need a third for a hurdle carried by somebody else.
- Changed the puzzle: no

### F6 — Orrin refuses everything except tobacco
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: a general refusal beside a clause that names the other noun
- Found by: writer
- Wanted: Give Orrin the tobacco and he trades; give him anything else and he refuses it.
- First attempt:
```chord
  on the player giving
    refuse orrin-not-that
  end on

  on the player giving the tobacco tin
    move the tobacco tin to Orrin Tull
    change Orrin Tull to smoking
  end on
```
- What happened: It compiled, and giving Mabel the dog, written the same way, printed "I've enough to sweep round". The general refusal wins whichever clause is first, and also when the named clause is on the thing given (`giving to Ann`). Scratch stories: with `refuse` in the general clause, `give dog to ann` printed GENERAL; with `phrase` in it (tried on `showing`), the named clause won. So the same two heads rank one way for `phrase` and the other way for `refuse`. The only sign was a failed derived test, `expected "Orrin Tull"`. With no general clause at all the platform hands the thing over: "You give the coin to Ann."
- Final form: e001-surveyors-chest.story:810
```chord
define trait unwanted
  on the player giving
    refuse when Orrin Tull is here: orrin-not-that
    refuse when Mabel Crane is here and dressed-as-the-board: mabel-not-to-the-board
    refuse when Mabel Crane is here: mabel-not-that
  end on
end trait
```
- Cost: The refusal moved off the two people and on to nine things, through a trait that asks who is standing nearby.
- Changed the puzzle: no

### F7 — A question asked only while he has something to sell
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: then asks inside select
- Found by: writer
- Wanted: While Orrin is still caulking he asks what you have got; once he has been paid he just repeats the bearing.
- First attempt:
```chord
  about "bearing":
    select on Orrin Tull's state
      when caulking
        phrase orrin-names-his-price
        then asks the-swap
      when smoking
        phrase orrin-bearing-again
    end select
```
- What happened: It compiled. In play: "One of the story's rules failed here: Conversation statement `then-open` outside dialogue dispatch. (line 943)". `then asks the-swap when Orrin Tull is caulking` is refused: `error [parse.then-exchange] Expected an exchange key after `then asks` — a single kebab-case word`. The initiative page warns that `then asks` does not work inside a block, but only for initiative rows.
- Final form: e001-surveyors-chest.story:999
```chord
define exchange the-swap for Orrin Tull
  answer "nothing", "no", "none":
    phrase orrin-nothing when Orrin Tull is caulking
    phrase orrin-bearing-again when Orrin Tull is smoking
  answer "money", "shillings", "yes", "a shilling":
    phrase orrin-money when Orrin Tull is caulking
    phrase orrin-bearing-again when Orrin Tull is smoking
  answer "tobacco", "tobacco tin", "a tin":
    phrase orrin-hand-it-over
end exchange
```
- Cost: The question is asked even when it has been settled, so every answer to it carries two lines, one for each of his states.
- Changed the puzzle: no

### F8 — Orrin calls after you when you walk off
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: on leaving in an exchange
- Found by: writer
- Wanted: Walk away from his question and he calls after you that it will keep.
- First attempt:
```chord
define exchange the-swap for Orrin Tull
  on leaving:
    phrase orrin-calls-after
```
- What happened: It compiled and never ran. Scratch story: neither walking out of the room nor `goodbye` ("You say goodbye to Ann.") printed the row. The exchanges page says the row "fires when the player does something instead of replying". This is a different row from the silent `on silence`.
- Final form: e001-surveyors-chest.story:999
```chord
define exchange the-swap for Orrin Tull
  answer "nothing", "no", "none":
    phrase orrin-nothing when Orrin Tull is caulking
    phrase orrin-bearing-again when Orrin Tull is smoking
  answer "money", "shillings", "yes", "a shilling":
    phrase orrin-money when Orrin Tull is caulking
    phrase orrin-bearing-again when Orrin Tull is smoking
  answer "tobacco", "tobacco tin", "a tin":
    phrase orrin-hand-it-over
end exchange
```
- Cost: The line was cut.
- Changed the puzzle: no

### F9 — Mabel will not speak to the coat
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: on the player asking beside a topic table
- Found by: writer
- Wanted: Whatever you say to her while you wear the Water Board coat, she says nothing to you.
- First attempt:
```chord
  on the player asking, telling, talking
    refuse when the player wears the Water Board coat: mabel-not-to-the-board
  end on
```
- What happened: It works for `talk to mabel` and for a topic she has no row for. A topic with a row goes round it: "Forty years of my mother's blacklead on that range," she told the coat. The page says both that a miss "falls to" the clause and, of a book, that the clause "is consulted first, as `on the player asking` is for a person". Only the first is true.
- Final form: e001-surveyors-chest.story:937
```chord
define topics for Mabel Crane
  about "fray", "mr fray", "ansel fray", "surveyor", "bearing", "bearings":
    phrase mabel-not-to-the-board when dressed-as-the-board
    phrase mabel-fray-guarded when not dressed-as-the-board and Mabel Crane is guarded
    phrase mabel-fray when not dressed-as-the-board and Mabel Crane is kindly
  about "chest", "pay chest", "wages", "money":
    phrase mabel-not-to-the-board when dressed-as-the-board
    phrase mabel-chest when not dressed-as-the-board
  about "house", "kitchen", "farm", "home":
    phrase mabel-not-to-the-board when dressed-as-the-board
    phrase mabel-house when not dressed-as-the-board
```
- Cost: All nine topic rows carry the same `when dressed-as-the-board` line, and every other line in them carries `not dressed-as-the-board`. A tenth row that forgets it is wrong in silence.
- Changed the puzzle: no

### F10 — People greet the coat and not the clerk
- Kind: said-awkwardly
- Topic: characters-and-conversation/greetings
- Construct: a condition on a greeting row
- Found by: writer
- Wanted: Dressed as the Water Board, you are greeted differently.
- First attempt:
```chord
  first time, when the player wears the Water Board coat: phrase orrin-hello-board
```
- What happened: Scratch story: `error [parse.greetings-colon] Expected `:` after the boundary head.` Initiative rows take exactly this `, when`; greeting rows and topic rows do not.
- Final form: e001-surveyors-chest.story:970
```chord
define greetings for Orrin Tull
  first time:
    phrase orrin-hello when not dressed-as-the-board
    phrase orrin-hello-board when dressed-as-the-board
  on return:
    phrase orrin-again
```
- Cost: The condition moves to each phrase line and is written twice, once with `not`.
- Changed the puzzle: no

### F11 — Ten turns of water
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: a timer that is only a length of time
- Found by: writer
- Wanted: The water covers the flat for ten turns and then drains away.
- First attempt:
```chord
define timer ebb
  10 turns
end timer
```
- What happened: Scratch story: `error [parse.timer-state] Expected a state name (one word), `meanwhile`, or `interrupted one chance in <n>` inside `define timer`.`
- Final form: e001-surveyors-chest.story:908
```chord
define timer ebb
  brimming
  standing
  settling
  slackening
  turning
  falling
  thinning
  draining
  shining
  sinking
end timer
```
- Cost: Ten invented words that nothing ever reads. To change ten to twelve you must think of two more.
- Changed the puzzle: no

### F12 — Offering tobacco and handing it over are one act
- Kind: cannot-be-said
- Topic: characters-and-conversation/exchanges
- Construct: an answer that carries out a command
- Found by: writer
- Wanted: When Orrin asks what you have got and you say "tobacco", the trade happens.
- First attempt:
```chord
  answer the tobacco tin:
    the player gives the tobacco tin to Orrin Tull
```
- What happened: Scratch story: `error [analysis.act-player-actor] `the player gives the coat to Ann` — the player cannot be made to act; an acting statement names a character.` The only other way is to copy the whole trade into the answer. `answer the tobacco tin:` also failed while the tin was in Mabel's pocket: "I don't know the verb "tobacco"."
- Final form: e001-surveyors-chest.story:1006
```chord
  answer "tobacco", "tobacco tin", "a tin":
    phrase orrin-hand-it-over
```
- Cost: He tells you to hand it over, and the player types a second command.
- Changed the puzzle: no

### F13 — Tools: the bare verb, the right tool, the wrong tool
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: an optional second noun with a requirement on it
- Found by: writer
- Wanted: `scrape step` and `scrape step with scraper` both work; `scrape step with map` is refused.
- First attempt:
```chord
define action scraping
  grammar
    scrape the target
    scrape the target with the tool
  the tool is an instrument
  the tool must be the hoof scraper: wrong-tool
```
- What happened: First `error [analysis.slot-identity-test] `the tool is the hoof scraper` asks which thing the player named.` With `the tool must be a blade`, and an empty trait `blade` on the scraper, it compiled, and plain `scrape doorstep` with no tool named printed the wrong-tool line. A requirement on a noun the player did not give counts as failed, and nothing says so.
- Final form: e001-surveyors-chest.story:836
```chord
define action scraping
  grammar
    scrape or scour or clean or scrub the target
    scrape or scour or clean [the] mud or silt or crust off or from the target
  the target must be reachable
  otherwise refuse nothing-to-scrape

define action scraping-with
  grammar
    scrape or scour or clean or scrub the target with the tool
  the tool is an instrument
  the target must be reachable
  the tool must be a blade: wrong-tool
  otherwise refuse nothing-to-scrape
```
- Cost: Two actions with nearly the same grammar, a trait with nothing in it, and a clause head that lists both verbs.
- Changed the puzzle: no

### F14 — Constable Wren remembers that he turned you away
- Kind: cannot-be-said
- Topic: behavior/refusals
- Construct: a refusal or blocked exit that leaves a trace
- Found by: writer
- Wanted: If he has turned you back in your own clothes, he looks at you longer when you return in the coat.
- First attempt:
```chord
  south is blocked while not dressed-as-the-board: wren-turns-you-back
    change Constable Wren to doubtful
```
- What happened: Scratch story: `error [analysis.trait-not-declared] Trait `change ann to doubtful` is not declared (`define trait change ann to doubtful`) and is not a v1 adjective.`, which does not say that a blocked line takes only a phrase key. In a clause the change may not come first either. Scratch story: `error [analysis.refusal-after-mutation] Refusal after mutation — move the check above the first set/change/move`, and nothing after a refusal runs.
- Final form: e001-surveyors-chest.story:668
```chord
  after the player entering
    change Constable Wren to doubtful when not dressed-as-the-board
  end after
```
- Cost: He is doubtful if he has only seen you in your own clothes, whether or not you tried to pass. The two are nearly the same in play, and they are not what I meant.
- Changed the puzzle: no

### F15 — Mabel comes to like you
- Kind: cannot-be-said
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: changing what a person feels during play
- Found by: writer
- Wanted: She is wary of you until you bring the dog home, and after that she likes you.
- First attempt:
```chord
    make Mabel Crane like the museum clerk
```
- What happened: Scratch story: `error [parse.make-verb] Expected `wear`, `take off`, `know`, `remember`, `forget`, `stop remembering` or `start remembering``. A feeling can be read (`when Ann feels wary of the clerk` works), but no statement writes one, and the guide page does not say that it is fixed.
- Final form: e001-surveyors-chest.story:544
```chord
  states: guarded, kindly
  mood suspicious
  feels wary of the museum clerk
  knows frays-lodging, witnessed, certain
```
- Cost: A state, `guarded, kindly`, says what the feeling should say. The `feels wary of the museum clerk` line is still there and is still true at the end, when she plainly is not.
- Changed the puzzle: no

### F16 — A constable who never takes a bribe
- Kind: cannot-be-said
- Topic: characters-and-conversation/principles
- Construct: a principle outside the seven categories
- Found by: writer
- Wanted: He never takes a bribe and he never lets the public past, and those are the two things he is made of.
- First attempt:
```chord
  never takes a bribe
```
- What happened: Scratch story: `error [analysis.unknown-act-category] `takes a bribe` is not an act category — the vocabulary: betrays a confidence, lies, harms, steals, breaks a promise, abandons, trespasses.` The seven are fixed. Personality, mood and temperament words can all be added to; principles cannot.
- Final form: e001-surveyors-chest.story:685
```chord
  never breaks a promise
  answers honestly

  A young constable in full uniform, helmet included, in ninety degrees. He has a folding chair and is not sitting on it.

  on the player giving, showing
```
- Cost: His principle in the file is the nearest one on the list, and it does nothing in this story. What makes him honest is a refusal and a blocked exit.
- Changed the puzzle: no

### F17 — Any of three landmarks
- Kind: wrong-silently
- Topic: behavior/requirements
- Construct: must be in one place or another
- Found by: writer
- Wanted: You must be at one of the three landmarks to take a bearing.
- First attempt:
```chord
  the player must be in the Church Tower or in the Packhorse Bridge or in the Chimney Foot: nothing-to-sight-on
```
- What happened: My very first line, `the player must be in any landmark`, was refused: `No entity named `any landmark`.` The `or` form compiles. Scratch story, `the player must be in the Yard or in the Barn: aa`: it let the player act in the Yard and refused in the Barn. Everything after `or` is dropped without a word.
- Final form: e001-surveyors-chest.story:861
```chord
define condition no-landmark-here: not at-the-chimney and not at-the-tower and not at-the-bridge
```
- Cost: The requirement is turned inside out: a condition for not being at any of the three, used with `refuse when`.
- Changed the puzzle: no

### F18 — A score named on the map and won on the bridge
- Kind: diagnostic-misled
- Topic: flow/scoring
- Construct: awarding a score that another thing owns
- Found by: writer
- Wanted: The map owns the points for fixing the spot; the third bearing awards them.
- First attempt:
```chord
create the borrowed map aka map
  a thing, singular, readable
  score fixed-the-spot worth 10

## in the Packhorse Bridge

        award fixed-the-spot
```
- What happened: `error [analysis.unknown-score] `fixed-the-spot` is not a declared score of this owner or the story — did you mean `fixed-the-spot`?.` It offers the word I had written. It does not say who owns the score, or that it could be named from elsewhere.
- Final form: e001-surveyors-chest.story:874
```chord
  score fixed-the-spot worth 10
```
- Cost: None once understood: the score moved to the owner of the clause.
- Changed the puzzle: no

### F19 — A thing kept in Orrin's Shed
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: placement in a room whose name has no article
- Found by: writer
- Wanted: The shelves are in Orrin's Shed, and the turf is on Heron Knoll.
- First attempt:
```chord
create the shelves
  a supporter, plural of shelf, scenery
  in Orrin's Shed
```
- What happened: `error [analysis.trait-not-declared] Trait `in orrin's shed` is not declared (`define trait in orrin's shed`) and is not a v1 adjective.` It should say that a placement line needs `the`. Exits do not need it: `north to Orrin's Shed` is accepted.
- Final form: e001-surveyors-chest.story:261
```chord
  in the Orrin's Shed
```
- Cost: "in the Orrin's Shed", "in the Smithy Lane", "in the Heron Knoll": not English, in seven places.
- Changed the puzzle: no

### F20 — One sun over two regions
- Kind: said-awkwardly
- Topic: world/regions
- Construct: scenery shared by several regions
- Found by: writer
- Wanted: The same sky is over the rim, the village and the flat.
- First attempt:
```chord
create the sun aka sky, sunlight
  a thing, singular, scenery
  in the Rim and the Drowned Village and the Mud Flat
```
- What happened: `error [analysis.backdrop-not-room] `Rim` is not a room — a backdrop's list names the rooms it is present in.` One region alone is accepted, and so is a list of rooms, but not a list of regions. The message does not mention that a single region works.
- Final form: e001-surveyors-chest.story:67
```chord
create the sun aka sky, sunlight
  a thing, singular, scenery
  in the Drowned Village
```
- Cost: The rim has no sky: there `x sky` answers "You can't see any such thing."
- Changed the puzzle: no

### F21 — Pike's own arrival is not heard
- Kind: wrong-silently
- Topic: behavior/what-a-clause-can-bind
- Construct: on every turn on a person who is moved by it
- Found by: writer
- Wanted: On his own turn Pike catches you up, and the game says so.
- First attempt:
```chord
create Desmond Pike
  on every turn while pike-is-left-behind
    move Desmond Pike here
    phrase pike-catches-up
  end on
```
- What happened: He moved and the line was lost: "Smithy Lane ..." and nothing after it. The words are hidden because of where he stood when the clause began, though he is beside the player by the time the phrase runs. Moving the same clause to the story header printed "Desmond Pike strolls after you".
- Final form: e001-surveyors-chest.story:23
```chord
  on every turn while pike-is-left-behind
    move Desmond Pike here
    phrase pike-catches-up
  end on
```
- Cost: His behaviour is in the story header and not with him.
- Changed the puzzle: no

### F22 — Reading a postcard
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: readable without with text
- Found by: writer
- Wanted: The postcard can be read, and its description says what is on the back.
- First attempt:
```chord
create the postcard aka card
  a thing, singular, readable
  in the letter rack

  A picture postcard of Nether Skelder.
```
- What happened: It compiled. `read postcard` printed "The postcard reads:" and then nothing at all. The compiler could have asked for the text.
- Final form: e001-surveyors-chest.story:313
```chord
  on the player reading
    phrase postcard-back
  end on
```
- Cost: A clause and a phrase.
- Changed the puzzle: no

### F23 — Speaking to her twice
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: talk to while the talk is still open
- Found by: writer
- Wanted: If you talk to Mabel again without leaving, she says something, or the game says you are already talking.
- First attempt:
```chord
define greetings for Mabel Crane
  first time:
    phrase mabel-hello
  on return:
    phrase mabel-again when Mabel Crane is guarded
```
- What happened: `talk to mabel` greets you. `talk to mabel` straight afterwards prints "Mabel Crane doesn't respond.", which is untrue of a person who has just answered. After leaving the room and coming back, "You again" prints.
- Final form: e001-surveyors-chest.story:929
```chord
define greetings for Mabel Crane
  first time:
    phrase mabel-hello
  on return:
    phrase mabel-again when Mabel Crane is guarded
    phrase mabel-again-kindly when Mabel Crane is kindly
```
- Cost: None in the code; the bad line stays.
- Changed the puzzle: no

### F24 — Show Pike the map
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: order of when lines around a change
- Found by: writer
- Wanted: The first time he corrects the map, later he says he already has, and if the spot is marked he is off.
- First attempt:
```chord
    change Desmond Pike to corrected
    phrase pike-corrects-the-map when Desmond Pike is trailing
    phrase pike-has-seen-it when Desmond Pike is corrected
```
- What happened: Scratch story with the same three lines: only the second phrase printed, on the very first showing. Each `when` reads the world as it stands at that line, so with the change first the correction can never print. `lose ... when` does not stop the clause either.
- Final form: e001-surveyors-chest.story:362
```chord
  on the player showing the borrowed map
    lose pike-gets-there-first when the borrowed map is crossed
    phrase pike-has-seen-it when Desmond Pike is corrected and the borrowed map is not crossed
    phrase pike-corrects-the-map when Desmond Pike is trailing and the borrowed map is not crossed
    award let-pike-talk when the borrowed map is not crossed
    change Desmond Pike to corrected when the borrowed map is not crossed
  end on
```
- Cost: The lines work in this order only, and four of the five repeat the same test of the map.
- Changed the puzzle: no

### F25 — Mabel's mood after the dog
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: change mood
- Found by: writer
- Known: K2
- First attempt:
```chord
    change mood to content
```
- Final form: e001-surveyors-chest.story:560
```chord
    change Mabel Crane to kindly
```

### F26 — The sounds of the village
- Kind: wrong-silently
- Topic: world/regions
- Construct: on every turn in a region
- Found by: writer
- Known: K8
- First attempt:
```chord
create the Drowned Village
  a region

  on every turn while one chance in 9
    phrase village-air
  end on
```
- Final form: e001-surveyors-chest.story:19
```chord
  on every turn while the player is in the Drowned Village and one chance in 9
    phrase village-air
  end on
```

### F27 — Asking one person about another
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: a topic row that names an absent person
- Found by: writer
- Known: K4
- First attempt:
```chord
  about Orrin Tull: phrase mabel-orrin
```
- Final form: e001-surveyors-chest.story:952
```chord
  about "orrin", "orrin tull", "tull", "diver", "tobacco":
    phrase mabel-not-to-the-board when dressed-as-the-board
    phrase mabel-orrin when not dressed-as-the-board
```

### F28 — Three reasons not to go south
- Kind: read-well
- Topic: world/exits-and-blocked-exits
- Construct: several blocked lines on one direction
- Final form: e001-surveyors-chest.story:662
```chord
  south is blocked while not dressed-as-the-board: wren-turns-you-back
  south is blocked while the borrowed map is not crossed: no-reason-to-go
  south is blocked while the Mud Flat is flooded: flat-under-water
```

### F29 — The siren
- Kind: read-well
- Topic: flow/timers
- Construct: a timer with a line for each turn
- Final form: e001-surveyors-chest.story:895
```chord
define timer sluice
  winding
    The siren winds itself down. Far off, on the dam, somebody spits on his hands.
  creaking
    From the dam comes the creak of an iron wheel, and then another creak.
  grinding
    Iron grinds on iron. All over the wet flat, small birds get up at once.
  dripping
    There is a sound from the dam like a bath being thought about.
  roaring
    The sound from the dam is not a drip any more.
end timer
```

### F30 — Orrin rows over
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: a goal that crosses the map
- Final form: e001-surveyors-chest.story:246
```chord
  goal fetch-the-clerk, critical
    active when the Mud Flat is flooded and the player is in Heron Knoll
    act orrin-pushes-off
    move to Heron Knoll
    say orrin-get-in to the player
  end goal
```

### F31 — A way that exists only when there is water
- Kind: read-well
- Topic: world/exits-and-blocked-exits
- Construct: a one-way exit with while
- Final form: e001-surveyors-chest.story:190
```chord
  south to Heron Knoll, one-way while the Mud Flat is flooded and the player is in Heron Knoll
```

### F32 — The flat seen dry and seen wet
- Kind: read-well
- Topic: world/prose-paragraphs-and-markers
- Construct: two gated phrases in one description
- Final form: e001-surveyors-chest.story:1112
```chord
define phrase the-flat-dry while the Mud Flat is drained
  South of it the mud is wet, brown and shining.
end phrase

define phrase the-flat-wet while the Mud Flat is flooded
  South of it is a yard of brown water, sliding past.
end phrase
```

### F33 — Constable Wren's small habits
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: beats that rotate
- Final form: e001-surveyors-chest.story:1072
```chord
define manner for Constable Wren
  when Constable Wren is calm:
    beat "He makes a note of it, and of the time."
    beat "He straightens his helmet, which was straight."
    beat "He looks at the mud, in case it has tried anything."
end manner
```

### F34 — You cannot start until you know the bearings
- Kind: two-ways
- Topic: behavior/conditions
- Construct: a condition on what the player knows
- Found by: reader
- Wanted: You cannot take a bearing until you know both bearings and the order.
- First attempt:
```chord
define condition bearings-missing: not the player knows first-bearing or not the player knows second-bearing or not the player knows bearing-order
```
- What happened: This line is suggested by the intent; the writer never tried it. The story asks instead whether a step is dirty, whether Orrin is at his caulking and whether Pike has been corrected, and lets those three stand for what is in the player's head. The plainer form works. Scratch copy: with the line above, `mood calm` on the clerk, and `make the museum clerk know first-bearing` (and the other two) in the three clauses where each is learned, all 123 judged turns pass and the output of every turn is the same. It is hard to find. The guide's conditions page and the primer list the predicates and leave `knows` out; the statements page shows how to give knowledge and not how to ask about it. Only the grammar file, `packages/chord/chord.ebnf`, has it as a condition.
- Final form: e001-surveyors-chest.story:853
```chord
define condition bearings-missing: the doorstep is crusted or Orrin Tull is caulking or Desmond Pike is not corrected
```
- Cost: The rule reads three other things' states. If Orrin ever stopped smoking, the player would forget the bearing.
- Changed the puzzle: no

### F35 — The constable salutes as you go by
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: a phrase in on the player going, on the room being left
- Found by: reader
- Wanted: As you pass him in the coat, Constable Wren looks at you and salutes, and then you are on the mud.
- First attempt:
```chord
create the Mud Edge
  a room

  on the player going
    phrase wren-salutes-slowly when dressed-as-the-board and the borrowed map is crossed
  end on
```
- What happened: This line is suggested by the intent. In the story the salute is printed by the region you walk into, so the game prints "Near Flat", then its description, and only then "Constable Wren looks at the coat", when he is a room behind you. Scratch copy: the clause above compiled and changed nothing in the output of any turn. With no condition on it, the phrase still never printed. In the same place `refuse` does stop the player, so the clause runs and its words are lost. `after the player going` prints, but also after the new room's description.
- Final form: e001-surveyors-chest.story:59
```chord
  after the player entering
    phrase wren-salutes when sluice has not started and Constable Wren is untroubled
    phrase wren-salutes-slowly when sluice has not started and Constable Wren is doubtful
```
- Cost: His salute belongs to the mud and is timed by the siren's timer, and it comes after you have passed him.
- Changed the puzzle: no

### F36 — A way across the water for Orrin alone
- Kind: said-awkwardly
- Topic: world/exits-and-blocked-exits
- Construct: an exit only one person may use
- Found by: reader
- Wanted: When the water comes, Orrin can row from the slipway to the knoll. Nobody can walk it.
- First attempt:
```chord
  south to Heron Knoll, one-way while the Mud Flat is flooded
```
- What happened: This line is suggested by the intent. Scratch copy: with it, a player who goes back to the slipway while the flat is flooded types `south` and is on Heron Knoll, over the water and with no boat. Without any exit Orrin never comes: his goal does nothing and says nothing, and after six turns of waiting on the knoll the player was still alone. An exit's `admits` list takes vehicles and `pushing`, not people. The story shuts the way to the player by opening it only when the player is already at the other end. F31 records the same line as one that reads well; what it says and what it is for are different things.
- Final form: e001-surveyors-chest.story:190
```chord
  south to Heron Knoll, one-way while the Mud Flat is flooded and the player is in Heron Knoll
```
- Cost: A condition on where the player is stands for "only Orrin". It would let a second person through.
- Changed the puzzle: no

### F37 — Orrin puts his shoulder to the boat
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: act step, out of the player's sight
- Found by: reader
- Wanted: The water comes, and Orrin launches the boat on his own account and rows over.
- First attempt:
```chord
    act orrin-pushes-off
```
- What happened: The compile log shows this line going in at compile 9 and staying. "Orrin knocks out his pipe, looks at the water, and puts his shoulder to the boat" is printed on no turn of the play script. It cannot be: the goal is active only while the player is on the knoll, and at that step Orrin is at the slipway. The guide says that `act` "narrates one", and does not say that the player must be there. The compiler and the test run say nothing about a line that can never be read.
- Final form: e001-surveyors-chest.story:248
```chord
    act orrin-pushes-off
```
- Cost: The launch is lost. The player sees only the arrival. F30, which says this goal reads well, includes the lost line.
- Changed the puzzle: no

### F38 — Vain, curious, cunning, loyal, and none of it matters
- Kind: wrong-silently
- Topic: characters-and-conversation/personality-and-temperament
- Construct: personality, temperament and principle words that nothing reads
- Found by: reader
- Wanted: Pike is vain and curious, and so he cannot leave a mistake alone. Mabel knows where Fray lodged, and tells you when she warms.
- First attempt:
```chord
  a person, proper, very vain, curious
  temperament desire over honor
```
- What happened: The lines are in the finished story and do nothing. Scratch copy: I took out every personality word, both temperaments, the constable's principles, and Mabel's `feels` and `knows` lines, and set every mood to calm. The output of all 229 turns of the play script was the same, letter for letter. The guide does say that these words do not generate behaviour on their own. The compiler accepts them without a remark that nothing in the story reads them.
- Final form: e001-surveyors-chest.story:351
```chord
  a person, proper, very vain, curious
```
- Cost: The four people are described twice: once in words that have no effect, and again in the states and clauses that do the work. A reader of the code would take the first for the cause.
- Changed the puzzle: no

### F39 — A doorstep, a diver and a mud flat, each in two conditions
- Kind: two-ways
- Topic: world/per-entity-phrase-overrides
- Construct: a description that depends on a state
- Found by: reader
- Wanted: The doorstep, the turf, Orrin and the flat each look different before and after.
- First attempt:
```chord
  phrase detail while the turf is dug:
    A neat oblong hole, with rust in the bottom.
```
- What happened: The story does this in three ways. The doorstep and the turf use an `on the player examining` clause with a line for each state. Orrin has `phrase detail while` (line 225). The flat has two gated phrases spliced into the description (line 666). Nothing in the guide sets the three side by side or says when to use which. They are not quite equal: scratch copy, the turf with two `phrase detail` lines and no description printed "The turf is just a turf. A neat oblong hole, with rust in the bottom."
- Final form: e001-surveyors-chest.story:775
```chord
  on the player examining
    phrase turf-whole when the turf is whole-turf
    phrase turf-dug when the turf is dug
  end on
```
- Cost: Three shapes for one idea in one story.
- Changed the puzzle: no

### F40 — A description nobody can read
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: a description beside an on examining clause that always answers
- Found by: reader
- Wanted: The pay book is a narrow account book in oilcloth, and when you read it you learn the truth about Fray.
- First attempt:
```chord
  on the player examining, reading
    phrase pay-book-reads
  end on

  A narrow account book in oilcloth.
```
- What happened: These are the finished lines, and they were so from the start. Scratch copy: `x pay book` prints "Forty-one names, and what each was owed..." and never the description. With `examining` taken off the head, it prints "A narrow account book in oilcloth." The field notebook is the same: "Fray's own field notebook, in red leather" sits above a clause that refuses `examining` every time. The compiler could see that the clause has no condition and that the paragraph can never be shown.
- Final form: e001-surveyors-chest.story:802
```chord
  on the player examining, reading
    phrase pay-book-reads
  end on

  A narrow account book in oilcloth.
```
- Cost: Two descriptions were written that no player can see.
- Changed the puzzle: no

### F41 — The water is a coat
- Kind: wrong-silently
- Topic: world/creating-things
- Construct: a word inside a thing's name answers for something else
- Found by: reader
- Wanted: When the flat is flooded you can look at the water.
- First attempt:
```chord
create the Water Board coat aka coat, oilskin, uniform
```
- What happened: Scratch copy: at the mud edge, under the sentence "South of it is a yard of brown water, sliding past", `x water` prints "A long black oilskin with SKELDER WATER BOARD across the back in yellow." The same happens on the knoll with the lake all round. The player is wearing the coat, and "water" is one of the words of its name. The game does not say which thing it took the word to mean. The test run's list of nouns that cannot be examined cannot catch this, because the noun is answered.
- Final form: e001-surveyors-chest.story:138
```chord
create the Water Board coat aka coat, oilskin, uniform
```
- Cost: The story's most important noun is answered by a coat wherever the coat goes.
- Changed the puzzle: no

### F42 — He makes a note of it, before there is an it
- Kind: platform-defect
- Topic: characters-and-conversation/manner
- Construct: where a beat is printed
- Found by: reader
- Wanted: Constable Wren answers you, with some small piece of business beside the words.
- First attempt:
```chord
    beat "He makes a note of it, and of the time."
```
- What happened: The beat is a paragraph of its own, printed before the reply. The first thing you see when you first speak to him is "He makes a note of it, and of the time." and only then ""Afternoon," says Constable Wren." At that moment nobody has been named and there is nothing to note. With Pike in the room as well, "He" could be either of them. It is so every time you greet him or ask him something. The guide says "printed alongside the reply"; its own examples also start with "He". It gives no way to put the beat after the words. F33 records the block as one that reads well, and as code it does.
- Final form: e001-surveyors-chest.story:1072
```chord
define manner for Constable Wren
  when Constable Wren is calm:
    beat "He makes a note of it, and of the time."
```
- Cost: None in the code. The sentences come out in the wrong order.
- Changed the puzzle: no

### F43 — If you have not brought the spade
- Kind: diagnostic-misled
- Topic: behavior/conditions
- Construct: does not have, does not wear
- Found by: reader
- Wanted: If you do not have the spade, Orrin throws you one.
- First attempt:
```chord
    phrase orrin-brings-the-spade when the player does not have the spade and the turf is whole-turf
```
- What happened: The compile log, compile 3: `error [analysis.unknown-entity] No entity named `player does not have the spade and the turf`.` and, for the same line, `error [analysis.unknown-value] `whole-turf` is not a state or a known trait.` `does not wear` failed the same way in four more places. The message takes the whole condition for a name and does not mention `not the player has`, which the conditions page does give. The writer changed all six lines and did not log it.
- Final form: e001-surveyors-chest.story:766
```chord
    phrase orrin-brings-the-spade when not the player has the spade and the turf is whole-turf
```
- Cost: "when not the player has the spade" is not English. The coat's version was hidden behind the name `dressed-as-the-board`.
- Changed the puzzle: no

### F44 — The doorstep may answer its own verb only through a trait
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: on clause for a story verb, on the thing itself
- Found by: reader
- Wanted: You scrape the doorstep clean, and there is the bearing.
- First attempt:
```chord
create the doorstep aka step, crust, letters
  a thing, singular, scenery
  in the Lodging House
  states: crusted, scraped

  on the player scraping, scraping-with
```
- What happened: This line is suggested by the intent; the writer used a trait from the first compile. Scratch copy: `[analysis.story-action-on-clause] `on the player scraping` in `doorstep`'s block would never run: `scraping` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause.` The message is clear. The rule is the trouble: `on the player taking` may be written on a thing, and so may `digging`, but a verb of the story's own may not.
- Final form: e001-surveyors-chest.story:823
```chord
define trait silted
  states: crusted, scraped
  score first-bearing worth 10
```
- Cost: A trait that one thing has. The doorstep's states, its points and what happens to it are 330 lines away from the doorstep.
- Changed the puzzle: no

### F45 — If you are on the flat when the water comes
- Kind: said-awkwardly
- Topic: flow/endings
- Construct: lose when, followed by what happens otherwise
- Found by: reader
- Known: K17
- First attempt:
```chord
  when sluice expires
    lose washed-away when the player is in the Mud Flat
    change the Mud Flat to flooded
    phrase water-comes
```
- Final form: e001-surveyors-chest.story:28
```chord
  when sluice expires
    lose washed-away when the player is in the Mud Flat
    change the Mud Flat to flooded when the player is not in the Mud Flat
    phrase water-comes when the player is not in the Mud Flat
```
