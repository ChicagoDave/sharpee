# Talking: the forms and how they work (Phase 11)

**Answered**: David, 2027-01-02, "a,a": a person's `no answer:` takes what a topic row takes, and `{the topic}` prints the player's own words when it names no thing. That is the go for chord, story-loader, character, stdlib and lang-en-us.

Made 2027-01-02, session 8d12fd, before any code. The story was not compiled or played. What is said about the code now was read, and the eight clause heads under change 29 were compiled. Changes 23 to 29 of ADR-423, and issue 1085. Ruling 5 is answered: TELL keeps its own line.

The two questions put to David are at the end.

## The story

```chord
create Ozzie
  a person
  in the Lift Lobby
  states, reversible: awake, asleep

  on the player asking or telling Ozzie about anything while Ozzie is asleep
    phrase ozzie-grunts

  after the player giving the sandwich to Ozzie
    phrase ozzie-thanks
    Ozzie asks which-floor when the lift is waiting

  default responses
    no answer:
      phrase ozzie-shrugs

  phrase ozzie-shrugs while the lift is waiting:
    "Ask me once it's moving."

  phrase ozzie-shrugs while the lift is not waiting:
    "Couldn't say."

define topics for Ozzie
  about "the lift":
    phrase ozzie-on-the-lift
    Ozzie asks which-floor when the lift is waiting

  told about "the fire":
    phrase ozzie-alarmed

  asked about "the fire":
    phrase ozzie-what-fire

  about "the boss" while the boss is here:
    phrase ozzie-hushes

  about "the boss" while the boss is not here:
    phrase ozzie-gossips

define greetings for Ozzie
  first time while the lift is waiting:
    phrase ozzie-going-up

  first time while the lift is not waiting:
    phrase ozzie-hello

define exchange which-floor for Ozzie
  answer "ground", "g" while the lift is fit:
    phrase ozzie-presses-it

  answer "ground", "g" while the lift is not fit:
    phrase ozzie-will-not

define conversation the-old-days for Ozzie, passive
  about "the old days"
  beat:
    phrase days-one
  beat, when asked:
    phrase days-two
  beat, when asked:
    phrase days-three
```

## A question asked when it matters (23)

- `Ozzie asks which-floor` opens the question, and takes a `when`. `Ozzie invites which-floor` is the softer form.
- It stands in a row of Ozzie's own talk, or in a clause of Ozzie's own block. The name must be the person whose row or block it is.
- It works inside `select` and `first time`. Today it compiles there and fails in play (fault 21).
- The question opens after the row or the clause has said its words. From a clause, it is put to the player. If the two are not talking yet, a conversation starts. If the player is not where Ozzie is, nothing is asked.
- Ozzie has one question open at a time. A new one takes the place of the old, as now.
- In a greeting's `on leaving` and a tale's `on parting` it is refused, since the talk is over there (fault 265).
- `then asks` and `then invites` are refused, and the error writes the new line out with the person's name.

`deflect to` and `leave` inside `select` or `first time` stay with issue 1041.

## A beat that waits (24)

- `beat, when asked:` is not said on Ozzie's own turns. WAIT does not bring it.
- GO ON and its fellows bring it, TALK TO OZZIE does, and so does asking about the tale's subject again.
- A plain `beat:` and `beat, when <condition>:` are as now. One tale may hold all three.
- After the last beat the conclusion comes by itself, as now.

## Told, and asked (25)

- `told about` answers TELL, `asked about` answers ASK, and `about` answers both.
- A `told about` row and an `asked about` row on one subject are not beside each other, so neither needs a `while`. An `about` row is beside both.
- `told about` and `asked about` are for a person's topics. In a book's topics, and in an action's own rows, only `about` is read.
- `deflect to` leads to an `about` or an `asked about` row.

## A `while` on a row (26, 28)

A topic row has had its `while` since Phase 5. Answers and greetings get the same.

- Rows for the same words each have a `while`, the last too. They are read from the top, and the first that holds is used.
- When no answer holds for the words typed, the question stays open, and the words are tried as an ordinary question.
- Greetings keep their order: the one for how long it has been, then the one for how often, then the plain one. Where none of a kind holds, the next kind is tried.
- Two `phrase … when` lines for two states of one thing are allowed, whoever the thing is (issue 1085). Today only the speaker's own states are known to exclude each other.

## When no topic covers it (27)

- With nothing written, ASK says: Ozzie says, "I don't know anything about the weather." Today it says "about that".
- TELL keeps "Ozzie doesn't seem interested." (Ruling 5).
- A person's `default responses` with `no answer:` takes the place of both (fault 119). `no answer` is the only heading a person may have. The other two are refused.
- On a first meeting with a greeting, the greeting is said and then this line. Today the greeting stands as the answer (fault 123).
- An animal says the same stock line unless its block says otherwise (fault 141).

## Every question at once (29)

| The line | What it does |
|---|---|
| `on the player asking Ozzie about anything` | answers every question. No topic is reached |
| the same, with a `while` | answers every question for as long as that is so |
| `on the player telling Ozzie about anything` | the same for TELL. `asking or telling` joins them |
| `after the player asking Ozzie about anything` | runs after whatever answered |

- It is asked before the person's topics, and before the subject of a tale, since "every question" includes one about the tale.
- The answer to an open question of Ozzie's comes first. The player is answering there and not asking.
- `on the player asking` and `on the player telling`, with nothing after them, are refused for everybody. The error shows the three forms to choose from.
- `asking Ozzie about the lift` in a clause is refused, and the error points to the topics.
- `on the player talking` names no subject and stays. It can no longer be joined to `asking` in one head, because `about anything` does not fit it. It gets a clause of its own.

Compiled today: the bare head is accepted, and every head with `about anything` is refused.

## What moves in the stories

Counted 2027-01-02 by pattern, in the tracked story files outside the Secret Letter:

- 110 `then asks` lines in 44 files. The script writes the person's name from the block. `then invites` stands in none.
- 56 bare clauses on asking or telling, in 27 files. In 41 of them the person has topics and the clause is one `phrase` line. The script turns each into `default responses`. One is Tobias in Fernhill, and his words do not change.
- The other 15 are done by hand: those with a `while` become `about anything while …`, and three of the rest are question 1. All 15 are in capability stories.
- No story's row, answer or greeting has to change.

**What the player will read differently**

- ASK on a subject with no row: "about the weather", where it was "about that". One test tree names the old line, in UPPS.
- TELL on a subject with no row, to one of those 41 people: their own words, where it was "doesn't seem interested".
- A first question on a subject with no row, to a person with a greeting: two lines, where it was one.

No Dungeo transcript names either line by its words. Each line that moves will be in the census.

## Packages

- **chord**: the forms, the errors, and what excludes what.
- **story-loader**: choosing the row, opening the question, and the order of asking.
- **character**: a beat has to know whether the player asked for it. One function serves both today (`advanceThreadBeat` in `packages/character/src/conversation/thread-runtime.ts`).
- **stdlib**: ASK and TELL ask the clause first, and give the line its subject.
- **lang-en-us**: ASK's line, and the lists made from it (`./repokit aliases`).

## Questions

**1. What may stand under a person's `no answer:`?** R81 says "as an action does", and an action takes a phrase or plain text. Three stories do more there today. Jory in `e007` bolts for the hayloft when he is asked something he has no answer to. The ferryman in `e017` loses his place in his tale. Eames in `e030` says up to five lines. By this plan's rule, something 4.5.0 does in play and the new form cannot do comes to you.

- **a.** The same lines a topic row takes: `phrase`, `change`, `move`, `asks` and the rest, or plain text. Nothing is lost.

  ```chord
  default responses
    no answer:
      phrase jory-bolts
      move Jory to the Hayloft
  ```

- **b.** A phrase or plain text only. The three stories lose what those people do. `after the player asking Jory about anything` would move him after every answer, and not only this one.

Recommended: **a**. A person answers, and a row of their topics can already do all of this.

**2. What does "{the topic}" print when the subject is no thing in the story?** ASK OZZIE ABOUT THE LAMP has a thing to name, and prints its name with its article. ASK OZZIE ABOUT CASIMIR may have only the word the player typed.

- **a.** The player's own words, as typed: "about casimir", "about the weather", "about weather".
- **b.** Always with "the": "about the weather", and "about the casimir".

Recommended: **a**. The platform cannot tell a name from a noun, and a player's own words never read as a mistake of the story's.
