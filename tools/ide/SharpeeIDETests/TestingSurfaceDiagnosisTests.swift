// TestingSurfaceDiagnosisTests.swift
// A capture harness, not an assertion suite: it drives the REAL Testing
// surface (a real WKWebView, the committed surface bundle, the story's real
// devkit-built testing page, the real devkit CLI for Run) through the states
// an author meets — boot and replay, Run, the first failure, staleness after
// an edit — and writes a PNG snapshot plus a text dump of each state, with
// the wall-clock time each step took, for a person to read.
//
// It exists for the ide-stable plan's diagnosis phase: the findings list
// cites these captures as its evidence. Every test SKIPS unless the
// `SHARPEE_DIAGNOSIS_OUT` environment variable names an output directory
// (pass it to xcodebuild as `TEST_RUNNER_SHARPEE_DIAGNOSIS_OUT=<dir>`), so the
// full scheme's executed count does not move.
//
// Each story is copied to a temp directory first; neither the story nor its
// tree in the repository is ever written.
//
// Public interface: none (XCTest entry points only).
// Owner context: tools/ide — Tests.

import XCTest
import WebKit
@testable import SharpeeIDE

@MainActor
final class TestingSurfaceDiagnosisTests: XCTestCase {

    private var tmp: URL!
    private var outRoot: URL!
    private var surface: TestingSurfaceViewController!
    private var window: NSWindow!
    private var timings: [String] = []

    override func setUpWithError() throws {
        try super.setUpWithError()
        let out = ProcessInfo.processInfo.environment["SHARPEE_DIAGNOSIS_OUT"] ?? ""
        try XCTSkipIf(out.isEmpty, "capture harness: set SHARPEE_DIAGNOSIS_OUT to run it")
        try XCTSkipUnless(TestingSurfaceWebRoot.scriptURL() != nil, TestingSurfaceWebRoot.missingNote)
        try XCTSkipUnless(FileManager.default.fileExists(atPath: TestToolchain.devkitCLI.path),
                          "devkit CLI not built — run `./repokit build`")
        outRoot = URL(fileURLWithPath: out, isDirectory: true)
        tmp = FileManager.default.temporaryDirectory
            .appendingPathComponent("SharpeeIDE-Diagnosis-\(UUID().uuidString)", isDirectory: true)
            .resolvingSymlinksInPath()
        try FileManager.default.createDirectory(at: tmp, withIntermediateDirectories: true)
    }

    override func tearDownWithError() throws {
        window?.orderOut(nil)
        window = nil
        surface = nil
        if let tmp, FileManager.default.fileExists(atPath: tmp.path) {
            try FileManager.default.removeItem(at: tmp)
        }
        try super.tearDownWithError()
    }

    // MARK: - One capture run per story

    func testCaptureScullery() async throws { try await capture(story: "scullery", from: "test-stories") }
    func testCaptureLodge() async throws { try await capture(story: "lodge", from: "test-stories") }
    func testCaptureOrchard() async throws { try await capture(story: "orchard", from: "test-stories") }
    func testCaptureFerry() async throws { try await capture(story: "ferry", from: "test-stories") }
    func testCaptureQuay() async throws { try await capture(story: "quay", from: "test-stories") }
    func testCaptureBazaar() async throws { try await capture(story: "bazaar", from: "test-stories") }
    /// The largest tree the existing real-path suite already drives, for boot
    /// and replay time on more than a handful of cards.
    func testCaptureFernhill() async throws { try await capture(story: "fernhill", from: "branch-stories") }

    /// Drives one story through boot, Run, first failure and staleness,
    /// writing `<out>/<story>/NN-<state>.png` and `.txt` plus `timings.txt`.
    private func capture(story: String, from parent: String) async throws {
        let source = TestToolchain.repoRoot.appendingPathComponent("\(parent)/\(story)", isDirectory: true)
        let project = tmp.appendingPathComponent(story, isDirectory: true)
        try copyStory(from: source, to: project)
        let out = outRoot.appendingPathComponent(story, isDirectory: true)
        try FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)
        timings = []

        var started = Date()
        let buildLog = try buildBrowserBundle(story: story, in: project)
        try buildLog.write(to: out.appendingPathComponent("00-build.log"), atomically: true, encoding: .utf8)
        note("devkit build --browser", since: started)

        // The surface, in a window the size of a real Testing tab.
        surface = TestingSurfaceViewController(
            sessionStore: TestingSessionStore(fileURL: project.appendingPathComponent("\(story)-session.json")))
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1440, height: 900),
                          styleMask: [.titled, .resizable], backing: .buffered, defer: false)
        window.contentViewController = surface
        window.setFrame(NSRect(x: 0, y: 0, width: 1440, height: 900), display: true)
        let tree = project.appendingPathComponent("\(story).tests", isDirectory: true)
        surface.testTreeURL = tree
        surface.storyFile = project.appendingPathComponent("\(story).story")
        surface.sharpeeExecutableOverride = TestToolchain.devkitCLI
        surface.openSource = { _, _, _ in }

        // Boot: the page loads, the tree replays to the board, the busy bar clears.
        started = Date()
        surface.load(bundleDirectory: project.appendingPathComponent("dist/web/\(story)", isDirectory: true))
        let booted = await waitUntil(seconds: 180, """
        (function () {
          var cards = document.querySelectorAll('#ts-cards .ts-turn').length;
          var bar = document.getElementById('ts-busy');
          return cards >= 1 && (!bar || bar.hidden);
        })()
        """)
        note("boot to a settled board (settled: \(booted))", since: started)
        try await snap("01-boot", into: out)

        // Run: the real CLI over the copied tree.
        started = Date()
        _ = try? await surface.evaluateInSurface("document.getElementById('ts-run-btn').click();")
        let ran = await waitUntil(seconds: 300, "!!document.querySelector('.ts-run-verdict[data-ts-run-done=\"true\"]')")
        note("Run to a tally (finished: \(ran))", since: started)
        try await snap("02-run", into: out)

        // The first failure, through the surface's own F8 handler.
        started = Date()
        _ = try? await surface.evaluateInSurface(
            "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'F8', bubbles: true }));")
        try await Task.sleep(nanoseconds: 1_500_000_000)
        _ = await waitUntil(seconds: 60, "(function () { var b = document.getElementById('ts-busy'); return !b || b.hidden; })()")
        note("F8 to the first failure", since: started)
        try await snap("03-next-failure", into: out)

        // Staleness: a saved edit to the story moves the build id.
        let storyURL = project.appendingPathComponent("\(story).story")
        let handle = try FileHandle(forWritingTo: storyURL)
        handle.seekToEndOfFile()
        handle.write(Data("\n".utf8))
        try handle.close()
        surface.noteSourceSaved()
        try await Task.sleep(nanoseconds: 1_000_000_000)
        try await snap("04-stale-after-edit", into: out)

        try timings.joined(separator: "\n").appending("\n")
            .write(to: out.appendingPathComponent("timings.txt"), atomically: true, encoding: .utf8)
    }

    // MARK: - Helpers

    /// Copies every file the story ships beside its source (tree, claims,
    /// config), never its `dist/` or its test-set notes.
    private func copyStory(from source: URL, to project: URL) throws {
        let fm = FileManager.default
        try fm.createDirectory(at: project, withIntermediateDirectories: true)
        for name in try fm.contentsOfDirectory(atPath: source.path)
        where name != "dist" && !name.hasSuffix(".test-set.md") && !name.hasPrefix(".") {
            try fm.copyItem(at: source.appendingPathComponent(name), to: project.appendingPathComponent(name))
        }
    }

    /// Builds the story's browser bundle (with its testing page) with the
    /// real devkit CLI, returning the combined output.
    private func buildBrowserBundle(story: String, in project: URL) throws -> String {
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/bin/env")
        process.arguments = ["node", TestToolchain.devkitCLI.path, "build", "\(story).story", "--browser"]
        process.currentDirectoryURL = project
        process.environment = ShellEnvironment.buildEnvironment()
        let pipe = Pipe()
        process.standardOutput = pipe
        process.standardError = pipe
        try process.run()
        let data = pipe.fileHandleForReading.readDataToEndOfFile()
        process.waitUntilExit()
        let log = String(data: data, encoding: .utf8) ?? ""
        guard process.terminationStatus == 0 else {
            throw NSError(domain: "Diagnosis", code: Int(process.terminationStatus),
                          userInfo: [NSLocalizedDescriptionKey: "devkit build --browser failed:\n\(log)"])
        }
        return log
    }

    /// Polls `probe` every 100ms until it is true or `seconds` pass.
    private func waitUntil(seconds: Int, _ probe: String) async -> Bool {
        for _ in 0..<(seconds * 10) {
            if let ok = try? await surface.evaluateInSurface(probe), ok as? Bool == true { return true }
            try? await Task.sleep(nanoseconds: 100_000_000)
        }
        return false
    }

    private func note(_ step: String, since start: Date) {
        timings.append(String(format: "%@: %.1fs", step, Date().timeIntervalSince(start)))
    }

    /// Writes the surface's pixels and its visible text for one state.
    private func snap(_ name: String, into out: URL) async throws {
        if let web = findWebView(in: surface.view) {
            let image: NSImage? = await withCheckedContinuation { continuation in
                web.takeSnapshot(with: nil) { image, _ in continuation.resume(returning: image) }
            }
            if let tiff = image?.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
               let png = rep.representation(using: .png, properties: [:]) {
                try png.write(to: out.appendingPathComponent("\(name).png"))
            }
        }
        let text = (try? await surface.evaluateInSurface("document.body.innerText")) as? String ?? "(no text)"
        try text.write(to: out.appendingPathComponent("\(name).txt"), atomically: true, encoding: .utf8)
    }

    private func findWebView(in view: NSView) -> WKWebView? {
        if let web = view as? WKWebView { return web }
        for child in view.subviews {
            if let web = findWebView(in: child) { return web }
        }
        return nil
    }
}
