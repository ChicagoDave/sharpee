# The examination of Chord's syntax

Chord's syntax, examined form by form, ending in a proposed reduced syntax that keeps every feature. The plan is [`../plan.md`](../plan.md), Phases 6 to 28. This is analysis and design: nothing here is built, and no compiler reads the draft it ends in.

## Where to start

1. Read the plan's phase marked CURRENT.
2. Read [`rulings.md`](rulings.md) for what David has decided and what waits on him.
3. Run the checks below. What they report as missing is what is left to do.

## What is here

| File | What it holds | Made in |
|---|---|---|
| [`feature-ledger.md`](feature-ledger.md) | every feature built since the first design, and the form that carries it | Phase 6 |
| [`rulings.md`](rulings.md) | every question put to David, and his answer | from Phase 6 on |
| `forms.json`, `census.md` | the map of forms, and how much each is used | Phase 7 |
| one report for each area | the examination of that area's forms | Phases 10 to 19 |
| `probes/<id>/` | small stories written to see what a form does in play | as needed |

A file that is not there yet has not been made.

## The rules

These are the plan's decisions D20 to D28, in short. The plan has them in full.

- **What is asked (D20).** The fewest forms an author has to learn, one way to write each thing, every form doing what its words say, and nothing that reads well now reading worse. "Variant stories" are stories of many different kinds.
- **What this writes (D21).** Only this directory, the plan and `../findings.md`. `packages/`, `website/`, the repository's stories and the 43 corpus stories do not change. No grammar change, no log row, no GitHub issue before Phase 28, and no ADR without asking David.
- **Probes (D22).** At most five rooms, written by the main session, one directory each with `<id>.story` and `<id>.play`, played through `write-tree.mjs` at seed 42. Output is quoted from that run only.
- **How David sees it (D23).** Each report goes to him when it is written. A design question goes to him alone, in plain words, with a full code example under each option.
- **The ten areas (D24).** Things and names; clauses and statements; conditions; states and time; traits and actions; words; places; talking; a person's inner life; the story as a whole. Each form is in exactly one.
- **A form's entry (D25).** What it is for, what the guide promises, what it does in play, how much it is used, the friction entries about it, what else says the same thing, a verdict (keep, reword, merge, cut), and where its ledger rows go. A row with nowhere to go blocks the cut. A verdict against a recorded decision names the decision.
- **Keeping every feature (D26).** Every ledger row in force ends in the reduced syntax with an example, or is dropped by a dated ruling of David's. A tool checks it.
- **Batches C, D and E (D27).** Held until David rules.
- **Agents (D28).** None, unless David says so for Phase 20 or Phase 25.

## Tools

Run from the repository root.

| Command | What it does |
|---|---|
| `node docs/work/chord-elegance/tools/ledger.mjs` | check the ledger against the grammar log and the grammar |
| `node docs/work/chord-elegance/tools/ledger.mjs --walk <file> --grammar <file>` | check that a walk of the ledger leaves no feature behind |
| `node docs/work/chord-elegance/tools/ebnf.mjs [<file>]` | read a grammar file, count its forms, and report names never defined or never used |
| `node --test docs/work/chord-elegance/tools/*.test.mjs` | test the tools |
