# e020, Salvage Rights, in the draft

The rewritten story is `e020-salvage-rights.reduced.story`, in this directory. No compiler has read it, and neither story was run for this test. Line numbers given for "the rewritten story" are in that file.

There were three passes. The findings P1 to P23 are from the first, and their text and draft lines are as they were then. The line **Second pass** under each says how it stands with the corrected draft. P24 to P27 were found in the second. The line **Third pass** stands where the ruling that nothing is a default, and what came with it, changes something. P28 and P29 were found then. The rewritten story, and sections 4 to 6, follow the draft as it stands after the third.

Every `create` block, action, topic row, score and phrase of the original is there. Five of the seven traits are gone, because each served one person, and their clauses are in that person's own block. Two `temperament` lines are gone, and so are the reactor's `states` line and the four lines that copied a machine's state into it.

## 1. What the draft could not carry

**P1. A clause whose two things are joined by two words.**

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:65
  on the player commanding
    the door must be a robot-opened: four-cannot-open-that
    the player must wear the rank badge: four-not-your-order
    the story must be powered: four-no-power
    refuse when the mast hatch is open: hatch-already-open
    change the mast hatch to open
    award hatch-ordered
    phrase four-opens-hatch
  end on
```

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:130
define action commanding
  grammar
    tell or order or ask the servant to open the door
  the servant must be visible
  the door must be visible
  otherwise refuse nobody-obeys
```

Tried:

```chord
  on the player commanding Unit Four to open the mast hatch while not ranking
    refuse four-not-your-order
```

The account says that the joining word comes from the action's grammar, and here that is `to open`. The grammar allows one word between the two things, `clause-thing [ WORD clause-thing ]`, so this line is not legal in the draft. I wrote it anyway, in five clauses, because every other way loses which door was named.

**Second pass**: settled. The grammar now takes `WORD { WORD }` between the two things, so `to open` is legal, and the clauses stand as I wrote them.

**P2. A temperament that weighs honor.**

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:1018
  temperament honor over desire
```

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:1088
  temperament honor over desire
```

There is no draft line. Ruling R60 takes `honor` out and tells a tool to delete such lines, so I deleted both. What the author said about Captain Thorne and Kesh is no longer in the file. The account says that nothing in play depended on it.

**Second pass**: not settled, by ruling. `honor` stays out, and both lines are still deleted.

## 2. What it carried worse

**P3. A clause with several refusals repeats the ones before it.** In the original a clause reads as a checklist, and each line can take the lines above it as passed. In the draft each clause repeats them. The robot's trait is the clearest case.

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:75
  on the player summoning
    the player must wear the rank badge: four-not-your-order
    refuse when Unit Four is following: four-already-following
    change Unit Four to following
    phrase four-will-follow
  end on
```

```chord
  on the player summoning while not ranking
    refuse four-not-your-order

  on the player summoning while ranking and Unit Four is following
    refuse four-already-following

  on the player summoning while ranking and Unit Four is waiting
    change Unit Four to following
    phrase four-will-follow
```

For the order to open the hatch it is five clauses. `on the player commanding Unit Four to open the mast hatch` is written four times, `ranking` four times, and `powered` or `cold` three times. A new check in the middle has to be added, in one sense or the other, to every clause below it.

**Second pass**: settled for the conditions. Each clause states only its own reason, and the summoning clauses are now `while not ranking`, `while Unit Four is following`, and one with no `while`. What still repeats is the act: `on the player commanding Unit Four to open the mast hatch` heads four clauses.

**Third pass**: unchanged for the act, which still heads four clauses. The last clause of each group now has a condition too, so the hatch order ends with `while the mast hatch is closed`.

**P4. A forgotten case is silent.** This is the same rewriting, seen from its risk. In the original, whatever no line refuses reaches the rest of the body. In the draft, a case that no clause covers gets the default response or the platform's own act.

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:118
  on the player offering-a-share
    refuse when Kesh is resigned: kesh-already-yours
    refuse when Kesh is loyal: kesh-tired-no
    refuse when Boz is not agreed: share-not-yours-to-give
    change Kesh to resigned
    award hired
    phrase kesh-resigns-to-you
  end on
```

```chord
  on the player offering-a-share while Kesh is doubting and Boz is not agreed
    refuse share-not-yours-to-give

  on the player offering-a-share while Kesh is doubting and Boz is agreed
    change Kesh to resigned
    award hired
    phrase kesh-resigns-to-you
```

To write `Kesh is doubting` I had to work out what is left when Kesh is neither `resigned` nor `loyal`. If Kesh were given a fourth state, the original would hire them, and the draft would answer "That is not looking for work."

**Second pass**: settled. The last clause has no `while`, so it takes every case that the ones above leave, as the rest of the body did in 4.5.0. A fourth state for Kesh would hire them in both.

**Third pass**: half back, by R77. A last clause no longer takes whatever is left. Kesh's last clause is `while Boz is agreed`, the opposite of the one above it, so a fourth state for Kesh would still hire them, as in 4.5.0. Where the last reason names a state and not a `not`, as in `summoning while Unit Four is waiting`, a third state would match no clause and print `no answer`. P29 has more on this.

**P5. Three controls repeat the same two situations.** The valve, the breaker and the button all open with these two lines:

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:822
  on the player turning
    refuse when powered: leave-it-running
    the start key must be in the key panel: panel-asleep
    phrase valve-opens when the reactor is shut-down
    phrase valve-shuts when the reactor is not shut-down
  end on
```

```chord
  on the player turning while powered
    refuse leave-it-running

  on the player turning while cold and the start key is not in the key panel
    refuse panel-asleep

  on the player turning while cold and the start key is in the key panel
    phrase valve-opens when the start sequence is idle
    phrase valve-shuts when the start sequence is not idle
```

Across the three things, the question about the key is asked six times instead of three, in two opposite forms. A `define condition` would shorten the heads, but the reader would then have to look it up. I wrote the conditions out.

**Second pass**: mostly settled. The question about the key is asked three times again, and `cold` is gone from these heads. The two refusals still stand in full on each of the three controls, as they did in 4.5.0.

**P6. A topic row has nowhere to put the situation of a refusal.**

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:957
  about "share", "kesh", "hiring kesh", "shares":
    refuse when Boz is restless: boz-no-share
    phrase boz-agrees when Boz is settled
    phrase boz-agreed-already when Boz is agreed
    change Boz to agreed
```

```chord
  about "share", "kesh", "hiring kesh", "shares":
    select on Boz's state
      when restless
        refuse boz-no-share
      when settled
        phrase boz-agrees
        change Boz to agreed
      when agreed
        phrase boz-agreed-already
```

`refuse when` is gone, `refuse` takes no `when`, and a row takes no `while`. A clause on asking with a `while` covers all of a person's topics and cannot name one. `select on` saved this row because the question was about one state. A refusal that depended on `ranking`, or on a thing in hand, would have no form in a row. A `phrase … when` would print the same words, but it would be an answer and not a refusal.

**Second pass**: settled by R70. The row is now two rows, the first with `while Boz is restless`. P24 says what that costs.

**P7. A default response is text, so one sentence is written three times.**

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:141
  the servant must be visible
  otherwise refuse nobody-obeys
```

```chord
  default responses
    cannot be summoned:
      That does not take orders from you. Few things do.
```

`nobody-obeys` served three actions from one entry at `docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:1231`. Its sentence now stands in `commanding`, `summoning` and `dismissing`. The five default lines also have no key and no locale any more, so a second language has nothing to attach a translation to. A marker naming the phrase might avoid the copies, but P14 says why I did not rely on it.

**Second pass**: settled by R71. `no answer:` holds `phrase nobody-obeys` in all three actions, and the five phrases are back in `define phrases` with their keys and locale.

**P8. A name with a joining word in it.** The clause for ASK KESH FOR THE KEY had an act of its own, and now reads as a case of asking.

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:1120
  on the player asking_for the start key
    refuse when Kesh is not resigned: kesh-will-not-steal
  end on
```

```chord
  on the player asking Kesh for the start key while Kesh is not resigned
    refuse kesh-will-not-steal
```

It reads better, but only the word `for` now separates it from asking about a topic. By R37 a clause on asking with a `while` is read before the topics. An author could easily expect this one to catch ASK KESH ABOUT THE KEY too, and nothing in the draft says that it does not.

**Second pass**: settled. Change 6 of the account says that asking about the key goes to the topics and never to this clause.

**P9. "Does not have" is awkward on a blocked exit.**

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:480
  north is blocked while Unit Four is in the Bridge Lobby and the player has the rank badge and not ranking: badge-in-hand
  north is blocked while Unit Four is in the Bridge Lobby and not ranking: not-listed
```

```chord
  north is blocked while Unit Four is in the Bridge Lobby and not the player has the rank badge and not ranking: not-listed
```

The second line leaned on the first, so its condition is written out. `has` takes no `not` after it, and `holding` is given only for a clause's `while`, so the choice was `not the player has`. I kept `not ranking` as well, because the draft does not say whether a worn badge counts as one the player `has`.

**Second pass**: settled for the words, by R72: `the player does not have the rank badge`. I did not need it. The production for a blocked exit is unchanged from 4.5.0, so I put the original two lines back as they were. Whether `has` counts a worn badge is still not said.

**P24. A topic with a condition repeats its words.** Found in the second pass. The original has the subject once.

```chord
  about "share", "kesh", "hiring kesh", "shares" while Boz is restless:
    refuse boz-no-share
  about "share", "kesh", "hiring kesh", "shares":
    phrase boz-agrees when Boz is settled
    phrase boz-agreed-already when Boz is agreed
    change Boz to agreed
```

The list of words is written twice and has to stay the same in both rows. If a word is added to the second row only, asking with that word while Boz is `restless` gets no refusal, and Boz agrees to the share. The 4.5.0 lines are under P6.

**Third pass**: half settled. The second row now has `while Boz is not restless`, so a word added to one row only is safe: while Boz is `restless` it finds no row, and Boz no longer agrees by mistake. The list of words is still written twice.

**P25. The order of the clauses now carries meaning that the head does not show.** Found in the second pass.

```chord
  on the player offering-a-share while Boz is not agreed
    refuse share-not-yours-to-give

  on the player offering-a-share
    change Kesh to resigned
    award hired
    phrase kesh-resigns-to-you
```

The 4.5.0 lines are under P4. Read alone, the last clause says that Kesh always accepts. In 4.5.0 the same order counted, but the lines stood together under one head. Here they are separate clauses that can be parted by others or moved, and a clause with no `while` moved to the top silences all the rest. I kept each group together, with the general clause last.

**Third pass**: settled by R77. The last clause on hiring says `while Boz is agreed`, and no clause can silence the others by being moved to the top without a `while`. Order still counts, since that clause does not mention Kesh's own state.

## 3. What the draft does not say

**P10. What to call the thing that `anything` stood for.** `docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:66` asks about `the door`, which is a name from the action's grammar.

```chord
  on the player commanding Unit Four to open anything while the door is not a robot-opened
    refuse four-cannot-open-that
```

The account shows no clause with `anything` whose `while` asks about it. I guessed that the action's own word, `the door`, may be used.

**Second pass**: not settled, but no longer needed here. The four clauses for the hatch come first, and a last clause, `on the player commanding Unit Four to open anything`, refuses every other door without asking which it is.

**Third pass**: needed again, and not settled. No clause may be a default, so the clause for every other door has to ask which door it is: `on the player commanding Unit Four to open anything while the door is not a robot-opened`. I still guess that `the door`, the action's own word, may be used there.

**P11. Whether one thing can be asked to be another.** The trait `robot-opened` is on one thing, so its clause could move to the hatch, and the clause in P10 could ask `the door is not the mast hatch`. The grammar can read that through `is not value-expr`. But gap G52 in the account lists "whether the two things named are one and the same" as missing. I kept the trait, define trait robot-opened, so that the question stays `is not a robot-opened`. This is the one trait I kept although one thing carries it.

**Second pass**: not settled. G52 is still listed as missing, and `is not value-expr` still parses. The order of the clauses made the question unnecessary, so the trait `robot-opened` is gone and its clause is in the hatch's own block.

**Third pass**: needed again, and not settled. This was the hardest `while` to write. `while the door is not the mast hatch` would say it, but G52 is still listed as missing. So the trait `robot-opened` is back, with its clause in it, and it stands for one door only so that the question can be asked. It plays as 4.5.0 does: every other door is refused first, whoever gives the order.

**P12. What word follows `cannot be`.**

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:167
define action offering-a-share
  grammar
    offer the person [a] share
    offer [a] share to the person
    hire the person
  the person must be visible
  otherwise refuse cannot-hire
```

```chord
  default responses
    cannot be hired:
      That is not looking for work.
```

The two examples in the account are `mended` for `mending` and `tested` for `testing`. For `offering-a-share` no such word can be made. The draft does not say whether the word is checked against the action, or is free. I guessed that it is free.

**Second pass**: settled by R71. The heading is `no answer` for every action.

**P13. Whether `must be visible` has a default response.** The three headings are `nothing named`, `out of reach` and `cannot be …`. All six actions here ask for `visible` and not `reachable`, as at `docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:133`. The draft does not say whether `out of reach` also covers a thing that is out of sight. I wrote no such heading, so the platform's own line should print, as today.

**Second pass**: not settled. The headings are `nothing named`, `out of reach` and `no answer`, and neither file says which one, if any, is for a thing out of sight.

**P14. `content` is used and never defined.** `MARKER` in the grammar is `value-expr | content`, and `content` has no production, although the account counts no undefined names in the draft. The comment says that it is every marker of 4.5.0. So I could not tell from the two files whether `{nobody-obeys}` may stand in a default response, and I wrote the sentence out three times (P7).

**Second pass**: not settled. `content` still has no production, and the account still counts no undefined names. It no longer matters to this story, because P7 is settled.

**P15. Whether `select on` can take a machine.**

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:872
  on the player examining
    select on the reactor's state
      when shut-down
        phrase reactor-is-shut-down
      when cooled
        phrase reactor-is-cooled
      when contained
        phrase reactor-is-contained
      when running
        phrase reactor-is-running
    end select
  end on
```

```chord
  on the player examining
    select on the start sequence's state
      when idle
        phrase reactor-is-shut-down
      when flowing
        phrase reactor-is-cooled
      when contained
        phrase reactor-is-contained
      when burning
        phrase reactor-is-running
```

R23 says that a condition can ask a machine its state, `the start sequence is flowing`. It says nothing of using that state as a value. I guessed `the start sequence's state`, after `the reactor's state`. If it is wrong, the block becomes four clauses or four `phrase … when` lines. The grammar also has `phrase description while …`, but neither file says what then becomes of the thing's plain description, so I did not use it.

**Second pass**: not settled, and avoided. The reactor now has four clauses, `on the player examining while the start sequence is idle` and so on, which the draft plainly allows.

**Third pass**: settled in the main. A machine can be selected on. The spelling is not shown, `select on the start sequence` or `select on the start sequence's state`. I kept the four clauses, which need no guess and are two lines shorter.

**P16. When a machine is asked, on the turn that moves it.** Turning the valve both moves the machine and prints one of two lines.

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:825
    phrase valve-opens when the reactor is shut-down
    phrase valve-shuts when the reactor is not shut-down
```

```chord
    phrase valve-opens when the start sequence is idle
    phrase valve-shuts when the start sequence is not idle
```

The account says that a `when` on a line is asked once the act is done. By then the machine might already be `flowing`, and the wrong line would print. In the original the reactor's copy changed as the machine entered the state, so I guessed that the timing is the same. Moving the question to the head of the clause would be certain, and would add four more clauses across the valve, the breaker and the button.

**Second pass**: settled for a clause's head: a `while` is asked before the act, so a machine answers with the state it was in. The same rule makes the lines I wrote in the first pass unsafe, since a `when` in the body is asked after the act. I moved the question to the heads, which made five more clauses across the three controls.

**P17. Which word joins the two things of a platform action.**

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:892
  after the player inserting the start key
    phrase panel-wakes
  end after
```

```chord
  after the player inserting the start key into the key panel
    phrase panel-wakes
```

The word comes from the action's grammar, and an author does not see the grammar of a platform action in the story. `in`, `into` or either could be right. I guessed `into`. `to` for showing and giving is in the account's own example.

**Second pass**: settled as far as it can be. Any joining words of the action's grammar will do. An author still has to know that the platform's grammar has `into`, and the story does not show it.

**P18. What `the` and no article print, outside a list.** The account says that the article on the `create` line is what a list prints. It does not say what a sentence with "the" in it prints for a thing with no article.

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:291
create the Fair Market Value aka newer ship, ship, lights
  a thing, singular, proper, scenery
  in the Alongside Aft
```

```chord
create Fair Market Value aka newer ship, ship, lights
  a thing, singular, scenery
  in Alongside Aft
```

I guessed that `proper` printed no article, and dropped `the` to keep that. `create the Fair Market Value` is what a writer would want for a ship. The same silence covers a room's heading: I kept `room name: The Break`, `docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:261`, because the draft does not say whether `create the Break` now prints its article there.

**Second pass**: settled. A name created with no article takes none in a sentence, so `create Fair Market Value` prints as I guessed. A room's heading prints no article, so `room name: The Break` is still needed.

**P19. `some` on a `create` line.** The rule at the top of the grammar, and R5 as quoted there, speak of a thing created with `the`, `some` or no article. The token `ARTICLE` is only `the`, `a` and `an`. For things marked `plural`, such as `docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:359`, I kept `the` and `plural`. All of them are scenery, so no list prints them.

**Second pass**: settled. `ARTICLE` now has `some`. I kept `the` and `plural` for the plural scenery, which no list prints.

**P20. `singular of` and `plural of`.**

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:286
  a thing, singular of debris fields, scenery
```

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:564
  a door, singular of mast hatches, openable, ship-powered, robot-opened
```

```chord
create a mast hatch aka hatch
  a door, openable, ship-powered, robot-opened
```

The comment on `composition` says that `singular of` is never asked for, and the production still allows it. Neither file says what the plural was used for, or what happens to an odd plural such as `shelves` when it is not given. I dropped all five `singular of`, and kept `plural of lathe` and `plural of dead lettuce`. For the debris and the lettering I wrote `the` and `singular`, because "a debris" is not English.

**Second pass**: partly settled. `singular of` may be written and is never asked for, so I put back the five that the original has. What the words do is still not said.

**P21. Whether the first-from-the-top rule covers traits and exits.** The rule is stated for clauses that answer one act. The mast hatch has two traits that both answer opening, and the original ordered them:

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:56
define trait robot-opened
  on the player opening, after ship-powered
    refuse when it is closed: four-opens-that
  end on
```

```chord
define trait robot-opened
  on the player opening while powered and it is closed
    refuse four-opens-that
```

The draft keeps `after WORD` on a clause, but does not say how "the top" is counted across two traits and a thing's own block. It also does not say whether two `is blocked` lines follow the rule. In both places I made the conditions exclusive, so that the order does not matter.

**Second pass**: settled between a thing's own block and its traits: the own block is asked first, then the traits as listed, and `after <trait>` changes that. The hatch needs it, or a closed hatch without power would give the wrong refusal: `on the player opening while it is closed, after ship-powered`. For two `is blocked` lines nothing is said, and I rely on 4.5.0. The rule says that a refusal stops the blocks after it, and not whether another answer does.

**Third pass**: settled between blocks. Every refusal is asked before any clause does its work, and with none each block runs its own one clause. The two door traits are asked in the order they are listed, so no `after` is needed. The list of things read from the top still leaves out `is blocked` lines, and I still rely on 4.5.0 for the two at the bridge.

**P22. A clause on asking with no `while`.** Boz, Unit Four, Captain Thorne and Kesh each have one, for the topics they do not know.

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:937
  on the player asking
    phrase boz-shrugs
  end on
```

```chord
  on the player asking
    phrase boz-shrugs
```

This is a fallback behind the topic rows, and R18 says that no clause is one. R37 says that a clause on asking with a `while` comes before the topics, which suggests that one without comes after. I kept all four on that reading.

**Second pass**: mostly settled. A clause with no `while` may stand last, so a general answer is allowed. That it comes after the topic rows still has to be inferred from R37.

**Third pass**: not settled, and sharper than before. A clause with no `while` now "means every time", and R37 puts only a clause with a `while` before the topics. Read together, `phrase boz-shrugs` could be said on every question. What is meant is "about anything the topics do not list". That is a default in all but name, and there is no condition that says it. I kept the four clauses with no `while`, since each stands alone in its block.

**P23. Whether `about` answers a look-up in a book.** The story has topics for the Salvage Code, `docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:1183`. The account says that `about` answers ASK and TELL, and does not mention looking something up in a book. I kept the rows as they are.

**Second pass**: not settled. `about` is still described only for ASK and TELL.

**Third pass**: settled. The rules at the top of the grammar say that `about` answers a look-up in a book.

**P26. Whether an act of the author's own keeps its hyphens.** Found in the second pass. R75 takes the underscore out of an act, so I wrote `switching on`, `taking off` and `looking under`. `define action` now takes several words too, so `offering-a-share` could become `offering a share`, as at `docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:167`.

```chord
  on the player offering a share while Kesh is loyal
    refuse kesh-tired-no
```

But that head can also be read as the act `offering` and a thing called `a share`. The draft does not say which reading wins. I kept the hyphens, which are still legal in a `WORD`.

**Third pass**: settled. The longest name of an act wins, so the action is now `offering a share`, and so are its five clauses.

**P27. Two references in the account are out by one.** Found in the second pass. Changes 9 and 26 send the reader to "change 7" for how a `must` or `refuse when` becomes a clause. That is change 8 now.

**Third pass**: settled. Both places now name the change by its title.

**P28. When two clauses stand beside each other.** Found in the third pass. Captain Thorne has three clauses on being shown something, at `docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:1024` and after it.

```chord
  on the player showing the claim form to Captain Thorne
    refuse thorne-reads-form

  on the player showing the Salvage Code to Captain Thorne while Captain Thorne is not confident
    refuse thorne-knows-the-code
```

The act is the same and the thing shown is not. The rule says "several `on` clauses answer one act". It does not say whether a different thing makes it a different act. I read it so, and gave the claim form no `while`, because there is no condition it could have. The clause for `anything` in P10 does stand beside the ones for the hatch, since it covers the same case, so I gave it one. The same question decides whether asking Kesh for the key stands beside `on the player asking`.

**P29. The last `while` is a second copy of the one above.** Found in the third pass.

```chord
  on the player pushing while the tender is in the Break
    refuse nothing-to-clamp

  on the player pushing while the tender is not in the Break
    change the tender to clamped
    award flown when the tender is in Alongside Aft
    phrase clamp-on
```

The 4.5.0 lines are these, where the second condition is not written at all:

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:329
  on the player pushing
    refuse when the tender is clamped: clamp-already-on
    refuse when the tender is in the Break: nothing-to-clamp
    change the tender to clamped
```

Eleven clauses and one topic row have such a condition. If the refusal is changed later and the last clause is not, the case between them is met by no clause, and the platform's own act runs with nothing to warn the author. Adding a refusal just above the last clause does no harm, but then the last clause's reason no longer matches the line above it. None of these was hard to write. The hard one, in P11, is not a copy of the line above it.

## 4. What it carried better

- **Five traits are gone.** `obedient`, `persuadable`, `hireable`, `amused-by-salutes` and `unmoved-by-salutes` each served one person. What a person does is now in one block.
- **The machine is the only record of its state.** The reactor's `states` line and the four lines that copied into it are gone, and the pipes, the controls and the reactor ask the machine.
- **A clause's head says when it refuses.** For a single refusal, such as the power cell's, `on the player taking while …` reads better than a clause with only a `refuse when` in it.
- **Two things in a clause.** `showing the payroll sheet to Kesh` needs no knowledge of which thing is the owner.
- **Greetings with a `while`.** Three pairs of greetings are one line each, `on return while the coffee flask is shared: phrase kesh-again-warm`, where 4.5.0 had a heading and two lines with `when`.
- **No `end` lines, no `proper`, no underscores, and `in Hydroponics`** in place of `in the Hydroponics`.

## 5. What would play differently

Nothing I know of, by the draft's rules as they now stand. Three of the four doubts of the first pass are gone: the machine is asked on the clause heads (P16), asking for the key and asking about it are apart (P8), and the refusal about a share is a row of its own (P6). The fourth, about articles (P18), rests only on my guess that `proper` in 4.5.0 prints no article.

Two things rest on what the draft does not state: the first of two `is blocked` lines wins, as in 4.5.0 (P21), and the four people's `on the player asking` clauses are reached only when no topic answers (P22). If the second is wrong, Boz, Unit Four, Captain Thorne and Kesh would shrug at every question.

I checked each last clause against the cases it used to catch. Every pair of opposites covers all the states there are, and every door but the mast hatch still gets "Unit Four does not open that".

The words of every text the player reads are unchanged, and `define phrases` is the same as the original line for line.

## 6. Counts

| | 4.5.0 | First pass | Second pass | Third pass |
|---|---|---|---|---|
| Non-blank lines | 1195 | 1135 | 1144 | 1142 |
| Non-blank lines before `define phrases` | 906 | 857 | 856 | 854 |
| `end` lines | 77 | 0 | 0 | 0 |
| Non-blank lines without the `end` lines | 1118 | 1135 | 1144 | 1142 |
| Clauses on an act, a hearing or a turn | 45 | 70 | 78 | 78 |
| of these, with a `while` | 2 | 45 | 42 | 54 |
| Longest clause head | 79 characters | 112 characters | 94 characters | 94 characters |
| Refusals (`must`, `refuse when`, `refuse`) | 37 | 37 | 37 | 37 |
| `create` blocks | 89 | 89 | 89 | 89 |
| Traits | 7 | 2 | 1 | 2 |
| Actions | 6 | 6 | 6 | 6 |
| Topic rows | 29 | 29 | 30 | 30 |
| Topic rows with a `while` | 0 | 0 | 1 | 2 |
| Greetings with a `while` | 0 | 0 | 0 | 6 |
| Entries in `define phrases` | 140 | 135 | 140 | 140 |

The longest head of the first pass was `on the player commanding Unit Four to open the mast hatch while ranking and powered and the mast hatch is closed`. In the second and the third it is `on the player showing the Salvage Code to Captain Thorne while Captain Thorne is not confident`.

The file is shorter than the original only because the `end` lines went. Without them it is 24 lines longer. The second pass has eight more clauses than the first: five on the three controls and three on the reactor, where the machine's state moved to the heads. The third pass has as many clauses as the second, and twelve more of them have a `while`.

Draft forms used in the third pass:

- one clause for each reason, the last with its `while` too;
- a clause with two things, 15 times;
- a list of acts with `or`, 3 times;
- acts of two words, `switching on`, `taking off` and `looking under`, in 5 clauses;
- `default responses`, in 6 actions, with 7 responses, each a phrase;
- a topic row with a `while`, twice, and a greeting with one, 6 times;
- a machine asked its state in 13 conditions;
- `Captain Thorne asks will-you-withdraw`, once;
- `create a` or `create an`, for 36 things.

The story has no `define timer`, no feelings, no change of mood, no vehicle that arrives on its own and no value passed to a text. Those parts of the draft were not tested here.
