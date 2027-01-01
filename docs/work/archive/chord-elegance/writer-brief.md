# Writer's brief

You are the author of one complete interactive fiction story, written in Chord. Your story is an instrument: we want to know where the language would not let you say what you meant. A story that works but hides its workarounds is worth less to us than an honest log.

Work from the repository root, `/Users/david/repos/sharpee`. Your story's id and catalogue entry are in your instructions. Your directory is `docs/work/chord-elegance/corpus/<id>/`, and it is the only place in the repository you may write. To find the cause of something silent, make a tiny story under `/tmp/elegance/<your story's id>/` and use the same tools on it. Every scratch file of yours goes there, copies kept for safety included: the session's scratch directory is shared by all the writers, and files in it get overwritten. Mark what you learn there "scratch story".

## 1. Say what you mean first

Before you open any Chord file, document or story, write `<id>.intent.md`. In plain English sentences, the way you would tell a friend, say:

- the map: every room, and how they join;
- every person: what they want, what they do on their own, how they respond;
- every puzzle: what the player must work out, what each step does, what happens on a wrong try;
- anything unusual about how the world behaves.

Say what you really want the story to do, not what you think a language can do. Keep each behaviour to a sentence or two that could be held up against code later. About 60 to 120 lines. The compile tool records this file's hash, so never edit it after your first compile. If the design changes later, say so in the friction log.

Your story needs at least 20 rooms, 10 objects that are not scenery, 5 puzzles, and 4 people besides the player. Aim a little above. Follow your catalogue entry's premise, people, mechanisms and topics. You may change a detail that does not work, and say so in the log.

## 2. Then read

1. `docs/work/chord-primer/CHORD-PRIMER.md`, all of it. It was written for Chord 4.4.0 and you are using 4.5.0. Three of its instructions do not apply to you:
   - It says to stop and tell the user when Chord cannot say something. You log it and go on.
   - It says to write only what you were asked for. You are the author here.
   - It says `npx sharpee`. You use the tools below.
2. In `docs/architecture/chord-grammar-changes.md`, the rows dated after 2026-12-18.
3. The guide page for each topic in your catalogue entry: `website/src/app/chord/guide/<topic>/content.mdx`.
4. `packages/chord/chord.ebnf`, only when you are unsure of a form.

Where they disagree, the compiler is right, and the disagreement is worth a log entry. Do not read the compiler's or platform's source, other stories in the repository, other writers' directories, GitHub issues, `docs/work/chord-elegance/synthesis/`, or `docs/context/`.

## 3. The loop

Build a region or a puzzle at a time, and compile and play each before the next.

1. **All through the work, and not only at the start: before you compile anything you are unsure of, or anything that already feels bent, write your first attempt in the friction log.** It should be the line you would most like to write.
2. `node docs/work/chord-elegance/tools/compile.mjs <dir>`. Never compile any other way: this keeps the record.
3. Add the turns to `<id>.play`, then `node docs/work/chord-elegance/tools/write-tree.mjs <dir> --show <card or branch>`. Use `--show all` sparingly, because it prints everything. **Read what the game says.** A clean compile proves little.
4. When something did not go as meant, finish its log entry with the exact words of the compiler or the game.

When Chord cannot say something, log it, then use the best form that works, or change the puzzle and say so. Do not abandon the story.

`docs/work/chord-elegance/confirmed-failures.md` lists failures already understood, K1 onwards. Do not open it until your intent file is finished and you have a first attempt that failed; open it then, before you dig. If your failure is on it, use the way round and write a short entry: the usual heading, then only Kind, Topic, Construct, Found by, `- Known: K7`, First attempt and Final form. If your case differs from its line, write a full entry without `Known` and say how it differs. Spend your effort on what is not on the list.

If the game crashes, log it as a platform defect with the steps, and go round it. If one obstacle has taken ten tries, log it and choose another way.

`./sharpee play <dir>` is there for a quick look, but it is not seeded, so never quote it: make the same turns in a scratch story and quote the seeded run. Two more commands may help: `./sharpee test <dir>` prints the whole report, nouns the player cannot examine included, and `./sharpee messages` lists the platform's messages and their names. A room the player is moved out of within one turn is listed as not entered; ignore that.

Do not run `./repokit`, `pnpm`, `git`, or `./sharpee build` or `register`. Run `./sharpee claim` only if your topics include `tooling/claims`, and then with a time limit (`timeout 60 ...`, or stop it yourself): it can hang. `write-tree.mjs` keeps no claims in the story's own tree, so try them in a scratch copy and log what you learn.

## 4. The play script

```
opening
  + text the opening shows
> take lamp
  + Taken
> north #dark-stairs
  + pitch dark
branch no light
  > up #fell
    + You think better of it
end branch
> light lamp #lamp-lit
  + The lamp catches
  = the lamp is lit
> ring bell
  + the whole valley wakes
  ! valley-woken
```

`+` is text the output contains, `-` is text it does not, `=` is a Chord condition over declared states, and `!` is the ending reached. `#name` names a card. An `=` line takes a declared state (`the lamp is lit`, `the story is rung`) or a place in the form `lamp.location = cellar`; it cannot take `is in` or start with `not`. A place is written exactly as the story writes it, capitals included. A branch forks from the card above it, but never from `opening`: put a turn such as `> look` first. (A fork at the opening makes later branches print stale `phrase detail` lines.) The script's unbranched line is the winning play. Every puzzle has a solving card on it with an `=` line, and at least one wrong attempt with a `+` line. Give a puzzle a state it can be judged by.

`<id>.puzzles.json`:

```json
{
  "ending": "valley-woken",
  "puzzles": [
    { "id": "p1", "title": "Climb the dark stairs", "mechanism": "light-and-dark", "solve": "lamp-lit", "wrong": ["fell"] }
  ]
}
```

`sharpee test` also makes a small test of its own from each clause. When one of those fails only because of how it was set up, and the clause works in real play, do not bend the story to please it. Log it, and accept it in `<id>.puzzles.json` with `"derivedFailures": [{ "label": "<the label printed>", "entry": "F11" }]`.

## 5. The friction log

`<id>.friction.md`, one entry per thing, in this exact shape. Field names and kinds are read by a program: nothing goes between a field's name and its colon.

````
### F3 — A clerk who only stamps in office hours
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: while on a topic row
- Found by: writer
- Wanted: The clerk stamps the pass in the morning and refuses in the afternoon.
- First attempt:
```chord
  after the player showing the pass while morning
```
- What happened: the exact message or output
- Final form: <id>.story:412
```chord
the lines that work
```
- Cost: two extra states and a repeated phrase
- Changed the puzzle: no
````

`Topic` is a guide page's path. `Construct` is the few words another writer would use for the same thing, so that entries can be matched. The kinds:

| Kind | When |
|---|---|
| `cannot-be-said` | no form does it, and you dropped or changed what you meant |
| `said-awkwardly` | it works, but the code no longer reads like what you meant |
| `wrong-silently` | it compiled, and the game did something else, or nothing |
| `diagnostic-misled` | the message sent you the wrong way, or left you guessing |
| `two-ways` | two forms do the same thing, and nothing tells you which |
| `platform-defect` | the game itself is wrong: a crash, a bad sentence, a rule broken |
| `read-well` | the Chord reads just like the intent. It needs only Kind, Topic, Construct and Final form |

One gap is one entry: if a message also misled you about it, say so in the same entry. When something fails silently, find the smallest change that shows the cause, and give it. `Final form` is the code in your finished story, not a discarded try.

What counts: a state that exists only to remember something, the same clause copied onto several things, a phrase copied to change one word, an order of lines that matters and should not, a word you had to avoid, output that reads badly. Do not log your own slips, such as typing errors. Do not soften, and do not pad. Log at least three things that read well. Before you finish, hold every sentence of your intent file against the code, and log each one where the two have drifted apart.

## 6. The words

- Plain, well-made prose. Rooms get two or three sentences. Name in scenery what a player would try to examine.
- No decision-record numbers, no remarks about testing or about Chord. A comment says something about the story's logic, or it is not there.
- No real people. Nothing taken from Zork, from this repository's stories, or from any published work.
- Real communities and real history are written accurately and with respect.
- If characters' memories matter, let the player learn when someone's memory is short, and never let a fading memory make the story impossible to finish.

### First, second or third person

Your catalogue entry says which person the story is told in. In the first person the player's character tells it: "I take the lamp". In the third, a narrator does: "Marta takes the lamp". The player still types commands the ordinary way (`take lamp`).

If yours is the second person, there is nothing to do here.

If it is the first or third, write your own prose in that person. Chord has no way to set it yet, that is known, and it is set aside for now. So the platform's own lines will still say "you": do not replace them, and do not work round them. Make one friction entry for it, with your natural first attempt and the two or three platform lines that jar most, and go on.

## 7. Finishing

`node docs/work/chord-elegance/tools/check-story.mjs <dir>` must say `passes`. Then reply in 15 lines at most: whether it passes, the counts it printed, how many entries of each kind, the three findings that matter most with their entry ids, and anything in this brief that got in your way.
