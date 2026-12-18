#!/usr/bin/env bash
# check-real-pages.sh — the one judge of what Chord Ava's REAL pages did in an
# `--app-exit-state` run (ADR-411 D12; AC-3, AC-4, AC-6).
#
# Purpose: the headless tests have no web engine, so the only check that runs
# the real pages is the app's own exit-state run, which drives them and logs
# what reached the window. Until this script nothing read that log. It passes
# a run only when the log shows all of these:
#   - THE GAME ERROR: ONE error listed in the report group's Game errors tab,
#     with the group open on that tab, AFTER the Play page itself threw.
#   - A PLAYED TURN: a command typed into the Play page's own input was taken,
#     and the page's transcript is longer after it than before.
#   - THE TESTS TAB AND THE TEST RUN LOG: the Testing page showed its Lines and
#     Cards tabs and no run column; a line other than the first was picked in
#     Lines, its cards showed under a Cards title naming it, and the page's
#     driver finished the visit that binds them; a run started
#     from the report group's strip with Play selected finished with Play
#     still selected; the Test run log's own page carried that run's verdict
#     and left its words to the strip; its categories were one row of cells,
#     each a title and its state, Lines first and saying how many lines fail,
#     and it opened on Lines; the failing line's row, clicked in the log,
#     showed that line's cards; the log's "failures only" switch narrowed
#     Lines and widened it again; and the page's reset emptied the strip, the
#     log, the colours on Lines and the saved last run together.
#   - A PHRASE RENAMED, WITH ITS TEST CLAIMS (ADR-415 criteria 21, 22, 24): a
#     phrase a test card claims was emitted was renamed in the editor with no
#     source file saved; the Testing page renamed the claim on disk before it
#     answered, and changed nothing else in the tree; with a card recorded
#     through the page after the rename, one undo put the editor and the claim
#     back and left the recorded card as it was; and a rename to a name the
#     compiler refuses left the editor, the tree and the disk as they were,
#     with the compiler's own message in the grid.
#
# Public interface:
#   check-real-pages.sh [<story-folder>] [--timeout SECONDS]
#       Run the checkout build's `--app-exit-state` on a scratch copy of the
#       story (default: test-stories/orchard, whose tree has more than one
#       line) with a failing line planted in the copy, and judge its log. This
#       opens the app's window for a minute or so. Needs DOTNET_ROOT and
#       SHARPEE_IDE_TOOLCHAIN in the environment (tools/ide/PaneHost/README.md).
#   check-real-pages.sh --log <shell-log.txt>
#       Judge a log a run already wrote. tools/ide/linux/run-in-container.sh
#       calls this form on its own run's log, so the Mac and the container are
#       judged by the same lines.
#   check-real-pages.sh --plant <story-copy>
#       Plant the failing line and the `emitted` claim in a COPY of the orchard
#       test story, and do nothing else. For a run made by hand or by another
#       script, whose log the --log form will judge: the copy is planted before
#       the app opens it.
#
#   Exit 0: the run passed; the Cards title, the Test run log's verdict and
#           the Game errors line are printed.
#   Exit 1: the log does not show it; the reason is on standard error.
#   Exit 2: the script was misused or could not run the app at all.
#
# THE STORY NEEDS TWO LINES. Picking a line other than the first is part of
# what is judged, so a story whose test tree is one line fails here by design.
#
# AND ONE OF THEM MUST FAIL, and not the last. The Test run log lists only the
# lines that need explaining, so a run in which every line passes has no row to
# click. The orchard copy gets a failing line planted (plant_failing_line); any
# other story must bring its own.
#
# AND A CARD MUST CLAIM A PHRASE WAS EMITTED, a phrase that a `phrase` line
# names. The rename is judged by what happens to that claim, and the name the
# compiler refuses is one it refuses on a `phrase` line. The orchard copy gets
# the claim planted (plant_emitted_claim); any other story must bring its own.
#
# THE LINES IT READS are written by ProbePlayErrorsAsync in
# tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs, by ProbePlayHeaderAsync in
# tools/ide/PaneHost/Shell/ShellWindow.PlayHeader.cs, by ProbePlayTurnAsync in
# tools/ide/PaneHost/Shell/ShellWindow.PlayTurn.cs, by ProbeIndentationAsync in
# tools/ide/PaneHost/Shell/ShellWindow.Indent.cs, by ReportBundledFonts in
# tools/ide/PaneHost/Shell/ShellWindow.Preferences.cs, by RunAppExitStateAsync in
# tools/ide/PaneHost/Shell/ShellWindow.axaml.cs (the span click), by ProbeTestsAsync
# and ProbeLogTabsAsync in tools/ide/PaneHost/Shell/ShellWindow.TestRun.cs and by
# ProbePhraseRenameAsync in tools/ide/PaneHost/Shell/ShellWindow.PhraseRenameProbe.cs.
# Change the wording there and here together; check-real-pages-test.sh holds a
# log of each kind.
#
# Owner context: tools/ide — the Avalonia desktop head's local gates.
set -uo pipefail

readonly IDE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly REPO_ROOT="$(cd -- "$IDE_DIR/../.." && pwd)"
readonly USAGE="usage: check-real-pages.sh [<story-folder>] [--timeout SECONDS] | check-real-pages.sh --log <shell-log.txt> | check-real-pages.sh --plant <story-copy>"

readonly THREW='game errors: the Play page threw'
readonly LISTED='game errors: 1 listed in the Game errors tab'
readonly OPEN_ON='report group open on Game errors'
readonly PROBE_FAILED='game errors: FAILED'
readonly DONE='app exit state: done'

readonly PLAY_THEME='play theme: at boot the page wore '
readonly PLAY_THEME_BACK='pick worn=True, story theme back=True'
readonly PLAY_TURN='play turn: typed '
readonly PLAY_TURN_FAILED='play turn: FAILED'
readonly PLAY_TURN_TAKEN=', grew=True, input emptied=True'
readonly EDITOR_INDENT='editor indent: line '
readonly EDITOR_INDENT_WIDE='level as wide as four characters=True'

readonly TESTS_FAILED='tests: FAILED'
readonly TESTS_TABS='tests: tabs Lines | Cards ('
readonly TESTS_NO_RUN_COLUMN='run column elements in the Tests page: 0'
readonly TESTS_LINES='tests: Lines tab clicked: '
readonly TESTS_PICKED='tests: picked line '
readonly TESTS_PICKED_VISIT="tests: the picked line's visit ended: "
readonly TESTS_ROW='tests: log row clicked ('
readonly TESTS_ROW_VISIT="tests: the row's line's visit ended: "
readonly TESTS_SWITCH='tests: failures only switched in the log ('
readonly TESTS_RESET='tests: run reset: '
readonly TESTS_BUILD='tests: a build reset the run: '
readonly TESTS_STARTED='tests: run from the strip with '
readonly TESTS_FINISHED='tests: run finished='
readonly TESTS_LOG='tests: test run log: tone '
readonly TESTS_LOG_TABS='tests: test run log tabs: '
readonly SPAN_CLICK='span click: '

readonly FONTS='fonts: bundled '

readonly RENAME_FAILED='phrase rename: FAILED'
readonly RENAME_WENT=': went through='
readonly RENAME_UNDONE='phrase rename: a card recorded through the page after it='
readonly RENAME_REFUSED='phrase rename: to "'

misuse() { printf 'check-real-pages: %s\n' "$*" >&2; exit 2; }
fails()  { printf 'check-real-pages: FAILED — %s\n' "$*" >&2; exit 1; }

# said <line> — a log line without its leading timestamp, for quoting.
said() { printf '%s' "$1" | sed 's/^\[[^]]*\] *//'; }

# judge_visit <log> <line prefix> <which line> — how the Testing page's driver
# said a line's visit ended. A visit passes when the driver ends it `ok`, or
# says the story ended on the way (a line that reaches an Ending is finished,
# not failed). Anything else — a turn that never landed, no opening, no trace
# at all — is a visit that left the line's own cards unbound.
judge_visit() {
  local log="$1" prefix="$2" which="$3" ended
  ended="$(grep -F -m1 -- "$prefix" "$log" || true)"
  [ -n "$ended" ] \
    || fails "the log does not say how the visit to $which ended. Log: $log"
  case "$ended" in
    *': ok'|*': ended on its own cards'|*': ended during its prefix') ;;
    *) fails "the visit to $which did not finish: $(said "$ended"). Log: $log" ;;
  esac
}

# judge_tests <log> — the Tests tab and the Test run log on the real pages
# (ADR-411 AC-3, AC-4). Exit 1 saying what the log lacks; on a pass, sets
# TESTS_PICKED_LINE, TESTS_LOG_LINE and TESTS_TABS_LINE to the lines worth quoting.
judge_tests() {
  local log="$1"

  if grep -qF -- "$TESTS_FAILED" "$log"; then
    fails "the Tests probe could not do its work: $(said "$(grep -F -m1 -- "$TESTS_FAILED" "$log")"). Log: $log"
  fi

  local tabs
  tabs="$(grep -F -m1 -- "$TESTS_TABS" "$log" || true)"
  [ -n "$tabs" ] \
    || fails "the log has no '$TESTS_TABS' line, so the real Testing page never showed its Lines and Cards tabs. Log: $log"
  case "$tabs" in
    *"$TESTS_NO_RUN_COLUMN") ;;
    *) fails "the Tests page still holds a run column: $(said "$tabs"). Log: $log" ;;
  esac

  # The Lines tab must have come forward for its click: without this, "its
  # cards showed" below would also be true of a page that never left Cards.
  local lines
  lines="$(grep -F -m1 -- "$TESTS_LINES" "$log" || true)"
  case "$lines" in
    *'showing lines, cards pane hidden=true,'*) ;;
    *) fails "the Lines tab did not come forward when it was clicked: $(said "${lines:-no such line}"). Log: $log" ;;
  esac

  local picked
  picked="$(grep -F -m1 -- "$TESTS_PICKED" "$log" || true)"
  [ -n "$picked" ] \
    || fails "the log picks no line in the Lines tab. Log: $log"
  case "$picked" in
    *'settled=True'*) ;;
    *) fails "the picked line never finished loading: $(said "$picked"). Log: $log" ;;
  esac
  case "$picked" in
    *'Cards title "Cards (main line)"'*)
      fails "a line other than the first was picked and the Cards tab still names the main line: $(said "$picked"). Log: $log" ;;
  esac
  case "$picked" in
    *'Cards title "Cards ('*')", names the picked line=True, showing cards, '*) ;;
    *) fails "picking a line did not show its cards under a title naming it: $(said "$picked"). Log: $log" ;;
  esac
  case "$picked" in
    *', 0 card(s) shown') fails "the picked line shows no cards: $(said "$picked"). Log: $log" ;;
  esac

  # The title and the tab change before the visit runs, so they do not say the
  # line's own cards arrived: the page's driver says how the visit ended.
  judge_visit "$log" "$TESTS_PICKED_VISIT" "the line picked in Lines"

  local started
  started="$(grep -F -m1 -- "$TESTS_STARTED" "$log" || true)"
  [ -n "$started" ] \
    || fails "the log starts no run from the report group's strip. Log: $log"
  case "$started" in
    *'with Play selected:'*'started=True'*) ;;
    *) fails "the strip's Run button did not start a run with Play selected: $(said "$started"). Log: $log" ;;
  esac
  case "$started" in
    *'button read Running=True') ;;
    *) fails "the strip's button never read Running while the run was in flight: $(said "$started"). Log: $log" ;;
  esac

  local finished
  finished="$(grep -F -m1 -- "$TESTS_FINISHED" "$log" || true)"
  case "$finished" in
    *'run finished=True, work tab still Play;'*) ;;
    *) fails "the run started from the strip did not finish with Play still selected: $(said "${finished:-no such line}"). Log: $log" ;;
  esac
  case "$finished" in
    *'strip verdict ""'*) fails "the run finished and the strip shows no verdict: $(said "$finished"). Log: $log" ;;
  esac

  local drawn
  drawn="$(grep -F -m1 -- "$TESTS_LOG" "$log" || true)"
  [ -n "$drawn" ] \
    || fails "the log reads nothing back from the Test run log's page. Log: $log"
  # The verdict's words are the strip's alone (David, 2026-12-12): the page
  # carries the same verdict's tone and draws no verdict text of its own.
  case "$drawn" in
    *'as the strip says=True'*) ;;
    *) fails "the Test run log's page does not carry the verdict the strip words: $(said "$drawn"). Log: $log" ;;
  esac
  case "$drawn" in
    *'verdict texts drawn in the page: 0,'*) ;;
    *) fails "the Test run log's page repeats the verdict the strip already says: $(said "$drawn"). Log: $log" ;;
  esac
  # The log lists only the lines that need explaining, and the story this run
  # is given holds a failing line, so there is a row for it.
  case "$drawn" in
    *', 0 line row(s),'*) fails "the Test run log drew no row for the failing line: $(said "$drawn"). Log: $log" ;;
  esac

  # The log's categories are tabs (AC-12 round 1, C-5): one row of cells at any
  # width, Lines first, each cell a title and its state, no pane repeating the
  # counts, no folding section left, and a tab picked shows its pane alone.
  local tabs_line
  tabs_line="$(grep -F -m1 -- "$TESTS_LOG_TABS" "$log" || true)"
  [ -n "$tabs_line" ] \
    || fails "the log never reads the Test run log's tabs. Log: $log"
  case "$tabs_line" in
    *"${TESTS_LOG_TABS}Lines ["*'] | '*) ;;
    *) fails "the Test run log does not show its categories as tabs after Lines: $(said "$tabs_line"). Log: $log" ;;
  esac
  # The Lines cell says its own state, and with a failing line that is how many fail.
  local lines_cell
  lines_cell="$(printf '%s' "$tabs_line" | sed -n 's/.*test run log tabs: Lines \[\([^]]*\)\].*/\1/p')"
  case "$lines_cell" in
    [1-9]*' fails'|[1-9]*' fail') ;;
    *) fails "the Lines cell of the Test run log does not say how many lines fail (it says '$lines_cell'): $(said "$tabs_line"). Log: $log" ;;
  esac
  case "$tabs_line" in
    *'; folding sections left: 0; '*) ;;
    *) fails "the Test run log still draws a folding section: $(said "$tabs_line"). Log: $log" ;;
  esac
  # The tabs are one row, as the page stands and with the strip squeezed
  # narrower than two tabs. A strip that wraps reads as a list: that is what
  # the titles that carried their whole counts did (David, 2026-12-11).
  case "$tabs_line" in
    *'; one row=True, in a strip 120 px wide=True; '*) ;;
    *) fails "the Test run log's tabs are not one row at any width: $(said "$tabs_line"). Log: $log" ;;
  esac
  # A cell is a title and a state, so every category's state shows without a
  # click, and no pane says the counts a second time.
  case "$tabs_line" in
    *'; each a title and a state=True; '*) ;;
    *) fails "a tab of the Test run log is not a title and its state: $(said "$tabs_line"). Log: $log" ;;
  esac
  case "$tabs_line" in
    *'; counts lines left: 0; '*) ;;
    *) fails "a pane of the Test run log repeats the counts its cell already says: $(said "$tabs_line"). Log: $log" ;;
  esac
  # On arrival one tab is selected and its pane alone shows.
  local arrived_on arrived_panes
  arrived_on="$(printf '%s' "$tabs_line" | sed -n 's/.*; showing \([^;]*\); panes shown: \([^;]*\); picked .*/\1/p')"
  arrived_panes="$(printf '%s' "$tabs_line" | sed -n 's/.*; showing \([^;]*\); panes shown: \([^;]*\); picked .*/\2/p')"
  [ -n "$arrived_on" ] && [ "$arrived_on" != none ] && [ "$arrived_on" = "$arrived_panes" ] \
    || fails "the Test run log did not arrive showing one tab's pane alone (selected '$arrived_on', panes shown '$arrived_panes'): $(said "$tabs_line"). Log: $log"
  # A failing line is the first thing the log has to say: it opens on Lines.
  [ "$arrived_on" = Lines ] \
    || fails "a line failed and the Test run log opened on '$arrived_on', not on Lines: $(said "$tabs_line"). Log: $log"
  case "$tabs_line" in
    *', that tab alone=True; '*) ;;
    *) fails "picking a tab in the Test run log did not show that tab's pane alone: $(said "$tabs_line"). Log: $log" ;;
  esac
  # The pick is the author's, and holds when the Testing page posts again.
  case "$tabs_line" in
    *'; after a new snapshot (drawn=True, switch put back=True): '*) ;;
    *) fails "no new snapshot was drawn after a tab was picked, so nothing shows the pick holds: $(said "$tabs_line"). Log: $log" ;;
  esac
  case "$tabs_line" in
    *', still that tab alone=True; '*) ;;
    *) fails "a new snapshot took the Test run log off the tab the author picked: $(said "$tabs_line"). Log: $log" ;;
  esac
  case "$tabs_line" in
    *', Lines alone=True') ;;
    *) fails "picking Lines again in the Test run log did not show the lines alone: $(said "$tabs_line"). Log: $log" ;;
  esac
  TESTS_TABS_LINE="$(said "$tabs_line")"

  # A span link in the log, clicked in a pane that is showing, opens the editor
  # on its line.
  local span
  span="$(grep -F -m1 -- "$SPAN_CLICK" "$log" || true)"
  [ -n "$span" ] \
    || fails "the log clicks no span link in the Test run log. Log: $log"
  case "$span" in
    *' tab, its pane shown=True → '*) ;;
    *) fails "the span link clicked in the Test run log was not in a pane that was showing: $(said "$span"). Log: $log" ;;
  esac
  case "$span" in
    *' (revealed)') ;;
    *) fails "a span link clicked in the Test run log did not open the editor on its line: $(said "$span"). Log: $log" ;;
  esac

  # What the author does in the log reaches the Testing page (ADR-411 D4).
  local row
  row="$(grep -F -m1 -- "$TESTS_ROW" "$log" || true)"
  [ -n "$row" ] \
    || fails "the log clicks no row in the Test run log. Log: $log"
  case "$row" in
    *'Tests came forward=True, settled=True, Cards title "Cards ('*')", names that line=True, changed from "'*'"=True, showing cards') ;;
    *) fails "a row clicked in the Test run log did not show that line's cards in the Tests tab: $(said "$row"). Log: $log" ;;
  esac

  judge_visit "$log" "$TESTS_ROW_VISIT" "the line whose row was clicked in the Test run log"

  local switched
  switched="$(grep -F -m1 -- "$TESTS_SWITCH" "$log" || true)"
  [ -n "$switched" ] \
    || fails "the log never moves the Test run log's 'failures only' switch. Log: $log"
  case "$switched" in
    *'Lines narrowed=True, '*' off again: widened=True, '*', as before=True') ;;
    *) fails "the Test run log's 'failures only' switch did not narrow the Lines tab and widen it again: $(said "$switched"). Log: $log" ;;
  esac

  # The reset is made by a build (ADR-411 D13): a clean one, which loads a new
  # Tests page, hands it no last run, leaves the work tab where it was and folds
  # the report group.
  local built
  built="$(grep -F -m1 -- "$TESTS_BUILD" "$log" || true)"
  [ -n "$built" ] \
    || fails "the log never builds to reset the run. Log: $log"
  case "$built" in
    *'build Built, new Tests page=True, settled=True, handed a last run=false, work tab moved=False, report group folded') ;;
    *) fails "the build that resets the run did not end as a clean build does: $(said "$built"). Log: $log" ;;
  esac

  # The reset empties everything the run produced, together (the plan's R-1).
  local reset
  reset="$(grep -F -m1 -- "$TESTS_RESET" "$log" || true)"
  [ -n "$reset" ] \
    || fails "the log never resets the run. Log: $log"
  case "$reset" in
    *'Lines tinted before=0 '*|*'saved last run before=False'*)
      fails "the run's reset had nothing to empty, so it proves nothing: $(said "$reset"). Log: $log" ;;
  esac
  case "$reset" in
    *'page answered reset; strip emptied=True, strip verdict "", the log says "not run yet" with 0 tab(s) and 0 line row(s) left, Lines tinted before='*' after=0, saved last run before=True after=False') ;;
    *) fails "the run's reset left part of the run behind: $(said "$reset"). Log: $log" ;;
  esac

  TESTS_PICKED_LINE="$(said "$picked")"
  TESTS_LOG_LINE="$(said "$drawn")"
}

# judge_rename <log> — a phrase renamed with the real Testing page loaded
# (ADR-415 criteria 21, 22, 24). Exit 1 saying what the log lacks; on a pass,
# sets RENAME_LINE to the line worth quoting.
judge_rename() {
  local log="$1"

  if grep -qF -- "$RENAME_FAILED" "$log"; then
    fails "the rename probe could not do its work: $(said "$(grep -F -m1 -- "$RENAME_FAILED" "$log")"). Log: $log"
  fi

  # The rename itself (criterion 21).
  local went
  went="$(grep -F -- 'phrase rename: ' "$log" | grep -F -m1 -- "$RENAME_WENT" || true)"
  [ -n "$went" ] \
    || fails "the log renames no phrase with the real Testing page loaded. Log: $log"
  case "$went" in
    *': went through=True on try '*) ;;
    *) fails "the rename did not go through: $(said "$went"). Log: $log" ;;
  esac
  case "$went" in
    *' place(s) renamed in the editor=True, source files on disk unchanged=True; '*) ;;
    *) fails "the rename did not change every place in the editor and leave the source files on disk alone: $(said "$went"). Log: $log" ;;
  esac
  # The line's own count is read as well as its verdicts: a rename with no claim
  # to follow it says nothing about the Testing page.
  local claimed
  claimed="$(printf '%s' "$went" | sed -n 's/.*; \([0-9][0-9]*\) claim(s) on disk, renamed=.*/\1/p')"
  [ -n "$claimed" ] && [ "$claimed" -gt 0 ] \
    || fails "no test card claimed the renamed phrase (${claimed:-?} claim(s)), so the rename proves nothing about the Testing page: $(said "$went"). Log: $log"
  case "$went" in
    *' claim(s) on disk, renamed=True, '*) ;;
    *) fails "the Testing page did not rename the claim on disk: $(said "$went"). Log: $log" ;;
  esac
  case "$went" in
    *', renamed when the page answered=True, '*) ;;
    *) fails "the Testing page answered before its renamed tree was on disk: $(said "$went"). Log: $log" ;;
  esac
  case "$went" in
    *', nothing else in the tree changed=True') ;;
    *) fails "the rename changed more of the test tree than the claim: $(said "$went"). Log: $log" ;;
  esac

  # One undo, with a card recorded through the page since the rename (criterion 24).
  local undone
  undone="$(grep -F -m1 -- "$RENAME_UNDONE" "$log" || true)"
  [ -n "$undone" ] \
    || fails "the log never undoes the rename. Log: $log"
  case "$undone" in
    *'a card recorded through the page after it=True; '*) ;;
    *) fails "no card was recorded through the Testing page between the rename and its undo: $(said "$undone"). Log: $log" ;;
  esac
  case "$undone" in
    *'one undo: the editor as before the rename=True, '*) ;;
    *) fails "one undo did not put the editor back as it was before the rename: $(said "$undone"). Log: $log" ;;
  esac
  case "$undone" in
    *', claims on disk back=True, '*) ;;
    *) fails "the undo did not rename the claim back on disk: $(said "$undone"). Log: $log" ;;
  esac
  case "$undone" in
    *', the recorded card and the rest of the tree as they were=True, '*) ;;
    *) fails "the undo changed the card recorded after the rename, or another part of the tree: $(said "$undone"). Log: $log" ;;
  esac
  case "$undone" in
    *', source files on disk unchanged=True, '*) ;;
    *) fails "the rename or its undo changed a source file on disk: $(said "$undone"). Log: $log" ;;
  esac
  # The page writes the tree from the claims it holds, so the tree back on disk
  # says the page holds them as they were only if it is the page that was there.
  case "$undone" in
    *', the Testing page not loaded again=True') ;;
    *) fails "the Testing page was loaded again between the rename and its undo, so the tree on disk says nothing about the claims the page held: $(said "$undone"). Log: $log" ;;
  esac

  # A name the compiler refuses (criterion 22).
  local refused
  refused="$(grep -F -m1 -- "$RENAME_REFUSED" "$log" || true)"
  [ -n "$refused" ] \
    || fails "the log never tries a name the compiler refuses. Log: $log"
  case "$refused" in
    *', a name the compiler refuses: refused=True, '*) ;;
    *) fails "a rename to a name the compiler refuses went through: $(said "$refused"). Log: $log" ;;
  esac
  case "$refused" in
    *'refused=True, the editor as before=True, the tree as before=True, source files on disk unchanged=True, story checks clean=True, '*) ;;
    *) fails "a refused rename did not leave the editor, the test tree and the disk as they were: $(said "$refused"). Log: $log" ;;
  esac
  case "$refused" in
    *', the Testing page not loaded again=True; the grid says "'*) ;;
    *) fails "the Testing page was loaded again during the refused rename, so the tree on disk says nothing about the claims the page held: $(said "$refused"). Log: $log" ;;
  esac
  # The grid shows the compiler's own message, and the name the phrase still has.
  local from says
  from="$(printf '%s' "$went" | sed -n 's/.*phrase rename: \(.*\) → .*: went through=.*/\1/p')"
  says="$(printf '%s' "$refused" | sed -n 's/.*; the grid says "\(.*\)"$/\1/p')"
  case "$says" in
    ''|"This one is still $from.") fails "the grid shows no message for the refused name: $(said "$refused"). Log: $log" ;;
  esac
  case "$says" in
    *" This one is still $from.") ;;
    *) fails "the grid does not say the phrase is still $from: $(said "$refused"). Log: $log" ;;
  esac
  case "$says" in
    *'did not check clean'*|*'After the rename the story does not have'*|*'Your tests could not be'*|*'The rename could not be taken back'*)
      fails "the grid shows the shell's words for the refused name, not the compiler's: $(said "$refused"). Log: $log" ;;
  esac

  RENAME_LINE="$(said "$went")"
}

# judge_log <log> — exit 0 with the Cards title, the Test run log's verdict and
# the Game errors line printed, or exit 1 saying what the log lacks. Reads the
# log and nothing else.
judge_log() {
  local log="$1"
  [ -f "$log" ] || misuse "no log at '$log'."

  if grep -qF -- "$PROBE_FAILED" "$log"; then
    fails "the Play page threw and no error was listed: $(grep -F -m1 -- "$PROBE_FAILED" "$log"). Log: $log"
  fi

  local threw_at
  threw_at="$(grep -nF -m1 -- "$THREW" "$log" | cut -d: -f1)"
  [ -n "$threw_at" ] \
    || fails "the log has no '$THREW' line, so the real Play page never threw in this run. Log: $log"

  # Only what follows the throw counts: an error listed before it is some
  # other error, and says nothing about the page's own error hook.
  local listed
  listed="$(tail -n "+$((threw_at + 1))" "$log" | grep -F -m1 -- 'game errors: ' | grep -F -- ' listed in the Game errors tab' || true)"
  [ -n "$listed" ] \
    || fails "after the Play page threw, the log lists nothing in the Game errors tab. Log: $log"
  case "$listed" in
    *"$LISTED"*) ;;
    *) fails "after the Play page threw, the Game errors tab did not list exactly one error: ${listed#*] }. Log: $log" ;;
  esac
  case "$listed" in
    *"$OPEN_ON"*) ;;
    *) fails "the error was listed, but the report group did not open on Game errors: ${listed#*] }. Log: $log" ;;
  esac

  # Story Default, picked after another theme, puts the story's own theme back
  # on the running Play page (AC-12 correction C-4).
  local theme
  theme="$(grep -F -m1 -- "$PLAY_THEME" "$log" || true)"
  [ -n "$theme" ] \
    || fails "the log has no '$PLAY_THEME' line, so Story Default was never picked after another theme on the real Play page. Log: $log"
  case "$theme" in
    *"$PLAY_THEME_BACK") ;;
    *) fails "Story Default did not put the story's own theme back on the Play page: $(said "$theme"). Log: $log" ;;
  esac
  # The line's own two values are read as well as its verdict: what the page
  # wore at boot, before any pick, and what it wears after Story Default.
  local at_boot wears
  at_boot="$(printf '%s' "$theme" | sed -n 's/.*at boot the page wore \([^ ]*\) → picked.*/\1/p')"
  wears="$(printf '%s' "$theme" | sed -n 's/.*story default again, the page wears \([^;]*\);.*/\1/p')"
  [ -n "$at_boot" ] && [ "$at_boot" = "$wears" ] \
    || fails "after Story Default the Play page wears '$wears', not the '$at_boot' it wore at boot: $(said "$theme"). Log: $log"

  # A turn was played: a command typed into the real Play page's own input was
  # taken, and the page's transcript is longer after it than before. A page
  # that loads and is never played says nothing about the story's bundle.
  if grep -qF -- "$PLAY_TURN_FAILED" "$log"; then
    fails "no turn could be played on the real Play page: $(said "$(grep -F -m1 -- "$PLAY_TURN_FAILED" "$log")"). Log: $log"
  fi
  local turn
  turn="$(grep -F -m1 -- "$PLAY_TURN" "$log" || true)"
  [ -n "$turn" ] \
    || fails "the log has no '$PLAY_TURN' line, so no command was typed into the real Play page. Log: $log"
  # The line's own two lengths are read as well as its verdict.
  local turn_before turn_after
  turn_before="$(printf '%s' "$turn" | sed -n 's/.*; transcript \([0-9][0-9]*\) → \([0-9][0-9]*\) character(s), .*/\1/p')"
  turn_after="$(printf '%s' "$turn" | sed -n 's/.*; transcript \([0-9][0-9]*\) → \([0-9][0-9]*\) character(s), .*/\2/p')"
  [ -n "$turn_before" ] && [ -n "$turn_after" ] && [ "$turn_after" -gt "$turn_before" ] \
    || fails "the Play page's transcript did not grow after the typed command (${turn_before:-?} → ${turn_after:-?} character(s)): $(said "$turn"). Log: $log"
  case "$turn" in
    *"$PLAY_TURN_TAKEN") ;;
    *) fails "the command typed into the Play page was not taken: $(said "$turn"). Log: $log" ;;
  esac

  # The editor draws one two-space indent level as wide as four characters, in
  # the real text layout (AC-12 correction C-6).
  local indent
  indent="$(grep -F -m1 -- "$EDITOR_INDENT" "$log" || true)"
  [ -n "$indent" ] \
    || fails "the log has no '$EDITOR_INDENT' line, so no indented line of the story was measured in the real editor. Log: $log"
  case "$indent" in
    *"$EDITOR_INDENT_WIDE") ;;
    *) fails "the editor did not draw an indent level as wide as four characters: $(said "$indent"). Log: $log" ;;
  esac

  # Every bundled font family draws in its own face on the real font manager,
  # and Fira Code joins no characters (AC-12 round 1, C-7). A chain that asks
  # for a name its files do not carry falls back without a word; this is read
  # back because nothing else would say so.
  local fonts
  fonts="$(grep -F -m1 -- "$FONTS" "$log" || true)"
  [ -n "$fonts" ] \
    || fails "the log has no '$FONTS' line, so the bundled font families were never resolved on the real font manager. Log: $log"
  # The line's own count is read as well as its verdict: every family, and at
  # least one of them.
  local drew of
  drew="$(printf '%s' "$fonts" | sed -n 's/.*fonts: bundled \([0-9][0-9]*\) of \([0-9][0-9]*\) drawn.*/\1/p')"
  of="$(printf '%s' "$fonts" | sed -n 's/.*fonts: bundled \([0-9][0-9]*\) of \([0-9][0-9]*\) drawn.*/\2/p')"
  [ -n "$drew" ] && [ -n "$of" ] && [ "$of" != 0 ] && [ "$drew" = "$of" ] \
    || fails "only ${drew:-?} of ${of:-?} bundled font families drew in their own face: $(said "$fonts"). Log: $log"
  case "$fonts" in
    *'; all in their own face=True, '*) ;;
    *) fails "a bundled font family did not draw in its own face: $(said "$fonts"). Log: $log" ;;
  esac
  # The same judgement was handed a chain with the wrong name and a proportional
  # face, and caught both: without this, "all in their own face" could be the
  # word of a judgement that calls anything sound.
  case "$fonts" in
    *'; controls: a misnamed chain drew in '*', caught=True; Inter drew in Inter ('*', caught=True; all in their own face='*) ;;
    *) fails "the font check did not catch its own controls (a misnamed chain, and the proportional Inter): $(said "$fonts"). Log: $log" ;;
  esac
  case "$fonts" in
    *', Fira Code ligatures off=True') ;;
    *) fails "Fira Code still joins characters into ligatures: $(said "$fonts"). Log: $log" ;;
  esac

  TESTS_PICKED_LINE=""
  TESTS_LOG_LINE=""
  TESTS_TABS_LINE=""
  judge_tests "$log"

  RENAME_LINE=""
  judge_rename "$log"

  printf 'check-real-pages: passed — %s\n' "$RENAME_LINE"
  printf 'check-real-pages: passed — %s\n' "$TESTS_PICKED_LINE"
  printf 'check-real-pages: passed — %s\n' "$TESTS_LOG_LINE"
  printf 'check-real-pages: passed — %s\n' "$TESTS_TABS_LINE"
  printf 'check-real-pages: passed — %s\n' "$(said "$fonts")"
  printf 'check-real-pages: passed — %s\n' "$(said "$listed")"
  printf 'check-real-pages: passed — %s\n' "$(said "$theme")"
  printf 'check-real-pages: passed — %s\n' "$(said "$turn")"
  printf 'check-real-pages: passed — %s\n' "$(said "$indent")"
}

# What the planted expectation asks for: a sentence no story prints.
readonly PLANTED='a sentence the story never prints, planted to fail'

# plant_failing_line <story-copy> — makes one line of a COPY of the orchard
# test story fail, by changing what its "take honeycomb" line expects ("Taken.")
# to a sentence the story never prints. The Test run log lists only the lines
# that need explaining, so a run in which every line passes has no row to
# click and no failure to open on; the judge needs both. Any other story is
# left as it is and must bring its own failing line, in a line that is not its
# last. Never run on a tracked story: the caller hands it a copy.
plant_failing_line() {
  local copy="${1%/}"
  [ -d "$copy" ] || misuse "no folder at '$copy'."
  local tree="$copy/orchard.tests/orccomb1.json"
  [ -f "$tree" ] || return 0
  # Git is asked, not the path's spelling: a path written with `..` or through
  # a link names the tracked file as surely as its plain path does.
  if git -C "$copy" ls-files --error-unmatch -- orchard.tests/orccomb1.json >/dev/null 2>&1; then
    misuse "'$copy' is a tracked story; plant a failing line in a copy of it."
  fi
  grep -qF -- '"Taken."' "$tree" \
    || misuse "'$tree' no longer expects \"Taken.\", so there is nothing to plant the failing line on."
  sed 's/"Taken\."/"'"$PLANTED"'"/' "$tree" > "$tree.planted" && mv "$tree.planted" "$tree"
  grep -qF -- "$PLANTED" "$tree" || misuse "could not plant the failing line in '$tree'."
}

# What the planted claim says, and the claim it is written beside.
readonly PLANTED_CLAIM='"emitted valve-turns"'
readonly PLANTED_BESIDE='"the apple tree is laden"'

# plant_emitted_claim <story-copy> — gives one card of a COPY of the orchard
# test story a claim that a phrase was emitted: its "turn valve" card, which
# already claims the apple tree is laden, also claims `emitted valve-turns`,
# the phrase that turn prints. The rename is judged by what happens to that
# claim, and the tracked story's tree holds no `emitted` claim. The line is
# written as the Testing page writes a tree file, so the page's own write of
# that file changes nothing but the claim. Any other story is left as it is
# and must bring its own claim. Never run on a tracked story: the caller hands
# it a copy.
plant_emitted_claim() {
  local copy="${1%/}"
  [ -d "$copy" ] || misuse "no folder at '$copy'."
  local tree="$copy/orchard.tests/orcmain1.json"
  [ -f "$tree" ] || return 0
  if git -C "$copy" ls-files --error-unmatch -- orchard.tests/orcmain1.json >/dev/null 2>&1; then
    misuse "'$copy' is a tracked story; plant the emitted claim in a copy of it."
  fi
  grep -qF -- "$PLANTED_BESIDE" "$tree" \
    || misuse "'$tree' no longer claims the apple tree is laden, so there is nothing to plant the emitted claim beside."
  if grep -qF -- "$PLANTED_CLAIM" "$tree"; then
    misuse "'$tree' already claims $PLANTED_CLAIM, so there is nothing to plant."
  fi
  awk -v claim="$PLANTED_CLAIM" -v beside="$PLANTED_BESIDE" '
    !done && index($0, beside) { match($0, /^ */); printf "%s%s,\n", substr($0, 1, RLENGTH), claim; done = 1 }
    { print }' "$tree" > "$tree.planted" && mv "$tree.planted" "$tree"
  grep -qF -- "$PLANTED_CLAIM" "$tree" || misuse "could not plant the emitted claim in '$tree'."
}

# run_and_judge <story-folder> <limit> — the checkout build's exit-state run on
# a scratch copy of the story with a failing line planted in it, then judge_log
# on what it wrote. The scratch is removed when the run passes and left, with
# its path printed, when it does not.
run_and_judge() {
  local story_folder="${1%/}" limit="$2"
  [ -d "$story_folder" ] || misuse "no folder at '$story_folder'."
  local story_file
  story_file="$(find "$story_folder" -maxdepth 1 -name '*.story' | head -1)"
  [ -n "$story_file" ] || misuse "'$story_folder' holds no .story file."
  [ -n "${DOTNET_ROOT:-}" ] || misuse "DOTNET_ROOT is not set (tools/ide/PaneHost/README.md)."
  [ -n "${SHARPEE_IDE_TOOLCHAIN:-}" ] || misuse "SHARPEE_IDE_TOOLCHAIN is not set (tools/ide/PaneHost/README.md)."
  # One launcher per toolchain (vendor-toolchain.sh): bin/sharpee, or on a
  # win32 toolchain bin/sharpee.cmd — judged by size, because Git Bash answers
  # -x false for a .cmd.
  [ -x "$SHARPEE_IDE_TOOLCHAIN/bin/sharpee" ] || [ -s "$SHARPEE_IDE_TOOLCHAIN/bin/sharpee.cmd" ] \
    || misuse "no toolchain at '$SHARPEE_IDE_TOOLCHAIN'."
  command -v dotnet >/dev/null 2>&1 || misuse "dotnet is not on PATH."

  local scratch name
  scratch="$(mktemp -d)" || misuse "could not make a scratch directory."
  name="$(basename "$story_folder")"
  # A fresh copy: the run builds the story and edits its tree, and the original
  # (a tracked test story) is never the thing it writes to.
  cp -R "$story_folder" "$scratch/$name"
  plant_failing_line "$scratch/$name"
  plant_emitted_claim "$scratch/$name"
  local log="$scratch/dev/shell-log.txt"

  printf 'check-real-pages: --app-exit-state on a copy of %s (limit %ss); the app window opens\n' "$name" "$limit"
  SHARPEE_IDE_DEV_OUT="$scratch/dev" dotnet run --project "$IDE_DIR/PaneHost/PaneHost.csproj" -- \
    --app-exit-state "$scratch/$name/$(basename "$story_file")" >"$scratch/run-output.txt" 2>&1 &
  local app=$!
  # macOS ships no `timeout`; a run that never exits is ended here and reported.
  ( sleep "$limit"; kill "$app" 2>/dev/null ) &
  local watchdog=$!
  local status=0
  wait "$app" || status=$?
  kill "$watchdog" 2>/dev/null
  wait "$watchdog" 2>/dev/null

  [ -f "$log" ] || fails "the run left no log (exit $status). Its output: $scratch/run-output.txt"
  grep -qF -- "$DONE" "$log" \
    || fails "the run did not reach '$DONE' (exit $status). Its log: $log"
  [ "$status" = 0 ] \
    || fails "the run logged '$DONE' and then exited $status. Its log: $log"
  # judge_log exits the script on a failure, leaving the scratch for reading.
  judge_log "$log"
  rm -rf "$scratch"
}

story_folder=""
log=""
plant=""
limit=300
while [ $# -gt 0 ]; do
  case "$1" in
    --log)     [ $# -ge 2 ] || misuse "--log needs a file. $USAGE"; log="$2"; shift 2 ;;
    --plant)   [ $# -ge 2 ] || misuse "--plant needs a story copy. $USAGE"; plant="$2"; shift 2 ;;
    --timeout) [ $# -ge 2 ] || misuse "--timeout needs a value. $USAGE"; limit="$2"; shift 2 ;;
    -*)        misuse "unknown argument '$1'. $USAGE" ;;
    *)         [ -z "$story_folder" ] || misuse "unexpected extra argument '$1'. $USAGE"; story_folder="$1"; shift ;;
  esac
done
case "$limit" in ''|*[!0-9]*) misuse "--timeout takes whole seconds." ;; esac

if [ -n "$plant" ]; then
  [ -z "$story_folder" ] && [ -z "$log" ] || misuse "--plant takes a story copy and nothing else. $USAGE"
  plant_failing_line "$plant"
  plant_emitted_claim "$plant"
elif [ -n "$log" ]; then
  [ -z "$story_folder" ] || misuse "--log judges a log; it takes no story folder. $USAGE"
  judge_log "$log"
else
  run_and_judge "${story_folder:-$REPO_ROOT/test-stories/orchard}" "$limit"
fi
