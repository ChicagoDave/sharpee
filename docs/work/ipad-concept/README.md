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
**The alternative, not chosen between yet** (David, same day): "the
alternative is we place guids into open pills and those guids are noted in
the meta file". Each open pill is a token in the `.story` text, and the
metadata file maps the token to what the pill asks. The editor's text and the
file are then the same text, and a pill is found by its token wherever the
text moves. What it costs: the `.story` file is not clean Chord while a pill
is open, so Play has to leave out any block that still holds a token, and a
story sent out unfinished carries tokens. Checked 2026-12-06
(`10-pill-ids-probe.md`): a letter-led id such as `pill-1007` parses in every
place tried, a bare GUID does not, and two places need `the` before the id.
**No free typing: ruled** (David, 2026-12-06, "yes" to "Is show-only the way
you want to go?"). The text is shown, each part a child wrote reopens as a
pill, and Chord's own words are written only by buttons. Free editing is
Chord Ava's. Sharing is still open between "not sharable for now" and a check
that must pass. Following from it, Claude drew two more buttons a winnable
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

## Decisions taken

| # | Decision | Where |
|---|---|---|
| D1 | The `.story` text is the source of truth. The editor writes surgical inserts and replacements over ranges; it never reprints the file. | `02-architecture.md` |
| D2 | Audience is children, framed as entertainment or extra credit — a way into IF. Explicitly **not** a classroom tool. **Amended 2026-12-05**: an adult brings it to the child. David: "this would be something a teacher might find and try in the classroom or for parents to show their kids". | `01-concept.md` |
| D3 | The blank canvas stays blank. No starter world, no ghost cards, no guided first run. | `01-concept.md` |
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

Testing is proposed and not decided: no Tests surface, one kept walkthrough.
See `09-walkthrough.md`. The age band is not ruled either; grades 3 to 5 is
Claude's working assumption (`07`, question 10).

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
