/**
 * language-version.test.ts — ADR-257 D5: the Chord LANGUAGE-version surface pin.
 *
 * `CHORD_LANGUAGE_VERSION` must not silently lag the language. This pins it to
 * the language's machine-readable surface — `docs/reference/chord.ebnf` — the
 * same conformance-pin discipline used for the media/event maps and the message
 * catalog. When the grammar changes (an axis-A surface change, ADR-257 D3), the
 * hash no longer matches and the build fails until the version is bumped and the
 * pin re-recorded together. An internal parser refactor that leaves `chord.ebnf`
 * unchanged does not trip it.
 */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHORD_LANGUAGE_VERSION } from '../src/version';

// The pinned surface state. Bump BOTH together on any grammar-surface change:
//   1. raise CHORD_LANGUAGE_VERSION (src/version.ts) per ADR-257 D2 (minor/major),
//   2. re-record EBNF_SHA256 below to the new hash.
const PINNED = {
  // 3.3.0 — ADR-320 D14 amendment, 2026-08-17 (session 13a3e0): conversation
  // threads, vocabulary frozen by owner the same day. Additive minor
  // (`define conversation` with the `about` filter, `opens when`, beat rows,
  // the `on parting|resuming|refusing` transition rows, `conclusion:`, and
  // the `<thread> is concluded` predicate).
  // 3.2.0 — ADR-320 Phase 4, 2026-08-17 (session a53a28): the second
  // conversation grammar slice, vocabulary frozen by owner the same day.
  // Additive minor (`define exchange` with answer/act/silence rows and the
  // strength comma-modifier, `define initiative` with the four occasion
  // heads, `then asks|invites`, `deflect to`, `leave`, `hold their tongue`).
  // 3.1.0 — ADR-320 Phase 3, 2026-08-17 (session 8e2f49): the conversation
  // grammar slice, vocabulary frozen by owner the same day. Additive minor
  // (`define manner`, `define greetings`, recency/discussed/subject-changes/
  // asked predicates) — the first ordinary minor after the 3.0.0 freeze,
  // per the freeze note below (Chord 3.0.0 shipped with platform 5.0.x).
  // 3.0.0 — ADR-298, 2026-08-03: the fielded story block. Breaking header
  // grammar (positional `story "Title" by "Author"` removed; closed
  // per-field schema; bare phrase references in prologue:/description:) —
  // a MAJOR by ADR-257 D2's ordinary rule. ADR-278's reservation of 3.0.0
  // released by owner ruling the same day. Includes ADR-252 D3's six
  // client-config keys (client/theme/template/themes/default-theme/
  // storage-prefix; D4-A1 amendment, GH #221) — landed as an interim 3.1.0
  // minor, folded back into 3.0.0 by the freeze ruling (2026-08-03,
  // session f382ed; nothing at 3.x published). FROZEN at 3.0.0. Package
  // versions are a separate lockstep track (4.x → 5.0.0 at the cut).
  //
  // ADR-300 D10's `return record` + `list of` members (2026-08-05, session
  // 86e85a) fold into 3.0.0 under the SAME freeze ruling: additive grammar,
  // and nothing at 3.x is published, so there is no released surface a minor
  // would distinguish. Only the EBNF hash moves. The next additive construct
  // AFTER a 3.x publish takes an ordinary minor by D2.
  // (2.2.0 — owner ruling, 2026-07-29: ADR-289's four breaking compile
  //  gates shipped as a minor, EBNF hash unchanged — fourth departure.)
  // (2.1.0 — owner ruling, 2026-07-27: the ADR-276 diagnostics arc.)
  // (2.0.0 — owner consolidation ruling, 2026-07-26: the ADR-266 landings
  //  ship publicly as ONE major over Chord 1.x.)
  // (3.4.0 — ADR-326, 2026-08-25: `a random adjacent room`, additive minor.)
  // (4.0.0 — ADR-327, 2026-08-26: actor-explicit heads, `it`/`its` removed
  //  outside `define trait`; `on <gerund> it` stops parsing — a MAJOR.
  //  Re-recorded the same day for D9/D10 — `playable`, `before the game
  //  starts`, `change the player to`, and the removal of `create the
  //  player` — which ride the SAME major: one MAJOR for the whole ADR-327
  //  cutover, per D6.)
  // (4.1.0 — ADR-329, 2026-08-29 (session d04ae1): the acting statement
  //  `<character> <verb> …` beside `move` in the statement production, with
  //  the `verb-words` production — additive minor; every 4.0.0 story is
  //  valid. Landed 9a–9c; pinned at 9d with the paper trail.)
  // 3.5.0 — owner consolidation ruling, 2026-08-29 (session 9de27b): nothing
  // since 3.3.0 / Sharpee 5.1.1 is published, so 3.4.0, 4.0.0, 4.1.0, and
  // ADR-329 D10's `perform` goal step are ONE public minor, shipping with
  // Sharpee 5.2.0. Bumps slow down: the number moves with a publish, not a
  // landing. The EBNF hash was unchanged by the ruling itself; ADR-329
  // D10 (GH #321, same session) then added the `goal-block` production —
  // the goal block had never been in the grammar file — with its
  // `verb-words` step row, and re-pinned the hash under this same version.
  // Re-pinned again 2026-08-29 (session eec23b): the grammar file brought to
  // parity with the parser's dispatch tables — ADR-310 (the character model
  // lines and its define forms), ADR-318 (the normative layer), ADR-325
  // (timers, places, landings, the two `when` clauses), ADR-227 `kill`,
  // ADR-230 `carries`, the D13 feels/knows predicates, `set … when`, and
  // the prose productions the file had always referenced without defining.
  // Paper trail for grammar shipped since 3.x, no language change.
  // 3.6.0 — 2026-09-03 (session 0135ed): minor bump alongside Sharpee 5.3.0
  // at the owner's request; 3.5.0 / 5.2.0 were never published. The EBNF
  // hash is unchanged by the bump — the surface pinned under 3.5.0 since
  // 2026-08-29 (the re-pins below) is the 3.6.0 surface.
  // 4.0.0 — 2026-10-26 (session 63b2a2): MAJOR, cut alongside Sharpee 5.5.0
  // after the chord-4-0 branch merged (PR #633). ADR-359, ADR-361 and
  // ADR-380 are breaking; the rest of the 4.0 set is additive. The hash is
  // unchanged by the bump — the surface re-pinned 2026-10-24 (below) is the
  // 4.0.0 surface.
  // 4.0.1 — 2026-11-05 (session 09116f): PATCH by owner ruling ("bump to
  // 5.6.0 and 4.0.1"), cut alongside Sharpee 5.6.0. Carries ADR-388's
  // persisted identity and the `servings <n>` entity line. The hash is
  // unchanged by the bump — the surface re-pinned 2026-11-05 for
  // `servings-line` (below) is the 4.0.1 surface.
  // 4.0.2 — 2026-11-13 (session 790254): PATCH by owner ruling ("move to
  // 4.0.2"), cut alongside Sharpee 5.6.1. Carries ADR-392's trait words and
  // ADR-394's ownership guards. The hash is unchanged by the bump — the
  // surface as re-pinned for those (below) is the 4.0.2 surface.
  // 4.0.3 — 2026-11-14 (session 79cefa): PATCH by owner ruling ("4.0.3 - we
  // already published 4.0.2"). Carries ADR-397's removal of `never` from the
  // claims language and GH #705's `the story is [not] <state>` condition.
  // 4.1.0 — 2026-11-19 (session aed920): MINOR, cut alongside Sharpee 5.7.0
  // by the owner ("Sharpee 5.7.0 and Chord 4.1.0"). Carries ADR-404's
  // opening block, an additive construct. The hash is unchanged by the bump:
  // the surface as re-pinned for the opening block (below) is the 4.1.0
  // surface.
  // 4.3.0 — 2026-12-01 (session 755939): MINOR by owner ruling ("we made a
  // syntax change with aka on first line, so Chord bumps to 4.3.0"). Gives
  // ADR-410's create line its own number; it had been riding the unpublished
  // 4.2.0. The hash is unchanged by the bump: the surface as re-pinned for
  // ADR-410 (below) is the 4.3.0 surface. Cut alongside Sharpee 5.8.0.
  // 4.4.0 — 2026-12-18 (session 249ce0): MINOR by owner ruling ("chord 4.4.0
  // with 5.8.2"), the minor ADR-414 D10 gave to the next publish for `define
  // browser classes`. The hash is unchanged by the bump: the surface as
  // re-pinned on 2026-12-16 (below) is the 4.4.0 surface. Cut alongside
  // Sharpee 5.8.2.
  // 4.5.0 — 2026-12-25 (session 75ca21): MINOR by owner ruling ("this will be
  // a bump to 5.8.4/4.5.0"), for the forms of ADR-400 D12, ADR-401 and
  // ADR-421 and the priority of GH #1039. The hash is unchanged by the bump:
  // the surface as re-pinned on 2026-12-25 (below) is the 4.5.0 surface. Cut
  // alongside Sharpee 5.8.4.
  languageVersion: '4.5.0',
  // Re-pinned 2026-08-29 (ADR-330 Phase 1): `define chapters` under `use
  // chapters` — the first additive grammar of the chapters extension,
  // folded into the unpublished 3.5.0 set per ADR-257 D2 as amended.
  // Re-pinned again (ADR-330 Phase 3): the `during`/`before`/`after` chapter
  // atoms and the `during` head suffix — still the unpublished 3.5.0 set.
  // Re-pinned 2026-08-30 (session 262648, GH #339-#342): comment-only ebnf
  // motion — the event-verbs note now states the #341 contract (`entering`
  // on a THING rides the entering action's interceptor; rooms keep the
  // movement event) — plus two changes with no ebnf text of their own:
  // `proper` composes on ANY create block (#342; analysis.proper-person-only
  // retired) and `is in <region>` is a membership test needing no landing
  // (#339). All fold into the unpublished 3.5.0 set per ADR-257 D2 as
  // amended (the number moves at publish).
  // Re-pinned 2026-09-03 (session effb6f, GH #327, publish-readiness Phase
  // 2): `, one-way` on exit lines — ADR-234 D4's reservation wired, the
  // `[ "," "one-way" ]` tail added to the exit production. Additive; folds
  // into the unpublished 3.5.0 set under the same ruling.
  // Re-pinned 2026-09-27 (session 5b6f1f, the feat/secret-letter-port merge):
  // the ADR-349 `room name` block (pinned 2026-09-15) joined by ADR-325
  // Amendment W1's `make <actor> wear <item>` / `make <actor> take off <item>`
  // statements (pinned on the port branch 2026-09-07, session 0e7d6f) — two
  // puts in the `move` family. Both additive; both fold into the unpublished
  // 3.6.0 set under ADR-257 D2 as amended (the number moves at publish).
  // Re-pinned 2026-10-05 (session d48e7d, ADR-359 D1): every create block
  // names one kind and the kind leads the block; `KIND-NOUN` gains `thing`;
  // the stale region-crossing comment corrected. BREAKING — the next publish
  // is 4.0.0 (David, 2026-10-05); the number moves at that publish.
  // Same re-pin, text fixes with no language change (the parser already
  // behaved this way): `composition` names `ARTICLE KIND-NOUN`; `feels-line`,
  // `knows-line` and `thinks-line` restored to `create-line` from a comment
  // that swallowed them; `define-conversation` listed in `declaration`; the
  // header no longer nests a comment. The repokit build's grammar gate
  // (tools/repokit/src/commands/ebnf.ts) pins it.
  // Re-pinned 2026-10-09 (session d8546c, ADR-361 D1): the three hatch
  // forms are removed — `define-text` and `define-hatch` leave
  // `declaration`, their productions become a removal note, and the asset
  // note no longer mentions the IR's hatch flag. BREAKING; folds into the same
  // unpublished 4.0.0 set (the number moves at publish).
  // Re-pinned 2026-10-09 (session a1c502, ADR-360 D1, D2, D4-D6): `containing`
  // leaves `create-line` for `room-group` (with `stem` and `group-line`); the
  // placement line notes region membership and its gates; `name` admits a
  // trailing NUMBER; `room name` is no longer legal on a region. BREAKING;
  // folds into the same unpublished 4.0.0 set (the number moves at publish).
  // Re-pinned 2026-10-09 (session a1c502, ADR-360 D3): the region's
  // `exit-table` with `exit-row`, and the one shared `exit` production that
  // the room's exit line now reads. Additive; same unpublished 4.0.0 set.
  // Re-pinned 2026-10-09 (session 5978bb, ADR-362 D1, D2): the kind line may
  // fold onto the `create` head (`[ "," composition { "," composition } ]`),
  // and `exits-line` (`exits:` / `exits, one-way:`) joins `create-line`,
  // reading the shared `exit` production. Additive; same unpublished 4.0.0 set.
  // Re-pinned 2026-10-10 (session c11fcd, ADR-365 D7): the claims fragment —
  // `claims-file` as a third start symbol, `claims-block`, `needs-line`,
  // `verb-phrase`, `claim-decl` and `claim-predicate`. Additive, and outside
  // the story file entirely (a block met in a story is analysis.claims-in-story);
  // same unpublished 4.0.0 set (the number moves at publish, David's ruling).
  // Re-pinned 2026-10-13 (session 92017b, ADR-368 D1): a clause head lists
  // its gerunds — `head` gains `{ "," gerund }` on both forms, one clause per
  // gerund. Additive; same unpublished 4.0.0 set (the number moves at publish).
  // Re-pinned 2026-10-13 (session 92017b, ADR-369 D2, D2a, D3): `holds-line`
  // joins `create-line`; `DIRECTION` gains `in` and `out`; the composition
  // note records that a kind noun takes no `with` settings (the three the
  // loader read are a removal with a fix-it). Additive plus one removal;
  // same unpublished 4.0.0 set (the number moves at publish).
  // Re-recorded 2026-10-14 (ADR-371 D4, session 8196a4): the `to <value>`
  // head tail. Additive, on the unpublished 4.0 surface — no bump.
  // Re-recorded 2026-10-14 (ADR-372 D1, D5, session a0b591): the counterpart
  // tail on a clause head (and `to <name>` as a counterpart) and the
  // `costs <amount> <currency>` composition. Additive, on the unpublished
  // 4.0 surface — no bump.
  // Re-recorded 2026-10-14 (ADR-373 D1, D7, session 39d4c7): the
  // `attached to <the thing>` composition and `starts broken`. Additive, on
  // the unpublished 4.0 surface — no bump.
  // Re-recorded 2026-10-15 (ADR-374 D2, D6, D9, D10, session 39d4c7): list
  // and region placements for a backdrop, `hearing the <sound>` heads,
  // `define sound` without a file, `play sound` as its own statement,
  // `powered by`, and `starts lit`/`unlit`. Additive, on the unpublished
  // 4.0 surface — no bump.
  // Re-recorded 2026-10-18 (ADR-377 D1, session d76183): state machines are
  // core — `use state-machines` leaves the `use-plain-line` note's gated
  // list and joins npc as core vocabulary (writing it is
  // analysis.extension-core); the machine depth's section heading says so.
  // Comment-only EBNF motion; one `use` name withdrawn, on the unpublished
  // 4.0 surface — no bump.
  // Re-recorded 2026-10-18 (ADR-366 D1, D2, D5–D5i, D6, D7, session d76183,
  // Chord 4.0 Phase 11 Slice 1): `KIND-NOUN` gains `vehicle`; `create-line`
  // gains `vehicle-line`, `admits-line` and `position-block`; `group-line`
  // gains `admits-line`; the `exit` destination admits `outside`; the timer
  // verbs take `heading DIRECTION`; `send` joins `statement`; `is under way`,
  // `is at <name>` and `is heading DIRECTION` join `predicate`; the state
  // anchor admits `under way`. Additive, on the unpublished 4.0 surface — no
  // bump.
  // 2026-10-18 (ADR-376, Chord 4.0 Phase 13 Slice 1): `use expanses` —
  // KIND-NOUN gains `expanse`; `movement:` gains `open`; `vehicle-line` gains
  // `stride`, `sight-line` and `seen-from-afar-line`; `create-line` gains
  // `expanse-line`, `sight-line`, `seen-from-afar-line` and `landmarks-block`;
  // `placement` takes an `at NUMBER , NUMBER` tail; `predicate` gains the
  // sight reads and `within`; `send` takes `NUMBER , NUMBER`; `step-anchor`
  // admits `comes into sight`. Additive, on the unpublished 4.0 surface — no
  // bump.
  // Re-pinned 2026-10-19 (session 2fb329, ADR-375, Chord 4.0 Phase 13 Slice
  // 5): `use sailing` — `heading` takes `NUMBER degrees`; `expanse-line`
  // gains `wind`; `vehicle-line` gains `sails`, `sails start` and the
  // `sailing-block`; `commands:` admits `naval`; `set … wind` and `set …
  // sails`; `predicate` gains `in irons` and `are WORD` on a sails subject.
  // Additive, on the unpublished 4.0 surface — no bump.
  // Re-pinned 2026-10-19 (session d4875a; Chord 4.0 Phase 14, Slice 3):
  // ADR-378 — the `passage` room line (D1), `while` and `admits` tails on
  // a single exit line (D3, D6), `pushing` in an `admits` list, blocked and
  // deadly lines by `exit-key`, and `define action … while` (D5). Additive,
  // on the unpublished 4.0 surface — no bump. Re-pinned 2026-10-20 (same
  // session) for ADR-378 D6b, the thing's `pushing … end pushing` block of
  // room pairs — additive, no bump.
  // Ready for the bump (2026-10-21, session ca314d, Chord 4.0 plan Phase
  // 18): the hash below is the 4.0 surface as the evidence run measured it.
  // Phases 15–17 (ADR-366's UPPS conveyances, ADR-367's lock and its
  // gesture) changed no grammar — a locked claim is an ordinary `claim`
  // block, and the card's `locks` pin is tree data, not Chord. The publish
  // is David's, with no date: when it comes, raise CHORD_LANGUAGE_VERSION
  // to 4.0.0 (ADR-359 and ADR-361 make it a MAJOR), set `languageVersion`
  // below to match, and leave this hash as it stands unless the grammar
  // moved in between.
  // Re-pinned 2026-10-22 (session 51f88b, alignment-fixes Phase 7, ADR-380):
  // the grammar moved. `passage-line` becomes `passage-block` (`passage to
  // <room> … end passage` with a slot-free `grammar`, and `while`, `blocked`,
  // `deadly` lines inside it); the blocked and deadly lines take `DIRECTION`
  // again (`exit-key` removed); a vehicle's `passage:` line is retired for
  // `pace:`; `pattern-elem` gains `[the]`. BREAKING, on the same unpublished
  // 4.0.0 surface — no bump; the number moves at publish.
  // Re-pinned 2026-10-24 (session b0a093, parser review step 3 Phase 7,
  // ADR-383 D9): `action-line` gains `topic-row` — `about …:` rows answering
  // a `define action`'s topic slot — and `extend-action`'s behavior-line list
  // names it. Additive, on the same unpublished 4.0.0 surface — no bump.
  // Re-pinned 2026-11-05 (session e6d737, event-processor-one-writer plan
  // Phase 5): `entity-line` gains `servings-line` — `servings <n>`, how many
  // bites or sips an edible or drinkable thing has. Additive — no bump; the
  // number moves when the next version is cut.
  // Re-pinned 2026-11-08 (session 4334bb, ADR-392 D2, D4, D6; #664 Phase 4):
  // `composition` gains `wearable on ARTICLE WORD { WORD }`; `create-line`
  // gains `opens-when-line` and `closes-when-line`; the catalog gains the
  // adjectives `smelly` and `loud` (WORD terminals, no production of their
  // own). Additive — no bump; the number moves when the next version is cut.
  // Re-pinned 2026-11-10 (session 354c36, ADR-394 D1, D2; chord-ownership-
  // guards Phase 1): comments only. `predicate`'s and `infinitive`'s is-a
  // notes name the classifier set (a kind noun or a story trait) and
  // `analysis.unknown-classifier`; `define-trait` names `analysis.trait-name-
  // taken`. No production changes. The forms these gates refuse compiled
  // before; the next publish is a minor bump by David's ruling (2026-11-10).
  // Re-pinned 2026-11-10 (session 354c36, ADR-394 D4, D5; chord-ownership-
  // guards Phase 2): comments only. `define-action`'s note names
  // `analysis.slot-identity-test` (a line testing an entity slot for identity
  // with a named thing, or a `select on` over one) and `analysis.refusal-
  // misplaced` reaching the action block. No production changes.
  // Re-pinned 2026-11-10 (session 354c36, ADR-394 D3; chord-ownership-
  // guards Phase 3): comments only. `predicate`'s plain `is` note names the
  // readable one-word values (a trait adjective reads the composition) and
  // the `the match` closure under `analysis.unknown-value`. No production
  // changes.
  // Re-pinned 2026-11-11 (session 354c36, ADR-394 D6; chord-ownership-
  // guards Phase 4): comments only. `define-action`'s note names
  // `analysis.repeats-standard-grammar` (a story pattern reading with a
  // standard pattern's shape, unless the story removes it). No production
  // changes.
  // Re-pinned 2026-11-11 (session ece425, ADR-394 D9; chord-ownership-
  // guards Phase 6): comments only. `on-clause`'s note names
  // `analysis.story-action-on-clause` and `analysis.story-action-bare-head`
  // (a thing's own `on` clause or a bare head naming a story action, which
  // never runs). No production changes.
  // Re-pinned 2026-11-14 (session 4c0c20, ADR-397 D1): `claim-decl` loses
  // its `never` alternative, and a line headed `never` inside `claims` is
  // `parse.claims-never`. A REMOVAL, on the claims fragment only; the
  // version stays 4.0.2 (the number moves at publish).
  // Re-pinned 2026-11-14 (session 79cefa, GH #705): `unary` gains `"the"
  // "story" "is" [ "not" ] WORD`, the story object's state read in a
  // condition. Additive; cut as 4.0.3 the same day.
  // Re-pinned 2026-11-15 (session 58d051, GH #713): `define-asset` gains the
  // sound block (`define sound … end sound`) with `sound-line`, `heard:` and
  // `heard from afar:`. Additive. `emit` takes one `phrase-key` where it
  // took one or more: a REMOVAL of a form that named an event with spaces
  // in it, now `parse.emit-name`. Both on the unpublished 4.0.3 surface; no
  // bump.
  // Re-pinned 2026-11-18 (session 6d715d, ADR-404, opening-routine Phase 3):
  // `declaration` gains `opening-block`, `when the game starts … end when`
  // holding `opening-routine` lines (`show-prologue`, `show-banner`,
  // `do-first-look`). Additive: no story stops compiling. On the unpublished
  // 4.0.3 surface; the number is the owner's at the cut.
  // 4.2.0 — ADR-409, 2026-11-24 (session ce3248; David, Q-9: "Chord 4.2.0
  // and sharpee 5.8.0"): `composition` gains `( "plural" | "singular" ) "of"
  // WORD { WORD }`, and every thing and door must be declared singular or
  // plural (a person may be). A required declaration stops existing stories compiling, which
  // ADR-257 D2 makes a major; it ships as a minor, a recorded one-time
  // override of D2 (as 1.1.0 was).
  // Re-pinned 2026-11-28 (session 0e1f3d, ADR-410): the `create` head holds
  // the name and its aka words (`create the jars aka crocks`, and `rooms Cell
  // 1 to 3 aka cell`); the `aka` body line and ADR-362 D1's folded kind are
  // removed forms. Breaking, and it rides the unpublished 4.2.0 (ADR-410 D6)
  // under the same recorded override.
  // Re-pinned 2026-12-16 (session 22cf2e, ADR-414 D3 and D10): `declaration`
  // gains `define-browser-classes`, `define browser classes … end classes`,
  // one class name to a line, and the grammar file says what a bracket in
  // prose is. Additive: no story in the repository stops compiling (the
  // census of 2026-12-16 found no bracket with a colon outside this work's
  // own test story). The number does not move at this landing, by the
  // owner's ruling: "yes, the next publish carries a minor". So this is the
  // 4.3.0 pin re-recorded, and the minor is given at the next cut. That cut
  // was 4.4.0 on 2026-12-18, with this hash unchanged.
  // Re-pinned 2026-12-24 (session 3c5c43, ADR-400 D12): `head` gains
  // `"hearing" phrase-key`, a reaction to a spoken line, and `statement`
  // gains `make <character> know <topic>`. Both additive; the number moves at
  // the next cut, so this is the 4.4.0 pin re-recorded.
  // Re-pinned 2026-12-24 (session e9a2a8, ADR-401 D1, D3 and D5): `exit-marks`
  // puts `, audible` beside `, one-way` on every exit form, `passage-line`
  // gains `audible`, and `can` takes `hear`. `acute-hearing` and `use
  // action-sounds` are vocabulary, not productions. All additive; the 4.4.0
  // pin re-recorded.
  // Re-pinned 2026-12-25 (session 8bec5d, ADR-421 D2 to D4): `create-line`
  // gains `interrupts-line`, `goal-line` gains the `say` list with
  // `say-entry`, and `priority-word` stands on `initiative-row` and
  // `define-conversation`. `interrupted` and `asked` are vocabulary after
  // `is`. All additive; the 4.4.0 pin re-recorded. The next cut was 4.5.0 on
  // 2026-12-25, with this hash unchanged.
  // Re-pinned 2026-12-29 (session 85b560, ADR-418 Amendment 1, A2):
  // `create-line` gains `remembers-line`, `statement` gains the memory forms
  // of `make`, and `predicate` gains `remembers`, `has seen` and `has
  // examined`. `remembered` is vocabulary after `must be`. All additive; the
  // 4.5.0 pin re-recorded.
  // Re-pinned 2027-01-01 (session d79eb4, ADR-423 change 38): no production
  // ends in an `end` line, and `define-trait` and `define-sequence` show their
  // bodies as indented blocks. Breaking: every `end` line is refused
  // (`parse.removed-end-line`). The number moves at the publish of ADR-423's
  // build, so this is the 4.5.0 pin re-recorded.
  // Re-pinned 2027-01-01 (session de647a, ADR-423 change 8 and D11): the
  // `must` and `refuse when` lines leave, a `define action` holds clauses, a
  // topic row takes a `while`, and a condition reads `holding` and `wearing`.
  // Breaking; the 4.5.0 pin re-recorded, as above.
  // Re-pinned 2027-01-01 (ADR-423 change 9): an action's `default responses`
  // take the place of `refuse without` and `otherwise refuse`. Breaking; the
  // 4.5.0 pin re-recorded, as above.
  // Re-pinned 2027-01-01 (ADR-423 changes 5, 6, 7a and 10): a clause's head is
  // the command as the player types it, `anyone` may act, and the role head is
  // gone. Breaking; the 4.5.0 pin re-recorded, as above.
  // Re-pinned 2027-01-02 (ADR-423 changes 15, 17 and 18): a timer's stage says
  // how long it lasts, a marker names a value, and two passed values are joined
  // with `and`. Breaking; the 4.5.0 pin re-recorded, as above.
  // Re-pinned 2027-01-02 (ADR-423 changes 19 to 22): a `position` block has no
  // `otherwise`, several exits share a direction, a scenery list names regions,
  // and a vehicle arrives. Breaking; the 4.5.0 pin re-recorded, as above.
  // Re-pinned 2027-01-02 (ADR-423 changes 23 to 29): a question names who asks
  // it, a beat waits to be asked for, `told about` and `asked about`, a `while`
  // on an answer and a greeting, a person's `default responses`, and a clause
  // about every question. Breaking; the 4.5.0 pin re-recorded, as above.
  // Re-pinned 2027-01-02 (ADR-423 changes 30 and 31): a mood is changed by
  // naming whose it is, and a feeling is a sentence about the person, with a
  // strength, several toward one target. Breaking; the 4.5.0 pin re-recorded,
  // as above.
  // Re-pinned 2027-01-02 (ADR-423 changes 32, 33, 34, 36 and 37): how often a
  // goal runs, its `while` and its new steps, an influence's `while`, an act of
  // losing face as a line, and the forms of three unfinished features gone.
  // Breaking; the 4.5.0 pin re-recorded, as above.
  ebnfSha256: '1d350a7283e20520c50d0cb02fcff766330fad4b4b85c3dc2843421e12fcdccb',
};

// Colocated with the version pin it gates (2026-08-14). It previously lived at
// docs/reference/chord.ebnf; the docs-consolidation quarantine moved that tree
// into docs/unofficial/, and a live build gate must not read from there.
const EBNF_PATH = join(__dirname, '..', 'chord.ebnf');
const ebnfSha = () => createHash('sha256').update(readFileSync(EBNF_PATH)).digest('hex');

describe('Chord language version (ADR-257)', () => {
  it('CHORD_LANGUAGE_VERSION is a valid semver and matches the pin', () => {
    expect(CHORD_LANGUAGE_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(CHORD_LANGUAGE_VERSION).toBe(PINNED.languageVersion);
  });

  it('the grammar surface (chord.ebnf) is unchanged since the pinned version', () => {
    // If this fails, docs/reference/chord.ebnf changed — an author-visible
    // language-surface change (ADR-257 D3 axis A). Bump CHORD_LANGUAGE_VERSION
    // (minor for additive, major for breaking) AND re-record PINNED above.
    expect(
      ebnfSha(),
      'chord.ebnf changed — bump CHORD_LANGUAGE_VERSION (ADR-257 D2/D5) and update the pin',
    ).toBe(PINNED.ebnfSha256);
  });
});
