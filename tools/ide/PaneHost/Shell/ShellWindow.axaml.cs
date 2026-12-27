// The shell — the window an installed Chord Ava opens.
//
// IT STAYS OPEN. Until 2026-09-16 this ran its scripted sequence and then closed itself
// unless --hold was passed, which is correct for an evaluation harness and wrong for an
// application. The window holds by default; only `--app-exit-state` drives it and exits.
//
// IT OPENS A STORY THE PERSON CHOOSES. Until 2026-09-17 the only story this shell could
// ever open was the development one RepoPaths named — null in a bundle — so an installed
// app had no way to open anything at all (GH #482). A story is now a parameter
// (StoryProject): File ▸ Open Story… picks one, New Story scaffolds one from the story
// template (StoryScaffold), and Build, Check and Run Tests run against whichever is open. The
// last story is remembered across launches (ShellState) and reopened when Settings says so;
// otherwise the launch stops at the landing page (LaunchGate, GH #479) over the empty shell.
//
// ITS PARTS: chrome band, the editor over its tab bar, one right-hand column, and a status
// bar (ADR-411 D1, D2). The column is three groups (ShellWindow.RightColumn.cs): Project
// and Index (ShellWindow.TopGroup.cs); the work tabs Play, Tests, World, Phrases, Language, Build,
// Docs and Publish, the real web panes and the World map among them; and the report group
// (ShellWindow.ReportGroup.cs). It began as a mirror of MainWindow.swift; the rail, the
// left pane and the bottom panel that mirror had are gone.
//
// IT CARRIES THE PANES, NOT JUST A VIEW OF THEM. The right column's Play, Tests and
// Docs tabs navigate through the door, and the host relays each turn record the client
// posts back into the testing surface (PaneRelay) — without that relay the panes load
// and then sit inert, because the surface advances only on records handed to it.
//
// HOW IT IS TESTED. PaneHost.Tests/ShellWindowRouteTests.cs drives this window under
// headless Avalonia through the internal constructor (a pane door, an app-data directory,
// no startup). `--app-exit-state <story> [--then <story>]` is the real-path run: the whole
// authoring loop on a real story through LoopbackPaneDoor and the web engine, then exit.
// The evaluation probes (`--shell-probe`, `--pane-exit-state`) were removed 2026-11-29 (GH #498).
//
// Public interface: ShellWindow, constructed by App as the default window; the internal
// constructor and route methods are the test seam.
// Owner context: tools/ide — the Avalonia desktop head. Ported from the O6
// evaluation spike 2026-09-16; the evidence for its shape is that evaluation's record.

using Avalonia.Controls;
using Avalonia.Interactivity;
using Avalonia;
using Avalonia.Media;
using Avalonia.Platform.Storage;
using Avalonia.Threading;
using AvaloniaEdit.Document;
using PaneHost.Editor;
using PaneHost.Hosting;
using PaneHost.Protocol;
using PaneHost.Theme;

namespace PaneHost.Shell;

public partial class ShellWindow : Window
{
    /// <summary>The story this window has open, or null when none is.</summary>
    private StoryProject? _project;

    /// <summary>
    /// One open document: its file, its text, where the caret was, and whether it has
    /// unsaved changes. The editor used to hold exactly one file and replace it on every
    /// open, so a second file cost you the first (GH #489).
    /// </summary>
    private sealed class OpenDocument
    {
        public required string Path { get; init; }
        public required TextDocument Document { get; init; }
        public int CaretOffset { get; set; }
        public bool Dirty { get; set; }

        /// <summary>The watcher on this document's file (ShellWindow.ExternalChanges.cs); null once closed.</summary>
        public FileSystemWatcher? Watcher { get; set; }

        /// <summary>True while an outside change under unsaved edits awaits the author's choice.</summary>
        public bool Conflicted { get; set; }

        /// <summary>True while a burst of watcher events for this file settles (ShellWindow.ExternalChanges.cs).</summary>
        public bool ChangeSettling { get; set; }

        /// <summary>
        /// The file's text as the editor last read or wrote it, so the watcher can tell the
        /// editor's own save from a write by something else.
        /// </summary>
        public required string KnownDiskText { get; set; }

        /// <summary>True for a file a transaction created that has not been written yet.</summary>
        public bool NeverSaved { get; set; }
    }

    /// <summary>Every open document, in tab order.</summary>
    private readonly List<OpenDocument> _documents = new();

    /// <summary>Index into <see cref="_documents"/>, or -1 when nothing is open.</summary>
    private int _activeDocument = -1;

    /// <summary>Counts every edit to any open document, so a lex can tell it was overtaken.</summary>
    private int _edits;

    /// <summary>True while an edit-driven highlight is running.</summary>
    private bool _highlighting;

    /// <summary>True when an edit arrived during that run, so one more pass follows it.</summary>
    private bool _highlightAgain;

    /// <summary>The file shown in the editor, or null when nothing is open.</summary>
    private string? _openFile =>
        _activeDocument >= 0 && _activeDocument < _documents.Count ? _documents[_activeDocument].Path : null;

    /// <summary>True while a toolchain command is running, so a second one cannot start on top of it.</summary>
    private bool _running;

    /// <summary>Cancels the running toolchain command; null when none is running.</summary>
    private CancellationTokenSource? _commandCts;

    /// <summary>The last check's records and the story text it read; null before the first check.</summary>
    private ComposeRun? _composeRun;

    /// <summary>The editor's diagnostic underlines for the active document.</summary>
    private readonly DiagnosticUnderlines _underlines = new();

    /// <summary>How many underlines the editor draws now, for the route tests to read back.</summary>
    internal int UnderlineCount => _underlines.MarkCount;

    /// <summary>The matched-bracket mark beside the caret.</summary>
    private readonly BracketHighlight _brackets = new();

    /// <summary>The matched-bracket mark, for the route tests to read back.</summary>
    internal BracketHighlight Brackets => _brackets;

    /// <summary>Marks the bracket beside the caret and its partner, or clears the mark.</summary>
    private void RefreshBracketMatch()
    {
        if (Editor.Document is { } document) _brackets.Show(document, Editor.CaretOffset);
        else _brackets.Clear();
        Editor.TextArea.TextView.InvalidateLayer(_brackets.Layer);
    }

    /// <summary>Where the pointer last pressed in the editor, so the context menu knows what it opened over.</summary>
    private Point? _contextPoint;

    /// <summary>
    /// The story path given to `--app-exit-state &lt;path&gt;`, or null when this is not that run.
    ///
    /// That run drives the same methods the File and Story menus invoke — open, build,
    /// save, check, run tests — against a story the run names, so an INSTALLED bundle can
    /// be put through the whole authoring loop without a person clicking. It is the
    /// real-path test for GH #482: nothing about the toolchain, the filesystem or the panes
    /// is stubbed, and the only thing it does not exercise is the click plumbing itself,
    /// which cannot construct an unwired item (see <c>Item</c>).
    /// </summary>
    private static string? AppExitStateStory
    {
        get
        {
            var args = Environment.GetCommandLineArgs();
            var at = Array.IndexOf(args, "--app-exit-state");
            return at >= 0 && at + 1 < args.Length ? args[at + 1] : null;
        }
    }

    /// <summary>
    /// The second story `--then &lt;path&gt;` names for an `--app-exit-state` run, or null.
    /// The run opens it in the same window after the first, which is the real-path case for
    /// a late post from the first story's page (GH #855).
    /// </summary>
    private static string? AppExitStateThen
    {
        get
        {
            var args = Environment.GetCommandLineArgs();
            var at = Array.IndexOf(args, "--then");
            return at >= 0 && at + 1 < args.Length ? args[at + 1] : null;
        }
    }
    private static string? WorldIndex => RepoPaths.WorldIndex;
    private static string LexerServer => RepoPaths.EditorBridge;
    private static string VendoredNode => RepoPaths.Node;

    private readonly ProbeLog _log = new(Path.Combine(RepoPaths.DevOut, "shell-log.txt"));
    private readonly ChordColorizer _colorizer = new();

    /// <summary>The editor's colorizer, for the route tests to read the colours back from.</summary>
    internal ChordColorizer Colorizer => _colorizer;
    private ChordLexerService? _lexer;

    // The shell names a door, never a mechanism. Which door this is belongs to the
    // platform slice that supplies it (ADR-341 D3); everything below works the same
    // whether it is loopback, a virtual-host mapping, or a registered URI scheme.
    private readonly IPaneDoor _door;

    /// <summary>True when loading the window runs the app's startup (<see cref="RunAsync"/>).</summary>
    private readonly bool _runStartup;

    /// <summary>The app-data directory the sidecars live under, or null for <see cref="RepoPaths.ApplicationData"/>.</summary>
    private readonly string? _applicationData;

    /// <summary>
    /// The page load the testing pane is showing, and the story and sidecar it was loaded
    /// for. Every testing-pane route reads its story and its sidecar from here, never from
    /// <see cref="_project"/>: the one view is reused for every story, and a post the
    /// previous story's page sent can arrive after the next story is open (GH #855).
    /// </summary>
    /// <param name="LoadId">The <see cref="PaneServer.LoadId"/> the page was served under.</param>
    /// <param name="Project">The story the page was loaded for.</param>
    /// <param name="Store">That story's view-state sidecar.</param>
    private sealed record TestingLoad(string LoadId, StoryProject Project, TestingSessionStore Store);

    /// <summary>The testing pane's current load, or null when it shows no story's page.</summary>
    private TestingLoad? _testingLoad;

    /// <summary>
    /// The load each refused testing-pane post carried, in order (GH #855): a post from a load
    /// that is not current, or from none. The exit-state run reads it to name what was refused.
    /// </summary>
    private readonly List<string?> _refusedTestingLoads = new();

    /// <summary>The host→page half of the testing round trip; see <see cref="PaneRelay"/>.</summary>
    private readonly PaneRelay _relay;

    /// <summary>The run's own delivery queue into the Testing page — same ordering problem, different entry point.</summary>
    private readonly PaneRelay _runRelay;

    /// <summary>The Test run log's delivery queue: the Testing page's snapshots, in the order it posted them (ShellWindow.TestRun.cs).</summary>
    private readonly PaneRelay _logRelay;

    /// <summary>How many messages each shim handler has posted to the host this run.</summary>
    private readonly Dictionary<string, int> _paneMessages = new();

    /// <summary>The most recent body posted under each handler other than turnEvents.</summary>
    private readonly Dictionary<string, string> _lastPost = new();

    /// <summary>Turn records posted by the TESTING pane alone, which is what the relay carries.</summary>
    private int _testingRecords;

    /// <summary>The window an installed app opens: the loopback door, the real app data, startup on load.</summary>
    public ShellWindow() : this(new LoopbackPaneDoor(), applicationData: null, runStartup: true)
    {
    }

    /// <summary>
    /// The window with its door and data directory named — the seam the headless route
    /// tests drive (PaneHost.Tests/ShellWindowRouteTests.cs).
    /// </summary>
    /// <param name="door">The pane door; the app's is <see cref="LoopbackPaneDoor"/>.</param>
    /// <param name="applicationData">Where the sidecars live, or null for <see cref="RepoPaths.ApplicationData"/>.</param>
    /// <param name="runStartup">
    /// False to skip <see cref="RunAsync"/> on load, so a test opens exactly the stories it
    /// names and the window never closes itself.
    /// </param>
    /// <param name="menuShape">
    /// The menu conventions to build to, or null for the running platform's
    /// (<see cref="MenuShapes.Current"/>); a test names one to build the other platform's menu.
    /// </param>
    internal ShellWindow(IPaneDoor door, string? applicationData, bool runStartup, MenuShape? menuShape = null)
    {
        _door = door ?? throw new ArgumentNullException(nameof(door));
        _menuShape = menuShape ?? MenuShapes.Current;
        AskReloadOverEdits = fileName => ExternalChangeDialog.AskAsync(this, fileName);
        AskCreateStory = dialog => dialog.AskAsync(this);
        ShowNotice = (heading, text) => NoticeDialog.ShowAsync(this, heading, text);
        _applicationData = applicationData;
        _runStartup = runStartup;
        InitializeComponent();

        // The window's own geometry, before it is shown and before any story (parity row 15a).
        ApplyStoredGeometry();
        WireLayout();

        // The status bar's version line (ADR-279 D1): the app version alone until the
        // toolchain's `sharpee --version` answers, as MainWindow.swift's StatusBarView does.
        Title = AppIdentity.ProductName;
        VersionText.Text = AppIdentity.StatusBarLabel(AppIdentity.Version, null, null);

        Editor.TextArea.TextView.LineTransformers.Add(_colorizer);

        // Return carries the line's indent, plus a level after an opening bracket, and the
        // bracket beside the caret marks its partner — AutoIndenter.swift and
        // BracketMatcher.swift, ported (parity rows 27, 28).
        Editor.TextArea.IndentationStrategy = new ChordIndentationStrategy();

        WireIndentation();
        Editor.TextArea.TextView.BackgroundRenderers.Add(_brackets);
        Editor.TextArea.Caret.PositionChanged += (_, _) => RefreshBracketMatch();
        WireReveal();
        WirePhrases();
        WireLanguage();
        WirePhraseTypeAhead();
        WireEditCheck();

        // The compose diagnostics surface (ADR-258 D5, ADR-409 D7.2): underlines in the
        // editor, and a context menu that offers the fix under the pointer and Fix All.
        Editor.TextArea.TextView.BackgroundRenderers.Add(_underlines);
        Editor.AddHandler(PointerPressedEvent, (_, e) => _contextPoint = e.GetPosition(Editor),
            RoutingStrategies.Tunnel, handledEventsToo: true);
        WireHistory();
        Editor.ContextMenu = new ContextMenu();
        Editor.ContextMenu.Opening += (_, _) => FillEditorContextMenu();

        // Before the underlying web view is created: some doors must name their
        // script-message handler at this moment and cannot do it later.
        _door.Configure(PlayWeb);
        _door.Configure(TestingWeb);
        _door.Configure(DocsWeb);
        _door.Configure(TestRunWeb);
        _relay = new PaneRelay(script => _door.EvaluateAsync(TestingWeb, script), _log.Line);
        _runRelay = new PaneRelay(
            script => _door.EvaluateAsync(TestingWeb, script), _log.Line, RunLineBatch);
        _logRelay = new PaneRelay(
            script => _door.EvaluateAsync(TestRunWeb, script), _log.Line, RunSnapshotBatch);
        _door.MessageReceived += OnPaneMessage;

        RightTabs.Tabs = Enum.GetNames<RightTab>();
        EditorTabs.Documents = Array.Empty<string>();

        RightTabs.Selected += index => _ = ShowRightTabAsync((RightTab)index);

        WorldTabs.Tabs = WorldSubPaneTitles;
        WorldTabs.Selected += ShowWorldSubPane;
        WorldResearch.Findings.FindingActivated += destination => _ = RevealWorldDestinationAsync(destination);
        WorldMap.RoomActivated += destination => _ = RevealWorldDestinationAsync(destination);
        WireIncomplete();
        WirePlayErrors();
        WireRightColumn();
        WirePublish();
        WirePlayHeader();
        IndexPane.RowActivated += span => _ = RevealAsync(span);
        ProjectPane.FileSelected += path => _ = OpenAsync(path);
        EditorTabs.Selected += SwitchToDocument;
        EditorTabs.Closed += index => _ = CloseDocumentAsync(index);

        // The band's two buttons make the same choice View ▸ Appearance does, so the menu's
        // check never disagrees with what a button just did.
        LightButton.Click += (_, _) => AppearancePreference.Choice = AppearanceChoice.Light;
        DarkButton.Click += (_, _) => AppearancePreference.Choice = AppearanceChoice.Dark;
        WireFont();
        BuildButton.Click += (_, _) => _ = BuildAsync();
        CheckButton.Click += (_, _) => _ = ComposeAsync();

        InstallMenu();
        PaintChrome();
        ThemeTokens.Changed += PaintChrome;
    }

    /// <summary>The menu conventions this window's menu is built to (parity row 57).</summary>
    private readonly MenuShape _menuShape;

    /// <summary>The menu conventions this window's menu is built to, for the tests to read back.</summary>
    internal MenuShape MenuShape => _menuShape;

    /// <summary>
    /// The menu bar, mirroring the shipping Chord Writer's own
    /// (tools/ide/SharpeeIDE/Menus/MenuBuilder.swift): App, File, Edit, View, Build, Test,
    /// Window, with the same items, order and key equivalents.
    ///
    /// ON THE WINDOWS SHAPE THERE IS NO APP MENU (parity row 57). Settings… and Exit close the
    /// File menu, About sits alone under Help, every Cmd is a Ctrl, and Redo is Ctrl+Y. The
    /// bar is drawn in the window by the NativeMenuBar in ShellWindow.axaml, which shows only
    /// on this shape; a drawn menu shows a gesture without acting on it, so each item's key
    /// is also bound on the window (see <see cref="Item"/>).
    ///
    /// WHERE THIS HEAD CANNOT YET DO SOMETHING, THE ITEM IS DISABLED RATHER THAN ABSENT OR
    /// LYING. An item that renders and does nothing is the defect that started this
    /// (GH #482); an item quietly dropped hides how far the port actually is. A greyed item
    /// says both things honestly: the shipping app has this, and this head does not yet.
    /// The gaps are listed in GH #488.
    /// </summary>
    private void InstallMenu()
    {
        // The two import commands apply only while a Chord file of the open story is active,
        // as the macOS head's menu validation has it; each menu re-checks as it opens.
        var windows = _menuShape == MenuShape.Windows;
        var newImport = NewImportItem = Item("New Import…", "Cmd+Shift+N", () => _ = NewImportAsync());
        var extract = ExtractImportItem = Item("Extract Selection to Import…", null, () => _ = ExtractSelectionToImportAsync());

        var file = Menu("File",
            Item("New Story…", "Cmd+N", () => _ = NewStoryAsync()),
            newImport,
            Item("Open Project…", "Cmd+O", () => _ = OpenProjectDialogAsync()),
            Recent(),
            Separator(),
            Item("Save", "Cmd+S", () => _ = SaveAsync()),
            Separator(),
            Item("Close", "Cmd+W", Close));
        if (windows)
        {
            // Where the macOS app-name menu holds these two (InstallAppMenuItems).
            file.Menu!.Add(Separator());
            file.Menu!.Add(Item("Settings…", "Cmd+OemComma", () => SettingsWindow.ShowShared()));
            file.Menu!.Add(Separator());
            file.Menu!.Add(Item("Exit", null, ExitApplication));
        }

        // The Edit keys are the focused text control's own on Windows, so the window binds
        // none of them: a window binding would send a dialog field's Ctrl+C to the editor.
        var edit = Menu("Edit",
            Item("Undo", "Cmd+Z", UndoInEditor, bindKey: false),
            Item("Redo", windows ? "Ctrl+Y" : "Cmd+Shift+Z", RedoInEditor, bindKey: false),
            Separator(),
            Item("Cut", "Cmd+X", () => Editor.Cut(), bindKey: false),
            Item("Copy", "Cmd+C", () => Editor.Copy(), bindKey: false),
            Item("Paste", "Cmd+V", () => Editor.Paste(), bindKey: false),
            Item("Select All", "Cmd+A", () => Editor.SelectAll(), bindKey: false),
            Separator(),
            extract);
        file.Menu!.NeedsUpdate += (_, _) => RefreshImportItems();
        edit.Menu!.NeedsUpdate += (_, _) => RefreshImportItems();

        var view = Menu("View",
            // "D1", not "1": KeyGesture.Parse reads a bare digit as the Key enum's numeric
            // value, so "Cmd+1" was Cmd+Cancel and the item never had a working key.
            // Folds and unfolds the top group; it was "Project Pane" while the list had a
            // pane of its own on the left (ADR-411 D2).
            Item("Project and Index", "Cmd+D1", () => SetTopGroupOpen(!TopGroupOpen)),
            // The Phrases grid in a window; no key of its own yet (issue 897).
            Item("Phrases…", null, OpenPhrasesWindow),
            Separator(),
            Item("Word Wrap", null, () => Editor.WordWrap = !Editor.WordWrap),
            Separator(),
            FontMenu(),
            AppearanceMenu());

        var build = Menu("Build",
            Item("Build", "Cmd+B", () => _ = BuildAsync()),
            Separator(),
            Item("Cancel Build", "Cmd+.", CancelCommand),
            Separator(),
            ShippedThemesMenu(),
            Separator(),
            Item("Publish…", null, () => _ = PublishAsync()));

        var test = Menu("Test",
            Item("Run Tests", "Cmd+U", () => _ = RunTestsAsync()),
            Item("Testing Play Surface", "Cmd+Alt+U", () => { RightTabs.ActiveIndex = (int)RightTab.Tests; _ = ShowRightTabAsync(RightTab.Tests); }),
            Separator(),
            AutoAssertionMenu(),
            Separator(),
            Item("Cancel Test Run", null, CancelCommand));

        // Windows has no Minimize key of the app's own, and calls Zoom "Maximize".
        var window = Menu("Window",
            Item("Minimize", windows ? null : "Cmd+M", () => WindowState = WindowState.Minimized),
            Item(windows ? "Maximize" : "Zoom", null, () => WindowState = WindowState == WindowState.Maximized
                ? WindowState.Normal
                : WindowState.Maximized),
            Separator(),
            Item("Bring All to Front", null, BringAllToFront));

        var menu = new NativeMenu();
        foreach (var top in new[] { file, edit, view, build, test, window }) menu.Add(top);

        if (windows)
        {
            menu.Add(Menu("Help", Item($"About {AppIdentity.ProductName}", null, () => ShowAbout())));
        }
        else
        {
            InstallAppMenuItems();
        }
        MenuBar.IsVisible = windows;

        // THE BAR IS THE WINDOW'S MENU; THE APP-NAME MENU IS THE APPLICATION'S. Measured
        // 2026-11-30 through System Events: with the bar set on the window alone, macOS shows
        // Chord Ava, File, Edit, View, Build, Test, Window, and the app-name menu shows the
        // items InstallAppMenuItems put there. The GH #485 fix had also set the bar on the
        // application; Avalonia.Native never rendered that replacement (it keeps the app
        // menu it built at startup), and once that original menu changed, its layout reset
        // threw "The menu being updated does not match". A global-menu Linux desktop
        // exports the window menu too.
        NativeMenu.SetMenu(this, menu);
    }

    /// <summary>The app-name menu Avalonia.Native built at startup, once this window has filled it.</summary>
    internal static NativeMenu? AppNameMenu { get; set; }

    /// <summary>
    /// Puts the app's own items into the macOS app-name menu: About in place of Avalonia's
    /// "About Avalonia", and Settings… (⌘,) in a group of its own below it. Idempotent, so a second window does not add them twice.
    /// </summary>
    /// <remarks>
    /// THE APP-NAME MENU IS THE NativeMenu AVALONIA.NATIVE PUT ON THE APPLICATION BEFORE ANY
    /// WINDOW EXISTED (About Avalonia, Services, Hide, Quit — logged 2026-11-30), and its
    /// exporter keeps rendering that object even after SetMenu replaces the property below. So
    /// the items go into that object; a leaf added to the replacement never appears anywhere.
    /// </remarks>
    private void InstallAppMenuItems()
    {
        if (AppNameMenu is not null) return;
        if (Application.Current is not { } app || NativeMenu.GetMenu(app) is not { } appName) return;

        // The item outlives this window, so it acts on whichever shell window is frontmost.
        var about = Item($"About {AppIdentity.ProductName}", null, () => FrontmostShell()?.ShowAbout());
        var avalonia = appName.Items.OfType<NativeMenuItem>()
            .FirstOrDefault(i => i.Menu is null && (i.Header?.StartsWith("About ", StringComparison.Ordinal) ?? false));
        var at = avalonia is null ? 0 : appName.Items.IndexOf(avalonia);
        if (avalonia is not null) appName.Items.Remove(avalonia);
        appName.Items.Insert(at, about);
        // Settings sits in its own group below About, as in MenuBuilder.swift; the separator
        // Avalonia.Native already has after About closes the group.
        appName.Items.Insert(at + 1, Separator());
        appName.Items.Insert(at + 2, Item("Settings…", "Cmd+OemComma", () => SettingsWindow.ShowShared()));
        AppNameMenu = appName;
    }

    /// <summary>
    /// Shows the About window over this one, carrying the toolchain versions read so far.
    /// One at a time: choosing About again while it is open brings that one forward.
    /// </summary>
    /// <returns>The About window shown.</returns>
    internal AboutWindow ShowAbout()
    {
        if (_about is { } open) { open.Activate(); return open; }
        var about = new AboutWindow(ToolchainVersions);
        about.Closed += (_, _) => _about = null;
        _about = about;
        about.Show(this);
        return about;
    }

    private AboutWindow? _about;

    /// <summary>The active shell window, else the most recently opened one; null when none is open.</summary>
    private static ShellWindow? FrontmostShell()
    {
        if (Application.Current?.ApplicationLifetime is not
            Avalonia.Controls.ApplicationLifetimes.IClassicDesktopStyleApplicationLifetime desktop) return null;
        var shells = desktop.Windows.OfType<ShellWindow>().ToList();
        return shells.FirstOrDefault(w => w.IsActive) ?? shells.LastOrDefault();
    }

    /// <summary>
    /// File ▸ Exit on the Windows shape: closes every window this app has open, which ends
    /// the app as closing the last one by hand does. Each window's own Closing still runs.
    /// </summary>
    private static void ExitApplication()
    {
        if (Application.Current?.ApplicationLifetime is not
            Avalonia.Controls.ApplicationLifetimes.IClassicDesktopStyleApplicationLifetime desktop) return;
        CloseAll(desktop.Windows);
    }

    /// <summary>Closes each of the given windows, in order.</summary>
    /// <param name="windows">The windows to close; copied first, since closing one changes the app's list.</param>
    internal static void CloseAll(IEnumerable<Window> windows)
    {
        foreach (var open in windows.ToList()) open.Close();
    }

    /// <summary>Window ▸ Bring All to Front: raises every window this app has open.</summary>
    private static void BringAllToFront()
    {
        if (Application.Current?.ApplicationLifetime is not
            Avalonia.Controls.ApplicationLifetimes.IClassicDesktopStyleApplicationLifetime desktop) return;
        foreach (var open in desktop.Windows.ToList()) open.Activate();
    }

    /// <summary>The File ▸ Open Recent submenu, rebuilt from what the shell remembers.</summary>
    private NativeMenuItem Recent()
    {
        var recent = new NativeMenuItem("Open Recent") { Menu = new NativeMenu() };
        foreach (var path in ShellState.Recent)
        {
            var item = new NativeMenuItem(Path.GetFileNameWithoutExtension(path));
            item.Click += (_, _) =>
            {
                if (StoryProject.Resolve(path) is { } project) _ = OpenProjectAsync(project);
                else Report($"open recent: {path} is no longer a story this shell can open.");
            };
            recent.Menu!.Add(item);
        }
        if (ShellState.Recent.Count == 0)
            recent.Menu!.Add(new NativeMenuItem("No Recent Stories") { IsEnabled = false });
        return recent;
    }

    // ── menu construction ────────────────────────────────────────────────────

    /// <summary>A top-level menu holding the given items.</summary>
    private static NativeMenuItem Menu(string header, params NativeMenuItemBase[] items)
    {
        var top = new NativeMenuItem(header) { Menu = new NativeMenu() };
        foreach (var item in items) top.Menu!.Add(item);
        return top;
    }

    /// <summary>A submenu holding the given items.</summary>
    private static NativeMenuItem Submenu(string header, params NativeMenuItemBase[] items) =>
        Menu(header, items);

    private static NativeMenuItemBase Separator() => new NativeMenuItemSeparator();

    /// <summary>A menu item that actually does something when chosen.</summary>
    /// <param name="header">The item's title.</param>
    /// <param name="gesture">The macOS gesture as text, shaped by <see cref="MenuShapes.Gesture"/>; null for none.</param>
    /// <param name="onClick">What choosing the item does.</param>
    /// <param name="bindKey">
    /// False when the key already belongs to the focused control on the Windows shape, so the
    /// item shows the gesture and the window does not bind it. Ignored on the macOS shape,
    /// where the platform's menu acts on every gesture itself.
    /// </param>
    private NativeMenuItem Item(string header, string? gesture, Action onClick, bool bindKey = true)
    {
        var item = new NativeMenuItem(header);
        if (MenuShapes.Gesture(_menuShape, gesture) is { } keys)
        {
            item.Gesture = keys;
            if (_menuShape == MenuShape.Windows && bindKey)
                KeyBindings.Add(new Avalonia.Input.KeyBinding { Gesture = keys, Command = new MenuCommand(onClick) });
        }
        item.Click += (_, _) => onClick();
        return item;
    }

    /// <summary>
    /// An item the shipping app has and this head does not yet: shown, greyed, inert.
    /// It is a visible admission of a gap rather than a promise the app cannot keep.
    /// </summary>
    private NativeMenuItem NotYet(string header, string? gesture)
    {
        var item = new NativeMenuItem(header) { IsEnabled = false };
        if (MenuShapes.Gesture(_menuShape, gesture) is { } keys) item.Gesture = keys;
        return item;
    }

    /// <summary>Repaints the parts of the chrome that are plain controls rather than drawn surfaces.</summary>
    private void PaintChrome()
    {
        Background = ThemeTokens.EditorBackground;
        Chrome.Background = ThemeTokens.RailBackground;
        StatusBar.Background = ThemeTokens.Accent;
        BuildPill.Foreground = ThemeTokens.StatusBarText;
        StatusText.Foreground = ThemeTokens.StatusBarText;
        VersionText.Foreground = ThemeTokens.StatusBarText;
        StoryTitle.Foreground = ThemeTokens.Foreground;
        Editor.Background = ThemeTokens.EditorBackground;
        Editor.Foreground = ThemeTokens.Foreground;
        // The colorizer's runs hold ThemeTokens' brushes, whose colours just flipped in place;
        // AvaloniaEdit caches its built visual lines, so they are rebuilt to draw the new ones.
        Editor.TextArea.TextView.Redraw();
    }

    /// <summary>Stops the editor's lexer service with the window, so its node process does not outlive it.</summary>
    protected override void OnClosed(EventArgs e)
    {
        ForgetDocuments();
        _lexer?.Dispose();
        _lexer = null;
        StopCompletion();
        StopLanguage();
        base.OnClosed(e);
    }

    protected override void OnLoaded(RoutedEventArgs e)
    {
        base.OnLoaded(e);
        if (_runStartup) _ = RunAsync();
    }

    private async Task RunAsync()
    {
        try
        {
            // The stored View ▸ Appearance choice; System, which follows the OS, when none is.
            AppearancePreference.Apply();
            _log.Line($"appearance: {AppearancePreference.DisplayName(AppearancePreference.Choice)}, IsDark={ThemeTokens.IsDark}");

            // The world index is a machine-local artifact (SHARPEE_IDE_WORLD_INDEX), not
            // checked in. Absent, the map draws empty and says so rather than failing.
            if (WorldIndex is { } worldIndex)
            {
                LoadWorldViews(worldIndex);
                _log.Line($"world map: {WorldMap.RoomCount} rooms, {WorldMap.ConnectionCount} connections "
                          + $"({WorldMap.DoorCount} with doors), {WorldMap.LevelCount} levels, "
                          + $"{WorldMap.DisplacedCount} displaced — from the real world-index output");
            }
            else
            {
                _log.Line("world map: no world index configured (SHARPEE_IDE_WORLD_INDEX unset) — drawing empty");
            }

            await StartEditorAsync();

            // The version read runs beside the story open rather than ahead of it: a node
            // start is not worth holding the first story for. The exit-state run waits for
            // it so the boot log carries the result.
            var versions = FetchToolchainVersionsOnceAsync(HostServices.Current);

            if (AppExitStateStory is not null) { await versions; await RunAppExitStateAsync(); }
            else { await OpenStartupStoryAsync(); await versions; }

            // Every later Finder double-click or "Open With" lands here (T-1, GH #850).
            StoryOpenRequests.Shared.Attach(project =>
                Dispatcher.UIThread.Post(() => _ = OpenProjectAsync(project)));

        }
        catch (Exception ex)
        {
            // An app does not exit because one surface failed to start. The window stays
            // up with whatever did start, and the failure is named in the log.
            _log.Line($"shell: FAILED with {ex.GetType().Name}: {ex.Message}");
        }

        if (AppExitStateStory is null)
        {
            // --light leaves the shell in the light palette, so the flip has a
            // second screenshot rather than only a pixel value.
            if (Environment.GetCommandLineArgs().Contains("--light")) ThemeTokens.Apply(dark: false);
            _log.Line($"shell: open, IsDark={ThemeTokens.IsDark}");
            return;
        }
        _lexer?.Dispose();
        _door.Dispose();
        await Task.Delay(400);
        Dispatcher.UIThread.Post(Close);
    }

    /// <summary>
    /// Starts the lexer service the editor colours from, when its bundle is present. Internal
    /// so the route tests can start it on a window built without the startup sequence.
    /// </summary>
    internal async Task StartEditorAsync()
    {
        if (!File.Exists(LexerServer))
        {
            _log.Line($"editor: no lexer bridge at {LexerServer} — opening without highlighting");
        }
        else
        {
            _lexer = new ChordLexerService(VendoredNode, LexerServer);
            await _lexer.StartAsync();
        }

        StatusText.Text = RepoPaths.IsBundled ? "sharpee (bundled toolchain)" : "sharpee (vendored)";
    }

    /// <summary>
    /// Opens whatever this launch should start with: a story the OS launched the app to
    /// open (Finder, "Open With", the command line), else the story open when the app last
    /// closed when Settings says to reopen it, else the landing page (parity row 11,
    /// GH #479) over the empty shell. The order is <see cref="LaunchChoice.Choose"/>'s.
    /// </summary>
    internal async Task OpenStartupStoryAsync()
    {
        var reopenLast = ShellState.ReopenLastStory;
        var choice = LaunchChoice.Choose(
            StoryOpenRequests.Shared.TakePending(),
            StoryProject.Resolve(ShellState.LastStoryFile),
            reopenLast);
        _log.Line($"startup: reopen last story at launch is {(reopenLast ? "on" : "off")}");

        if (choice.Project is { } project)
        {
            _log.Line(choice.Why == LaunchChoice.Reason.Requested
                ? $"startup: opening the story the app was launched with — {project.Id}"
                : $"startup: reopening the last story — {project.Id}");
            await OpenProjectAsync(project);
            return;
        }

        _log.Line("startup: no story to open — the landing page, over an empty shell");
        ShowEmptyState();
        await StartPanesAsync();
        await ShowOpeningTabAsync();
        // Not awaited: the gate lasts until the author chooses, and the rest of startup
        // (the version check, later open requests) must not wait on that.
        _ = RunLaunchGateAsync();
    }

    /// <summary>Puts the chrome in its nothing-is-open state without pretending a story is there.</summary>
    internal void ShowEmptyState()
    {
        _project = null;
        ForgetDocuments();
        _activeDocument = -1;
        // No story, so no IR: the Index empties and the title falls back to the product name.
        _irTree.Reset(null);
        RefreshFromIr();
        BuildPill.Text = "—";
        RefreshEditorTabs();
        Editor.Document = new TextDocument(string.Empty);
        ProjectPane.Load(string.Empty);
        RightTabs.Badges = new Dictionary<int, int>();
        PublishPane.SetStory(null);
    }

    /// <summary>
    /// Makes <paramref name="project"/> the open story: project pane, editor, panes, title,
    /// and the memory of it for the next launch.
    ///
    /// Opening a story builds it, checking first (ADR-411 D11, D13): Problems, Play, Tests,
    /// Research and the Map all come from that build, so the column shows the story as its
    /// source stands and not as it was last built. When the build stops at its check or
    /// fails, the panes load the last good build if there is one. A host with no toolchain
    /// cannot build, and opens the story on whatever build it already has.
    /// </summary>
    /// <param name="project">The story to open; already resolved from a path.</param>
    internal async Task OpenProjectAsync(StoryProject project)
    {
        // Whatever route opened this story, the launch is over: the landing page comes down.
        _launchGate?.Finish();

        // Read before the open moves anything, and held quiet until it is replayed: the
        // open's own tab moves must not replace what the author left (ShellWindow.Layout.cs).
        var storedLayout = ShellState.Layout;
        _layoutQuiet++;
        try
        {
            await LeaveStoryAsync();
            _project = project;
            _activeDocument = -1;
            // The completion service starts with the window's first story
            // (ShellWindow.PhraseTypeAhead.cs). A window built without the startup sequence
            // starts it itself, as it does the lexer service.
            if (_runStartup) _ = StartCompletionAsync();
            // The pages still in the panes are the story just left, and they stay there
            // while this story builds. Its Tests page keeps its load until the new one is
            // served, so a tree or view it saves late still lands in its own story
            // (GH #855). Its Play page is put aside now: an error it throws during this
            // story's build is refused, not listed as this story's.
            _playLoad = null;
            PlayHeader.SetLoaded(false);
            ProjectPane.Load(project.Folder);
            LoadIndex(project);
            _log.Line($"project pane: {ProjectPane.FileCount} file(s) from {project.Folder}");

            BuildPill.Text = project.IsBuilt ? "built" : "not built";
            ShellState.LastStoryFile = project.StoryFile;
            PublishPane.SetStory(project.StoryFile);

            await RestoreOpenFilesAsync(project);

            // A build that reaches its end has already served the panes and worked out the
            // World views. Any other outcome leaves that to here, from the last good build.
            var outcome = await BuildOnOpenAsync(project);
            // Another story was opened while this one built: the window is that story's
            // now, and its own open serves it.
            if (_project != project) return;
            if (outcome != BuildOutcome.Built)
            {
                await StartPanesAsync(afterBuild: outcome != BuildOutcome.NotRun);
                if (project.IsBuilt) await LoadWorldMapAsync(project);
            }
            await ShowOpeningTabAsync();
            await ReplayLayoutAsync(storedLayout, project);
        }
        finally
        {
            _layoutQuiet--;
        }
        PersistLayout();
    }

    /// <summary>
    /// Leaves the open story (#390): saves every document with unsaved edits, as closing a
    /// tab does, remembers the story's open files and active tab, then closes them all.
    /// Nothing an author typed is dropped by opening another story.
    /// </summary>
    private async Task LeaveStoryAsync()
    {
        if (_project is { } leaving)
        {
            foreach (var document in _documents.Where(d => d.Dirty).ToList())
            {
                WriteDocument(document);
                Report($"{Path.GetFileName(document.Path)} saved before opening another story");
            }
            RememberOpenFiles(leaving);
        }
        ForgetDocuments();
        // Async so that a failed write faults the task, as callers expect; nothing here waits.
        await Task.CompletedTask;
    }

    /// <summary>
    /// Reopens the files <paramref name="project"/> had open when it was last left, in tab
    /// order with its active tab, skipping any since deleted; a story never left opens its
    /// `.story` file alone.
    /// </summary>
    private async Task RestoreOpenFilesAsync(StoryProject project)
    {
        var remembered = ShellState.OpenFilesOf(project.StoryFile);
        if (remembered.Files.Count == 0)
        {
            await OpenAsync(project.StoryFile);
            return;
        }
        foreach (var file in remembered.Files) await OpenAsync(file);
        SwitchToDocument(remembered.Active);
        RememberOpenFiles(project);
        _log.Line($"editor: reopened {remembered.Files.Count} file(s) {project.Id} had open");
    }

    /// <summary>Records the open story's tabs, so a quit or a switch can give them back.</summary>
    private void RememberOpenFiles(StoryProject? project = null)
    {
        if ((project ?? _project) is not { } story) return;
        ShellState.RememberOpenFiles(story.StoryFile, _documents.Select(d => d.Path).ToList(), Math.Max(0, _activeDocument));
    }

    /// <summary>
    /// Writes one document's buffer to its file and leaves it clean, as Save does. It does not
    /// wait: an undo taken while a tab was still being written would change text that the close
    /// then threw away. A file never saved before gets its folder made, its watcher and its
    /// place in the project pane.
    /// </summary>
    /// <exception cref="IOException">The file could not be written; the document stays unsaved.</exception>
    /// <exception cref="UnauthorizedAccessException">The same, refused by the file system.</exception>
    private void WriteDocument(OpenDocument document)
    {
        ReconcileIdentity(document);
        var text = document.Document.Text;
        if (document.NeverSaved) Directory.CreateDirectory(Path.GetDirectoryName(document.Path)!);
        File.WriteAllText(document.Path, text);
        document.KnownDiskText = text;
        document.Dirty = false;
        if (!document.NeverSaved) return;
        document.NeverSaved = false;
        StartWatching(document);
        if (_project is { } project) ProjectPane.Load(project.Folder);
    }

    /// <summary>
    /// Saves every open file with unsaved changes, as every command that reads the story from
    /// disk does before it starts (ADR-416 D3). Each is tried: one that cannot be written does
    /// not stop the others, and those saved stay saved.
    /// </summary>
    /// <param name="command">What the author started, for the lines said.</param>
    /// <returns>Null when everything is saved; otherwise the line naming what was not, and the command must not start.</returns>
    private async Task<string?> SaveAllBeforeCommandAsync(string command)
    {
        var saved = new List<string>();
        var failed = new List<string>();
        foreach (var document in _documents.Where(d => d.Dirty).ToList())
        {
            var name = Path.GetFileName(document.Path);
            try
            {
                WriteDocument(document);
                saved.Add(document.Path);
                Report($"saved {name} before {command}");
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                failed.Add($"{name} could not be saved ({ex.Message})");
            }
        }
        if (saved.Count > 0)
        {
            RefreshEditorTabs();
            await AfterSaveAsync(saved);
        }
        if (failed.Count == 0) return null;
        var line = $"{command}: {string.Join("; ", failed)}, so {command} did not start.";
        Report(line);
        return line;
    }

    /// <summary>What follows from files having been written: the build is behind, and a test result is stale.</summary>
    private async Task AfterSaveAsync(IReadOnlyList<string> paths)
    {
        if (_project is not { } project) return;
        // A saved story is a story whose built output is now behind its source.
        if (paths.Contains(project.StoryFile, StringComparer.Ordinal)) BuildPill.Text = "unbuilt changes";
        // A saved source file moves the build id (ADR-357 D11): the testing pane re-judges
        // its last run against it, so a result for the older story reads as stale.
        if (paths.Any(path => path.EndsWith(".story", StringComparison.Ordinal) || path.EndsWith(".chord", StringComparison.Ordinal))
            && TestingSession.BuildIdentity(project.Folder, HostServices.Current.ToolchainShim) is { } build)
        {
            await _door.EvaluateAsync(TestingWeb,
                "window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.buildChanged"
                + " && window.__sharpeeTestingSurface.buildChanged(" + System.Text.Json.JsonSerializer.Serialize(build) + ")");
        }
    }

    /// <summary>
    /// File ▸ New Story…: the Create Story sheet, the scaffold, then the same open path
    /// every other story takes.
    /// </summary>
    internal async Task NewStoryAsync()
    {
        if (await CreateStoryProjectAsync() is { } project) await OpenProjectAsync(project);
    }

    /// <summary>
    /// Where the Create Story sheet roots its default location, or null for the author's
    /// new-stories folder (<see cref="StoriesFolderPreference.Folder"/>: the one chosen in
    /// Settings, else Documents). A test names a scratch directory so no run proposes the
    /// developer's Documents.
    /// </summary>
    internal string? NewStoryRoot { get; set; }

    /// <summary>
    /// Shows a Create Story sheet and returns what the author asked for. The sheet as a
    /// dialog over this window by default; a route test drives the real sheet's controls.
    /// </summary>
    internal Func<CreateStoryDialog, Task<CreateStoryDialog.Request?>> AskCreateStory { get; set; }

    /// <summary>
    /// Shows a one-button notice and waits for it. A dialog over this window by default; a
    /// route test records what was said.
    /// </summary>
    internal Func<string, string, Task> ShowNotice { get; set; }

    /// <summary>
    /// Asks for a new story's title and location (parity row 12) and scaffolds it from the
    /// story template, without opening it.
    /// </summary>
    /// <returns>
    /// The new story, or null when the author cancelled or nothing was created. A refusal
    /// (an occupied folder, a missing template, a folder that cannot be written) is shown to
    /// the author in a notice and logged; nothing is written on those paths.
    /// </returns>
    internal async Task<StoryProject?> CreateStoryProjectAsync()
    {
        var request = await AskCreateStory(new CreateStoryDialog(NewStoryRoot ?? StoriesFolderPreference.Folder));
        if (request is null) return null;

        try
        {
            var project = StoryScaffold.CreateAt(request.Directory, request.Title);
            _log.Line($"create story: “{request.Title}” at {project.StoryFile}");
            return project;
        }
        catch (Exception error) when (error is StoryAlreadyExistsException or StoryDirectoryNotEmptyException
                                          or StoryTemplateMissingException or IOException or UnauthorizedAccessException)
        {
            _log.Line($"create story: refused — {error.Message}");
            var advice = error is StoryAlreadyExistsException occupied ? "\n" + occupied.RecoverySuggestion : "";
            await ShowNotice("The story could not be created", error.Message + advice);
            return null;
        }
    }

    /// <summary>
    /// Asks for a project folder and opens the story inside it, as File ▸ Open Project…
    /// does in the shipping app. A folder with no single unambiguous `.story` is reported
    /// rather than half-opened.
    /// </summary>
    private async Task OpenProjectDialogAsync()
    {
        var picked = await StorageProvider.OpenFolderPickerAsync(new FolderPickerOpenOptions
        {
            Title = "Open a Chord project",
            AllowMultiple = false,
        });

        var path = picked.Count > 0 ? picked[0].TryGetLocalPath() : null;
        if (path is null) return;

        var project = StoryProject.Resolve(path);
        if (project is null)
        {
            Report($"open: {Path.GetFileName(path)} holds no single .story this shell can open.");
            return;
        }
        await OpenProjectAsync(project);
    }

    /// <summary>
    /// Opens a file in the editor, or switches to it when it is already open. Each document
    /// keeps its own text, caret and dirty state; opening a second file no longer discards
    /// the first.
    /// </summary>
    /// <param name="path">The absolute path of the file to open.</param>
    /// <summary>
    /// Loads the Index tab from the story's IR, or empties it when there is no built IR
    /// to read. Called after a build and when a story is opened, so the tab reflects the
    /// story in front of the author rather than whichever one was open first.
    /// </summary>
    /// <param name="project">The open story, or null when none is.</param>
    private void LoadIndex(StoryProject? project)
    {
        if (project?.StoryIr is not { } irPath)
        {
            // A story nothing has compiled yet; a different story's IR is never kept for it.
            if (!string.Equals(_irTree.StoryFile, project?.StoryFile, StringComparison.Ordinal)
                || _irTree.Display.Ir is null)
                _irTree.Reset(project?.StoryFile);
            RefreshFromIr();
            return;
        }

        try
        {
            // A build's IR is a clean compile of this story (the build succeeded to write it).
            if (StoryIndex.Decode(File.ReadAllText(irPath)) is { } ir)
            {
                _irTree.Apply(project.StoryFile, ir);
                RefreshFromIr();
                return;
            }
            _log.Line("index: the IR could not be read");
        }
        catch (Exception ex)
        {
            _log.Line($"index unavailable: {ex.GetType().Name}: {ex.Message}");
        }
        _irTree.Reset(project.StoryFile);
        RefreshFromIr();
    }

    /// <summary>The last-good-IR state behind the Index (row 33; ADR-258 D6).</summary>
    private readonly IRTreeState _irTree = new();

    /// <summary>The Index's retention state, for the route tests.</summary>
    internal IRTreeState IndexState => _irTree;

    /// <summary>
    /// Redraws everything that follows the story's IR: the Index, the phrase pills and the
    /// window title. Called wherever the retention state changes, so none can lag the others.
    /// </summary>
    private void RefreshFromIr()
    {
        RenderIndex();
        ShowPhrases();
        ShowOverrides();
        // A failed compile keeps the last good IR, so the title stays with it (GH #188).
        ApplyWindowTitle(WindowTitle.For(_irTree.Display.Ir));
    }

    /// <summary>
    /// Sets the window's title and the centred strip that shows it. The two move together:
    /// the title is what the OS lists the window under, the strip is what the author reads.
    /// </summary>
    /// <param name="title">The text to show.</param>
    private void ApplyWindowTitle(string title)
    {
        if (Title == title && StoryTitle.Text == title) return;
        Title = title;
        StoryTitle.Text = title;
        _log.Line($"window title: {title}");
    }

    /// <summary>Draws the Index from the retention state: the IR's rows, stale-marked or not, or the empty reason.</summary>
    private void RenderIndex()
    {
        var display = _irTree.Display;
        if (display.Ir is not { } ir)
        {
            IndexPane.ShowEmpty(display.EmptyReason ?? IRTreeState.NotYetCheckedReason);
            return;
        }
        IndexPane.Load(StoryIndex.Read(ir));
        IndexPane.SetStale(display.Stale);
        _log.Line($"index: {IndexPane.RowCount} declaration(s){(display.Stale ? ", stale" : string.Empty)}");
    }

    /// <summary>
    /// Opens the file a declaration was written in and puts the caret on it — what makes
    /// the Index an index rather than a list. The IR names a span's file relative to the
    /// story folder, so it is resolved against that rather than the process's directory.
    /// The line it lands on is banded (ShellWindow.Reveal.cs).
    /// </summary>
    /// <param name="span">Where the selected declaration was written.</param>
    /// <param name="phrase">
    /// A phrase on that line to select (a lens card's source request, ADR-408 D9), or null to
    /// place the caret only. A phrase that no longer fits the document reveals the line instead.
    /// </param>
    private async Task RevealAsync(IndexSpan span, SourcePhrase? phrase = null)
    {
        if (_project is not { } project) return;

        // No file on the span means the story's own file — a single-file story's spans
        // carry no `file` at all.
        var path = TestingSurfacePosts.ResolvePostedFile(span.File, project.StoryFile, project.Folder);
        if (!File.Exists(path))
        {
            _log.Line($"index: {span.File} is not beside the story — nothing to reveal");
            return;
        }

        await OpenAsync(path);

        // A span from an older build can name a line the file no longer has; the document
        // is still the right one to have opened, so the reveal clamps to its last line.
        (int Offset, int Length)? selection = phrase is { } wanted
            ? TestingSurfacePosts.PhraseSelection(Editor.Document.Text, span.Line, wanted)
            : null;
        if (selection is not null)
            _log.Line($"index: selected {Path.GetFileName(path)}:{span.Line}:{phrase!.Value.Column} +{phrase.Value.Length}");
        var line = ShowRevealed(span.Line, span.Column, selection);
        _log.Line($"index: revealed {Path.GetFileName(path)}:{line}:{span.Column}");
    }

    internal async Task OpenAsync(string path)
    {
        if (DocumentAt(path) is { } already)
        {
            SwitchToDocument(_documents.IndexOf(already));
            return;
        }

        var text = await File.ReadAllTextAsync(path);
        // Opened by something else while it was read: that tab is the one.
        if (DocumentAt(path) is { } meanwhile)
        {
            SwitchToDocument(_documents.IndexOf(meanwhile));
            return;
        }
        var opened = AddDocument(path, text);
        SwitchToDocument(_documents.Count - 1);

        var tokens = await HighlightAsync();
        _log.Line($"editor: {Path.GetFileName(path)} — {opened.Document.LineCount} lines, {tokens}; "
                  + $"{_documents.Count} document(s) open");
    }

    /// <summary>Adds a tab for a file whose text has been read, without showing it.</summary>
    private OpenDocument AddDocument(string path, string text)
    {
        var document = new TextDocument(text);
        var opened = new OpenDocument { Path = path, Document = document, KnownDiskText = text };
        document.TextChanged += (_, _) =>
        {
            _edits++;
            // A reload from disk replaces the text but leaves the document clean; its pills
            // are laid again, the replacement having taken the old ones' anchors.
            if (!_reloading) MarkDirty(opened);
            else LayPills(opened);
            // The macOS head re-highlights the whole document on every edit
            // (EditorViewController.textDidChange); so does this one.
            if (ReferenceEquals(Editor.Document, document)) RequestHighlight();
            // Underlines describe the text a check read; an edit makes them stale.
            if (ReferenceEquals(_underlines.Document, document))
            {
                _underlines.Clear();
                Editor.TextArea.TextView.InvalidateLayer(_underlines.Layer);
            }
            // A pause after this edit checks the story again (ShellWindow.EditCheck.cs).
            NoteEditForCheck(opened);
        };

        _documents.Add(opened);
        LayPills(opened);
        StartWatching(opened);
        return opened;
    }

    /// <summary>Shows one open document, keeping the caret of the one being left.</summary>
    /// <param name="index">Index into the open documents.</param>
    private void SwitchToDocument(int index)
    {
        if (index < 0 || index >= _documents.Count) return;

        if (_activeDocument >= 0 && _activeDocument < _documents.Count)
            _documents[_activeDocument].CaretOffset = Editor.CaretOffset;

        _activeDocument = index;
        var document = _documents[index];
        Editor.Document = document.Document;
        Editor.CaretOffset = Math.Min(document.CaretOffset, document.Document.TextLength);

        RefreshEditorTabs();
        RefreshUnderlines();
        RefreshBracketMatch();
        RememberOpenFiles();
        _ = HighlightAsync();
    }

    /// <summary>
    /// Closes one open document. A dirty document is saved first rather than dropped —
    /// this shell has no "do you want to save" dialog yet, and losing an author's edits to
    /// a stray click on a close glyph is the worse of the two answers.
    /// </summary>
    /// <param name="index">Index into the open documents.</param>
    internal async Task CloseDocumentAsync(int index)
    {
        if (index < 0 || index >= _documents.Count) return;

        var document = _documents[index];
        if (document.Dirty)
        {
            WriteDocument(document);
            Report($"closed {Path.GetFileName(document.Path)} — saved first");
        }

        RemoveDocument(index);
        // Async so that a failed write faults the task, as callers expect; nothing here waits.
        await Task.CompletedTask;
    }

    /// <summary>
    /// Takes one tab away without saving it. The file in view stays in view; when it is the one
    /// taken, its neighbour is shown.
    /// </summary>
    private void RemoveDocument(int index)
    {
        var document = _documents[index];
        var inView = _activeDocument >= 0 && _activeDocument < _documents.Count && _activeDocument != index
            ? _documents[_activeDocument]
            : null;
        StopWatching(document);
        _pills.Forget(document.Document);
        _documents.RemoveAt(index);

        if (_documents.Count == 0)
        {
            _activeDocument = -1;
            Editor.Document = new TextDocument(string.Empty);
            RefreshEditorTabs();
            RememberOpenFiles();
            _log.Line("editor: no documents open");
        }
        else if (inView is not null)
        {
            _activeDocument = _documents.IndexOf(inView);
            RefreshEditorTabs();
            RememberOpenFiles();
        }
        else
        {
            _activeDocument = -1;
            SwitchToDocument(Math.Min(index, _documents.Count - 1));
        }
    }

    /// <summary>
    /// Drops every open document and stops watching its file. A check waiting on an edit to
    /// one of them is dropped with them.
    /// </summary>
    private void ForgetDocuments()
    {
        _editCheck.Drop();
        foreach (var document in _documents) StopWatching(document);
        _pills.Clear();
        ClosePhraseCard();
        _documents.Clear();
        _storyFiles = null;
    }

    /// <summary>The maps of the open story's source files; null until something asks, and again once it is left.</summary>
    private StoryFiles? _storyFiles;

    /// <summary>The maps of <paramref name="project"/>'s source files, read from the open documents.</summary>
    internal StoryFiles FilesOf(StoryProject project)
    {
        if (_storyFiles is { } files && files.StoryFile == Path.GetFullPath(project.StoryFile)) return files;
        return _storyFiles = new StoryFiles(project.StoryFile,
            path => DocumentAt(path) is { } open ? (open.NeverSaved ? null : open.KnownDiskText, open.Document.Text) : null, this);
    }

    /// <summary>Marks a document dirty and shows it on its tab.</summary>
    private void MarkDirty(OpenDocument document)
    {
        if (document.Dirty) return;
        document.Dirty = true;
        RefreshEditorTabs();
    }

    /// <summary>Repaints the tab bar from the open documents.</summary>
    private void RefreshEditorTabs()
    {
        EditorTabs.Documents = _documents.Select(d => Path.GetFileName(d.Path)).ToArray();
        EditorTabs.ActiveIndex = _activeDocument;
        for (var i = 0; i < _documents.Count; i++) EditorTabs.SetDirty(i, _documents[i].Dirty);
        EditorTabs.InvalidateVisual();
    }

    /// <summary>
    /// Re-colours the active document after an edit. Passes coalesce: an edit made while a
    /// pass is running asks for exactly one more pass, over the text as it then stands, so a
    /// burst of typing never queues a lex per keystroke behind a slow one.
    /// </summary>
    private async void RequestHighlight()
    {
        if (_highlighting)
        {
            _highlightAgain = true;
            return;
        }
        _highlighting = true;
        try
        {
            do
            {
                _highlightAgain = false;
                await HighlightAsync();
            }
            while (_highlightAgain);
        }
        catch (Exception error)
        {
            _log.Line($"editor: highlighting failed — {error.Message}");
        }
        finally
        {
            _highlighting = false;
        }
    }

    /// <summary>
    /// Re-colours the active document, answering how many tokens the lexer found.
    /// Only Chord sources are lexed: running the Chord lexer over a project's JSON coloured
    /// it as if it were a story, which is confidently wrong rather than merely plain.
    /// </summary>
    private async Task<string> HighlightAsync()
    {
        if (_lexer is not { } lexer || Editor.Document is not { } document) return "no highlighting";

        var extension = Path.GetExtension(_openFile ?? string.Empty).ToLowerInvariant();
        if (extension is not (".story" or ".chord"))
        {
            _colorizer.Clear();
            Editor.TextArea.TextView.Redraw();
            return "not a Chord source — no highlighting";
        }

        var edits = _edits;
        var lex = await lexer.LexAsync(document.Text);
        // An edit or a switch while the lex was out makes its spans describe text that is no
        // longer shown; the edit has already asked for the pass that will replace it.
        if (edits != _edits || !ReferenceEquals(Editor.Document, document)) return "superseded by a later edit";
        _colorizer.Apply(lex, lexer.Kinds, document);
        Editor.TextArea.TextView.Redraw();
        return $"{lex.TokenCount} tokens";
    }

    /// <summary>Writes the editor's buffer back to the file it came from.</summary>
    internal async Task SaveAsync()
    {
        if (_activeDocument < 0 || _activeDocument >= _documents.Count)
        {
            Report("save: nothing is open.");
            return;
        }

        var document = _documents[_activeDocument];
        WriteDocument(document);
        RefreshEditorTabs();
        Report($"saved {Path.GetFileName(document.Path)} — {document.Document.LineCount} lines");
        await AfterSaveAsync(new[] { document.Path });
    }

    /// <summary>
    /// The save moment's identity step (ADR-309 D3), as the macOS head's Document.save does:
    /// for a `.story` file the config sidecar is adopted or minted when absent, and the
    /// header's <c>ifid:</c> line is rendered from it. The buffer takes the change as one
    /// undoable replace, so it follows the file and the caret stays where it was. A broken
    /// config never blocks the save; it is reported.
    /// </summary>
    /// <param name="document">The document about to be written.</param>
    private void ReconcileIdentity(OpenDocument document)
    {
        if (!document.Path.EndsWith(".story", StringComparison.Ordinal)) return;
        var outcome = StoryIdentity.Reconcile(document.Document.Text, document.Path);
        if (outcome.BrokenConfig is { } broken)
        {
            Report($"{Path.GetFileName(StoryConfigStore.PathFor(document.Path))}: {broken} — saved without reconciling the story's identity.");
            return;
        }
        if (outcome.ConfigCreated is { } created)
            _log.Line($"identity: {created} {outcome.Ifid} into {Path.GetFileName(StoryConfigStore.PathFor(document.Path))}");
        if (outcome.SourceChanged && outcome.Ifid is { } ifid
            && StoryHeaderIFID.Edit(ifid, document.Document.Text) is { } edit)
        {
            document.Document.Replace(edit.Offset, edit.Length, edit.Text);
            _log.Line($"identity: the header's ifid line now reads {ifid}");
        }
    }

    /// <summary>Shows the open story's folder in Finder, so the author can reach their own files.</summary>
    private void RevealInFinder()
    {
        if (_project is not { } project)
        {
            Report("reveal: nothing is open.");
            return;
        }
        try
        {
            using var _ = System.Diagnostics.Process.Start("open", new[] { project.Folder });
        }
        catch (Exception ex)
        {
            Report($"reveal failed: {ex.GetType().Name}: {ex.Message}");
        }
    }

    /// <summary>
    /// Serves the open story's built bundle through the door, replacing whatever the door
    /// was serving before. A story that has not been built yet is reported rather than
    /// served: the Play and Testing panes have nothing to show until `sharpee build` runs.
    ///
    /// Play is always loaded, and no work tab is moved (ADR-411 D13): which tab shows is the
    /// author's, and an open chooses it by itself afterwards (<see cref="ShowOpeningTabAsync"/>).
    /// </summary>
    /// <param name="afterBuild">
    /// True when a build of the open story just ran, whatever came of it. The Testing page
    /// is then handed no last run to restore, because a run belongs to the build it ran
    /// against (<see cref="TestingSession.Build"/>).
    /// </param>
    private async Task StartPanesAsync(bool afterBuild = false)
    {
        ClosePanes();

        // With no story — and with one that is not built yet — the door still opens, on the
        // docs alone. Docs is the one pane that needs no story, and a person with nothing
        // open should have something to read rather than a blank panel.
        var built = _project?.WebBundle;
        if (_project is null || built is null)
        {
            _door.Open(new PaneServer(null, RepoPaths.TestingSurface, RepoPaths.DocsTab, "{}"));
            _log.Line(_project is null
                ? "panes: no story open — serving the docs pane only"
                : $"panes: {_project.Id} is not built — serving the docs pane only until it is");
            if (_project is not null)
                Report($"{_project.Id} is not built yet. Story ▸ Build ({MenuShapes.Modifier(_menuShape)}+B) builds it.");

            await NavigateAsync(DocsWeb, _door.PaneUri(PaneServer.DocsScheme, "index.html"), TimeSpan.FromSeconds(15));
            // The log needs no story's bundle, so its tab is never a blank view.
            await LoadTestRunLogAsync();
            return;
        }

        var project = _project;

        // The testing pane replays the story's test tree (ADR-355); a story without one still
        // plays, so the session carries no tree rather than refusing to open the panes.
        var tree = project.TestsTree is { } treePath ? TestingSession.ReadTree(treePath) : null;

        // The current build id rides the session (ADR-357 D11): the page judges a restored
        // run against it, and the run start refreshes it just before the spawn.
        // The view-state sidecar (#586): what the page last posted as `state`, so a reload
        // restores the active line and the last run instead of starting blank.
        var store = new TestingSessionStore(TestingSessionStore.PathFor(project.Id, project.Folder, _applicationData));
        store.Load();
        var session = TestingSession.Build(project.Id, tree,
            TestingSession.BuildIdentity(project.Folder, HostServices.Current.ToolchainShim),
            store.ViewState,
            afterBuild);

        // The load is current from the moment its server opens, not from when the page
        // finishes loading: the page posts during its own load (a restored view, a tree it
        // writes for itself), and those posts are its own.
        var server = new PaneServer(built, RepoPaths.TestingSurface, RepoPaths.DocsTab, session.ToJsonString())
        {
            // Read at serve time, so a Restart boots with whatever the header picked since.
            PlaySurfaceScript = () => PlaySurface.Script(ShellState.PlayThemeChoice,
                PlayThemeCatalog.StylesheetPaths(RepoPaths.PlayThemes)),
            PlayThemesRoot = RepoPaths.PlayThemes,
        };
        _testingLoad = new TestingLoad(server.LoadId, project, store);
        ForgetUnansweredClaims();
        SetPlayLoad(server.LoadId, built);
        _door.Open(server);
        _log.Line($"panes: door open for {project.Id}, load {server.LoadId} — {_door.Mechanism}"
                  + (afterBuild ? ", after a build: no last run handed to the Tests page" : string.Empty));

        // Each pane is loaded ONCE, here. Switching tabs afterwards only changes which view
        // is visible, so the testing pane keeps its replay instead of redoing it.
        var play = await NavigateAsync(PlayWeb, _door.PaneUri(PaneServer.PlayScheme, "index.html"), TimeSpan.FromSeconds(15));
        PlayHeader.SetLoaded(play);
        var docs = await NavigateAsync(DocsWeb, _door.PaneUri(PaneServer.DocsScheme, "index.html"), TimeSpan.FromSeconds(15));
        // The log before the page that feeds it, so the page's first snapshot has a reader.
        var testRunLog = await LoadTestRunLogAsync();
        var testing = await NavigateAsync(TestingWeb, _door.PaneUri(PaneServer.PlayScheme, "index-testing.html"), TimeSpan.FromSeconds(20));
        RefreshTestRunStrip();
        _log.Line($"panes: loaded — play={play}, docs={docs}, test run log={testRunLog}, testing={testing}");
    }

    /// <summary>
    /// Takes the panes' pages out of use: the door closes and no load is current. From here
    /// until a new page is served the panes show no story's page, so a post still in flight
    /// from an old one is refused rather than routed (GH #855). The run the strip showed
    /// belonged to the Testing page being put aside, so the strip shows none until a new
    /// page posts its own.
    /// </summary>
    private void ClosePanes()
    {
        _door.Close();
        _testingLoad = null;
        ForgetUnansweredClaims();
        _playLoad = null;
        PlayHeader.SetLoaded(false);
        ForgetTestRun();
    }

    /// <summary>
    /// Brings forward the work tab a story opens on (ADR-411 D11): Play when there is a
    /// build to play, Docs when there is not, or when no story is open. Only an open calls
    /// this; a build never moves the tab (D13). A layout stored for the same story is
    /// replayed after it and may choose another.
    /// </summary>
    private async Task ShowOpeningTabAsync()
    {
        var front = _project?.WebBundle is null ? RightTab.Docs : RightTab.Play;
        RightTabs.ActiveIndex = (int)front;
        await ShowRightTabAsync(front);
    }

    // ── The toolchain commands ───────────────────────────────────────────────
    //
    // All three run the vendored `sharpee` shim the bundle ships, stream both pipes into
    // the Build tab as they arrive, and leave the exit code in the status bar. They are
    // the reason an installed app can do anything to a story at all.

    /// <summary>How a build ended.</summary>
    internal enum BuildOutcome
    {
        /// <summary>No build ran: nothing is open, another command is running, or the host has no toolchain. Nothing was reset.</summary>
        NotRun,

        /// <summary>The build's check found errors, or could not run, and the story was not built.</summary>
        StoppedAtCheck,

        /// <summary>The check passed and `sharpee build` failed.</summary>
        Failed,

        /// <summary>The story was built, and the panes serve the new build.</summary>
        Built,

        /// <summary>Another story was opened while this one built. Nothing of the build's result was shown.</summary>
        Abandoned,
    }

    /// <summary>How a check ended.</summary>
    private enum CheckOutcome
    {
        /// <summary>The check ran and found no error. It may have listed warnings.</summary>
        Passed,

        /// <summary>The check ran and found at least one error.</summary>
        FoundErrors,

        /// <summary>The check did not run to a result this head can read. Problems was not refilled.</summary>
        CouldNotRun,

        /// <summary>Another story was opened while the check ran. Its result was not shown.</summary>
        StoryLeft,
    }

    /// <summary>
    /// Builds the open story (ADR-411 D13). Every build resets what the right column shows
    /// and fills it again from itself; see <see cref="BuildProjectAsync"/>.
    /// </summary>
    /// <returns>How the build ended; <see cref="BuildOutcome.NotRun"/> when nothing is open.</returns>
    internal async Task<BuildOutcome> BuildAsync()
    {
        if (_project is not { } project) { Report("build: nothing is open."); return BuildOutcome.NotRun; }
        return await BuildProjectAsync(project);
    }

    /// <summary>
    /// The build an open makes (ADR-411 D11; the plan's ruling R-2). A host with no toolchain
    /// cannot build, and says so in the log only: the story opens on the build it has, and
    /// the Build tab is not handed a complaint the author did nothing to cause. Before the
    /// build the story is given its identity (<see cref="ReconcileIdentityOnOpenAsync"/>).
    /// </summary>
    /// <param name="project">The story being opened; already the window's open story.</param>
    /// <returns>How the build ended.</returns>
    private async Task<BuildOutcome> BuildOnOpenAsync(StoryProject project)
    {
        if (HostServices.Current.ToolchainShim is null)
        {
            _log.Line($"open: this build carries no toolchain — {project.Id} opens without a build");
            return BuildOutcome.NotRun;
        }
        await ReconcileIdentityOnOpenAsync(project);
        return await BuildProjectAsync(project);
    }

    /// <summary>
    /// Gives a story its identity before the open's build, the way a save does (ADR-309 D3).
    /// A first build writes the IFID into a story that has none; done by the CLI, that
    /// changes the file under the editor, which reloads it and asks an author who was
    /// already typing whether to keep their edits. Done here first, through the buffer, the
    /// build finds the identity in place and leaves the file alone.
    ///
    /// The story file is written only when its header had to change. The change is not
    /// left on the undo stack: the author did not make it.
    /// </summary>
    /// <param name="project">The story being opened; its open files have just been read from disk.</param>
    private async Task ReconcileIdentityOnOpenAsync(StoryProject project)
    {
        var story = project.StoryFile;
        // Null when the story's own tab was closed when it was last left: the file is then
        // reconciled as text, with no buffer to follow it.
        var open = _documents.FirstOrDefault(d => string.Equals(d.Path, story, StringComparison.Ordinal));
        try
        {
            // An open buffer was read from disk by this open, so it is the file.
            var source = open?.Document.Text ?? await File.ReadAllTextAsync(story);
            var outcome = StoryIdentity.Reconcile(source, story);
            if (outcome.BrokenConfig is { } broken)
            {
                // Said in the log only: the author did nothing here, and a save says it to them.
                _log.Line($"identity: {Path.GetFileName(StoryConfigStore.PathFor(story))}: {broken} — {project.Id} opens without its identity reconciled");
                return;
            }
            if (outcome.ConfigCreated is { } created)
                _log.Line($"identity: {created} {outcome.Ifid} into {Path.GetFileName(StoryConfigStore.PathFor(story))}, at open");
            if (!outcome.SourceChanged) return;

            // The file first: if it cannot be written, the buffer is left saying what the file says.
            if (open is not null) open.KnownDiskText = outcome.Source;
            await File.WriteAllTextAsync(story, outcome.Source);
            if (open is null || outcome.Ifid is not { } ifid || StoryHeaderIFID.Edit(ifid, source) is not { } edit) return;

            open.Document.Replace(edit.Offset, edit.Length, edit.Text);
            open.Document.UndoStack.ClearAll();
            open.Dirty = false;
            RefreshEditorTabs();
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            if (open is not null) open.KnownDiskText = open.Document.Text;
            _log.Line($"identity: {Path.GetFileName(story)} could not be given its identity at open — {ex.GetType().Name}: {ex.Message}");
        }
    }

    /// <summary>
    /// One build of <paramref name="project"/>, in the order ADR-411 D13 sets:
    ///
    /// 1. What the column showed of the last build is emptied: the game errors, and the test
    ///    run, which the Testing page that owns it resets (<see cref="ResetTestRunAsync"/>).
    /// 2. The check runs over the story file as it is on disk — the text the build is about
    ///    to read — and Problems holds that check's list. Errors stop the build here.
    /// 3. `sharpee build` runs. When it fails, Play, Tests, Research and the Map keep the last
    ///    good build.
    /// 4. On success the panes load the new build and the World views are worked out again.
    ///    No work tab is moved.
    /// 5. The report group is set by the result (<see cref="ShowBuildResultInReportGroup"/>).
    ///
    /// The whole of 1 to 3 holds the one-command-at-a-time guard, so a second build or a
    /// check started meanwhile is refused and resets nothing.
    /// </summary>
    /// <param name="project">The window's open story.</param>
    /// <returns>How the build ended.</returns>
    private async Task<BuildOutcome> BuildProjectAsync(StoryProject project)
    {
        await StopEditCheckAsync();
        if (_running)
        {
            Report("build: another command is already running.");
            return BuildOutcome.NotRun;
        }
        if (HostServices.Current.ToolchainShim is not { } shim)
        {
            Report("build: this build carries no toolchain, so it cannot run `sharpee`.");
            return BuildOutcome.NotRun;
        }

        int exit;
        _running = true;
        try
        {
            // The build reads the story from disk (ADR-416 D3).
            if (await SaveAllBeforeCommandAsync("build") is not null) return BuildOutcome.NotRun;
            // The save can have moved the buffer (the story's identity), which starts a new wait.
            await StopEditCheckAsync();

            // Read before anything is reset: a story file that cannot be read is said so,
            // and the column is left as it was.
            try
            {
                await File.ReadAllTextAsync(project.StoryFile);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                Report($"build: {Path.GetFileName(project.StoryFile)} could not be read — {ex.Message}");
                return BuildOutcome.NotRun;
            }
            // Another story was opened while the file was read: nothing of this one is reset or built.
            if (_project != project) return BuildOutcome.Abandoned;

            // A new build supersedes the last one's game errors and its test run.
            ClearPlayErrors();
            await ResetTestRunAsync(project);

            // Every file as it is on disk, which is what the build is about to read.
            var check = await CheckAsync(project, shim,
                () => FilesOf(project).Read().Select(file => file with { DiskText = null, OpenText = null }).ToList());
            if (check == CheckOutcome.StoryLeft) return BuildOutcome.Abandoned;
            if (check != CheckOutcome.Passed)
            {
                if (check == CheckOutcome.CouldNotRun)
                {
                    // Problems holds this build's check and nothing older (D13): a check
                    // that gave no list leaves none.
                    _composeRun = null;
                    RenderProblems();
                    RefreshUnderlines();
                }
                Report(check == CheckOutcome.FoundErrors
                    ? "build: the check found errors, so the story was not built."
                    : "build: the check could not run, so the story was not built.");
                ShowBuildResultInReportGroup();
                return BuildOutcome.StoppedAtCheck;
            }

            exit = await RunCommandAsync("build", new[] { "build", project.StoryFile }, project.Folder, shim);
        }
        finally
        {
            _running = false;
        }

        // The author opened another story while this one built. What this build made is
        // not that story's: none of it is shown in the window that now holds the other.
        if (_project != project)
        {
            Report($"— the build of {project.Id} finished after it was left; nothing of it is shown");
            return BuildOutcome.Abandoned;
        }

        if (exit != 0)
        {
            BuildPill.Text = "build failed";
            ShowBuildResultInReportGroup();
            return BuildOutcome.Failed;
        }

        BuildPill.Text = "built";

        // The CLI's last lines are still in flight when the process exits — output reaches
        // the panel through Dispatcher.Post — so drain the queue before appending, or the
        // report lands in the middle of the build's own tail.
        await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);

        // The build panel's closing report — the story's name in lights and its numbers,
        // as the shipping app prints them. The CLI stops at "npx serve"; this is the part
        // the app adds, and without it the Build tab ends on a shell hint.
        Report("");
        Report("✓ Build succeeded.");
        if (project.StoryIr is { } irPath)
        {
            try
            {
                if (StoryBuildReport.From(await File.ReadAllTextAsync(irPath)) is { } report)
                    foreach (var line in report.TrimEnd('\n').Split('\n')) Report(line);
            }
            catch (Exception ex)
            {
                // A report is a courtesy; a build that succeeded did succeed.
                _log.Line($"build report unavailable: {ex.GetType().Name}: {ex.Message}");
            }
        }

        LoadIndex(project);

        // Re-resolve rather than trust the pre-build answer: the bundle exists now.
        await StartPanesAsync(afterBuild: true);
        await LoadWorldMapAsync(project);
        ShowBuildResultInReportGroup();
        return BuildOutcome.Built;
    }

    /// <summary>
    /// Derives the story's map from the IR the build just emitted and draws it.
    ///
    /// The World tab was empty in every build until now because the map only ever loaded
    /// from SHARPEE_IDE_WORLD_INDEX — a machine-local variable an author has no reason to
    /// set — and nothing generated an index for the open story (GH #486). `sharpee
    /// world-index` writes its JSON to stdout, so it is captured here and kept beside the
    /// other per-run output rather than written into the author's story folder.
    /// </summary>
    /// <param name="project">The story whose IR to analyse; it must have been built.</param>
    private async Task LoadWorldMapAsync(StoryProject project)
    {
        var ir = Path.Combine(project.Folder, "dist", project.Id + ".ir.json");
        if (!File.Exists(ir))
        {
            _log.Line($"world map: no IR at {ir} — nothing to draw");
            return;
        }

        var json = new System.Text.StringBuilder();
        var shim = HostServices.Current.ToolchainShim;
        if (shim is null) { _log.Line("world map: no toolchain in this build"); return; }

        try
        {
            var exit = await HostServices.Current.RunAsync(
                shim, new[] { "world-index", ir }, project.Folder,
                line => json.AppendLine(line),
                line => _log.Line($"world map: {line}"),
                CancellationToken.None);
            if (exit != 0) { _log.Line($"world map: world-index exited {exit}"); return; }

            Directory.CreateDirectory(RepoPaths.DevOut);
            var path = Path.Combine(RepoPaths.DevOut, project.Id + ".world-index.json");
            await File.WriteAllTextAsync(path, json.ToString());

            LoadWorldViews(path);
            _log.Line($"world map: {WorldMap.RoomCount} rooms, {WorldMap.ConnectionCount} connections "
                      + $"({WorldMap.DoorCount} with doors), {WorldMap.LevelCount} level(s), "
                      + $"{WorldMap.DisplacedCount} displaced — from {project.Id}'s own IR");
        }
        catch (Exception ex)
        {
            _log.Line($"world map: could not derive the index — {ex.GetType().Name}: {ex.Message}");
        }
    }

    /// <summary>
    /// Runs the load-time gates over the open story — its buffer, saved or not — and shows
    /// the result as the Problems list and the editor's underlines (ADR-258 D5). The check
    /// itself, snapshot and site mapping included, is ComposeCheck's; the run it returns
    /// keeps the text it composed, and a fix is offered only while the buffer still reads it.
    ///
    /// A check run by itself is not a build (ADR-411 D13): it refills Problems and the Index,
    /// opens the report group when it finds problems, and resets nothing else.
    /// </summary>
    internal async Task ComposeAsync()
    {
        if (_project is not { } project) { Report("check: nothing is open."); return; }
        await StopEditCheckAsync();
        if (_running) { Report("check: another command is already running."); return; }
        if (HostServices.Current.ToolchainShim is not { } shim)
        {
            Report("check: this build carries no toolchain, so it cannot run `sharpee`.");
            return;
        }

        _running = true;
        try
        {
            await CheckAsync(project, shim, () => FilesOf(project).Read());
        }
        finally
        {
            _running = false;
        }
    }

    /// <summary>
    /// Runs the check over <paramref name="files"/> and shows what it found: Problems, the
    /// editor's underlines, the Index, the pill, and the report group opened on Problems when
    /// there is anything to list. The caller holds the one-command-at-a-time guard.
    /// </summary>
    /// <param name="project">The window's open story.</param>
    /// <param name="shim">The toolchain to run.</param>
    /// <param name="files">The source files to check: as the editor holds them for a check by itself, as they are on disk for a build's.</param>
    /// <returns>How the check ended. <see cref="CheckOutcome.CouldNotRun"/> leaves Problems as it was.</returns>
    private async Task<CheckOutcome> CheckAsync(StoryProject project, string shim, Func<IReadOnlyList<SourceFile>> files)
    {
        var story = project.StoryFile;
        _commandCts = new CancellationTokenSource();
        Report($"$ sharpee compose {Path.GetFileName(story)} --json");
        StatusText.Text = "check…";
        BuildPill.Text = "check…";
        ComposeCheck.Result result;
        try
        {
            result = await ComposeCheck.RunAsync(HostServices.Current, shim, Array.Empty<string>(), story, files(),
                line => Dispatcher.UIThread.Post(() => Report(line)), _commandCts.Token);
        }
        catch (Exception ex) when (ex is OperationCanceledException or InvalidOperationException or IOException
                                       or UnauthorizedAccessException or System.ComponentModel.Win32Exception)
        {
            Report($"check could not run: {ex.GetType().Name}: {ex.Message}");
            if (_project != project) return CheckOutcome.StoryLeft;
            StatusText.Text = "check failed";
            BuildPill.Text = "check failed";
            return CheckOutcome.CouldNotRun;
        }
        finally
        {
            _commandCts?.Dispose();
            _commandCts = null;
        }

        // The author opened another story while this one was checked: its problems, its
        // index and its pill are not that story's.
        if (_project != project)
        {
            Report($"— the check of {project.Id} finished after it was left; its result is not shown");
            return CheckOutcome.StoryLeft;
        }

        var shown = ShowCheck(project, result);
        Report(shown.Summary);
        // A check the author asked for, or a build's, that finds problems opens the report
        // group on them; a clean one opens nothing and folds nothing (ADR-411 D10). The work
        // tab stays where the author has it. The check while typing never opens it
        // (ShellWindow.EditCheck.cs).
        if (shown.Problems > 0) OpenReportGroupOn(ReportTab.Problems);
        return shown.Outcome;
    }

    /// <summary>What <see cref="ShowCheck"/> left on the window.</summary>
    /// <param name="Outcome">How the check ended: passed, found errors, or gave no list.</param>
    /// <param name="Problems">How many records Problems now lists from this check; 0 when it gave no list.</param>
    /// <param name="Summary">One line saying how the check ended, for whichever log its caller writes to.</param>
    private readonly record struct CheckShown(CheckOutcome Outcome, int Problems, string Summary);

    /// <summary>
    /// Shows what a finished check found, for every kind of check: Problems and its count on
    /// the strip, the editor's underlines, the Index, the status line and the pill. A check
    /// that printed no payload this head can read leaves Problems as it was and marks the
    /// Index stale. It never opens or folds the report group: whether to is its caller's.
    /// </summary>
    /// <param name="project">The window's open story, which the check was of.</param>
    /// <param name="result">The finished check.</param>
    /// <returns>How the check ended, the count Problems now lists, and a line for the caller's log.</returns>
    private CheckShown ShowCheck(StoryProject project, ComposeCheck.Result result)
    {
        var story = project.StoryFile;
        var exit = result.Exit;
        if (result.Run is not { } run)
        {
            // A pipeline failure says nothing new about the source: the last good IR stays, stale.
            _irTree.Apply(story, null);
            RefreshFromIr();
            StatusText.Text = "check failed";
            BuildPill.Text = "check failed";
            return new CheckShown(CheckOutcome.CouldNotRun, 0,
                $"— check exited {exit} without a compose payload this head can read");
        }

        _composeRun = run;
        // A clean compile replaces the Index's IR; a failed one keeps the last good one, stale.
        _irTree.Apply(story, result.Ir, run.Composed);
        RefreshFromIr();
        StatusText.Text = exit == 0 ? "check ok" : $"check failed ({exit})";
        BuildPill.Text = exit == 0 ? "gate-clean" : "gate errors";
        RenderProblems();
        RefreshUnderlines();
        return new CheckShown(exit == 0 ? CheckOutcome.Passed : CheckOutcome.FoundErrors, run.Records.Count,
            $"— check exited {exit}: {run.Records.Count} problem(s)");
    }

    /// <summary>The open buffer of a file, or null when it is not open.</summary>
    private string? BufferOf(string path) =>
        _documents.FirstOrDefault(d => string.Equals(d.Path, path, StringComparison.Ordinal))?.Document.Text;

    /// <summary>Whether a file's open buffer has unsaved edits.</summary>
    internal bool IsDirty(string path) =>
        _documents.FirstOrDefault(d => string.Equals(d.Path, path, StringComparison.Ordinal))?.Dirty ?? false;

    /// <summary>The last check's records whose fix still applies (ADR-409 D7.2).</summary>
    private IReadOnlyList<ComposeDiagnosticRecord> CurrentFixes() =>
        ComposeProblems.CurrentFixes(_composeRun, BufferOf, IsDirty);

    /// <summary>
    /// Redraws the Problems list from the last check: one row per record, its severity
    /// dot, code, message and site; a row with a current fix carries a button titled by
    /// the fix's label. Double-tapping a row reveals its range in the editor. The report
    /// group's strip is worked out again with it, so the Problems badge is this list's count.
    /// </summary>
    internal void RenderProblems()
    {
        ProblemsList.Children.Clear();
        _problemRows.Clear();
        // Panel text in the author's font; the diagnostic code stays fixed pitch.
        Avalonia.Controls.Documents.TextElement.SetFontFamily(ProblemsList, FontPreference.PanelFamily);
        var panelSize = FontPreference.PanelSize;
        var records = _composeRun?.Records ?? Array.Empty<ComposeDiagnosticRecord>();
        RefreshReportTabs();
        if (records.Count == 0)
        {
            ProblemsList.Children.Add(new TextBlock { Text = "No problems", FontSize = panelSize - 1, Foreground = ThemeTokens.ForegroundDim, Margin = new Thickness(4) });
            return;
        }

        var current = CurrentFixes();
        foreach (var row in ComposeProblems.Rows(records))
        {
            var line = new Grid { ColumnDefinitions = new ColumnDefinitions("*,Auto"), Height = FontPreference.PanelRowHeight + 2 };
            var text = new TextBlock
            {
                VerticalAlignment = Avalonia.Layout.VerticalAlignment.Center,
                TextTrimming = TextTrimming.CharacterEllipsis,
                FontSize = panelSize,
                Inlines = new Avalonia.Controls.Documents.InlineCollection
                {
                    new Avalonia.Controls.Documents.Run("● ") { Foreground = row.Record.Severity == ComposeSeverity.Error ? Brushes.IndianRed : Brushes.Goldenrod },
                    new Avalonia.Controls.Documents.Run($"[{row.Record.Code}] ") { Foreground = ThemeTokens.ForegroundDim, FontFamily = FontPreference.PanelMonoFamily },
                    new Avalonia.Controls.Documents.Run(row.Record.Message) { Foreground = ThemeTokens.Foreground },
                    new Avalonia.Controls.Documents.Run($"   {row.Site}") { Foreground = ThemeTokens.ForegroundDim },
                },
            };
            var record = row.Record;
            var index = _problemRows.Count;
            _problemRows.Add(record);
            text.DoubleTapped += (_, _) => _ = ActivateProblemAsync(index);
            line.Children.Add(text);
            if (row.FixLabel is { } label && current.Contains(record))
            {
                var button = new Button { Content = label, FontSize = 11, Padding = new Thickness(6, 1), Margin = new Thickness(8, 0, 0, 0) };
                Grid.SetColumn(button, 1);
                button.Click += (_, _) => _ = ApplyFixAsync(record);
                line.Children.Add(button);
            }
            ProblemsList.Children.Add(line);
        }
    }

    /// <summary>The records the Problems list shows, in row order.</summary>
    private readonly List<ComposeDiagnosticRecord> _problemRows = new();

    /// <summary>The records the Problems list shows, in row order, for the route tests to read back.</summary>
    internal IReadOnlyList<ComposeDiagnosticRecord> ProblemRows => _problemRows;

    /// <summary>A Problems row's double-tap: opens that row's record in the editor, on its line.</summary>
    /// <param name="row">The row's position in <see cref="ProblemRows"/>.</param>
    /// <returns>A task that completes when the editor shows the record's place.</returns>
    /// <exception cref="ArgumentOutOfRangeException">The list has no such row.</exception>
    internal Task ActivateProblemAsync(int row) => RevealRecordAsync(_problemRows[row]);

    /// <summary>
    /// Opens a record's file, selects its range (its line, for the story-config record) and
    /// bands the line it lands on (ShellWindow.Reveal.cs).
    /// </summary>
    /// <param name="record">The record to show. One with no range (the story-config record) lands on its line's first column.</param>
    internal async Task RevealRecordAsync(ComposeDiagnosticRecord record)
    {
        await OpenAsync(record.File);
        if (!string.Equals(_openFile, record.File, StringComparison.Ordinal)) return;
        ShowRevealed(record.Line, 1,
            record.Span is { } span ? ComposeProblems.SpanRange(span, Editor.Document.Text) : null);
    }

    /// <summary>
    /// Underlines the last check's records in the active document, when that document still
    /// reads what the check read; otherwise clears them.
    /// </summary>
    private void RefreshUnderlines()
    {
        _underlines.Clear();
        if (_composeRun is { } run && _openFile is { } path && Editor.Document is { } document
            && ComposeProblems.IsUnchangedSince(run, path, BufferOf, IsDirty))
        {
            var text = document.Text;
            _underlines.Show(document, run.Records
                .Where(r => string.Equals(r.File, path, StringComparison.Ordinal) && r.Span is not null)
                .Select(r => (Range: ComposeProblems.UnderlineRange(r.Span!, text), IsError: r.Severity == ComposeSeverity.Error))
                .Where(m => m.Range is not null)
                .Select(m => (m.Range!.Value.Offset, m.Range!.Value.Length, m.IsError)));
        }
        Editor.TextArea.TextView.InvalidateLayer(_underlines.Layer);
    }

    /// <summary>
    /// Fills the editor's context menu: the fix of the record under the pointer and Fix All,
    /// when the last check left a current fix, then the clipboard commands.
    /// </summary>
    private void FillEditorContextMenu()
    {
        if (Editor.ContextMenu is not { } menu) return;
        menu.Items.Clear();
        var current = CurrentFixes();
        if (current.Count > 0 && _openFile is { } path)
        {
            var offset = _contextPoint is { } point && Editor.GetPositionFromPoint(point) is { } position
                ? Editor.Document.GetOffset(position.Location)
                : Editor.CaretOffset;
            var text = Editor.Document.Text;
            var here = current.FirstOrDefault(r => string.Equals(r.File, path, StringComparison.Ordinal)
                && r.Span is { } span && ComposeProblems.SpanRange(span, text) is { } range
                && offset >= range.Offset && offset <= range.Offset + range.Length);
            if (here?.Fix is { } fix)
            {
                var item = new MenuItem { Header = fix.Label };
                item.Click += (_, _) => _ = ApplyFixAsync(here);
                menu.Items.Add(item);
            }
            var all = new MenuItem { Header = $"Fix All ({current.Count})" };
            all.Click += (_, _) => _ = ApplyAllFixesAsync();
            menu.Items.Add(all);
            menu.Items.Add(new Separator());
        }
        foreach (var (header, action) in new (string, Action)[] { ("Cut", Editor.Cut), ("Copy", Editor.Copy), ("Paste", Editor.Paste) })
        {
            var item = new MenuItem { Header = header };
            item.Click += (_, _) => action();
            menu.Items.Add(item);
        }
    }

    /// <summary>The text a fix for a file was worked out against: what the last check read, else what it holds now.</summary>
    private string? CheckedText(string path)
    {
        if (_composeRun?.Composed.TryGetValue(path, out var composed) == true) return composed;
        return CurrentOrDiskText(path);
    }

    /// <summary>A file's editor text, or its text on disk when it is not open; null when it cannot be read.</summary>
    private string? CurrentOrDiskText(string path)
    {
        if (BufferOf(path) is { } buffer) return buffer;
        try { return File.ReadAllText(path); }
        catch (Exception error) when (error is IOException or UnauthorizedAccessException) { return null; }
    }

    /// <summary>Replacements in one file, worked out against <paramref name="text"/>, as a transaction.</summary>
    private static SourceTransaction OneFile(string name, string path, string text, IEnumerable<FixChange> changes) =>
        new(name, changes.Select(c => new SourceChange(path, c.Offset, c.Length, c.Text)).ToList(),
            new Dictionary<string, string> { [path] = text });

    /// <summary>One record's fix as a transaction, or null when its edits do not fit the text it was worked out against.</summary>
    internal SourceTransaction? FixTransaction(ComposeDiagnosticRecord record) =>
        record.Fix is { } fix && CheckedText(record.File) is { } text && ComposeProblems.Changes(fix, text) is { } changes
            ? OneFile("fix", record.File, text, changes)
            : null;

    /// <summary>
    /// Lands one record's fix as a transaction and shows its file, then checks again so the
    /// Problems list and underlines describe the fixed text.
    /// </summary>
    internal async Task ApplyFixAsync(ComposeDiagnosticRecord record)
    {
        if (record.Fix is not { } fix || !CurrentFixes().Contains(record))
        {
            Report("fix: the file changed since the last check — check again to get a current fix.");
            return;
        }
        if (FixTransaction(record) is not { } transaction)
        {
            Report($"fix: `{fix.Label}` no longer fits {Path.GetFileName(record.File)} — check again.");
            return;
        }
        if (Land(transaction) is not TransactionResult.Landed) return;
        await OpenAsync(record.File);
        Report($"fix: {fix.Label} — {Path.GetFileName(record.File)}:{record.Line}");
        await ComposeAsync();
    }

    /// <summary>
    /// Lands a lens card's edit (ADR-409 D7.4) on the file its spans name, as a transaction,
    /// then checks again. The file is relative to the story folder, null for the story.
    /// </summary>
    internal async Task ApplyLensFixAsync(ApplyFixRequest request)
    {
        if (_project is not { } project) return;
        var path = TestingSurfacePosts.ResolvePostedFile(request.File, project.StoryFile, project.Folder);
        if (CurrentOrDiskText(path) is not { } text || ComposeProblems.Changes(request.Fix, text) is not { } changes)
        {
            Report($"fix: `{request.Fix.Label}` no longer fits {Path.GetFileName(path)} — run again.");
            return;
        }
        if (Land(OneFile("fix", path, text, changes)) is not TransactionResult.Landed) return;
        await OpenAsync(path);
        Report($"fix: {request.Fix.Label} — {Path.GetFileName(path)}");
        await ComposeAsync();
    }

    /// <summary>
    /// Fix All: lands every current fix in the story as one transaction, so one undo takes them
    /// all back, then checks again. A file that is not one of the story's source files is left.
    /// </summary>
    internal async Task ApplyAllFixesAsync()
    {
        if (_project is not { } project) return;
        var current = CurrentFixes();
        var changes = new List<SourceChange>();
        var computed = new Dictionary<string, string>(StringComparer.Ordinal);
        foreach (var path in current.Select(r => r.File).Distinct(StringComparer.Ordinal))
        {
            if (!FilesOf(project).Holds(path))
            {
                Report($"fix all: {Path.GetFileName(path)} is not one of the story's source files, so its fixes were left.");
                continue;
            }
            if (CheckedText(path) is not { } text) continue;
            var fits = ComposeProblems.ChangesForAll(current, path, text);
            if (fits.Count == 0) continue;
            computed[path] = text;
            changes.AddRange(fits.Select(c => new SourceChange(path, c.Offset, c.Length, c.Text)));
        }
        if (changes.Count > 0)
        {
            if (Land(new SourceTransaction("fix all", changes, computed)) is not TransactionResult.Landed) return;
            await OpenAsync(changes[^1].Path);
        }
        Report($"fix all: {changes.Count} fix(es) applied");
        if (changes.Count > 0) await ComposeAsync();
    }

    /// <summary>Cancels the toolchain command now running, if any — Build ▸ Cancel Build, Test ▸ Cancel Test Run.</summary>
    private void CancelCommand()
    {
        if (!_running || _commandCts is null) { Report("cancel: nothing is running."); return; }
        _commandCts.Cancel();
        Report("cancel: requested.");
    }

    /// <summary>
    /// Test ▸ Run Tests and the report group's Run button: runs the story's suite as a tree,
    /// its results streamed to the Testing page and shown in the Test run log. The work tab
    /// the author is on does not change (ADR-411 D4: a run can be started and read from any
    /// tab).
    /// </summary>
    /// <param name="awaitFinish">
    /// True to return only once the run has finished (the `--app-exit-state` probe logs its
    /// streamed result); the menu item and the button return as soon as the run has started.
    /// </param>
    /// <returns>True when the run started; false when there was nothing to run or the page refused.</returns>
    internal async Task<bool> RunTestsAsync(bool awaitFinish = false)
    {
        if (_project is not { } project) { Report("tests: nothing is open."); return false; }
        if (!project.IsBuilt)
        {
            Report("tests: build the story first — the suite runs against the built story.");
            return false;
        }

        // The run goes through the Testing page's own guarded run, so the page's guards stay
        // authoritative (one run at a time, never during a replay) and there is one run path:
        // the page begins the run and asks for the stream (`sharpee test … --tree --json`,
        // RunTreeTestsForSurfaceAsync). It is the only run the IDE offers. A flat
        // `sharpee test <folder>` was what this ran once: it fails every transcript that
        // continues a parent.
        var finished = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        _surfaceRunFinished = finished;
        var answer = (await EvaluateAsync(TestingWeb, StartRunScript)).Trim('"');
        if (answer != "started")
        {
            _surfaceRunFinished = null;
            Report(answer == "busy"
                ? "tests: a run or a replay is under way — run again when it has finished."
                : "tests: the Tests page is not ready — run again once the story has loaded.");
            return false;
        }
        Report("tests: running the suite");
        if (!awaitFinish) return true;

        var ok = await finished.Task.WaitAsync(TimeSpan.FromMinutes(10));
        Report($"— tests {(ok ? "passed" : "failed")}: {_runRelay.Delivered} line(s) streamed into the Tests page");
        return true;
    }

    /// <summary>
    /// Calls the Testing page's guarded run (web/testing-surface/src/main.ts, startRun): it
    /// answers `started` or `busy`, and this script answers `unavailable` when the page has
    /// not booted far enough to offer it.
    /// </summary>
    internal const string StartRunScript =
        "(function(){var s=window.__sharpeeTestingSurface;"
        + "return s&&typeof s.run==='function'?s.run():'unavailable';})()";

    /// <summary>Completed with the run's outcome when a Run Tests started from the menu finishes.</summary>
    private TaskCompletionSource<bool>? _surfaceRunFinished;

    /// <summary>
    /// Runs one vendored-toolchain command, streaming its output into the Build tab. It
    /// opens no panel to show that output: the Build tab keeps it, and the author is left
    /// on the tab they chose (ADR-411 D10).
    /// </summary>
    /// <param name="label">What to call this command in the log and status bar.</param>
    /// <param name="arguments">Arguments for the `sharpee` shim.</param>
    /// <param name="workingDirectory">Where to run it — the story's folder.</param>
    /// <returns>The process exit code, or -1 when no toolchain is available or it could not start.</returns>
    internal async Task<int> RunToolchainAsync(string label, IReadOnlyList<string> arguments, string workingDirectory)
    {
        await StopEditCheckAsync();
        if (_running)
        {
            Report($"{label}: another command is already running.");
            return -1;
        }

        var shim = HostServices.Current.ToolchainShim;
        if (shim is null)
        {
            Report($"{label}: this build carries no toolchain, so it cannot run `sharpee`.");
            return -1;
        }

        _running = true;
        try
        {
            if (await SaveAllBeforeCommandAsync(label) is not null) return -1;
            await StopEditCheckAsync();
            return await RunCommandAsync(label, arguments, workingDirectory, shim);
        }
        finally
        {
            _running = false;
        }
    }

    /// <summary>
    /// Runs one `sharpee` command to its end, streaming its output into the Build tab and
    /// leaving its outcome in the status bar. The caller holds the one-command-at-a-time guard.
    /// </summary>
    /// <param name="label">What to call this command in the log and status bar.</param>
    /// <param name="arguments">Arguments for the `sharpee` shim.</param>
    /// <param name="workingDirectory">Where to run it — the story's folder.</param>
    /// <param name="shim">The toolchain to run.</param>
    /// <returns>The process exit code, or -1 when it was cancelled or could not start.</returns>
    private async Task<int> RunCommandAsync(string label, IReadOnlyList<string> arguments, string workingDirectory, string shim)
    {
        _commandCts = new CancellationTokenSource();
        Report($"$ sharpee {string.Join(' ', arguments)}");
        StatusText.Text = $"{label}…";
        BuildPill.Text = label + "…";

        try
        {
            var exit = await HostServices.Current.RunAsync(
                shim, arguments, workingDirectory,
                line => Dispatcher.UIThread.Post(() => Report(line)),
                line => Dispatcher.UIThread.Post(() => Report(line)),
                _commandCts.Token);

            Report($"— {label} exited {exit}");
            StatusText.Text = exit == 0 ? $"{label} ok" : $"{label} failed ({exit})";
            return exit;
        }
        catch (OperationCanceledException)
        {
            Report($"— {label} cancelled");
            StatusText.Text = $"{label} cancelled";
            return -1;
        }
        catch (Exception ex)
        {
            Report($"{label} could not run: {ex.GetType().Name}: {ex.Message}");
            StatusText.Text = $"{label} failed";
            return -1;
        }
        finally
        {
            _commandCts?.Dispose();
            _commandCts = null;
        }
    }

    /// <summary>
    /// Appends one line to the Build tab and the run log, and scrolls the tab to it. The
    /// Build tab is the one home for command output (ADR-411 D10).
    /// </summary>
    /// <param name="line">The line to append.</param>
    private void Report(string line)
    {
        BuildLog.Text = BuildLog.Text is { Length: > 0 } log ? log + "\n" + line : line;
        BuildLog.CaretIndex = BuildLog.Text.Length;
        _log.Line(line);
    }

    /// <summary>
    /// Routes one page→host message. A turn record goes straight back into the testing
    /// surface through the relay — the surface advances only when the host hands it the
    /// record the client just posted — and every handler's arrivals are counted so the
    /// exit-state run can report traffic it observed rather than traffic it assumed.
    /// </summary>
    private void OnPaneMessage(object? sender, PaneMessage message)
    {
        var count = _paneMessages[message.Handler] = _paneMessages.GetValueOrDefault(message.Handler) + 1;

        // The Play pane's console hook: a runtime error for the report group's Game errors tab.
        if (RoutePlayConsole(message)) return;

        // A testing-pane post belongs to the load that served its page, and only the
        // current load's posts are acted on. The view is reused across stories, so a post
        // the previous story's page sent can arrive after the next story opened; acting on
        // it wrote that page's view state, tree files or fixes into the wrong story (GH #855).
        // The macOS head never meets this: it builds a new surface, view and sidecar per
        // story (MainWindow.swift ensureTestingSurface), so a late post reaches the old one.
        //
        // The Test run log is the same story's page in a second view, served by the same
        // server, so its posts are held to the same load.
        var fromTesting = ReferenceEquals(message.View, TestingWeb);
        var fromLog = ReferenceEquals(message.View, TestRunWeb);
        var load = fromTesting || fromLog ? _testingLoad : null;
        if ((fromTesting || fromLog) && (load is null || !string.Equals(message.Load, load.LoadId, StringComparison.Ordinal)))
        {
            if (fromTesting) _refusedTestingLoads.Add(message.Load);
            _log.Line($"{(fromLog ? "test run log" : "testing")}: refused a {message.Handler} post from load {message.Load ?? "<none>"} — "
                      + $"the pane shows {load?.LoadId ?? "no story's page"}");
            return;
        }

        // Only the TESTING pane's records go to the relay. The Play pane runs the same
        // client and posts under the same handler, and feeding its records to the testing
        // surface makes the surface fork a boot it was never asked for.
        if (message.Handler == "turnEvents")
        {
            if (fromTesting)
            {
                _testingRecords++;
                _relay.Enqueue(message.Body);
            }
        }
        else
        {
            _lastPost[message.Handler] = message.Body;

            // The run, reveal, fix and lock routes act on the story in the editor, so they
            // also need the page's story to be that one: between OpenProjectAsync naming the
            // next story and StartPanesAsync reloading the pane, the old page's load is still
            // current, and its click must not reveal or fix a line in the new story.
            var acting = load is not null && load.Project == _project;

            // THE TEST RUN LOG POSTS THREE THINGS AND NO OTHERS (ADR-411 D4): a gesture for the
            // Testing page, a source request and a lens edit. It folds nothing and owns nothing,
            // so a run request, a tree write, a view state or a lock step arriving from its view
            // is not acted on, whatever its body says. The Testing page is the tree's only
            // writer and the sidecar's only author.
            if (fromLog)
            {
                if (message.Handler != "testingSurface" || !acting)
                {
                    // Nothing to route: a console line, or a click from a story no longer open.
                }
                else if (TestingSurfacePosts.ReadLogGesture(message.Body) is { } gesture)
                {
                    _ = ForwardLogGestureAsync(gesture);
                }
                else if (TestingSurfacePosts.ReadOpenSource(message.Body) is { } logOpen)
                {
                    _ = RevealAsync(new IndexSpan(logOpen.File, logOpen.Line, 1), logOpen.Phrase);
                }
                else if (TestingSurfacePosts.ReadApplyFix(message.Body) is { } logFix)
                {
                    _ = ApplyLensFixAsync(logFix);
                }
                else
                {
                    _log.Line($"test run log: a {Trim(message.Body, 60)} post is not one the log makes — not acted on");
                }
            }
            // The page's view state persists to the sidecar (#586), as the shipping app's
            // TestingSurfaceViewController does with its `state` posts.
            else if (message.Handler == "testingSurface"
                && load is not null
                && TestingSurfacePosts.ReadViewState(message.Body) is { } state)
            {
                load.Store.UpdateViewState(state);
            }
            // The run as the Testing page holds it now (ADR-411 D4): the strip takes its
            // verdict, and the snapshot goes to the Test run log as the text it arrived as.
            else if (message.Handler == "testingSurface"
                && fromTesting
                && TestingSurfacePosts.ReadRunLog(message.Body) is { } runLog)
            {
                ShowRunSnapshot(runLog);
            }
            // The page asks for the run it has just begun: the report group's Run button and
            // Test ▸ Run Tests both go through the page's own guarded run (RunTestsAsync), and
            // this is its request for the stream.
            else if (message.Handler == "testingSurface"
                && acting
                && LooksLikeRunRequest(message.Body))
            {
                _ = RunTreeTestsForSurfaceAsync();
            }
            // A span clicked in a page of the testing surface (GH #524 Phase 2): the same reveal the Index
            // tab's rows use — the file is relative to the story folder, null for the story.
            // A lens card's request also names its phrase, which the reveal selects (ADR-408 D9).
            else if (message.Handler == "testingSurface"
                && acting
                && TestingSurfacePosts.ReadOpenSource(message.Body) is { } open)
            {
                _ = RevealAsync(new IndexSpan(open.File, open.Line, 1), open.Phrase);
            }
            // A lens card's edit (ADR-409 D7.4): applied as a compose diagnostic's fix is.
            else if (message.Handler == "testingSurface"
                && acting
                && TestingSurfacePosts.ReadApplyFix(message.Body) is { } applyFix)
            {
                _ = ApplyLensFixAsync(applyFix);
            }
            // One step of the lock gesture (ADR-367 D7): the page's `sharpee claim` arguments,
            // spawned as Run spawns `sharpee test`; the one object on stdout goes back whole.
            else if (message.Handler == "testingSurface"
                && acting
                && TestingSurfacePosts.ReadLock(message.Body) is { } lockArgs)
            {
                _ = RunLockForSurfaceAsync(lockArgs);
            }
            // The tree changed (ADR-355): the page posts the files it wrote and removed,
            // and they land in the tree of the story the page was loaded for — what the next
            // open replays and what the Run button tests.
            else if (message.Handler == "testingSurface"
                && load is not null
                && TestingSurfacePosts.ReadTreeWrite(message.Body) is { } write)
            {
                var target = load.Project.TestsTreeTarget;
                try
                {
                    TestingSurfacePosts.ApplyTreeWrite(target, write);
                    _log.Line($"tree: {write.Written.Count} written, {write.Removed.Count} removed → {target}");
                }
                catch (Exception error) when (error is IOException or UnauthorizedAccessException)
                {
                    Report($"The test tree could not be saved: {error.Message}");
                }
            }
            // The page's answer to a rename of a phrase in the tree's claims (ADR-415 D6). The
            // files it changed came before this, as a tree write, and are on disk.
            else if (message.Handler == "testingSurface"
                && fromTesting
                && TestingSurfacePosts.ReadRenamed(message.Body) is { } renamed)
            {
                ClaimsAnswered(renamed);
            }
        }

        // A replayed tree posts hundreds of records; the log wants the shape, not each one.
        // SHARPEE_IDE_LOG_EVERY_RECORD turns the sampling off, for the case the sampling
        // itself is the problem: "no records arrived" and "fewer than 25 arrived" look
        // identical at 1-in-25, and they are different diagnoses.
        var logEvery = Environment.GetEnvironmentVariable("SHARPEE_IDE_LOG_EVERY_RECORD") is { Length: > 0 };
        if (logEvery || count <= 2 || count % 25 == 0)
            _log.Line($"pane → host: {message.Handler} #{count}: {Trim(message.Body, 120)}");
    }

    /// <summary>
    /// True when a `testingSurface` post is the Testing page's request for a run's stream.
    /// The page posts `{run:true}` once it has begun a run.
    /// </summary>
    /// <param name="body">The raw JSON the page posted.</param>
    private static bool LooksLikeRunRequest(string body)
    {
        try
        {
            return System.Text.Json.Nodes.JsonNode.Parse(body)?["run"]?.GetValue<bool>() == true;
        }
        catch
        {
            // A post this host cannot parse is not a run request; view state is not our business.
            return false;
        }
    }

    /// <summary>One batch of NDJSON run lines, folded by the Testing page in arrival order.</summary>
    /// <param name="batch">Raw NDJSON lines, each already a JSON string literal.</param>
    private static string RunLineBatch(IReadOnlyList<string> batch) =>
        "for (var l of [" + string.Join(",", batch) + "])"
        + " window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.runLine"
        + " && window.__sharpeeTestingSurface.runLine(l)";

    /// <summary>
    /// Ends the run in the Testing page, so the Run button leaves "Running…" whatever happened. The exit
    /// is sequenced behind the stream: the process returns before the relay's final batch
    /// has reached the page, and an exit that overtakes `run-end` makes the surface report
    /// a stream that "ended without completing" over one it received whole (GH #535).
    /// </summary>
    /// <param name="ok">True when the run finished and passed.</param>
    /// <param name="note">Why it did not start or did not pass, or null.</param>
    internal async Task FinishSurfaceRunAsync(bool ok, string? note = null)
    {
        await _runRelay.WhenDrainedAsync();
        _surfaceRunFinished?.TrySetResult(ok);
        _surfaceRunFinished = null;
        var arguments = ok ? "true" : "false";
        if (note is not null) arguments += ", " + System.Text.Json.JsonSerializer.Serialize(note);
        await _door.EvaluateAsync(TestingWeb,
            "window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.runExit"
            + $" && window.__sharpeeTestingSurface.runExit({arguments})");

        // A failing run is news, and its tab is Test run (ADR-411 D10): the group opens on
        // it, or changes to it from another tab. A passing run opens nothing and folds
        // nothing. The outcome is the host's own: the run's exit, or why it never started.
        if (!ok) OpenReportGroupOn(ReportTab.TestRun);
    }

    /// <summary>
    /// Runs one step of the testing surface's lock gesture (ADR-367 D7): `sharpee claim` with
    /// the arguments the page wrote, the project appended, and hands the CLI's stdout — one
    /// JSON object — back to the page through `lockResult`. A step that cannot start is handed
    /// back as an `error` object in the same shape, so the page says why where the author
    /// clicked. Stderr goes to the log like Run's. The lock is a conversation of up to three
    /// such runs; each is one spawn.
    /// </summary>
    /// <param name="arguments">The page's argument list, `claim` first.</param>
    private async Task RunLockForSurfaceAsync(IReadOnlyList<string> arguments)
    {
        async Task HandBack(string stdout)
        {
            await _door.EvaluateAsync(TestingWeb,
                "window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.lockResult"
                + " && window.__sharpeeTestingSurface.lockResult(" + System.Text.Json.JsonSerializer.Serialize(stdout) + ")");
        }
        static string ErrorObject(string message) =>
            System.Text.Json.JsonSerializer.Serialize(new { kind = "error", message });

        if (_project is not { } project)
        {
            await HandBack(ErrorObject("No story is open, so nothing can be locked."));
            return;
        }
        var shim = HostServices.Current.ToolchainShim;
        if (shim is null)
        {
            await HandBack(ErrorObject("This build carries no toolchain, so it cannot lock a claim."));
            return;
        }
        await StopEditCheckAsync();
        if (_running)
        {
            await HandBack(ErrorObject("Another command is already running."));
            return;
        }

        // The guard is held over the save, so no other command starts inside it.
        _running = true;
        _commandCts = new CancellationTokenSource();
        try
        {
            // The CLI reads the tree and the story from disk.
            if (await SaveAllBeforeCommandAsync("lock") is { } unsaved)
            {
                await HandBack(ErrorObject(unsaved));
                return;
            }
            // The save can have moved the buffer (the story's identity), which starts a new wait.
            await StopEditCheckAsync();
            // Bounded (T-3, GH #782): a claim that never returns is stopped and named in
            // the tab, rather than leaving it waiting and the shell refusing other commands.
            var args = new List<string>(arguments) { project.StoryFile };
            await HandBack(await LockStep.RunAsync(
                HostServices.Current,
                shim,
                args,
                project.Folder,
                line => Dispatcher.UIThread.Post(() => Report(line)),
                _commandCts.Token,
                LockStep.DefaultLimit));
        }
        catch (Exception ex)
        {
            await HandBack(ErrorObject($"{ex.GetType().Name}: {ex.Message}"));
        }
        finally
        {
            _running = false;
            _commandCts = null;
        }
    }

    /// <summary>
    /// Runs the story's tree document for a run the Testing page has begun, streaming the
    /// CLI's NDJSON into the page line by line; the page folds it and posts what the Test
    /// run log draws.
    ///
    /// The arguments are the shipping app's (Test/TestRunner.swift, treeRunArguments):
    /// `--capture-output` is what puts the story's words on a passing turn, and
    /// `--capture-world` is what fills the inherited-state header. Dropping either leaves
    /// a column that still renders and quietly says less.
    /// </summary>
    private async Task RunTreeTestsForSurfaceAsync()
    {
        if (_project is not { } project)
        {
            await FinishSurfaceRunAsync(false, "No story is open, so the run did not start.");
            return;
        }
        var shim = HostServices.Current.ToolchainShim;
        if (shim is null)
        {
            await FinishSurfaceRunAsync(false, "This build carries no toolchain, so it cannot run tests.");
            return;
        }
        await StopEditCheckAsync();
        if (_running)
        {
            await FinishSurfaceRunAsync(false, "Another command is already running.");
            return;
        }

        // The run reads disk, so unsaved edits would test stale source. The guard is held over
        // the save, so no other command starts inside it.
        _running = true;
        try
        {
            if (await SaveAllBeforeCommandAsync("test run") is { } unsaved)
            {
                await FinishSurfaceRunAsync(false, unsaved);
                return;
            }
            // The save can have moved the buffer (the story's identity), which starts a new wait.
            await StopEditCheckAsync();

            // The build id BEFORE the spawn (ADR-357 D11): it becomes the run's baseline, so a
            // save between here and the spawn marks the result stale rather than current.
            if (TestingSession.BuildIdentity(project.Folder, shim) is { } build)
            {
                await _door.EvaluateAsync(TestingWeb,
                    "window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.runStart"
                    + " && window.__sharpeeTestingSurface.runStart(" + System.Text.Json.JsonSerializer.Serialize(build) + ")");
            }

            _commandCts = new CancellationTokenSource();
            StatusText.Text = "running tests…";
            BuildPill.Text = "test…";
            var exit = await HostServices.Current.RunAsync(
                shim,
                new[] { "test", project.StoryFile, "--tree", "--capture-output", "--capture-world", "--json" },
                project.Folder,
                line => _runRelay.Enqueue(System.Text.Json.JsonSerializer.Serialize(line)),
                line => Dispatcher.UIThread.Post(() => Report(line)),
                _commandCts.Token);

            StatusText.Text = exit == 0 ? "tests passed" : "tests failed";
            BuildPill.Text = exit == 0 ? "tests passed" : "tests failed";
            await FinishSurfaceRunAsync(exit == 0);
        }
        catch (OperationCanceledException)
        {
            StatusText.Text = "test run cancelled";
            await FinishSurfaceRunAsync(false, "The run was cancelled.");
        }
        catch (Exception ex)
        {
            StatusText.Text = "tests failed";
            await FinishSurfaceRunAsync(false, $"{ex.GetType().Name}: {ex.Message}");
        }
        finally
        {
            _running = false;
            _commandCts?.Dispose();
            _commandCts = null;
        }
    }

    /// <summary>
    /// Points both World sub-panes at one world index. The document is read once, through the
    /// one typed reader, and handed to both: a map showing one story's rooms beside another
    /// story's answers is the failure two reads eventually produce. A document this head
    /// cannot read leaves the map as it was and Research saying there is no analysis, and
    /// the reason goes to the log.
    /// </summary>
    /// <param name="worldIndexPath">The JSON `sharpee world-index` wrote.</param>
    internal void LoadWorldViews(string worldIndexPath)
    {
        try
        {
            var document = WorldIndexReader.Read(File.ReadAllText(worldIndexPath));
            WorldMap.Load(document);
            WorldResearch.Show(document, _project?.StoryFile);
            _log.Line("world research: " + string.Join("; ", WorldResearch.Answers.Select(a => $"{a.Text} {a.Count}"))
                      + $"; {WorldResearch.Candidates.Ignores.Ignored.Count} ignored");
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or System.Text.Json.JsonException)
        {
            WorldResearch.ShowEmpty();
            _log.Line($"world analysis unavailable: {ex.GetType().Name}: {ex.Message}");
        }
    }

    /// <summary>The World pane's sub-panes, in the order they are shown (ADR-411 D7).</summary>
    private enum WorldSubPane { Map, Research }

    /// <summary>The World strip's titles: the sub-panes' names, as D7 gives them.</summary>
    private static readonly string[] WorldSubPaneTitles = Enum.GetNames<WorldSubPane>();

    /// <summary>
    /// Shows one World sub-pane. Each keeps its own view and its own scroll position, so
    /// switching between them costs nothing and loses nothing.
    /// </summary>
    /// <param name="index">The sub-pane's index in the strip.</param>
    private void ShowWorldSubPane(int index)
    {
        var pane = (WorldSubPane)index;
        WorldScroll.IsVisible = pane == WorldSubPane.Map;
        WorldResearch.IsVisible = pane == WorldSubPane.Research;
    }

    /// <summary>
    /// The work tabs, in the order they are shown (ADR-411 D2). Named because they used to
    /// be bare integers in a dozen call sites, which is a renumbering hunt every time a tab
    /// is inserted. The strip's titles are these names (<c>Enum.GetNames</c>), so the strip
    /// and the enum cannot drift apart, and the saved layout stores a tab by this name
    /// (ShellLayout.WorkTab). The Index is not a work tab: it is in the top group
    /// (<see cref="TopTab"/>). A game error is explained in the report group's Game errors
    /// tab (ADR-411 D6).
    /// </summary>
    internal enum RightTab { Play, Tests, World, Phrases, Language, Build, Docs, Publish }

    /// <summary>Total page→host messages received this run, across all handlers.</summary>
    private int PaneMessageCount => _paneMessages.Values.Sum();

    private static string Trim(string s, int n) => s.Length <= n ? s : s.Substring(0, n) + " …";

    /// <summary>
    /// Shows one pane. Each pane keeps its own view and its own state, so this only
    /// changes which view is visible — it does not reload anything. Reloading on every
    /// tab switch cost the testing pane its entire replay each time it was reopened.
    /// </summary>
    /// <param name="tab">The tab to show.</param>
    internal Task ShowRightTabAsync(RightTab tab)
    {
        BuildLog.IsVisible = tab == RightTab.Build;
        PlayWeb.IsVisible = tab == RightTab.Play;
        PlayHeader.IsVisible = tab == RightTab.Play;
        TestingWeb.IsVisible = tab == RightTab.Tests;
        PublishPane.IsVisible = tab == RightTab.Publish;
        DocsWeb.IsVisible = tab == RightTab.Docs;
        WorldPane.IsVisible = tab == RightTab.World;
        PhrasesHost.IsVisible = tab == RightTab.Phrases;
        LanguageHost.IsVisible = tab == RightTab.Language;
        if (tab == RightTab.Language) StartLanguage();
        _rightTab = tab;
        PersistLayout();
        return Task.CompletedTask;
    }

    /// <summary>The view a tab is shown in, or null for the tabs that are not web panes.</summary>
    private NativeWebView? ViewFor(RightTab tab) => tab switch
    {
        RightTab.Play => PlayWeb,
        RightTab.Tests => TestingWeb,
        RightTab.Docs => DocsWeb,
        _ => null,
    };

    /// <summary>
    /// Navigates the pane view through the door, which waits for the view's own
    /// navigation-completed signal rather than a fixed sleep, so a failure to load is
    /// visible instead of being slept through.
    /// </summary>
    /// <param name="uri">Where to navigate — a Uri the door supplied.</param>
    /// <param name="timeout">How long to wait for the signal before giving up.</param>
    /// <returns>True when navigation completed successfully within the timeout.</returns>
    private Task<bool> NavigateAsync(NativeWebView view, Uri uri, TimeSpan timeout) =>
        _door.NavigateAsync(view, uri, timeout);

    /// <summary>Runs script in one pane's view, answering with its result or the failure text.</summary>
    private async Task<string> EvaluateAsync(NativeWebView view, string script)
    {
        try { return await _door.EvaluateAsync(view, script) ?? "null"; }
        catch (Exception ex) { return $"<{ex.GetType().Name}: {ex.Message}>"; }
    }

    /// <summary>
    /// The authoring loop, driven end to end against the story `--app-exit-state` names:
    /// open it, build it with the vendored toolchain, serve the built bundle to the panes,
    /// edit and save the source, check it, and run its tests — every step through the same
    /// method the corresponding menu item calls.
    ///
    /// Run inside an installed bundle this answers the question "is this an app a person
    /// can use", which "it opens and holds" never did (GH #482).
    /// </summary>
    private async Task RunAppExitStateAsync()
    {
        var path = AppExitStateStory!;
        _log.Line("── app exit state: the authoring loop, on a real story ──");
        _log.Line($"  host: {HostServices.Current.Describe()}");
        _log.Line($"  toolchain: {HostServices.Current.ToolchainShim ?? "<none>"} (tier: {HostServices.Current.ToolchainTier})");
        _log.Line($"  bundled: {RepoPaths.IsBundled}");
        _log.Line($"  {ChildExitSignal.Shared?.Describe() ?? "child exits: no keeper was started"}");
        ReportMenu();
        ReportFonts();
        ReportLandingPage();
        ReportCreateStory();

        var project = StoryProject.Resolve(path);
        if (project is null)
        {
            _log.Line($"  FAILED: {path} does not resolve to a story.");
            return;
        }

        // 1. Open — the step an installed app had no way to perform at all.
        await OpenProjectAsync(project);
        _log.Line($"  opened: id={project.Id}, {ProjectPane.FileCount} file(s) in the pane, "
                  + $"editor {Editor.Document.LineCount} lines, built={project.IsBuilt}");

        // 2. Build, through the vendored toolchain, and serve what it produced.
        if (!project.IsBuilt)
        {
            _log.Line("  building (the story arrived unbuilt, which is the interesting case)…");
            await BuildAsync();
            _log.Line($"  after build: built={_project?.IsBuilt}, bundle={_project?.WebBundle ?? "<none>"}, "
                      + $"door open={_door.IsOpen}");
        }

        // The story's test tree as it stands before this driver touches the panes. The pane
        // run below types a command of its own to prove the round trip, and the surface
        // saves it as a card like any typed command — on a story whose line ends, a card
        // after the ending that can never run, which failed Run Tests on a tree the author
        // never wrote (2026-11-13, lodge). The write path stays exercised; the tree is put
        // back before it is judged, the same way step 4 puts the source back.
        //
        // Taken AFTER open and build on purpose: whatever the surface writes by itself on
        // load is the app's own behaviour, which an author gets too, and stays in what Run
        // Tests judges. Only the driver's probing is undone.
        var treeDirectory = project.TestsTreeTarget;
        var treeBeforeProbing = TestingSurfacePosts.SnapshotTree(treeDirectory);

        // 3. The panes, on this story's own bundle.
        if (_door.IsOpen)
        {
            await RunPaneExitStateAsync();

            // A PHRASE RENAMED WITH THE REAL TESTING PAGE (ADR-415 criteria 21, 22, 24): the
            // claims on disk follow the rename, its undo and a name the compiler refuses.
            // Here, while the tree on disk is still what the page holds: the restore below
            // puts the disk back without telling the page.
            await ProbePhraseRenameAsync(project);
        }
        else
        {
            _log.Line("  panes: door not open after build — the loop stops here.");
        }

        // 2a. Several documents at once: open a second file, switch, close. The editor held
        // exactly one file until 2026-09-17, and its close glyph did nothing.
        var second = Directory.GetFiles(project.Folder)
            .FirstOrDefault(f => !string.Equals(f, project.StoryFile, StringComparison.Ordinal)
                                 && !Path.GetFileName(f).StartsWith('.'));
        if (second is not null)
        {
            await OpenAsync(second);
            var opened = _documents.Count;
            var activeAfterOpen = Path.GetFileName(_openFile ?? "<none>");

            SwitchToDocument(0);
            var activeAfterSwitch = Path.GetFileName(_openFile ?? "<none>");

            await CloseDocumentAsync(1);
            var afterClose = _documents.Count;

            _log.Line($"  documents: opened a second file → {opened} open, active {activeAfterOpen}; "
                      + $"switched to tab 0 → active {activeAfterSwitch}; closed tab 1 → {afterClose} open, "
                      + $"active {Path.GetFileName(_openFile ?? "<none>")}");
        }

        // 3a. The World tab, which was empty in every build before this one.
        _log.Line($"  world map: {WorldMap.RoomCount} room(s), {WorldMap.ConnectionCount} connection(s), "
                  + $"{WorldMap.LevelCount} level(s)");

        // 3b. Switching tabs must SHOW a pane, not reload it. The testing pane's replay is
        // the expensive thing a reload throws away, so it is what gets checked.
        var cardsBefore = await EvaluateAsync(TestingWeb, "document.querySelectorAll('[class*=card]').length");
        var recordsBefore = _paneMessages.GetValueOrDefault("turnEvents");
        RightTabs.ActiveIndex = (int)RightTab.Play;
        await ShowRightTabAsync(RightTab.Play);
        await Task.Delay(300);
        RightTabs.ActiveIndex = (int)RightTab.Docs;
        await ShowRightTabAsync(RightTab.Docs);
        await Task.Delay(300);
        RightTabs.ActiveIndex = (int)RightTab.Tests;
        await ShowRightTabAsync(RightTab.Tests);
        await Task.Delay(1500);
        var cardsAfter = await EvaluateAsync(TestingWeb, "document.querySelectorAll('[class*=card]').length");
        var recordsAfter = _paneMessages.GetValueOrDefault("turnEvents");
        _log.Line($"  tab switch Testing→Play→Docs→Testing: cards {cardsBefore} → {cardsAfter}, "
                  + $"turn records {recordsBefore} → {recordsAfter} "
                  + $"({(recordsAfter == recordsBefore ? "no replay — the pane was shown, not reloaded" : "REPLAYED")})");

        // 4. Edit and save: the buffer must reach the disk.
        var storyFile = project.StoryFile;
        var before = await File.ReadAllTextAsync(storyFile);
        // `##` is Chord's comment (ADR-249), not `//`. The old marker parsed as an unknown
        // declaration, so every step after the save ran against a story that no longer built.
        var marker = "## app exit state " + DateTime.UtcNow.ToString("O");
        // A `##` comment needs a blank line either side of it (lex.comment-blank-lines).
        Editor.Document.Text = before.TrimEnd() + "\n\n" + marker + "\n\n";
        await SaveAsync();
        var after = await File.ReadAllTextAsync(storyFile);
        _log.Line($"  save: file changed on disk={!string.Equals(before, after, StringComparison.Ordinal)}, "
                  + $"marker present={after.Contains(marker, StringComparison.Ordinal)}");
        await File.WriteAllTextAsync(storyFile, before);
        // The BUFFER has to be restored too, not just the file: anything that saves after
        // this — the run button's own save, say — would otherwise write the marker back.
        Editor.Document.Text = before;
        _log.Line("  save: source restored to its original bytes, buffer included");

        // 5. Check and test, through the toolchain again.
        await ComposeAsync();
        _log.Line($"  check: pill={BuildPill.Text}");
        _log.Line($"  test tree: {RestoreTree(treeDirectory, treeBeforeProbing)}");
        await RunTestsAsync(awaitFinish: true);
        _log.Line($"  tests: status={StatusText.Text}, streamed={_runRelay.Delivered} line(s)");

        // The INDEX TAB of the top group, shown and navigated — the tab is only an index if a
        // row takes you to the declaration, so a row is actually activated and the editor
        // read back.
        ShowTopTab(TopTab.Index);
        SetTopGroupOpen(true);
        await Frames();
        _log.Line($"  index: {IndexPane.RowCount} declaration(s) listed, visible={IndexScroll.IsVisible}");

        if (StoryIndex.Read(await File.ReadAllTextAsync(project.StoryIr!)) is { } indexDoc)
        {
            _log.Line("  index sections: "
                      + string.Join(", ", indexDoc.Sections.Select(x => $"{x.Title} {x.Rows.Count}")));

            var target = indexDoc.Sections
                .SelectMany(x => x.Rows)
                .FirstOrDefault(r => r.Span is not null);
            if (target?.Span is { } span)
            {
                await RevealAsync(span);
                await Frames();
                var caretLine = Editor.Document.GetLineByOffset(Editor.CaretOffset).LineNumber;
                _log.Line($"  index reveal: \"{target.Title}\" → {Path.GetFileName(_documents[_activeDocument].Path)}"
                          + $":{caretLine} (span said {span.File ?? "the story file"}:{span.Line})");
            }
        }

        // The WORLD PANE's two sub-panes, switched in the real window.
        RightTabs.ActiveIndex = (int)RightTab.World;
        await ShowRightTabAsync(RightTab.World);
        await Frames();
        _log.Line($"  world tabs: {string.Join(" | ", WorldTabs.Tabs)}");
        foreach (var pane in Enum.GetValues<WorldSubPane>())
        {
            WorldTabs.ActiveIndex = (int)pane;
            ShowWorldSubPane((int)pane);
            await Frames();
            _log.Line($"  world sub-pane {pane}: map={WorldScroll.IsVisible}, research={WorldResearch.IsVisible}");
        }

        // RESEARCH: the eight questions and their answers, then each question opened in the
        // real window — its explainer's heading, and how many rows its list drew.
        _log.Line($"  research explainer: {WorldResearch.ExplainerBody}");
        foreach (var answer in WorldResearch.Answers)
            _log.Line($"  research: {answer.Text} — {answer.Answer} ({answer.Count})");
        foreach (var answer in WorldResearch.Answers)
        {
            WorldResearch.Open(answer.Question);
            await Frames();
            var listed = WorldResearch.Candidates.IsVisible
                ? $"{WorldResearch.Candidates.ListedRows.Count} card(s) in the candidate list"
                : $"{WorldResearch.Findings.RowCount} row(s) in the findings list";
            _log.Line($"  research opened: {WorldResearch.ExplainerHeading} — {listed}");
        }

        // Switching away and back must not cost Research its open question, or the map its rooms.
        ShowWorldSubPane((int)WorldSubPane.Map);
        await Frames();
        ShowWorldSubPane((int)WorldSubPane.Research);
        await Frames();
        _log.Line($"  research after a round trip: open question \"{WorldResearch.ExplainerHeading}\", "
                  + $"map still holds {WorldMap.RoomCount} room(s)");
        WorldResearch.Close();

        // The INCOMPLETE VIEW: its counts against the document's, a card's fix applied and
        // checked, a declaration and the fix it takes, a reveal, and a dismissal that must
        // still be there on the next launch.
        await ProbeIncompleteAsync(project);

        // GAME ERRORS: the Play page throws, its own console hook posts, and the error is
        // listed and explained in the report group's Game errors tab, which it opens.
        await ProbePlayErrorsAsync();

        // THE PLAY HEADER: its controls, the surface chrome read back from the real page, a
        // theme picked and restored, and a Restart.
        await ProbePlayHeaderAsync();

        // A PLAYED TURN: one command typed into the real Play page, freshly restarted by the
        // header probe, and the transcript read before and after it.
        await ProbePlayTurnAsync();

        // THE EDITOR'S INDENTATION: a two-space level measured in the real text layout.
        await ProbeIndentationAsync(project);

        // HEADER EDITS: Shipped Themes and Auto-Assertion through the editor, then undone.
        await ProbeHeaderEditsAsync(project);

        // PUBLISH: a real `sharpee publish` through the tab, to a zip outside the story.
        await ProbePublishAsync(project);

        // THE TESTS TAB AND THE TEST RUN LOG, on the real pages (ADR-411 AC-3, AC-4): the two
        // tabs, a line picked in Lines, and a run started from the report group's strip with
        // Play selected — the path the menu item above never exercises, because it goes
        // through the strip's own button.
        var showingLine = await ProbeTestsAsync();

        // The whole of what the log drew, and the exit behind the stream (GH #535): a note
        // here after a stream that ended with `run-end` means the exit signal overtook the
        // relay's last batch.
        var column = await EvaluateAsync(TestRunWeb,
            "JSON.stringify({rows:document.querySelectorAll('#ts-run-results *').length,"
            + "text:(document.getElementById('ts-run-results')||{}).innerText||''})");
        _log.Line($"  test run log: {Trim(column, 200)} (relayed {_runRelay.Delivered} line(s) to the Tests page)");
        var runNote = await EvaluateAsync(TestRunWeb,
            "(function(){var n=document.querySelector('#ts-run-results .ts-run-note');"
            + "return n ? n.textContent : '<none>';})()");
        _log.Line($"  run note after exit: {runNote} (relay drained before runExit: {_runRelay.WhenDrainedAsync().IsCompleted})");

        // The DERIVED TIER in the log (GH #524): the three ratios and the section headers
        // read back from the log's page, then a real span link clicked — its post travels
        // OnPaneMessage → RevealAsync, so the editor's caret must land on the span's line.
        // The categories are tabs (AC-12 round 1, C-5), and every tab's pane is on the page,
        // so the ratios are read where they are, whichever tab is showing.
        var ratios = await EvaluateAsync(TestRunWeb,
            "Array.from(document.querySelectorAll('.ts-cov-ratio, .ts-derived-ratio')).map(function(e){return e.textContent;}).join('|')");
        var sections = await EvaluateAsync(TestRunWeb,
            "Array.from(document.querySelectorAll('#ts-log-tabs .ts-log-tab-title')).map(function(e){return e.textContent;}).join('|')");
        _log.Line($"  derived tier: ratios={ratios}, tabs={Trim(sections ?? "<none>", 160)}");
        // The span link is clicked where an author could: the tab whose pane holds the first
        // link is brought forward (which redraws the log), and the link is found again in
        // that pane and clicked there. What is read back is that pane being displayed.
        var linkTab = await AnswerAsync(TestRunWeb,
            "(function(){var a=document.querySelector('#ts-run-results .ts-log-pane .ts-src'); if(!a) return 'none';"
            + "var id=a.closest('.ts-log-pane').dataset.tsSection; document.getElementById('ts-log-tab-'+id).click(); return id;})()");
        await Task.Delay(100);
        var link = "none";
        var linkPane = "no tab";
        if (linkTab is not ("none" or "null"))
        {
            var id = System.Text.Json.JsonSerializer.Serialize(linkTab);
            linkPane = await AnswerAsync(TestRunWeb,
                "(function(){var p=document.getElementById('ts-log-pane-'+" + id + ");"
                + "var t=document.querySelector('#ts-log-tab-'+" + id + "+' .ts-log-tab-title');"
                + "return (t?t.textContent:'?')+' tab, its pane shown='+(p&&getComputedStyle(p).display!=='none'?'True':'False');})()");
            link = await AnswerAsync(TestRunWeb,
                "(function(){var a=document.querySelector('#ts-log-pane-'+" + id + "+' .ts-src');"
                + "if(!a) return 'none'; a.click(); return a.textContent;})()");
        }
        if (link is "none" or "null")
        {
            _log.Line("  span click: no span link in the test run log");
        }
        else
        {
            // `file:line` or `line N` — the number at the end is the line the reveal owes.
            var wanted = int.TryParse(link[(link.LastIndexOfAny(new[] { ':', ' ' }) + 1)..], out var n) ? n : -1;
            var caretLine = -1;
            for (var wait = 0; wait < 50; wait++)
            {
                await Frames();
                caretLine = Editor.Document.GetLineByOffset(Editor.CaretOffset).LineNumber;
                if (caretLine == wanted) break;
                await Task.Delay(100);
            }
            _log.Line($"  span click: \"{link}\" in the {linkPane} → {Path.GetFileName(_documents[_activeDocument].Path)}:{caretLine} "
                      + (caretLine == wanted ? "(revealed)" : $"(NOT revealed — wanted {wanted})"));
        }

        // WHAT THE AUTHOR DOES IN THE LOG, and the run's reset: a row clicked there shows its
        // line's cards, the switch narrows Lines, and the page's reset empties everything the
        // run produced. Last of the Tests probes: it ends with no run left to read.
        if (showingLine is not null) await ProbeTestRunLogAsync(showingLine);

        // Once more on the way out: the panes stayed live through every step above and may
        // have written again, and the run leaves no card of its own in the story's tree.
        _log.Line($"  test tree at exit: {RestoreTree(treeDirectory, treeBeforeProbing)}");

        if (AppExitStateThen is { } then) await RunSecondStoryAsync(project, then);
        _log.Line("app exit state: done");
    }

    /// <summary>
    /// The second open of an exit-state run (GH #855). Before the story `--then` names is
    /// opened in the same window, the first story's page is given a `pagehide` listener that
    /// posts a view state through its own shim. That page unloads only when the testing view
    /// navigates to the second story's page, and the second story's load is current before
    /// that navigation starts, so the post is late by construction rather than by timing.
    /// It must be refused, and the second story's sidecar must not take it.
    /// </summary>
    /// <param name="first">The story the run opened first; its page sends the late post.</param>
    /// <param name="path">The `--then` story: a `.story` file, or a folder holding one.</param>
    private async Task RunSecondStoryAsync(StoryProject first, string path)
    {
        _log.Line("── app exit state: a second story in the same window (GH #855) ──");
        var next = StoryProject.Resolve(path);
        if (next is null)
        {
            _log.Line($"  FAILED: {path} does not resolve to a story.");
            return;
        }

        // Built before it opens, with the first story's page still in the testing view, so
        // the open below serves all three panes and the late post has a sidecar to miss.
        if (!next.IsBuilt)
        {
            var exit = await RunToolchainAsync("build", new[] { "build", next.StoryFile }, next.Folder);
            _log.Line($"  {next.Id}: built before opening, exit {exit}, built={next.IsBuilt}");
            if (!next.IsBuilt) return;
        }

        var sidecar = TestingSessionStore.PathFor(next.Id, next.Folder, _applicationData);
        var marker = $"late-from-{first.Id}-{Guid.NewGuid():N}";
        var firstLoad = _testingLoad?.LoadId ?? "<none>";
        var refusedBefore = _refusedTestingLoads.Count;

        // The script answers with the load its own page was served under, so the log says
        // which page holds the listener rather than assuming it.
        var armedOn = await EvaluateAsync(TestingWeb,
            "(function(){if(!window.sharpeeHost||!window.__sharpeeShim) return 'no-shim';"
            + "window.addEventListener('pagehide',function(){window.sharpeeHost.postMessage('testingSurface',"
            + "{state:{active:'" + marker + "',dialogs:[],collapsed:[]}});});"
            + "return window.__sharpeeShim.load;})()");

        await OpenProjectAsync(next);
        var nextLoad = _testingLoad?.LoadId ?? "<none>";
        var refused = await WaitForAsync(() => _refusedTestingLoads.Count > refusedBefore, TimeSpan.FromSeconds(5));
        var refusedLoads = string.Join(", ", _refusedTestingLoads.Skip(refusedBefore).Select(l => l ?? "<none>"));

        var held = File.Exists(sidecar) && File.ReadAllText(sidecar).Contains(marker, StringComparison.Ordinal);
        _log.Line($"  opened {next.Id}: its load {nextLoad}; {first.Id}'s load was {firstLoad}");
        _log.Line($"  late post: armed on the page of load {armedOn} "
                  + (armedOn == firstLoad ? $"({first.Id}'s page)" : $"(NOT {first.Id}'s page)")
                  + $"; refused={refused}, refused load(s): {(refusedLoads.Length > 0 ? refusedLoads : "<none>")}");
        _log.Line($"  {next.Id} sidecar: {(File.Exists(sidecar) ? "present" : "absent")}, holds the late post={held}");

        // The run is this route's real-path test, so a miss says FAILED rather than leaving
        // a reader to notice a false among the lines above.
        var refusedTheFirst = _refusedTestingLoads.Skip(refusedBefore).Contains(firstLoad);
        if (armedOn != firstLoad || !refusedTheFirst || held)
            _log.Line($"  FAILED: the late post from {first.Id}'s page was not cleanly refused "
                      + $"(armed on {first.Id}'s page={armedOn == firstLoad}, its load refused={refusedTheFirst}, "
                      + $"{next.Id}'s sidecar holds it={held}).");
        else
            _log.Line($"  late post: refused as it should be — {next.Id}'s sidecar never took it.");
    }

    /// <summary>Restores the tree to a snapshot and words the outcome for the shell log.</summary>
    /// <param name="directory">The story's tree directory.</param>
    /// <param name="snapshot">The tree before the driver's probing, from <see cref="TestingSurfacePosts.SnapshotTree"/>.</param>
    /// <returns>One log line: the files restored to, and how many were rewritten and removed.</returns>
    private static string RestoreTree(string directory, IReadOnlyDictionary<string, byte[]> snapshot)
    {
        var restore = TestingSurfacePosts.RestoreTree(directory, snapshot);
        return $"restored to the {snapshot.Count} file(s) it held before the driver's probing "
               + $"({restore.Rewritten} rewritten, {restore.Removed} removed)";
    }

    /// <summary>
    /// Phase 4's exit-state run: the three real panes loaded in this real shell window,
    /// through the real door, with both message directions exercised on each one.
    ///
    /// Everything it reports is read back from the live page — the shim's own record of
    /// which native post door it found, the pane's readyState, and messages the host
    /// actually received — so no line here is satisfied by the run merely not throwing.
    /// </summary>
    private async Task RunPaneExitStateAsync()
    {
        _log.Line("── Phase 4 exit state: the real panes in the real shell ──");

        if (!_door.IsOpen)
        {
            _log.Line("  FAILED: the door is not open — this build carries no development story to serve.");
            return;
        }
        _log.Line($"  door: {_door.Mechanism}");

        // Testing goes last and stays loaded: the round trip below continues on this
        // load rather than navigating again, so no record from an earlier load can be
        // delivered into a page that booted after it was posted.
        foreach (var (name, tab) in new[]
                 {
                     ("Play", RightTab.Play),
                     ("Docs", RightTab.Docs),
                     ("Testing", RightTab.Tests),
                 })
        {
            RightTabs.ActiveIndex = (int)tab;
            await ShowRightTabAsync(tab);
            var view = ViewFor(tab)!;

            // Host → page, on the real view. The shim records which native post door it
            // found at boot, so reading that back proves Configure wired one — where a
            // bare "EvaluateAsync returned" would prove only that script ran.
            var ready = await EvaluateAsync(view, "document.readyState");
            var title = await EvaluateAsync(view, "document.title");
            var shim = await EvaluateAsync(view, "JSON.stringify(window.__sharpeeShim||null)");
            _log.Line($"  {name}: readyState={ready}, title={Trim(title, 60)}");
            _log.Line($"  {name}: host → page, shim={shim}");

            // Page → host, on the real view: the page posts through the neutral door
            // this host installed and the host counts the arrival at the other end.
            var before = _paneMessages.GetValueOrDefault("testingConsole");
            await EvaluateAsync(view, "window.sharpeeHost.postMessage('testingConsole','exit-state:" + name + "')");
            var arrived = await WaitForAsync(
                () => _paneMessages.GetValueOrDefault("testingConsole") > before,
                TimeSpan.FromSeconds(5));
            var lastConsole = Trim(_lastPost.GetValueOrDefault("testingConsole", ""), 60);
            _log.Line($"  {name}: page → host, ping {(arrived ? "arrived — " + lastConsole : "DID NOT arrive")}");

            // What the pane actually rendered, not merely that it loaded. A pane can report
            // readyState=complete with an empty index, which is exactly what was shipped.
            if (name == "Docs")
            {
                // The index arrives by fetch, so give it real time before concluding it is
                // empty — an empty-because-too-early reading would be a false finding.
                for (var wait = 0; wait < 30; wait++)
                {
                    var links = await EvaluateAsync(view, "document.querySelectorAll('#nav a').length");
                    if (links != "0" && links != "null") break;
                    await Task.Delay(100);
                }
                var docs = await EvaluateAsync(DocsWeb,
                    "JSON.stringify({navLinks:document.querySelectorAll('#nav a').length,"
                    + "navGroups:document.querySelectorAll('#nav .group,#nav details,#nav section').length,"
                    + "article:(document.querySelector('#page,#content,article')||{}).childElementCount||0,"
                    + "firstLinks:Array.from(document.querySelectorAll('#nav a')).slice(0,3).map(function(a){return a.getAttribute('href')}).join('|'),"
                    + "bodyChars:document.body.innerText.length})");
                _log.Line($"  Docs: rendered {docs}");

                // Clicking is the thing a person does and a scripted run never did.
                var clicked = await EvaluateAsync(DocsWeb,
                    "(function(){var a=document.querySelectorAll('#nav a');"
                    + "if(a.length<3) return 'no-links';"
                    + "var before=(document.querySelector('#page,#content,article')||{}).innerText||'';"
                    + "a[2].click();"
                    + "return JSON.stringify({clickedHref:a[2].getAttribute('href'),beforeChars:before.length});})()");
                await Task.Delay(1200);
                var after = await EvaluateAsync(DocsWeb,
                    "JSON.stringify({href:location.href,navLinks:document.querySelectorAll('#nav a').length,"
                    + "article:((document.querySelector('#page,#content,article')||{}).innerText||'').slice(0,60),"
                    + "bodyChars:document.body.innerText.length})");
                var geometry = await EvaluateAsync(DocsWeb,
                    "(function(){function r(s){var e=document.querySelector(s);if(!e)return 'missing';"
                    + "var b=e.getBoundingClientRect();return Math.round(b.x)+','+Math.round(b.y)+' '+Math.round(b.width)+'x'+Math.round(b.height);}"
                    + "return JSON.stringify({view:window.innerWidth+'x'+window.innerHeight,nav:r('#nav'),"
                    + "article:r('#page')||r('article'),toolbar:r('.toolbar'),"
                    + "navVisible:(function(){var n=document.querySelector('#nav');if(!n)return false;"
                    + "var s=getComputedStyle(n);return s.display!=='none'&&s.visibility!=='hidden'&&n.getBoundingClientRect().width>0;})()});})()");
                _log.Line($"  Docs: geometry {geometry}");
                _log.Line($"  Docs: click → {clicked}");
                _log.Line($"  Docs: after click → {after}");
            }
        }

        // The testing pane needs both directions at once: the client posts each turn
        // record out, the relay hands it back in, and the surface advances only on
        // records it was handed. One typed command exercises the whole loop, after the
        // boot replay has gone quiet, so the counts bracket the command and not the boot.
        var recordsBefore = _testingRecords;
        var relayedBefore = _relay.Delivered;

        var afterBoot = await SettledCountAsync("turnEvents", TimeSpan.FromSeconds(20));
        var relayedAtBoot = _relay.Delivered - relayedBefore;

        var typed = await EvaluateAsync(TestingWeb, "window.__sharpeeHost({type:'type',command:'inventory'})");
        var afterCommand = await SettledCountAsync("turnEvents", TimeSpan.FromSeconds(15));
        var relayNote = _relay.LastError is { } error ? "last error " + error : "no delivery errors";

        _log.Line($"  round trip (testing pane only): boot replay posted {_testingRecords - recordsBefore} turn "
                  + $"record(s), relay delivered {relayedAtBoot} of them; type 'inventory' → {typed}; "
                  + $"{_relay.Delivered - relayedBefore} delivered here in total, {relayNote}");

        var surface = await EvaluateAsync(TestingWeb,
            "JSON.stringify({cards:document.querySelectorAll('[class*=card]').length,"
            + "anchors:document.querySelectorAll('[data-turn]').length})");
        var totals = string.Join(", ", _paneMessages.OrderBy(p => p.Key).Select(p => p.Key + " " + p.Value));
        _log.Line($"  testing surface after the round trip: {surface}");
        _log.Line($"  page → host totals: {totals} ({PaneMessageCount} message(s))");

        await MeasureBranchVisitAsync();
        _log.Line("exit state: done");
    }

    /// <summary>
    /// Times one branch visit end to end: click a branch chip, wait for the driver to
    /// take the input, then wait for it to give the input back, and report the elapsed
    /// wall time with the turn records the visit produced.
    ///
    /// This exists to decide ADR-353 D4. D4's premise — that restoring a saved image of
    /// a branch's parent beats retyping its prefix — was formed while the pane replayed
    /// the WHOLE tree on every load. D1 shipped and deleted that walk, so a visit now
    /// costs one line's prefix, and whether an image cache is worth its invalidation
    /// rule and its platform change turns on a number nobody had measured after D1.
    ///
    /// Reads nothing and changes nothing: the pane is left on whichever line it visited.
    /// </summary>
    private async Task MeasureBranchVisitAsync()
    {
        _log.Line("── ADR-353 D4: what one branch visit costs, measured after D1 ──");

        var outline = await EvaluateAsync(TestingWeb,
            "JSON.stringify({col:!!document.getElementById('ts-outline'),"
            + "forks:document.querySelectorAll('.ts-outline-fork').length,"
            + "lines:document.querySelectorAll('.ts-outline-line').length,"
            + "summary:(document.querySelector('.ts-outline-summary')||{}).textContent||'',"
            + "firstForks:Array.from(document.querySelectorAll('.ts-outline-fork')).slice(0,3)"
            + ".map(function(b){return b.innerText.replace(/\\s+/g,' ').trim();})})");
        _log.Line($"  outline column: {outline}");

        var chips = await EvaluateAsync(TestingWeb,
            "JSON.stringify({total:document.querySelectorAll('.ts-branch-chip').length,"
            + "branches:Array.from(document.querySelectorAll('.ts-branch-chip')).filter(function(c){"
            + "var m=c.querySelector('.ts-meta');return m&&m.textContent==='branch';}).length})");
        _log.Line($"  chips on the active path: {chips}");

        // ONE visit, and the driver's own trace is what says it finished.
        // Two earlier attempts got this wrong in instructive ways. Polling the
        // input's `disabled` flag from here at 100ms missed the window entirely;
        // observing the attribute from inside the page caught a release 25ms in,
        // which is a re-render freeing the input while the driver is still waiting
        // on a fence — not the end of anything. The driver traces its own outcome
        // (`ok` / `ended` / a named failure), so that is the signal, and clicking a
        // second chip before it arrives only starts a second visit on top of the first.
        var consoleBefore = _paneMessages.GetValueOrDefault("testingConsole");
        var recordsBefore = _paneMessages.GetValueOrDefault("turnEvents");
        var startedAt = DateTime.UtcNow;

        var clicked = await EvaluateAsync(TestingWeb,
            "(function(){"
            + "var chips=Array.from(document.querySelectorAll('.ts-branch-chip'))"
            + ".filter(function(c){var m=c.querySelector('.ts-meta');"
            + "return m&&m.textContent==='branch'&&!c.classList.contains('ts-chip-selected');});"
            + "if(!chips.length) return 'no-unselected-branch-chip';"
            + "var t=chips[0].querySelector('.ts-chip-title');"
            + "window.__visitT0=performance.now();"
            + "chips[0].click();"
            + "return JSON.stringify({label:t?t.textContent:'<none>',candidates:chips.length});})()");
        _log.Line($"  clicked: {clicked}");
        if (clicked.Contains("no-unselected-branch-chip")) return;

        // The entry trace ("boot line N: X replayed + Y live") comes first; the
        // outcome trace is the one after it.
        var sawEntry = await WaitForAsync(
            () => _paneMessages.GetValueOrDefault("testingConsole") > consoleBefore,
            TimeSpan.FromSeconds(10));
        var entry = Trim(_lastPost.GetValueOrDefault("testingConsole", ""), 90);
        var entryCount = _paneMessages.GetValueOrDefault("testingConsole");
        _log.Line($"  driver started: {(sawEntry ? entry : "NO ENTRY TRACE — the click started no visit")}");
        if (!sawEntry) return;

        var settled = await WaitForAsync(
            () => _paneMessages.GetValueOrDefault("testingConsole") > entryCount,
            TimeSpan.FromSeconds(90));
        var elapsed = DateTime.UtcNow - startedAt;
        var outcome = Trim(_lastPost.GetValueOrDefault("testingConsole", ""), 120);
        var produced = _paneMessages.GetValueOrDefault("turnEvents") - recordsBefore;
        var rendered = await EvaluateAsync(TestingWeb,
            "JSON.stringify({cards:document.querySelectorAll('[class*=card]').length,"
            + "anchors:document.querySelectorAll('[data-turn]').length})");

        _log.Line($"  outcome after {elapsed.TotalSeconds:F1}s: "
                  + $"{(settled ? outcome : "NO OUTCOME TRACE inside 90s — the visit never finished")}");
        _log.Line($"  the visit produced {produced} turn record(s); surface now {rendered}");
    }

    /// <summary>Polls a script in the testing pane until it answers non-empty, or times out.</summary>
    /// <param name="script">Evaluated repeatedly; any non-empty answer ends the wait.</param>
    /// <param name="timeout">How long to keep polling.</param>
    /// <returns>True when the script answered; false on timeout.</returns>
    private async Task<bool> WaitForScriptAsync(string script, TimeSpan timeout)
    {
        var deadline = DateTime.UtcNow + timeout;
        while (DateTime.UtcNow < deadline)
        {
            var answer = await EvaluateAsync(TestingWeb, script);
            if (!string.IsNullOrEmpty(answer)
                && answer != "\"\"" && answer != "null" && answer != "undefined")
            {
                return true;
            }
            await Task.Delay(100);
        }
        return false;
    }

    /// <summary>
    /// Waits until a handler stops receiving messages, and answers with its count then.
    /// A replay posts records in a burst, so "how many did this load produce" is only
    /// answerable once the burst has gone quiet — a fixed sleep either cuts it short or
    /// pads every run by the worst case.
    /// </summary>
    /// <param name="handler">The shim handler whose arrivals to watch.</param>
    /// <param name="timeout">The longest to wait for quiet before answering anyway.</param>
    /// <returns>The handler's message count once it has been still for a beat.</returns>
    private async Task<int> SettledCountAsync(string handler, TimeSpan timeout)
    {
        var quietFor = TimeSpan.FromMilliseconds(750);
        var deadline = DateTime.UtcNow + timeout;
        var count = _paneMessages.GetValueOrDefault(handler);
        var lastChange = DateTime.UtcNow;

        while (DateTime.UtcNow < deadline)
        {
            await Task.Delay(100);
            var now = _paneMessages.GetValueOrDefault(handler);
            if (now != count)
            {
                count = now;
                lastChange = DateTime.UtcNow;
            }
            else if (DateTime.UtcNow - lastChange > quietFor)
            {
                break;
            }
        }
        return _paneMessages.GetValueOrDefault(handler);
    }

    /// <summary>Waits for a condition to hold, polling while the UI thread pumps; false on timeout.</summary>
    /// <param name="condition">Re-evaluated until true or the timeout elapses.</param>
    /// <param name="timeout">How long to keep waiting.</param>
    private static async Task<bool> WaitForAsync(Func<bool> condition, TimeSpan timeout)
    {
        var deadline = DateTime.UtcNow + timeout;
        while (DateTime.UtcNow < deadline)
        {
            if (condition()) return true;
            await Task.Delay(100);
        }
        return condition();
    }

    /// <summary>Lets the render thread present; one call is a couple of frames at 60 Hz.</summary>
    /// <param name="count">How many frame-lengths to wait.</param>
    private static Task Frames(int count = 3) => Task.Delay(count * 32);

    /// <summary>
    /// Walks the menu macOS actually renders — the application's — and logs every item with
    /// whether it is enabled. It reports the menu the platform was handed, not the object
    /// this window built: an earlier version read back the window menu it had just set and
    /// pronounced the menu bar fine while the bar showed nothing (GH #485).
    /// </summary>
    private void ReportMenu()
    {
        var menu = NativeMenu.GetMenu(this);
        if (menu is null) { _log.Line("native menu: the window carries none"); return; }

        var enabled = 0;
        var disabled = 0;
        var lines = new List<string>();
        // The app-name menu is a separate object (see InstallAppMenuItems), reported first.
        if (AppNameMenu is { } appName)
        {
            var appItems = appName.Items.OfType<NativeMenuItem>().ToList();
            lines.Add($"{AppIdentity.ProductName} ({appItems.Count}: "
                      + string.Join(", ", appItems.Select(i => i.Header + (i.IsEnabled ? "" : " [disabled]"))) + ")");
        }
        foreach (var top in menu.Items.OfType<NativeMenuItem>())
        {
            var items = top.Menu?.Items.OfType<NativeMenuItem>().ToList() ?? new List<NativeMenuItem>();
            foreach (var item in items)
            {
                if (item.IsEnabled) enabled++; else disabled++;
            }
            lines.Add($"{top.Header} ({items.Count}: "
                      + string.Join(", ", items.Select(i => i.Header + (i.IsEnabled ? "" : " [disabled]"))) + ")");
        }
        _log.Line($"native menu: {menu.Items.Count} top-level, {enabled} enabled, {disabled} disabled");
        _log.Line($"menu shape: {_menuShape}, {KeyBindings.Count} window key binding(s), in-window bar {(MenuBar.IsVisible ? "shown" : "hidden")}");
        foreach (var line in lines) _log.Line("  " + line);
    }
}
