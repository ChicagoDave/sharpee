# The examination of Chord's syntax

Chord's syntax, examined form by form, ending in a proposed reduced syntax that keeps every feature. The plan is [`../plan.md`](../plan.md), Phases 6 to 28. This is analysis and design: nothing here is built, and no compiler reads the draft it ends in.

**The examination is complete, 2026-12-31.** What it found is put together in [`../findings.md`](../findings.md): the syntax, the faults, the findings about memory, and the limits. What is left is Phase 28, David's ruling on each change and each fault.

## Where to start

1. Read [`../findings.md`](../findings.md), and the plan's phase marked CURRENT.
2. Read [`rulings.md`](rulings.md) for what David has decided and what waits on him.
3. Run the checks below. What they report as missing is what is left to do.

## What is here

| File | What it holds | Made in |
|---|---|---|
| [`feature-ledger.md`](feature-ledger.md) | every feature built since the first design, and the form that carries it | Phase 6 |
| [`rulings.md`](rulings.md) | every question put to David, and his answer | from Phase 6 on |
| `forms.json`, `census.md` | the map of forms, and how much each is used | Phase 7 |
| [`rules/statements-by-body.md`](rules/statements-by-body.md) | every statement in every kind of body, and what became of it | Phase 8 |
| [`rules/block-endings.md`](rules/block-endings.md) | every block, how it ends, and what the compiler does when it does not | Phase 8 |
| [`rules/conditions.md`](rules/conditions.md) | every place a condition is written, and when it is read | Phase 9 |
| [`rules/names.md`](rules/names.md) | every place a name is written, in every shape, and whether it finds its thing | Phase 9 |
| [`rules/values.md`](rules/values.md) | every way a value is passed, and what arrives | Phase 9 |
| `matrix/` | the templates those five tables are made from, the last run's results, and what each loss is put down to | Phases 8 and 9 |
| [`coverage.md`](coverage.md) | for every feature, a story and a turn where it shows, or the story of Phase 21 that is to show it | Phase 20 |
| one report for each area | the examination of that area's forms | Phases 10 to 19 |
| [`variant-stories.md`](variant-stories.md) | what authors of different kinds of story cannot write, and what each gap would take | Phase 23 |
| [`reduced/`](reduced/) | the draft of the reduced syntax: its grammar, `reduced-chord.ebnf`, and the account of every change, `reduced-syntax.md` | Phase 24 |
| [`paper-tests/`](paper-tests/) | four finished stories rewritten whole in the draft, and what that found | Phase 25 |
| [`reduced/ledger-walk.md`](reduced/ledger-walk.md) | every feature of the ledger, with the draft form that carries it and an example, or the ruling that drops it | Phase 26 |
| `probes/<id>/` | small stories written to see what a form does in play | as needed |
| [`../findings.md`](../findings.md) | the report: what the examination found, and every fault, matched to what is already known | Phase 27 |
| [`../synthesis/fault-grouping.md`](../synthesis/fault-grouping.md) | every fault with the friction entries it rests on | Phase 27 |
| [`../synthesis/known-gaps.md`](../synthesis/known-gaps.md) | the open issues and unbuilt decisions the faults are matched to | Phases 1 and 27 |

A file that is not there yet has not been made.

## The rules

These are the plan's decisions D20 to D28, in short. The plan has them in full.

- **Every feature stays, and only the syntax is trimmed (D29).** What the platform does for an author is the feature. A trim is something the author no longer has to write or know. What works badly is noted as left to mend. Each trim goes to David with its history.
- **What is asked (D20).** The fewest forms an author has to learn, one way to write each thing, and nothing that reads well now reading worse. "Variant stories" are stories of many different kinds.
- **What this writes (D21).** Only this directory, the plan and `../findings.md`; and for Phases 20 and 21 the catalogue, the five new stories, the ledger and the tallies. `packages/`, `website/`, the repository's stories and the 43 corpus stories do not change. No grammar change, no log row, no GitHub issue before Phase 28, and no ADR without asking David.
- **Probes (D22).** At most five rooms, written by the main session, one directory each with `<id>.story` and `<id>.play`, played through `write-tree.mjs` at seed 42. Output is quoted from that run only.
- **How David sees it (D23).** Each report goes to him when it is written. A design question goes to him alone, in plain words, with a full code example under each option.
- **The ten areas (D24).** Things and names; clauses and statements; conditions; states and time; traits and actions; words; places; talking; a person's inner life; the story as a whole. Each form is in exactly one.
- **A form's entry (D25).** What it is for, what the guide promises, what it does in play, how much it is used, the friction entries about it, what else says the same thing, a verdict (keep, reword, merge, cut), and where its ledger rows go. A row with nowhere to go blocks the cut. A verdict against a recorded decision names the decision.
- **Keeping every feature (D26).** Every ledger row in force ends in the reduced syntax with an example, or is dropped by a dated ruling of David's. A tool checks it.
- **More stories (D27, D29).** Phase 20 finds a story and a turn for every feature, and Phase 21 writes about five stories for those that have none.
- **Agents (D28).** Writers and readers for the stories of Phase 21. None elsewhere, unless David says so for Phase 25.

## How evidence is written

`evidence.mjs` checks every document here. Paths are from the repository root, and a probe is named by its directory under `probes/`.

| To say | Write |
|---|---|
| where something is | the path and line in code marks: `` `packages/chord/chord.ebnf:12` ``, or a range, `:12-15` |
| that a line says something | the same, then `reads` and the words in code marks |
| that a block of source says something | a code block whose first line is ```` ```chord <path>:<line> ````, holding the source from that line. Its indentation may differ |
| that a probe was played | `` `probes/<id>` `` |
| that a probe prints something | the same, then `prints` and the words in code marks |
| what happened turn by turn | a code block whose first line is ```` ```play <id> ````. Each `> command` is one the script types, and what is under it is what was answered to it. A line of `...` stands for what is left out |

A story the compiler refuses is quoted by what the compiler printed. A friction entry is cited by its story's number and its own: `e001-F3`.

## How an area's report is written

One entry for each form, under a `###` heading that opens with the form's id in code marks. `forms.mjs --coverage <area>` checks that each has these fields: What it is for, What the guide promises, What it does in play, Where it is used, Friction, What else says the same, Verdict, Ledger rows. The verdict opens with `keep`, `reword`, ``merge into `<form>` `` or `cut`.

## Tools

Run from the repository root.

| Command | What it does |
|---|---|
| `node docs/work/chord-elegance/tools/ledger.mjs` | check the ledger against the grammar log and the grammar |
| `node docs/work/chord-elegance/tools/ledger.mjs --walk <file> --grammar <file>` | check that a walk of the ledger leaves no feature behind |
| `node docs/work/chord-elegance/tools/draft-parse.mjs --walk <file> --grammar <file>` | read every example of a walk with a grammar file, and check that it uses the forms its row names. `--story <file>` reads a whole story |
| `node docs/work/chord-elegance/tools/coverage.mjs` | play the stories again and check that every feature has its line and its turn, or is on a list of gaps (about 15 seconds) |
| `node docs/work/chord-elegance/tools/ebnf.mjs [<file>]` | read a grammar file, count its forms, and report names never defined or never used |
| `node docs/work/chord-elegance/tools/forms.mjs --check` | check that every production, guide page and friction entry has its one place in the map |
| `node docs/work/chord-elegance/tools/forms.mjs --census` | count how much each form is used, and write the tables of `census.md` |
| `node docs/work/chord-elegance/tools/forms.mjs --entries <area>` | list an area's friction entries by the form they name |
| `node docs/work/chord-elegance/tools/forms.mjs --coverage <area>` | check that an area's report leaves out no form and no entry |
| `node docs/work/chord-elegance/tools/forms.mjs --cited <kind> <document>` | check that a document cites every friction entry of one kind |
| `node docs/work/chord-elegance/tools/evidence.mjs <document or directory>` | play every cited probe again and check every quote |
| `node docs/work/chord-elegance/tools/matrix.mjs --set statements` | play every statement in every body and write the table (about 100 seconds) |
| `node docs/work/chord-elegance/tools/matrix.mjs --set statements --redraw` | write the table again from the last run, after a change to `matrix/causes.json` |
| `node docs/work/chord-elegance/tools/matrix.mjs --set statements --body <id> --statement <id> --show` | play one pair, and show its story and answers |
| `node docs/work/chord-elegance/tools/matrix.mjs --set endings` | compile every block with its ending changed, and write that table |
| `node docs/work/chord-elegance/tools/matrix.mjs --set conditions` | change what each condition asks about at four moments, and write that table (about 10 seconds; `names` and `values` are the same) |
| `node docs/work/chord-elegance/tools/matrix.mjs --set conditions --place <id> --column <id> --show` | play one pair, and show its stories and answers; `--redraw` writes the table again from the last run |
| `node docs/work/chord-elegance/tools/faults.mjs --report docs/work/chord-elegance/findings.md` | check that every fault entry of the logs is in one row of the grouping, and that the report has the same table |
| `node --test docs/work/chord-elegance/tools/*.test.mjs` | test the tools |
