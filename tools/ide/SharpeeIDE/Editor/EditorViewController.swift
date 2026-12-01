// EditorViewController.swift
// Owns the Editor pane: a tab strip plus an NSTextView, configured for code editing.
// Public interface: openDocument(at:) opens a file in a new or existing tab;
// closeDocument(at:) closes a tab; switchTo(index:) activates a tab;
// hasUnsavedChanges(at:)/reloadFromDisk(at:) let a writer outside the editor
// (ADR-282's re-bless) avoid clobbering an open tab, and refresh it afterwards;
// setDiagnostics(_:forFile:composedContent:) underlines a compose run and offers
// its fixes, which currentFixRecords(), applyFix(_:), applyAllFixes() and the
// context menu's fixMenuItems(at:) apply (ADR-409 D7.2).
// Owner context: tools/ide — Editor pane.

import AppKit

/// Soft word-wrap preference, persisted globally (applies to all documents).
/// Defaults ON (David's ruling: text wraps in the story pane — Chord is prose);
/// the View → Word Wrap toggle still turns it off.
enum WordWrapPreference {
    private static let key = "SharpeeWordWrap"
    static var isEnabled: Bool {
        get { UserDefaults.standard.object(forKey: key) as? Bool ?? true }
        set { UserDefaults.standard.set(newValue, forKey: key) }
    }
}

final class EditorViewController: NSViewController, NSTextViewDelegate {

    private let tabBar = TabBarView()
    private let scrollView = NSScrollView()
    private let textView = NSTextView()
    private var lineNumberRuler: LineNumberRulerView?
    private let placeholder = NSTextField(labelWithString: "Open a file from the project pane")
    private let highlighter = SyntaxHighlighter()
    /// The two single-character ranges currently carrying the bracket-match background, so they
    /// can be cleared before the next match is applied.
    private var bracketRanges: [NSRange] = []

    private var documents: [Document] = []
    private var activeIndex: Int?

    /// D9 (ADR-306): per-document file watchers — an external change to a
    /// CLEAN buffer reloads it silently; a DIRTY buffer is badged and the
    /// author chooses. One rule for every tool-written file (the testing
    /// surface's auto-save writer, restructure renames, 6e policy runs).
    private var fileWatchers: [URL: DispatchSourceFileSystemObject] = [:]

    /// Documents whose file changed under unsaved edits, awaiting the
    /// author's choice (D9: never resolved silently in either direction).
    private(set) var conflictedURLs: Set<URL> = []
    /// Guards `textDidChange` while we replace the text view's contents programmatically.
    private var isSwappingContent = false

    var activeDocument: Document? {
        guard let i = activeIndex, documents.indices.contains(i) else { return nil }
        return documents[i]
    }

    /// Read-only view of the open documents' URLs, in tab order. Used for session persistence.
    var openDocumentURLs: [URL] { documents.map { $0.url } }

    /// Read-only view of the active tab index. Used for session persistence.
    var activeDocumentIndex: Int? { activeIndex }

    /// The active document's current UTF-16 selection (length 0 at a bare
    /// caret), or nil with no document showing.
    var activeSelection: NSRange? {
        activeIndex == nil ? nil : textView.selectedRange()
    }

    /// Fired whenever the open-document set or active index changes (open, close, switch).
    /// Not fired on dirty-flag toggles or content edits — those don't affect persistable state.
    var onStateChanged: (() -> Void)?

    /// Fired when a `.story` document becomes active (open, tab switch) with its URL and
    /// buffer content — the compose pipeline runs immediately (ADR-258 D5/D6).
    var onStoryActivated: ((URL, String) -> Void)?

    /// Fired on every edit to the active `.story` document with its URL and buffer content —
    /// the compose pipeline runs after a debounce (ADR-258 D5, Q3 ruling).
    var onStoryEdited: ((URL, String) -> Void)?

    /// Fired when an imported `.chord` fragment becomes active or is saved
    /// (GH #287). A fragment has no header and compiles only through the
    /// `.story` that imports it, so the receiver recomposes THAT story; the
    /// fragment's buffer cannot feed a compose until `sharpee compose` accepts
    /// an overlay, so this fires on activation and save, not on edit.
    var onFragmentNeedsCompose: ((URL) -> Void)?

    /// Fired on every edit to ANY document (story, fragment, browser page) —
    /// a source change invalidates the play surface (David's ruling).
    var onDocumentEdited: ((URL) -> Void)?

    /// Fired after ANY document is saved to disk, whatever the save path
    /// (⌘S, save-on-close, save-all before a run). The Testing tab's build id
    /// hashes the story's source files on disk (ADR-357 D11), so a save is
    /// the moment it can move.
    var onDocumentSaved: ((URL) -> Void)?

    /// Fired after saving a `.story` whose identity reconciliation changed the
    /// file, or whose config sidecar is broken (ADR-309) — the compose pipeline
    /// re-runs against the REAL file.
    ///
    /// Both cases leave compose's last result stale in a way an edit-triggered
    /// run cannot fix: while editing, the pipeline composes a hidden snapshot,
    /// which has no config of its own, so a `story-config.broken` row raised on
    /// open would vanish at the first keystroke and never return. Recomposing
    /// on save is what puts the row back — the CHECK still lives in exactly one
    /// place (devkit's compose gates); this only re-triggers it.
    var onStoryReconciled: ((URL, String) -> Void)?

    /// The ranges currently carrying a diagnostic underline, so they can be cleared
    /// before the next compose result (or on edit, when they go stale).
    private var diagnosticUnderlineRanges: [NSRange] = []

    /// The last compose's records that carry a fix (ADR-409 D7.2), with the story it
    /// composed and the exact buffer it read. A fix is offered only while its file
    /// still reads what that compose read (see `currentFixRecords`).
    private var offeredFixes: (storyURL: URL, composedContent: String, records: [ComposeDiagnosticRecord])?

    override func loadView() {
        let pane = ThemedPane(color: Theme.editorBackground)

        configureTabBar()
        configureTextView()
        configureScrollView()
        configurePlaceholder()

        tabBar.translatesAutoresizingMaskIntoConstraints = false
        scrollView.translatesAutoresizingMaskIntoConstraints = false
        placeholder.translatesAutoresizingMaskIntoConstraints = false

        pane.addSubview(tabBar)
        pane.addSubview(scrollView)
        pane.addSubview(placeholder)

        NSLayoutConstraint.activate([
            tabBar.topAnchor.constraint(equalTo: pane.topAnchor),
            tabBar.leadingAnchor.constraint(equalTo: pane.leadingAnchor),
            tabBar.trailingAnchor.constraint(equalTo: pane.trailingAnchor),
            tabBar.heightAnchor.constraint(equalToConstant: TabBarView.height),

            scrollView.topAnchor.constraint(equalTo: tabBar.bottomAnchor),
            scrollView.leadingAnchor.constraint(equalTo: pane.leadingAnchor),
            scrollView.trailingAnchor.constraint(equalTo: pane.trailingAnchor),
            scrollView.bottomAnchor.constraint(equalTo: pane.bottomAnchor),

            placeholder.centerXAnchor.constraint(equalTo: pane.centerXAnchor),
            placeholder.centerYAnchor.constraint(equalTo: pane.centerYAnchor),
        ])

        view = pane
        refreshUI()

        NotificationCenter.default.addObserver(self, selector: #selector(fontPreferenceChanged),
                                               name: FontPreference.didChangeNotification,
                                               object: nil)
    }

    /// Live font change: the story pane re-fonts in place (colors untouched).
    @objc private func fontPreferenceChanged() {
        textView.font = FontPreference.editorFont
        if let storage = textView.textStorage {
            storage.addAttribute(.font, value: FontPreference.editorFont,
                                 range: NSRange(location: 0, length: storage.length))
        }
        lineNumberRuler?.refresh()
    }

    override func viewDidLayout() {
        super.viewDidLayout()
        syncWrapWidth() // window/split resizes must re-wrap, never bounce back
    }

    // MARK: - Tab operations

    /// Opens a file in a new tab, or focuses the existing tab if the file is already open.
    /// Shows a modal alert if the file cannot be read as UTF-8 text.
    func openDocument(at url: URL) {
        if let existing = documents.firstIndex(where: { $0.url == url }) {
            switchTo(index: existing)
            return
        }
        do {
            let document = try Document.load(from: url)
            documents.append(document)
            startWatching(url)
            switchTo(index: documents.count - 1)
            // switchTo already fires onStateChanged. The append is part of the same logical
            // change so a single notification is correct.
        } catch {
            let alert = NSAlert(error: error)
            alert.alertStyle = .warning
            alert.runModal()
        }
    }

    /// Opens (or focuses) `url`, then scrolls to and selects the 1-based `line`. Used by
    /// click-to-jump from a build diagnostic. `column` is reserved (the whole line is
    /// selected for visibility). No-op if the file couldn't be opened or the line is out
    /// of range.
    func openDocument(at url: URL, line: Int, column: Int = 1) {
        openDocument(at: url)
        guard activeDocument?.url == url, let range = characterRange(ofLine: line) else { return }
        textView.setSelectedRange(range)
        textView.scrollRangeToVisible(range)
        view.window?.makeFirstResponder(textView)
        lineNumberRuler?.errorLines = [line] // flag it in the gutter
    }

    /// Whether `url` is open in a tab carrying edits the author has not saved.
    ///
    /// Asked before anything outside the editor rewrites a file the editor
    /// holds (ADR-282's re-bless is the first such writer): overwriting would
    /// discard those edits, and saving the tab afterwards would discard the
    /// external write. Neither is the author's choice to lose silently.
    func hasUnsavedChanges(at url: URL) -> Bool {
        documents.contains { $0.url == url && $0.isDirty }
    }

    /// The editor's current text for `url` — its unsaved buffer when a tab holds
    /// one — or nil when the file is not open. A caller rewriting the file must
    /// transform THIS, not what is on disk, or it discards the author's edits.
    func currentText(at url: URL) -> String? {
        documents.first { $0.url == url }?.content
    }

    /// Splices `text` into `url`'s buffer at `characterIndex`, opening the file
    /// first if it is not already showing.
    ///
    /// Goes through the text view rather than the Document so the edit is a
    /// normal typing edit: undoable with ⌘Z, and it fires `textDidChange`, which
    /// re-highlights and re-composes. The tab is left dirty — the author decides
    /// when to save.
    ///
    /// - Parameters:
    ///   - text: the text to insert.
    ///   - characterIndex: UTF-16 offset into the buffer.
    ///   - url: the file to edit.
    /// - Returns: false when the file could not be opened or the offset does not
    ///   fit the buffer; nothing is inserted in that case.
    @discardableResult
    func insertText(_ text: String, at characterIndex: Int, in url: URL) -> Bool {
        replaceText(text, in: NSRange(location: characterIndex, length: 0), in: url)
    }

    /// The text a writer must compute against: the BUFFER when the file is open,
    /// the file on disk when it is not.
    ///
    /// An outside writer that reads the file while the author has unsaved changes
    /// computes offsets against text that is not the text it will edit — every
    /// character the author typed shifts the result. The World tab landed a
    /// declaration in the middle of a phrase block that way.
    ///
    /// - Parameter url: the file to read
    /// - Returns: its current text, or nil when it can be neither read nor found
    func currentText(of url: URL) -> String? {
        if activeDocument?.url == url { return textView.string }
        if let open = documents.first(where: { $0.url == url }) { return open.content }
        return try? String(contentsOf: url, encoding: .utf8)
    }

    /// Replaces `range` with `text` in `url`'s buffer, opening it if needed.
    ///
    /// The general form of `insertText` — an insertion is a zero-length range.
    /// Edits made here are undoable and mark the tab dirty, which is what an
    /// outside writer (the Publish checkbox, the Problems panel's IFID fix)
    /// wants: the author's open buffer is never bypassed.
    ///
    /// - Parameters:
    ///   - text: the replacement text.
    ///   - range: UTF-16 range in the buffer.
    ///   - url: the file to edit.
    /// - Returns: false when the file could not be opened or the range does not
    ///   fit the buffer; nothing is changed in that case.
    @discardableResult
    func replaceText(_ text: String, in range: NSRange, in url: URL) -> Bool {
        openDocument(at: url)
        guard activeDocument?.url == url else { return false }
        let length = (textView.string as NSString).length
        guard range.location >= 0, range.length >= 0, range.location + range.length <= length else { return false }

        guard textView.shouldChangeText(in: range, replacementString: text) else { return false }
        textView.setSelectedRange(range)
        textView.insertText(text, replacementRange: range)
        textView.didChangeText()
        return true
    }

    /// Re-reads `url` from disk into its open tab, if it has one.
    ///
    /// For use after something outside the editor rewrote the file, so the tab
    /// stops showing text that is no longer on disk. A dirty tab is left alone —
    /// the D9 watcher badges it and the author chooses; nothing arbitrates
    /// silently in either direction.
    func reloadFromDisk(at url: URL) {
        guard let index = documents.firstIndex(where: { $0.url == url }),
              !documents[index].isDirty,
              let reloaded = try? Document.load(from: url) else { return }
        reloadPreservingCaret(index: index, reloaded: reloaded)
    }

    // MARK: - D9: external-change watching (ADR-306, AC-3)

    /// Watches `url` for external writes. Atomic replaces rename a new file
    /// over the old vnode, killing the descriptor — so the source re-arms
    /// itself after every event.
    private func startWatching(_ url: URL) {
        stopWatching(url)
        let descriptor = open(url.path, O_EVTONLY)
        guard descriptor >= 0 else { return }
        let source = DispatchSource.makeFileSystemObjectSource(
            fileDescriptor: descriptor,
            eventMask: [.write, .rename, .delete, .extend],
            queue: .main)
        source.setEventHandler { [weak self] in
            guard let self else { return }
            // Re-arm FIRST, synchronously: the vnode may be gone (atomic
            // replace) and a fresh open binds the NEW file at the same path.
            // Re-arming after a delay left a window in which a second write
            // went unseen (GH #295 follow-up); binding before handling the
            // change means the next write is always observed.
            if self.documents.contains(where: { $0.url == url }) {
                self.startWatching(url)
            }
            self.handleExternalChange(at: url)
        }
        source.setCancelHandler { close(descriptor) }
        source.resume()
        fileWatchers[url] = source
    }

    private func stopWatching(_ url: URL) {
        fileWatchers.removeValue(forKey: url)?.cancel()
    }

    /// The one D9 rule: clean buffer → silent reload (caret and scroll kept
    /// where the content allows); dirty buffer → badge + the author chooses.
    private func handleExternalChange(at url: URL) {
        guard let index = documents.firstIndex(where: { $0.url == url }) else { return }
        persistTextViewToActiveDocument()
        let document = documents[index]
        guard let reloaded = try? Document.load(from: url) else { return }
        if reloaded.content == document.content {
            // Our own save (or an identical write) — nothing to arbitrate.
            if conflictedURLs.remove(url) != nil { refreshUI() }
            return
        }
        if document.isDirty {
            guard !conflictedURLs.contains(url) else { return }
            conflictedURLs.insert(url)
            refreshUI()
            presentConflictChoice(at: url)
        } else {
            reloadPreservingCaret(index: index, reloaded: reloaded)
        }
    }

    /// Replaces a document with its reloaded content, restoring the caret and
    /// scroll position where the new content allows (D9's "silently").
    private func reloadPreservingCaret(index: Int, reloaded: Document) {
        let wasActive = (activeIndex == index)
        let selection = wasActive ? textView.selectedRange() : NSRange(location: 0, length: 0)
        let visibleRect = wasActive ? textView.visibleRect : .zero
        documents[index] = reloaded
        if wasActive {
            // Not `switchTo(index:)`: it short-circuits on the already-active
            // tab and never touches the text view, so the reload would stay
            // invisible and the stale view would overwrite it on the next
            // persist (GH #295). Load the new content into the view directly.
            loadActiveDocumentIntoTextView()
            refreshUI()
            let length = (textView.string as NSString).length
            let location = min(selection.location, length)
            textView.setSelectedRange(NSRange(location: location, length: 0))
            textView.scrollToVisible(visibleRect)
        }
        onStateChanged?()
    }

    /// D9's choice, when the window can present it: reload (discard edits) or
    /// keep the buffer (stays dirty and conflicted-cleared; the author's next
    /// save overwrites deliberately). Window-less hosts (tests) keep the badge
    /// and the author resolves via save-or-reload APIs.
    private func presentConflictChoice(at url: URL) {
        guard let window = view.window else { return }
        let alert = NSAlert()
        alert.messageText = "\(url.lastPathComponent) changed on disk"
        alert.informativeText =
            "This file was rewritten outside the editor while you have unsaved edits. "
            + "Neither version has been discarded."
        alert.alertStyle = .warning
        alert.addButton(withTitle: "Keep My Version")
        alert.addButton(withTitle: "Reload From Disk")
        alert.beginSheetModal(for: window) { [weak self] response in
            guard let self else { return }
            self.conflictedURLs.remove(url)
            if response == .alertSecondButtonReturn,
               let index = self.documents.firstIndex(where: { $0.url == url }),
               let reloaded = try? Document.load(from: url) {
                self.documents[index].isDirty = false
                self.reloadPreservingCaret(index: index, reloaded: reloaded)
            }
            self.refreshUI()
        }
    }

    /// Opens (or focuses) `url`, then selects the exact diagnostic span — the
    /// underline-range navigation Problems rows use (ADR-258 D5). Falls back to
    /// whole-line selection when the span no longer fits the buffer (stale record).
    func openDocument(at url: URL, span: DiagnosticSpan) {
        openDocument(at: url)
        guard activeDocument?.url == url else { return }
        if let range = SpanText.characterRange(of: span, in: textView.string), range.length > 0 {
            textView.setSelectedRange(range)
            textView.scrollRangeToVisible(range)
            view.window?.makeFirstResponder(textView)
            lineNumberRuler?.errorLines = [span.line]
        } else if let range = characterRange(ofLine: span.line) {
            textView.setSelectedRange(range)
            textView.scrollRangeToVisible(range)
            view.window?.makeFirstResponder(textView)
            lineNumberRuler?.errorLines = [span.line]
        }
    }

    /// Opens (or focuses) `url`, then selects the phrase that starts at `column` on
    /// the 1-based `line` and runs `length` UTF-16 code units — a lens card's source
    /// request (ADR-408 D9). The gutter takes the neutral navigation mark, never the
    /// error dot: a lens finding is not an error (ADR-324 D1). A range that no longer
    /// fits the buffer (the author edited since the run) falls back to selecting the
    /// line. No-op if the file couldn't be opened or the line is out of range.
    func openDocument(at url: URL, selectingPhraseAt line: Int, column: Int, length: Int) {
        openDocument(at: url)
        guard activeDocument?.url == url else { return }
        let range = Self.phraseRange(line: line, column: column, length: length, in: textView.string)
            ?? characterRange(ofLine: line)
        guard let range else { return }
        textView.setSelectedRange(range)
        textView.scrollRangeToVisible(range)
        view.window?.makeFirstResponder(textView)
        lineNumberRuler?.errorLines = []
        lineNumberRuler?.navigationLines = [line]
    }

    /// The character range of a phrase given as a 1-based line, a 1-based column and
    /// a UTF-16 length — the source request's shape (ADR-408 D9).
    ///
    /// - Parameters:
    ///   - line: the line the phrase starts on
    ///   - column: the column it starts at, 1-based, in UTF-16 code units
    ///   - length: its length in UTF-16 code units, any line break inside it counted
    ///   - text: the buffer
    /// - Returns: the range; nil when the line is beyond the buffer, the column lies
    ///   past the line's end, the length is under 1, or the phrase runs past the
    ///   buffer's end
    static func phraseRange(line: Int, column: Int, length: Int, in text: String) -> NSRange? {
        guard line >= 1, column >= 1, length >= 1 else { return nil }
        let buffer = text as NSString
        var start = 0
        var current = 1
        while current < line {
            let newline = buffer.range(of: "\n", range: NSRange(location: start, length: buffer.length - start))
            if newline.location == NSNotFound { return nil }
            start = newline.location + 1
            current += 1
        }
        var contentsEnd = 0
        buffer.getLineStart(nil, end: nil, contentsEnd: &contentsEnd, for: NSRange(location: start, length: 0))
        let location = start + column - 1
        guard location < contentsEnd, location + length <= buffer.length else { return nil }
        return NSRange(location: location, length: length)
    }

    /// Index navigation (David's ruling): highlight the object's FIRST line and
    /// mark the gutter with the neutral accent dot — the red dot is reserved for
    /// errors. (The IR entity span can under-cover trailing blocks; first-line
    /// is the honest, sufficient target.)
    func openDocument(at url: URL, navigateTo span: DiagnosticSpan) {
        openDocument(at: url)
        guard activeDocument?.url == url, let range = characterRange(ofLine: span.line) else { return }
        textView.setSelectedRange(range)
        textView.scrollRangeToVisible(range)
        view.window?.makeFirstResponder(textView)
        lineNumberRuler?.errorLines = []
        lineNumberRuler?.navigationLines = [span.line]
    }

    /// Underlines each record in the active document (errors red, warnings
    /// yellow) and flags their lines in the gutter. Records for other files (the
    /// story config, an inactive fragment) are ignored. Cleared on the next edit — the following compose
    /// repaints against the new buffer.
    ///
    /// A multi-line span underlines only its FIRST line (see
    /// `SpanText.underlineRange`); the gutter still flags the record's line and
    /// the Problems list still carries the full span.
    ///
    /// - Parameters:
    ///   - records: one compose run's records
    ///   - url: the story that run composed
    ///   - composedContent: the story buffer that run read. The records' fixes
    ///     are offered only when it is given, and only while the buffer still
    ///     reads it (ADR-409 D7.2); nil offers none.
    func setDiagnostics(_ records: [ComposeDiagnosticRecord], forFile url: URL,
                        composedContent: String? = nil) {
        clearDiagnosticUnderlines()
        offeredFixes = composedContent.map { content in
            (storyURL: url, composedContent: content, records: records.filter { $0.fix != nil })
        }
        // Records name their own file (`Span.file`, ADR-251 D6 as amended): a
        // fragment's records underline in the fragment's tab, the story's in
        // the story's. `url` is the composed story; an active fragment is
        // accepted when it sits in that story's folder tree (GH #287).
        guard let doc = activeDocument, let storage = textView.textStorage,
              doc.url == url || Self.isFragment(doc.url, of: url) else { return }
        let url = doc.url

        var flaggedLines: Set<Int> = []
        for record in records {
            guard record.file == url.path, let span = record.span,
                  let range = SpanText.underlineRange(of: span, in: textView.string),
                  range.length > 0, NSMaxRange(range) <= storage.length else { continue }
            let color: NSColor = record.severity == .error ? .systemRed : .systemYellow
            storage.addAttribute(.underlineStyle,
                                 value: NSUnderlineStyle.thick.rawValue, range: range)
            storage.addAttribute(.underlineColor, value: color, range: range)
            diagnosticUnderlineRanges.append(range)
            flaggedLines.insert(record.line)
        }
        lineNumberRuler?.errorLines = flaggedLines
    }

    // MARK: - Fixes (ADR-409 D7.2)

    /// The last compose's fixed records whose file has not changed since that compose
    /// read it: the story's buffer still reads the composed content, and any other
    /// file (an imported fragment, which compose reads from disk) has no unsaved edits.
    ///
    /// - Returns: the records whose fix may be applied now, in compose order
    func currentFixRecords() -> [ComposeDiagnosticRecord] {
        guard let offered = offeredFixes else { return [] }
        return offered.records.filter { record in
            let document = documents.first { $0.url.path == record.file }
            if record.file == offered.storyURL.path {
                let content = document?.content
                    ?? (try? String(contentsOf: offered.storyURL, encoding: .utf8))
                return content == offered.composedContent
            }
            return !(document?.isDirty ?? false)
        }
    }

    /// Applies one record's fix to its file, as a single undoable edit named by the
    /// fix's label. Opens the file when it is not the active tab.
    ///
    /// - Parameter record: a record from the last compose
    /// - Returns: false, with a beep, when the record has no current fix (the file
    ///   changed since the compose) or its edits no longer fit the buffer; nothing
    ///   is changed then
    @discardableResult
    func applyFix(_ record: ComposeDiagnosticRecord) -> Bool {
        guard let fix = record.fix, currentFixRecords().contains(record) else {
            NSSound.beep()
            return false
        }
        openDocument(at: URL(fileURLWithPath: record.file))
        guard activeDocument?.url.path == record.file,
              let changes = DiagnosticFixes.changes(for: fix, in: textView.string),
              applyChanges(changes, actionName: fix.label) else {
            NSSound.beep()
            return false
        }
        return true
    }

    /// Applies a lens card's edit (ADR-409 D7.4) to `url`, as a single undoable edit
    /// named by the fix's label — the same changes a compose diagnostic's fix makes,
    /// with no compose record behind it: the Testing tab's lens carries the edit itself.
    /// Opens the file when it is not the active tab.
    ///
    /// - Parameters:
    ///   - fix: the card's edit, every span in `url`
    ///   - url: the file the edit's spans name
    /// - Returns: false, with a beep, when the file does not open or an edit no longer
    ///   fits the buffer; nothing is changed then
    @discardableResult
    func applyEdit(_ fix: ComposeFix, to url: URL) -> Bool {
        openDocument(at: url)
        guard activeDocument?.url.standardizedFileURL == url.standardizedFileURL,
              let changes = DiagnosticFixes.changes(for: fix, in: textView.string),
              applyChanges(changes, actionName: fix.label) else {
            NSSound.beep()
            return false
        }
        return true
    }

    /// Applies every current fix in the story at once — Fix All. Each file's fixes
    /// are one undoable edit; a fix that overlaps another in its file waits for the
    /// next compose.
    ///
    /// - Returns: how many fixes were applied; 0 when none is current
    @discardableResult
    func applyAllFixes() -> Int {
        let records = currentFixRecords()
        var files: [String] = []
        for record in records where !files.contains(record.file) { files.append(record.file) }
        var applied = 0
        for path in files {
            openDocument(at: URL(fileURLWithPath: path))
            guard activeDocument?.url.path == path else { continue }
            let changes = DiagnosticFixes.changesForAll(records, inFile: path, text: textView.string)
            if !changes.isEmpty, applyChanges(changes, actionName: "Fix All") {
                applied += changes.count
            }
        }
        return applied
    }

    /// Replaces each range in the active buffer, last first, as one undo group.
    ///
    /// - Parameters:
    ///   - changes: changes in descending order, computed against the active buffer
    ///   - actionName: what Edit ▸ Undo names the group
    /// - Returns: false when a range does not fit or the text view refuses the edit
    private func applyChanges(_ changes: [DiagnosticFixes.Change], actionName: String) -> Bool {
        let length = (textView.string as NSString).length
        guard changes.allSatisfy({ NSMaxRange($0.range) <= length }) else { return false }
        let undo = textView.undoManager
        textView.breakUndoCoalescing()
        undo?.beginUndoGrouping()
        defer {
            undo?.setActionName(actionName)
            undo?.endUndoGrouping()
            textView.breakUndoCoalescing()
        }
        for change in changes {
            guard textView.shouldChangeText(in: change.range, replacementString: change.text) else { return false }
            textView.textStorage?.replaceCharacters(in: change.range, with: change.text)
            textView.didChangeText()
        }
        return true
    }

    /// Offers the fix under the click and Fix All at the top of the editor's context
    /// menu, when the last compose left any current fix.
    func textView(_ view: NSTextView, menu: NSMenu, for event: NSEvent, at charIndex: Int) -> NSMenu? {
        let items = fixMenuItems(at: charIndex)
        guard !items.isEmpty else { return menu }
        for (offset, item) in (items + [NSMenuItem.separator()]).enumerated() {
            menu.insertItem(item, at: offset)
        }
        return menu
    }

    /// The context menu's fix items for a click at `charIndex` in the active buffer:
    /// the fix of the record whose span holds it, then Fix All.
    ///
    /// - Parameter charIndex: the UTF-16 offset the menu opened at
    /// - Returns: the items, or none when no fix is current
    func fixMenuItems(at charIndex: Int) -> [NSMenuItem] {
        let records = currentFixRecords()
        guard !records.isEmpty else { return [] }
        var items: [NSMenuItem] = []
        let text = textView.string
        let here = records.first { record in
            guard record.file == activeDocument?.url.path, let span = record.span,
                  let range = SpanText.characterRange(of: span, in: text) else { return false }
            return charIndex >= range.location && charIndex <= NSMaxRange(range)
        }
        if let here, let fix = here.fix {
            let item = NSMenuItem(title: fix.label, action: #selector(applyFixFromMenu(_:)), keyEquivalent: "")
            item.target = self
            item.representedObject = here
            item.setAccessibilityIdentifier("editor.fix")
            items.append(item)
        }
        let all = NSMenuItem(title: "Fix All (\(records.count))",
                             action: #selector(applyAllFixesFromMenu(_:)), keyEquivalent: "")
        all.target = self
        all.setAccessibilityIdentifier("editor.fix-all")
        items.append(all)
        return items
    }

    @objc private func applyFixFromMenu(_ sender: NSMenuItem) {
        guard let record = sender.representedObject as? ComposeDiagnosticRecord else { return }
        applyFix(record)
    }

    @objc private func applyAllFixesFromMenu(_ sender: NSMenuItem) {
        applyAllFixes()
    }

    /// True when `candidate` is a `.chord` fragment under `story`'s folder.
    private static func isFragment(_ candidate: URL, of story: URL) -> Bool {
        guard ChordSource.isFragment(candidate) else { return false }
        let storyDir = story.deletingLastPathComponent().standardizedFileURL.path
        return candidate.standardizedFileURL.path.hasPrefix(storyDir + "/")
    }

    private func clearDiagnosticUnderlines() {
        guard let storage = textView.textStorage else {
            diagnosticUnderlineRanges = []
            return
        }
        for r in diagnosticUnderlineRanges where NSMaxRange(r) <= storage.length {
            storage.removeAttribute(.underlineStyle, range: r)
            storage.removeAttribute(.underlineColor, range: r)
        }
        diagnosticUnderlineRanges = []
    }

    /// The character range of the 1-based `line` in the text view, or nil if out of range.
    private func characterRange(ofLine line: Int) -> NSRange? {
        guard line >= 1 else { return nil }
        let text = textView.string as NSString
        var start = 0
        var current = 1
        while current < line {
            let newline = text.range(of: "\n", range: NSRange(location: start, length: text.length - start))
            if newline.location == NSNotFound { return nil } // line beyond EOF
            start = newline.location + 1
            current += 1
        }
        var contentsEnd = 0
        text.getLineStart(nil, end: nil, contentsEnd: &contentsEnd,
                          for: NSRange(location: start, length: 0))
        return NSRange(location: start, length: contentsEnd - start)
    }

    /// Closes the tab at `index`. If the document is dirty, prompts the user with a
    /// Save / Cancel / Don't Save sheet and only proceeds based on their choice. If clean,
    /// removes immediately. If it was the active tab, advances to the next (or previous) tab.
    /// If `documents` becomes empty, the editor returns to its placeholder state.
    func closeDocument(at index: Int) {
        guard documents.indices.contains(index) else { return }
        // Make sure the active doc's content reflects the latest textView state before
        // we read its dirty flag.
        persistTextViewToActiveDocument()

        if documents[index].isDirty {
            promptCloseDirty(at: index)
            return
        }
        performClose(at: index)
    }

    private func promptCloseDirty(at index: Int) {
        let doc = documents[index]
        let alert = NSAlert()
        alert.messageText = "Do you want to save the changes to \(doc.url.lastPathComponent)?"
        alert.informativeText = "Your changes will be lost if you don't save them."
        alert.alertStyle = .warning
        alert.addButton(withTitle: "Save")          // .alertFirstButtonReturn (default, rightmost)
        alert.addButton(withTitle: "Cancel")        // .alertSecondButtonReturn (Esc)
        alert.addButton(withTitle: "Don't Save")    // .alertThirdButtonReturn (⌘D)
        alert.buttons[2].keyEquivalent = "d"
        alert.buttons[2].keyEquivalentModifierMask = [.command]

        let handle: (NSApplication.ModalResponse) -> Void = { [weak self] response in
            self?.handleCloseAlert(response: response, index: index)
        }

        if let window = view.window {
            alert.beginSheetModal(for: window, completionHandler: handle)
        } else {
            handle(alert.runModal())
        }
    }

    private func handleCloseAlert(response: NSApplication.ModalResponse, index: Int) {
        guard documents.indices.contains(index) else { return }
        switch response {
        case .alertFirstButtonReturn: // Save
            let doc = documents[index]
            do {
                let outcome = try doc.save()
                // The tab is closing, but the FILE is not: a reconciled header
                // (or a broken config) leaves compose's rows stale for a story
                // the project still has (ADR-309). No buffer reload — the view
                // this document owned is going away.
                noteStoryReconciled(doc, outcome)
                performClose(at: index)
            } catch {
                let alert = NSAlert(error: error)
                alert.alertStyle = .warning
                alert.runModal()
                // Save failed — leave the tab open so the user can retry.
                refreshUI()
            }
        case .alertThirdButtonReturn: // Don't Save
            performClose(at: index)
        default: // Cancel (.alertSecondButtonReturn)
            break
        }
    }

    private func performClose(at index: Int) {
        guard documents.indices.contains(index) else { return }

        let wasActive = (activeIndex == index)
        stopWatching(documents[index].url)
        conflictedURLs.remove(documents[index].url)
        documents.remove(at: index)

        if documents.isEmpty {
            activeIndex = nil
        } else if wasActive {
            activeIndex = min(index, documents.count - 1)
        } else if let active = activeIndex, active > index {
            activeIndex = active - 1
        }

        loadActiveDocumentIntoTextView()
        refreshUI()
        onStateChanged?()
        if wasActive { notifyStoryActivated() }
    }

    /// Activates the tab at `index`. Persists the text view's edits to the previously-active
    /// document before swapping in the new one.
    func switchTo(index: Int) {
        guard documents.indices.contains(index) else { return }
        if activeIndex == index {
            refreshUI()
            return
        }
        persistTextViewToActiveDocument()
        activeIndex = index
        loadActiveDocumentIntoTextView()
        refreshUI()
        onStateChanged?()
        notifyStoryActivated()
    }

    /// Reports a newly-active `.story` document to the compose pipeline, or a
    /// newly-active `.chord` fragment so its importing story recomposes.
    private func notifyStoryActivated() {
        guard let doc = activeDocument else { return }
        if ChordSource.isStoryFile(doc.url) {
            onStoryActivated?(doc.url, doc.content)
        } else if ChordSource.isFragment(doc.url) {
            onFragmentNeedsCompose?(doc.url)
        }
    }

    /// Clears all open documents and returns to the placeholder state.
    func closeAllDocuments() {
        // Closed tabs are no longer watched (D9) or awaiting a choice.
        for url in Array(fileWatchers.keys) { stopWatching(url) }
        conflictedURLs.removeAll()
        documents.removeAll()
        activeIndex = nil
        loadActiveDocumentIntoTextView()
        refreshUI()
        onStateChanged?()
    }

    /// Writes the active document to disk as UTF-8 and clears its dirty flag.
    /// No-op when there is no active document. Presents a modal alert if the write fails.
    func saveActiveDocument() {
        guard let doc = activeDocument else { return }
        do {
            // A `.story` save reconciles its identity line (ADR-309 D3), which
            // can rewrite the document under the buffer the author is looking
            // at — reload it so the view shows what is actually on disk.
            let outcome = try doc.save()
            if outcome.contentChanged { loadActiveDocumentIntoTextView() }
            noteStoryReconciled(doc, outcome)
            if ChordSource.isFragment(doc.url) { onFragmentNeedsCompose?(doc.url) }
            refreshUI()
        } catch {
            let alert = NSAlert(error: error)
            alert.alertStyle = .warning
            alert.runModal()
        }
    }

    /// Reports a save that left compose's last result stale (ADR-309): the file
    /// was reconciled, or its config is broken and only an on-disk compose can
    /// raise the row.
    private func noteStoryReconciled(_ doc: Document, _ outcome: Document.SaveOutcome) {
        // Every save path reports here, so this is where "saved" is announced.
        onDocumentSaved?(doc.url)
        // `.story` only: a fragment has no identity line to reconcile (ADR-251 D3).
        guard ChordSource.isStoryFile(doc.url),
              outcome.contentChanged || outcome.brokenConfig != nil else { return }
        onStoryReconciled?(doc.url, doc.content)
    }

    /// Saves every dirty document (build-precondition: the build reads DISK,
    /// while compose reads the buffer — an unsaved buffer would silently build
    /// the old source). Returns false if any save failed (alert shown).
    @discardableResult
    func saveAllDocuments() -> Bool {
        persistTextViewToActiveDocument()
        var allSaved = true
        var activeRewritten = false
        for doc in documents where doc.isDirty {
            do {
                let outcome = try doc.save()
                // Identity reconciliation (ADR-309 D3) may have rewritten the
                // active document's text; the buffer must follow it.
                if outcome.contentChanged, doc === activeDocument { activeRewritten = true }
                noteStoryReconciled(doc, outcome)
            } catch {
                allSaved = false
                let alert = NSAlert(error: error)
                alert.alertStyle = .warning
                alert.runModal()
            }
        }
        if activeRewritten { loadActiveDocumentIntoTextView() }
        refreshUI()
        return allSaved
    }

    // MARK: - UI sync

    private func refreshUI() {
        let titles = Self.makeDisplayTitles(for: documents.map { $0.url })
        let models = titles.enumerated().map { index, title in
            TabModel(title: title, isDirty: documents[index].isDirty)
        }
        tabBar.setTabs(models, activeIndex: activeIndex)

        let hasDocuments = !documents.isEmpty
        tabBar.isHidden = !hasDocuments
        scrollView.isHidden = !hasDocuments
        placeholder.isHidden = hasDocuments
        textView.isEditable = hasDocuments
    }

    /// Smart-disambiguates a list of file URLs into display titles.
    /// Files with unique names render as the file name alone. Collisions are walked up
    /// the parent hierarchy by the minimum depth needed to make each member of the group unique
    /// — e.g. `traits/index.ts` vs `actions/index.ts`, lengthening to `src/traits/index.ts` only
    /// when the immediate parents also collide.
    static func makeDisplayTitles(for urls: [URL]) -> [String] {
        let components = urls.map { $0.pathComponents }
        var titles = urls.map { $0.lastPathComponent }

        var groups: [String: [Int]] = [:]
        for (i, t) in titles.enumerated() {
            groups[t, default: []].append(i)
        }

        for (_, indices) in groups where indices.count > 1 {
            let maxDepth = (indices.map { components[$0].count }.max() ?? 1)
            var depth = 2
            while depth <= maxDepth {
                let suffixes = indices.map { i -> String in
                    let comps = components[i]
                    return comps.suffix(min(depth, comps.count)).joined(separator: "/")
                }
                if Set(suffixes).count == indices.count {
                    for (k, i) in indices.enumerated() {
                        titles[i] = suffixes[k]
                    }
                    break
                }
                depth += 1
            }
            // Defensive: if we exited the loop without disambiguating (paths were genuinely
            // identical, which shouldn't happen on a real filesystem), fall back to full paths.
            if depth > maxDepth {
                for i in indices {
                    titles[i] = components[i].joined(separator: "/")
                }
            }
        }

        return titles
    }

    private func loadActiveDocumentIntoTextView() {
        isSwappingContent = true
        defer { isSwappingContent = false }
        textView.string = activeDocument?.content ?? ""
        textView.undoManager?.removeAllActions()
        textView.scroll(.zero)
        lineNumberRuler?.errorLines = [] // marks are document-specific
        lineNumberRuler?.navigationLines = []
        bracketRanges = [] // match highlights belong to the previous document
        applyWordWrap() // wrap policy is per-document (.story always wraps)
        diagnosticUnderlineRanges = [] // underline attrs died with the replaced text
        applyHighlighting()
    }

    /// Re-runs syntax highlighting over the current text storage when the active document is a
    /// supported language. No-op for unsupported files (they render at base foreground).
    /// Attribute-only edits do not fire `textDidChange`/`NSText.didChangeNotification`, so this
    /// does not recurse or churn the line-number ruler.
    private func applyHighlighting() {
        guard let url = activeDocument?.url, let storage = textView.textStorage else { return }
        // `.story` → ChordLexer (ADR-258 D7). The `.transcript` classifier
        // retired with the transcript grammar (ADR-307 cutover).
        if highlighter.canHighlight(url) {
            highlighter.highlight(storage)
        }
    }

    private func persistTextViewToActiveDocument() {
        guard let doc = activeDocument else { return }
        doc.content = textView.string
    }

    // MARK: - NSTextViewDelegate

    func textDidChange(_ notification: Notification) {
        guard !isSwappingContent, let doc = activeDocument else { return }
        doc.content = textView.string
        lineNumberRuler?.errorLines = [] // editing invalidates the flagged error
        lineNumberRuler?.navigationLines = []
        clearDiagnosticUnderlines() // stale against the new buffer; the next compose repaints
        applyHighlighting() // spike: full re-highlight on each edit (incremental re-parse lands with Neon)
        if !doc.isDirty {
            doc.isDirty = true
            refreshUI()
        }
        if ChordSource.isStoryFile(doc.url) {
            onStoryEdited?(doc.url, doc.content)
        }
        // A fragment edit does not compose (see `onFragmentNeedsCompose`); its
        // underlines were cleared above and repaint on the next save.
        onDocumentEdited?(doc.url)
    }

    /// Highlights the bracket adjacent to the caret and its balanced partner whenever the
    /// selection moves. Uses `.backgroundColor` so it never disturbs the syntax foreground colors.
    func textViewDidChangeSelection(_ notification: Notification) {
        updateBracketMatch()
    }

    /// Intercepts Return to carry the current line's indentation (and add one level after an
    /// opening bracket). Inserting via `insertText` keeps undo coherent and re-fires highlighting.
    func textView(_ textView: NSTextView, doCommandBy commandSelector: Selector) -> Bool {
        guard commandSelector == #selector(NSResponder.insertNewline(_:)), activeDocument != nil else {
            return false
        }
        let caret = textView.selectedRange().location
        let indent = AutoIndenter.indentOnNewline(text: textView.string, caret: caret)
        textView.insertText("\n" + indent, replacementRange: textView.selectedRange())
        return true
    }

    private func updateBracketMatch() {
        guard let storage = textView.textStorage else { return }

        // Clear the previous match first (guard against ranges invalidated by an edit).
        for r in bracketRanges where NSMaxRange(r) <= storage.length {
            storage.removeAttribute(.backgroundColor, range: r)
        }
        bracketRanges = []

        guard activeDocument != nil else { return }
        let caret = textView.selectedRange().location
        guard let m = BracketMatcher.match(in: textView.string, caret: caret) else { return }

        let ranges = [NSRange(location: m.bracket, length: 1), NSRange(location: m.partner, length: 1)]
        for r in ranges where NSMaxRange(r) <= storage.length {
            storage.addAttribute(.backgroundColor, value: Theme.bracketMatchBackground, range: r)
        }
        bracketRanges = ranges
    }

    // MARK: - Setup

    private func configureTabBar() {
        tabBar.onSelect = { [weak self] index in self?.switchTo(index: index) }
        tabBar.onClose = { [weak self] index in self?.closeDocument(at: index) }
    }

    private func configureTextView() {
        textView.font = FontPreference.editorFont
        textView.textColor = Theme.foreground
        textView.backgroundColor = Theme.editorBackground
        textView.insertionPointColor = Theme.foreground
        textView.selectedTextAttributes = [
            .backgroundColor: Theme.selectionBackground,
            .foregroundColor: Theme.foreground,
        ]
        textView.isAutomaticQuoteSubstitutionEnabled = false
        textView.isAutomaticDashSubstitutionEnabled = false
        textView.isAutomaticTextReplacementEnabled = false
        textView.isAutomaticSpellingCorrectionEnabled = false
        textView.isAutomaticDataDetectionEnabled = false
        textView.isAutomaticLinkDetectionEnabled = false
        textView.allowsUndo = true
        textView.isRichText = false
        textView.usesFontPanel = false
        textView.usesFindBar = true
        textView.isIncrementalSearchingEnabled = true
        textView.isEditable = false
        textView.textContainerInset = NSSize(width: 8, height: 12)
        textView.delegate = self

        let huge = CGFloat.greatestFiniteMagnitude
        textView.minSize = NSSize(width: 0, height: 0)
        textView.maxSize = NSSize(width: huge, height: huge)
        textView.isVerticallyResizable = true
        textView.autoresizingMask = [.width]
        applyWordWrap() // horizontal sizing depends on the Word Wrap preference
    }

    /// Toggles soft word wrap. Off (default): the container is unbounded and the view scrolls
    /// horizontally. On: the container tracks the view width and long lines wrap.
    func setWordWrap(_ enabled: Bool) {
        WordWrapPreference.isEnabled = enabled
        applyWordWrap()
    }

    /// Whether the ACTIVE document wraps: Chord source (`.story`, `.chord`) always does (David's
    /// ruling — the story pane wraps, whatever the toggle says; an old stored
    /// preference must not leave prose scrolling sideways); other files follow
    /// the View → Word Wrap preference.
    private var effectiveWrap: Bool {
        if let url = activeDocument?.url, ChordSource.isChordSource(url) { return true }
        return WordWrapPreference.isEnabled
    }

    private func applyWordWrap() {
        let huge = CGFloat.greatestFiniteMagnitude
        guard let container = textView.textContainer else { return }
        if effectiveWrap {
            // Soft-wrap: the CONTAINER width is driven explicitly from the clip
            // width (syncWrapWidth), never via widthTracksTextView — the
            // tracking heuristics left the container stale (width 0 before the
            // first layout; frozen wide after a resize), which is why wrap
            // either didn't engage or fought window narrowing.
            scrollView.hasHorizontalScroller = false
            textView.isHorizontallyResizable = false
            textView.maxSize = NSSize(width: huge, height: huge)
            container.widthTracksTextView = false
            syncWrapWidth(force: true)
        } else {
            scrollView.hasHorizontalScroller = true
            textView.isHorizontallyResizable = true
            textView.maxSize = NSSize(width: huge, height: huge)
            container.widthTracksTextView = false
            container.containerSize = NSSize(width: huge, height: huge)
        }
    }

    private func configureScrollView() {
        scrollView.documentView = textView
        scrollView.hasVerticalScroller = true
        scrollView.hasHorizontalScroller = true
        scrollView.autohidesScrollers = false
        scrollView.borderType = .noBorder
        scrollView.drawsBackground = false

        let ruler = LineNumberRulerView(textView: textView, scrollView: scrollView)
        scrollView.verticalRulerView = ruler
        scrollView.hasVerticalRuler = true
        scrollView.rulersVisible = true
        lineNumberRuler = ruler

        // Keep the gutter in sync with scrolling and editing.
        scrollView.contentView.postsBoundsChangedNotifications = true
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(refreshRuler),
                           name: NSView.boundsDidChangeNotification, object: scrollView.contentView)
        center.addObserver(self, selector: #selector(refreshRuler),
                           name: NSText.didChangeNotification, object: textView)
    }

    @objc private func refreshRuler() {
        syncWrapWidth()
        lineNumberRuler?.refresh()
    }

    /// Wrap mode keeps the CONTAINER (the thing TextKit actually wraps against)
    /// and the text-view frame exactly as wide as the clip view — re-synced on
    /// every clip-bounds change and layout pass, so wrap engages from first
    /// layout and window narrowing re-wraps instead of bouncing. The guard
    /// compares the container's width (the previous version compared the frame,
    /// which the autoresizing mask kept plausible while the container stayed
    /// stale — the "autowrap not working" bug).
    private func syncWrapWidth(force: Bool = false) {
        guard effectiveWrap, let container = textView.textContainer else { return }
        // Wrap INSIDE the visible area. Two width thieves must be subtracted:
        // the container inset (text draws offset by it), and — measured live,
        // because contentSize does NOT reliably exclude it — the line-number
        // ruler (46pt), which otherwise pushes every line's tail past the
        // divider by the gutter width.
        let rulerWidth = scrollView.verticalRulerView?.ruleThickness ?? 0
        let clipWidth = scrollView.contentSize.width
        let rulerAlreadyExcluded = (scrollView.frame.width - clipWidth) >= rulerWidth - 1
        let visibleWidth = rulerAlreadyExcluded ? clipWidth : clipWidth - rulerWidth
        let wrapWidth = visibleWidth - textView.textContainerInset.width * 2
        // Guard on BOTH things the body sets. A pre-layout pass can leave the
        // frame one gutter too wide while the container already holds the
        // width the settled layout computes (the ruler flips from "counted in
        // the clip" to "excluded" and the two measurements cancel), so a
        // container-only guard skipped the pass that would have fixed the
        // frame — text hidden under the gutter until a resize (GH #290).
        let containerStale = abs(container.containerSize.width - wrapWidth) > 0.5
        let frameStale = abs(textView.frame.width - clipWidth) > 0.5
        // Wrapped text never scrolls sideways. While the frame was stale (one
        // gutter too wide) a trackpad swipe could still slide the clip right
        // — the scroller is hidden, not the scrolling — and correcting the
        // frame does not move the clip back. Clamp the origin every pass,
        // outside the staleness guard: the slide can outlive the stale frame.
        // The RESTING origin is NOT zero: with automaticallyAdjustsContentInsets
        // AppKit reserves the ruler's gutter through the CLIP VIEW's computed
        // contentInsets (the scroll view's own contentInsets property still
        // reads 0), so an unscrolled clip rests at x = -clip.contentInsets.left
        // (-46 with the gutter). The previous clamp pinned x to 0, which
        // "un-scrolled" every view 46pt leftward and hid the first characters
        // of every line under the gutter — the margin bug it was meant to fix.
        let clip = scrollView.contentView
        let restingX = -clip.contentInsets.left
        if clip.bounds.origin.x != restingX {
            clip.scroll(to: NSPoint(x: restingX, y: clip.bounds.origin.y))
            scrollView.reflectScrolledClipView(clip)
        }
        guard clipWidth > 0, wrapWidth > 50,
              force || containerStale || frameStale else { return }
        container.containerSize = NSSize(width: wrapWidth,
                                         height: CGFloat.greatestFiniteMagnitude)
        textView.setFrameSize(NSSize(width: clipWidth, height: textView.frame.height))
        textView.needsLayout = true
    }

    private func configurePlaceholder() {
        placeholder.font = NSFont.systemFont(ofSize: 11)
        placeholder.textColor = Theme.foregroundFaint
        placeholder.isHidden = true
    }
}
