// The window's side of the Test run log (ADR-411 D3, D4, D10): the report group's Test run
// tab, the verdict and Run button on that group's strip, and the two things the shell
// carries between the Testing page and the log.
//
// THE TESTING PAGE OWNS THE RUN. It folds the stream, keeps the baseline, judges staleness
// and walks the failure list. This file folds nothing and decides nothing about a run:
//   - the page's snapshot of its run arrives as a `runLog` post and is passed to the log
//     view as the text it arrived as; the shell reads only the strip's verdict out of it,
//     which is the page's own wording, so the strip and the log cannot say different things;
//   - what the author does in the log arrives as a `logGesture` post and is passed to the
//     page the same way, by id; a gesture that asks to be shown a card brings Tests forward;
//   - the Run button calls the page's own guarded run (RunTestsAsync), from any work tab.
// The one thing the shell knows by itself is a run's outcome, and a failing one opens the
// group on Test run (FinishSurfaceRunAsync).
//
// A BUILD EMPTIES THE RUN, AND THE PAGE DOES THE EMPTYING (ADR-411 D13). The shell asks the
// page for its own reset (ResetTestRunAsync) and reads the answer; the strip and the log
// then follow the snapshot the page posts.
//
// SNAPSHOTS ARE DELIVERED IN ORDER, AND ONLY THE NEWEST OF A BATCH. Each snapshot replaces
// the last, so an older one arriving after a newer one would leave the log showing a run
// the page no longer holds. They go through a PaneRelay like the run's lines do, and a
// batch that built up while one was in flight is delivered as its last entry alone.
//
// Public interface (internal, the route tests' seam): TestRunVerdict, TestRunFailed,
// TestRunButtonLabel, TestRunButtonEnabled, PressTestRunButton, ResetRunScript,
// LastRunResetAnswer. The exit-state run's probes:
// ProbeTestsAsync, ProbeLogTabsAsync, ProbeTestRunLogAsync.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.Json;
using PaneHost.Hosting;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>The strip's button while no run is in flight.</summary>
    private const string RunLabel = "Run";

    /// <summary>The strip's button while a run is in flight, as the page's own button read.</summary>
    private const string RunningLabel = "Running…";

    /// <summary>True while the Testing page says a run is in flight.</summary>
    private bool _testRunInFlight;

    /// <summary>The verdict on the report group's strip, in the Testing page's own words; empty until a run is made.</summary>
    internal string TestRunVerdict => ReportTabs.Status;

    /// <summary>True when the strip's verdict is a failing one.</summary>
    internal bool TestRunFailed => ReportTabs.StatusFailed;

    /// <summary>What the strip's Run button reads.</summary>
    internal string TestRunButtonLabel => ReportTabs.ActionLabel;

    /// <summary>True when a press on the strip's Run button starts a run.</summary>
    internal bool TestRunButtonEnabled => ReportTabs.ActionEnabled;

    /// <summary>Presses the strip's Run button as a click on it does: nothing while it is off.</summary>
    /// <returns>True when a run started.</returns>
    internal Task<bool> PressTestRunButton() =>
        TestRunButtonEnabled ? RunTestsAsync() : Task.FromResult(false);

    /// <summary>Puts the Run button on the report group's strip and the strip in its starting state: no verdict.</summary>
    private void WireTestRun()
    {
        ReportTabs.ActionPressed += () => _ = RunTestsAsync();
        ForgetTestRun();
    }

    /// <summary>
    /// Forgets the run the strip was showing: no verdict, no run in flight. Called when the
    /// Testing page is about to be replaced, because the run was that page's; the log's page
    /// is reloaded with it and shows nothing until the new page posts.
    /// </summary>
    private void ForgetTestRun()
    {
        _testRunInFlight = false;
        ReportTabs.Status = string.Empty;
        ReportTabs.StatusFailed = false;
        RefreshTestRunStrip();
    }

    /// <summary>
    /// Calls the Testing page's own reset (web/testing-surface/src/main.ts, clearRun), which
    /// empties everything its last run produced together: the log, the colours on Lines, the
    /// failure list and the saved last run. It answers `reset`, or `busy` while a run is in
    /// flight; this script answers `unavailable` when the page has not booted far enough to
    /// offer it.
    /// </summary>
    internal const string ResetRunScript =
        "(function(){var s=window.__sharpeeTestingSurface;"
        + "return s&&typeof s.resetRun==='function'?s.resetRun():'unavailable';})()";

    /// <summary>
    /// What the Testing page answered the last build's reset with; null when that build
    /// found no page of the story to ask. Read by the route tests and the exit-state probe.
    /// </summary>
    internal string? LastRunResetAnswer { get; private set; }

    /// <summary>
    /// Empties the test run for a build (ADR-411 D13; the plan's ruling R-1) by asking the
    /// page that owns it. The shell empties nothing of the run by itself: the strip and the
    /// log follow the snapshot the page posts after its reset, so the three cannot disagree.
    ///
    /// Only a page showing <paramref name="project"/> is asked. When a story is opening the
    /// panes hold no page of it yet, and nothing is asked: the page the build then loads is
    /// handed no last run (StartPanesAsync, afterBuild), which is the same reset from the
    /// other side.
    /// </summary>
    /// <param name="project">The story being built.</param>
    private async Task ResetTestRunAsync(StoryProject project)
    {
        LastRunResetAnswer = null;
        if (_testingLoad is not { } load || load.Project != project || !_door.IsOpen)
        {
            _log.Line($"test run: no Tests page of {project.Id} to reset for this build");
            return;
        }

        // Bounded: the build holds the one-command guard while it waits, and a page that
        // never answers must not hold a build for ever. The page a successful build loads
        // is handed no last run either way.
        try
        {
            LastRunResetAnswer = await AnswerAsync(TestingWeb, ResetRunScript).WaitAsync(ResetAnswerLimit);
        }
        catch (TimeoutException)
        {
            LastRunResetAnswer = NoResetAnswer;
        }
        _log.Line($"test run: reset for a build — the Tests page answered {LastRunResetAnswer}");
    }

    /// <summary>How long a build waits for the Tests page to answer its reset.</summary>
    internal static TimeSpan ResetAnswerLimit { get; set; } = TimeSpan.FromSeconds(5);

    /// <summary>What <see cref="LastRunResetAnswer"/> reads when the Tests page did not answer within <see cref="ResetAnswerLimit"/>.</summary>
    internal const string NoResetAnswer = "no answer";

    /// <summary>
    /// Sets the Run button from what the shell knows: it reads "Running…" and is off while a
    /// run is in flight, and it is off while no story's Testing page is loaded to run in.
    /// </summary>
    private void RefreshTestRunStrip()
    {
        ReportTabs.ActionLabel = _testRunInFlight ? RunningLabel : RunLabel;
        ReportTabs.ActionEnabled = !_testRunInFlight && _testingLoad is not null;
    }

    /// <summary>
    /// Takes the Testing page's snapshot of its run: the strip shows its verdict, and the
    /// snapshot is queued for the Test run log.
    /// </summary>
    /// <param name="post">The snapshot post, as <see cref="TestingSurfacePosts.ReadRunLog"/> read it.</param>
    private void ShowRunSnapshot(RunLogPost post)
    {
        _testRunInFlight = post.InFlight;
        ReportTabs.Status = post.Verdict;
        ReportTabs.StatusFailed = post.Failed;
        RefreshTestRunStrip();

        // A string literal, so the log's entry receives the snapshot as the text it was posted as.
        _logRelay.Enqueue(JsonSerializer.Serialize(post.SnapshotJson));
    }

    /// <summary>One batch of snapshots for the log view: the newest alone, because each replaces the last.</summary>
    /// <param name="batch">Snapshots in the order the page posted them, each a JSON string literal.</param>
    private static string RunSnapshotBatch(IReadOnlyList<string> batch) =>
        "window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.runSnapshot"
        + " && window.__sharpeeTestingSurface.runSnapshot(" + batch[^1] + ")";

    /// <summary>
    /// Loads the Test run log's page into its view. It is loaded before the Testing page
    /// that feeds it (StartPanesAsync), and the page's boot queues anything handed to it
    /// before the bundle has run, so the Testing page's first snapshot has a reader.
    /// </summary>
    /// <returns>True when the page loaded.</returns>
    private Task<bool> LoadTestRunLogAsync() =>
        NavigateAsync(TestRunWeb, _door.PaneUri(PaneServer.PlayScheme, PaneServer.TestRunLogPage), TimeSpan.FromSeconds(15));

    /// <summary>
    /// Passes what the author did in the Test run log to the Testing page, which owns the
    /// run and the failure walk. A gesture that asks to be shown a card brings the Tests tab
    /// forward first, so the click shows what it asked for.
    /// </summary>
    /// <param name="gesture">The gesture post, as <see cref="TestingSurfacePosts.ReadLogGesture"/> read it.</param>
    private async Task ForwardLogGestureAsync(LogGesturePost gesture)
    {
        if (gesture.ShowsCard && _rightTab != RightTab.Tests)
        {
            RightTabs.ActiveIndex = (int)RightTab.Tests;
            await ShowRightTabAsync(RightTab.Tests);
        }
        await _door.EvaluateAsync(TestingWeb,
            "window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.logGesture"
            + " && window.__sharpeeTestingSurface.logGesture(" + JsonSerializer.Serialize(gesture.Json) + ")");
    }

    // ── The real pages, driven by the `--app-exit-state` run ───────────────────────────────

    /// <summary>The story's lines as the real Lines tab lists them: each pill's line id.</summary>
    private const string LinePillsScript =
        "JSON.stringify(Array.from(document.querySelectorAll('#ts-outline .ts-outline-pill[data-ts-line]'))"
        + ".map(function(p){return p.dataset.tsLine;}))";

    /// <summary>
    /// The Tests tab on the real pages (ADR-411 AC-3, AC-4): the two tabs, a line other than
    /// the first picked in Lines and the Cards title and cards it shows, then a run started
    /// from the strip with Play selected and what the real Test run log drew of it. Every
    /// line it logs starts "tests:", and tools/ide/check-real-pages.sh fails a run whose log
    /// lacks them; change the wording there and here together.
    /// </summary>
    /// <returns>The id of the line picked, which the Tests tab is left showing; null when the story has too few lines to pick one.</returns>
    private async Task<string?> ProbeTestsAsync()
    {
        // The Testing page, and its two tabs.
        RightTabs.ActiveIndex = (int)RightTab.Tests;
        await ShowRightTabAsync(RightTab.Tests);
        await Frames();
        var tabs = await AnswerAsync(TestingWeb,
            "Array.from(document.querySelectorAll('#ts-tabs .ts-tab')).map(function(t){return t.textContent;}).join(' | ')");
        var runColumn = await AnswerAsync(TestingWeb,
            "String(document.querySelectorAll('.ts-run-col, #ts-run-results, #ts-run-btn').length)");
        _log.Line($"  tests: tabs {tabs}; run column elements in the Tests page: {runColumn}");

        // Lines: open every fork so each line has a pill, then pick one that is not the first.
        await EvaluateAsync(TestingWeb, "document.getElementById('ts-tab-lines').click(); true");
        for (var pass = 0; pass < 6; pass++)
        {
            var opened = await AnswerAsync(TestingWeb,
                "(function(){var n=0;document.querySelectorAll('#ts-outline .ts-outline-fork[aria-expanded=\"false\"]')"
                + ".forEach(function(f){f.click();n++;});return String(n);})()");
            if (opened is "0" or "null") break;
            await Task.Delay(100);
        }
        var lineIds = ReadStringList(await AnswerAsync(TestingWeb, LinePillsScript));
        // Read back, not assumed: the click must have brought the Lines tab forward and
        // hidden the cards, or "its cards showed" below would be true of a page that never moved.
        var afterLinesClick = await AnswerAsync(TestingWeb, SelectedTabScript);
        var cardsHidden = await AnswerAsync(TestingWeb, "String((document.getElementById('ts-pane-cards')||{}).hidden===true)");
        _log.Line($"  tests: Lines tab clicked: showing {afterLinesClick}, cards pane hidden={cardsHidden}, {lineIds.Count} line(s) listed");
        if (lineIds.Count < 2)
        {
            _log.Line($"  tests: FAILED — the Lines tab lists {lineIds.Count} line(s); picking a line other than the first needs two");
            return null;
        }
        // The line is picked by its id (ADR-355 D5), read back off the pill that was clicked.
        var picked = lineIds[^1];
        var pickedName = await AnswerAsync(TestingWeb,
            "(function(){var id=" + JsonSerializer.Serialize(picked) + ";"
            + "var p=Array.from(document.querySelectorAll('#ts-outline .ts-outline-pill[data-ts-line]'))"
            + ".filter(function(e){return e.dataset.tsLine===id;})[0];"
            + "if(!p)return 'missing';var n=p.querySelector('.ts-outline-cmd');p.click();return n?n.textContent:'';})()");

        // The visit replays the line; the page is ready again when its busy bar hides.
        await Task.Delay(300);
        var settled = false;
        for (var wait = 0; wait < 300 && !settled; wait++)
        {
            settled = await AnswerAsync(TestingWeb, "String(document.body.classList.contains('ts-busy'))") == "false";
            if (!settled) await Task.Delay(200);
        }
        var cardsTitle = await AnswerAsync(TestingWeb, CardsTitleScript);
        var showing = await AnswerAsync(TestingWeb, SelectedTabScript);
        var cards = await AnswerAsync(TestingWeb,
            "String(Array.from(document.querySelectorAll('#ts-cards [data-ts-ordinal]')).filter(function(c){return c.style.display!=='none';}).length)");
        _log.Line($"  tests: picked line {lineIds.Count} of {lineIds.Count} ({pickedName}), settled={settled}; "
                  + $"Cards title \"{cardsTitle}\", names the picked line={cardsTitle == $"Cards ({pickedName})"}, "
                  + $"showing {showing}, {cards} card(s) shown");
        _log.Line($"  tests: the picked line's visit ended: {LastDriverTrace()}");

        // The run, started from the strip with Play selected.
        SetReportGroupOpen(false);
        RightTabs.ActiveIndex = (int)RightTab.Play;
        await ShowRightTabAsync(RightTab.Play);
        await Frames();
        var before = $"{TestRunButtonLabel}, verdict \"{TestRunVerdict}\"";
        var started = false;
        // The page declines a run while its own driver is replaying, so the press is
        // repeated until it takes rather than reported as a refusal the host caused.
        for (var attempt = 0; attempt < 60 && !started; attempt++)
        {
            started = await PressTestRunButton();
            if (!started) await Task.Delay(500);
        }
        var sawRunning = await WaitForAsync(() => TestRunButtonLabel == RunningLabel, TimeSpan.FromSeconds(10));
        _log.Line($"  tests: run from the strip with {_rightTab} selected: before {before}; started={started}, "
                  + $"button read Running={sawRunning}");
        var finished = await WaitForAsync(() => !_testRunInFlight && _surfaceRunFinished is null, TimeSpan.FromMinutes(5));
        await _logRelay.WhenDrainedAsync();
        await Task.Delay(300);

        // The verdict's words are the strip's alone: the page carries the verdict's tone and
        // draws no verdict text of its own. The tone is compared with the mark the strip's
        // words open with, so a page drawing another run than the strip names is caught.
        var logTone = await AnswerAsync(TestRunWeb,
            "(function(){var v=document.querySelector('#ts-run-results .ts-run-verdict');return v?v.dataset.tsVerdict:'none';})()");
        var repeated = await AnswerAsync(TestRunWeb, "String(document.querySelectorAll('#ts-run-results .ts-verdict-text').length)");
        var stripTone = TestRunVerdict.StartsWith('✓') ? "pass" : TestRunVerdict.StartsWith('✗') ? "fail" : "none";
        // The log lists only the lines that need explaining, so its rows are the failing lines.
        var logRows = await AnswerAsync(TestRunWeb, "String(document.querySelectorAll('#ts-run-results .ts-line-row').length)");
        var logTabs = await AnswerAsync(TestRunWeb, LogTabTitlesScript);
        _log.Line($"  tests: run finished={finished}, work tab still {_rightTab}; strip verdict \"{TestRunVerdict}\", "
                  + $"button {TestRunButtonLabel}; report group {(ReportGroupOpen ? $"open on {ReportTabTitle(_reportTab)}" : "folded")}");
        _log.Line($"  tests: test run log: tone {logTone}, as the strip says={logTone != "none" && logTone == stripTone}, "
                  + $"verdict texts drawn in the page: {repeated}, {logRows} line row(s), tabs {logTabs}");
        await ProbeLogTabsAsync();
        return picked;
    }

    /// <summary>The Test run log's tab titles, in strip order, read off the real page.</summary>
    private const string LogTabTitlesScript =
        "Array.from(document.querySelectorAll('#ts-log-tabs .ts-log-tab-title')).map(function(e){return e.textContent;}).join(', ')";

    /// <summary>
    /// What the real Test run log shows: the selected tab's title, then the titles of the
    /// tabs whose panes the page's own styles display. One pane showing and it the selected
    /// tab's reads "X; panes shown: X".
    /// </summary>
    private const string LogTabShowingScript =
        "(function(){var s=document.querySelector('#ts-log-tabs .ts-log-tab[aria-selected=\"true\"] .ts-log-tab-title');"
        + "var shown=Array.from(document.querySelectorAll('#ts-run-results .ts-log-pane')).filter(function(p){return getComputedStyle(p).display!=='none';})"
        + ".map(function(p){var t=document.querySelector('#ts-log-tab-'+p.dataset.tsSection+' .ts-log-tab-title');return t?t.textContent:p.dataset.tsSection;});"
        + "return (s?s.textContent:'none')+'; panes shown: '+shown.join(', ');})()";

    /// <summary>
    /// The Test run log's tabs on the real page (AC-12 round 1, C-5): the categories are
    /// cells in one row, each a title and, under it, its state; no pane repeats the counts;
    /// one pane shows at a time, and a click on a tab shows that tab's pane and hides the
    /// rest. The last tab is picked, then Lines again, so the log is left as it was found.
    /// It logs one "tests: test run log tabs:" line, which tools/ide/check-real-pages.sh
    /// judges; change the wording there and here together.
    /// </summary>
    private async Task ProbeLogTabsAsync()
    {
        // Each cell as an author reads it: its title, then its state.
        var strip = await AnswerAsync(TestRunWeb,
            "Array.from(document.querySelectorAll('#ts-log-tabs .ts-log-tab')).map(function(t){"
            + "var n=t.querySelector('.ts-log-tab-title'),s=t.querySelector('.ts-log-tab-state');"
            + "return (n?n.textContent:'')+' ['+(s?s.textContent:'')+']';}).join(' | ')");
        // A cell is a title and a state and nothing else: both are there, the state says
        // something, and the cell's whole text is the two together.
        var titleAndState = await AnswerAsync(TestRunWeb,
            "(function(){var t=Array.from(document.querySelectorAll('#ts-log-tabs .ts-log-tab'));"
            + "return t.length>0&&t.every(function(b){var n=b.querySelector('.ts-log-tab-title'),s=b.querySelector('.ts-log-tab-state');"
            + "return n!==null&&s!==null&&s.textContent.length>0&&b.textContent===n.textContent+s.textContent;})?'True':'False';})()");
        // ONE ROW, AT ANY WIDTH. Every tab has the same top as the page stands, and still
        // has it with the strip squeezed to 120 px, which is narrower than any two tabs: a
        // strip that wraps puts each tab on its own row there, however wide this window
        // happens to be. The strip's width is put back. The page is read where it stands,
        // and while its group is folded or on another tab it is 0 px wide, so the first
        // reading can be a squeezed one too; the line says the width it found and the
        // width the tabs need.
        var oneRow = await AnswerAsync(TestRunWeb,
            "(function(){var s=document.getElementById('ts-log-tabs');if(!s)return 'no strip';"
            + "var tops=function(){return Array.from(s.querySelectorAll('.ts-log-tab')).map(function(t){return Math.round(t.getBoundingClientRect().top);});};"
            + "var same=function(a){return a.length>1&&a.every(function(v){return v===a[0];});};"
            + "var wide=tops();var was=s.style.width;s.style.width='120px';var narrow=tops();s.style.width=was;"
            + "return 'one row='+(same(wide)?'True':'False')+', in a strip 120 px wide='+(same(narrow)?'True':'False')"
            + "+'; the strip is '+s.clientWidth+' px wide and its tabs '+s.scrollWidth+' px';})()");
        // The cell carries the state, so no pane opens with a line of counts.
        var countLines = await AnswerAsync(TestRunWeb, "String(document.querySelectorAll('#ts-run-results .ts-log-pane-counts').length)");
        var folds = await AnswerAsync(TestRunWeb, "String(document.querySelectorAll('#ts-run-results .ts-run-fold, #ts-run-results .ts-fold-head').length)");
        var atFirst = await AnswerAsync(TestRunWeb, LogTabShowingScript);
        var last = await AnswerAsync(TestRunWeb,
            "(function(){var t=document.querySelectorAll('#ts-log-tabs .ts-log-tab');if(t.length<2)return 'none';"
            + "var l=t[t.length-1];var n=l.querySelector('.ts-log-tab-title').textContent;l.click();return n;})()");
        await Task.Delay(100);
        var afterPick = await AnswerAsync(TestRunWeb, LogTabShowingScript);

        // THE PICK HOLDS ACROSS A NEW SNAPSHOT. The log is redrawn whole each time the Testing
        // page posts, so a pick that only survived until the next post would look right
        // above. The "failures only" switch makes the page post: the filter field beside it
        // is shown by the snapshot that says the switch is on, and by nothing else, so the
        // field appearing is that snapshot having been drawn. The switch is put back after.
        await EvaluateAsync(TestRunWeb, "document.getElementById('ts-fail-only').click(); true");
        var redrawn = await WaitForLogFilterAsync(shown: true);
        var afterSnapshot = await AnswerAsync(TestRunWeb, LogTabShowingScript);
        await EvaluateAsync(TestRunWeb, "document.getElementById('ts-fail-only').click(); true");
        var putBack = await WaitForLogFilterAsync(shown: false);

        await EvaluateAsync(TestRunWeb, "(function(){var t=document.getElementById('ts-log-tab-lines'); if(t) t.click(); return true;})()");
        await Task.Delay(100);
        var afterLines = await AnswerAsync(TestRunWeb, LogTabShowingScript);
        _log.Line($"  tests: test run log tabs: {strip}; each a title and a state={titleAndState}; {oneRow}; "
                  + $"counts lines left: {countLines}; folding sections left: {folds}; showing {atFirst}; "
                  + $"picked {last}: showing {afterPick}, that tab alone={afterPick == $"{last}; panes shown: {last}"}; "
                  + $"after a new snapshot (drawn={redrawn}, switch put back={putBack}): showing {afterSnapshot}, "
                  + $"still that tab alone={afterSnapshot == $"{last}; panes shown: {last}"}; "
                  + $"picked Lines again: showing {afterLines}, Lines alone={afterLines == "Lines; panes shown: Lines"}");
    }

    /// <summary>
    /// Waits for the Test run log to draw a snapshot that says its "failures only" switch
    /// is on, or off: the filter field beside the switch is shown and hidden by that
    /// snapshot alone (run-log.ts, renderFailureNav).
    /// </summary>
    /// <param name="shown">True to wait for the field to be shown, false for hidden.</param>
    /// <returns>True when the page drew it within five seconds.</returns>
    private async Task<bool> WaitForLogFilterAsync(bool shown)
    {
        var wanted = shown ? "false" : "true";
        for (var wait = 0; wait < 50; wait++)
        {
            if (await AnswerAsync(TestRunWeb, "String((document.getElementById('ts-fail-filter')||{}).hidden)") == wanted) return true;
            await Task.Delay(100);
        }
        return false;
    }

    /// <summary>
    /// What the author does in the real Test run log, and the run's reset (ADR-411 D4, D13;
    /// the plan's R-1): a row clicked in the log shows that line's cards in the Tests tab;
    /// the log's "failures only" switch narrows the Lines tab and widens it again; and a
    /// build empties the strip, the log, the colours on Lines and the saved last run
    /// together, through the Testing page's own reset. It runs last of the Tests probes,
    /// because it ends with no run to read. Each line it logs starts "tests:", and
    /// tools/ide/check-real-pages.sh reads them.
    /// </summary>
    /// <param name="showing">The id of the line the Tests tab is showing, so the row clicked is another line's.</param>
    private async Task ProbeTestRunLogAsync(string showing)
    {
        // A ROW, clicked in the log's own page, from another work tab.
        RightTabs.ActiveIndex = (int)RightTab.Play;
        await ShowRightTabAsync(RightTab.Play);
        var titleBefore = await AnswerAsync(TestingWeb, CardsTitleScript);
        var rowName = await AnswerAsync(TestRunWeb,
            // The Lines tab is brought forward first: an earlier probe left another tab
            // showing, and the row clicked must be one the author could see. The log lists
            // only the lines that need explaining, so there is a row to click only when a
            // line fails: the story this run is given must hold a failing line that is not
            // the one the Tests tab is showing (check-real-pages.sh plants one).
            "(function(){var id=" + JsonSerializer.Serialize(showing) + ";"
            + "var t=document.getElementById('ts-log-tab-lines'); if(t) t.click();"
            + "var r=Array.from(document.querySelectorAll('#ts-run-results .ts-line-row.ts-run-row-visit'))"
            + ".filter(function(e){return e.dataset.tsLine!==id;})[0];"
            + "if(!r)return 'missing';var n=r.querySelector('.ts-name');r.click();return n?n.textContent:'';})()");
        var came = await WaitForAsync(() => _rightTab == RightTab.Tests, TimeSpan.FromSeconds(10));
        await Task.Delay(300);
        var settled = false;
        for (var wait = 0; wait < 300 && !settled; wait++)
        {
            settled = await AnswerAsync(TestingWeb, "String(document.body.classList.contains('ts-busy'))") == "false";
            if (!settled) await Task.Delay(200);
        }
        var titleAfter = await AnswerAsync(TestingWeb, CardsTitleScript);
        _log.Line($"  tests: log row clicked ({rowName}): Tests came forward={came}, settled={settled}, "
                  + $"Cards title \"{titleAfter}\", names that line={titleAfter == $"Cards ({rowName})"}, "
                  + $"changed from \"{titleBefore}\"={titleAfter != titleBefore}, showing {await AnswerAsync(TestingWeb, SelectedTabScript)}");
        _log.Line($"  tests: the row's line's visit ended: {LastDriverTrace()}");

        // THE SWITCH, moved in the log; the Lines tab is the one it narrows.
        var listed = ReadStringList(await AnswerAsync(TestingWeb, LinePillsScript)).Count;
        await EvaluateAsync(TestRunWeb, "document.getElementById('ts-fail-only').click(); true");
        var narrowed = false;
        for (var wait = 0; wait < 50 && !narrowed; wait++)
        {
            narrowed = await AnswerAsync(TestingWeb, "String(!!document.querySelector('#ts-outline .ts-outline-narrowed'))") == "true";
            if (!narrowed) await Task.Delay(100);
        }
        var whileNarrowed = ReadStringList(await AnswerAsync(TestingWeb, LinePillsScript)).Count;
        var failing = await AnswerAsync(TestRunWeb, "(document.getElementById('ts-fail-count')||{}).textContent");
        await EvaluateAsync(TestRunWeb, "document.getElementById('ts-fail-only').click(); true");
        var widened = false;
        for (var wait = 0; wait < 50 && !widened; wait++)
        {
            widened = await AnswerAsync(TestingWeb, "String(!document.querySelector('#ts-outline .ts-outline-narrowed'))") == "true";
            if (!widened) await Task.Delay(100);
        }
        var afterSwitch = ReadStringList(await AnswerAsync(TestingWeb, LinePillsScript)).Count;
        _log.Line($"  tests: failures only switched in the log ({failing}): Lines narrowed={narrowed}, {whileNarrowed} of {listed} line(s) listed; "
                  + $"off again: widened={widened}, {afterSwitch} line(s) listed, as before={afterSwitch == listed}");

        // THE RESET (ADR-411 D13; R-1), made the way an author makes it: by building. The
        // build asks the page that owns the run to empty it, and the page the build then
        // loads is handed no last run. What is read back is the new page and the sidecar.
        const string tinted = "String(document.querySelectorAll('#ts-outline .ts-outline-pill[class*=\"ts-verdict-\"]').length)";
        var tintedBefore = await AnswerAsync(TestingWeb, tinted);
        var savedBefore = _testingLoad?.Store.ViewState?[TestingSession.LastRunKey] is not null;
        var tabBefore = _rightTab;
        var loadBefore = _testingLoad?.LoadId;
        var outcome = await BuildAsync();
        var answer = LastRunResetAnswer ?? "not asked";
        var emptied = await WaitForAsync(() => TestRunVerdict.Length == 0, TimeSpan.FromSeconds(10));
        var rebooted = false;
        for (var wait = 0; wait < 300 && !rebooted; wait++)
        {
            rebooted = await AnswerAsync(TestingWeb, "String(!!window.__sharpeeTestingSurface&&!document.body.classList.contains('ts-busy'))") == "true";
            if (!rebooted) await Task.Delay(200);
        }
        await _logRelay.WhenDrainedAsync();
        await Task.Delay(300);
        // With no run the page has no cells: it says where the run stands, and nothing else.
        var logAfter = await AnswerAsync(TestRunWeb,
            "(function(){var p=document.querySelector('#ts-run-results .ts-pending-note');return p?p.textContent:'none';})()");
        var logLeft = await AnswerAsync(TestRunWeb,
            "(function(){var r=document.getElementById('ts-run-results');if(!r)return 'no page';"
            + "return r.querySelectorAll('.ts-log-tab').length+' tab(s) and '+r.querySelectorAll('.ts-line-row').length+' line row(s)';})()");
        var savedAfter = _testingLoad?.Store.ViewState?[TestingSession.LastRunKey] is not null;
        // Read off the page the build loaded: the session it was booted with.
        var handedRun = await AnswerAsync(TestingWeb,
            "(function(){var s=window.__SHARPEE_TESTING_SESSION__;return s?String(!!(s.view&&s.view.lastRun)):'no session';})()");
        _log.Line($"  tests: a build reset the run: build {outcome}, new Tests page={_testingLoad?.LoadId != loadBefore}, "
                  + $"settled={rebooted}, handed a last run={handedRun}, work tab moved={tabBefore != _rightTab}, "
                  + $"report group {(ReportGroupOpen ? $"open on {ReportTabTitle(_reportTab)}" : "folded")}");
        _log.Line($"  tests: run reset: page answered {answer}; strip emptied={emptied}, strip verdict \"{TestRunVerdict}\", "
                  + $"the log says \"{logAfter}\" with {logLeft} left, Lines tinted before={tintedBefore} after={await AnswerAsync(TestingWeb, tinted)}, "
                  + $"saved last run before={savedBefore} after={savedAfter}");
    }

    /// <summary>
    /// The Testing page's driver's last word on its own work (`driver: boot line … : ok`, or
    /// why a visit did not finish), as it posted it on `testingConsole`. A visit that stalls
    /// still leaves the page settled, so the title and the tab alone do not say how it ended.
    /// </summary>
    private string LastDriverTrace() => Trim(_lastPost.GetValueOrDefault("testingConsole", "<no trace>"), 120);

    /// <summary>The Cards tab's title, read off the real Testing page.</summary>
    private const string CardsTitleScript = "(document.getElementById('ts-tab-cards')||{}).textContent";

    /// <summary>Which of the Testing page's two tabs is selected: `lines`, `cards`, or `none`.</summary>
    private const string SelectedTabScript =
        "(function(){var t=document.querySelector('#ts-tabs .ts-tab-selected');return t?t.dataset.tsTab:'none';})()";

    /// <summary>
    /// Runs script in a pane's view and answers with the text it returned. A door may hand a
    /// string back as it is or as a JSON string literal; either reads the same here.
    /// </summary>
    private async Task<string> AnswerAsync(Avalonia.Controls.NativeWebView view, string script)
    {
        var answer = await EvaluateAsync(view, script);
        if (!answer.StartsWith('"')) return answer;
        try
        {
            return JsonSerializer.Deserialize<string>(answer) ?? answer;
        }
        catch (JsonException)
        {
            return answer;
        }
    }

    /// <summary>A JSON array of strings a page answered with; empty when the answer is anything else.</summary>
    private static IReadOnlyList<string> ReadStringList(string answer)
    {
        try
        {
            return JsonSerializer.Deserialize<List<string>>(answer) ?? new List<string>();
        }
        catch (JsonException)
        {
            return Array.Empty<string>();
        }
    }
}
