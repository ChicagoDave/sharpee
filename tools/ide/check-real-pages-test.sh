#!/usr/bin/env bash
# check-real-pages-test.sh — the tests for check-real-pages.sh's judge, run on
# logs written here so no app is launched.
#
# Purpose: check-real-pages.sh is an instrument, and an instrument is only
# worth its pass if it is known to fail. Each case hands the judge a log with
# one defect it exists to catch and asserts on the exit code and on what it
# says, beside the one log it must pass. The passing log's probe lines are the
# ones ProbePlayErrorsAsync writes (tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs);
# every failing log is that log with one thing changed.
#
# Public interface:
#   check-real-pages-test.sh        exit 0 when every case passes, 1 otherwise
#
# Owner context: tools/ide — the Avalonia desktop head's local gates.
set -uo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT="$HERE/check-real-pages.sh"

SCRATCH="$(mktemp -d)" || { echo "could not make a scratch directory" >&2; exit 1; }
[ -n "$SCRATCH" ] && [ -d "$SCRATCH" ] || { echo "no scratch directory" >&2; exit 1; }
trap 'rm -rf "$SCRATCH"' EXIT

passed=0
failed=0
pass() { passed=$((passed + 1)); printf '  ✓ %s\n' "$1"; }
fail() { failed=$((failed + 1)); printf '  ✗ %s — %s\n' "$1" "$2"; }

# The run's own lines around the probe, as the app writes them.
readonly GOOD="$SCRATCH/good.log"
cat > "$GOOD" <<'LOG'
[   0.412s] ── app exit state: the authoring loop, on a real story ──
[   0.431s]   fonts: bundled 5 of 5 drawn in their own face at one width (Courier Prime, iA Writer Mono S, IBM Plex Mono, Atkinson Hyperlegible Mono, Fira Code); Fira Code "->" shaped to glyphs 16 33, the characters' own are 16 33; controls: a misnamed chain drew in Menlo (iiii 31.3 px, MMMM 31.3 px), caught=True; Inter drew in Inter (iiii 12.6 px, MMMM 43.2 px), caught=True; all in their own face=True, Fira Code ligatures off=True
[   2.118s]   opened: id=scullery, 3 file(s) in the pane, editor 62 lines, built=False
[   2.790s]   phrase rename: valve-turns → valve-turns-renamed: went through=True on try 1; 2 place(s) renamed in the editor=True, source files on disk unchanged=True; 1 claim(s) on disk, renamed=True, renamed when the page answered=True, nothing else in the tree changed=True
[   4.342s]   phrase rename: a card recorded through the page after it=True; one undo: the editor as before the rename=True, claims on disk back=True, the recorded card and the rest of the tree as they were=True, source files on disk unchanged=True, the Testing page not loaded again=True
[   5.637s]   phrase rename: to "present", a name the compiler refuses: refused=True, the editor as before=True, the tree as before=True, source files on disk unchanged=True, story checks clean=True, the Testing page not loaded again=True; the grid says "`present` is a reserved channel key — author it as an entity `phrase present:` block, never as a standalone phrase. This one is still valve-turns."
[   6.796s]   tab switch Testing→Play→Docs→Testing: cards 6 → 6, turn records 4 → 4 (no replay — the pane was shown, not reloaded)
[   7.902s]   work tabs: 7 tab(s) — Build, Play, Testing, Index, Documentation, Publish, World
[   7.902s]   report group before the error: folded on Problems, tabs Problems
[   7.910s]   game errors: the Play page threw (thrown), with 0 listed before it
[   8.490s] play console: “The world has no getLastCreatedEntityId method”, 1 frame(s), 0 resolved
[   8.501s]   game errors: 1 listed in the Game errors tab, badge 1, report group open on Game errors, tabs Problems, Test run, Game errors
[   8.501s]   game error: “The world has no getLastCreatedEntityId method” — raw “TypeError: world.getLastCreatedEntityId is not a function.”, 1 frame(s), 0 resolved
[   8.501s]   game error explanation: shown=True, sections title / What happened / How to fix / Original error
[   8.612s]   play theme: at boot the page wore paper → picked modern-dark, the page wore modern-dark → story default again, the page wears paper; pick worn=True, story theme back=True
[   9.874s]   play turn: typed "look" and pressed Enter in the Play page's input; transcript 412 → 655 character(s), the page answered "> look Orchard Rows of old apple trees run down to the wall. …", grew=True, input emptied=True
[   8.701s]   editor indent: line 9, one 2-space level draws 31.2 px, four characters (“east”) draw 31.2 px, font Courier; level as wide as four characters=True
[  24.678s]   tests: tabs Lines | Cards (take honeycomb); run column elements in the Tests page: 0
[  24.784s]   tests: Lines tab clicked: showing lines, cards pane hidden=true, 4 line(s) listed
[  39.806s]   tests: picked line 4 of 4 (wait), settled=True; Cards title "Cards (wait)", names the picked line=True, showing cards, 17 card(s) shown
[  39.806s]   tests: the picked line's visit ended: driver: boot line orcwait1: ok
[  39.909s]   tests: run from the strip with Play selected: before Run, verdict "✗ 1 of 4 lines fails"; started=True, button read Running=True
[  40.821s]   tests: run finished=True, work tab still Play; strip verdict "✗ 1 of 4 lines fails", button Run; report group open on Test run
[  40.821s]   tests: test run log: tone fail, as the strip says=True, verdict texts drawn in the page: 0, 1 line row(s), tabs Lines, Story rules, Coverage, Writing
[  40.955s]   tests: test run log tabs: Lines [1 fails] | Story rules [16 pass] | Coverage [endings 2/3] | Writing [no suggestions]; each a title and a state=True; one row=True, in a strip 120 px wide=True; the strip is 862 px wide and its tabs 862 px; counts lines left: 0; folding sections left: 0; showing Lines; panes shown: Lines; picked Writing: showing Writing; panes shown: Writing, that tab alone=True; after a new snapshot (drawn=True, switch put back=True): showing Writing; panes shown: Writing, still that tab alone=True; picked Lines again: showing Lines; panes shown: Lines, Lines alone=True
[  41.213s]   span click: "orchard.story:41" in the Coverage tab, its pane shown=True → orchard.story:41 (revealed)
[  55.978s]   tests: log row clicked (take honeycomb): Tests came forward=True, settled=True, Cards title "Cards (take honeycomb)", names that line=True, changed from "Cards (wait)"=True, showing cards
[  55.978s]   tests: the row's line's visit ended: driver: boot line orccomb1: ok
[  55.988s]   tests: failures only switched in the log (1 failing): Lines narrowed=True, 1 of 4 line(s) listed; off again: widened=True, 4 line(s) listed, as before=True
[  56.293s]   tests: a build reset the run: build Built, new Tests page=True, settled=True, handed a last run=false, work tab moved=False, report group folded
[  56.294s]   tests: run reset: page answered reset; strip emptied=True, strip verdict "", the log says "not run yet" with 0 tab(s) and 0 line row(s) left, Lines tinted before=5 after=0, saved last run before=True after=False
[  56.296s] app exit state: done
LOG

# judged <name> <expected exit> <expected text> <log> — the judge's exit code,
# and the text it must print (standard output for a pass, standard error for a
# failure).
judged() {
  local name="$1" expected_exit="$2" expected_text="$3" log="$4"
  local out err status=0
  out="$(bash "$SCRIPT" --log "$log" 2>"$SCRATCH/stderr")" || status=$?
  err="$(cat "$SCRATCH/stderr")"
  local problem=""
  [ "$status" = "$expected_exit" ] || problem="exit $status, expected $expected_exit"
  local said="$err"
  [ "$expected_exit" = 0 ] && said="$out"
  case "$said" in
    *"$expected_text"*) ;;
    *) problem="${problem:+$problem; }it did not say '$expected_text' (stdout: $out; stderr: $err)" ;;
  esac
  if [ -z "$problem" ]; then pass "$name"; else fail "$name" "$problem"; fi
}

# without <text> <log-out> — the good log with every line holding <text> removed.
without() { grep -vF -- "$1" "$GOOD" > "$2"; }

# with_line_changed <from> <to> <log-out> — the good log with one phrase replaced.
# <from> is matched as a pattern, so it must hold no `*`, `?` or `[`. The two
# are left unquoted inside the expansion on purpose: bash 3.2, which macOS
# ships, keeps quotes written there as literal characters in the result.
with_line_changed() {
  local from="$1" to="$2" out="$3" line
  case "$from" in *[*?[]*) echo "with_line_changed: '$from' holds a pattern character" >&2; exit 1 ;; esac
  : > "$out"
  while IFS= read -r line; do
    printf '%s\n' "${line/$from/$to}" >> "$out"
  done < "$GOOD"
  # A change that changed nothing would hand the judge the good log.
  if cmp -s "$GOOD" "$out"; then echo "with_line_changed: '$from' is not in the good log" >&2; exit 1; fi
}

echo "check-real-pages.sh --log"

judged "passes a run whose page threw and whose error opened the Game errors tab" \
  0 "passed — game errors: 1 listed in the Game errors tab, badge 1, report group open on Game errors" "$GOOD"

without "game errors: 1 listed in the Game errors tab" "$SCRATCH/no-listed.log"
judged "fails when the Game errors line is missing" \
  1 "lists nothing in the Game errors tab" "$SCRATCH/no-listed.log"

without "game errors: the Play page threw" "$SCRATCH/no-throw.log"
judged "fails when the Play page never threw, even with an error listed" \
  1 "the real Play page never threw" "$SCRATCH/no-throw.log"

with_line_changed "game errors: 1 listed in the Game errors tab, badge 1, report group open on Game errors, tabs Problems, Test run, Game errors" \
  "game errors: FAILED — the Play page threw and no error was listed" "$SCRATCH/probe-failed.log"
judged "fails when the probe says nothing arrived" \
  1 "the Play page threw and no error was listed" "$SCRATCH/probe-failed.log"

with_line_changed "game errors: 1 listed" "game errors: 2 listed" "$SCRATCH/two-listed.log"
judged "fails when the tab lists more than the one error" \
  1 "did not list exactly one error" "$SCRATCH/two-listed.log"

with_line_changed "report group open on Game errors" "report group folded on Game errors" "$SCRATCH/folded.log"
judged "fails when the report group stayed folded" \
  1 "did not open on Game errors" "$SCRATCH/folded.log"

with_line_changed "report group open on Game errors" "report group open on Problems" "$SCRATCH/on-problems.log"
judged "fails when the report group opened on another tab" \
  1 "did not open on Game errors" "$SCRATCH/on-problems.log"

# The listed line moved above the throw: an error from before the page threw.
{ grep -F -- "game errors: 1 listed in the Game errors tab" "$GOOD"; grep -vF -- "game errors: 1 listed in the Game errors tab" "$GOOD"; } > "$SCRATCH/listed-first.log"
judged "fails when the error was listed before the page threw" \
  1 "lists nothing in the Game errors tab" "$SCRATCH/listed-first.log"

# ── Story Default after a pick, on the real Play page (AC-12 correction C-4) ─

judged "passes a run whose Story Default put the story's theme back" \
  0 "passed — play theme: at boot the page wore paper → picked modern-dark" "$GOOD"

# The verdict says back, the values say otherwise: a probe that took its baseline
# from the code under test would write exactly this.
with_line_changed "the page wears paper; pick worn=True, story theme back=True" \
  "the page wears modern-dark; pick worn=True, story theme back=True" "$SCRATCH/theme-verdict-lies.log"
judged "fails when the line's values disagree with its own verdict" \
  1 "wears 'modern-dark', not the 'paper' it wore at boot" "$SCRATCH/theme-verdict-lies.log"

with_line_changed "story theme back=True" "story theme back=not judged, the page booted in a remembered pick" "$SCRATCH/theme-not-judged.log"
judged "fails when the page booted in a remembered pick and nothing was judged" \
  1 "did not put the story's own theme back" "$SCRATCH/theme-not-judged.log"

without "play theme: at boot the page wore " "$SCRATCH/no-theme.log"
judged "fails when Story Default was never picked after another theme" \
  1 "Story Default was never picked after another theme" "$SCRATCH/no-theme.log"

# The defect David reported on 2026-12-08: the pick stayed on the page.
with_line_changed "the page wears paper; pick worn=True, story theme back=True" \
  "the page wears modern-dark; pick worn=True, story theme back=False" "$SCRATCH/theme-stuck.log"
judged "fails when the pick stayed on the page after Story Default" \
  1 "did not put the story's own theme back" "$SCRATCH/theme-stuck.log"

with_line_changed "the page wore modern-dark → story default again, the page wears paper; pick worn=True" \
  "the page wore paper → story default again, the page wears paper; pick worn=False" "$SCRATCH/pick-not-worn.log"
judged "fails when the pick itself never reached the page" \
  1 "did not put the story's own theme back" "$SCRATCH/pick-not-worn.log"

# ── A played turn, on the real Play page ────────────────────────────────────

judged "passes a run whose typed command made the transcript grow" \
  0 "passed — play turn: typed \"look\" and pressed Enter in the Play page's input; transcript 412 → 655 character(s)" "$GOOD"

without "play turn: " "$SCRATCH/no-turn.log"
judged "fails when no command was typed into the Play page" \
  1 "no command was typed into the real Play page" "$SCRATCH/no-turn.log"

# The verdict says it grew, the lengths say otherwise.
with_line_changed "transcript 412 → 655 character(s)" "transcript 412 → 412 character(s)" "$SCRATCH/turn-verdict-lies.log"
judged "fails when the turn's lengths disagree with its own verdict" \
  1 "did not grow after the typed command (412 → 412 character(s))" "$SCRATCH/turn-verdict-lies.log"

with_line_changed "transcript 412 → 655 character(s)" "transcript 412 → 398 character(s)" "$SCRATCH/turn-shrank.log"
judged "fails when the transcript is shorter after the command" \
  1 "did not grow after the typed command (412 → 398 character(s))" "$SCRATCH/turn-shrank.log"

# The page answered nothing: the command never reached the engine.
with_line_changed "transcript 412 → 655 character(s), the page answered \"> look Orchard Rows of old apple trees run down to the wall. …\", grew=True, input emptied=True" \
  "transcript 412 → 412 character(s), the page answered \"\", grew=False, input emptied=False" "$SCRATCH/turn-unanswered.log"
judged "fails when the page answered nothing" \
  1 "did not grow after the typed command" "$SCRATCH/turn-unanswered.log"

# Text arrived, and the input still holds the command: the page did not take it.
with_line_changed "grew=True, input emptied=True" "grew=True, input emptied=False" "$SCRATCH/turn-not-taken.log"
judged "fails when the input still holds the command" \
  1 "the command typed into the Play page was not taken" "$SCRATCH/turn-not-taken.log"

with_line_changed "play turn: typed \"look\" and pressed Enter in the Play page's input; transcript 412 → 655 character(s), the page answered \"> look Orchard Rows of old apple trees run down to the wall. …\", grew=True, input emptied=True" \
  "play turn: FAILED — the Play page has no command input that accepts typing" "$SCRATCH/turn-failed.log"
judged "fails when the probe says no turn could be played" \
  1 "no turn could be played on the real Play page" "$SCRATCH/turn-failed.log"

# ── The editor's indentation, in the real text layout (AC-12 correction C-6) ─

judged "passes a run whose indent level drew as wide as four characters" \
  0 "passed — editor indent: line 9, one 2-space level draws 31.2 px" "$GOOD"

without "editor indent: " "$SCRATCH/no-indent.log"
judged "fails when no indented line was measured" \
  1 "no indented line of the story was measured" "$SCRATCH/no-indent.log"

# What two spaces draw with no widening: half of four characters.
with_line_changed "level draws 31.2 px, four characters (“east”) draw 31.2 px, font Courier; level as wide as four characters=True" \
  "level draws 15.6 px, four characters (“east”) draw 31.2 px, font Courier; level as wide as four characters=False" "$SCRATCH/indent-narrow.log"
judged "fails when a level drew as narrow as its two spaces" \
  1 "did not draw an indent level as wide as four characters" "$SCRATCH/indent-narrow.log"

# A layout that gave a run of spaces no width at all.
with_line_changed "level draws 31.2 px, four characters (“east”) draw 31.2 px, font Courier; level as wide as four characters=True" \
  "level draws 0 px, four characters (“east”) draw 31.2 px, font Courier; level as wide as four characters=False" "$SCRATCH/indent-none.log"
judged "fails when a level drew no width" \
  1 "did not draw an indent level as wide as four characters" "$SCRATCH/indent-none.log"

with_line_changed "editor indent: line 9, one 2-space level draws 31.2 px, four characters (“east”) draw 31.2 px, font Courier; level as wide as four characters=True" \
  "editor indent: the story has no indented line to measure" "$SCRATCH/indent-nothing.log"
judged "fails when the story had nothing indented to measure" \
  1 "no indented line of the story was measured" "$SCRATCH/indent-nothing.log"

# ── The bundled font families, on the real font manager (AC-12 round 1, C-7) ─

judged "passes a run whose bundled families all drew in their own face" \
  0 "passed — fonts: bundled 5 of 5 drawn in their own face at one width" "$GOOD"

without "fonts: bundled " "$SCRATCH/no-fonts.log"
judged "fails when the bundled families were never resolved" \
  1 "the bundled font families were never resolved on the real font manager" "$SCRATCH/no-fonts.log"

# A chain that asks for a name its files do not carry: the family falls back to
# the system's fixed-pitch face, and the menu item looks like it works.
with_line_changed "bundled 5 of 5 drawn in their own face at one width (Courier Prime, iA Writer Mono S, IBM Plex Mono, Atkinson Hyperlegible Mono, Fira Code); Fira Code" \
  "bundled 4 of 5 drawn in their own face at one width (Courier Prime, IBM Plex Mono, Atkinson Hyperlegible Mono, Fira Code); iA Writer Mono drew in Menlo (iiii 31.3 px, MMMM 31.3 px); Fira Code" "$SCRATCH/font-fallback-counted.log"
with_line_changed "all in their own face=True" "all in their own face=False" "$SCRATCH/font-fallback.log"
judged "fails when a bundled family fell back to another face" \
  1 "a bundled font family did not draw in its own face" "$SCRATCH/font-fallback.log"

# The count says four and the verdict still says all: the verdict is not taken alone.
judged "fails when the line's count disagrees with its own verdict" \
  1 "only 4 of 5 bundled font families drew in their own face" "$SCRATCH/font-fallback-counted.log"

with_line_changed "bundled 5 of 5 drawn" "bundled 0 of 0 drawn" "$SCRATCH/font-none.log"
judged "fails when there was no bundled family to resolve" \
  1 "only 0 of 0 bundled font families drew in their own face" "$SCRATCH/font-none.log"

# What Fira Code as upstream ships it does: the arrow becomes other glyphs.
with_line_changed "Fira Code ligatures off=True" "Fira Code ligatures off=False" "$SCRATCH/font-ligatures.log"
judged "fails when Fira Code joins the arrow's characters" \
  1 "Fira Code still joins characters into ligatures" "$SCRATCH/font-ligatures.log"

# The check's own controls: a judgement that calls the misnamed chain sound, or
# cannot resolve the proportional face it is meant to refuse, proves nothing.
with_line_changed "a misnamed chain drew in Menlo (iiii 31.3 px, MMMM 31.3 px), caught=True" \
  "a misnamed chain drew in Fira Code (iiii 31.3 px, MMMM 31.3 px), caught=False" "$SCRATCH/font-control-missed.log"
judged "fails when the font check called a misnamed chain sound" \
  1 "the font check did not catch its own controls" "$SCRATCH/font-control-missed.log"

with_line_changed "Inter drew in Inter (iiii 12.6 px, MMMM 43.2 px), caught=True" \
  "Inter drew in Inter (iiii 31.3 px, MMMM 31.3 px), caught=False" "$SCRATCH/font-control-width.log"
judged "fails when the font check called a proportional face one width" \
  1 "the font check did not catch its own controls" "$SCRATCH/font-control-width.log"

# Caught, but only because the control face was not there to measure.
with_line_changed "Inter drew in Inter (iiii 12.6 px, MMMM 43.2 px), caught=True" \
  "Inter has no face, caught=True" "$SCRATCH/font-control-absent.log"
judged "fails when the proportional control was never measured" \
  1 "the font check did not catch its own controls" "$SCRATCH/font-control-absent.log"

# ── The Test run log's tabs (AC-12 round 1, C-5) ────────────────────────────

judged "quotes the Test run log's tabs on a pass" \
  0 "passed — tests: test run log tabs: Lines [1 fails] | Story rules [16 pass]" "$GOOD"

without "tests: test run log tabs" "$SCRATCH/no-log-tabs.log"
judged "fails when the Test run log's tabs were never read" \
  1 "never reads the Test run log's tabs" "$SCRATCH/no-log-tabs.log"

with_line_changed "test run log tabs: Lines" "test run log tabs: Rows" "$SCRATCH/log-tabs-no-lines.log"
judged "fails when the log's tabs do not start with Lines" \
  1 "does not show its categories as tabs after Lines" "$SCRATCH/log-tabs-no-lines.log"

# The log as it was before the correction: sections that fold.
with_line_changed "folding sections left: 0" "folding sections left: 6" "$SCRATCH/log-still-folds.log"
judged "fails when the log still draws folding sections" \
  1 "still draws a folding section" "$SCRATCH/log-still-folds.log"

with_line_changed "picked Writing: showing Writing; panes shown: Writing, that tab alone=True" \
  "picked Writing: showing Writing; panes shown: Lines, Writing, that tab alone=False" "$SCRATCH/log-two-panes.log"
judged "fails when a picked tab's pane showed beside another" \
  1 "did not show that tab's pane alone" "$SCRATCH/log-two-panes.log"

with_line_changed "picked Writing: showing Writing; panes shown: Writing, that tab alone=True" \
  "picked Writing: showing Lines; panes shown: Lines, that tab alone=False" "$SCRATCH/log-pick-ignored.log"
judged "fails when picking a tab left the lines showing" \
  1 "did not show that tab's pane alone" "$SCRATCH/log-pick-ignored.log"

with_line_changed "picked Lines again: showing Lines; panes shown: Lines, Lines alone=True" \
  "picked Lines again: showing Writing; panes shown: Writing, Lines alone=False" "$SCRATCH/log-lines-not-back.log"
judged "fails when picking Lines again did not bring the lines back" \
  1 "did not show the lines alone" "$SCRATCH/log-lines-not-back.log"

# The strip as David read it on 2026-12-11: a tab to a row once the group is
# narrow, though one row in a window wide enough to hold them.
with_line_changed "one row=True, in a strip 120 px wide=True" "one row=True, in a strip 120 px wide=False" "$SCRATCH/log-tabs-wrap-narrow.log"
judged "fails when the log's tabs wrap in a narrow strip" \
  1 "the Test run log's tabs are not one row at any width" "$SCRATCH/log-tabs-wrap-narrow.log"

with_line_changed "one row=True, in a strip 120 px wide=True" "one row=False, in a strip 120 px wide=False" "$SCRATCH/log-tabs-wrap.log"
judged "fails when the log's tabs are not one row" \
  1 "the Test run log's tabs are not one row at any width" "$SCRATCH/log-tabs-wrap.log"

with_line_changed "; each a title and a state=True; one row" "; one row" "$SCRATCH/log-tabs-row-unread.log"
judged "fails when nothing says each tab is a title and a state" \
  1 "a tab of the Test run log is not a title and its state" "$SCRATCH/log-tabs-row-unread.log"

# A tab drawn as its title alone again, or with something more than its state.
with_line_changed "each a title and a state=True" "each a title and a state=False" "$SCRATCH/log-tabs-no-state.log"
judged "fails when a tab is not a title and its state" \
  1 "a tab of the Test run log is not a title and its state" "$SCRATCH/log-tabs-no-state.log"

# A pane that opens with the counts line again.
with_line_changed "counts lines left: 0" "counts lines left: 3" "$SCRATCH/log-panes-repeat-counts.log"
judged "fails when a pane repeats the counts its cell says" \
  1 "repeats the counts its cell already says" "$SCRATCH/log-panes-repeat-counts.log"

# The Lines cell, with a line failing, saying something other than how many fail.
with_line_changed "1 fails" "3 pass" "$SCRATCH/log-lines-cell-pass.log"
judged "fails when the Lines cell does not say how many lines fail" \
  1 "does not say how many lines fail" "$SCRATCH/log-lines-cell-pass.log"

with_line_changed "showing Lines; panes shown: Lines; picked Writing" "showing Lines; panes shown: Lines, Writing; picked Writing" "$SCRATCH/log-arrived-two.log"
judged "fails when the log arrived showing two panes" \
  1 "did not arrive showing one tab's pane alone" "$SCRATCH/log-arrived-two.log"

with_line_changed "showing Lines; panes shown: Lines; picked Writing" "showing none; panes shown: ; picked Writing" "$SCRATCH/log-arrived-none.log"
judged "fails when the log arrived with no tab selected" \
  1 "did not arrive showing one tab's pane alone" "$SCRATCH/log-arrived-none.log"

# A line failed and the log opened on another tab, leaving the failure behind a click.
with_line_changed "showing Lines; panes shown: Lines; picked Writing" "showing Coverage; panes shown: Coverage; picked Writing" "$SCRATCH/log-arrived-elsewhere.log"
judged "fails when a line failed and the log did not open on Lines" \
  1 "opened on 'Coverage', not on Lines" "$SCRATCH/log-arrived-elsewhere.log"

# The defect a redraw-per-snapshot log would have: the pick lasts until the page posts again.
with_line_changed "after a new snapshot (drawn=True, switch put back=True): showing Writing; panes shown: Writing, still that tab alone=True" \
  "after a new snapshot (drawn=True, switch put back=True): showing Lines; panes shown: Lines, still that tab alone=False" "$SCRATCH/log-pick-lost.log"
judged "fails when a new snapshot took the log off the picked tab" \
  1 "a new snapshot took the Test run log off the tab the author picked" "$SCRATCH/log-pick-lost.log"

with_line_changed "(drawn=True, switch put back=True)" "(drawn=False, switch put back=True)" "$SCRATCH/log-no-snapshot.log"
judged "fails when no new snapshot was drawn after the pick" \
  1 "no new snapshot was drawn after a tab was picked" "$SCRATCH/log-no-snapshot.log"

# ── A span link clicked in the log ───────────────────────────────────────────

without "span click: " "$SCRATCH/no-span.log"
judged "fails when no span link was clicked in the log" \
  1 "clicks no span link in the Test run log" "$SCRATCH/no-span.log"

with_line_changed "its pane shown=True" "its pane shown=False" "$SCRATCH/span-hidden.log"
judged "fails when the span link clicked was in a hidden pane" \
  1 "was not in a pane that was showing" "$SCRATCH/span-hidden.log"

with_line_changed "orchard.story:41 (revealed)" "orchard.story:1 (NOT revealed — wanted 41)" "$SCRATCH/span-not-revealed.log"
judged "fails when the span link did not open the editor on its line" \
  1 "did not open the editor on its line" "$SCRATCH/span-not-revealed.log"

# ── The Tests tab and the Test run log (ADR-411 AC-3, AC-4) ─────────────────

judged "quotes the Cards title of the picked line on a pass" \
  0 'passed — tests: picked line 4 of 4 (wait), settled=True; Cards title "Cards (wait)"' "$GOOD"

judged "quotes the Test run log's verdict on a pass" \
  0 'passed — tests: test run log: tone fail, as the strip says=True, verdict texts drawn in the page: 0, 1 line row(s)' "$GOOD"

without "  tests: " "$SCRATCH/no-tests.log"
judged "fails when the Tests probe never ran, even with the game error listed" \
  1 "never showed its Lines and Cards tabs" "$SCRATCH/no-tests.log"

with_line_changed "tests: picked line 4 of 4 (wait), settled=True" \
  "tests: FAILED — the Lines tab lists 1 line(s); picking a line other than the first needs two" "$SCRATCH/tests-failed.log"
judged "fails when the story has one line and the probe says so" \
  1 "the Tests probe could not do its work" "$SCRATCH/tests-failed.log"

with_line_changed "run column elements in the Tests page: 0" "run column elements in the Tests page: 3" "$SCRATCH/run-column.log"
judged "fails when the Tests page still holds a run column" \
  1 "still holds a run column" "$SCRATCH/run-column.log"

with_line_changed "Lines tab clicked: showing lines, cards pane hidden=true" "Lines tab clicked: showing cards, cards pane hidden=false" "$SCRATCH/lines-not-shown.log"
judged "fails when the Lines tab never came forward for its click" \
  1 "the Lines tab did not come forward when it was clicked" "$SCRATCH/lines-not-shown.log"

without "tests: Lines tab clicked" "$SCRATCH/no-lines-line.log"
judged "fails when the log never reads the Lines tab back" \
  1 "the Lines tab did not come forward when it was clicked" "$SCRATCH/no-lines-line.log"

without "tests: picked line" "$SCRATCH/no-pick.log"
judged "fails when no line was picked in Lines" \
  1 "picks no line in the Lines tab" "$SCRATCH/no-pick.log"

with_line_changed "(wait), settled=True" "(wait), settled=False" "$SCRATCH/not-settled.log"
judged "fails when the picked line never finished loading" \
  1 "never finished loading" "$SCRATCH/not-settled.log"

with_line_changed 'Cards title "Cards (wait)", names the picked line=True' 'Cards title "Cards (main line)", names the picked line=False' "$SCRATCH/still-main.log"
judged "fails when the Cards tab still names the main line" \
  1 "still names the main line" "$SCRATCH/still-main.log"

with_line_changed 'Cards title "Cards (wait)", names the picked line=True' 'Cards title "Cards (east)", names the picked line=False' "$SCRATCH/other-line.log"
judged "fails when the Cards title names a line that was not the one picked" \
  1 "did not show its cards under a title naming it" "$SCRATCH/other-line.log"

with_line_changed "showing cards, 17 card(s) shown" "showing lines, 17 card(s) shown" "$SCRATCH/still-lines.log"
judged "fails when picking a line left the Lines tab showing" \
  1 "did not show its cards under a title naming it" "$SCRATCH/still-lines.log"

with_line_changed "showing cards, 17 card(s) shown" "showing cards, 0 card(s) shown" "$SCRATCH/no-cards.log"
judged "fails when the picked line shows no cards" \
  1 "shows no cards" "$SCRATCH/no-cards.log"

# The visit that binds the picked line's own cards. The stalled one is the
# trace the app wrote on 2026-12-06 before the driver's wait was fixed: the
# title and the tab had already changed, and the visit had bound nothing.
with_line_changed "boot line orcwait1: ok" "boot line orcwait1: no opening in 15s" "$SCRATCH/visit-stalled.log"
judged "fails when the picked line's visit stalled waiting for the opening" \
  1 "the visit to the line picked in Lines did not finish" "$SCRATCH/visit-stalled.log"

with_line_changed "boot line orcwait1: ok" 'boot line orcwait1: step "wait" never landed' "$SCRATCH/visit-step.log"
judged "fails when a step of the picked line's visit never landed" \
  1 "the visit to the line picked in Lines did not finish" "$SCRATCH/visit-step.log"

with_line_changed "visit ended: driver: boot line orcwait1: ok" "visit ended: <no trace>" "$SCRATCH/visit-no-trace.log"
judged "fails when the driver said nothing about the picked line's visit" \
  1 "the visit to the line picked in Lines did not finish" "$SCRATCH/visit-no-trace.log"

without "the picked line's visit ended" "$SCRATCH/visit-unsaid.log"
judged "fails when the log does not say how the picked line's visit ended" \
  1 "does not say how the visit to the line picked in Lines ended" "$SCRATCH/visit-unsaid.log"

with_line_changed "boot line orcwait1: ok" "boot line orcwait1: ended during its prefix" "$SCRATCH/visit-ended.log"
judged "passes a picked line whose visit reached the story's ending" \
  0 "passed — tests: picked line 4 of 4 (wait)" "$SCRATCH/visit-ended.log"

with_line_changed "boot line orccomb1: ok" "boot line orccomb1: no restart fence in 15s" "$SCRATCH/row-visit-stalled.log"
judged "fails when the visit a log row asked for did not finish" \
  1 "the visit to the line whose row was clicked in the Test run log did not finish" "$SCRATCH/row-visit-stalled.log"

# A line whose own cards reach the story's ending ends its visit there, and that is a finished visit.
with_line_changed "boot line orccomb1: ok" "boot line orccomb1: ended on its own cards" "$SCRATCH/row-visit-ended.log"
judged "passes a clicked row whose line's visit ended on its own cards" \
  0 "passed — tests: picked line 4 of 4 (wait)" "$SCRATCH/row-visit-ended.log"

without "tests: run from the strip" "$SCRATCH/no-run.log"
judged "fails when no run was started from the strip" \
  1 "starts no run from the report group's strip" "$SCRATCH/no-run.log"

with_line_changed "started=True, button read" "started=False, button read" "$SCRATCH/not-started.log"
judged "fails when the strip's Run button started nothing" \
  1 "did not start a run with Play selected" "$SCRATCH/not-started.log"

with_line_changed "started=True, button read Running=True" "started=True, button read Running=False" "$SCRATCH/never-running.log"
judged "fails when the strip's button never read Running during the run" \
  1 "never read Running while the run was in flight" "$SCRATCH/never-running.log"

with_line_changed "run from the strip with Play selected" "run from the strip with Tests selected" "$SCRATCH/from-tests.log"
judged "fails when the run was started with the Tests tab selected" \
  1 "did not start a run with Play selected" "$SCRATCH/from-tests.log"

with_line_changed "run finished=True, work tab still Play" "run finished=False, work tab still Play" "$SCRATCH/unfinished.log"
judged "fails when the run never finished" \
  1 "did not finish with Play still selected" "$SCRATCH/unfinished.log"

with_line_changed "run finished=True, work tab still Play" "run finished=True, work tab still Tests" "$SCRATCH/moved-tab.log"
judged "fails when the run moved the author to the Tests tab" \
  1 "did not finish with Play still selected" "$SCRATCH/moved-tab.log"

with_line_changed 'strip verdict "✗ 1 of 4 lines fails", button Run' 'strip verdict "", button Run' "$SCRATCH/no-strip-verdict.log"
judged "fails when the strip shows no verdict after the run" \
  1 "the strip shows no verdict" "$SCRATCH/no-strip-verdict.log"

without "tests: test run log:" "$SCRATCH/no-log-line.log"
judged "fails when nothing was read back from the Test run log's page" \
  1 "reads nothing back from the Test run log's page" "$SCRATCH/no-log-line.log"

with_line_changed 'test run log: tone fail, as the strip says=True, verdict texts drawn in the page: 0, 1 line row(s)' \
  'test run log: tone none, as the strip says=False, verdict texts drawn in the page: 0, 0 line row(s)' "$SCRATCH/blank-log.log"
judged "fails when the Test run log's page drew nothing" \
  1 "does not carry the verdict the strip words" "$SCRATCH/blank-log.log"

with_line_changed '1 line row(s), tabs' '0 line row(s), tabs' "$SCRATCH/no-rows.log"
judged "fails when a line failed and the Test run log drew no row for it" \
  1 "drew no row for the failing line" "$SCRATCH/no-rows.log"

# The page drawing a run that passed while the strip says one failed.
with_line_changed 'tone fail, as the strip says=True' 'tone pass, as the strip says=False' "$SCRATCH/disagree.log"
judged "fails when the log's page and the strip carry different verdicts" \
  1 "does not carry the verdict the strip words" "$SCRATCH/disagree.log"

# The verdict's words drawn in the page again, under the strip that says them.
with_line_changed 'verdict texts drawn in the page: 0,' 'verdict texts drawn in the page: 1,' "$SCRATCH/verdict-twice.log"
judged "fails when the page repeats the verdict the strip says" \
  1 "repeats the verdict the strip already says" "$SCRATCH/verdict-twice.log"

# ── What the author does in the log, and the run's reset ────────────────────

without "tests: log row clicked" "$SCRATCH/no-row.log"
judged "fails when no row was clicked in the Test run log" \
  1 "clicks no row in the Test run log" "$SCRATCH/no-row.log"

with_line_changed "Tests came forward=True, settled=True" "Tests came forward=False, settled=True" "$SCRATCH/row-no-tests.log"
judged "fails when a row's click left the Tests tab behind" \
  1 "did not show that line's cards in the Tests tab" "$SCRATCH/row-no-tests.log"

with_line_changed 'Cards title "Cards (take honeycomb)", names that line=True, changed from "Cards (wait)"=True' \
  'Cards title "Cards (wait)", names that line=False, changed from "Cards (wait)"=False' "$SCRATCH/row-no-change.log"
judged "fails when a row's click left the Cards tab on the line it was showing" \
  1 "did not show that line's cards in the Tests tab" "$SCRATCH/row-no-change.log"

without "tests: failures only switched in the log" "$SCRATCH/no-switch.log"
judged "fails when the log's switch was never moved" \
  1 "never moves the Test run log's 'failures only' switch" "$SCRATCH/no-switch.log"

with_line_changed "Lines narrowed=True, 1 of 4 line(s) listed" "Lines narrowed=False, 4 of 4 line(s) listed" "$SCRATCH/not-narrowed.log"
judged "fails when the log's switch did not narrow the Lines tab" \
  1 "did not narrow the Lines tab and widen it again" "$SCRATCH/not-narrowed.log"

with_line_changed "off again: widened=True, 4 line(s) listed, as before=True" "off again: widened=True, 0 line(s) listed, as before=False" "$SCRATCH/not-widened.log"
judged "fails when switching it off did not bring the lines back" \
  1 "did not narrow the Lines tab and widen it again" "$SCRATCH/not-widened.log"

without "tests: a build reset the run" "$SCRATCH/no-build.log"
judged "fails when no build was made to reset the run" \
  1 "never builds to reset the run" "$SCRATCH/no-build.log"

with_line_changed "build Built, new Tests page=True" "build StoppedAtCheck, new Tests page=False" "$SCRATCH/build-stopped.log"
judged "fails when the build that resets the run stopped at its check" \
  1 "did not end as a clean build does" "$SCRATCH/build-stopped.log"

with_line_changed "handed a last run=false" "handed a last run=true" "$SCRATCH/build-handed-run.log"
judged "fails when the page the build loaded was handed the last run" \
  1 "did not end as a clean build does" "$SCRATCH/build-handed-run.log"

with_line_changed "work tab moved=False" "work tab moved=True" "$SCRATCH/build-moved-tab.log"
judged "fails when the build moved the work tab" \
  1 "did not end as a clean build does" "$SCRATCH/build-moved-tab.log"

with_line_changed "work tab moved=False, report group folded" "work tab moved=False, report group open on Problems" "$SCRATCH/build-group-open.log"
judged "fails when a clean build left the report group open" \
  1 "did not end as a clean build does" "$SCRATCH/build-group-open.log"

without "tests: run reset" "$SCRATCH/no-reset.log"
judged "fails when the run was never reset" \
  1 "never resets the run" "$SCRATCH/no-reset.log"

with_line_changed "page answered reset; strip emptied=True" "page answered unavailable; strip emptied=False" "$SCRATCH/reset-unavailable.log"
judged "fails when the page offers no reset" \
  1 "left part of the run behind" "$SCRATCH/reset-unavailable.log"

with_line_changed 'strip emptied=True, strip verdict ""' 'strip emptied=False, strip verdict "✓ All 4 lines pass"' "$SCRATCH/reset-strip.log"
judged "fails when the reset left the verdict on the strip" \
  1 "left part of the run behind" "$SCRATCH/reset-strip.log"

with_line_changed 'the log says "not run yet" with 0 tab(s)' 'the log says "none" with 4 tab(s)' "$SCRATCH/reset-log.log"
judged "fails when the reset left the run in the log" \
  1 "left part of the run behind" "$SCRATCH/reset-log.log"

with_line_changed 'and 0 line row(s) left' 'and 1 line row(s) left' "$SCRATCH/reset-log-row.log"
judged "fails when the reset left the failing line's row in the log" \
  1 "left part of the run behind" "$SCRATCH/reset-log-row.log"

with_line_changed "Lines tinted before=5 after=0" "Lines tinted before=5 after=5" "$SCRATCH/reset-tint.log"
judged "fails when the reset left the colours on Lines" \
  1 "left part of the run behind" "$SCRATCH/reset-tint.log"

with_line_changed "saved last run before=True after=False" "saved last run before=True after=True" "$SCRATCH/reset-saved.log"
judged "fails when the reset left the saved last run" \
  1 "left part of the run behind" "$SCRATCH/reset-saved.log"

with_line_changed "Lines tinted before=5 after=0" "Lines tinted before=0 after=0" "$SCRATCH/reset-vacuous.log"
judged "fails when there was no run for the reset to empty" \
  1 "had nothing to empty" "$SCRATCH/reset-vacuous.log"

# ── A phrase renamed, with its test claims (ADR-415 criteria 21, 22, 24) ────

readonly COMPILER_SAYS='`present` is a reserved channel key — author it as an entity `phrase present:` block, never as a standalone phrase. This one is still valve-turns.'

judged "quotes the rename on a pass" \
  0 "passed — phrase rename: valve-turns → valve-turns-renamed: went through=True on try 1" "$GOOD"

without "phrase rename: " "$SCRATCH/no-rename.log"
judged "fails when no phrase was renamed with the real Testing page" \
  1 "renames no phrase with the real Testing page loaded" "$SCRATCH/no-rename.log"

with_line_changed "phrase rename: valve-turns → valve-turns-renamed: went through=True on try 1; 2 place(s) renamed in the editor=True, source files on disk unchanged=True; 1 claim(s) on disk, renamed=True, renamed when the page answered=True, nothing else in the tree changed=True" \
  "phrase rename: FAILED — no test card claims an emitted phrase of this story" "$SCRATCH/rename-failed.log"
judged "fails when the rename probe says it could not do its work" \
  1 "the rename probe could not do its work" "$SCRATCH/rename-failed.log"

# The Testing page stayed busy through every try.
with_line_changed "went through=True on try 1" "went through=False on try 60" "$SCRATCH/rename-not-through.log"
judged "fails when the rename did not go through" \
  1 "the rename did not go through" "$SCRATCH/rename-not-through.log"

with_line_changed "renamed in the editor=True" "renamed in the editor=False" "$SCRATCH/rename-editor.log"
judged "fails when the rename did not change every place in the editor" \
  1 "did not change every place in the editor and leave the source files on disk alone" "$SCRATCH/rename-editor.log"

# A rename that saved a file: ADR-415 D6 says nothing is saved.
with_line_changed "source files on disk unchanged=True; 1 claim(s)" "source files on disk unchanged=False; 1 claim(s)" "$SCRATCH/rename-saved.log"
judged "fails when the rename changed a source file on disk" \
  1 "did not change every place in the editor and leave the source files on disk alone" "$SCRATCH/rename-saved.log"

# The verdict says renamed, and there was no claim: the count is not taken on the verdict's word.
with_line_changed "1 claim(s) on disk, renamed=True" "0 claim(s) on disk, renamed=True" "$SCRATCH/rename-no-claim.log"
judged "fails when no card claimed the renamed phrase" \
  1 "no test card claimed the renamed phrase (0 claim(s))" "$SCRATCH/rename-no-claim.log"

with_line_changed "claim(s) on disk, renamed=True" "claim(s) on disk, renamed=False" "$SCRATCH/rename-claim-left.log"
judged "fails when the claim on disk still names the old phrase" \
  1 "the Testing page did not rename the claim on disk" "$SCRATCH/rename-claim-left.log"

# The page answering before its tree write: the shell would check a story whose tests are not yet renamed.
with_line_changed "renamed when the page answered=True" "renamed when the page answered=False" "$SCRATCH/rename-answer-first.log"
judged "fails when the page answered before its renamed tree was on disk" \
  1 "answered before its renamed tree was on disk" "$SCRATCH/rename-answer-first.log"

with_line_changed "nothing else in the tree changed=True" "nothing else in the tree changed=False" "$SCRATCH/rename-tree-more.log"
judged "fails when the rename changed more of the tree than the claim" \
  1 "changed more of the test tree than the claim" "$SCRATCH/rename-tree-more.log"

without "phrase rename: a card recorded through the page after it" "$SCRATCH/rename-no-undo.log"
judged "fails when the rename was never undone" \
  1 "never undoes the rename" "$SCRATCH/rename-no-undo.log"

with_line_changed "a card recorded through the page after it=True" "a card recorded through the page after it=False" "$SCRATCH/rename-no-card.log"
judged "fails when no card was recorded between the rename and the undo" \
  1 "no card was recorded through the Testing page between the rename and its undo" "$SCRATCH/rename-no-card.log"

with_line_changed "the editor as before the rename=True" "the editor as before the rename=False" "$SCRATCH/rename-undo-editor.log"
judged "fails when one undo did not put the editor back" \
  1 "one undo did not put the editor back as it was before the rename" "$SCRATCH/rename-undo-editor.log"

# The defect issue 959 was filed for: the source undone and the tests still naming the new phrase.
with_line_changed "claims on disk back=True" "claims on disk back=False" "$SCRATCH/rename-undo-claims.log"
judged "fails when the undo left the claim naming the new phrase" \
  1 "the undo did not rename the claim back on disk" "$SCRATCH/rename-undo-claims.log"

with_line_changed "the recorded card and the rest of the tree as they were=True" "the recorded card and the rest of the tree as they were=False" "$SCRATCH/rename-undo-card.log"
judged "fails when the undo changed the card recorded after the rename" \
  1 "the undo changed the card recorded after the rename" "$SCRATCH/rename-undo-card.log"

with_line_changed "as they were=True, source files on disk unchanged=True" "as they were=True, source files on disk unchanged=False" "$SCRATCH/rename-undo-saved.log"
judged "fails when the undo changed a source file on disk" \
  1 "the rename or its undo changed a source file on disk" "$SCRATCH/rename-undo-saved.log"

# A build between the rename and the undo loads a new page from disk: the tree
# then reads as before whatever the first page held.
with_line_changed "source files on disk unchanged=True, the Testing page not loaded again=True" \
  "source files on disk unchanged=True, the Testing page not loaded again=False" "$SCRATCH/rename-undo-reloaded.log"
judged "fails when the Testing page was loaded again before the undo" \
  1 "the Testing page was loaded again between the rename and its undo" "$SCRATCH/rename-undo-reloaded.log"

with_line_changed "story checks clean=True, the Testing page not loaded again=True" \
  "story checks clean=True, the Testing page not loaded again=False" "$SCRATCH/rename-refusal-reloaded.log"
judged "fails when the Testing page was loaded again during the refused rename" \
  1 "the Testing page was loaded again during the refused rename" "$SCRATCH/rename-refusal-reloaded.log"

without 'phrase rename: to "' "$SCRATCH/rename-no-refusal.log"
judged "fails when no name the compiler refuses was tried" \
  1 "never tries a name the compiler refuses" "$SCRATCH/rename-no-refusal.log"

with_line_changed "a name the compiler refuses: refused=True" "a name the compiler refuses: refused=False" "$SCRATCH/rename-refusal-through.log"
judged "fails when a name the compiler refuses went through" \
  1 "a rename to a name the compiler refuses went through" "$SCRATCH/rename-refusal-through.log"

with_line_changed "refused=True, the editor as before=True, the tree as before=True" "refused=True, the editor as before=False, the tree as before=True" "$SCRATCH/rename-refusal-editor.log"
judged "fails when a refused rename left its text in the editor" \
  1 "did not leave the editor, the test tree and the disk as they were" "$SCRATCH/rename-refusal-editor.log"

with_line_changed "refused=True, the editor as before=True, the tree as before=True" "refused=True, the editor as before=True, the tree as before=False" "$SCRATCH/rename-refusal-tree.log"
judged "fails when a refused rename left the claim renamed" \
  1 "did not leave the editor, the test tree and the disk as they were" "$SCRATCH/rename-refusal-tree.log"

with_line_changed "story checks clean=True" "story checks clean=False" "$SCRATCH/rename-refusal-unclean.log"
judged "fails when the story does not check clean after a refused rename" \
  1 "did not leave the editor, the test tree and the disk as they were" "$SCRATCH/rename-refusal-unclean.log"

with_line_changed "the grid says \"$COMPILER_SAYS\"" 'the grid says ""' "$SCRATCH/rename-grid-silent.log"
judged "fails when the grid says nothing about the refused name" \
  1 "the grid shows no message for the refused name" "$SCRATCH/rename-grid-silent.log"

with_line_changed "the grid says \"$COMPILER_SAYS\"" 'the grid says "This one is still valve-turns."' "$SCRATCH/rename-grid-no-reason.log"
judged "fails when the grid gives no reason for the refusal" \
  1 "the grid shows no message for the refused name" "$SCRATCH/rename-grid-no-reason.log"

with_line_changed "This one is still valve-turns." "This one is still present." "$SCRATCH/rename-grid-wrong-name.log"
judged "fails when the grid does not say which name the phrase still has" \
  1 "the grid does not say the phrase is still valve-turns" "$SCRATCH/rename-grid-wrong-name.log"

with_line_changed "the grid says \"$COMPILER_SAYS\"" 'the grid says "The story did not check clean with present as the name. This one is still valve-turns."' "$SCRATCH/rename-grid-shell-words.log"
judged "fails when the grid shows the shell's words and not the compiler's" \
  1 "the grid shows the shell's words for the refused name, not the compiler's" "$SCRATCH/rename-grid-shell-words.log"

judged "refuses a log that is not there, as misuse" \
  2 "no log at" "$SCRATCH/absent.log"

status=0
out="$(bash "$SCRIPT" --log 2>&1)" || status=$?
if [ "$status" = 2 ]; then pass "refuses --log with no file, as misuse"; else fail "refuses --log with no file, as misuse" "exit $status: $out"; fi

status=0
out="$(bash "$SCRIPT" --log "$GOOD" some-story 2>&1)" || status=$?
if [ "$status" = 2 ]; then pass "refuses --log together with a story folder"; else fail "refuses --log together with a story folder" "exit $status: $out"; fi

status=0
out="$(bash "$SCRIPT" --judge "$GOOD" 2>&1)" || status=$?
if [ "$status" = 2 ]; then pass "refuses a flag it does not know"; else fail "refuses a flag it does not know" "exit $status: $out"; fi

status=0
out="$(bash "$SCRIPT" --log "$GOOD" --timeout soon 2>&1)" || status=$?
if [ "$status" = 2 ]; then pass "refuses a timeout that is not whole seconds"; else fail "refuses a timeout that is not whole seconds" "exit $status: $out"; fi

# ── --plant: the failing line the judge needs, planted in a story copy ──────

readonly ORCHARD="$HERE/../../test-stories/orchard"
readonly PLANTED_TREE="orchard.tests/orccomb1.json"
readonly CLAIM_TREE="orchard.tests/orcmain1.json"

mkdir -p "$SCRATCH/plant"
cp -R "$ORCHARD" "$SCRATCH/plant/orchard"
# The precondition: the copy expects what the tracked story expects, so the change read back is the plant's.
if grep -qF -- '"Taken."' "$SCRATCH/plant/orchard/$PLANTED_TREE" && ! grep -qF -- 'planted to fail' "$SCRATCH/plant/orchard/$PLANTED_TREE"; then
  status=0
  out="$(bash "$SCRIPT" --plant "$SCRATCH/plant/orchard" 2>&1)" || status=$?
  if [ "$status" = 0 ] \
     && grep -qF -- '"a sentence the story never prints, planted to fail"' "$SCRATCH/plant/orchard/$PLANTED_TREE" \
     && ! grep -qF -- '"Taken."' "$SCRATCH/plant/orchard/$PLANTED_TREE"; then
    pass "--plant changes what the copy's take honeycomb line expects to a sentence the story never prints"
  else
    fail "--plant changes what the copy's take honeycomb line expects to a sentence the story never prints" "exit $status: $out"
  fi
  # The other plant: the "turn valve" card also claims its phrase was emitted, on
  # a line of its own before the claim it already had, and nothing else in that
  # file moved.
  if grep -qF -- '"emitted valve-turns",' "$SCRATCH/plant/orchard/$CLAIM_TREE" \
     && grep -vF -- '"emitted valve-turns",' "$SCRATCH/plant/orchard/$CLAIM_TREE" | cmp -s - "$ORCHARD/$CLAIM_TREE" \
     && [ "$(grep -nF -- '"emitted valve-turns",' "$SCRATCH/plant/orchard/$CLAIM_TREE" | cut -d: -f1)" \
          = "$(grep -nF -- '"the apple tree is laden"' "$ORCHARD/$CLAIM_TREE" | cut -d: -f1)" ]; then
    pass "--plant gives the copy's turn valve card the claim that its phrase was emitted, and changes nothing else in that file"
  else
    fail "--plant gives the copy's turn valve card the claim that its phrase was emitted, and changes nothing else in that file" \
      "$(diff "$ORCHARD/$CLAIM_TREE" "$SCRATCH/plant/orchard/$CLAIM_TREE" | head -5)"
  fi
  # Every other file of the copy is as the tracked story has it.
  if diff -r -x orccomb1.json -x orcmain1.json "$ORCHARD" "$SCRATCH/plant/orchard" >/dev/null; then
    pass "--plant leaves every other file of the copy alone"
  else
    fail "--plant leaves every other file of the copy alone" "$(diff -r -q -x orccomb1.json -x orcmain1.json "$ORCHARD" "$SCRATCH/plant/orchard" | head -3)"
  fi
else
  fail "--plant changes what the copy's take honeycomb line expects to a sentence the story never prints" "the orchard test story no longer expects \"Taken.\" in $PLANTED_TREE"
fi

# Planting twice finds nothing left to plant on, and says so.
status=0
out="$(bash "$SCRIPT" --plant "$SCRATCH/plant/orchard" 2>&1)" || status=$?
case "$status:$out" in
  2:*'nothing to plant the failing line on'*) pass "--plant refuses a copy whose line no longer expects Taken., as misuse" ;;
  *) fail "--plant refuses a copy whose line no longer expects Taken., as misuse" "exit $status: $out" ;;
esac

# A copy that already holds the emitted claim, with its failing line still to
# plant: the claim is not written twice.
cp "$ORCHARD/$PLANTED_TREE" "$SCRATCH/plant/orchard/$PLANTED_TREE"
status=0
out="$(bash "$SCRIPT" --plant "$SCRATCH/plant/orchard" 2>&1)" || status=$?
case "$status:$out" in
  2:*'already claims "emitted valve-turns"'*)
    if [ "$(grep -cF -- '"emitted valve-turns"' "$SCRATCH/plant/orchard/$CLAIM_TREE")" = 1 ]; then
      pass "--plant refuses a copy that already holds the emitted claim, and does not write it twice"
    else
      fail "--plant refuses a copy that already holds the emitted claim, and does not write it twice" "the claim is written more than once"
    fi ;;
  *) fail "--plant refuses a copy that already holds the emitted claim, and does not write it twice" "exit $status: $out" ;;
esac

# A copy whose turn valve card no longer claims the tree is laden has nowhere to put the claim.
mkdir -p "$SCRATCH/plant-no-anchor"
cp -R "$ORCHARD" "$SCRATCH/plant-no-anchor/orchard"
grep -vF -- '"the apple tree is laden"' "$ORCHARD/$CLAIM_TREE" > "$SCRATCH/plant-no-anchor/orchard/$CLAIM_TREE"
status=0
out="$(bash "$SCRIPT" --plant "$SCRATCH/plant-no-anchor/orchard" 2>&1)" || status=$?
case "$status:$out" in
  2:*'nothing to plant the emitted claim beside'*)
    if grep -qF -- 'emitted' "$SCRATCH/plant-no-anchor/orchard/$CLAIM_TREE"; then
      fail "--plant refuses a copy with no claim to plant the emitted claim beside, as misuse" "it wrote a claim anyway"
    else
      pass "--plant refuses a copy with no claim to plant the emitted claim beside, as misuse"
    fi ;;
  *) fail "--plant refuses a copy with no claim to plant the emitted claim beside, as misuse" "exit $status: $out" ;;
esac

# The tracked story is never the thing planted in, and is unchanged by the refusal.
before="$(cksum < "$ORCHARD/$PLANTED_TREE")"
status=0
out="$(bash "$SCRIPT" --plant "$ORCHARD" 2>&1)" || status=$?
case "$status:$out" in
  2:*'is a tracked story'*)
    if [ "$(cksum < "$ORCHARD/$PLANTED_TREE")" = "$before" ]; then pass "--plant refuses the tracked story and leaves it unchanged"
    else fail "--plant refuses the tracked story and leaves it unchanged" "the tracked tree file changed"; fi ;;
  *) fail "--plant refuses the tracked story and leaves it unchanged" "exit $status: $out" ;;
esac

# A story that is not orchard is left as it is: it must bring its own failing line.
mkdir -p "$SCRATCH/plant/other/other.tests"
printf '%s\n' '{"cards":[{"assertions":{"contains":["Taken."]}}]}' > "$SCRATCH/plant/other/other.tests/othmain1.json"
before="$(cksum < "$SCRATCH/plant/other/other.tests/othmain1.json")"
status=0
out="$(bash "$SCRIPT" --plant "$SCRATCH/plant/other" 2>&1)" || status=$?
if [ "$status" = 0 ] && [ "$(cksum < "$SCRATCH/plant/other/other.tests/othmain1.json")" = "$before" ]; then
  pass "--plant leaves a story that is not orchard as it is"
else
  fail "--plant leaves a story that is not orchard as it is" "exit $status: $out"
fi

status=0
out="$(bash "$SCRIPT" --plant "$SCRATCH/plant/orchard" --log "$GOOD" 2>&1)" || status=$?
if [ "$status" = 2 ]; then pass "refuses --plant together with --log"; else fail "refuses --plant together with --log" "exit $status: $out"; fi

# The run form names its toolchain by a launcher: bin/sharpee, or bin/sharpee.cmd
# on a win32 toolchain. A folder with neither, or with an empty .cmd, is no
# toolchain, and the run stops there, before anything is launched. The accepting
# half is a real run's to prove: it launches the app.
echo "the toolchain's launcher"
mkdir -p "$SCRATCH/tc-none/bin" "$SCRATCH/tc-empty-cmd/bin" "$SCRATCH/tc-story"
: > "$SCRATCH/tc-empty-cmd/bin/sharpee.cmd"
: > "$SCRATCH/tc-story/t.story"
for tc in tc-none tc-empty-cmd; do
  status=0
  out="$(DOTNET_ROOT="$SCRATCH" SHARPEE_IDE_TOOLCHAIN="$SCRATCH/$tc" bash "$SCRIPT" "$SCRATCH/tc-story" 2>&1)" || status=$?
  case "$status:$out" in
    2:*'no toolchain at'*) pass "the run refuses $tc (no launcher), as misuse" ;;
    *) fail "the run refuses $tc (no launcher), as misuse" "exit $status: $out" ;;
  esac
done

# linux/run-in-container-test.sh hands its stand-in launches the same passing
# log from a file. The two are one log: a line the judge comes to need is added
# to both, or that suite's launches are refused for a reason it is not testing.
echo "the shared passing log"
if cmp -s "$GOOD" "$HERE/test-fixtures/real-pages-passing-log.txt"; then
  pass "test-fixtures/real-pages-passing-log.txt is this suite's passing log, byte for byte"
else
  fail "test-fixtures/real-pages-passing-log.txt is this suite's passing log, byte for byte" "the two differ; copy this suite's good log over the file"
fi

printf '\n%d passed, %d failed\n' "$passed" "$failed"
[ "$failed" = 0 ]
