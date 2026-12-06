# Concept: a Chord story creator for iPad

**Created**: 2026-09-11
**Status**: EXPLORATORY — not an ADR, not a plan, nothing scheduled. This
folder records a design conversation and the decisions taken inside it so the
idea can be picked up cold. No code exists. No Chord change is proposed; every
construct used below is already in `chord.ebnf` as of the 2026-08-29 parity
pass.
**Reopened**: 2026-12-05, on branch `chord-ipad-ide`, when David raised an iPad
IDE for elementary-school kids. Moved out of `docs/work/archive/` that day. The
September text is left as written, so it still says "Chord Writer" where the
desktop IDE is now Chord Ava. What that day added: the amendment to D2 in
`01-concept.md`, the checks under "Shape" in `02-architecture.md`, questions 10
to 12 in `07-open-questions.md`, and `09-walkthrough.md`.
**The canvas is set aside** (David, 2026-12-05, on seeing mocks of it): "yeah
we're not going that route at all. I want the editor and a top bar with CREATE
A ROOM, CREATE AN ACTOR, CREATE AN OBJECT which drops the template into the
editor with pill prompts for the missing pieces. We can even add a horizontal
bar with instructions whichever command they clicked." The app is a text
editor first. D3, D6, D7 and the canvas, palette and card parts of `02` to
`04` describe the route not taken; D1 (the `.story` text is the truth) holds
more plainly than before. Mocks of the editor are on the second canvas below,
page "Editor".
**Three views** (David, 2026-12-06, on seeing the editor mocks): "I like
it...I think we also need a 'MAP VIEW' that has the same capabilites so there
are three views STORY/MAP/HELP where HELP shows a simplified manual which
we'll work on once we nail down the UX". The three CREATE buttons work in MAP
as they do in STORY. The manual is not written until the screens are settled.
**A metadata file beside the story** (David, 2026-12-06, asked what a pill is
in the saved file): "we can save the source as the usual .story file, but this
IDE will have metadata. I would add a new file called
{title}.story-metadata.json or something like that - that maps the source
.story file". The `.story` file stays ordinary Chord with no pill syntax in
it. And the rule for what goes where (David, same day): "things in .story
must be syntax complete or they're held in the meta file". So a block that is
not complete yet is a draft in the metadata file, shown in place in the
editor, and it moves into the `.story` file when it is complete. Not ruled:
the file's exact name; whether "syntax complete" stops at parsing or also
means the story still compiles with the block in it (a `thing` with no
`singular` or `plural` parses and is then refused); and Claude's proposal
that pills for pieces Chord does not require (a description, a place) are
worked out from the source and not stored, so the file keeps only drafts and
the pills a child chose to leave out. Two consequences, Claude's reading: a
draft has to hold the block's text as typed, because a child can also break a
block by typing in it, not only by leaving a pill; and what the editor shows
is the `.story` file and the drafts merged, so the screen and the file on
disk are not the same text.
**The alternative, chosen later that day** (David, same day; see "Pill ids
in the `.story` text: ruled" below): "the
alternative is we place guids into open pills and those guids are noted in
the meta file". Each open pill is a token in the `.story` text, and the
metadata file maps the token to what the pill asks. The editor's text and the
file are then the same text, and a pill is found by its token wherever the
text moves. What it costs: the `.story` file is not clean Chord while a pill
is open, so Play has to leave out any block that still holds a token, and a
story sent out unfinished carries tokens. Checked 2026-12-06
(`10-pill-ids-probe.md`): a letter-led id such as `pill-1007` parses in every
place tried, a bare GUID does not, and two places need `the` before the id.
**Pill ids in the `.story` text: ruled** (David, 2026-12-06, "a" to a choice
between "A. An id in the `.story` text" and "B. A draft in the metadata
file"). Each open pill is a letter-led id in the text, and the metadata file
maps the id to what the pill asks. The screen and the file on disk are the
same text. Claude's reading of what follows, not yet put to David: "syntax
complete" holds at the parser and not at the compiler
(`10-pill-ids-probe.md`), so Play needs a rule for a story with open pills,
and the one in `11-what-play-builds.md` was ruled next (below); and with no free
typing a child cannot break a block, so there are no drafts to keep and the
metadata file holds the pill map and nothing else known yet. Still not ruled:
the file's name, and whether a story with open pills can leave the app.
**What Play builds while pills are open: ruled** (David, 2026-12-06, "a" to
"A. Hold the line out", over "B. Stand-ins" and "C. Play waits"). Play builds
the file without each line that holds a pill standing for a thing, a place or
a room, leaves an ending out whole, does not start when the player's actor
has no room, and says on the Play screen what was left out
(`11-what-play-builds.md`). Both readings in the paragraph above were told to
David with that question and not corrected.
**Five CREATE buttons: ruled** (David, 2026-12-06, "a" to "A. Five buttons:
ROOM, ACTOR, OBJECT, DOOR, ENDING", over "B. Four buttons: add ENDING only"
and "C. Three buttons, as you said"). He was pointed to screens 11 and 12 on
the second canvas with the question; whether he opened them is not known.
Told to him with it and not corrected: the OBJECT button writes `singular`
with no pill, and a child taps it to change it to `plural`.
**Sharing: ruled** (David, 2026-12-06, "b" to "B. Sharable once a check
passes", over "A. Not sharable for now"). The app sends the `.story` file out
through Files or AirDrop, with no server and no accounts, and only when the
story passes a check. Told to him with it as the check Claude would start
from, and not corrected: no open pills, the story builds, and the kept
walkthrough reaches an ending; a story that fails is told which of the three
is missing. The check is not designed beyond that. The publishing server in
`06-distribution.md` is not part of this ruling and stays undecided.
**First open: ruled** (David, 2026-12-06, "a" to "A. One finished story to
play, beside a blank new story", over "B. Blank, as ruled in September" and
"C. A first story built together"). This amends D3: the child's own story
still starts blank, with the five CREATE buttons, and there is still no
guided first run. Told to him with it and not corrected: the example is the
Pantry Key, the two-room story with a door, a key and an ending used in the
probes (`10`, `11`). Its text is Claude's probe text; David has not read it
as a story a child would be shown.
**No free typing: ruled** (David, 2026-12-06, "yes" to "Is show-only the way
you want to go?"). The text is shown, each part a child wrote reopens as a
pill, and Chord's own words are written only by buttons. Free editing is
Chord Ava's. Sharing was ruled later that day (see "Sharing: ruled" below).
Following from it, Claude drew two more buttons a winnable
story needs, CREATE AN ENDING and CREATE A DOOR (screens 11 and 12), written
from `test-stories/orchard/orchard.story` (the `after the player entering …
win` block and its phrase) and `packages/chord/tests/fixtures/door-vignette.story`
(`a door, singular, lockable with …` and `through`). David has not seen them.
**Free typing, and sharing, as first raised** (David, 2026-12-06):
"does the UX ever allow the kids to edit text or we just show
it and if they want to edit it, we tell them to 'graduate' to Chord Ava. And
for now the stories stay in the IDE and not sharable." Then: "or we have a
routine to measure sharability and that has to pass before the story can be
shared". Claude's recommendation: the text is shown and never typed into
freely; every part a child wrote stays tappable and reopens as a pill; Chord's
own words are written only by buttons. Then nothing can be broken by typing,
ids in the file are the only mechanism needed, and the cost is that a story
can do only what there is a button for. Screen 10 on the second canvas draws
it.
**Scope**: An iPad app in which a child builds a Chord story by dragging kinds
and traits onto a canvas, writing prose on a surface of its own, and pressing
Play. The `.story` file is the source of truth throughout.
**Bounded contexts touched**: None yet. The app is a *projection* over the
Chord language surface and the existing browser client; it introduces no
domain concepts of its own. If it proceeds, the one genuinely new concept is
the canvas layout store (see `02-architecture.md`, "Coordinates").

## Companion artefact

A design canvas of twelve annotated iPad artboards accompanies these
documents: <https://claude.ai/code/artifact/555e43da-b11e-4732-9ae6-8b7c4531d679>

Boards: a new story (blank canvas + checklist), the map, the Start Card, a
room open, phrases, on-clauses, the Chord tab, the problem sheet, Play, the
kit, the trait-drop sequence, and a generated inspector.

A second canvas, made 2026-12-05, holds six more boards:
<https://claude.ai/artifact/Y2AWR2cseapkSWVsiVevGv>

Three are what an adult could see on first opening the app (`07`, question
11): A, an example story to play; B, the blank canvas and checklist as ruled
in September; C, a first story built together. Three are the walkthrough
(`09`): Play reaching an ending and offering to keep it, the map with a
walkthrough that stopped working, and "Watch it". They were drawn without
sight of the first canvas, so the two do not share a look.

Screens 13 to 17 were added to its "Editor" page on 2026-12-06, after that
day's rulings, under the heading "After the rulings: first open, the
walkthrough, sharing": 13 first open (the example story and a blank new
story), 14 Play reaches the ending and offers to keep the walkthrough, 15 the
walkthrough stops (in STORY), 16 Watch it, 17 the share check with one part
failing. David, 2026-12-06, after screens 18 and 19 were added and asked to
look at 13 to 19: "screens look good". He changed none of the choices listed
next, which were in front of him when the screens were posted; none was put
to him as a question of its own. What in them is Claude's choice and not
ruled: Share and Watch it sit in the top bar beside Play; the example story
has a "Look inside" button that opens it in STORY and MAP; the notice of a
stopped walkthrough takes the instruction bar's place, with a card listing
the moves; the share check's three lines read "No pills left", "The story
plays" and "The walkthrough reaches an ending"; and the Back Garden's
description. The walkthrough has six moves, with `open oak door`, because the
probe in `11` showed an unlocked door still has to be opened; the set-aside
screen listed five. Screens 14 to 17 show the Pantry Key as the story being
written, as screens 9 to 12 do, though it is now also the example.

**The keyboard** (David, 2026-12-06, after screens 13 to 17 were posted to
him; whether he had opened them is not known): "one thing
you're not accounting for is the built-in keyboard that pops up from the
bottom and will hide a sizable portion of the screen". Only screen 3 had
drawn it. The keyboard is up whenever a child types into a text pill, and in
Play it is up nearly all the time, because every turn is typed. Screen 18,
"Play with the keyboard up", was added the same day: the instruction bar and
the "left out" line fold into one thin strip, and what is left above the
keyboard shows the latest turn and the command line. It draws the keyboard
400 points tall on a 1194 by 834 screen; screen 3 drew 330 plus the app's own
52-point bar. Neither height was checked against Apple's figures. Screen 9
still shows Play with no keyboard. The other typing screens were then read
against a 400-point keyboard, by their markup and not rendered. Screen 7
(MAP, CREATE A ROOM) breaks: the room being named starts 454 points down and
the keyboard's top edge is at 434, so the whole card is covered. Screen 19,
"MAP, naming a room with the keyboard up", was added for it: the map moves up
so the room being named sits in the 260 points left above the keyboard.
Screen 10 (STORY, changing a description) holds: the line being typed ends
404 points down, though the block below it is covered and the screen does not
draw the keyboard. On screens 11 and 12 the open control is a picker, which
needs no keyboard; their text pills are not open.
Ruled the same day (David, "CREATE row stays", to "Should the CREATE row fold
away while a child is typing into a pill, or stay as on screen 3?"): in STORY
and MAP the top bar, the CREATE row and the instruction bar all stay while a
pill is being typed, as screen 3 draws them. Not decided: whether a paired
hardware keyboard, common on school iPads, gets the taller layout screen 9
shows.

## Decisions taken

| # | Decision | Where |
|---|---|---|
| D1 | The `.story` text is the source of truth. The editor writes surgical inserts and replacements over ranges; it never reprints the file. | `02-architecture.md` |
| D2 | Audience is children, framed as entertainment or extra credit — a way into IF. Explicitly **not** a classroom tool. **Amended 2026-12-05**: an adult brings it to the child. David: "this would be something a teacher might find and try in the classroom or for parents to show their kids". | `01-concept.md` |
| D3 | The blank canvas stays blank. No starter world, no ghost cards, no guided first run. **Amended 2026-12-06**: the app opens with one finished story to play, kept apart from the child's own story, which still starts blank (David, "a"; see "First open: ruled" above). | `01-concept.md` |
| D4 | A checklist of the absolute floor sits beside the blank page, and turns into suggestions once met. | `05-checklist-and-diagnostics.md` |
| D5 | The UI uses Chord's own vocabulary — `room`, `thing`, `person`, `playable`, `exit`, `description`, `phrase`, `on`, `score`, `award`, `randomly` — not softened equivalents. | `08-vocabulary.md` |
| D6 | The opening moment is a first-class Start Card on the canvas, not a marker on a room. | `03-interaction-model.md` |
| D7 | Card coordinates live in a `##` comment run inside the `.story` file. No sidecar. | `02-architecture.md` |
| D8 | Single-user editing. The `authors:` list is a byline and may hold several names; it is not collaboration. | `01-concept.md` |

## Open

Distribution is undecided, and it is the fork with the largest consequences.
Two shapes are on the table — a publishing server with filtering, or
export-to-iCloud only with the platform left to a potential buyer. See
`06-distribution.md`. Everything else parked is in `07-open-questions.md`.

Testing is ruled (David, 2026-12-06, "a" to "A. One kept walkthrough"): no
Tests surface, one kept walkthrough per story, kept with a tap. See
`09-walkthrough.md`, whose Status line says what he was shown.

The age band is ruled (David, 2026-12-06, "c" to "C. Grades 3 to 8, running
up through middle school", over "A. Grades 3 to 5" and "B. Grades 2 to 5").
So the app is no longer only for elementary school, which is how it was
raised on 2026-12-05. Told to him with the choice: older kids are likely to
reach the limit of five buttons quickly, and they are the ones "graduate to
Chord Ava" is for. Claude's reading, not put to him: the words on screen have
to be readable at eight and not babyish at thirteen (`07`, question 10).

Still open after the 2026-12-06 rulings: the metadata file's name; the
sharing check beyond its three starting parts; many children on one iPad
(`07`, question 12); a story with no ending yet (`09`, Open 3); and the
publishing server (`06`).

**The HELP manual waits for the built app** (David, 2026-12-06, asked whether
the UX was settled enough to start it): "the manual can't be done until we
build the app and I test it". This replaces "once we nail down the UX" above:
settled screens are not enough, and nothing of the manual is drafted before
the app exists and he has tested it. Screen 8 stays an empty shell. Not drawn
anywhere as of that answer: removing a room, actor or object; what a story
with no ending yet shows where the walkthrough would be; several children's
stories on one iPad; and whether a child can change the example story after
Look inside.

## Documents

- `01-concept.md` — what it is, who it is for, what it is not
- `02-architecture.md` — source of truth, surgical edits, projection cards, coordinates, the Play seam
- `03-interaction-model.md` — canvas, cards, palette, drag semantics, prose, the on-clause builder
- `04-generated-ui.md` — why a trait declaration is already a UI schema
- `05-checklist-and-diagnostics.md` — the floor list, suggestions, diagnostics in plain English
- `06-distribution.md` — server vs. export, and what each commits to
- `07-open-questions.md` — parked decisions
- `08-vocabulary.md` — the Chord term → UI label table
- `09-walkthrough.md` — what replaces testing (proposed 2026-12-05)
- `10-pill-ids-probe.md` — whether a pill id can sit in a `.story` file (probe, 2026-12-06)
- `11-what-play-builds.md` — what Play does with each pill it cannot show (proposed 2026-12-06)
