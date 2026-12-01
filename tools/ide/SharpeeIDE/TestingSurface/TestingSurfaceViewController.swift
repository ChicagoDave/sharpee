// TestingSurfaceViewController.swift
// The testing play surface (ADR-307): a WKWebView hosting the story bundle's
// TESTING page (index-testing.html — same client, no chrome) with the IDE's
// tree-of-cards UI injected over it. Turn-feed records the client posts are
// forwarded into the page, where the surface folds them into the test
// tree; the page posts back only the tree files a change touched — segment
// files written, names removed (ADR-355), landed in the `<story-id>.tests/`
// directory beside the `.story` file, the one durable test artifact — and
// its view-state sidecar (`{active, dialogs}` — D7 ephemera). Reopening
// injects the tree's files and the view state; the page replays the tree
// through the client's real input at the pinned seed, so cards always show
// the current build's real output.
// The web view uses a non-persistent store — a testing session never touches
// the Play pane's origin storage, and every load is a guaranteed fresh boot.
// Public interface: load(bundleDirectory:), isLoaded, testTreeURL,
// readTreeFiles(at:), isTreeFileName(_:), manifestSeed(in:),
// storyFile, saveDocuments, openSource, applyFix, readApplyFix(_:), routeFixes(to:), sourceURL(file:), policy,
// evaluateInSurface(_:), showPlaceholder(_:), sessionStore.
// Owner context: tools/ide — TestingSurface.

import AppKit
import WebKit

final class TestingSurfaceViewController: NSViewController, WKScriptMessageHandler, TestRunnerDelegate {

    private static let turnEventsHandlerName = "turnEvents"
    private static let stateHandlerName = "testingSurface"
    private static let consoleHandlerName = "testingConsole"

    /// Hooks the page's errors so surface-runtime failures are visible in the
    /// IDE's log (the web view is also inspectable for deeper digging).
    private static let consoleHookScript = """
    (function () {
      function send(text) {
        try { window.webkit.messageHandlers.\(consoleHandlerName).postMessage(String(text)); } catch (e) {}
      }
      var origError = console.error;
      console.error = function () { send(Array.prototype.join.call(arguments, ' ')); origError.apply(console, arguments); };
      window.addEventListener('error', function (e) {
        send((e.message || 'Error') + ((e.error && e.error.stack) ? '\\n' + e.error.stack : ''));
      });
      window.addEventListener('unhandledrejection', function (e) {
        var r = e.reason;
        send(((r && r.message) ? r.message : String(r)) + ((r && r.stack) ? '\\n' + r.stack : ''));
      });
    })();
    """

    /// Loads the surface's own bundle into the testing page once the DOM
    /// exists. The assets resolve under the scheme handler's reserved
    /// `ide-testing-surface/` prefix — IDE resources, never story files.
    private static let assetInjectorScript = """
    (function () {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '\(PlayURLSchemeHandler.testingSurfacePrefix)surface.css';
      document.head.appendChild(link);
      var script = document.createElement('script');
      script.src = '\(PlayURLSchemeHandler.testingSurfacePrefix)surface.js';
      document.body.appendChild(script);
    })();
    """

    /// The document-start boot script: the session's play seed — the loaded
    /// document's own pin, or the IDE constant for a fresh tree (ADR-305 D1,
    /// GH #540) — a cleared origin (belt and braces on top of the non-persistent
    /// store), no AudioContext (below), the deliver shim that queues
    /// forwarded records until surface.js loads, and the session payload —
    /// the tree's files by name (ADR-355) plus the D7 view state (ADR-307).
    ///
    /// AudioContext is removed BEFORE the client runs because the client
    /// awaits `AudioContext.resume()` on every command, and WebKit resolves
    /// that promise only after a REAL user gesture — the surface's replay
    /// driver types through synthetic events, which are not gestures, so a
    /// real context would hang every replayed command forever. Without the
    /// constructor the client's AudioManager takes its designed
    /// instant-gain fallback: commands run, audio chrome is moot in a
    /// testing session, and replay stays deterministic.
    ///
    /// confirm() is stubbed true for the same class of reason: a WKWebView
    /// with no UI delegate answers every confirm() false, so a typed
    /// `restart` — the replay driver's fresh-boot door, and a legitimate
    /// author command (ADR-305 D3) — would silently do nothing. A testing
    /// session has no unsaved progress worth a modal guard.
    private static func bootScript(sessionJSON: String) -> String {
        """
        (function () {
          var session = \(sessionJSON);
          window.__SHARPEE_PLAY_SEED__ = session.seed;
          try { window.AudioContext = undefined; window.webkitAudioContext = undefined; } catch (e) {}
          try { window.confirm = function () { return true; }; } catch (e) {}
          try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
          window.__sharpeeTestingSurface = {
            q: [],
            deliver: function (record) { this.q.push(record); }
          };
          window.__SHARPEE_TESTING_SESSION__ = session;
        })();
        """
    }

    private let schemeHandler = PlayURLSchemeHandler()
    private var webView: WKWebView!
    private let placeholder = NSTextField(labelWithString: "Build (⌘B) to open the testing surface")

    /// The app-bundle Resources directory the surface's web bundle resolves
    /// against. Tests inject the repo's checked-in Resources; the app uses
    /// its own bundle.
    private let resourcesURL: URL?

    /// The D7 view-state sidecar for the loaded story.
    let sessionStore: TestingSessionStore

    /// The story's test tree — the `<story-id>.tests/` directory beside the
    /// `.story` file (ADR-355 D3), the one durable test artifact and
    /// `sharpee test --tree`'s discovery target. Set by the opener before
    /// load; nil disables tree reads and writes.
    var testTreeURL: URL?

    /// The story file the run column's runs execute against. Set by the
    /// opener before load; nil disables the Run button's work.
    var storyFile: URL?

    /// Saves the IDE's open documents before a run — the run reads DISK.
    /// Returns false to abort the run. Set by the opener; nil = nothing to save.
    var saveDocuments: (() -> Bool)?

    /// The run column clicked a span (GH #524 Phase 2): open the editor at
    /// this file and 1-based line, selecting the phrase when the request
    /// carries one (a lens card, ADR-408 D9) and the line otherwise. Set by
    /// the opener, which owns the editor; nil = the click is ignored. The
    /// surface is the one place that knows where the story lives, so the
    /// file is already resolved (below).
    var openSource: ((URL, Int, SourcePhrase?) -> Void)?

    /// Applies a lens card's edit (ADR-409 D7.4): the file its spans name, resolved
    /// against the story, and the edit as the page posted it. Wired by the window to
    /// the editor, which applies it as it applies a compose diagnostic's fix.
    var applyFix: ((URL, ComposeFix) -> Void)?

    /// The `applyFix` post's edit and the one file it names, or nil when the body is
    /// not a fix with at least one edit, or its edits name more than one file.
    ///
    /// - Parameter body: the post's `applyFix` object
    /// - Returns: the decoded fix and its file relative to the story (nil = the story file)
    static func readApplyFix(_ body: Any) -> (fix: ComposeFix, file: String?)? {
        guard JSONSerialization.isValidJSONObject(body),
              let data = try? JSONSerialization.data(withJSONObject: body),
              let fix = try? JSONDecoder().decode(ComposeFix.self, from: data),
              let first = fix.edits.first,
              fix.edits.allSatisfy({ $0.span.file == first.span.file }) else { return nil }
        // An empty file name is the story file, as a null one is (PaneHost reads it the same).
        let file = first.span.file.flatMap { $0.isEmpty ? nil : $0 }
        return (fix, file)
    }

    /// Routes this surface's lens-card edits into `editor` (ADR-409 D7.4): each posted
    /// edit is applied there as one undoable change, as a compose diagnostic's fix is.
    ///
    /// - Parameter editor: the window's editor
    func routeFixes(to editor: EditorViewController) {
        applyFix = { [weak editor] url, fix in
            editor?.applyEdit(fix, to: url)
        }
    }

    /// Resolves a span's `file` — relative to the story file's directory, or
    /// nil for the story file itself, exactly as the compiler's spans and
    /// the wire's ending gaps name it — to the file to open. nil when no
    /// story file is wired.
    func sourceURL(file: String?) -> URL? {
        guard let storyFile else { return nil }
        guard let file, !file.isEmpty else { return storyFile }
        if file.hasPrefix("/") { return URL(fileURLWithPath: file) }
        return storyFile.deletingLastPathComponent()
            .appendingPathComponent(file).standardizedFileURL
    }

    /// The run column's child `sharpee test --tree --json` process.
    private let testRunner = TestRunner()

    /// The lock gesture's child `sharpee claim … --json` process (ADR-367
    /// D7): its own runner, so a lock never collides with a run in flight,
    /// with a relay that collects the one object and hands it to the page.
    private let lockRunner = TestRunner()
    private var lockRelay: LockRelay?

    /// How long one lock step may run before the host stops it (T-3, GH
    /// #782: `sharpee claim` has been seen never to return, and the page
    /// waits on its one object). A claim on the test stories answers in
    /// about a second. Settable so a test can bound a hung step quickly.
    var lockTimeout: TimeInterval = 60

    /// Fires `lockTimeout` after a step starts; invalidated when it exits.
    private var lockDeadline: Timer?

    /// Set when the deadline, not the CLI, ended the step, so its exit is
    /// reported as a timeout rather than as whatever the killed process left.
    private var lockTimedOut = false

    /// True while a lock step's process is alive.
    var isLockRunning: Bool { lockRunner.isRunning }

    /// The run in flight's stderr, kept for its exit note: the walker's
    /// refusal reasons (a malformed document, a missing CLI) exist only
    /// there, and a non-zero exit with nothing on the stream would
    /// otherwise reach the page as a bare exit code (2026-09-27).
    private var runDiagnostics = ""

    /// How much of the run's stderr the exit note carries — its tail, since
    /// the reason is the last thing a refusing CLI prints.
    private static let runDiagnosticsLimit = 1_500

    /// Overrides run-executable resolution — the real-path suite injects the
    /// repo's devkit CLI, because a temp-dir story resolves neither a
    /// workspace shim nor a PATH install. Production leaves it nil and
    /// resolves via the workspace shim / PATH / bundled toolchain tiers.
    var sharpeeExecutableOverride: URL?

    /// True while a run column run is in flight — drives the Test menu.
    var isRunningTests: Bool { testRunner.isRunning }

    /// Test → Cancel Test Run: SIGTERM then SIGKILL; rows already filled stay.
    func cancelTestRun() {
        testRunner.cancel()
    }

    /// The story's DECLARED `auto-assertion:` policy raw value, read from the
    /// story header at open; injected for in-page synthesis. nil when the
    /// story declares none — the page then applies the platform default
    /// (branch-tester's `DEFAULT_AUTO_ASSERTION_POLICY`, David 2026-08-10),
    /// the same constant the CLI walker applies, so the shell never carries
    /// its own copy of the default.
    var policy: String?

    /// Room name → region name, derived from the Story IR (David 2026-08-10:
    /// the page groups cards by region — derived data, never persisted in
    /// the document). Empty = no regions, the board renders flat.
    var regionByRoom: [String: String] = [:]

    /// The bundle directory currently loaded, or nil.
    private var loaded: URL?
    var isLoaded: Bool { loaded != nil }

    init(sessionStore: TestingSessionStore,
         resourcesURL: URL? = Bundle.main.resourceURL) {
        self.sessionStore = sessionStore
        self.resourcesURL = resourcesURL
        super.init(nibName: nil, bundle: nil)
        testRunner.delegate = self
    }

    required init?(coder: NSCoder) {
        fatalError("TestingSurfaceViewController is not Storyboard-instantiable")
    }

    override func loadView() {
        let pane = ThemedPane(color: Theme.playBackground)

        let configuration = WKWebViewConfiguration()
        // Isolated and ephemeral: a testing session must never wipe or read
        // the Play pane's origin storage, and restore replays the tree —
        // never cached page state.
        configuration.websiteDataStore = .nonPersistent()
        schemeHandler.testingSurfaceDirectory =
            resourcesURL?.appendingPathComponent(TestingSurfaceWebRoot.folderName,
                                                 isDirectory: true)
        configuration.setURLSchemeHandler(schemeHandler, forURLScheme: PlayURLSchemeHandler.scheme)
        let contentController = configuration.userContentController
        contentController.add(WeakSurfaceMessageHandler(self), name: Self.turnEventsHandlerName)
        contentController.add(WeakSurfaceMessageHandler(self), name: Self.stateHandlerName)
        contentController.add(WeakSurfaceMessageHandler(self), name: Self.consoleHandlerName)
        webView = WKWebView(frame: .zero, configuration: configuration)
        // Guarded, not gated: the app targets every Apple silicon Mac
        // (macOS 11+), and Web Inspector is a developer affordance.
        if #available(macOS 13.3, *) { webView.isInspectable = true }
        webView.translatesAutoresizingMaskIntoConstraints = false

        placeholder.font = NSFont.systemFont(ofSize: 11)
        placeholder.textColor = Theme.foregroundFaint
        placeholder.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)
        placeholder.translatesAutoresizingMaskIntoConstraints = false

        pane.addSubview(webView)
        pane.addSubview(placeholder)
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: pane.topAnchor),
            webView.leadingAnchor.constraint(equalTo: pane.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: pane.trailingAnchor),
            webView.bottomAnchor.constraint(equalTo: pane.bottomAnchor),
            placeholder.centerXAnchor.constraint(equalTo: pane.centerXAnchor),
            placeholder.centerYAnchor.constraint(equalTo: pane.centerYAnchor),
        ])
        view = pane
        showPlaceholder()
    }

    /// Loads a story bundle's testing page. The page must exist (a bundle
    /// built before ADR-306 Phase 2 has none) and the surface's own web
    /// bundle must have shipped; each absence names its fix. Reads the tree
    /// document and the view-state sidecar and injects both (ADR-307)
    /// before the page boots.
    func load(bundleDirectory: URL?) {
        guard let bundleDirectory else {
            loaded = nil
            showPlaceholder()
            return
        }
        let page = bundleDirectory.appendingPathComponent("index-testing.html")
        guard FileManager.default.fileExists(atPath: page.path) else {
            loaded = nil
            showPlaceholder("This build has no testing page — rebuild (⌘B) with the current platform")
            return
        }
        guard schemeHandler.testingSurfaceDirectory.map({
            FileManager.default.fileExists(atPath: $0.appendingPathComponent("surface.js").path)
        }) == true else {
            loaded = nil
            showPlaceholder(TestingSurfaceWebRoot.missingNote)
            return
        }

        sessionStore.load()
        installUserScripts()

        loaded = bundleDirectory
        schemeHandler.rootDirectory = bundleDirectory
        placeholder.isHidden = true
        webView.isHidden = false
        let url = URL(string:
            "\(PlayURLSchemeHandler.scheme)://\(PlayURLSchemeHandler.host)/index-testing.html")!
        webView.load(URLRequest(url: url))
    }

    /// The story id the tree is named for: the `.story` file's stem —
    /// exactly the id `sharpee test --tree`'s discovery keys on.
    private var treeStoryId: String? {
        guard let testTreeURL else { return nil }
        let name = testTreeURL.lastPathComponent
        guard name.hasSuffix(".tests") else { return nil }
        return String(name.dropLast(".tests".count))
    }

    /// (Re)installs the document scripts, baking in the session payload:
    /// the tree's files (when the directory exists), the story id, the seed —
    /// the manifest's pin when a tree loads, the IDE constant for a fresh
    /// tree (GH #540) — the policy, and the D7 view state.
    private func installUserScripts() {
        let contentController = webView.configuration.userContentController
        contentController.removeAllUserScripts()

        var session: [String: Any] = [:]
        var seed = PlayViewController.idePlaySeed
        if let storyId = treeStoryId { session["story"] = storyId }
        if let testTreeURL, let files = Self.readTreeFiles(at: testTreeURL) {
            session["tree"] = files
            // The manifest is the pin (ADR-355 D4); the IDE constant seeds
            // only a fresh tree.
            if let manifest = files["manifest.json"], let pinned = Self.manifestSeed(in: manifest) {
                seed = pinned
            }
        }
        session["seed"] = seed
        if let viewState = sessionStore.viewState { session["view"] = viewState }
        if let policy { session["policy"] = policy }
        if !regionByRoom.isEmpty { session["regions"] = regionByRoom }
        // The current build id (ADR-357 D11): the page judges the run it
        // restores from the sidecar against it.
        if let build = currentBuildIdentity() { session["build"] = build }
        let sessionJSON = (try? JSONSerialization.data(withJSONObject: session))
            .flatMap { String(data: $0, encoding: .utf8) } ?? "{}"

        let starts = [Self.consoleHookScript, Self.bootScript(sessionJSON: sessionJSON)]
        for source in starts {
            contentController.addUserScript(WKUserScript(source: source,
                                                         injectionTime: .atDocumentStart,
                                                         forMainFrameOnly: true))
        }
        contentController.addUserScript(WKUserScript(source: Self.assetInjectorScript,
                                                     injectionTime: .atDocumentEnd,
                                                     forMainFrameOnly: true))
    }

    func showPlaceholder(_ text: String = "Build (⌘B) to open the testing surface") {
        placeholder.stringValue = text
        webView?.isHidden = true
        placeholder.isHidden = false
    }

    /// Evaluates JavaScript in the surface's page — the one door in, used by
    /// record forwarding and the real-path tests alike.
    @discardableResult
    func evaluateInSurface(_ script: String) async throws -> Any? {
        try await webView.evaluateJavaScript(script)
    }

    /// Forwards one feed record (as posted — raw JSON) into the page. JSON is
    /// a valid JS literal except U+2028/U+2029, which are escaped first.
    private func forwardToSurface(recordJSON: String) {
        let literal = recordJSON
            .replacingOccurrences(of: "\u{2028}", with: "\\u2028")
            .replacingOccurrences(of: "\u{2029}", with: "\\u2029")
        let script = "window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.deliver(\(literal));"
        Task { _ = try? await evaluateInSurface(script) }
    }

    // MARK: - The tree writer (ADR-355: only the files a change touched)

    /// Reads a tree directory's files by name — the map the page's shared
    /// reader assembles. Dotfiles (`.DS_Store`) and subdirectories are not
    /// the tree's and are skipped. nil when the directory does not exist
    /// (the story has no tree yet).
    static func readTreeFiles(at directory: URL) -> [String: String]? {
        guard let names = try? FileManager.default.contentsOfDirectory(atPath: directory.path) else {
            return nil
        }
        var files: [String: String] = [:]
        for name in names where !name.hasPrefix(".") {
            let url = directory.appendingPathComponent(name)
            var isDirectory: ObjCBool = false
            guard FileManager.default.fileExists(atPath: url.path, isDirectory: &isDirectory),
                  !isDirectory.boolValue,
                  let text = try? String(contentsOf: url, encoding: .utf8) else { continue }
            files[name] = text
        }
        return files
    }

    /// Whether the page may name this file: a plain `<name>.json` inside
    /// the tree directory — no path component, no parent step, no dotfile.
    /// The writer refuses anything else, so a malformed post can never reach
    /// outside `<story-id>.tests/`.
    static func isTreeFileName(_ name: String) -> Bool {
        !name.isEmpty
            && !name.hasPrefix(".")
            && !name.contains("/")
            && !name.contains("\\")
            && name.hasSuffix(".json")
    }

    /// Lands one tree post: each written file atomically, each removed name
    /// deleted — the page diffed against what it last posted, so an edit to
    /// one run of cards touches one file (AC-1). Names failing
    /// `isTreeFileName` are skipped. A write failure is swallowed:
    /// observation must never break play, and the page posts again on the
    /// next change.
    private func performTreeWrite(written: [String: String], removed: [String]) {
        guard let testTreeURL else { return }
        try? FileManager.default.createDirectory(at: testTreeURL, withIntermediateDirectories: true)
        for (name, text) in written where Self.isTreeFileName(name) {
            try? text.data(using: .utf8)?.write(to: testTreeURL.appendingPathComponent(name), options: .atomic)
        }
        for name in removed where Self.isTreeFileName(name) {
            try? FileManager.default.removeItem(at: testTreeURL.appendingPathComponent(name))
        }
    }

    // MARK: - The run column

    /// Runs the story's tree — the same `sharpee test --tree --json` the CLI
    /// user runs; discovery prefers the tree document (ADR-307 D6) — and
    /// relays the stream into the page, which owns decoding (DEVARCH 8b).
    /// One run at a time; the page's button already guards, and this guard
    /// makes the property true rather than assumed.
    private func startTestRun() {
        guard !testRunner.isRunning else { return }
        runDiagnostics = ""
        guard let storyFile else {
            relayRunExit(ok: false, note: "No story file is wired to the surface — reopen the window.")
            return
        }
        // The run reads disk; unsaved story edits would silently test stale
        // source (the document itself is already on disk — the page writes
        // it on every change).
        guard saveDocuments?() != false else {
            relayRunExit(ok: false, note: "A document could not be saved, so the run did not start.")
            return
        }
        // The build id BEFORE the spawn (ADR-357 D11): it becomes the run's
        // baseline. A save between here and the spawn then marks the result
        // stale, never current — the safe direction.
        if let build = currentBuildIdentity() { relayBuild(build, entry: "runStart") }
        if let executable = sharpeeExecutableOverride {
            // Through `env node`, not exec'd directly: a freshly compiled
            // dist/cli.js carries no execute bit (the tab's real-path suite
            // spawns it the same way).
            testRunner.start(executable: URL(fileURLWithPath: "/usr/bin/env"),
                             arguments: ["node", executable.path]
                                + TestRunner.treeRunArguments(storyPath: storyFile.path),
                             workingDirectory: storyFile.deletingLastPathComponent(),
                             environment: ShellEnvironment.buildEnvironment())
        } else {
            testRunner.runTests(storyFile: storyFile)
        }
    }

    /// The build id for the story the surface is wired to (ADR-357 D11): its
    /// source files under the project root and the CLI a run would spawn.
    /// nil with no story wired or no source file to hash.
    func currentBuildIdentity() -> String? {
        guard let storyFile else { return nil }
        let executable = sharpeeExecutableOverride ?? ComposeRunner.resolveSharpee(near: storyFile)
        return TestingBuildIdentity.compute(projectRoot: storyFile.deletingLastPathComponent(),
                                            executable: executable)
    }

    /// A story source file was saved (ADR-357 D11): hand the page the build
    /// id it now has, so its last run is re-judged against it.
    func noteSourceSaved() {
        guard let build = currentBuildIdentity() else { return }
        relayBuild(build, entry: "buildChanged")
    }

    /// Runs one step of the lock gesture (ADR-367 D7): `sharpee claim` with
    /// the arguments the page wrote and the story appended, through the
    /// same executable resolution and spawn path as a run. The CLI's stdout
    /// — one JSON object — goes back to the page whole; a step that cannot
    /// start goes back as an `error` object in the same shape, so the page
    /// says why where the author clicked. A step still running after
    /// `lockTimeout` is stopped and goes back as an `error` saying so.
    func startLock(arguments: [String]) {
        guard let storyFile else {
            relayLockResult(Self.lockErrorObject("No story is wired to this surface, so nothing can be locked."))
            return
        }
        guard !lockRunner.isRunning else {
            relayLockResult(Self.lockErrorObject("A lock step is already running."))
            return
        }
        // The CLI reads the tree and the story from disk.
        guard saveDocuments?() != false else {
            relayLockResult(Self.lockErrorObject("A document could not be saved, so the lock did not start."))
            return
        }
        let relay = LockRelay { [weak self] stdout, stderr, exitCode in
            guard let self else { return }
            self.lockDeadline?.invalidate()
            self.lockDeadline = nil
            let trimmed = stdout.trimmingCharacters(in: .whitespacesAndNewlines)
            if self.lockTimedOut {
                self.lockTimedOut = false
                self.relayLockResult(Self.lockErrorObject(Self.lockTimedOutMessage(self.lockTimeout)))
            } else if trimmed.isEmpty {
                let reason = stderr.trimmingCharacters(in: .whitespacesAndNewlines)
                self.relayLockResult(Self.lockErrorObject(reason.isEmpty ? "The lock command exited \(exitCode) and printed nothing." : reason))
            } else {
                self.relayLockResult(stdout)
            }
            self.lockRelay = nil
        }
        lockRelay = relay
        lockRunner.delegate = relay
        let full = arguments + [storyFile.path]
        let directory = storyFile.deletingLastPathComponent()
        if let executable = sharpeeExecutableOverride {
            lockRunner.start(executable: URL(fileURLWithPath: "/usr/bin/env"),
                             arguments: ["node", executable.path] + full,
                             workingDirectory: directory,
                             environment: ShellEnvironment.buildEnvironment())
            armLockDeadline()
        } else if let sharpee = ComposeRunner.resolveSharpee(near: storyFile) {
            lockRunner.start(executable: sharpee, arguments: full,
                             workingDirectory: directory,
                             environment: ShellEnvironment.buildEnvironment())
            armLockDeadline()
        } else {
            lockRelay = nil
            relayLockResult(Self.lockErrorObject("sharpee not found — install the Sharpee CLI (or open a story inside a Sharpee checkout) to lock a claim."))
        }
    }

    /// Starts the step's deadline: past `lockTimeout`, a step still running
    /// is cancelled (SIGTERM, then SIGKILL — TestRunner.cancel), and its exit
    /// reaches the relay marked as a timeout.
    private func armLockDeadline() {
        precondition(lockTimeout > 0, "a lock step needs a positive limit")
        lockDeadline?.invalidate()
        lockDeadline = Timer.scheduledTimer(withTimeInterval: lockTimeout, repeats: false) { _ in
            Task { @MainActor [weak self] in
                guard let self, self.lockRunner.isRunning else { return }
                self.lockTimedOut = true
                self.lockRunner.cancel()
            }
        }
    }

    /// What the author is told when a step outlives `limit`. Matches the
    /// Avalonia head's LockStep.TimedOutMessage word for word.
    static func lockTimedOutMessage(_ limit: TimeInterval) -> String {
        "The lock did not answer within \(Int(limit)) seconds, so it was stopped. "
            + "Check the claims file before trying again, or try an earlier turn."
    }

    /// The `error` object the page decodes like the CLI's own.
    static func lockErrorObject(_ message: String) -> String {
        guard let data = try? JSONSerialization.data(withJSONObject: ["kind": "error", "message": message]),
              let text = String(data: data, encoding: .utf8) else { return "{\"kind\":\"error\",\"message\":\"the lock could not start\"}" }
        return text
    }

    /// Hands the page the CLI's stdout for the lock step it posted.
    private func relayLockResult(_ stdout: String) {
        guard let data = try? JSONSerialization.data(withJSONObject: stdout, options: .fragmentsAllowed),
              let literal = String(data: data, encoding: .utf8) else { return }
        let script = "window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.lockResult && window.__sharpeeTestingSurface.lockResult(\(literal)); true"
        Task {
            do { _ = try await evaluateInSurface(script) }
            catch { NSLog("[testing-surface] lockResult not delivered: %@", String(describing: error)) }
        }
    }

    /// Hands the page a build id through one of its two build entries,
    /// `runStart` or `buildChanged`.
    private func relayBuild(_ build: String, entry: String) {
        guard let data = try? JSONSerialization.data(withJSONObject: build, options: .fragmentsAllowed),
              let literal = String(data: data, encoding: .utf8) else { return }
        // The call's own value is void; `; true` keeps WebKit from reporting an
        // unsupported result type as an error for a call that ran.
        let script = "window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.\(entry) && window.__sharpeeTestingSurface.\(entry)(\(literal)); true"
        Task {
            do { _ = try await evaluateInSurface(script) }
            catch { NSLog("[testing-surface] %@ not delivered: %@", entry, String(describing: error)) }
        }
    }

    /// Forwards one raw NDJSON line into the page's run column.
    private func relayRunLine(_ line: String) {
        guard let data = try? JSONSerialization.data(withJSONObject: line, options: .fragmentsAllowed),
              let literal = String(data: data, encoding: .utf8) else { return }
        let script = "window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.runLine && window.__sharpeeTestingSurface.runLine(\(literal));"
        Task { _ = try? await evaluateInSurface(script) }
    }

    private func relayRunExit(ok: Bool, note: String? = nil) {
        var arguments = ok ? "true" : "false"
        if let note,
           let data = try? JSONSerialization.data(withJSONObject: note, options: .fragmentsAllowed),
           let literal = String(data: data, encoding: .utf8) {
            arguments += ", \(literal)"
        }
        let script = "window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.runExit && window.__sharpeeTestingSurface.runExit(\(arguments));"
        Task { _ = try? await evaluateInSurface(script) }
    }

    // MARK: - TestRunnerDelegate (the run column's stream)

    func runner(_ runner: TestRunner, didReceiveLine line: String) {
        relayRunLine(line)
    }

    func runner(_ runner: TestRunner, didEmitStderr text: String) {
        // Diagnostics stay out of the column's rows; they ride the exit note
        // when the run fails, so a refusal names itself (didExit below).
        runDiagnostics += text
        if runDiagnostics.count > Self.runDiagnosticsLimit {
            runDiagnostics = String(runDiagnostics.suffix(Self.runDiagnosticsLimit))
        }
    }

    func runner(_ runner: TestRunner, didChangeState state: TestRunner.State) {
        // The page drives its own button state off the stream and runExit.
    }

    func runner(_ runner: TestRunner, didExit result: TestRunner.Result) {
        relayRunExit(ok: result.state == .passed,
                     note: result.state == .passed ? nil : Self.exitNote(code: result.exitCode,
                                                                        diagnostics: runDiagnostics))
    }

    /// The note a failed run leaves the page: the exit code, then the run's
    /// stderr tail when there is one. The page shows it only when no row
    /// landed — a run that failed on its lines carries the failures in the
    /// rows themselves.
    static func exitNote(code: Int32, diagnostics: String) -> String {
        let trimmed = diagnostics.trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.isEmpty
            ? "The run exited \(code) before any line ran."
            : "The run exited \(code).\n\(trimmed)"
    }

    /// The seed a tree's manifest pins (its `seed` field, ADR-355 D4), or
    /// nil when the text is not a JSON object carrying an integer seed. The
    /// host reads this ONE field, so the engine boots at the tree's seed
    /// (GH #540); the surface validates the rest of the tree (AC-4).
    static func manifestSeed(in text: String) -> Int? {
        guard let data = text.data(using: .utf8),
              let object = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any],
              let seed = object["seed"] as? Int else { return nil }
        return seed
    }

    // MARK: - WKScriptMessageHandler

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        switch message.name {
        case Self.turnEventsHandlerName:
            // Records forward into the page verbatim — the page's model owns
            // the session (ADR-307 D1); Swift keeps no command log (D7).
            guard let body = message.body as? String,
                  let data = body.data(using: .utf8),
                  (try? JSONSerialization.jsonObject(with: data)) is [String: Any] else {
                return
            }
            forwardToSurface(recordJSON: body)
        case Self.stateHandlerName:
            guard let body = message.body as? String,
                  let data = body.data(using: .utf8),
                  let object = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else { return }
            if let state = object["state"] as? [String: Any] {
                sessionStore.updateViewState(state)
            }
            if let tree = object["tree"] as? [String: Any] {
                performTreeWrite(written: tree["written"] as? [String: String] ?? [:],
                                 removed: tree["removed"] as? [String] ?? [])
            }
            if object["run"] as? Bool == true {
                startTestRun()
            }
            // One step of the lock gesture (ADR-367 D7): the page's own
            // `sharpee claim` argument list, spawned as Run spawns `sharpee
            // test`; its one-object stdout goes back whole through
            // `lockResult`. The list must start with `claim` — the page
            // writes the flags, the host only runs them.
            if let lock = object["lock"] as? [String: Any],
               let args = lock["args"] as? [String], args.first == "claim" {
                startLock(arguments: args)
            }
            // A span clicked in the run column (GH #524 Phase 2): resolve the
            // file against the story and hand the opener the place to open,
            // with the phrase's range when the page sent one (ADR-408 D9).
            if let open = object["openSource"] as? [String: Any],
               let line = open["line"] as? Int,
               let url = sourceURL(file: open["file"] as? String) {
                openSource?(url, line, SourcePhrase.read(from: open))
            }
            // A lens card's edit (ADR-409 D7.4): the file its spans name,
            // resolved against the story, and the edit as compose shapes one.
            if let body = object["applyFix"],
               let request = Self.readApplyFix(body),
               let url = sourceURL(file: request.file) {
                applyFix?(url, request.fix)
            }
            // `forkBoot` pre-announcements ride this handler too; with no
            // command log left there is nothing to mark — ignored by design.
        case Self.consoleHandlerName:
            if let text = message.body as? String {
                NSLog("[testing-surface] %@", text)
            }
        default:
            break
        }
    }
}

/// Collects one `sharpee claim --json` run's streams for the lock gesture
/// (ADR-367 D7): the lines on stdout (the one object), the stderr text, and
/// the exit, handed on together when the process ends. The run column's
/// delegate is the view controller; a lock has its own, so the two never
/// mix their lines.
private final class LockRelay: TestRunnerDelegate {
    private var lines: [String] = []
    private var stderr = ""
    private let finished: (_ stdout: String, _ stderr: String, _ exitCode: Int32) -> Void

    init(finished: @escaping (_ stdout: String, _ stderr: String, _ exitCode: Int32) -> Void) {
        self.finished = finished
    }

    func runner(_ runner: TestRunner, didReceiveLine line: String) { lines.append(line) }
    func runner(_ runner: TestRunner, didEmitStderr text: String) { stderr += text }
    func runner(_ runner: TestRunner, didChangeState state: TestRunner.State) {}
    func runner(_ runner: TestRunner, didExit result: TestRunner.Result) {
        finished(lines.joined(separator: "\n"), stderr, result.exitCode)
    }
}

/// Forwards script messages weakly — `WKUserContentController.add` retains its
/// handler strongly, which would otherwise cycle through the configuration.
private final class WeakSurfaceMessageHandler: NSObject, WKScriptMessageHandler {
    private weak var delegate: WKScriptMessageHandler?
    init(_ delegate: WKScriptMessageHandler) { self.delegate = delegate }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        delegate?.userContentController(controller, didReceive: message)
    }
}

/// A phrase's range on a source request (ADR-408 D9): the 1-based column on
/// the request's line where the phrase starts, and its length in UTF-16 code
/// units, any line break inside it counted. The page sends it for a lens
/// card whose phrase devkit located; any other request carries only a line.
struct SourcePhrase: Equatable {
    let column: Int
    let length: Int

    /// Reads the range off an `openSource` body.
    ///
    /// - Parameter open: the body's `{file, line, column?, length?}` object
    /// - Returns: the range when `column` and `length` are both whole numbers
    ///   of at least 1; nil otherwise, so a line-only or malformed request
    ///   opens the line as before (AC-6)
    static func read(from open: [String: Any]) -> SourcePhrase? {
        guard let column = open["column"] as? Int, let length = open["length"] as? Int,
              column >= 1, length >= 1 else { return nil }
        return SourcePhrase(column: column, length: length)
    }
}
