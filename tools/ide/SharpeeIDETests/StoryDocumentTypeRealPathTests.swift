// StoryDocumentTypeRealPathTests.swift
// T-1 (GH #850): a `.story` opens from Finder, "Open With" and `open -a`. Three
// seams carry that, and each is driven for real here:
//
//   1. the BUILT app's Info.plist declares the document type (project.yml is
//      only the source; xcodegen writes the plist the bundle actually carries);
//   2. Launch Services, given that bundle, offers it for a `.story` — the
//      question Finder asks before it can route a double-click anywhere;
//   3. the RUNNING app's own delegate, handed a `.story` exactly as AppKit
//      hands it an open-documents event, lands on that story's project.
//
// What is not driven is AppKit turning the Apple Event into the delegate call;
// that is AppKit's code, and sending a real event would mean driving the
// desktop, which David checks himself (T-2). Seam 2 registers this build's
// bundle with Launch Services, which is what macOS itself does the first time
// any app is launched.
//
// Seam 3 drives the host app's real AppDelegate, so the window it owns ends on
// a scratch project; the defaults that open writes are saved and restored.
// Owner context: tools/ide — Tests.

import XCTest
import AppKit
import CoreServices
import UniformTypeIdentifiers
@testable import SharpeeIDE

@MainActor
final class StoryDocumentTypeRealPathTests: XCTestCase {

    private static let storyType = "net.sharpee.chord-story"
    private static let touchedDefaultsKeys = [RecentProjectsStore.key, SessionStateStore.key]

    private var tmp: URL!
    private var savedDefaults: [Any?] = []

    override func setUpWithError() throws {
        super.setUp()
        let defaults = UserDefaults.standard
        savedDefaults = Self.touchedDefaultsKeys.map { defaults.object(forKey: $0) }
        tmp = FileManager.default.temporaryDirectory
            .appendingPathComponent("SharpeeIDE-StoryDocumentType-\(UUID().uuidString)", isDirectory: true)
            .resolvingSymlinksInPath()
        try FileManager.default.createDirectory(at: tmp, withIntermediateDirectories: true)
    }

    override func tearDownWithError() throws {
        let defaults = UserDefaults.standard
        for (key, value) in zip(Self.touchedDefaultsKeys, savedDefaults) {
            if let value { defaults.set(value, forKey: key) } else { defaults.removeObject(forKey: key) }
        }
        if let tmp, FileManager.default.fileExists(atPath: tmp.path) {
            try FileManager.default.removeItem(at: tmp)
        }
        tmp = nil
        super.tearDown()
    }

    /// A folder holding two stories, the folder-named one first in preference,
    /// so a test can tell "the story I opened" from "the folder's story".
    private func makeProject() throws -> (folder: URL, opened: URL) {
        let folder = tmp.appendingPathComponent("keeper", isDirectory: true)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        try TestToolchain.cleanStory.write(to: folder.appendingPathComponent("keeper.story"),
                                           atomically: true, encoding: .utf8)
        let opened = folder.appendingPathComponent("annex.story")
        try TestToolchain.cleanStory.write(to: opened, atomically: true, encoding: .utf8)
        return (folder, opened)
    }

    // MARK: - 1. The built Info.plist

    func testTheBuiltAppDeclaresStoryAsADocumentItEdits() throws {
        let info = try XCTUnwrap(Bundle.main.infoDictionary)

        let documentTypes = try XCTUnwrap(info["CFBundleDocumentTypes"] as? [[String: Any]],
                                          "no CFBundleDocumentTypes: Finder cannot route a .story here")
        let story = try XCTUnwrap(documentTypes.first {
            ($0["LSItemContentTypes"] as? [String])?.contains(Self.storyType) == true
        })
        XCTAssertEqual(story["CFBundleTypeRole"] as? String, "Editor")

        let exported = try XCTUnwrap(info["UTExportedTypeDeclarations"] as? [[String: Any]])
        let declaration = try XCTUnwrap(exported.first { $0["UTTypeIdentifier"] as? String == Self.storyType })
        let tags = try XCTUnwrap(declaration["UTTypeTagSpecification"] as? [String: Any])
        XCTAssertEqual(tags["public.filename-extension"] as? [String], ["story"])
    }

    // MARK: - 2. Launch Services

    func testLaunchServicesOffersThisAppForAStory() throws {
        let bundle = Bundle.main.bundleURL
        XCTAssertEqual(LSRegisterURL(bundle as CFURL, true), noErr)
        let (_, opened) = try makeProject()

        XCTAssertEqual(UTType(filenameExtension: "story")?.identifier, Self.storyType,
                       "a .story must resolve to Chord Writer's type, not a dynamic one")
        let candidates = NSWorkspace.shared.urlsForApplications(toOpen: opened)
            .map { $0.resolvingSymlinksInPath().standardizedFileURL }
        XCTAssertTrue(candidates.contains(bundle.resolvingSymlinksInPath().standardizedFileURL),
                      "Open With must list this build; it listed \(candidates.map(\.path))")
    }

    // MARK: - 3. The running app

    func testTheRunningAppLandsOnTheStoryItIsHanded() throws {
        let delegate = try XCTUnwrap(NSApp.delegate as? AppDelegate, "the test host is Chord Writer itself")
        let (folder, opened) = try makeProject()

        delegate.application(NSApp, open: [tmp.appendingPathComponent("notes.txt"), opened])
        RunLoop.current.run(until: Date(timeIntervalSinceNow: 0.3))

        XCTAssertEqual(delegate.currentRepoRoot?.standardizedFileURL, folder.standardizedFileURL,
                       "the story's folder is the project")
        XCTAssertEqual(delegate.currentStoryURL, opened,
                       "the story the author opened is the Build target, not the folder-named one")
    }

    func testTheRunningAppIgnoresWhatIsNotAStory() throws {
        let delegate = try XCTUnwrap(NSApp.delegate as? AppDelegate)
        let before = delegate.currentRepoRoot
        let notes = tmp.appendingPathComponent("notes.txt")
        try "x".write(to: notes, atomically: true, encoding: .utf8)

        delegate.application(NSApp, open: [notes, tmp.appendingPathComponent("gone.story")])
        RunLoop.current.run(until: Date(timeIntervalSinceNow: 0.1))

        XCTAssertEqual(delegate.currentRepoRoot, before, "nothing that is not a story replaces the project")
    }
}
