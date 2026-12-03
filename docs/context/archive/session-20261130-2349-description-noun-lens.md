# Session Summary: 2026-11-30 - description-noun-lens (started 2026-11-30 23:49 CST)

## Goals
- Phase 7 row 55: decide how the Windows pane door is built, and record David's ruling.
- Release Chord Ava 2.0.0 for macOS (David: "tag it 2.0.0 and get it signed, then get it on plover and into the website. The Windows package will wait.").
- Give the website a full remote deploy path from the MacBook.
- Cut the versions for the next manual edition (David: "we'll need to minor bump Chord and if applicable minor bump Sharpee then we need to rebuild the Chord manual and naive test it again").
- Open the pull request to `main`, clear its SonarCloud failure, and plan the Chord 4.3.0 manual.
- After the merge: dry-run the npm publish, and execute the manual plan's Phase 1.

## Phase Context
- **Plan (current)**: The Chord Manual 4.3.0 edition (`docs/work/chord-manual-4-3-0/plan-20261201-chord-manual-4-3-0.md`), approved by David with D-5 ruled; Phase 1 (Medium) — "The 4.3.0 edition and its companion folders copied from 4.1.0, the tooling pointed at them, the appendices generated, and a census" — executed and flipped DONE this session, Phase 2 (Large) reads CURRENT (since 2026-12-01), not started.
- **Out-of-scope changes**: out of scope: tools/ide/__pycache__/notary-submit.cpython-314.pyc
- **Plan (worked)**: Bring the Avalonia head (Chord Ava) to feature parity with the macOS head (`docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md`), now stamped `**Superseded by**` the manual plan ("still live").
- **Phase executed**: Avalonia Phase 7 — "Windows: toolchain, pane door, menus, tests and the signed installer (parity rows 54 to 59)" (Large); row 55 ruled, no row built. Most of the session went to the macOS 2.0.0 release, the 5.8.0 / 4.3.0 version cut and PR #870, all outside the plan.
- **Tool calls used**: 442 in all (state file); `checkpoint-due.sh` counted 65 of 150 since the last checkpoint at the flip. Avalonia Phase 7's budget was 400; the hook's budget counter ran on the session total, so manual Phase 1's own spend is not separable.
- **Phase outcome**: Manual Phase 1 completed; Avalonia Phase 7 partially completed — it stays CURRENT in its own plan, its Demonstrated line blank, no flip attempted.

## Completed

### Row 55: the Windows pane door ruled
- Finding: the plan's "WebView2 virtual-host backend" (`SetVirtualHostNameToFolderMapping`) serves a folder as it sits on disk, so it cannot serve `PaneServer.Resolve`'s serve-time pages (the shim with the load id, the testing session, the Play surface script, the `ide-testing-surface/` prefix, the theme backfill).
- Write-up published as the Claude Docs page "Row 55: how to build the Windows pane door" (https://claude.ai/artifact/Kfn19k5ZfeVvN6q1nD624j).
- David's ruling, 2026-12-01: "My pick would be C for now, with A as a later upgrade" — Windows ships on `LoopbackPaneDoor`, and a door wrapping Avalonia's `CoreWebView2` pointer with `Microsoft.Web.WebView2` is a recorded upgrade.
- Recorded in `parity.md` (row 55 reads "don't mirror, for now", plus a "Row 55" entry under Rankings and rulings with four questions to settle before the upgrade is built) and in the plan's Phase 7 row 55 deliverable line.
- Package check in a scratch `net10.0` project outside the repo (`Microsoft.Web.WebView2` 1.0.4191.47): it restored, built and ran, and reflection showed `CreateFromComICoreWebView2(IntPtr)`, both `AddWebResourceRequestedFilter` overloads, `WebResourceRequested`, `CreateWebResourceResponse` and `GetDeferral`; but the build copied the Wpf and WinForms assemblies into the output and raised MSB3277 (WindowsBase 4.0.0.0 vs 5.0.0.0).

### Chord Ava 2.0.0 release: the script proven end to end (committed in 679741af0, run finished after it)
- `tools/ide/project.yml`: CFBundleShortVersionString 1.4.0 → 2.0.0, CFBundleVersion 7 → 8, the one version line both heads share.
- New `tools/ide/release-avalonia.sh` drives `package-avalonia.sh`: package signed, take the vpk-signed app out of the Portable zip, assert its Developer ID signature and version, notarize with `notary-submit.py`, staple, Gatekeeper-assess, build the DMG with `dmg/assemble-dmg.sh`, sign, notarize and staple the DMG, then collect `release-avalonia/<version>/downloads/` and CHECKSUMS.txt (flags `--arch-list`, `--version`, `--skip-package`, `--collect-only`). Running it found two bugs in the script, both fixed: it re-assigned the readonly `SIGN_IDENTITY` on the package call, and its `codesign | grep -q` signature check failed under pipefail.
- `tools/ide/notary-submit.py`: Apple's error JSON is now whitespace-collapsed before the 600-character cut, so the error `code` shows.
- Apple first refused notarization with 403 `FORBIDDEN.REQUIRED_AGREEMENTS_MISSING_OR_EXPIRED`, cleared when David signed the paid-apps agreement in App Store Connect; the x86_64 toolchain proof first failed "Bad CPU type in executable" until David installed Rosetta (macOS 27.2.1).
- The `release-avalonia.sh --skip-package` run exited 0: both slices' app and DMG notarized (arm64 app `acaf6198-0d2b-4c35-9168-b52cef86e2dd`, arm64 DMG `f2839a95-0292-4010-ad64-6aad837253fa`, x86_64 app `168adfd8-cbd9-43b6-96fc-9fe16bd0b093`; the x86_64 DMG id was not captured), stapled, `spctl` accepted / `source=Notarized Developer ID`. [reported by session, unverified: no event row for the notarization run]
- Collected, confirmed this write by `ls -l` and `shasum -a 256` (2026-12-01 16:3x CST): `tools/ide/release-avalonia/2.0.0/downloads/ChordAva-2.0.0-arm64.dmg` (111,633,248 bytes, sha256 55b036c5cc635f3fc44f789b5a5d99b0a7991eb46341acf14d3e2579d9bb7e14) and `ChordAva-2.0.0-x86_64.dmg` (119,423,056 bytes, sha256 bd372c1116b99d01dbcc55fdf5d06f1bd086fadb41b951fb556d915cd0837e18), with `2.0.0/CHECKSUMS.txt`. These bundle the 5.7.1 / Chord 4.2.0 toolchain and are NOT the shipping DMGs (869).
- Account check: the notary key MASFPJ29HJ belongs to a team whose one user is David Cornelson (Account Holder), and that team's Developer ID certificate serial 1267543CA4918820 is the keychain's RSNGKW5LNH certificate; the 54CCCRZJ3X identity (the old Mach9 Poker account) is not used.
- Packaged binaries declare minos 12.0 (PaneHost, libcoreclr) and 11.0 (Avalonia native, Skia, node).

### Website (committed in 679741af0)
- `website/src/app/chord-writer/download/content.mdx` now says Chord Ava throughout; the version labels in `status-bar-example.tsx`, `roadmap/page.tsx` and `releases/page.tsx` say Chord Ava (David's option A: Chord Ava 2.0.0 replaces Chord Writer on the download page).
- New `website/deploy-remote.sh`: one SSH master connection reused for 8h; rsync a `downloads/` folder into the server's `public/downloads/`; run the server's `deploy.sh`; curl-check the home page and each uploaded file. It never deletes on the server and forwards only `--no-pull` and `--allow-stale-playground`.
- New `website/deploy/install-deploy-sudoers.sh`, run once on the server: NOPASSWD for exactly `systemctl restart sharpee-website` and `systemctl is-active --quiet sharpee-website`, checked with `visudo -c`. Both scripts are verified only by syntax checks and the three argument refusals (868).

### Version cut: Sharpee 5.8.0, Chord 4.3.0 (committed and pushed in 45227ac0b, 49 files)
- `npx tsf version 5.8.0`: 35 `package.json` files 5.7.1 → 5.8.0.
- `packages/chord/src/version.ts`: `CHORD_LANGUAGE_VERSION` 4.2.0 → 4.3.0 with a dated entry — ADR-410's create line takes its own number, and 4.2.0 (ADR-409's singular/plural surface alone) was never published and is skipped.
- `packages/chord/tests/language-version.test.ts` pin → 4.3.0 (EBNF hash unchanged); four analyzer snapshots' `languageVersion` → 4.3.0.
- `docs/architecture/chord-grammar-changes.md`: three rows — the ADR-409 singular/plural change (2026-11-24) and the ADR-410 create-line change (2026-11-28), neither logged before, and the 2026-12-01 cut row.
- `docs/architecture/adrs/adr-410-create-line-holds-name-and-aka.md`: D6 ("stays 4.2.0") carries a dated amendment with David's ruling; body only, no header change.
- IDE Chord pin 4.2.0 → 4.3.0 in both heads (`tools/ide/PaneHost/Shell/ChordVersionCheck.cs`, `tools/ide/SharpeeIDE/Compose/ChordVersionCheck.swift`); no new lexer-golden corpus, since the existing one has carried "aka words on the create line" and "on a rooms group line" since 2026-11-28.
- `./repokit build dungeo` exit 0, restamping `engine-version.ts`, `stories/dungeo/src/version.ts` and `packages/sharpee/docs/genai-api/index.md`. [reported by session, unverified: no event row]
- All of the above confirmed in `git diff` at the previous write (48 files, 81 insertions, 48 deletions).
- The commit agent's `test:ci` gate on 45227ac0b failed only on the accepted-red `@sharpee/story-loader` pair (event row "Tests failed", detail "2 failed 212 passed 70 failed 1673 passed", 2026-12-01T22:36:21Z, commit-remote agent).

### Pull request #870 and its SonarCloud failure (fix committed in 876549eb1; PR merged)
- PR #870 opened, `description-noun-lens` → `main`, 47 commits, fast-forwardable; merged by David at 2026-12-01T23:11:55Z as 90388e8fc, after SonarCloud and the build check passed on 876549eb1.
- SonarCloud failed one condition (new reliability rating D) on one issue, typescript:S2871 (critical): `packages/branch-tester/src/walk/story-walk.ts:298`, `[...roomsSeen].sort()` with no compare function (added 2026-11-23 in c1b796f39).
- The first edit was blocked by the permission check (packages/ changes are discussed first); David then said "yes, make the change".
- Fix, confirmed in `git diff`: `.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))`, the explicit code-unit comparator `derived-runner.ts` and `claim-lock.ts` already use; the order does not change.
- SonarCloud passed on the re-analysis of the push [reported by session, unverified: no event row].

### npm publish dry run (from `main`)
- `gh workflow run publish-npm.yml --ref main -f dry_run=true` → run 46767619077; read this write with `gh run view`: `status completed`, `conclusion success`, created 2026-12-01T23:13:09Z, updated 23:20:50Z.
- The real publish has NOT been dispatched; it waits for David's word.

### Chord Manual 4.3.0, Phase 1 (staged by the next commit)
- David approved the plan and ruled D-5 "I pick A": the six tree-less part folders are left out, 37 companion folders; recorded under D-5 in the plan.
- `docs/book/chord-v4.3.0/` (new, 435 tracked files from 4.1.0) and `tutorials/relighting/chord-v4.3.0/` (new, 292 of 298 files, 37 folders).
- Pins moved to Chord 4.3.0 / Sharpee 5.8.0: `output-name`, `book.yaml`, the title page (revised 1 December 2026), copyright page, preface, and in `frontmatter/01-how-to-read.md` the two companion addresses and the part-folders sentence.
- Tooling: `scripts/generate-chord-appendices.cjs` (default out folder, header), `scripts/check-bare-story-install.cjs` (default project), header comments in `scripts/build-book.sh` (and the 821 stale comment corrected), `scripts/extract-book-snippets.cjs`, `scripts/book-web-nav.cjs`; `docs/book/CLAUDE.md` names 4.3.0 as the edition being written and 4.1.0 as pinned, with the one exception to "no existing Chord material is a source".
- The seven appendices regenerated; `docs/work/chord-manual-4-3-0/census.md` written.
- Demonstrated line, quoted from the plan: "`./scripts/build-book.sh chord-v4.3.0 html` → exit 0 … `./scripts/build-book.sh chord-v4.1.0 html` → exit 0. `git status --porcelain docs/book/chord-v4.1.0 tutorials/relighting/chord-v4.1.0` → no output. `node scripts/generate-chord-appendices.cjs` → … A 216 rules/216, B 88 rows/88, C 77 actions/77, D 73 lines (no second count), E 31 rows/31, F 885 aliases/885, G 30 forms/30; a second run changed no file". The event log has no row for the build or generator runs (only edit rows, last 23:14:37Z), so the plan's line is marked `[reported by session, unverified]`.
- Census headline: all 37 folders fail `compose --check` (897 singular-plural-missing, 819 removed-aka-line, 363 removed-folded-kind, 29 unsafe-ending); 305 of 306 chord fences fail the in-repo snippet check (342 failures with snapshots); 57 quoted command blocks; 10 "Chord Writer" prose lines. These are the size of the migration, not defects.
- Finding for D-4: chapters 4, 37, 38, 39 and 40 carry PENDING comments where the editor's half was left out because no editor paired with the edition.

### Website download tiles (part of 867, committed in 876549eb1)
- `website/src/components/download-card.tsx` links `ChordAva-<version>-arm64.dmg` / `-x86_64.dmg`, sizes 112 MB / 119 MB (measured from the 2026-12-01 images), requirement "macOS 12+"; `website/src/app/chord-writer/download/content.mdx` says "macOS 12 or later".
- Still open under 867: `website/src/app/chord-writer/content.mdx:7` says "macOS 11 or later", and the rest of that section names and shows the Swift app. The website was not built or type-checked after these edits.

### The Chord Manual 4.3.0 plan (committed in 876549eb1)
- Rule 18b applied on David's "still live": the Avalonia plan carries `**Superseded by**: docs/work/chord-manual-4-3-0/plan-20261201-chord-manual-4-3-0.md`, its phases untouched.
- `session-planner` wrote the manual plan and repointed `docs/context/.current-plan`: 1 (Medium) new edition directory, version lines, tooling, appendices, census; 2 (Large) companion folders by hand; 3 (Large) the 306 chord fences and the chapters teaching removed forms; 4 (Large) quoted replies re-recorded, the lens taught; 5 (Medium, blocked until npm serves 5.8.0) snippet check on the published devkit; 6 (Large, blocked on 5 and on David at the keyboard) naive-reader runs closing only on a perfect run; 7 (Medium, blocked) publication on sharpee.net.
- Decisions put to David: D-1 how the book treats the lens, D-2 4.3.0 beside or replacing 4.1.0 on the site, D-3 the cover, D-4 "Chord Writer" or "Chord Ava" in the book, D-5 whether to carry the six tree-less part folders (776) — D-5 is needed before Phase 1's copy.

## Key Decisions

### 1. Windows uses the loopback pane door for now (David, 2026-12-01)
Folder mapping cannot serve `PaneServer`'s serve-time pages, and a resource-request door would be a Windows-only serve path that only the PC can test, so Windows ships on the door macOS already tests; the WebView2-wrapper door is the recorded upgrade. No ADR: the ruling lives in `parity.md`.

### 2. Chord Ava ships as 2.0.0 on the shared version line
The shared line (ADR-279 D1) moves to 2.0.0 for the Avalonia head's first release; no Swift Chord Writer is built at that number, and Windows packaging waits.

### 3. Chord 4.3.0 alongside Sharpee 5.8.0, skipping 4.2.0 (David, 2026-12-01)
"The manual was 4.2 and we made a syntax change with aka on first line, so Chord bumps to 4.3.0"; then "yeah I fudged the version, but we'll just skip 4.2.0 and move forward with 4.3.0". Recorded as an amendment to ADR-410 D6 and in `chord-grammar-changes.md`.

### 4. The next manual edition is 4.1.0 → 4.3.0, and it waits on a release chain
No 4.2 edition exists (only `docs/book/chord-v4.1.0/`; the site serves `the-chord-manual-4.1.0.pdf`), so the new edition absorbs both language changes. Its snippet check and naive-reader runs use the published toolchain, and npm and the site both publish from `main`: merge to main → npm publish 5.8.0 → repackage Chord Ava 2.0.0 on the published toolchain, tag, upload → deploy the site → write, snippet-check and naive-test the 4.3.0 manual.

### 5. Plan supersession: "still live", applied (rule 18b)
David chose "still live" (B) for the Avalonia plan; the stamp is written and the pointer names the manual plan. With that answer he also approved committing the cut and opening PR #870, which Claude does not merge.

### 6. The S2871 fix keeps code-unit order (David approved the packages/ edit, 2026-12-01)
An explicit comparator rather than `localeCompare`, so the walk report's room order does not move and does not depend on locale.

## Next Phase
- **Manual Phase 2**: "The Relighting's 43 companion folders migrated to Chord 4.3.0, with singular and plural on every thing and door, aka words on the create line, no folded heads, and every tree passing" (37 folders under D-5).
- **Tier**: Large (250 tool-call budget, per the state file); recommended for a fresh session.
- **Entry state**: Phase 1's files committed; the census names the 2,108 `compose --check` failures to migrate by hand. D-1 to D-4 remain open. Avalonia Phase 7 stays CURRENT in its own plan (still live); rows 54, 56, 58 and 59 need the PC, reachable after 2026-12-04.

## Open Items

### Short Term
- 869: Chord Ava 2.0.0: the DMGs collected on 2026-12-01 carry the 5.7.1 / Chord 4.2.0 toolchain; rebuild on the published 5.8.0 before tagging and upload (waits on the real npm publish)
- 867: Website: Chord Ava 2.0.0 download tiles still link ChordWriter DMGs, and the Chord Writer section still shows the Swift app (tiles done this session, comment added; the section remains)
- 776: Chord manual: the tracked part-2, part-3 and part-4 relighting snapshots are superseded by the chapter snapshots and await a disposition (D-5 ruled A for 4.3.0, comment added; the 4.1.0 copies remain)
- 868: website/deploy-remote.sh and deploy/install-deploy-sudoers.sh have never run against plover
- 865: Chord Ava (Avalonia): the login-PATH and bundle toolchain tiers (parity row 19) are not exercised in an installed app
- 829: sharpee.net still serves The Chord Manual 4.1.0 without session f809ff's second-read fixes; site deploy pending

### Long Term
- 663: assemble-dmg.sh uses hdiutil verbs this macOS now reports as deprecated

## Files Modified

**Committed in 679741af0** (16 files): `tools/ide/project.yml`, `tools/ide/release-avalonia.sh`, `tools/ide/notary-submit.py`, `tools/ide/PaneHost/Hosting/IPaneDoor.cs` and `LoopbackPaneDoor.cs` (header comments only), `docs/work/avalonia-feature-complete/parity.md`, the plan's Phase 7 row 55 line, the four website pages, `website/deploy-remote.sh`, `website/deploy/install-deploy-sudoers.sh`, `stories/dungeo/src/version.ts`, `branch-stories/fernhill/fernhill.story` (see Notes).

**Committed in 876549eb1**: `packages/branch-tester/src/walk/story-walk.ts` (S2871 comparator), `website/src/components/download-card.tsx` and `website/src/app/chord-writer/download/content.mdx` (Chord Ava tiles, macOS 12), `docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md` (Superseded-by stamp), `docs/context/.current-plan`, new `docs/work/chord-manual-4-3-0/plan-20261201-chord-manual-4-3-0.md`.

**Manual Phase 1, staged by the next commit**: new `docs/book/chord-v4.3.0/` (435 files plus regenerated appendices) and `tutorials/relighting/chord-v4.3.0/` (292 files); new `docs/work/chord-manual-4-3-0/census.md`; modified `docs/book/CLAUDE.md`, the manual plan (D-5 ruling, Phase 1 Demonstrated and DONE, Phase 2 CURRENT), `scripts/book-web-nav.cjs`, `scripts/build-book.sh`, `scripts/check-bare-story-install.cjs`, `scripts/extract-book-snippets.cjs`, `scripts/generate-chord-appendices.cjs`.

**Version cut, committed in 45227ac0b** (48 files at the previous write, 49 with this summary):
- 35 `package.json` files - 5.7.1 → 5.8.0
- `packages/chord/src/version.ts`, `packages/chord/tests/language-version.test.ts`, four `packages/chord/tests/__snapshots__/*.snap` - Chord 4.3.0
- `tools/ide/PaneHost/Shell/ChordVersionCheck.cs`, `tools/ide/SharpeeIDE/Compose/ChordVersionCheck.swift` - IDE pin 4.3.0
- `docs/architecture/chord-grammar-changes.md`, `docs/architecture/adrs/adr-410-create-line-holds-name-and-aka.md` - log rows and D6 amendment
- `packages/stdlib/src/actions/standard/version/engine-version.ts`, `stories/dungeo/src/version.ts`, `packages/sharpee/docs/genai-api/index.md` - restamped by the build

## Notes

**Session duration**: 2026-11-30 23:49 CST to 2026-12-01 ~17:30 CST wall clock, with long gaps.

- **Branch**: the session started on `description-noun-lens` and moved to `main` after PR #870 merged (local checkout fast-forwarded to 90388e8fc); this file keeps its `description-noun-lens` name because one session has one summary file.
- 821 closed this write (`done — scripts/build-book.sh`): the comment fix is in this phase's working-tree edit, staged by the next commit.
- This checkpoint was not due by `checkpoint-due.sh` ("not due — 20 of 60 minutes and 65 of 150 tool calls"); it runs because David said "commit".

**Approach**: Read the code to find what the plan's wording assumed, wrote it up for David, and recorded his ruling before touching code; ran the release script end to end and fixed what the runs exposed; cut the versions on David's rulings and verified each surface the pin touches.

- Not run after the cut: the Swift head's SharpeeIDE scheme (its pin moved) and the repo-wide `test:ci` (expected to show only the two accepted-red story-loader suites).
- The commit agent's `test:ci` gate stopped on `@sharpee/story-loader` before 679741af0; one run of `pnpm --filter '@sharpee/story-loader' test` showed 70 failures, exactly `tests/docs-adr-327-spelling.test.ts` (68) and `tests/docs-adr-362-folds-load.test.ts` (2), the suites David ruled accepted red on 2026-11-28 (event row "Tests failed", 2026-12-01T21:40:01Z, commit-remote agent).
- Not done: no tag, nothing uploaded, nothing deployed, no `docs/releases/release-5.8.0.md`.
- The 45227ac0b gate's story-loader failures are the accepted-red pair (2 files, 70 tests); the SonarCloud S2871 finding on PR #870 was not filed as an issue, since its fix is in this commit and the push's analysis settles it.
- `branch-stories/fernhill/fernhill.story` had a working-tree change this session did not make (four aliases: `housekeepers`, `groundskeepers`, `stagings`, `coppers`, the words open issue 852 names); it rode 679741af0 under David's commit-all rule and was flagged to him.
- `tools/ide/__pycache__/` is an untracked bytecode cache left by a diagnostic; it is not staged, and it is the flip's one out-of-scope path.
- [Needs verification] The arm64 work directory's app bundle is named `Chord Writer (Avalonia).app` (`tools/ide/release-avalonia/arm64/`); check what name the DMG presents before the rebuilt 2.0.0 is published as Chord Ava.
- The modification to `docs/context/session-20261130-2326-description-noun-lens.md` earlier in the session was the harness's Activity Log append for session 27a0e1, not this session's edit.

---

## Session Metadata

- **Session**: 755939
- **Status**: IN-FLIGHT
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: merged to main
- **Commits**: 679741af0, 45227ac0b and 876549eb1 (pushed; merged to `main` by David as 90388e8fc via PR #870) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261130-2349-description-noun-lens.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Developer ID certificate and notary key on one account; .NET SDK 10.0.300; vpk; the App Store Connect paid-apps agreement and Rosetta, both supplied by David mid-session.
- **Prerequisites discovered**: npm publish and the site deploy both run from `main`, so the shipping DMGs and the 4.3.0 manual wait on David merging this branch; key plus keyboard-interactive sign-in to plover, which this session cannot do; the PC for Phase 7's remaining rows (after 2026-12-04).

## Architectural Decisions

- ADR-410 D6 amended in its body: the create-line change ships as Chord 4.3.0, not inside 4.2.0 — David's ruling, 2026-12-01.
- The row 55 ruling is recorded in `parity.md` and leaves ADR-341 D3 and ADR-351's door contract (`IPaneDoor`) unchanged.

## Mutation Audit

- Files with state-changing logic modified: `tools/ide/release-avalonia.sh`, `tools/ide/notary-submit.py`, `website/deploy-remote.sh`, `website/deploy/install-deploy-sudoers.sh`; the version cut changes constants only.
- Tests verify actual state mutations (not just events): NO
- If NO: the release and deploy scripts have no automated tests; the release script's checks are its own runtime assertions (signature, version, `spctl`, staple), and the deploy scripts have never run against the server (868).

## Test Coverage Delta

- Tests added: 0 (the language-version pin and four snapshots moved to 4.3.0).
- `pnpm --filter '@sharpee/chord' test` after the cut: `Test Files 128 passed (128)`, `Tests 2013 passed (2013)` [reported by session, unverified: no event row].
- PaneHost.Tests, 715 before → 715 after: `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with DOTNET_ROOT and the three real-path variables, after the cut and a toolchain restage reporting `Sharpee 5.8.0 · Chord 4.3.0`: `Passed! - Failed: 0, Passed: 715, Skipped: 0, Total: 715, Duration: 39 s` [reported by session, unverified: no event row].
- Packaging run: event row "Tests passed" for `env DOTNET_ROOT=/opt/homebrew/Cellar/dotnet/10.0.300/libexec bash tools/ide/pack…` at 2026-12-01T21:29:45Z, after the last tooling edit (`notary-submit.py`, 21:28:12Z).
- After the S2871 fix, one run: `pnpm --filter '@sharpee/branch-tester' test` → `Test Files 44 passed (44)`, `Tests 545 passed (545)` [reported by session, unverified: no event row for that run].
- Manual Phase 1: no tests added; its evidence is the build, generator and census runs quoted under Completed [reported by session, unverified]. The census failures are the migration's size, not regressions.
- Known untested areas: `release-avalonia.sh`, `deploy-remote.sh`, `install-deploy-sudoers.sh`; the Swift head after its pin moved; the website after the tile edits (not built or type-checked).

---

**Progressive update**: checkpoint 2026-12-01 15:36 — first write: row 55 ruled (loopback door on Windows, WebView2 door as a recorded upgrade); Chord Ava 2.0.0 signed and the arm64 app notarized, with the release run still going; website renamed in part, and deploy scripts written but not run.
**Progressive update**: checkpoint 2026-12-01 16:32 — 679741af0 landed and pushed; the release run finished (both slices notarized, DMGs collected but not for shipping, 869 filed); the Sharpee 5.8.0 / Chord 4.3.0 cut with ADR-410 D6 amended; the manual dependency chain, the "still live" supersession ruling and the PR approval recorded.
**Progressive update**: checkpoint 2026-12-01 16:55 — 45227ac0b landed and pushed; PR #870 opened; SonarCloud S2871 fixed in story-walk.ts (approved by David, re-analysis pending); download tiles moved to Chord Ava DMGs and macOS 12; Avalonia plan stamped "still live" and the Chord Manual 4.3.0 plan written as current, not yet approved.
**Progressive update**: checkpoint 2026-12-01 17:32 — 876549eb1 landed; SonarCloud passed and David merged PR #870 (90388e8fc), session moved to `main`; npm publish dry run succeeded (run 46767619077), real publish waits; manual plan approved, D-5 ruled A, Phase 1 executed and DONE, Phase 2 CURRENT; 821 closed, 776 commented.
