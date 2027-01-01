/**
 * version.ts — the Chord LANGUAGE version (ADR-257).
 *
 * Chord the language carries its own semantic version, **independent of the
 * `@sharpee/*` lockstep** package version: the `@sharpee/chord` npm package
 * rides the platform release train (3.x), while this tracks *the language* and
 * moves only when the author-visible surface changes.
 *
 * Hand-maintained — **not** stamped by the release tooling (`tsf version` /
 * repokit `stampVersions`). Bumped on semver rules (ADR-257 D2): a new construct
 * or additive syntax → **minor**; a removed/renamed construct or a syntax an
 * existing story relied on that no longer parses → **major**; a spec/doc
 * correction with no grammar change → **patch**. Compiler bug fixes, IR-shape
 * refactors, and platform releases do NOT bump it.
 *
 * Distinct from `IR_FORMAT` (ir.ts) — the loader's wire-compat gate. The two move
 * on different triggers (ADR-257 D3): a purely additive language feature bumps
 * this version without touching the format. The `chord.ebnf` surface pin
 * (`tests/language-version.test.ts`, ADR-257 D5) fails the build if the grammar
 * changes without a bump here.
 *
 * **1.1.0 is a recorded one-time override of D2** (ADR-261 Consequences,
 * 2026-07-23). ADR-261 D4's `use scoring` gate stops previously-valid stories
 * from compiling, which D2 defines as a *major*; the owner ruled it ships as a
 * minor anyway rather than amending the rule or softening the gate. The next
 * construct that stops compiling is still a major unless someone rules
 * otherwise again — the exception is cross-noted at ADR-257 D2 so it is
 * discoverable from the rule.
 *
 * **1.2.0** adds the `, announce <mode>` suffix on a `use` line (ADR-262 D3) —
 * purely additive optional grammar, so a minor bump by D2's ordinary rule.
 *
 * **1.3.0** adds the `use hunger` body (ADR-263 D1): `grows N each turn`,
 * `<band> at <n> [says <key>]` rungs, and `fatal at N` — additive grammar, a
 * minor bump.
 *
 * **1.4.0** adds numeric counters (ADR-264): `define counter` / per-entity
 * `counter`, `raise`/`lower … by N`, and counter comparisons in conditions
 * (word `is at least`/… and symbolic `>=`/`<=`/`>`/`<`) — additive, a minor bump.
 *
 * **2.0.0** converges the slot spelling on `the <name>` (ADR-267 D1/D15,
 * landing group 1): `define verb`'s `(something)` parens and `define action`'s
 * `:slot` colon are removed — previously-valid syntax stops parsing
 * (`parse.removed-slot-spelling`), a major bump by D2's ordinary rule.
 *
 * **2.1.0** adds landing group 2 (ADR-267 D8/D9/D10): `or`-alternation in
 * patterns (one rule, never split), `[word]` optional elements, and the
 * `the <slot> takes the rest of the line` greedy-slot declarative line —
 * additive grammar, a minor bump.
 *
 * **2.2.0** adds landing group 3 (ADR-267 D11): typed slots — `the <slot>
 * is an instrument` / `is a topic` declarative lines (the closed two-word
 * set; `.slotType()` emission) — additive grammar, a minor bump.
 *
 * **2.3.0** adds landing group 4 (ADR-267 D12, one design per D5): per-
 * pattern `means <key> <value>` static-default lines and the `directions`
 * block bound to the `direction` slot (alias × pattern expansion,
 * `direction: <canonical>` defaults, standalone bare forms) — additive
 * grammar, a minor bump.
 *
 * **2.4.0** adds the grammar file (ADR-269 D8): a `grammar "<name>"` top-level
 * header declaring a file that carries `define action` grammar surfaces only —
 * behavior lines and story declarations are analyzer errors; the two headers
 * are mutually exclusive. Additive grammar, a minor bump.
 *
 * **2.5.0** adds the author alteration blocks (ADR-270 D2/D3/D6):
 * `extend action <name>` (grammar surfaces added to an existing action, story
 * tier) and `remove from action <name>` (standard-grammar shapes removed at
 * load; unmatched shapes are load errors). Additive grammar, a minor bump.
 *
 * **3.0.0** removes `define verb` (ADR-270 D7): `extend action` subsumes it
 * generally, and the Phase A stub's consumption path was dead (it registered
 * vocabulary that produced no grammar rule). Previously-valid syntax stops
 * parsing (`parse.removed-define-verb` fix-it) — a major bump by D2's
 * ordinary rule.
 *
 * **2.0.0 (owner consolidation ruling, 2026-07-26, session 52a8f4)** — a
 * recorded override of the monotonic history above, the second after 1.1.0:
 * the language has not shipped publicly, and the ADR-266 grammar-parity
 * program's landings (the interim 2.0.0–2.5.0 minors and the 3.0.0
 * define-verb major, all within two days) are ONE author-visible language
 * revision, not seven. The public language version is therefore **2.0.0**:
 * Chord 1.x is the pre-parity language, Chord 2.0.0 is the language with the
 * grammar surface complete (slot spelling, alternation/optional/greedy,
 * typed slots, means/directions, grammar files, alterations; `define verb`
 * gone). The entries above stay as the true landing history; the numbers
 * they carried were internal. Ordinary D2 rules resume from 2.0.0 —
 * cross-noted at ADR-257 D2.
 *
 * **2.1.0 (owner ruling, 2026-07-27, session 834109)** — ships alongside
 * Sharpee 4.1.0. The grammar surface (`chord.ebnf`) is unchanged — the pin
 * hash stands — so this is not a D2 grammar minor; the author-visible
 * language-experience change it names is the ADR-276 source-authoritative
 * diagnostics arc: every source-derivable error is now a collected compile
 * diagnostic with a span (16-entry census migrated; loader sites are
 * backstops), surfaced identically by `compose`, `compose --json`
 * (ADR-258 D5), and the browser boot compile. Third recorded departure
 * from D2's letter (after 1.1.0 and the 2.0.0 consolidation) —
 * cross-noted at ADR-257 D2.
 *
 * **2.2.0 (owner ruling, 2026-07-29, ADR-289)** — ships alongside Sharpee
 * 4.3.0. The grammar surface (`chord.ebnf`) is unchanged — the pin hash
 * stands — so this is not a D2 grammar minor. It names **four breaking
 * compile gates**, each refusing a construct that compiled before:
 *   - **D3** — a refusal outside the leading validate partition (after a
 *     non-refusal statement, or nested in a routing block) is an error.
 *   - **D5** — a second `define action` or `define trait` of the same name
 *     is a duplicate-name error.
 *   - **D6** — an exit, blocked exit, or deadly exit on a non-room block is
 *     an error.
 *   - **D2** — IR claiming `story language 2` must carry a compiler-assigned
 *     select id; there is no line-number fallback.
 * Four breaking gates would be a MAJOR by D2's letter; the owner ruled they
 * ship as a minor. **Fourth recorded departure from D2's letter** (after
 * 1.1.0, the 2.0.0 consolidation, and 2.1.0) — cross-noted at ADR-257 D2.
 *
 * **3.0.0 (ADR-298, 2026-08-03)** — the fielded story block. A breaking
 * header-grammar change, a MAJOR by D2's ordinary rule:
 *   - positional `story "Title" by "Author"` removed (`parse.removed-story-header`);
 *   - closed per-field schema — `title:`/`authors:`/`testers:`/`ifid:`/`id:`/
 *     `story-version:`/`prologue:`/`description:`, plus ADR-252 D3's six
 *     client-config keys `client:`/`theme:`/`template:`/`themes:`/
 *     `default-theme:`/`storage-prefix:` (D4-A1 amendment, GH #221 — landed
 *     as an interim 3.1.0 minor, folded into 3.0.0 by the freeze ruling
 *     below); unknown keys are a parse error (`parse.header-unknown-field`);
 *     `version:`/`blurb:`/`by:` are removed spellings with fix-its;
 *   - `prologue:`/`description:` take literal prose or a bare phrase
 *     reference (a lone kebab atom is always a reference);
 *   - `ifid:` is tool-owned since ADR-309: minted at creation into
 *     `<story-name>.config.json` and rendered into the header on save and
 *     build, so the compiler says nothing about an absent one (the
 *     `analysis.missing-ifid` warning retired); `sharpee publish` keeps the
 *     hard error for a story that never passed through a host (ADR-284).
 * ADR-278's 3.0.0 reservation was released by owner ruling (2026-08-03) —
 * see the note in that ADR; Relations anchors the next major if pursued.
 *
 * ---
 *
 * ## Landing history → public versions (ADR-289 D8 §3.5)
 *
 * Three numbers in the history above are spent twice — once as an interim
 * landing number during the ADR-266 grammar-parity program, once as a
 * consolidated public version. That is honest but reads as a contradiction,
 * so the mapping is written down rather than reconstructed:
 *
 * | Number  | As landing history (internal)              | As a public version        |
 * | ------- | ------------------------------------------ | -------------------------- |
 * | `2.0.0` | ADR-267 D1/D15 slot-spelling convergence   | The consolidated post-parity language (2026-07-26 ruling) |
 * | `2.1.0` | ADR-267 D8/D9/D10 landing group 2          | ADR-276 source-authoritative diagnostics (2026-07-27 ruling) |
 * | `2.2.0` | ADR-267 D11 typed slots (landing group 3)  | ADR-289's four breaking compile gates (2026-07-29 ruling) |
 *
 * `2.3.0`–`2.5.0` and the interim `3.0.0` are landing history only; they were
 * never public versions. The public line is `1.x` → `2.0.0` → `2.1.0` →
 * `2.2.0` → `3.0.0` (ADR-298 — the interim landing `3.0.0` is history, the
 * public `3.0.0` is the fielded story block incl. the D4-A1 client-config
 * keys; ADR-278's reservation of the number was released 2026-08-03).
 *
 * **3.0.0 freeze (owner ruling, 2026-08-03, session f382ed)** — the interim
 * `3.1.0` (D4-A1's client-config keys, briefly public earlier the same day)
 * is folded back into `3.0.0`: nothing at 3.x has been published, so the
 * additive keys ship inside the major rather than as a separate minor —
 * the same consolidation species as the 2.0.0 ruling. The language is
 * **frozen at 3.0.0**. Package versioning is a separate track: the
 * `@sharpee/*` packages version in lockstep (**4.4.0** as of 2026-08-05,
 * session f2a7e6 — the bump this ruling anticipated, taken on the
 * ADR-300/302 branch so its 13 changed packages can publish; the language
 * did not move) and move to **5.0.0** when the owner cuts the release —
 * `5.0.0` is no longer Relations-reserved (Relations renumbers when it
 * lands; ADR-278 note). Cross-noted at ADR-257 D2.
 *
 * **ADR-300 D10 folds into the freeze (2026-08-05, session 86e85a)** — the
 * `record` channel construct with `list of` members is additive grammar,
 * which D2 would ordinarily make a minor. It ships inside `3.0.0` under the
 * ruling above rather than as `3.1.0`: nothing at 3.x is published, so there
 * is no released surface a minor would distinguish, and re-minting the number
 * the freeze just retired would only re-create the confusion it settled. Only
 * `chord.ebnf` and its recorded hash move. **The next additive construct after
 * a 3.x publish takes an ordinary minor by D2** — the freeze is a
 * nothing-published exception, not a standing suspension of the rule.
 *
 * 3.1.0 — ADR-320 Phase 3, 2026-08-17 (session 8e2f49): the conversation
 * grammar slice, vocabulary frozen by owner the same day. Additive: `define
 * manner` (beat/voice rows), `define greetings` (boundary rows with the
 * absence and repetition words), the recency predicate (`<topic> is
 * fresh|recent|stale`), `<topic> was discussed`, `the subject changes`, and
 * `asked once|again|many times`. Chord 3.0.0 shipped with platform 5.0.x, so
 * this is the first ordinary minor after the freeze, per the rule above.
 *
 * 3.2.0 — ADR-320 Phase 4, 2026-08-17 (session a53a28): the second
 * conversation grammar slice, vocabulary frozen by owner the same day.
 * Additive: `define exchange` (answer/act/silence response rows, the header
 * strength comma-modifier `passive|assertive|blocking`), `define initiative`
 * (occasion rows — `on an open floor`, `on silence`, `when the subject
 * changes`, `on <act/event>` — with the `, when <condition>` refinement),
 * and the conversation-row statements `then asks|invites <exchange>`,
 * `deflect to <topic>`, `leave`, and `hold their tongue`.
 *
 * 3.3.0 — ADR-320 D14 amendment, 2026-08-17 (session 13a3e0): conversation
 * threads, vocabulary frozen by owner the same day. Additive: `define
 * conversation <key> for <entity>[, <strength>]` (the `about` topic filter,
 * `opens when <condition>`, ordered `beat[, when <condition>]:` rows, the
 * transition rows `on parting:` / `on resuming:` / `on refusing:`, exactly
 * one `conclusion:`) and the `<thread> is concluded` predicate.
 *
 * 3.4.0 — ADR-326, 2026-08-25 (session 8ae644): the adjacent-room place.
 * Additive: `move <entity> to a random adjacent room` — a room one
 * traversable exit from the mover's room, drawn at effect time on a
 * per-mover seeded stream; the randomness is in the noun (no strategy
 * word). Legal only as a `move` destination. A minor bump by D2's
 * ordinary rule.
 *
 * **4.0.0 — ADR-327, 2026-08-26 (session e822b1): explicit references.**
 * A syntax existing stories relied on stops parsing — a MAJOR by D2's
 * ordinary rule (the ADR-270 `define verb` precedent; one-shot cutover, D6):
 *   - clause heads name who acts (D1): `on the player taking`, `after Jack
 *     entering`; `on <gerund> it` is removed (`parse.removed-head-it`). The
 *     bare head `on <gerund>` is the block owner's own action and is legal
 *     only in the player's or a person's block (`analysis.head-bare-outside-
 *     actor`); a head naming the block's own owner is
 *     `analysis.head-actor-is-owner`; a non-actor is `analysis.head-actor`.
 *     Role heads take the actor too: `on the player feeding anything as the
 *     food`.
 *   - syntactic `it`/`its` leave statements, conditions, and possessives
 *     (D2): `analysis.it-removed`, fix-it naming the owner. The one
 *     allowance (D8) is a `define trait` body, where they mean the carrier —
 *     and a `define condition`, where `it` is the open condition's subject.
 *   - `analysis.going-self-owner` / `analysis.going-player-it` /
 *     `parse.on-target` retire into the gates above; the AST/IR binding
 *     `'it'` is spelled `'object'`; `IR_FORMAT` → `story language 3`.
 * D9/D10 landed 2026-08-26 in the same major (Phase 3):
 *   - `playable` marks a character eligible for the player role; the role is
 *     assigned in a `before the game starts … end before` block via
 *     `change the player to <character>`, which also moves it mid-play.
 *   - `create the player` is REMOVED (parse.removed-create-player) — the
 *     player is a role a named character holds, not a block.
 *   - `IREntity.isPlayer` is replaced by `isPlayable`; `IR_FORMAT` →
 *     `story language 4`. One MAJOR for the whole cutover, per D6.
 *
 * **4.1.0 — ADR-329, 2026-08-29 (session d04ae1): the acting statement.**
 * `<character> <verb> [<object>] [<preposition> <object>] [when <condition>]`
 * performs one standard or story action now, as that character, through
 * the engine's execution entry — validated, interceptable, witnessed. The
 * verb matches a grammar shape by lemma (D2); legal in `after`, `when`,
 * `on every turn`, and conversation rows, not in `on` intercepts (D3);
 * `the player` is never the actor (D1). `move` is unchanged: move puts,
 * acting does (D7). Additive — every 4.0.0 story is valid — so a minor by
 * D2's ordinary rule.
 *
 * **3.5.0 (owner consolidation ruling, 2026-08-29, session 9de27b)** — ships
 * alongside Sharpee 5.2.0. Nothing since Chord 3.3.0 / Sharpee 5.1.1 has been
 * published, so the landings above it — 3.4.0 (ADR-326), 4.0.0 (ADR-327),
 * 4.1.0 (ADR-329), and ADR-329 D10's `perform` goal step — are ONE public
 * revision, **3.5.0**: the consolidation species of the 2.0.0 and 3.0.0
 * rulings, and the majors-as-minors kind too (ADR-327's major folds in).
 * The entries above stay as the true landing history; their numbers were
 * internal. Owner's direction with the ruling: **the version bumps slow
 * down** — the public number moves with a publish, not with every landing.
 * Cross-noted at ADR-257 D2.
 *
 * Landings folded into the unpublished 3.5.0 (2026-08-30, session 262648,
 * the GH #339-#342 set): `is in <region>` is a MEMBERSHIP test — true in
 * member rooms, transitive through nesting, needing no `landing` line
 * (#339; the landing gate stays for destinations); an `entering` clause on
 * a THING rides the entering action's interceptor instead of silently
 * binding to room arrival (#341); `proper` composes on ANY create block
 * (#342 — `analysis.proper-person-only` retired, the unconditional gate
 * stays). Additive all three — every valid 3.5.0 story is unchanged.
 *
 * **3.6.0 (owner request, 2026-09-03, session 0135ed)** — ships alongside
 * Sharpee 5.3.0. Chord 3.5.0 / Sharpee 5.2.0 were never published (npm still
 * carries 5.1.1 / Chord 3.3.0), so the public delta since 3.3.0 is the 3.5.0
 * set above plus everything folded into it since: the chapters extension
 * (ADR-330 — `use chapters`, `define chapters`, `during`/`before`/`after`),
 * `, one-way` exits (ADR-234 D4, GH #327), `proper` on any create block
 * (GH #342), and the publish-readiness fixes (session effb6f). All additive
 * over 3.5.0 — a minor by D2's ordinary rule, cut at the owner's request.
 *
 * Landings folded into the unpublished 3.6.0 (2026-09-07, session 0e7d6f,
 * the secret-letter-port-platform-defects plan): `make <actor> wear <item>`
 * and `make <actor> take off <item>` (ADR-325 Amendment W1 — two puts in
 * the `move` family; `the player` is a legal actor; gates
 * `analysis.wear-not-wearable` / `analysis.wear-actor-not-person`), and
 * `on the player sleeping` / `on the player waking` loading against the
 * standard `sleeping` and `waking` actions (GH #362 — no grammar motion).
 * Additive — every valid 3.6.0 story is unchanged; only the EBNF hash moves.
 *
 * Landed under the unpublished 3.6.0 (2026-10-05, session d48e7d): every
 * `create` block names exactly one kind and the kind leads the block; a
 * plain object is `a thing` (ADR-359 D1). Breaking — a block with no kind is
 * `analysis.missing-kind-noun`, a kind behind a trait is
 * `analysis.kind-not-first` — so the next publish takes the language to
 * **4.0.0** (David's ruling, 2026-10-05). The number moves at that publish,
 * which waits until the rest of ADR-359 is ruled; until then only the EBNF
 * hash is re-recorded.
 *
 * The 4.0 set, ready for the bump (2026-10-21, session ca314d, Chord 4.0
 * plan Phase 18 — the number still moves at publish, David's, no date):
 * breaking, ADR-359 (the kind leads every block), ADR-361 (hatches
 * removed), ADR-360 (a region declares its rooms); additive, ADR-362
 * (blocks fold), ADR-365 (the `claims` fragment), ADR-368 (a head lists
 * its gerunds), ADR-369 (`transparent`, `holds <n>`, `in`/`out` exits),
 * ADR-371 (`flammable`, `settable`, the `to <value>` tail), ADR-372 (the
 * counterpart tail, `define topics` on a readable, `costs`), ADR-373
 * (`attached to`, `detachable`, `breakable`, `fragile`, `starts broken`),
 * ADR-374 (list placements, `night-vision`, `listener`, `hearing`,
 * `define sound`, `play sound`, `powered by`, `starts lit`), ADR-366 (the
 * `vehicle` kind and its lines, `admits`, `to outside`, the driving
 * statements and predicates), ADR-377 (`use state-machines` withdrawn),
 * ADR-376 (`use expanses`), ADR-375 (`use sailing`), ADR-378 (passages,
 * exit tails, `define action … while`, the `pushing` block). ADR-367's
 * lock and ADR-370's verbs changed no grammar.
 *
 * 4.0.0 — 2026-10-26 (session 63b2a2, David: "bump chord to 4.0.0 and
 * sharpee to 5.5.0"), cut alongside Sharpee 5.5.0 after the `chord-4-0`
 * branch merged (PR #633). A MAJOR by ADR-257 D2's ordinary rule: ADR-359,
 * ADR-361 and ADR-380 are breaking. The set above is the public delta since
 * 3.6.0; the EBNF hash is unchanged by the bump (the surface pinned on
 * 2026-10-24 is the 4.0.0 surface). The parser review's seven steps
 * (ADR-382 to ADR-387) changed the English parser, not the language.
 *
 * **Pending publish — ADR-388, 2026-10-29: persisted identity.** `IR_FORMAT`
 * → `story language 6`: clause and select ids are head-derived (D2) and the
 * IR carries its identity manifest and stamp (D4). No grammar changes and no
 * story stops compiling; David ruled the cutover a PATCH (Q-3 interview),
 * applied when the next version is cut, not here.
 *
 * **Pending publish — `servings <n>`, 2026-11-05.** A new entity line: how
 * many bites or sips an edible or drinkable thing has before it is finished
 * (David's answer of 2026-11-04 that Chord can state servings). Additive:
 * `entity-line` gains `servings-line` and no story stops compiling. The EBNF
 * hash is re-recorded; the number moves when the next version is cut, not
 * here.
 *
 * 4.0.1 — 2026-11-05 (session 09116f, David: "bump to 5.6.0 and 4.0.1"),
 * cut alongside Sharpee 5.6.0. The public delta since 4.0.0 is the two
 * pending entries above: ADR-388's persisted identity (`story language 6`,
 * ruled a PATCH) and the `servings <n>` entity line. `servings` is additive,
 * which ADR-257 D2's ordinary rule makes a minor; the owner set the number
 * at 4.0.1, so the cut is a PATCH by his ruling. The EBNF hash is unchanged
 * by the bump (the surface re-pinned 2026-11-05 for `servings-line` is the
 * 4.0.1 surface).
 *
 * 4.0.2 — 2026-11-13 (session 790254, David: "move to 4.0.2"), cut
 * alongside Sharpee 5.6.1. The public delta since 4.0.1 is ADR-392's trait
 * words (`wearable on the <part>`, `opens when`, `closes when`, `smelly`,
 * `loud`) and ADR-394's ownership guards (a story trait classifies after
 * `is a`, every `is <word>` has a reader, and the refusals for a slot
 * identity test, repeated standard grammar and a story action's own `on`
 * clause). The trait words are additive and the guards refuse stories that
 * compiled, which ADR-257 D2's ordinary rule makes more than a patch; the
 * owner set the number at 4.0.2, so the cut is a PATCH by his ruling. The
 * EBNF hash is unchanged by the bump (the surface as re-pinned for ADR-392
 * and ADR-394 is the 4.0.2 surface).
 *
 * **Pending publish — ADR-397, 2026-11-14 (session 4c0c20): `never` is
 * removed from the claims language.** A claims block holds `claim` heads
 * only; a line headed `never` inside `claims` is `parse.claims-never`. A
 * removed construct, which ADR-257 D2's ordinary rule makes a MAJOR; the
 * owner sets the number when the next version is cut, not here. The EBNF
 * hash is re-recorded. Release note: "A claims fragment with a `never` claim
 * no longer compiles; the error names the line; delete the claim." The
 * `never` line of a character's principles and of `define code` is a
 * different construct and is unchanged.
 *
 * 4.0.3 — 2026-11-14 (session 79cefa, David: "4.0.3 - we already published
 * 4.0.2"). The public delta since 4.0.2 is the pending entry above (ADR-397,
 * `never` removed from the claims language) and GH #705: a condition may
 * say `the story is [not] <state>`, the read that matches `change the story
 * to <state>`, lowering to the same test as the bare state word; any other
 * predicate on `the story` is `analysis.story-predicate`. The condition form
 * is additive and the claims removal refuses fragments that compiled, which
 * ADR-257 D2's ordinary rule makes more than a patch; the owner set the
 * number at 4.0.3, so it is a PATCH by his ruling. The EBNF hash is
 * re-recorded for the condition form. 4.0.3 is the working number, not a
 * publish: 4.0.2 is published, and the owner publishes next after the
 * manual is written and tested, so changes landing before then join 4.0.3.
 *
 * **Pending publish — ADR-404, 2026-11-18 (session 6d715d): the opening
 * block.** `when the game starts … end when` is a new top-level block
 * holding the opening's routines, `show-prologue`, `show-banner` and
 * `do-first-look`, in the order the author wants them printed; the IR
 * carries the list as `opening`, null when the story has no block. Additive:
 * no story stops compiling, and `IR_FORMAT` does not move, because IR
 * without the field reads as a story with no block. ADR-257 D2's ordinary
 * rule makes an additive construct a minor; the owner sets the number when
 * the next version is cut, not here. The EBNF hash is re-recorded.
 *
 * 4.1.0 — 2026-11-19 (session aed920, David: "Sharpee 5.7.0 and Chord
 * 4.1.0"), cut alongside Sharpee 5.7.0 after the Chord manual's reader run
 * came back clean. It ships the pending entry above, ADR-404's opening
 * block, which is an additive construct and so a MINOR by ADR-257 D2's
 * ordinary rule. The EBNF hash is unchanged by the bump: the surface as
 * re-recorded for the opening block is the 4.1.0 surface. The interim
 * Sharpee releases 5.6.2 to 5.6.4 went to npm reporting Chord 4.0.3, the
 * last of them with the opening block already in it.
 *
 * **Pending publish — ADR-405, 2026-11-19 (session 785b7e): a story event
 * is not prose.** `IR_FORMAT` → `story language 7`: the IR carries the
 * story-event vocabulary, every event id its `emit` statements name, as
 * `storyEvents`. No grammar changes and no story stops compiling. What an
 * author sees change is that an `emit` whose name is also a phrase key, or
 * whose payload has a field named `message`, `text` or `messageId`, no
 * longer prints (GH #724). David called the change a patch; the number is
 * set when the next version is cut, not here.
 *
 * **4.2.0 — ADR-409, 2026-11-24 (session ce3248; David, Q-9: "nope Chord
 * 4.2.0 and sharpee 5.8.0"): a thing answers to its singular and its plural.** Every thing
 * and door declares `singular` or `plural`, and a person may; a bare declaration takes
 * the locale's suffix rule for the name's other form, and `plural of
 * <singular>` / `singular of <plural>` writes it. The IR carries each
 * entity's forms with their origin (`IREntity.forms`); `IR_FORMAT` does not
 * move, because IR without the field reads as forms not yet worked out.
 * **A second recorded one-time override of D2**: the required declaration
 * stops existing stories compiling, which D2 defines as a major, and it
 * ships as a minor by the owner's ruling, as 1.1.0 did. Cross-noted at
 * ADR-257 D2 by ADR-409's closing phase.
 *
 * **4.3.0 — ADR-410, cut 2026-12-01 (session 755939; David: "we made a
 * syntax change with aka on first line, so Chord bumps to 4.3.0"): the
 * `create` line holds the name and its aka words.** `create the jars aka
 * crocks, pots`, and `rooms Cell 1 to 3 aka cell` for a room group; the head
 * holds nothing else, so the kind goes on line 2. The `aka` body line and
 * ADR-362 D1's folded kind are removed forms (`parse.removed-aka-line`). The
 * change landed on 2026-11-28 riding the unpublished 4.2.0 (ADR-410 D6);
 * this ruling gives it its own number, so 4.2.0 is the singular and plural
 * surface alone and was never published. Breaking, and a minor by the
 * owner's ruling, as 4.2.0 was. The EBNF pin hash is unchanged by the bump:
 * the surface as re-pinned on 2026-11-28 is the 4.3.0 surface. Ships with
 * Sharpee 5.8.0.
 *
 * **Unnumbered — ADR-413 D1, 2026-12-15 (session 471ae2; David: "accept
 * ADR-413 as written"): a header prologue is read as phrase prose.** No
 * grammar change and no IR change: the EBNF pin hash stands and `IR_FORMAT`
 * does not move. The prose under `prologue:` is rendered as a phrase's one
 * text is, so `{br}` is a line break where it printed as its five
 * characters, and a marker bound to nothing prints no prologue where it
 * printed its braces. A prologue that names a phrase gets that phrase's
 * `verbatim` lines and strategy variants. The number is set when the next
 * version is cut, not here.
 *
 * **Unnumbered — ADR-414 D1, D6 and D7, 2026-12-16 (session 22cf2e; David:
 * "all the bracketed options should work"): Chord prose reads bracket
 * decorations.** No grammar change and no IR change at this landing: the
 * EBNF pin hash stands and `IR_FORMAT` does not move. `[name:words]` with a
 * platform name prints its words styled where it printed the bracket as
 * typed; `[br]` and `[p]` are a line break and a blank line; `\[`, `\]` and
 * `\\` print the character. Read in every phrase, description and the
 * prologue; not in a `verbatim` phrase's text or a name. A name outside the
 * platform's list prints as typed with a warning until a story can register
 * it: the `define browser classes` block is the next entry, and it carries
 * the minor ("yes, the next publish carries a minor").
 *
 * **Unnumbered — ADR-414 D2, D3 and D5, 2026-12-16 (session 22cf2e; David:
 * "define browser classes/end define with class names indented in between",
 * then "end classes to match the others"): a story registers its own
 * bracket names.** A new top-level block, `define browser classes … end
 * classes`, one name to a line; `chord.ebnf` gains `define-browser-classes`
 * and its pin is recorded again. A bracket in prose whose name is neither a
 * platform name nor a listed one is now a compile error on its line
 * (`analysis.bracket-unregistered`), and the block has five refusals of its
 * own (a misspelt name, a platform name, a repeat, a name beginning
 * `sharpee-`, a second block). The compiled story gains the optional
 * `browserClasses` list; `IR_FORMAT` does not move. Additive for every story
 * in the repository. An additive construct is a minor (ADR-257 D2), and by
 * the owner's ruling it is given at the next publish, not here.
 *
 * **Unnumbered — issue 943, 2026-12-16 (session 182a3d; David: "a a a" on
 * its three questions): a variant of a phrase is a template.** No grammar
 * change and no IR change: the EBNF pin hash stands and `IR_FORMAT` does not
 * move. A marker in a variant of a phrase with a strategy is filled in as a
 * one-text phrase's is (`{the thing}`, the `{You}` family, a bare verb),
 * where it printed its braces; a `nothing` variant is empty in a phrasebook
 * entry and a changed message too; and a phrase written with `or` and no
 * strategy cycles when a statement names it, where it printed the word
 * "variants". One new compile error, `analysis.marker-unbindable`: a marker
 * other than `{br}` in a `present` phrase, or in a phrase set into a room's
 * description, where nothing can fill it in. No story in the repository
 * gains an error or changes its text.
 *
 * **Unnumbered — ADR-415 D1, D10 and D11, 2026-12-17 (session 761482; David:
 * "A" to checking every name an author writes, "B" to one marker rule): the
 * compiler reports every use of a phrase name.** No grammar change: the EBNF
 * pin hash stands. `IR_FORMAT` → `story language 8`: `phrases.uses` is
 * required, and the loader splices description markers from it. A name that
 * matches no phrase is now `analysis.missing-phrase` at a rank's `says`, a
 * hunger band's `says` and a channel's `return phrase`, where it compiled;
 * that error and the three marker errors sit on the name itself. One book
 * snippet, in two editions, and one test's inline story newly errored.
 *
 * **4.4.0 — cut 2026-12-18 (session 249ce0; David: "chord 4.4.0 with
 * 5.8.2"): the minor that `define browser classes` was owed.** His ruling
 * of 2026-12-16 was "yes, the next publish carries a minor" (ADR-414 D10),
 * and this is that publish. 4.4.0 carries the five unnumbered entries above:
 * the prologue read as phrase prose (ADR-413), brackets in prose and the
 * `define browser classes` block (ADR-414), a variant read as a template
 * (issue 943), and the compiler's report of every phrase use (ADR-415). The
 * EBNF pin hash is unchanged by the bump: the surface as re-pinned on
 * 2026-12-16 is the 4.4.0 surface. Ships with Sharpee 5.8.2. Chord Ava
 * 3.1.0, released the same day, carries this language under the number
 * 4.3.0, because it was built before the cut.
 *
 * **Pending publish — ADR-400 D12, 2026-12-24 (session 3c5c43): a character
 * learns from a line it perceives.** Two additive forms: the head `after
 * hearing <phrase-key>`, and the statement `make <character> know <topic>`
 * with an optional source and confidence. No story stops compiling, and
 * `IR_FORMAT` does not move, because IR without them reads as before. An
 * additive construct is a minor (ADR-257 D2); the owner sets the number when
 * the next version is cut, not here. The EBNF hash is re-recorded.
 *
 * **Pending publish — ADR-401 D1, D3 and D5, 2026-12-24 (session e9a2a8): a
 * story says where sound carries.** Four additive forms: `, audible` on every
 * exit form, the `acute-hearing` adjective, `use action-sounds`, and the
 * condition `<subject> can hear <thing>`. No story stops compiling, and
 * `IR_FORMAT` does not move, because IR without them reads as before. An
 * additive construct is a minor (ADR-257 D2); the owner sets the number when
 * the next version is cut, not here. The EBNF hash is re-recorded.
 *
 * **Pending publish — ADR-421, 2026-12-25 (session 8bec5d): who speaks
 * first, and who is interrupted.** Five additive forms: `interrupts
 * <person>` with an optional `while` and cut-in phrase, a list of phrases
 * under a goal's `say`, a priority word on an `initiative` row and on
 * `define conversation`, and the conditions `<person> is interrupted` and
 * `<person> is asked`. The phrases of an `initiative` row and of a
 * conversation's `conclusion:` are now held to the rule that only one can
 * apply, as topic rows and beats are, so a story whose row left two open
 * stops compiling. `IR_FORMAT` → `story language 9`: a `say` step holds a
 * list, and every initiative row has an id. The owner sets the number when
 * the next version is cut, not here. The EBNF hash is re-recorded.
 *
 * **Pending publish — GH #1039, 2026-12-25 (session 75ca21).** A priority
 * word is allowed on an `initiative` row whose line comes from `deflect to`.
 * Additive; neither `IR_FORMAT` nor the EBNF moves.
 *
 * **4.5.0 — cut 2026-12-25 (session 75ca21; David: "this will be a bump to
 * 5.8.4/4.5.0").** It carries the four pending entries above: a character
 * learns from a line it perceives (ADR-400 D12), a story says where sound
 * carries (ADR-401), who speaks first and who is interrupted (ADR-421), and
 * a priority on a row that deflects (GH #1039). The EBNF pin hash is
 * unchanged by the bump: the surface as re-pinned on 2026-12-25 is the 4.5.0
 * surface. One story-visible rule can stop a story compiling (ADR-421's, on
 * phrases that can both apply); the owner set a minor. Ships with Sharpee
 * 5.8.4.
 *
 * **Pending publish — ADR-418 Amendment 1, 2026-12-29 (session 85b560): what
 * a person remembers.** Additive forms: the lines `remembers for <n> turns`
 * and `remembers <subject>`; `make <person>` with `remember`, `forget`, `stop
 * remembering`, `remember for <n> turns` and `start remembering`; the
 * conditions `remembers`, `has seen` and `has examined`; and the requirement
 * word `remembered`. `has seen` and `has examined` are tried before `has
 * <name>`, so a story with a thing whose name starts with one of those words
 * reads differently; none in the repository has one. `IR_FORMAT` does not
 * move, because IR without the forms reads as before. The owner sets the
 * number when the next version is cut, not here. The EBNF hash is re-recorded.
 *
 * **Pending publish — ADR-423 change 38, 2027-01-01 (session d79eb4): no
 * block has an `end` line.** A block ends where its indent does, and a line
 * that says only `or`, at the indent of the block's first line, carries it on.
 * Every line that closed a block is refused with a fix-it
 * (`parse.removed-end-line`), so a story has to be rewritten. What the
 * compiler makes of it does not change, and `IR_FORMAT` does not move. Prose
 * may now have a line that begins with the word. The owner sets the number
 * when the build of ADR-423 is published, not here. The EBNF hash is
 * re-recorded.
 *
 * **Pending publish — ADR-423 changes 1, 3 and 4, 2027-01-01 (session
 * 1946e9): names.** The article on a `create` line, `some` among them, is the
 * one printed, and `proper` is refused (`analysis.removed-proper`). A person
 * created with `the` is a warning. A name is read with or without its article
 * in a placement, a setting and a machine's trigger. A list of rooms is a
 * section, and the bracketed list is refused
 * (`parse.removed-bracketed-list`). `IR_FORMAT` does not move: the fields are
 * the same, and only the article's value is now acted on. The EBNF hash is
 * re-recorded.
 */
export const CHORD_LANGUAGE_VERSION = '4.5.0';
