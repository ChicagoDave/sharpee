# Friction log: The Understudy

Where the story differs from the intent file for reasons that are not the language: the map came to twenty-five rooms, not twenty-three; the glass is listed in the far wing as well as being under the table; and Mr Pomfret has nobody near him to interrupt until the company is called, so he interrupts only on the stage.

### F1 — Two different reasons not to walk on stage
- Kind: read-well
- Topic: world/exits-and-blocked-exits
- Construct: two blocked lines on one exit
- Final form: e008-the-understudy.story:289
```chord
  east is blocked while the house curtain is jammed and in-mufti: hauled-back
  east is blocked while the house curtain is jammed and half-dressed: half-a-maid
```

### F2 — Hold the glass against the stick, either way round
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: symmetric two-noun action
- Found by: writer
- Wanted: Comparing the glass with a stick, or a stick with the glass, is one act with one answer.
- First attempt:
```chord
  after the player comparing the brick stick
    change the brick stick to matched
    phrase brick-matches
  end after
```
- What happened: In the glass's block this was refused: "`comparing` acts on one thing, so this head cannot name `the brick stick` as a second", although `comparing` is my own action and its grammar has two slots. I then put the clause in a trait on the sticks. It compiled, `compare brick stick with glass` worked, and `compare glass with brick stick` answered "There is nothing to be learned from putting those side by side." The smallest change that shows the cause is the order of the nouns: a story action runs the clauses of the first noun only, where the standard two-noun actions run both. What works is a second answer on the glass, in its trait, where `when the target is the brick stick` is allowed even though a `define action` refuses the same test.
- Final form: e008-the-understudy.story:88
```chord
  on the player comparing
    refuse when it is rinsed: print-has-gone
    refuse when it is filled: print-has-gone
    phrase pink-does-not-match when the target is the pink stick
    phrase carmine-does-not-match when the target is the carmine stick
    phrase brick-matches when the target is the brick stick
    change the brick stick to matched when the target is the brick stick
  end on
```
- Cost: every answer is written twice, once on the glass and once on the stick, and so is the change of state
- Changed the puzzle: no

### F3 — A slip stays up only if it is next
- Kind: read-well
- Topic: vocabulary/define-trait
- Construct: trait number compared with another thing's counter
- Final form: e008-the-understudy.story:50
```chord
define trait cue-slip
  data
    place: number

  on the player putting
    its place must be the cue board's pinned: out-of-order
  end on

  after the player putting
    raise the cue board's pinned by 1
    phrase slip-pinned
    phrase board-complete when running-order
  end after

  on the player taking
    refuse when it is in the cue board: leave-it-pinned
  end on
```

### F4 — Miss Quill must be told
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: proper name as the subject of must
- Found by: writer
- Wanted: The costume may be taken only once Miss Quill has been told the truth.
- First attempt:
```chord
    Miss Quill must be told: quill-stops-you
```
- What happened: error [parse.unknown-statement] Unknown statement `Miss` in `on` block. The same for `Roland Thane must be flattered` and `Helena Marchant must be toasted`. A subject starting with a capital is not read as a subject, and the requirements page only hints at it ("The subject opens the line in lowercase"). The message does not mention names or `must`. A requirement about a person with a proper name cannot be written, so each became a prohibition; that `refuse when Miss Quill is not told` is accepted, when `refuse when not ...` is an error telling you to write `must`, makes it harder to guess.
- Final form: e008-the-understudy.story:71
```chord
define trait borrowed
  on the player taking
    refuse when Miss Quill is not told: quill-stops-you
  end on
```
- Cost: five requirements in the story are turned round into `refuse when`, and read backwards from what I meant
- Changed the puzzle: no

### F5 — Wear takes what take refuses
- Kind: platform-defect
- Topic: behavior/on-and-after
- Construct: refusal on taking and the implicit take
- Found by: writer
- Wanted: Nothing goes off Miss Quill's rail until she lends it, whatever the player types.
- First attempt:
```chord
  on the player taking
    refuse when Miss Quill is not told: quill-stops-you
  end on
```
- What happened: `take dress` was refused, and then `wear dress` printed "(first taking the black dress)", "Taken.", "You put on the black dress." The refusal is skipped by the take that wearing does for you. Reproduced in a scratch story: a cap whose only clause is `on the player taking` / `refuse not-yours`; `take cap` prints "Not yours." and `wear cap` takes it and puts it on.
- Final form: e008-the-understudy.story:76
```chord
  on the player wearing
    refuse when Miss Quill is not told: quill-stops-you
  end on
```
- Cost: the same refusal again on `wearing`; the first time through, the whole lending scene could be skipped
- Changed the puzzle: no

### F6 — Archie will not begin until he is sober
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: opens when on a thread
- Found by: writer
- Wanted: Archie's ghost story cannot start until coffee has steadied him.
- First attempt:
```chord
define conversation the-ghost for Archie Dell
  about "the ghost", "the colonel"
  opens when Archie Dell is steady
  beat:
    phrase archie-ghost-one
```
- What happened: It compiled. `ask archie about ghost` while he was still merry printed the first beat, and `go on` the second. The guide says `opens when` "gates it from starting at all". Reproduced in a scratch story with one person and two states. The same condition on the beats, `beat, when Archie Dell is steady:`, is obeyed.
- Final form: e008-the-understudy.story:1121
```chord
define conversation the-ghost for Archie Dell
  about "the ghost", "the colonel", "what he saw", "tonight", "the far wing"
  beat, when Archie Dell is steady:
    phrase archie-ghost-one
  beat, when Archie Dell is steady:
    phrase archie-ghost-two
  beat, when Archie Dell is steady:
    phrase archie-ghost-three
  conclusion:
    phrase archie-ghost-four
    move the shot slip to the player
end conversation

```
- Cost: the condition is copied onto each beat, and three rows in the topic table catch the question while the thread is shut
- Changed the puzzle: no

### F7 — She asks again until you answer
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: then asks inside select, or with when
- Found by: writer
- Wanted: If you have not told Miss Quill the truth, raising the subject makes her ask again; if you have, she just talks about it.
- First attempt:
```chord
    phrase quill-on-helena when Miss Quill is told
    phrase quill-asks-again when Miss Quill is not told
    then asks is-she-dead when Miss Quill is not told
```
- What happened: `then asks` takes no `when`: "Expected an exchange key after `then asks`". So I put it in a `select on Miss Quill's state`. That compiled gate-clean, and in play `ask quill about helena` printed "One of the story's rules failed here: Conversation statement `then-open` outside dialogue dispatch. (line 910)". The initiative page warns about this for its own rows; nothing warns about a topic row. What works is to make the ordinary answer a refusal, because a refusal stops the row before the question.
- Final form: e008-the-understudy.story:1178
```chord
  about "the costume", "the dress", "the cap", "the maid", "helena", "helena marchant", "the murder":
    refuse when Miss Quill is told: quill-on-helena
    phrase quill-asks-again
    then asks is-she-dead
```
- Cost: the friendly answer is written as `refuse`, which says the opposite of what happens
- Changed the puzzle: no

### F8 — Vivian confesses without being asked
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a spoken goal that changes state when it is said
- Found by: writer
- Wanted: When her conscience has pinched hard enough she says it, unasked, and from then on she has confessed.
- First attempt:
```chord
  goal confess, high
    active when Vivian Lace's qualms is at least 3
    say vivian-confesses to the player
  end goal

  after hearing vivian-confesses
    change Vivian Lace to confessed
  end after
```
- What happened: The line was said and the state stayed `denying`: "State assertion failed: Vivian Lace is confessed. the Vivian Lace is "denying", expected "confessed"". A person does not hear her own line, and nothing says so when `after hearing` names a line only its owner says. The goal also waited: she spoke on the fourth quiet turn after the last question, so a player who asks and then waits a moment sees nothing happen. A goal has no step that changes a state.
- Final form: e008-the-understudy.story:967
```chord
  on every turn while Vivian Lace is denying and Vivian Lace's qualms is at least 3 and Vivian Lace is here
    change Vivian Lace to confessed
    phrase vivian-confesses
  end on
```
- Cost: the goal is gone, and an every-turn clause does the work of a decision she makes
- Changed the puzzle: no

### F9 — Two lines worth hearing
- Kind: cannot-be-said
- Topic: behavior/on-and-after
- Construct: after hearing, twice in one block
- Found by: writer
- Wanted: One person reacts to one line in one way and to another line in another way.
- First attempt:
```chord
  after hearing vivian-confesses
    change Vivian Lace to confessed
  end after

  after hearing vivian-relieved
    change Vivian Lace to cleared
  end after
```
- What happened: error [analysis.duplicate-clause] A `after hearing` clause is already declared on vivian lace at line 714 — a second one would silently mask it. Merge the bodies. The two clauses name different lines, and there is no way to merge them, because the line is in the head.
- Final form: e008-the-understudy.story:972
```chord
  after the player showing the gin bottle
    phrase vivian-sees-bottle when Vivian Lace is denying
    phrase vivian-relieved when Vivian Lace is confessed
    change Vivian Lace to cleared when Vivian Lace is confessed
  end after
```
- Cost: the change to `cleared` is written in each of the two places that say the good news
- Changed the puzzle: no

### F10 — Miss Quill says how sure she is
- Kind: wrong-silently
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: knows, with a confidence, in a condition
- Found by: writer
- Wanted: What Miss Quill witnessed she states flatly; what she was only told she says she was only told.
- First attempt:
```chord
  about "the drops":
    phrase quill-is-sure when Miss Quill knows the-drops, certain
    phrase quill-has-heard when Miss Quill knows the-drops, suspects
```
- What happened: The pair is `analysis.phrase-overlap`, though one topic has one confidence. With the second as `when not ... certain` it compiles, and the confidence is ignored: in a scratch story Quill has `knows the-row, witnessed, suspects`, and `phrase sure when Quill knows the-row, certain` printed "Sure." The guide says "rows can read either half". The grammar file has only `knows name` here, so the words after the comma are dropped with no message.
- Final form: e008-the-understudy.story:1416
```chord
  quill-drops:
    "Now this I've only been told," says Miss Quill. "She took something for her heart, in drops, and he used to count them out for her. I couldn't tell you what it's called. I doubt if anybody could, bar the two of them."
```
- Cost: her certainty is in the wording alone; her `knows` lines change nothing the player can see
- Changed the puzzle: no

### F11 — What is on Vivian's conscience
- Kind: said-awkwardly
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  knows the-salts, witnessed, certain
  burdened by the-salts

  goal confess, high
    active when Vivian Lace is breaking
```
- Final form: e008-the-understudy.story:955
```chord
  counter qualms
```

### F12 — Coffee steadies Archie
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: change mood
- Found by: writer
- Known: K2
- First attempt:
```chord
  after the player giving the coffee cup
    change mood to calm
  end after
```
- Final form: e008-the-understudy.story:918
```chord
  states, reversible: merry, maudlin, steady
```

### F13 — The unhappiness lifts
- Kind: said-awkwardly
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: an influence that ends
- Found by: writer
- Wanted: Vivian's misery fills any room she is in, until she is cleared, and then it stops.
- First attempt:
```chord
  influence misery, passive, room while Vivian Lace is not cleared
    phrase vivian-misery on witnessed
  end influence
```
- What happened: error [parse.influence-header] Unexpected trailing text in the `influence` header: `while`. Without it the line about her unhappiness was still printed after she had been told that the gin was never touched. The gate can go on the phrase, so the influence goes on for ever and only its words stop.
- Final form: e008-the-understudy.story:1201
```chord
define phrase vivian-misery while Vivian Lace is not cleared
  You can feel Vivian Lace being unhappy from the far side of the room.
end phrase
```
- Cost: the condition is two hundred lines from the thing it is about
- Changed the puzzle: no

### F14 — Loud voices and soft ones
- Kind: said-awkwardly
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: a face-act by the player
- Found by: writer
- Wanted: How you treat Vivian changes her: reassure her and she leans on you, bully her and she shuts the subject.
- First attempt:
```chord
  after the player threatening
    Vivian Lace shows fear
  end after
```
- What happened: error [analysis.act-slot-shape] `Viv shows fear` — `shows fear` matches none of the shapes `shows` opens: `show :item to :recipient`, `show :recipient :item`. (Scratch story.) The guide says face-acts are "observable events rather than declarations" and gives no example of one happening. The words (`backs down`, `shows fear`, `admits fault`) are read only in a `define honor` block, as far as the grammar shows, and I found no statement that makes one happen. Three new verbs, a trait and a counter do it.
- Final form: e008-the-understudy.story:156
```chord
define trait heavy-conscience
  states: denying, confessed, cleared

  on the player comforting
    raise Vivian Lace's qualms by 2
    phrase vivian-ready when it is cleared
    phrase vivian-dreads when it is confessed
    phrase vivian-leans when it is denying
  end on

  on the player threatening
    set Vivian Lace's qualms to 0
    phrase vivian-shuts
  end on

  on the player flattering
    phrase vivian-flattered
  end on
```
- Cost: shutting the subject only sets her counter back to nothing, since she still answers from her topic table; three actions, each with its own refusal, and a trait that names Vivian's own counter because a trait cannot have one (`parse.trait-section`: "expected data, states, score, phrases")
- Changed the puzzle: no

### F15 — Archie's room is Number Three
- Kind: diagnostic-misled
- Topic: world/placing-and-wearing
- Construct: a room whose name takes no article
- Found by: writer
- Wanted: The carmine stick is in Number Three.
- First attempt:
```chord
create the carmine stick
  a thing, singular
  in Number Three
```
- What happened: error [analysis.trait-not-declared] Trait `in number three` is not declared (`define trait in number three`) and is not a v1 adjective. It gave twelve of these, one for each thing and person in the numbered rooms. Placement is recognised only by the article, yet `create Number Three`, `south to Number Three` and `move ... to Number Three` all do without one. The message never mentions an article or a place.
- Final form: e008-the-understudy.story:577
```chord
  in the Number Three
```
- Cost: fourteen lines like "in the Number Three", which is not English
- Changed the puzzle: no

### F16 — Naming somebody, and leaving the answer to them
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: an action with no statement of its own
- Found by: writer
- Wanted: `name roland` does nothing by itself; each person's own block says what comes of naming them.
- First attempt:
```chord
define action accusing
  grammar
    accuse the suspect
  the suspect must be remembered
  the suspect must be a person: accuse-the-furniture
```
- What happened: It compiled, and every `accuse` printed "You can't do that." although each person had an `after the player accusing`. In a scratch story, `define action tooting` with a grammar and a scope line and nothing else blocks the horn's own `after the player tooting` in the same way. One `phrase` line in the action cures it. The compiler could say that an action with no statement and no `otherwise` can never succeed.
- Final form: e008-the-understudy.story:264
```chord
  phrase finger-on-the-board
```
- Cost: a line of prose I had not planned, printed before each answer
- Changed the puzzle: no

### F17 — The story's own state in a select
- Kind: diagnostic-misled
- Topic: flow/select-on-a-value
- Construct: select on the story's state
- Found by: writer
- Wanted: Accusing Roland does one thing during the interval and another once the company is gathered.
- First attempt:
```chord
    select on the story's state
      when waiting
        phrase company-called
      when gathered
        phrase roland-stiffens
    end select
```
- What happened: error [analysis.unknown-entity] No entity named `story`. The story has `states:`, `change the story to gathered` works, and `the story must be gathered` works, so the message reads as a fault in the story. I select on the curtain instead, which happens to change at the same moment.
- Final form: e008-the-understudy.story:1050
```chord
    select on the house curtain's state
      when jammed
```
- Cost: the clause asks about a curtain when it means the act
- Changed the puzzle: no

### F18 — Taking off, in one word
- Kind: diagnostic-misled
- Topic: tooling/reading-diagnostics
- Construct: gerund of a two-word verb
- Found by: writer
- Wanted: You may not undress in front of the audience.
- First attempt:
```chord
  on the player taking-off
    refuse when the player is in the Stage: not-out-here
  end on
```
- What happened: The compile was gate-clean. The load then failed: "`on taking-off it` — no standard action consults `if.action.taking-off`, so this clause would never fire. Check the action word's spelling, or create the verb with `define action taking-off`." Every other key in Chord is joined with a hyphen; this one wants an underscore. The guide says so, but the message offers only the wrong cure.
- Final form: e008-the-understudy.story:80
```chord
  on the player taking_off
    refuse when the player is in the Stage and the house curtain is jammed: not-out-here
  end on
```
- Cost: the only word in the file with an underscore in it
- Changed the puzzle: no

### F19 — Talking to somebody twice
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: asked again, on a repeated talk to
- Found by: writer
- Wanted: Speak to a person again straight away and they notice.
- First attempt:
```chord
define greetings for Miss Quill
  first time: phrase quill-hello
  asked again: phrase quill-again
```
- What happened: `talk to quill`, then `talk to quill`, printed "Miss Quill doesn't respond." The scratch story had `first time`, `on return` and `asked again` rows: the second, third and fourth `talk to` in one visit all print "Archie doesn't respond.", and only walking out and in again reaches `on return`. The greetings page says the repetition rows are for "being pestered".
- Final form: e008-the-understudy.story:1159
```chord
define greetings for Miss Quill
  first time:
    phrase quill-hello
    then asks is-she-dead
  on return:
    phrase quill-again when Miss Quill is told
    phrase quill-waits when Miss Quill is not told
```
- Cost: everybody goes dumb the second time you address them, which in a story of interviews reads as a fault
- Changed the puzzle: no

### F20 — Hands full
- Kind: cannot-be-said
- Topic: world/people
- Construct: how much a person can carry
- Found by: writer
- Wanted: The prompter can carry the whole case about the building.
- First attempt:
```chord
create the prompter
  a person
  playable
  holds 20
```
- What happened: error [analysis.holds-owner] `holds` bounds what a container, a supporter or a vehicle can hold — `prompter` is a person. The limit is real and undeclared: with ten things in hand and on, `take thunder slip` answered "You're carrying too much already." and the winning line failed.
- Final form: e008-the-understudy.story:630
```chord
create the letter
  a thing, singular, scenery, readable with text "Roland. I have taken a season in London and I am taking my money out of this company on Monday. You may keep the scenery. H."
  in the Manager's Office
```
- Cost: the letter became scenery, and the player has to put two sticks down
- Changed the puzzle: yes

### F21 — A dead woman
- Kind: said-awkwardly
- Topic: world/people
- Construct: a person who is dead
- Found by: writer
- Wanted: Helena is a person, and dead: you can look at her and drink to her, and she answers nobody.
- First attempt:
```chord
create Helena Marchant
  a person, proper, dead
  in the Number One
```
- What happened: error [analysis.trait-not-declared] Trait `dead` is not declared. The only death I found is one that happens during play. She is a thing instead, and a thing must say its number.
- Final form: e008-the-understudy.story:618
```chord
create Helena Marchant
  a thing, singular of Helena Marchants, scenery, proper, late-lamented
  in the Number One

  She has been arranged with her good side up. There is a smell of sherry and something bitter under it. She would have been furious about the lighting.
```
- Cost: the leading lady is `a thing, singular of Helena Marchants`
- Changed the puzzle: no

### F22 — Everybody on stage
- Kind: said-awkwardly
- Topic: flow/each-blocks
- Construct: everyone but the player
- Found by: writer
- Wanted: The whole company comes on stage.
- First attempt:
```chord
define condition company: it is a person and it is not the prompter

    each company
      move the match to the Stage
    end each
```
- What happened: error [analysis.unknown-value] `prompter` is not a state or a known trait — did you mean `proper`?. An open condition can ask what sort of thing `it` is and not whether it is somebody. A marker trait on each of the five would do it, at the same length.
- Final form: e008-the-understudy.story:1057
```chord
            move Archie Dell to the Stage
            move Miss Quill to the Stage
            move Vivian Lace to the Stage
            move Roland Thane to the Stage
            move Mr Pomfret to the Stage
```
- Cost: five lines that say one thing
- Changed the puzzle: no

### F23 — Hands off the glass
- Kind: said-awkwardly
- Topic: characters-and-conversation
- Construct: on the player giving, for everyone but one
- Found by: writer
- Known: K5
- First attempt:
```chord
define trait evidence
  on the player giving to Roland Thane
    refuse when Roland Thane is cool: roland-declines
  end on
  on the player giving
    refuse keep-your-evidence
  end on
```
- Final form: e008-the-understudy.story:900
```chord
    refuse wrong-hands
```

### F24 — Mr Pomfret's principles
- Kind: wrong-silently
- Topic: characters-and-conversation/principles
- Construct: never trespasses, never lies, answers honestly
- Found by: writer
- Wanted: He will not let you cross his stage out of costume, however you ask, because it is against his principles.
- First attempt:
```chord
  never trespasses
  answers honestly
```
- What happened: They compile and I could find nothing that they do here. I took all three lines out of a copy and played the same tree, every branch: the output was identical. The refusal the player hears is an ordinary topic row and a blocked exit. Asking a person to let you do something is not an act the model knows, so there is nothing for the principle to refuse.
- Final form: e008-the-understudy.story:891
```chord
  never lies
  never trespasses
  answers honestly
```
- Cost: three lines that describe him to a reader of the source and to nobody else
- Changed the puzzle: no

### F25 — Miss Quill has told everybody
- Kind: wrong-silently
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: spreads, and a row that reads it
- Found by: writer
- Wanted: Once Miss Quill knows for certain that Helena is dead, everyone does, and they stop pretending.
- First attempt:
```chord
  spreads helena-is-dead to anyone

define greetings for Vivian Lace
  first time: phrase vivian-has-heard when Vivian Lace knows helena-is-dead
```
- What happened: In a scratch story Quill has `knows the-death, witnessed, certain` and `spreads the-death to anyone`, and a second person stands in the same room with her. After six turns there his row `when Ned knows the-death` was still false, and so was that of a third person next door. Nothing in the guide says what else `spreads` needs. Vivian reads Miss Quill's state directly instead, and only Vivian does, where the plan had everybody.
- Final form: e008-the-understudy.story:1134
```chord
define greetings for Vivian Lace
  first time:
    phrase vivian-hello when Miss Quill is not told
    phrase vivian-has-heard when Miss Quill is told
```
- Cost: news that travels at once and through walls
- Changed the puzzle: yes

### F26 — The same stage from the other side
- Kind: said-awkwardly
- Topic: world/exits-and-blocked-exits
- Construct: a barrier that holds in both directions
- Found by: writer
- Wanted: Nobody crosses the open stage out of costume.
- First attempt:
```chord
create the Stage
  a room
  entering is blocked while the house curtain is jammed and in-mufti: hauled-back
```
- What happened: error [parse.composition-trailing] Unexpected trailing text in composition line (scratch story). What I had really written was the two blocked lines on the near side, expecting the inferred way back to keep them as it keeps a door. That compiles and does not: with the dress taken off in Helena's room, `west` from the far wing printed the stage and "It's her again," and nobody minded the cardigan.
- Final form: e008-the-understudy.story:317
```chord
  west is blocked while the house curtain is jammed and in-mufti: waved-back
  west is blocked while the house curtain is jammed and half-dressed: waved-back
```
- Cost: four blocked lines for one rule
- Changed the puzzle: no

### F27 — Telling and asking
- Kind: cannot-be-said
- Topic: behavior/topic-tables
- Construct: one table for ask and tell
- Found by: writer
- Wanted: `tell pomfret about roland` names the murderer; `ask pomfret about roland` asks what he thinks of him.
- First attempt:
```chord
define topics for Mr Pomfret
  tell about "roland": phrase company-called
  ask about "roland": phrase pomfret-people
```
- What happened: One `define topics` block serves both verbs, and the rows can only begin with `about`: "Unrecognized line in `define topics`: `tell about "rain": phrase no` — expected an `about …: <response>` row" (scratch story). Asking after a man would have accused him. A verb of its own does the telling.
- Final form: e008-the-understudy.story:255
```chord
define action accusing
  grammar
    accuse the suspect
    name the suspect
    tell pomfret it was the suspect
  the suspect must be remembered
  the suspect must be a person: accuse-the-furniture
  the player must see Mr Pomfret: nobody-to-tell
```
- Cost: the most natural command for the puzzle, `tell pomfret about roland`, only gets his opinion of the company
- Changed the puzzle: no

### F28 — Mr Pomfret cuts in
- Kind: read-well
- Topic: characters-and-conversation/interruptions
- Construct: interrupts with a cut-in phrase
- Final form: e008-the-understudy.story:894
```chord
  interrupts Archie Dell while gathered:
    phrase pomfret-cuts-in
```

### F29 — The three calls
- Kind: read-well
- Topic: flow/sequences
- Construct: at turn N, in every room
- Final form: e008-the-understudy.story:31
```chord
define sequence the calls
  at turn 40
    change the call bell to quarter
    phrase call-quarter
    change Archie Dell to maudlin when Archie Dell is merry
    raise Vivian Lace's qualms by 1
  at turn 95
    change the call bell to five
```

### F30 — Go on, Archie
- Kind: read-well
- Topic: characters-and-conversation/continuation-prompts
- Construct: go on through a thread
- Final form: e008-the-understudy.story:1123
```chord
  beat, when Archie Dell is steady:
    phrase archie-ghost-one
```

### F31 — The curtain, up and down
- Kind: read-well
- Topic: behavior/while-once-before-after
- Construct: phrase detail on a room
- Final form: e008-the-understudy.story:294
```chord
  phrase detail while the house curtain is jammed:
    The curtain is stuck open, the lights are full up, and four hundred people are looking at an empty drawing-room.

  phrase detail while the house curtain is drawn:
    The curtain is down.
```

### F32 — The prompter knows the company
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: remembers, and must be remembered
- Final form: e008-the-understudy.story:260
```chord
  the suspect must be remembered
```

### F33 — She is still unhappy after the good news
- Kind: wrong-silently
- Topic: vocabulary/define-phrase
- Construct: while on a define phrase that is spoken
- Found by: reader
- Wanted: Once Vivian knows the gin was never touched, the line about her unhappiness stops.
- First attempt:
```chord
define phrase vivian-misery while Vivian Lace is not cleared
```
- What happened: This is the cure given in F13, and it does nothing. On the winning line, after `show gin to vivian` has made her `cleared`, coming back to the stage still prints "You can feel Vivian Lace being unhappy from the far side of the room." Scratch copy: with the gate turned round to `while Vivian Lace is cleared`, the line still prints on first entering Number Four, when she is `denying`; and a plain `phrase vivian-misery` in a clause prints it too. The same gated phrase at a `{vivian-misery}` marker in the room's description is left out. So the gate holds at a marker, and is ignored with no message when a statement or an influence speaks the phrase. The guide says it is "mainly for description-marker phrases" and does not say that it fails elsewhere.
- Final form: e008-the-understudy.story:1201
```chord
define phrase vivian-misery while Vivian Lace is not cleared
  You can feel Vivian Lace being unhappy from the far side of the room.
end phrase
```
- Cost: the finished story contradicts itself on its winning line
- Changed the puzzle: no

### F34 — The glass has rolled under the table
- Kind: cannot-be-said
- Topic: world/placing-and-wearing
- Construct: a thing placed under another thing
- Found by: reader
- Wanted: The glass Helena drank from has rolled under the table in the far wing.
- First attempt:
```chord
create the wine glass aka glass
  a thing, singular, drinking-glass
  under the far table
```
- What happened: The line the intent suggests, in a scratch copy: error [analysis.trait-not-declared] Trait `under the far table` is not declared (`define trait under the far table`) and is not a v1 adjective. The placing page has no `under`. The log's opening note puts the difference down to something other than the language. The compile log shows the room's prose rewritten in compiles 15 and 16 to explain a glass that lies in the open.
- Final form: e008-the-understudy.story:544
```chord
create the wine glass aka glass
  a thing, singular, drinking-glass
  in the Far Wing
```
- Cost: a sentence saying that "anything dropped here rolls underneath it", which has to be true of every dropped thing and is contradicted by "You can see a wine glass here."
- Changed the puzzle: yes

### F35 — He breaks in while you are talking to somebody
- Kind: cannot-be-said
- Topic: characters-and-conversation/interruptions
- Construct: interrupting the player's conversation
- Found by: reader
- Wanted: If you are in the middle of talking with somebody near him, Mr Pomfret breaks in with a call, and the other person loses the thread until you prompt them.
- First attempt:
```chord
  interrupts Archie Dell while gathered:
    phrase pomfret-cuts-in
```
- What happened: `interrupts` only settles which of two people speaks when both have a line of their own ready on one turn. It does not break into an exchange the player has begun. On stage the player reads "Not now, Mr Dell," before Archie has opened his mouth, and nothing says that he had. Scratch copy: four questions to Archie in a row, with Mr Pomfret beside him, are all answered without a break, and the five-minute call prints after Archie's answer and disturbs nobody. The calls come from a sequence, so they are not speech of his that could interrupt.
- Final form: e008-the-understudy.story:894
```chord
  interrupts Archie Dell while gathered:
    phrase pomfret-cuts-in
```
- Cost: a trait of character that was to run through the story became one line at the end of it
- Changed the puzzle: no

### F36 — One thunder sheet, and a trait for it
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: a story verb answered by one thing's own on clause
- Found by: reader
- Wanted: The thunder sheet says what happens when it is shaken.
- First attempt:
```chord
create the thunder sheet aka sheet
  a thing, singular, scenery
  in the Thunder Loft

  on the player rattling
    phrase thunder-rolls
  end on
```
- What happened: The line the intent suggests, in a scratch copy: error [analysis.story-action-on-clause] `on the player rattling` in `thunder sheet`'s block would never run: `rattling` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause. The message offers `after the player rattling`. That compiles, and `shake sheet` then prints the action's refusal, "It makes no noise worth the name.", because `otherwise refuse` comes first. Without the `otherwise` line it prints "You can't do that." (F16). Only the trait works. A standard verb, such as `drinking` on the glass, is answered in the thing's own block.
- Final form: e008-the-understudy.story:188
```chord
define trait rattling
  on the player rattling
    phrase thunder-rolls
  end on
end trait
```
- Cost: five traits that each belong to one thing or person (`rattling`, `drinking-glass`, `grand-manner`, `heavy-conscience`, `late-lamented`), hundreds of lines from their owners; Roland's states are in one place and what he does about them in another
- Changed the puzzle: no

### F37 — The brick stick matches a bottle of gin
- Kind: wrong-silently
- Topic: behavior/what-a-clause-can-bind
- Construct: the second noun in a thing's own after clause
- Found by: reader
- Wanted: The stick matches when it is compared with the glass, and with nothing else.
- First attempt:
```chord
  after the player comparing
    change the brick stick to matched when the target is the wine glass
    phrase brick-matches when the target is the wine glass
  end after
```
- What happened: In the finished story, with the glass in hand, `compare brick stick with gin` prints "You lay the stick against the thumbprint..." and solves the puzzle; so do `with decanter` and `with me`. Scratch copy: the first attempt above (the line the intent suggests) compiles clean, and in play every comparison prints "One of the story's rules failed here: Context value `target` is not bound here." In a trait's `on` clause the same slot is bound: `the target must be the wine glass: nothing-to-match` in `greasepaint` cures it. Nothing at compile time says that a slot can be read in one place and not in the other.
- Final form: e008-the-understudy.story:596
```chord
  after the player comparing
    change the brick stick to matched
    phrase brick-matches
  end after
```
- Cost: the clause never asks what the stick was compared with
- Changed the puzzle: no

### F38 — Tea from the sink
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: a second noun that may be left out
- Found by: reader
- Wanted: `fill glass` and `fill glass from decanter` pour tea; filling it from anything else does not.
- First attempt:
```chord
    refuse when the source is the sink: nothing-to-pour
```
- What happened: Compile 3 warned that `the source` is a slot "that nothing uses, so it accepts any noun the player types". The writer added `the source must be reachable`, and the warning went, but nothing asks what the source is. In the dye room `fill glass from sink` prints "You pour from the decanter. Cold tea comes up the glass". Scratch copy: with the first attempt above (the line the intent suggests) in the trait, `fill glass from sink` is refused, but plain `fill glass` prints "One of the story's rules failed here: Context value `source` is not bound here." A noun the player may leave out cannot be tested without breaking the command that leaves it out.
- Final form: e008-the-understudy.story:212
```chord
define action filling
  grammar
    fill the target
    fill the target from or with the source
    pour the source into or in the target
  the target must be reachable
  the source must be reachable
  otherwise refuse wont-hold-drink
```
- Cost: the player names a source and the story pours from another
- Changed the puzzle: no

### F39 — You have looked at the gin
- Kind: two-ways
- Topic: characters-and-conversation/memory
- Construct: a state for having examined a thing
- Found by: reader
- Wanted: You can tell Vivian how full the bottle is only once you have looked at it.
- First attempt:
```chord
    phrase vivian-relieved when Vivian Lace is confessed and the player has examined the gin bottle
```
- What happened: The first attempt is the line the intent suggests. The story keeps a pair of states on the bottle and a clause to set them, though `has examined` was there all along. In a scratch copy I took out the states and the clause and used `the player has examined the gin bottle`; it compiled, and `ask vivian about gin` gave the same relief. It is documented on the memory page and in one sentence of the conditions page. The primer does not have it, and neither does the states page, where somebody about to write a flag would look.
- Final form: e008-the-understudy.story:601
```chord
create the gin bottle aka gin
  a thing, singular, evidence
  in the Number One
  states: overlooked, noticed
```
- Cost: two states and a clause for something the game already remembers
- Changed the puzzle: no

### F40 — A word for not yet matched
- Kind: said-awkwardly
- Topic: world/states
- Construct: the name of the state before anything has happened
- Found by: reader
- Wanted: The brick stick has been matched, or it has not.
- First attempt:
```chord
  states: unmatched, matched
```
- What happened: From compile 3: error [analysis.negated-state] `unmatched` names the absence of `matched`, not a condition of brick stick. Name what it IS when not matched. It was refused again for the gin bottle's `unnoticed`. A plain yes-or-no fact has no other name for its first half, so the writer found `untried` and `overlooked`. A stick already held against the wrong thing is still `untried`, and nothing in the story ever asks whether the bottle is `overlooked`.
- Final form: e008-the-understudy.story:585
```chord
create the brick stick aka brick greasepaint, brick paint
  a thing, singular, greasepaint, evidence
  in the Number Two
  states: untried, matched
```
- Cost: two invented words
- Changed the puzzle: no

### F41 — Whether you have seen the level yet
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: two topic lines on another thing's two states
- Found by: reader
- Known: K16
- First attempt:
```chord
    phrase vivian-relieved when Vivian Lace is confessed and the gin bottle is noticed
    phrase vivian-dreads when Vivian Lace is confessed and the gin bottle is overlooked
```
- Final form: e008-the-understudy.story:1153
```chord
    phrase vivian-relieved when Vivian Lace is confessed and the gin bottle is noticed
    phrase vivian-dreads when Vivian Lace is confessed and the gin bottle is not noticed
```

### F42 — Asking about somebody who is elsewhere
- Kind: wrong-silently
- Topic: behavior/topic-tables
- Construct: a person as a topic
- Found by: reader
- Known: K4
- First attempt:
```chord
  about Roland Thane: phrase quill-roland
```
- Final form: e008-the-understudy.story:1182
```chord
  about "roland", "roland thane": phrase quill-roland
```

### F43 — She does not like Roland
- Kind: wrong-silently
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: feels, moods and personality words that nothing reads
- Found by: reader
- Wanted: Miss Quill does not like Roland and is fond of Vivian, and it shows.
- First attempt:
```chord
  feels dislikes toward Roland Thane
  feels likes toward Vivian Lace
```
- What happened: The lines read just like the intent, and nothing comes of them. In a scratch copy I took out both `feels` lines, all five `mood` lines, the personality words (`stubborn`, `remorseful`, `curious`, `vain`), and Miss Quill's `knows` and `spreads` lines, and played the whole tree, every branch. The output was the same to the byte. Her dislike is in the wording of her answers, and Roland's vanity is in the trait `grand-manner`. No message says that a declared feeling is never used. F24 found the same of the principles, and F10 and F25 of what is known and spread.
- Final form: e008-the-understudy.story:988
```chord
  feels dislikes toward Roland Thane
  feels likes toward Vivian Lace
```
- Cost: each person is described twice, once in lines that do nothing and once in the lines that work
- Changed the puzzle: no

### F44 — A black dress: Taken
- Kind: platform-defect
- Topic: world/creating-things
- Construct: taking two things at once
- Found by: reader
- Wanted: The dress and the cap come off the rail in a sentence, or at least by their own names.
- First attempt:
```chord
create the black dress aka maid's dress, dress, costume
```
- What happened: `take dress and cap`, on the winning line, prints "a black dress: Taken." and then "a lace cap: Taken." Each line begins with a small letter, and calls the dress the player has just named, and Miss Quill has just lent, "a" black dress. `take all` does the same. The first attempt is the story's own line; there is nothing in it to change.
- Final form: e008-the-understudy.story:526
```chord
create the black dress aka maid's dress, dress, costume
  a thing, singular, wearable, borrowed, evidence
```
- Cost: none that the author can pay; two clumsy sentences on the winning line
- Changed the puzzle: no

### F45 — Mr Pomfret, twice
- Kind: platform-defect
- Topic: world/people
- Construct: a person the room has already described
- Found by: reader
- Wanted: The prompt corner's description places Mr Pomfret, and he is not announced again.
- First attempt:
```chord
  phrase present while waiting:
    Mr Pomfret is standing in the middle of it.
```
- What happened: The opening room, and every return to it, prints "Mr Pomfret is standing in the middle of it." and then "You can see Mr Pomfret here." The first attempt, which I tried in a scratch copy, puts the sentence on the man and not on the room. The output is the same: his own line about being present does not take him off the list. I found no way in the guide to leave a person off it.
- Final form: e008-the-understudy.story:280
```chord
  phrase detail while waiting:
    Mr Pomfret is standing in the middle of it.
```
- Cost: the first room says the same thing twice
- Changed the puzzle: no

### F46 — Nothing at all is said
- Kind: platform-defect
- Topic: vocabulary/extend-action
- Construct: putting or giving yourself
- Found by: reader
- Wanted: A foolish command gets an answer.
- First attempt:
```chord
extend action putting
  grammar
    pin the item on or to the supporter
```
- What happened: Scratch copy, first room: `pin prompter on board`, `put me on board` and `give me to pomfret` each print nothing whatever, not even a refusal. `push me` is answered. The first attempt is the story's own; the standard `put` and `give` are silent in the same way.
- Final form: e008-the-understudy.story:266
```chord
extend action putting
  grammar
    pin the item on or to the supporter
```
- Cost: the player cannot tell whether the command was heard
- Changed the puzzle: no

### F47 — Take all, where there is nothing
- Kind: platform-defect
- Topic: vocabulary/define-phrase
- Construct: take all in a room with nothing to take
- Found by: reader
- Wanted: Told to take everything in a room where nothing can be taken, the game says so.
- First attempt:
```chord
> take all
```
- What happened: Scratch copy: in the prompt corner, and again on the stage in front of a murderer, `take all` prints "You take in everything you see and enjoy the moment." It is a joke on the word, in a voice that belongs to no story, and it does not tell the player that there is nothing to take. No line of the story brings it about; the final form is the room where I met it.
- Final form: e008-the-understudy.story:272
```chord
create the Prompt Corner
  a room
```
- Cost: a jolly line in the wrong story, unless the author knows to replace the message
- Changed the puzzle: no
