// ProjectSwitchTabsTests.swift
// #390 (parity row 31): opening another project swaps the editor's set of open files instead of
// keeping the old project's tabs beside the new one's. The project being left has its unsaved
// edits saved, as Build saves them, and its tabs remembered; reopening it gives them back,
// skipping files deleted since. The PaneHost counterpart is PaneHost.Tests/StoryOpenFilesTests.cs.
//
// Real path: a real MainWindowController, real files, the editor's real text view and delegate,
// and real UserDefaults — every key touched is saved and restored around each case.
// Owner context: tools/ide — Tests.

import XCTest
import AppKit
@testable import SharpeeIDE

@MainActor
final class ProjectSwitchTabsTests: XCTestCase {

    private static let touchedDefaultsKeys = [
        ProjectOpenFilesStore.key,
        SessionStateStore.key,
        RecentProjectsStore.key,
        "NSSplitView Subview Frames SharpeeIDEMainSplit",
    ]
    private var savedDefaults: [Any?] = []
    private var tmp: URL!
    private var window: NSWindow?

    override func setUpWithError() throws {
        try super.setUpWithError()
        let defaults = UserDefaults.standard
        savedDefaults = Self.touchedDefaultsKeys.map { defaults.object(forKey: $0) }
        Self.touchedDefaultsKeys.forEach { defaults.removeObject(forKey: $0) }
        tmp = FileManager.default.temporaryDirectory
            .appendingPathComponent("SharpeeIDE-ProjectSwitchTabsTests-\(UUID().uuidString)", isDirectory: true)
            .resolvingSymlinksInPath()
        try FileManager.default.createDirectory(at: tmp, withIntermediateDirectories: true)
    }

    override func tearDownWithError() throws {
        if let sheet = window?.attachedSheet { window?.endSheet(sheet) }
        window?.orderOut(nil)
        window = nil
        let defaults = UserDefaults.standard
        for (key, value) in zip(Self.touchedDefaultsKeys, savedDefaults) {
            if let value { defaults.set(value, forKey: key) } else { defaults.removeObject(forKey: key) }
        }
        if let tmp { try? FileManager.default.removeItem(at: tmp) }
        tmp = nil
        try super.tearDownWithError()
    }

    private func pump(_ seconds: TimeInterval = 0.1) {
        RunLoop.current.run(until: Date(timeIntervalSinceNow: seconds))
    }

    /// A project folder holding `<id>.story` and a `rooms.chord` fragment.
    private func makeProject(_ id: String) throws -> URL {
        let folder = tmp.appendingPathComponent(id, isDirectory: true)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        try "story: \(id)\n".write(to: folder.appendingPathComponent("\(id).story"), atomically: true, encoding: .utf8)
        try "create the hall\n  a room\n".write(to: folder.appendingPathComponent("rooms.chord"),
                                               atomically: true, encoding: .utf8)
        return folder
    }

    private func launch() throws -> MainWindowController {
        let controller = MainWindowController()
        let window = try XCTUnwrap(controller.window)
        window.setFrame(NSRect(x: 0, y: 0, width: 1400, height: 900), display: true)
        window.orderFront(nil)
        self.window = window
        pump()
        return controller
    }

    private func findTextView(in view: NSView) -> NSTextView? {
        if let scroll = view as? NSScrollView, let textView = scroll.documentView as? NSTextView,
           textView.delegate is EditorViewController {
            return textView
        }
        for sub in view.subviews {
            if let found = findTextView(in: sub) { return found }
        }
        return nil
    }

    /// The editor's real edit path: type into its text view, then fire its delegate.
    private func type(_ text: String) throws {
        let textView = try XCTUnwrap(findTextView(in: XCTUnwrap(window?.contentView)))
        textView.string = text
        (textView.delegate as? EditorViewController)?.textDidChange(Notification(name: NSText.didChangeNotification))
    }

    private func names(_ controller: MainWindowController) -> [String] {
        controller.openDocumentURLs.map { $0.lastPathComponent }
    }

    func testOpeningAnotherProjectSavesTheFirstsEditsAndReopeningItRestoresItsTabs() throws {
        let larder = try makeProject("larder")
        let pantry = try makeProject("pantry")
        let fragment = larder.appendingPathComponent("rooms.chord")
        let controller = try launch()

        controller.loadProject(Project(rootURL: larder))
        controller.openDocument(at: larder.appendingPathComponent("larder.story"))
        controller.openDocument(at: fragment)
        try type("create the hall\n  a room\n  Dusty.\n")
        XCTAssertTrue(controller.hasUnsavedChanges(at: fragment))

        controller.loadProject(Project(rootURL: pantry))
        pump()
        XCTAssertEqual(try String(contentsOf: fragment, encoding: .utf8), "create the hall\n  a room\n  Dusty.\n",
                       "leaving a project saves its unsaved edits")
        XCTAssertEqual(names(controller), [], "the left project's tabs are not kept beside the new one's")

        controller.loadProject(Project(rootURL: larder))
        pump()
        XCTAssertEqual(names(controller), ["larder.story", "rooms.chord"])
        XCTAssertEqual(controller.activeDocumentIndex, 1)
        XCTAssertFalse(controller.hasUnsavedChanges(at: fragment))
    }

    func testARememberedFileDeletedSinceIsSkippedAndTheActiveTabIsKeptByFile() throws {
        let larder = try makeProject("larder")
        let later = larder.appendingPathComponent("later.chord")
        try "create the shelf\n  a supporter\n".write(to: later, atomically: true, encoding: .utf8)
        let controller = try launch()

        controller.loadProject(Project(rootURL: larder))
        controller.openDocument(at: larder.appendingPathComponent("larder.story"))
        controller.openDocument(at: larder.appendingPathComponent("rooms.chord"))
        controller.openDocument(at: later)
        controller.loadProject(Project(rootURL: try makeProject("pantry")))
        try FileManager.default.removeItem(at: larder.appendingPathComponent("rooms.chord"))

        controller.loadProject(Project(rootURL: larder))
        pump()
        XCTAssertEqual(names(controller), ["larder.story", "later.chord"])
        XCTAssertEqual(controller.activeDocumentIndex, 1)
    }

    func testTheStoreKeepsProjectsApartAndForgetsNothingItWasNotAskedTo() throws {
        let a = try makeProject("a")
        let b = try makeProject("b")
        XCTAssertEqual(ProjectOpenFilesStore.load(for: a), .none)

        ProjectOpenFilesStore.remember([a.appendingPathComponent("a.story")], active: 0, for: a)
        ProjectOpenFilesStore.remember([b.appendingPathComponent("b.story"), b.appendingPathComponent("rooms.chord")],
                                       active: 1, for: b)

        XCTAssertEqual(ProjectOpenFilesStore.load(for: a).files.map(\.lastPathComponent), ["a.story"])
        XCTAssertEqual(ProjectOpenFilesStore.load(for: b).active, 1)
    }

    /// The quit path: a persist remembers the open project's tabs, so a fresh
    /// window opening that project gets them back with no switch in between.
    func testAFreshWindowReopeningAProjectRestoresTheTabsAPersistRemembered() throws {
        let larder = try makeProject("larder")
        let first = try launch()
        first.loadProject(Project(rootURL: larder))
        first.openDocument(at: larder.appendingPathComponent("larder.story"))
        first.openDocument(at: larder.appendingPathComponent("rooms.chord"))
        pump()
        window?.orderOut(nil)

        let second = try launch()
        second.loadProject(Project(rootURL: larder))
        pump()
        XCTAssertEqual(names(second), ["larder.story", "rooms.chord"])
        XCTAssertEqual(second.activeDocumentIndex, 1)
    }

    /// The left project's files stop being watched (D9): an outside write to
    /// one after the switch neither reopens nor reloads anything.
    func testALeftProjectsFilesAreNoLongerWatched() throws {
        let larder = try makeProject("larder")
        let fragment = larder.appendingPathComponent("rooms.chord")
        let controller = try launch()
        controller.loadProject(Project(rootURL: larder))
        controller.openDocument(at: fragment)
        controller.loadProject(Project(rootURL: try makeProject("pantry")))

        try "create the cellar\n  a room\n".write(to: fragment, atomically: true, encoding: .utf8)
        pump(0.5)
        XCTAssertNil(controller.currentText(at: fragment), "the closed tab is not reopened by the watcher")
        XCTAssertEqual(names(controller), [])
    }
}

