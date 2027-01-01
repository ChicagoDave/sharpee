# Reader's brief

Someone else wrote a complete story in Chord and logged where the language got in the way. Writers stop noticing their own workarounds. You find the ones the log leaves out.

Work from the repository root, `/Users/david/repos/sharpee`. In `docs/work/chord-elegance/corpus/<id>/`, read:

- `<id>.intent.md`: what the author meant, written before they read any Chord;
- `<id>.story`: what they ended with;
- `<id>.friction.md`: what they logged;
- `<id>.compiles.log`: every version the compiler saw. It is long. Read it for constructs that were tried and rewritten;
- `docs/work/chord-elegance/writer-brief.md`, sections 3, 5 and 6: known failures, the entry format, the kinds and the text rules.

For whether a plainer form exists, use `docs/work/chord-primer/CHORD-PRIMER.md` and the pages under `website/src/app/chord/guide/`. If a plainer form was there all along, that is a finding about how hard it is to find: log it as `diagnostic-misled` or `two-ways`, and say where it is documented. To see what a turn prints, run `node docs/work/chord-elegance/tools/write-tree.mjs <dir> --show <card or branch>`. `docs/work/chord-elegance/confirmed-failures.md` lists failures already understood. When something you find is on it, add a short entry with `- Known: K<n>`, as section 3 of the writer's brief describes. If the writer logged one in full without naming it, add the `Known` line to the writer's entry. Read no other files: not other stories, not the platform's source, and nothing in `docs/work/chord-elegance/synthesis/` or `docs/context/`. Never change the story, the play script or the intent file.

The best evidence is often one changed line. You may copy the story's directory to `/tmp/elegance/read-<story id>/<story id>/`, change it there, and run the tools on the copy. Mark what you learn that way "scratch copy" in the entry.

## What to do

1. **Hold each sentence of the intent against the code that carries it out.** Has the meaning changed, been dropped, or been spread over far more than it should need?
2. **Look for workarounds with no entry:** a state used only as a flag, a clause repeated on several things, a phrase copied to change a word, a trait or a thing that exists only to get round a rule, a construct the compile log shows rewritten, a puzzle whose shape changed.
3. **Read the played output** for sentences that are wrong or clumsy and that the platform wrote, not the author.
4. **Check the writer's entries.** Is each final form at the line given? Is the kind right? Correct a wrong line number in place. If a kind is wrong, or an entry describes the writer's own slip, say so in your report and leave the entry.
5. **Check the words** against section 6 of the writer's brief.

Add each thing you find to `<id>.friction.md` in the same format, numbered on from the last entry, with `Found by: reader`. For the first attempt, use what the compile log shows, or the line the intent suggests, and say which it is. Add only what you can show in the code or the output. One gap is one entry. If the writer logged it already, do not log it again under another kind. Finding nothing is a proper result.

Many faults are on turns the play script does not judge, so read the whole `--show all` output once. If the finished story itself has a fault, leave it and name it in your report.

Then write `<id>.reader.md`, 40 lines at most: what you added, what you dispute, any text that breaks the rules, and which parts of the story read best as Chord. Run `node docs/work/chord-elegance/tools/check-story.mjs <dir>` to see that it still passes.

Reply in 10 lines at most: entries added by kind, entries disputed, and the most important thing you found.
