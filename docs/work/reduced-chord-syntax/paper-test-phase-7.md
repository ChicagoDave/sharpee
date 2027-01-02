# Paper test: who answers a story's own verb (Phase 7)

Made 2027-01-01, session 609358, before any code. Nothing here was played except where it says so. The story below is read by the target grammar with no problems (`check-target.mjs`).

## The order tested

1. The action's own clauses
2. Its topic rows
3. The thing named, or the room when nothing is named; a second thing named after the first
4. The traits of each
5. The one who acts: a clause that names nobody, in that person's block or in a trait they carry
6. `no answer`, when none of them answered

Every refusal is asked before anything is done, and the first one stops everything. With no refusal, each place runs its first clause that holds.

## The story

```chord
define action icing
  grammar
    ice or chill the target
  the target must be reachable

  default responses
    nothing named:
      Ice what?
    no answer:
      That does not want ice.

create a cold box
  a thing, singular, roped
  in the Fish Market
  counter ice

  on the player icing while the cold box's ice is at least 60
    refuse box-full

  on the player icing while the cold box's ice is less than 60
    set the cold box's ice to 60
    phrase box-iced

define trait roped
  states: tied, loose

  on the player icing, opening or pushing while it is tied
    refuse roped-down

create a crate
  a thing, singular
  in the Fish Market

create the porter
  a person, playable
  in the Fish Market

  on icing while the porter is not in the Fish Market
    refuse too-far-from-ice

  on whistling or pondering while holding the oil cask
    refuse out-of-breath

create Odile
  a person, playable
  in the Fish Market

define action pouring
  grammar
    pour the source
    pour the source into the target

  default responses
    no answer:
      Nothing would come of that.

create a rain jar
  a thing, singular
  in the Fish Market
  states, reversible: dry, rainy

  on the player pouring while the rain jar is dry
    refuse jar-dry

create a beacon
  a thing, singular, scenery
  in the Fish Market
  states: low, brimming

  on the player pouring the rain jar into the beacon while the beacon is low
    change the beacon to brimming
    phrase beacon-filled

  on the player pouring anything into the beacon while the beacon is brimming
    refuse beacon-full

define action whistling
  grammar
    whistle

  default responses
    no answer:
      You whistle. Nothing comes of it.

create the Fish Market
  a room

  on the player whistling
    phrase gulls-scatter

define action pondering
  grammar
    ponder the subject
  the subject is a topic

  default responses
    no answer:
      You get nowhere with that.

  about "rope":
    phrase rope-thought

define trait stays-by-the-ice
  on icing while it is not in the Fish Market
    refuse too-far-from-ice
```

The porter is the player unless a row says otherwise. The Shed is another room.

## The scenarios

| # | The command, and how things stand | What is printed | What changes | Result |
|---|---|---|---|---|
| 1 | ICE BOX in the market, loose, empty | `box-iced` | ice 60 | right |
| 2 | ICE BOX in the market, tied | `roped-down` | nothing; the box's own clause is stopped | right |
| 3 | ICE BOX in the Shed, loose, empty | `too-far-from-ice` | nothing; the box's own clause is stopped | right |
| 4 | ICE BOX in the Shed, loose, full | `box-full` | nothing | true, but the thing's reason hides the person's |
| 5 | ICE CRATE in the market | That does not want ice. | nothing | right |
| 6 | ICE CRATE in the Shed | `too-far-from-ice` | nothing | misleading: it sends the player to the market for nothing |
| 7 | ICE, anywhere | Ice what? | nothing; nobody is asked | right |
| 8 | Odile is the player. ICE BOX in the Shed | `box-iced` | ice 60 | right: the limit is the porter's |
| 9 | Odile is the player. A goal of the porter's ices the box in the market | no box clause answers | nothing | the box's clauses say `the player`. It needs one headed `on the porter icing` |
| 10 | Nobody may ice away from the market | `too-far-from-ice` | nothing | right with `stays-by-the-ice` on each person. It cannot be written on the box |
| 11 | POUR JAR INTO BEACON, rainy and low | `beacon-filled` | beacon brimming | right |
| 12 | POUR JAR INTO BEACON, dry and brimming | `jar-dry` | nothing | right: the first thing named is asked first |
| 13 | As 11, and the jar also has `on the player pouring while the rain jar is rainy`, which pours it on the floor | both texts | beacon brimming, and the floor is wet | wrong: the jar's clause is about POUR JAR alone, and cannot say so |
| 14 | WHISTLE in the market, then in the Shed | `gulls-scatter`, then You whistle. Nothing comes of it. | nothing | right |
| 15 | WHISTLE in the market, holding the cask | `out-of-breath` | nothing; the gulls stay | right |
| 16 | PONDER STRING, holding the cask | `out-of-breath` | nothing | right only if a topic with no row does not end the asking, as it does in today's code |
| 17 | ICE ME in the market | That does not want ice. | nothing | right: `on icing` is asked of the porter as the one who acts, and not as the thing iced |
| 18 | PUSH BOX, tied | `roped-down` | nothing | right: one clause for a story verb and a platform verb |
| 19 | The thing and the person both have a clause that prints | a story's verb: both texts. A platform verb: the thing's only, though both do their work | both | the two kinds of verb differ. Played on 974f6e845 |
| 20 | ICE BOX AND CRATE | That does not want ice. | nothing | wrong. Played on 974f6e845; issue 1110 |

## What it found

**13. A clause with one thing in it also answers a command with two.** No rule settled so far tells them apart. Two actions do: `pour the source` in one, and `pour the source into the target` in another.

**4 and 6. The person is asked last.** That is the platform's order for its own verbs. A reason that should come before every thing's reasons is a clause of the action.

**9 and 10. No clause in a thing's block can be about anyone who acts.** A head names the player or one person. A rule for everybody is a trait on the people.

**16.** The build must ask the one who acts before it says `no answer`, for a topic too.

**19.** For a story's verb every text is printed, as now. A platform verb has one line of its own, and only one clause takes its place.

## Added after the test

David, 2027-01-01: "yes, add on anyone and the list fix".

- **`on anyone <act>` and `after anyone <act>`.** No earlier ruling refused it. R99 approved the same words for taking from a person (issue 1064), and ADR-423 D12 has `after seeing anyone`. It settles scenario 9, and the rule of scenario 10 can then stand on the box.
- **The list fix is smaller than issue 1110 first said.** Of the platform's verbs, TAKE, DROP and the two forms of PUT answer for each thing in a list. TOUCH and EXAMINE do not.
