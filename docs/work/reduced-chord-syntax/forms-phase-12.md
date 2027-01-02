# Feelings: the forms and how they work (Phase 12)

**Answered**: David, 2027-01-02, "neutral means no feeling at all, go build Phase 12": 1a. That is the go for world-model, character, chord, story-loader, the testing surface and `repokit manifest`, and for the two story lines.

Made 2027-01-02, session 1c35f8, before any code. The story below was not compiled or played. What is said about the code now was read. Changes 30 and 31 of ADR-423. Rulings 6 and 7 are answered: each reader asks for feelings by name, and there are five strengths.

A feeling with a `while`, `after seeing` and `makes them` are Phase 14.

## The story

```chord
create Bram
  a person
  in the Kitchen
  is wary of Tansy
  somewhat likes Tansy
  strongly dislikes the cold soup
  knows the-fire, witnessed, certain
  hates the-fire

  after the player giving the silver spoon to Bram
    make Bram trust Tansy
    make Bram stop disliking the cold soup

  phrase detail while Bram trusts Tansy:
    "He keeps a chair free for her."

  phrase detail while Bram does not trust Tansy:
    "He watches the door."

create Merneb
  a person
  in the Kitchen
  mood calm

create the brass bell
  singular
  in the Kitchen

  after the player pushing the brass bell
    change Merneb's mood to angry
```

## Whose mood (30)

- `change Merneb's mood to angry` works in any block, on the story's own clock, and in `before the game starts` (faults 37 and 262).
- `change mood to angry` is refused, and the error writes the line out with a name.
- The `mood calm` line in a person's block stays.
- A person with no line about their inner life has no mood to change. That is a compile error. Today it compiles and fails in play.

## What a feeling can say (31)

| In the block | To change it | To end it | In a condition |
|---|---|---|---|
| `dislikes the rower` | `make Bram dislike the rower` | `make Bram stop disliking the rower` | `Bram dislikes the rower` |
| `is wary of Hale` | `make Bram wary of Hale` | `make Bram stop being wary of Hale` | `Bram is wary of Hale` |

- The eight feelings are the ones Chord has now.
- **Strengths**, weakest first: `slightly`, `somewhat`, none written, `very` or `strongly`, `extremely`. `very` goes before `wary of` and `devoted to`, and `strongly` before a verb. The other way round is refused, with the right word in the error.
- **Several at once.** A person may have any number of different feelings toward one target. The same feeling twice toward one target in one block is refused.
- **`make` changes one feeling** and leaves the others. If Bram has it already, he gets the strength now written, which may be weaker. `make … stop` on a feeling he does not have does nothing.
- **A condition holds at any strength.** `Bram does not trust Tansy` and `Bram is not wary of Tansy` are the denials. A condition cannot ask for a strength.
- **The target** is a person, a thing, or an event somebody in the story knows of, by its `knows` name. Where a name is both, it is the thing.
- `feels` and `change feeling` are refused, and the error writes the new line out.
- The platform no longer changes a feeling when somebody gives or takes something. Mood and threat still move as they do now.

**Two phrases about one target.** Today the compiler knows that `feels likes` and `feels wary of` are never both true, and allows two phrases on that alone. Now both can be true, so each needs a `while` that excludes the other. The census will list every story this touches.

## How the model keeps it

Today `CharacterModelTrait.dispositions` holds one number for each target. In its place is one record: for each target, each feeling and its strength. The trait's own methods make every change: one begins a feeling or sets its strength, one ends it. It is saved and undone with the world. The number and its ranges go.

## Every reader of the old number

| Reader | Today | After |
|---|---|---|
| A condition in Chord (`evaluator.ts:322`) | the one word matches | the person has that feeling |
| `spreads … to trusted` (`propagation-evaluator.ts:145` and `262`) | any number above 0 | `trusts` (settled in ADR-423) |
| A shared loyalty, for `to allied` (`:166`) | both above 50 | both trust or are devoted to one target, at any strength |
| The love force (`force-feeds.ts:169`) | the size of the number | the strongest feeling toward the person, for or against |
| A dialogue line's change (`dialogue-extension.ts:415`) | sets the word | changes one feeling |
| `change feeling` in play (`phrases.ts:309`) | sets the word | `make`, and `make … stop` |
| The three built-in predicates about the player (`characterModelTrait.ts:1130`) | above 50, above 30, below -30 | the named feeling |
| The observer (`character-observer.ts:241`) | adds 10 for a gift, takes 5 for a taking | removed |
| The compiler's check (`condition-disjoint.ts:151`) | two words are never both true | removed |
| The TypeScript builder (`character-builder.ts:261`) | one word for each target | several, with a strength |
| The Tests tab (`character.ts:162`) | from one word to another | the feeling that began, ended or changed, and its strength |

**How strong the love force is.** It needs a size from 0 to 1. Each feeling keeps the size it has now: wary of 0.3, likes 0.4, trusts and dislikes 0.6, hates 0.8, devoted to 0.9, despises 0.95. The five strengths multiply it by 0.5, 0.75, 1, 1.25 and 1.5, and 1 is the most. So a feeling with no strength pulls exactly as hard as today. When the strongest for and the strongest against are equal, they cancel and there is no love force. The numbers and the tie are my drafting.

## What moves in the stories

Counted 2027-01-02 by pattern, outside the Secret Letter.

- `feels` lines and conditions are in four places: The Alderman, The Ides of March, and the capability stories `e027` and `e038`. The script rewrites them.
- `change mood` is in The Alderman, The Ides of March and three fixtures in `stories/character-acceptance/`. The script writes the person's name from the block.
- `change feeling` is two lines in `e027`. Miss Farrow is wary of the junior electrician and comes to like them. Today liking takes the wariness away. I would add `make Miss Farrow stop being wary of the junior electrician` by hand, so the story means what it did.

**What plays differently**

- **Chelsea in The Alderman** spreads `stephanie-death` to those she trusts. She `likes` Catherine and the player and trusts nobody, so today she can tell Catherine and afterwards she tells no one. I would add `trusts Catherine Shelby` to her block, which keeps the story as it is.
- In The Ides of March, Burbage and Shakespeare `trust` by name, and nothing changes for them.
- Anyone whose feelings moved because the player took or gave something in front of them stays as written. I have not run the stories to see whether a line depends on it.
- No Dungeo source uses the character model, so I expect no Dungeo line to move. The chain and the units will show it.

## Packages

- **world-model**: the record and its methods.
- **character**: the readers above, the observer and the builder.
- **chord**: the forms, the errors, and the check of what excludes what.
- **story-loader**: mood and feeling changes for a named person, and the conditions.
- **The testing surface and `repokit manifest`**: the new words.

The event keeps its id, `npc.character.disposition_changed`, because the id lives in stdlib and this phase needs nothing else there. What it carries changes.

## Question

**1. What does `is neutral toward Hale` mean, now that a person can have several feelings?** Today `neutral` is the middle of the scale, and a person is neutral toward everybody they have no feeling about.

- **a.** It means no feeling at all.
  - The condition holds when Bram has none of the other seven toward Hale, whether or not a line says so.
  - `make Bram neutral toward Hale` ends all of them at once.
  - It takes no strength, `make Bram stop being neutral toward Hale` is refused, and a block that has it beside another feeling toward Hale is refused.
- **b.** It is a feeling like the other seven. Bram can be neutral toward Hale and dislike him, and the condition holds only where the author wrote it.

Recommended: **a**. It is what the word says, it matches today for a person nobody wrote a feeling for, and it gives an author one line that clears everything.
