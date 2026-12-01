// TestingSurfaceRealPathTests.swift
// The testing play surface, live (ADR-307): a real WKWebView boots a fixture
// testing page over the pane's real scheme handler, with the REAL committed
// surface bundle (Resources/testing-surface) injected over it. The fixture
// plays the browser client's part — `data-turn`-stamped elements, a
// `#command-input` that renders turns on Enter, feed records over the real
// `turnEvents` bridge — so these tests pin the actual seams: asset
// injection, record forwarding, card building, ALWAYS-RECORDING into the
// test tree (the `<story-id>.tests/` directory of segments — ADR-355;
// ADR-307 D1/D3), the opening
// defaults from real boot captures (open question D), branching as document
// structure (D2/D5), tail-cut (D4/Q-4), the author restart as a whole-tree
// replay, reopen-restores-to-an-identical-board (AC-1 through the real
// driver), refused/malformed document handling (AC-4), and the run column
// over the real CLI's document path. No stubs of anything the repo owns:
// the page, the bridges, the surface bundle, the sidecar store, and the
// document writer are the production ones.
// Owner context: tools/ide — Tests.

import XCTest
import WebKit
@testable import SharpeeIDE

@MainActor
final class TestingSurfaceRealPathTests: XCTestCase {

    private var tmp: URL!
    private var bundleDir: URL!
    private var sidecarURL: URL!
    private var documentURL: URL!
    private var surface: TestingSurfaceViewController!

    /// The client's part, in fixture form: a prologue (unstamped), an
    /// opening whose record is marked `opening`, has no command and carries
    /// the prologue and info captures (the opening defaults' carriers,
    /// exactly as the real client's opening record does), and a room graph
    /// walked by typed commands — each turn stamped into the DOM and posted
    /// over the feed exactly as `BrowserClient` does. A typed `restart`
    /// behind confirm() replays the real client's sequence (ack turn → fence
    /// → the new game's opening); a typed `save` opens a real `<dialog>`
    /// that resolves the turn only on close.
    private static let fixtureHTML = """
    <html><head><meta charset="utf-8"></head><body>
    <div class="sharpee-window">
      <div id="main-window"><div id="text-content"></div></div>
      <div id="input-area" class="sharpee-input-bar">
        <input id="command-input" type="text">
      </div>
    </div>
    <dialog id="save-dialog">
      <input type="text" id="save-name-input">
      <div id="save-slots-list"></div>
      <button id="save-confirm-btn">Save</button>
      <button id="save-cancel-btn">Cancel</button>
    </dialog>
    <script>
    (function () {
      var route = {
        'Iron Gates':    { north: 'Gravel Drive' },
        'Gravel Drive':  { north: 'Fountain Court', south: 'Iron Gates', east: 'Boiler Shed' },
        'Boiler Shed':   { west: 'Gravel Drive' },
        'Fountain Court':{ north: 'Entrance Hall', south: 'Gravel Drive' }
      };
      var current = 'Iron Gates';
      var n = 0;
      function post(o) {
        try { window.webkit.messageHandlers.turnEvents.postMessage(JSON.stringify(o)); } catch (e) {}
      }
      function renderTurn(command, echo, output, boot) {
        n += 1;
        var tc = document.getElementById('text-content');
        if (echo) {
          var e = document.createElement('div');
          e.className = 'command-echo';
          e.textContent = '> ' + command;
          e.setAttribute('data-turn', n);
          tc.appendChild(e);
        }
        var dest = (route[current] || {})[command];
        if (dest) current = dest;
        var bodyText = output || ('You are in the ' + current + '.');
        var r = document.createElement('p');
        r.className = 'room-name';
        r.textContent = current;
        r.setAttribute('data-turn', n);
        tc.appendChild(r);
        var p = document.createElement('p');
        p.textContent = bodyText;
        p.setAttribute('data-turn', n);
        tc.appendChild(p);
        var token = current.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        var captures = [{ channel: 'room-name', values: [current] }];
        if (boot) {
          // The opening's record carries its prologue and info captures (the
          // real client's shape): the opening defaults read them.
          captures.push({ channel: 'prologue',
                          values: ['The cab is already grinding away down the lane.'] });
          captures.push({ channel: 'info',
                          values: [{ title: 'Probe', description: 'A fixture estate.' }] });
        }
        // The opening's record carries `opening` and no command (ADR-404),
        // as the real client posts it; a typed turn carries its command.
        var record = boot ? { turn: n, opening: true } : { turn: n, command: command };
        post(Object.assign(record, {
               output: current + '\\n' + bodyText,
               captures: captures,
               events: ['if.event.actor_moved'],
               world: { entities: [{ kind: 'npc', name: 'Tobias', token: 'tobias',
                                     location: { name: current, token: token } }] },
               lineage: 1 }));
      }
      function runOpening() { renderTurn(null, false, null, true); }
      var tc = document.getElementById('text-content');
      var opening = document.createElement('p');
      opening.textContent = 'The cab is already grinding away down the lane.';
      tc.appendChild(opening);
      runOpening();
      // A further opening-marked record with no fence ahead of it: the
      // seated opening card takes its prose (addOpeningCard's append path).
      window.fixturePostOpening = function (text) { renderTurn(null, false, text, true); };
      var input = document.getElementById('command-input');
      input.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' || !input.value.trim()) return;
        var command = input.value.trim();
        input.value = '';
        if (command === 'restart') {
          // The client's sequence (ADR-248): confirm, ack turn, fence, boot.
          if (!window.confirm('Are you sure?')) { renderTurn(command, true, 'Restart declined.'); return; }
          renderTurn(command, true, 'The story restarts.');
          post({ restart: true, turn: n + 1, lineage: 1 });
          current = 'Iron Gates';
          runOpening();
          return;
        }
        if (command === 'save') {
          // The turn completes only when the dialog closes (the D7 shape).
          var dialog = document.getElementById('save-dialog');
          var handler = function () {
            dialog.removeEventListener('close', handler);
            var name = document.getElementById('save-name-input').value;
            var saved = dialog.returnValue === 'confirm' && name;
            window.fixtureLastSave = saved ? name : null;
            renderTurn(command, true, saved ? 'Saved as ' + name + '.' : 'Save cancelled.');
          };
          dialog.addEventListener('close', handler);
          document.getElementById('save-confirm-btn').onclick = function () { dialog.close('confirm'); };
          document.getElementById('save-cancel-btn').onclick = function () { dialog.close('cancel'); };
          document.getElementById('save-name-input').value = 'generated-name';
          dialog.showModal();
          return;
        }
        renderTurn(command, true);
      });
      window.bootProbeReady = true;
    })();
    </script>
    </body></html>
    """

    override func setUpWithError() throws {
        try super.setUpWithError()
        try XCTSkipUnless(TestingSurfaceWebRoot.scriptURL() != nil,
                          TestingSurfaceWebRoot.missingNote)
        tmp = FileManager.default.temporaryDirectory
            .appendingPathComponent("SharpeeIDE-TestingSurfaceTests-\(UUID().uuidString)",
                                    isDirectory: true)
            .resolvingSymlinksInPath()
        bundleDir = tmp.appendingPathComponent("dist/web/probe", isDirectory: true)
        try FileManager.default.createDirectory(at: bundleDir, withIntermediateDirectories: true)
        try Data(Self.fixtureHTML.utf8)
            .write(to: bundleDir.appendingPathComponent("index-testing.html"))
        sidecarURL = tmp.appendingPathComponent("probe-session.json")
        documentURL = tmp.appendingPathComponent("probe.tests", isDirectory: true)
    }

    override func tearDownWithError() throws {
        surface = nil
        if let tmp, FileManager.default.fileExists(atPath: tmp.path) {
            try FileManager.default.removeItem(at: tmp)
        }
        tmp = nil
        try super.tearDownWithError()
    }

    private func boot(policy: String? = nil,
                      regions: [String: String] = [:]) async throws {
        surface = TestingSurfaceViewController(
            sessionStore: TestingSessionStore(fileURL: sidecarURL))
        _ = surface.view
        surface.testTreeURL = documentURL
        surface.policy = policy
        surface.regionByRoom = regions
        surface.load(bundleDirectory: bundleDir)
        try await waitFor("window.bootProbeReady === true", "fixture boot")
    }

    /// Polls until `probe` evaluates true, failing after 8s.
    private func waitFor(_ probe: String, _ what: String) async throws {
        for _ in 0..<160 {
            if let ok = try? await surface.evaluateInSurface(probe), ok as? Bool == true { return }
            try await Task.sleep(nanoseconds: 50_000_000)
        }
        XCTFail("timed out waiting for \(what): \(probe)")
    }

    /// Types a command through the client's real input, as the author would.
    private func type(_ command: String) async throws {
        _ = try await surface.evaluateInSurface("""
        (function () {
          var input = document.getElementById('command-input');
          input.value = \(jsString(command));
          input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        })();
        """)
    }

    private func jsString(_ value: String) -> String {
        (try? JSONEncoder().encode(value))
            .flatMap { String(data: $0, encoding: .utf8) } ?? "''"
    }

    /// Clicks a labelled button in a card's action row.
    private func clickAction(_ ordinal: Int, _ label: String) async throws {
        _ = try await surface.evaluateInSurface("""
        (function () {
          var buttons = document.querySelectorAll('[data-ts-ordinal="\(ordinal)"] .ts-actions button');
          for (var i = 0; i < buttons.length; i++) {
            if (buttons[i].textContent === \(jsString(label))) { buttons[i].click(); return; }
          }
        })();
        """)
    }

    /// Commits text into the inline action-row prompt (Branch…'s input).
    private func commitActionPrompt(_ ordinal: Int, _ text: String) async throws {
        _ = try await surface.evaluateInSurface("""
        (function () {
          var input = document.querySelector('[data-ts-ordinal="\(ordinal)"] .ts-actions input');
          input.value = \(jsString(text));
          input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        })();
        """)
    }

    /// The tree on disk, assembled into its nested shape — the manifest's
    /// fields plus `id` and `cards`, each fork card carrying `branches` of
    /// `{id, cards}` and its continuation's cards appended after it
    /// (ADR-355 D2-D5) — so assertions read the structure, not the file
    /// split. Fails when the directory is absent or any file is malformed.
    /// The shared reader's full validation is branch-tester's to test; this
    /// only links what the writer wrote.
    private func documentJSON() throws -> [String: Any] {
        let names = try FileManager.default.contentsOfDirectory(atPath: documentURL.path)
            .filter { !$0.hasPrefix(".") }
        var manifest: [String: Any] = [:]
        var segments: [String: [String: Any]] = [:]
        for name in names {
            let data = try Data(contentsOf: documentURL.appendingPathComponent(name))
            let object = try XCTUnwrap(JSONSerialization.jsonObject(with: data) as? [String: Any], name)
            if name == "manifest.json" { manifest = object } else { segments[try XCTUnwrap(object["id"] as? String)] = object }
        }
        let root = try XCTUnwrap(segments.values.first { $0["parent"] == nil }, "a root segment")
        func build(_ segment: [String: Any]) -> [[String: Any]] {
            var cards = (segment["cards"] as? [[String: Any]]) ?? []
            let id = segment["id"] as? String
            let children = segments.values
                .filter { $0["parent"] as? String == id }
                .sorted { ($0["ordinal"] as? Int ?? 0) < ($1["ordinal"] as? Int ?? 0) }
            guard !children.isEmpty, !cards.isEmpty else { return cards }
            let branches = children.filter { ($0["ordinal"] as? Int ?? 0) > 0 }
            cards[cards.count - 1]["branches"] = branches.map { ["id": $0["id"] as Any, "cards": build($0)] }
            if let continuation = children.first(where: { ($0["ordinal"] as? Int) == 0 }) {
                cards.append(contentsOf: build(continuation))
            }
            return cards
        }
        var object = manifest
        object["id"] = root["id"]
        object["cards"] = build(root)
        return object
    }

    /// Every tree file's bytes by name — for "the tree did not change" checks.
    private func treeFileBytes() throws -> [String: Data] {
        var files: [String: Data] = [:]
        for name in try FileManager.default.contentsOfDirectory(atPath: documentURL.path) where !name.hasPrefix(".") {
            files[name] = try Data(contentsOf: documentURL.appendingPathComponent(name))
        }
        return files
    }

    /// Seeds the tree directory with exactly these files, as a prior session left them.
    private func writeTree(_ files: [String: String]) throws {
        try FileManager.default.createDirectory(at: documentURL, withIntermediateDirectories: true)
        for (name, text) in files {
            try Data(text.utf8).write(to: documentURL.appendingPathComponent(name))
        }
    }

    /// A one-segment tree's root file: the one opening card.
    private static let rootSegment =
        #"{"cards": [{"id": "card0001", "type": "opening"}], "id": "root0000"}"#

    /// Every tree file's bytes together — for "the tree never says" checks.
    private func treeText() throws -> String {
        try FileManager.default.contentsOfDirectory(atPath: documentURL.path)
            .filter { !$0.hasPrefix(".") }
            .map { try String(contentsOf: documentURL.appendingPathComponent($0), encoding: .utf8) }
            .joined(separator: "\n")
    }

    private func documentCards() throws -> [[String: Any]] {
        try XCTUnwrap(try documentJSON()["cards"] as? [[String: Any]])
    }

    /// Polls until the document on disk satisfies `check`.
    private func waitForDocument(_ what: String,
                                 _ check: ([String: Any]) -> Bool) async throws {
        for _ in 0..<160 {
            if let object = try? documentJSON(), check(object) { return }
            try await Task.sleep(nanoseconds: 50_000_000)
        }
        XCTFail("timed out waiting for the document: \(what)")
    }

    /// Waits for the replay driver to release the input.
    private func waitForIdleInput() async throws {
        try await waitFor("""
        document.getElementById('command-input') &&
        document.getElementById('command-input').disabled === false
        """, "the driver releasing the input")
    }

    /// The opening + two norths — three cards: the opening (0) and the feed's
    /// turns 2 and 3. The fixture client posts its opening as the feed's
    /// record 1, which seats the opening card and makes no card of its own.
    private func playThreeTurns() async throws {
        try await boot()
        try await type("north")
        try await type("north")
        try await waitFor("document.querySelectorAll('#ts-cards .ts-turn:not(.ts-branch-point)').length === 3",
                         "3 cards")
    }

    // MARK: - The surface builds cards from real play

    func testSurfaceInjectsAndBuildsTheOneOpeningCard() async throws {
        try await boot()
        // The real committed surface.js loaded over the scheme handler and
        // built the layout plus one card: the opening (0). The record that
        // seated it makes no card of its own.
        try await waitFor("document.querySelectorAll('#ts-cards .ts-turn').length === 1",
                         "the one opening card")
        let openingMeta = try await surface.evaluateInSurface(
            "document.querySelector('[data-ts-ordinal=\"0\"] .ts-meta').textContent")
        XCTAssertEqual(openingMeta as? String, "opening")
        let recordRow = try await surface.evaluateInSurface(
            "!!document.querySelector('[data-ts-ordinal=\"1\"]')")
        XCTAssertEqual(recordRow as? Bool, false, "the opening's record builds no row of its own")
        // The opening card holds the client's own rendered prologue element
        // and the first room the opening's record printed.
        try await waitFor("""
        (function () {
          var prose = document.querySelector('[data-ts-ordinal="0"] .ts-prose').textContent;
          return prose.indexOf('grinding away') !== -1 && prose.indexOf('Iron Gates') !== -1;
        })()
        """, "prologue and first-room prose moved into the opening card")
        // The document on disk is the one opening card.
        try await waitForDocument("the one opening card") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            return cards.map { $0["type"] as? String } == ["opening"]
        }
    }

    /// The labels of the open picker's rows, in order.
    private func pickerRows() async throws -> [String] {
        let rows = try await surface.evaluateInSurface("""
        Array.prototype.map.call(document.querySelectorAll('.ts-picker .ts-item'),
                                 function (row) { return row.textContent; })
        """)
        return (rows as? [String]) ?? []
    }

    /// Clicks the open picker's row whose label is `label`.
    private func pickRow(_ label: String) async throws {
        _ = try await surface.evaluateInSurface("""
        (function () {
          var rows = document.querySelectorAll('.ts-picker .ts-item');
          for (var i = 0; i < rows.length; i++) {
            if (rows[i].textContent === \(jsString(label))) { rows[i].click(); return; }
          }
        })();
        """)
    }

    // MARK: - The opening card's pickers read the record that seated it (#809)

    func testOpeningStatePickerOffersTheWorldTheOpeningLeftAndWritesTheOpeningCard() async throws {
        // Two norths move Tobias on in later records; the opening's record
        // (the feed's record 1, not ordinal 0) still has him at the gates.
        try await playThreeTurns()
        try await clickAction(0, "State…")
        try await waitFor("document.querySelectorAll('.ts-picker .ts-item').length > 0",
                         "the opening's State picker rows")
        let rows = try await pickerRows()
        XCTAssertEqual(rows, ["Tobias — Iron Gates"],
                       "the opening's State picker lists the world its own record left, not a later turn's")
        try await pickRow("Tobias — Iron Gates")
        try await waitForDocument("the State claim on the opening card") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            guard let opening = cards.first, opening["type"] as? String == "opening",
                  let assertions = opening["assertions"] as? [String: Any] else { return false }
            return (assertions["states"] as? [String]) == ["tobias.location = iron-gates"]
        }
        let turnStates = try documentCards().dropFirst()
            .compactMap { ($0["assertions"] as? [String: Any])?["states"] }
        XCTAssertTrue(turnStates.isEmpty, "the pick writes the opening card and no turn card")
    }

    func testOpeningEventPickerOffersTheOpeningsEventsAndWritesTheOpeningCard() async throws {
        try await playThreeTurns()
        try await clickAction(0, "Event…")
        try await waitFor("document.querySelectorAll('.ts-picker .ts-item').length > 0",
                         "the opening's Event picker rows")
        let head = try await surface.evaluateInSurface(
            "document.querySelector('.ts-picker .ts-picker-head').textContent")
        XCTAssertEqual(head as? String, "events the opening emitted")
        let rows = try await pickerRows()
        XCTAssertEqual(rows, ["if.event.actor_moved"],
                       "the opening's Event picker lists its record's events")
        try await pickRow("if.event.actor_moved")
        try await waitForDocument("the Event claim on the opening card") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            guard let opening = cards.first, opening["type"] as? String == "opening",
                  let assertions = opening["assertions"] as? [String: Any] else { return false }
            return (assertions["events"] as? [String]) == ["if.event.actor_moved"]
        }
        let turnEvents = try documentCards().dropFirst()
            .compactMap { ($0["assertions"] as? [String: Any])?["events"] }
        XCTAssertTrue(turnEvents.isEmpty, "the pick writes the opening card and no turn card")
    }

    // MARK: - A further opening record appends to the seated opening card (#809)

    func testASecondOpeningRecordAppendsItsProseToTheOneOpeningCard() async throws {
        try await boot()
        try await waitFor("document.querySelectorAll('#ts-cards .ts-turn').length === 1",
                         "the one opening card")
        _ = try await surface.evaluateInSurface(
            "window.fixturePostOpening('A second opening paragraph.')")
        try await waitFor("""
        document.querySelector('[data-ts-ordinal="0"] .ts-prose').textContent
          .indexOf('A second opening paragraph.') !== -1
        """, "the second record's prose in the opening card")
        let rowCount = try await surface.evaluateInSurface(
            "document.querySelectorAll('#ts-cards .ts-turn').length")
        XCTAssertEqual(rowCount as? Int, 1, "the second opening record builds no row of its own")
        let order = try await surface.evaluateInSurface("""
        (function () {
          var prose = document.querySelector('[data-ts-ordinal="0"] .ts-prose').textContent;
          return [prose.indexOf('grinding away'), prose.indexOf('You are in the Iron Gates.'),
                  prose.indexOf('A second opening paragraph.')];
        })()
        """)
        let positions = try XCTUnwrap(order as? [Int])
        XCTAssertTrue(positions.allSatisfy { $0 >= 0 }, "the first record's prose is kept: \(positions)")
        XCTAssertEqual(positions, positions.sorted(), "the second record's prose goes after the first's")
        try await waitForDocument("still the one opening card") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            return cards.map { $0["type"] as? String } == ["opening"]
        }
    }

    // MARK: - Always recording (D1/D3): the document IS the write target

    func testAlwaysRecordingWritesTheDocumentAndNothingElse() async throws {
        try await playThreeTurns()
        // Every played turn landed in the `<story-id>.tests/` tree — no tick,
        // no gesture, no `tests/` directory.
        try await waitForDocument("the played session") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            return cards.count == 3
        }
        let object = try documentJSON()
        XCTAssertEqual(object["version"] as? Int, 3, "the current tree version, the segmented format (ADR-355)")
        let rootId = try XCTUnwrap(object["id"] as? String)
        XCTAssertNotNil(rootId.range(of: "^[a-z0-9]{8}$", options: .regularExpression),
                        "the root segment carries an opaque 8-character id (ADR-355 D5)")
        XCTAssertTrue(FileManager.default.fileExists(
            atPath: documentURL.appendingPathComponent("\(rootId).json").path),
            "the main line's segment is its own file, named by its id")
        XCTAssertEqual(object["story"] as? String, "probe")
        XCTAssertEqual(object["seed"] as? Int, 42)
        let cards = try documentCards()
        XCTAssertEqual(cards.map { $0["type"] as? String },
                       ["opening", "turn", "turn"])
        XCTAssertEqual(cards.map { $0["command"] as? String },
                       [nil, "north", "north"])
        XCTAssertFalse(FileManager.default.fileExists(
            atPath: tmp.appendingPathComponent("tests").path),
            "no tests/ directory is created — the document is the one artifact (AC-5's shape)")
    }

    // MARK: - The opening claims (open question D), RECORDED from real boot
    // captures into the document (David 2026-08-10: JSON = source of truth)

    func testOpeningClaimsRecordIntoTheDocumentAndDeletePlainly() async throws {
        try await boot(policy: "room-name-and-description")
        try await waitFor("document.querySelectorAll('#ts-cards .ts-turn').length === 1", "cards")
        // The opening card lists prologue, title, description — synthesized
        // from the opening record's captures at RECORD time and PERSISTED into
        // the opening card (the JSON is the source of truth) — beside what
        // the policy recorded of the first room, which the opening holds too.
        try await waitFor("""
        (function () {
          var all = Array.prototype.slice.call(
            document.querySelectorAll('[data-ts-ordinal="0"] .ts-asserts .ts-assert-line'));
          var lines = all.filter(function (line) { return line.textContent.indexOf('channel ') !== -1; });
          if (lines.length !== 3) return false;
          var room = all.some(function (line) {
            return line.textContent.indexOf('channel ') === -1 && line.textContent.indexOf('Iron Gates') !== -1;
          });
          return room &&
                 lines[0].textContent.indexOf('prologue') !== -1 &&
                 lines[1].textContent.indexOf('info.title is "Probe"') !== -1 &&
                 lines[2].textContent.indexOf('info.description') !== -1;
        })()
        """, "the opening card's three recorded channel lines and its first-room claim")
        try await waitForDocument("the first room recorded on the opening card") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            let contains = (cards.first?["assertions"] as? [String: Any])?["contains"] as? [String]
            return cards.count == 1 && contains?.contains("Iron Gates") == true
        }
        try await waitForDocument("the recorded opening claims") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            guard let assertions = cards.first?["assertions"] as? [String: Any],
                  let channels = assertions["channels"] as? [[String: Any]] else { return false }
            return channels.map { $0["id"] as? String }
                == ["prologue", "info.title", "info.description"]
        }

        // Deleting one is plain removal on the document — no narrowing
        // machinery, no noDefaults flag, the survivors simply remain.
        _ = try await surface.evaluateInSurface("""
        (function () {
          var lines = document.querySelectorAll('[data-ts-ordinal="0"] .ts-asserts .ts-assert-line');
          for (var i = 0; i < lines.length; i++) {
            if (lines[i].textContent.indexOf('channel prologue') !== -1) {
              lines[i].querySelector('.ts-assert-delete').click();
              return;
            }
          }
        })();
        """)
        try await waitForDocument("the pruned opening claims") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            guard let assertions = cards.first?["assertions"] as? [String: Any],
                  let channels = assertions["channels"] as? [[String: Any]] else { return false }
            return assertions["noDefaults"] == nil
                && channels.map { $0["id"] as? String } == ["info.title", "info.description"]
        }
    }

    // MARK: - Assertion gestures author into the document; ⌘Z follows

    func testGesturesAuthorClaimsIntoTheDocumentAndUndoFollows() async throws {
        try await playThreeTurns()
        _ = try await surface.evaluateInSurface("""
        (function () {
          var buttons = document.querySelectorAll('[data-ts-ordinal="2"] .ts-actions button');
          for (var i = 0; i < buttons.length; i++) {
            if (buttons[i].textContent === 'Not contains…') { buttons[i].click(); return; }
          }
        })();
        """)
        _ = try await surface.evaluateInSurface("""
        (function () {
          var field = document.querySelector('[data-ts-ordinal="2"] .ts-actions input');
          field.value = 'a grue';
          field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        })();
        """)
        try await waitForDocument("the authored claim") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            let assertions = cards.count > 1 ? cards[1]["assertions"] as? [String: Any] : nil
            return (assertions?["notContains"] as? [String]) == ["a grue"]
        }

        // ⌘Z: the authored claim leaves the model AND the document — while
        // the card's RECORDED claims (persisted at play, David 2026-08-10)
        // stay exactly as recording wrote them.
        _ = try await surface.evaluateInSurface("""
        document.dispatchEvent(new KeyboardEvent('keydown',
          { key: 'z', metaKey: true, bubbles: true, cancelable: true }));
        """)
        try await waitForDocument("the undone claim gone, the recorded claims kept") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            guard cards.count > 1,
                  let assertions = cards[1]["assertions"] as? [String: Any] else { return false }
            return assertions["notContains"] == nil
                && (assertions["contains"] as? [String])?.isEmpty == false
        }
    }

    // MARK: - Branching (D2/D5): structure in the document, replay live

    func testBranchGestureForksReplaysAndRecordsTheStructure() async throws {
        try await playThreeTurns()

        // Branch… ON turn 2 (try a different command FROM its state): the
        // driver restarts the client, replays the prefix suppressed, and
        // types the alternate live — it lands as an ordinary feed turn.
        try await clickAction(2, "Branch…")
        try await commitActionPrompt(2, "east")
        try await waitFor("""
        (function () {
          var cards = document.querySelectorAll('#ts-cards .ts-turn:not(.ts-branch-point)');
          for (var i = 0; i < cards.length; i++) {
            if (cards[i].style.display !== 'none' &&
                cards[i].textContent.indexOf('Boiler Shed') !== -1) return true;
          }
          return false;
        })()
        """, "the alternate's card from the live replay")

        // The document gained the branch ON the fork card (D2) — the
        // alternative's own cards inside it, nothing renamed, nothing moved.
        try await waitForDocument("the branch structure") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            guard cards.count > 1,
                  let branches = cards[1]["branches"] as? [[String: Any]],
                  let branchCards = branches.first?["cards"] as? [[String: Any]] else { return false }
            return branchCards.map { $0["command"] as? String } == ["east"]
        }

        // The lineage cut: main's turn 3 hides while the branch is viewed;
        // the shared prefix stays visible. The chip row derives its labels
        // (Q-8) — nothing persisted: "main line", and an only branch by its command.
        try await waitFor("""
        (function () {
          var main = document.querySelector('[data-ts-ordinal="3"]');
          var chips = document.querySelectorAll('.ts-branch-chip');
          if (!main || main.style.display !== 'none' || chips.length !== 2) return false;
          return chips[0].textContent.indexOf('main line') !== -1 &&
                 chips[1].querySelector('.ts-chip-title').textContent === 'east' &&
                 !!chips[1].className.match('ts-chip-selected');
        })()
        """, "the lineage cut and the derived chip labels")
    }

    func testChipDeleteRemovesTheBranchFromTheDocumentAndReplaysTheParent() async throws {
        try await playThreeTurns()
        try await clickAction(2, "Branch…")
        try await commitActionPrompt(2, "east")
        try await waitFor("document.querySelectorAll('.ts-branch-chip').length === 2", "chips")
        try await waitForIdleInput()

        // Two acts: arm, then confirm on the same control.
        _ = try await surface.evaluateInSurface(
            "document.querySelector('.ts-branch-chip .ts-chip-delete').click();")
        _ = try await surface.evaluateInSurface(
            "document.querySelector('.ts-branch-chip .ts-chip-delete').click();")

        // The main line replays live (the deleted branch was viewed): turn 3
        // returns visibly, the chips are gone, the branch card is gone.
        try await waitFor("""
        (function () {
          var main = document.querySelector('[data-ts-ordinal="3"]');
          return !!main && main.style.display !== 'none' &&
                 document.querySelectorAll('.ts-branch-chip').length === 0;
        })()
        """, "the surviving main line after the delete")
        // And the branch left the DOCUMENT — no branches key anywhere.
        try await waitForDocument("the branch gone") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            return cards.count == 3 && cards.allSatisfy { $0["branches"] == nil }
        }
    }

    func testSelectingABranchTwiceRebindsItsCardsInsteadOfDoublingThem() async throws {
        try await playThreeTurns()
        try await clickAction(2, "Branch…")
        try await commitActionPrompt(2, "east")
        try await waitFor("document.querySelectorAll('.ts-branch-chip').length === 2", "chips")
        try await waitForIdleInput()

        // Back to the main line, then the branch again — each a driver boot
        // that types the visited line's own commands live (GH #541).
        _ = try await surface.evaluateInSurface(
            "document.querySelectorAll('.ts-branch-chip')[0].click();")
        try await waitFor("!document.querySelectorAll('.ts-branch-chip')[1].className.match('ts-chip-selected')",
                         "the main line selected")
        try await waitForIdleInput()
        _ = try await surface.evaluateInSurface(
            "document.querySelectorAll('.ts-branch-chip')[1].click();")
        try await waitFor("!!document.querySelectorAll('.ts-branch-chip')[1].className.match('ts-chip-selected')",
                         "the branch selected again")
        try await waitForIdleInput()
        try await Task.sleep(nanoseconds: 500_000_000)

        // The DOCUMENT holds the branch's command once …
        let cards = try documentCards()
        let branches = try XCTUnwrap(cards[1]["branches"] as? [[String: Any]])
        let branchCards = try XCTUnwrap(branches.first?["cards"] as? [[String: Any]])
        XCTAssertEqual(branchCards.map { $0["command"] as? String }, ["east"])
        // … and the board shows the alternate's card once, not twice.
        let shown = try await surface.evaluateInSurface("""
        (function () {
          var cards = document.querySelectorAll('#ts-cards .ts-turn:not(.ts-branch-point)');
          var n = 0;
          for (var i = 0; i < cards.length; i++) {
            if (cards[i].style.display !== 'none' &&
                cards[i].textContent.indexOf('Boiler Shed') !== -1) n += 1;
          }
          return n;
        })()
        """)
        XCTAssertEqual(shown as? Int, 1)
    }

    // MARK: - Tail-cut (D4/Q-4): the card's ✕, armed then confirmed

    func testTailCutDiscardsTheTailFromBoardAndDocument() async throws {
        try await playThreeTurns()
        // Arm, then confirm the card ✕ on turn 2: it and turn 3 go.
        _ = try await surface.evaluateInSurface(
            "document.querySelector('[data-ts-ordinal=\"2\"] .ts-card-delete').click();")
        _ = try await surface.evaluateInSurface(
            "document.querySelector('[data-ts-ordinal=\"2\"] .ts-card-delete').click();")
        try await waitFor("""
        !document.querySelector('[data-ts-ordinal="2"]') &&
        !document.querySelector('[data-ts-ordinal="3"]') &&
        document.querySelectorAll('#ts-cards .ts-turn').length === 1
        """, "the tail leaving the board")
        try await waitForDocument("the tail leaving the document") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            return cards.map { $0["type"] as? String } == ["opening"]
        }
        // The realign replay released the input — the session continues.
        try await waitForIdleInput()
        try await type("north")
        try await waitForDocument("play continuing after the cut") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            return cards.count == 2 && cards[1]["command"] as? String == "north"
        }
    }

    // MARK: - Region grouping (David 2026-08-10): derived groups, collapsible

    func testRegionGroupsRenderCollapseAndPersistViewState() async throws {
        // Fixture rooms mapped: Iron Gates + Gravel Drive → Grounds,
        // Fountain Court → Court. The opening + two norths = three cards,
        // walking Grounds → Grounds → Court; the opening is in Iron Gates.
        try await boot(regions: ["Iron Gates": "Grounds",
                                 "Gravel Drive": "Grounds",
                                 "Fountain Court": "Court"])
        try await type("north")
        try await type("north")
        try await waitFor("document.querySelectorAll('#ts-cards .ts-turn:not(.ts-branch-point)').length === 3",
                         "3 cards")

        // Two group headers in play order, named by region alone.
        try await waitFor("""
        (function () {
          var headers = document.querySelectorAll('.ts-region-header');
          return headers.length === 2 &&
                 headers[0].textContent.indexOf('Grounds') !== -1 &&
                 headers[1].textContent.indexOf('Court') !== -1;
        })()
        """, "the two region headers")

        // Collapse Grounds: its two cards (the opening and turn 2) hide; the header stays.
        _ = try await surface.evaluateInSurface(
            "document.querySelectorAll('.ts-region-header')[0].click();")
        try await waitFor("""
        (function () {
          function hidden(n) {
            var el = document.querySelector('[data-ts-ordinal="' + n + '"]');
            return !!el && el.style.display === 'none';
          }
          var last = document.querySelector('[data-ts-ordinal="3"]');
          return hidden(0) && hidden(2) && !document.querySelector('[data-ts-ordinal="1"]') &&
                 !!last && last.style.display !== 'none';
        })()
        """, "the collapsed Grounds cards, Court untouched")

        // Collapse state is view-state ephemera (D7): the sidecar carries
        // the group key — never the document.
        for _ in 0..<160 {
            if let data = try? Data(contentsOf: sidecarURL),
               let object = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any],
               let view = object["view"] as? [String: Any],
               (view["collapsed"] as? [String]) == ["Grounds#0"] { break }
            try await Task.sleep(nanoseconds: 50_000_000)
        }
        let data = try Data(contentsOf: sidecarURL)
        let object = try XCTUnwrap(JSONSerialization.jsonObject(with: data) as? [String: Any])
        let view = try XCTUnwrap(object["view"] as? [String: Any])
        XCTAssertEqual(view["collapsed"] as? [String], ["Grounds#0"])
        let documentText = try treeText()
        XCTAssertFalse(documentText.contains("Grounds"),
                       "regions and collapse never touch the document — derived + ephemera only")

        // Expand again: the cards return.
        _ = try await surface.evaluateInSurface(
            "document.querySelectorAll('.ts-region-header')[0].click();")
        try await waitFor("""
        document.querySelector('[data-ts-ordinal="0"]').style.display !== 'none' &&
        document.querySelector('[data-ts-ordinal="2"]').style.display !== 'none'
        """, "the expanded Grounds cards")

        // The LAST group is the play point — collapsing it is refused
        // visually: its cards stay, its header stays open (▾).
        _ = try await surface.evaluateInSurface(
            "document.querySelectorAll('.ts-region-header')[1].click();")
        try await waitFor("""
        (function () {
          var last = document.querySelector('[data-ts-ordinal="3"]');
          var header = document.querySelectorAll('.ts-region-header')[1];
          return !!last && last.style.display !== 'none' &&
                 header.textContent.indexOf('▾') === 0;
        })()
        """, "the play-point group staying open")
    }

    // MARK: - The author restart replays the tree (D4)

    func testAuthorRestartReplaysTheTreeAndStripsTheAckTurn() async throws {
        try await playThreeTurns()
        let before = try treeFileBytes()

        try await type("restart")
        // The board clears, then the tree replays through the client's real
        // input: three cards again (fresh ordinals), same document.
        try await waitFor("""
        (function () {
          var cards = document.querySelectorAll('#ts-cards .ts-turn:not(.ts-branch-point)');
          if (cards.length !== 3) return false;
          var visible = 0;
          for (var i = 0; i < cards.length; i++) {
            if (cards[i].style.display !== 'none') visible += 1;
          }
          return visible === 3;
        })()
        """, "the replayed board")
        try await waitForIdleInput()
        // The ack turn ("the story restarts") never entered the document,
        // and the replay left it byte-identical.
        let after = try treeFileBytes()
        XCTAssertEqual(after, before,
                       "an author restart replays the tree — no tree file may change")
        let cards = try documentCards()
        XCTAssertFalse(cards.contains { $0["command"] as? String == "restart" },
                       "the restart ack is mechanics, not a recorded turn")
    }

    // MARK: - Reopen: the document deserializes and replays to the same board

    func testReopenRestoresFromTheDocumentToAnIdenticalBoard() async throws {
        try await playThreeTurns()
        try await clickAction(2, "Branch…")
        try await commitActionPrompt(2, "east")
        try await waitFor("document.querySelectorAll('.ts-branch-chip').length === 2", "chips")
        try await waitForIdleInput()
        try await waitForDocument("the branched session") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            return cards.count > 1 && cards[1]["branches"] != nil
        }
        let bytesBefore = try treeFileBytes()

        // A fresh surface over the same tree + sidecar: the main line
        // replays live, the branch fresh-boots, the active line (the branch)
        // ends up live and selected — the identical board (AC-1 through the
        // real driver).
        surface = nil
        try await boot()
        try await waitFor("""
        (function () {
          var cards = document.querySelectorAll('#ts-cards .ts-turn:not(.ts-branch-point)');
          for (var i = 0; i < cards.length; i++) {
            if (cards[i].style.display !== 'none' &&
                cards[i].textContent.indexOf('Boiler Shed') !== -1) return true;
          }
          return false;
        })()
        """, "the branch's card restored by replay")
        try await waitFor("""
        (function () {
          var chips = document.querySelectorAll('.ts-branch-chip');
          return chips.length === 2 && !!chips[1].className.match('ts-chip-selected');
        })()
        """, "the chip row restored with the branch active")
        try await waitForIdleInput()

        // AC-1: the reopened session re-serialized the same tree — byte for
        // byte, nothing gained, nothing lost.
        try await Task.sleep(nanoseconds: 500_000_000)
        let bytesAfter = try treeFileBytes()
        XCTAssertEqual(bytesAfter, bytesBefore,
                       "reopen must replay to the identical tree, every file byte for byte")
    }

    // MARK: - GH #540: the document's seed is the engine's seed

    func testADocumentPinnedAtItsOwnSeedBootsTheEngineAtThatSeed() async throws {
        try writeTree([
            "manifest.json": #"{"seed": 7, "story": "probe", "version": 3}"#,
            "root0000.json": Self.rootSegment,
        ])

        try await boot()
        // The page global the client's boot reads (ADR-305 D1) carries the
        // document's pin, not the IDE constant.
        let seed = try await surface.evaluateInSurface("window.__SHARPEE_PLAY_SEED__")
        XCTAssertEqual(seed as? Int, 7)
        // The surface adopted the document (no refusal notice) and recording
        // continues at that seed: the document written back keeps its pin.
        try await waitForIdleInput()
        let notice = try await surface.evaluateInSurface(
            "!!document.querySelector('.ts-notice') && document.querySelector('.ts-notice').textContent")
        XCTAssertEqual(notice as? Bool, false)
        try await type("north")
        try await waitForDocument("the played turn at the pinned seed") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            return cards.count == 2
        }
        XCTAssertEqual(try documentJSON()["seed"] as? Int, 7)
    }

    // MARK: - AC-4: refused and malformed documents

    func testANewerVersionDocumentShowsItsNoticeAndIsNeverWritten() async throws {
        try writeTree([
            "manifest.json": #"{"seed": 42, "story": "probe", "version": 99}"#,
            "root0000.json": Self.rootSegment,
        ])
        let newer = try treeFileBytes()

        try await boot()
        // The named message shows; the session still plays as a scratch board.
        try await waitFor("""
        (function () {
          var notice = document.querySelector('.ts-notice');
          return !!notice && notice.textContent.indexOf('version 99') !== -1;
        })()
        """, "the refusal notice")
        try await type("north")
        try await waitFor("document.querySelectorAll('#ts-cards .ts-turn').length === 2", "cards")
        try await Task.sleep(nanoseconds: 500_000_000)
        // The newer tree was never clobbered by this older writer.
        XCTAssertEqual(try treeFileBytes(), newer, "a refused tree is write-locked")
    }

    func testAMalformedTreeDegradesToAFreshTree() async throws {
        try writeTree([
            "manifest.json": #"{"seed": 42, "story": "probe", "version": 3}"#,
            "root0000.json": "not json {{{",
        ])
        try await boot()
        // The session opens fresh and plays; always-recording replaces the
        // malformed files with a valid tree — the unreadable segment goes.
        try await waitFor("document.querySelectorAll('#ts-cards .ts-turn').length === 1", "cards")
        try await waitForDocument("the fresh tree replacing the malformed files") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            return object["version"] as? Int == 3 && cards.count == 1
        }
        XCTAssertFalse(FileManager.default.fileExists(
            atPath: documentURL.appendingPathComponent("root0000.json").path),
            "the unreadable segment is removed, not left beside the fresh tree")
    }

    // MARK: - The D7 sidecar: view state only, degraded-tolerant

    func testSidecarCarriesViewStateOnlyAndCorruptionDegrades() async throws {
        try Data("corrupt{{{not json".utf8).write(to: sidecarURL)
        try await boot()
        try await waitFor("document.querySelectorAll('#ts-cards .ts-turn').length === 1",
                         "fresh session cards")
        // The sidecar was replaced by the page's first state post — view
        // state only, no command log (D7).
        for _ in 0..<160 {
            if let data = try? Data(contentsOf: sidecarURL),
               let object = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any],
               object["version"] as? Int == TestingSessionStore.version { break }
            try await Task.sleep(nanoseconds: 50_000_000)
        }
        let data = try Data(contentsOf: sidecarURL)
        let object = try XCTUnwrap(JSONSerialization.jsonObject(with: data) as? [String: Any])
        XCTAssertEqual(object["version"] as? Int, TestingSessionStore.version)
        XCTAssertNil(object["commands"], "no command log — the document owns the session")
        let view = try XCTUnwrap(object["view"] as? [String: Any])
        // The active line is a segment id (ADR-355 D5): a fresh session's is
        // the main line, the tree's root segment.
        let rootId = try XCTUnwrap(try documentJSON()["id"] as? String)
        XCTAssertEqual(view["active"] as? String, rootId)
    }

    func testSaveDialogOutcomeRecordsAndAutoDrivesUnderReplay() async throws {
        try await boot()
        // The author saves interactively: the dialog opens, they name it.
        try await type("save")
        try await waitFor("document.getElementById('save-dialog').open === true", "save dialog")
        _ = try await surface.evaluateInSurface("""
        (function () {
          document.getElementById('save-name-input').value = 'before-the-gates';
          document.getElementById('save-confirm-btn').click();
        })();
        """)
        try await waitFor("""
        (function () {
          var card = document.querySelector('[data-ts-ordinal="2"] .ts-prose');
          return !!card && card.textContent.indexOf('Saved as before-the-gates') !== -1;
        })()
        """, "the interactive save turn")
        try await waitForDocument("the save turn recorded") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            return cards.count == 2 && cards[1]["command"] as? String == "save"
        }

        // Reopen: the replayed `save` opens its dialog again — the driver
        // applies the RECORDED outcome from the sidecar's dialogs, and the
        // turn completes (no stall, the save re-made under its own name).
        surface = nil
        try await boot()
        try await waitFor("""
        (function () {
          var cards = document.querySelectorAll('#ts-cards .ts-turn');
          for (var i = 0; i < cards.length; i++) {
            if (cards[i].textContent.indexOf('Saved as before-the-gates') !== -1) return true;
          }
          return false;
        })()
        """, "the replayed save turn completed with the recorded name")
        let replayedName = try await surface.evaluateInSurface("window.fixtureLastSave")
        XCTAssertEqual(replayedName as? String, "before-the-gates",
                       "the recorded slot name drove the replayed dialog")
    }

    // MARK: - The run column over the real CLI's document path (D6)

    /// The Run button, end to end and real-path: a click in the page posts
    /// over the bridge, Swift spawns the REAL `sharpee test --tree --json`,
    /// discovery prefers the project's tree document, the NDJSON stream
    /// relays back by DERIVED LABELS, and the column fills — a FAIL row
    /// carrying the first failure, a PASS row for the branch, the tally.
    func testRunButtonRunsTheRealTreeDocumentAndTheColumnFills() async throws {
        try XCTSkipUnless(FileManager.default.fileExists(atPath: TestToolchain.devkitCLI.path),
                          "devkit CLI not built — run `./repokit build`")
        let project = tmp.appendingPathComponent("proj", isDirectory: true)
        try FileManager.default.createDirectory(at: project, withIntermediateDirectories: true)
        let story = """
        story
          title: Mini
          authors:
            T
          id: mini
          story-version: 0.0.1
          ifid: CF7091CC-6182-43A4-8FE0-516273849FA0

        create the Den
          a room

          A small square den.

        create the brass lamp
          a thing, singular
          in the Den

          It gleams dully.

        create Alex
          a person
          playable
          starts in the Den

          You.

        before the game starts
          change the player to Alex
        end before

        """
        try Data(story.utf8).write(to: project.appendingPathComponent("mini.story"))
        // The tree as `segmentTree` writes it — canonical bytes (sorted keys,
        // two-space indent, one trailing newline), since `sharpee test`'s
        // canonical gate refuses anything else (ADR-355 D7): the main line
        // ends on the fork card, and its one branch is a segment of its own.
        let tree = project.appendingPathComponent("mini.tests", isDirectory: true)
        try FileManager.default.createDirectory(at: tree, withIntermediateDirectories: true)
        let manifest = """
        {
          "seed": 42,
          "story": "mini",
          "version": 3
        }

        """
        let root = """
        {
          "cards": [
            {
              "assertions": {
                "contains": [
                  "A small square den"
                ]
              },
              "id": "card0001",
              "type": "opening"
            },
            {
              "assertions": {
                "contains": [
                  "no such text anywhere"
                ]
              },
              "command": "take lamp",
              "id": "card0003",
              "type": "turn"
            }
          ],
          "id": "root0000"
        }

        """
        let branch = """
        {
          "cards": [
            {
              "assertions": {
                "contains": [
                  "A small square den"
                ]
              },
              "command": "look",
              "id": "card0004",
              "type": "turn"
            }
          ],
          "id": "branch01",
          "ordinal": 1,
          "parent": "root0000"
        }

        """
        try Data(manifest.utf8).write(to: tree.appendingPathComponent("manifest.json"))
        try Data(root.utf8).write(to: tree.appendingPathComponent("root0000.json"))
        try Data(branch.utf8).write(to: tree.appendingPathComponent("branch01.json"))

        try await boot()
        surface.storyFile = project.appendingPathComponent("mini.story")
        // A temp-dir story resolves no workspace shim and no PATH install —
        // inject the repo's real CLI.
        surface.sharpeeExecutableOverride = TestToolchain.devkitCLI

        _ = try await surface.evaluateInSurface(
            "document.getElementById('ts-run-btn').click();")

        // A real compile + tree run: generous, like the tab's real-CLI waits.
        for _ in 0..<1200 {
            if let done = try? await surface.evaluateInSurface(
                "!!document.querySelector('.ts-run-verdict[data-ts-run-done=\"true\"]')"), done as? Bool == true { break }
            try await Task.sleep(nanoseconds: 100_000_000)
        }

        // The column leads with its verdict (finding C-4): one line of the
        // run's lines fails — take-lamp's claim — and the rest are named beside it.
        let verdict = try await surface.evaluateInSurface(
            "(document.querySelector('.ts-verdict-text') || {}).textContent || ''") as? String
        XCTAssertEqual(verdict?.hasPrefix("✗ 1 of "), true, "the verdict counts the one failing line; got: \(verdict ?? "nil")")

        // The stream's rows key by line id (ADR-355 D5) and are titled by the
        // derived label the wire announced. (The fixture session's own line
        // shows as a dash row after them; only the stream rows carry a verdict.)
        let rows = try await surface.evaluateInSurface("""
        Array.from(document.querySelectorAll('.ts-line-row.ts-line-passed, .ts-line-row.ts-line-failed'))
          .map(function (row) {
            var why = row.querySelector('.ts-why');
            return row.querySelector('.ts-line-mark').textContent + '|' +
                   row.querySelector('.ts-name').textContent + '|' +
                   (why ? why.textContent : '');
          }).join('\\n')
        """) as? String
        let lines = (rows ?? "").split(separator: "\n").map(String.init)
        XCTAssertEqual(lines.count, 2, "one row per line that ran; got: \(rows ?? "")")
        XCTAssertTrue(lines.first?.hasPrefix("✗|main line|") == true,
                      "the main line fails by its derived name; got: \(lines.first ?? "")")
        XCTAssertTrue(lines.first?.contains("does not contain \"no such text anywhere\"") == true,
                      "the first failure rides the row; got: \(lines.first ?? "")")
        // A passing row is its mark and name only: its checks are on the cards (C-4).
        XCTAssertEqual(lines.last, "✓|look|", "the branch passes by its derived name")
        let passedChecks = try await surface.evaluateInSurface(
            "document.querySelectorAll('#ts-run-results .ts-pass').length") as? Int
        XCTAssertEqual(passedChecks, 0, "no passing check is repeated in the column")

        let buttonLabel = try await surface.evaluateInSurface(
            "document.getElementById('ts-run-btn').textContent") as? String
        XCTAssertEqual(buttonLabel, "Run", "the button re-arms when the run ends")
    }

    // MARK: - The derived tier's rows and the span click-through (GH #524 Phase 2)

    /// The REAL committed bundle folds `derived-branch` / `derived-summary`
    /// lines relayed through `runLine` exactly as a run would deliver them,
    /// renders the coverage strip and the derived rows, and a click on a
    /// span link travels the real `testingSurface` bridge to the
    /// `openSource` hook with the file resolved against the story.
    func testDerivedRowsRenderAndASpanClickReachesTheOpenSourceHook() async throws {
        try await boot()
        let project = tmp.appendingPathComponent("proj", isDirectory: true)
        let storyURL = project.appendingPathComponent("mini.story")
        surface.storyFile = storyURL

        var opened: [(URL, Int)] = []
        surface.openSource = { url, line, _ in opened.append((url, line)) }

        // A run's worth of wire lines, the derived tier after the tree's.
        let lines: [String] = [
            #"{"schemaVersion":2,"seq":0,"elapsedMs":0,"type":"run-start","mode":"tree","transcriptCount":1,"seed":42}"#,
            #"{"schemaVersion":2,"seq":1,"elapsedMs":1,"type":"transcript-start","file":"opening-den","index":0}"#,
            #"{"schemaVersion":2,"seq":2,"elapsedMs":2,"type":"command-result","file":"opening-den","line":0,"input":"look","passed":true,"expectedFailure":false,"skipped":false}"#,
            #"{"schemaVersion":2,"seq":3,"elapsedMs":3,"type":"transcript-end","file":"opening-den","status":"passed","passed":1,"failed":0,"expectedFailures":0,"skipped":0,"duration":1}"#,
            #"{"schemaVersion":2,"seq":4,"elapsedMs":4,"type":"derived-branch","label":"vine · on pruning · when seedling","span":{"line":12,"column":1,"endLine":12,"endColumn":2},"status":"passed"}"#,
            #"{"schemaVersion":2,"seq":5,"elapsedMs":5,"type":"derived-branch","label":"Tobias · topic boiler","span":{"file":"npcs/tobias.chord","line":9,"column":1,"endLine":9,"endColumn":2},"status":"failed","failure":"emitted tobias-boiler-reply: not emitted","command":"ask tobias about boiler"}"#,
            #"{"schemaVersion":2,"seq":6,"elapsedMs":6,"type":"derived-branch","label":"boiler · on switching_on","span":{"line":271,"column":1,"endLine":271,"endColumn":2},"status":"skipped","shape":"negation","detail":"the guard already holds"}"#,
            #"{"schemaVersion":2,"seq":7,"elapsedMs":7,"type":"derived-summary","branches":{"declared":3,"exercised":2,"passed":1,"failed":1,"gaps":[{"label":"boiler · on switching_on","status":"skipped","shape":"negation","span":{"line":271,"column":1,"endLine":271,"endColumn":2}}]},"endings":{"declared":2,"reached":1,"unreached":[{"id":"dawn-comes","statement":"lose","line":636,"file":null}],"unnamed":[]},"rooms":{"declared":2,"entered":2,"unentered":[]}}"#,
            #"{"schemaVersion":2,"seq":8,"elapsedMs":8,"type":"run-end","totalPassed":1,"totalFailed":0,"totalExpectedFailures":0,"totalSkipped":0,"totalErrors":0,"totalUnreached":0,"totalDuration":8,"exitCode":1}"#,
        ]
        for line in lines {
            _ = try await surface.evaluateInSurface(
                "window.__sharpeeTestingSurface.runLine(\(jsString(line)));")
        }
        try await waitFor("!!document.querySelector('.ts-run-verdict[data-ts-run-done=\"true\"]')", "the run to close")

        // A section holding a failure opens itself (C-4): the derived rules do;
        // coverage, with none, stays closed until the author opens it.
        let open = try await surface.evaluateInSurface(
            "Array.from(document.querySelectorAll('.ts-run-fold')).map(function (e) { return e.dataset.tsSection + '=' + e.dataset.tsOpen; }).join('|')") as? String
        XCTAssertEqual(open, "derived=true|coverage=false|lens=false", "only the section with a failure is open")
        let derivedSummary = try await surface.evaluateInSurface(
            "document.querySelector('[data-ts-section=\"derived\"] .ts-fold-summary').textContent") as? String
        XCTAssertEqual(derivedSummary, "1 pass · 1 fail · 1 skipped", "rules and SKIPPED counted apart from failing")
        let rulePaths = try await surface.evaluateInSurface(
            "document.querySelector('.ts-derived-ratio').textContent") as? String
        XCTAssertEqual(rulePaths, "2 of 3 rule paths exercised, 1 pass, 1 fail", "the rule-path ratio, once, in the derived section (C-6)")
        _ = try await surface.evaluateInSurface(
            "document.querySelector('[data-ts-section=\"coverage\"] .ts-fold-head').click(); true")
        try await waitFor("!!document.querySelector('.ts-cov-ratio')", "coverage opened")
        let ratios = try await surface.evaluateInSurface(
            "Array.from(document.querySelectorAll('.ts-cov-ratio')).map(function (e) { return e.textContent; }).join('|')") as? String
        XCTAssertEqual(ratios, "1 / 2|2 / 2", "endings, rooms — as the wire carried them")
        let failed = try await surface.evaluateInSurface("""
        Array.from(document.querySelectorAll('.ts-derived-row')).map(function (row) {
          return row.querySelector('.ts-badge').textContent + '|' + row.querySelector('.ts-name').textContent
            + '|' + row.querySelector('.ts-failure').textContent;
        }).join('\\n')
        """) as? String
        XCTAssertEqual(failed, "FAIL|Tobias · topic boiler|✗ emitted tobias-boiler-reply: not emitted",
                       "exactly one open row: the failure, with its claim")
        let shapes = try await surface.evaluateInSurface(
            "Array.from(document.querySelectorAll('.ts-group-head .ts-shape')).map(function (e) { return e.textContent; }).join('|')") as? String
        XCTAssertEqual(shapes, "negation", "the SKIPPED branch groups under its shape")
        let verdict = try await surface.evaluateInSurface(
            "document.querySelector('.ts-verdict-detail').textContent") as? String
        XCTAssertEqual(verdict?.contains("1 rule fails"), true, "the verdict names the failing rule: \(verdict ?? "nil")")

        // Click the failed row's span: an imported file, resolved against the story.
        _ = try await surface.evaluateInSurface(
            "document.querySelector('.ts-derived-row .ts-src').click();")
        for _ in 0..<160 {
            if !opened.isEmpty { break }
            try await Task.sleep(nanoseconds: 50_000_000)
        }
        XCTAssertEqual(opened.count, 1, "one click, one open")
        XCTAssertEqual(opened.first?.0.standardizedFileURL,
                       project.appendingPathComponent("npcs/tobias.chord").standardizedFileURL,
                       "the span's file resolves beside the story")
        XCTAssertEqual(opened.first?.1, 9)

        // Click the unreached ending's span: the story file itself (null file).
        _ = try await surface.evaluateInSurface(
            "document.querySelector('.ts-cov-detail .ts-src').click();")
        for _ in 0..<160 {
            if opened.count >= 2 { break }
            try await Task.sleep(nanoseconds: 50_000_000)
        }
        XCTAssertEqual(opened.count, 2)
        XCTAssertEqual(opened.last?.0.standardizedFileURL, storyURL.standardizedFileURL,
                       "a null file is the story file")
        XCTAssertEqual(opened.last?.1, 636)
    }

    // MARK: - The examinable lens's cards select the phrase (ADR-408 D2, D9, AC-3, AC-6)

    /// Scullery's REAL lens tier, from the REAL process: the Run button spawns
    /// the real devkit CLI on a scratch copy of `test-stories/scullery` (its
    /// story and tree — the repo's copy is never written), the committed
    /// bundle renders the lens section from what the process said, and
    /// activating the whetstone's No-text card travels the real bridge to the
    /// `openSource` hook with the phrase's range. Applying that range in a real
    /// `EditorViewController` selects the text "whetstone" on line 19 (AC-3).
    /// The card's "Write the description" offer opens the whetstone's
    /// declaration line with no range (D10).
    func testRealSculleryRunsWhetstoneCardSelectsThePhraseInTheEditor() async throws {
        try XCTSkipUnless(FileManager.default.fileExists(atPath: TestToolchain.devkitCLI.path),
                          "devkit CLI not built — run `./repokit build`")
        let source = TestToolchain.repoRoot.appendingPathComponent("test-stories/scullery", isDirectory: true)
        let project = tmp.appendingPathComponent("scullery", isDirectory: true)
        try FileManager.default.createDirectory(at: project, withIntermediateDirectories: true)
        for name in ["scullery.story", "scullery.tests"] {
            try FileManager.default.copyItem(at: source.appendingPathComponent(name),
                                             to: project.appendingPathComponent(name))
        }
        let storyURL = project.appendingPathComponent("scullery.story")

        try await boot()
        surface.storyFile = storyURL
        surface.sharpeeExecutableOverride = TestToolchain.devkitCLI
        var opened: [(URL, Int, SourcePhrase?)] = []
        surface.openSource = { url, line, phrase in opened.append((url, line, phrase)) }

        _ = try await surface.evaluateInSurface("document.getElementById('ts-run-btn').click();")
        for _ in 0..<1800 {
            if let done = try? await surface.evaluateInSurface(
                "!!document.querySelector('.ts-run-verdict[data-ts-run-done=\"true\"]')"), done as? Bool == true { break }
            try await Task.sleep(nanoseconds: 100_000_000)
        }

        // The lens section (C-5) is closed with a summary of what to write; open,
        // it leads with the cards to act on: the whetstone's No text, then the
        // two Singular/plural findings, and folds everything else.
        let summary = try await surface.evaluateInSurface(
            "document.querySelector('[data-ts-section=\"lens\"] .ts-fold-summary').textContent") as? String
        XCTAssertEqual(summary, "3 to write", "the closed section says what there is to write")
        _ = try await surface.evaluateInSurface(
            "document.querySelector('[data-ts-section=\"lens\"] .ts-fold-head').click(); true")
        try await waitFor("!!document.querySelector('[data-ts-section=\"lens\"] .ts-lens-card')", "the lens section opened")
        let leading = try await surface.evaluateInSurface("""
        Array.from(document.querySelectorAll('[data-ts-section="lens"] .ts-fold-body > .ts-lens-card')).map(function (c) {
          return c.querySelector('.ts-badge').textContent + '|' + c.querySelector('.ts-name').textContent.split('  ')[0];
        }).join('\\n')
        """) as? String
        XCTAssertEqual(leading, "No text|\"whetstone\"\nSingular/plural|\"bunch\"\nSingular/plural|\"mice\"",
                       "the cards to act on lead, No text first")
        let folded = try await surface.evaluateInSurface(
            "document.querySelectorAll('.ts-lens-fold .ts-lens-card').length") as? Int
        XCTAssertEqual(folded, 0, "the not-answered findings stay folded")
        let badge = try await surface.evaluateInSurface("""
        (function () {
          var card = Array.from(document.querySelectorAll('.ts-lens-card')).find(function (c) {
            return c.querySelector('.ts-name').textContent.indexOf('"whetstone"') === 0;
          });
          if (!card) return null;
          card.click();
          return card.querySelector('.ts-badge').textContent;
        })()
        """) as? String
        XCTAssertEqual(badge, "No text", "the whetstone's card is a No-text finding")
        for _ in 0..<160 {
            if !opened.isEmpty { break }
            try await Task.sleep(nanoseconds: 50_000_000)
        }
        XCTAssertEqual(opened.count, 1, "one activation, one open")
        XCTAssertEqual(opened.first?.0.standardizedFileURL, storyURL.standardizedFileURL)
        XCTAssertEqual(opened.first?.1, 19)
        XCTAssertEqual(opened.first?.2, SourcePhrase(column: 3, length: 9), "the card carries the phrase's range")

        // The range, applied in a real editor, selects the phrase as the author wrote it.
        let editor = EditorViewController()
        _ = editor.view
        let phrase = try XCTUnwrap(opened.first?.2)
        editor.openDocument(at: storyURL, selectingPhraseAt: 19, column: phrase.column, length: phrase.length)
        let selection = try XCTUnwrap(editor.activeSelection)
        let text = try XCTUnwrap(editor.currentText(at: storyURL)) as NSString
        XCTAssertEqual(text.substring(with: selection), "whetstone", "AC-3: the card selects the phrase")

        // The description offer opens the whetstone's declaration, line only (D10).
        _ = try await surface.evaluateInSurface("""
        (function () {
          var card = Array.from(document.querySelectorAll('.ts-lens-card')).find(function (c) {
            return c.querySelector('.ts-name').textContent.indexOf('"whetstone"') === 0;
          });
          card.querySelector('.ts-lens-offer .ts-lens-action').click();
        })()
        """)
        for _ in 0..<160 {
            if opened.count >= 2 { break }
            try await Task.sleep(nanoseconds: 50_000_000)
        }
        XCTAssertEqual(opened.count, 2, "the offer is its own open, not the card's")
        // The declaration moved 35 → 34 when its aka joined the create line (ADR-410).
        XCTAssertEqual(opened.last?.1, 34)
        XCTAssertNil(opened.last?.2, "the offer opens a line, never a range")

        // ADR-409 D7.4 and AC-12 on the real page, the real bridge and a real editor:
        // the mouse's card offers `Write \`singular of mice\``; pressing it posts the edit,
        // which reaches the host's `applyFix` with the story file; the real editor
        // applies it; and a second real Run's lens no longer reports it.
        // The window's own routing (`routeFixes(to:)`, what MainWindow calls), into a real editor.
        surface.routeFixes(to: editor)
        let label = try await surface.evaluateInSurface("""
        (function () {
          var card = Array.from(document.querySelectorAll('.ts-lens-card')).find(function (c) {
            return c.querySelector('.ts-name').textContent.indexOf('"mice"') === 0;
          });
          if (!card) return null;
          var button = card.querySelector('.ts-lens-offer .ts-lens-action');
          button.click();
          return button.textContent;
        })()
        """) as? String
        XCTAssertEqual(label, "Write `singular of mice`")
        var edited = ""
        for _ in 0..<160 {
            edited = editor.currentText(at: storyURL) ?? ""
            if edited.components(separatedBy: "\n").count > 44, edited.components(separatedBy: "\n")[44] == "  a thing, singular of mice" { break }
            try await Task.sleep(nanoseconds: 50_000_000)
        }
        XCTAssertEqual(edited.components(separatedBy: "\n")[44], "  a thing, singular of mice",
                       "the post reached the editor through the window's routing and changed line 45")
        XCTAssertEqual(opened.count, 2, "the edit's button opens nothing of its own")
        try edited.write(to: storyURL, atomically: true, encoding: .utf8)

        _ = try await surface.evaluateInSurface("document.getElementById('ts-run-btn').click();")
        try await waitFor("document.getElementById('ts-run-btn').disabled", "the second run started")
        for _ in 0..<1800 {
            if let done = try? await surface.evaluateInSurface(
                "!document.getElementById('ts-run-btn').disabled && !!document.querySelector('.ts-run-verdict[data-ts-run-done=\"true\"]')"),
               done as? Bool == true { break }
            try await Task.sleep(nanoseconds: 100_000_000)
        }
        let after = try await surface.evaluateInSurface("""
        Array.from(document.querySelectorAll('[data-ts-section="lens"] .ts-fold-body > .ts-lens-card')).map(function (c) {
          return c.querySelector('.ts-name').textContent.split('  ')[0];
        }).join('|')
        """) as? String
        XCTAssertEqual(after, "\"whetstone\"|\"bunch\"", "AC-12: the applied edit clears the mice finding on the next run")
    }

    /// The `applyFix` post's reader (ADR-409 D7.4): one file's edit reads, keeping the file
    /// its spans name (an empty name is the story file); no edits, edits naming two files,
    /// and a body that is not a fix read as nothing.
    func testReadApplyFixTakesOneFilesEditAndRefusesTheRest() {
        func edit(_ file: String?) -> [String: Any] {
            var span: [String: Any] = ["line": 2, "column": 30, "endLine": 2, "endColumn": 30]
            if let file { span["file"] = file }
            return ["span": span, "text": ", bunch"]
        }
        let story = TestingSurfaceViewController.readApplyFix(["label": "Add `bunch` to aka", "edits": [edit(nil)]])
        XCTAssertEqual(story?.fix.label, "Add `bunch` to aka")
        XCTAssertNil(story?.file ?? nil, "no file is the story file")
        XCTAssertEqual(TestingSurfaceViewController.readApplyFix(["label": "l", "edits": [edit("larder.chord")]])?.file, "larder.chord")
        XCTAssertNotNil(TestingSurfaceViewController.readApplyFix(["label": "l", "edits": [edit("")]]))
        XCTAssertNil(TestingSurfaceViewController.readApplyFix(["label": "l", "edits": [edit("")]])?.file ?? nil,
                     "an empty file name is the story file")
        XCTAssertNil(TestingSurfaceViewController.readApplyFix(["label": "l", "edits": [[String: Any]]()]))
        XCTAssertNil(TestingSurfaceViewController.readApplyFix(["label": "l", "edits": [edit("a.chord"), edit("b.chord")]]))
        XCTAssertNil(TestingSurfaceViewController.readApplyFix(["edits": [edit(nil)]]))
        XCTAssertNil(TestingSurfaceViewController.readApplyFix("not a fix"))
    }

    /// The editor applies a lens card's edit (ADR-409 D7.4) on scullery's real text: the
    /// insert-shaped `bunch` edit appends to the onions' create line, and an edit whose span
    /// no longer fits the buffer changes nothing and says so.
    func testApplyEditAppendsAnInsertAndRefusesAStaleSpanWithTheBufferUnchanged() throws {
        let storyURL = tmp.appendingPathComponent("scullery.story")
        try FileManager.default.copyItem(
            at: TestToolchain.repoRoot.appendingPathComponent("test-stories/scullery/scullery.story"), to: storyURL)
        let editor = EditorViewController()
        _ = editor.view
        let original = try String(contentsOf: storyURL, encoding: .utf8)
        XCTAssertEqual(original.components(separatedBy: "\n")[49], "create the onions aka bunches")

        let stale = ComposeFix(label: "Write `singular of mice`", edits: [
            ComposeFixEdit(span: DiagnosticSpan(file: nil, line: 900, column: 12, endLine: 900, endColumn: 20), text: "singular of mice")])
        XCTAssertFalse(editor.applyEdit(stale, to: storyURL), "a span past the buffer is refused")
        XCTAssertEqual(editor.currentText(at: storyURL), original, "and the buffer is unchanged")

        let bunch = ComposeFix(label: "Add `bunch` to aka", edits: [
            ComposeFixEdit(span: DiagnosticSpan(file: nil, line: 50, column: 30, endLine: 50, endColumn: 30), text: ", bunch")])
        XCTAssertTrue(editor.applyEdit(bunch, to: storyURL))
        let edited = try XCTUnwrap(editor.currentText(at: storyURL))
        XCTAssertEqual(edited.components(separatedBy: "\n")[49], "create the onions aka bunches, bunch")
    }

    /// AC-6 and the reader's edges: a request with only a line — or a malformed
    /// range — reads as line-only; applied in a real editor, a line-only open selects
    /// that line and nothing wider; a range that no longer fits the buffer falls
    /// back to the line.
    func testALineOnlyRequestSelectsTheLineAndNothingWider() throws {
        XCTAssertNil(SourcePhrase.read(from: ["file": NSNull(), "line": 19]))
        XCTAssertNil(SourcePhrase.read(from: ["line": 19, "column": 3]))
        XCTAssertNil(SourcePhrase.read(from: ["line": 19, "column": 0, "length": 9]))
        XCTAssertNil(SourcePhrase.read(from: ["line": 19, "column": 3, "length": "9"]))
        XCTAssertEqual(SourcePhrase.read(from: ["line": 19, "column": 3, "length": 9]), SourcePhrase(column: 3, length: 9))

        let storyURL = tmp.appendingPathComponent("scullery.story")
        try FileManager.default.copyItem(
            at: TestToolchain.repoRoot.appendingPathComponent("test-stories/scullery/scullery.story"), to: storyURL)
        let editor = EditorViewController()
        _ = editor.view
        let line19 = "  whetstone lies on the drainboard."

        editor.openDocument(at: storyURL, line: 19, column: 1)
        var text = try XCTUnwrap(editor.currentText(at: storyURL)) as NSString
        XCTAssertEqual(text.substring(with: try XCTUnwrap(editor.activeSelection)), line19,
                       "AC-6: the line, its break excluded, nothing wider")

        // A range past the line's end (the author shortened the line since the run).
        editor.openDocument(at: storyURL, selectingPhraseAt: 19, column: 80, length: 9)
        text = try XCTUnwrap(editor.currentText(at: storyURL)) as NSString
        XCTAssertEqual(text.substring(with: try XCTUnwrap(editor.activeSelection)), line19, "a stale range falls back to the line")

        // The pure range: a wrapped phrase counts its break; past the buffer is nil.
        let wrapped = "the brass\nlamp is here"
        let range = try XCTUnwrap(EditorViewController.phraseRange(line: 1, column: 5, length: 10, in: wrapped))
        XCTAssertEqual((wrapped as NSString).substring(with: range), "brass\nlamp")
        XCTAssertNil(EditorViewController.phraseRange(line: 2, column: 1, length: 40, in: wrapped))
        XCTAssertNil(EditorViewController.phraseRange(line: 3, column: 1, length: 1, in: wrapped))
    }

    /// The resolver alone: nil without a story, the story for nil or empty,
    /// beside the story for a relative file, as given for an absolute one.
    func testSourceURLResolvesAgainstTheStoryFile() {
        let surface = TestingSurfaceViewController(
            sessionStore: TestingSessionStore(fileURL: sidecarURL))
        XCTAssertNil(surface.sourceURL(file: "a.chord"), "no story wired → nothing to open")

        let story = URL(fileURLWithPath: "/tmp/proj/mini.story")
        surface.storyFile = story
        XCTAssertEqual(surface.sourceURL(file: nil), story)
        XCTAssertEqual(surface.sourceURL(file: ""), story)
        XCTAssertEqual(surface.sourceURL(file: "npcs/tobias.chord")?.path, "/tmp/proj/npcs/tobias.chord")
        XCTAssertEqual(surface.sourceURL(file: "/elsewhere/x.chord")?.path, "/elsewhere/x.chord")
    }

    /// Fernhill's REAL derived tier, from the REAL process: the Run button
    /// spawns the real devkit CLI on a temp copy of `branch-stories/fernhill`
    /// (its story, tree document and sidecars — the repo's copy is never
    /// written), the Swift TestRunner relays every line unexamined, and the
    /// committed bundle renders the three ratios, the derived rules section
    /// and the span links from what the process said — the rendering claim
    /// the synthetic-lines test above cannot make. Numbers are checked for
    /// consistency with each other, not pinned: the story's rule count is
    /// the story's business.
    func testRunButtonOnRealFernhillRendersTheDerivedTierFromTheRealProcess() async throws {
        try XCTSkipUnless(FileManager.default.fileExists(atPath: TestToolchain.devkitCLI.path),
                          "devkit CLI not built — run `./repokit build`")
        let source = TestToolchain.repoRoot.appendingPathComponent("branch-stories/fernhill", isDirectory: true)
        try XCTSkipUnless(FileManager.default.fileExists(atPath: source.appendingPathComponent("fernhill.tests").path),
                          "branch-stories/fernhill has no test tree")
        // A scratch COPY of the story and its tree — the run never touches the
        // real story's directory (#497).
        let project = tmp.appendingPathComponent("fernhill", isDirectory: true)
        try FileManager.default.createDirectory(at: project, withIntermediateDirectories: true)
        // The claims fragment rides along: the manifest names it, and since
        // ADR-367 D5 the CLI compiles it before the tree runs — a copy without
        // it exits 2 before any row (session ca314d).
        for name in ["fernhill.story", "fernhill.tests", "fernhill.claims.chord", "fernhill.config.json",
                     "fernhill.world-ignore.json", "fernhill.recipe.json"] {
            let file = source.appendingPathComponent(name)
            if FileManager.default.fileExists(atPath: file.path) {
                try FileManager.default.copyItem(at: file, to: project.appendingPathComponent(name))
            }
        }

        try await boot()
        surface.storyFile = project.appendingPathComponent("fernhill.story")
        surface.sharpeeExecutableOverride = TestToolchain.devkitCLI
        var opened: [(URL, Int)] = []
        surface.openSource = { url, line, _ in opened.append((url, line)) }

        _ = try await surface.evaluateInSurface(
            "document.getElementById('ts-run-btn').click();")
        for _ in 0..<1800 {
            if let done = try? await surface.evaluateInSurface(
                "!!document.querySelector('.ts-run-verdict[data-ts-run-done=\"true\"]')"), done as? Bool == true { break }
            try await Task.sleep(nanoseconds: 100_000_000)
        }

        // The sections, in the approved mock's order (C-4), each closed while
        // it holds no failure; opened here to read them.
        let sections = try await surface.evaluateInSurface(
            "Array.from(document.querySelectorAll('.ts-fold-title')).map(function (e) { return e.textContent; }).join('|')") as? String
        XCTAssertEqual(sections, "claims|derived rules|coverage|lens", "the sections and their order; got: \(sections ?? "nil")")
        _ = try await surface.evaluateInSurface("""
        ['derived', 'coverage'].forEach(function (key) {
          var fold = document.querySelector('[data-ts-section="' + key + '"]');
          if (fold && fold.dataset.tsOpen !== 'true') fold.querySelector('.ts-fold-head').click();
        }); true
        """)
        try await waitFor("!!document.querySelector('.ts-cov-ratio') && !!document.querySelector('.ts-derived-ratio')", "derived and coverage opened")

        // Two coverage ratios, each `n / m` with n ≤ m; the rule-path ratio is
        // the derived section's, once (finding C-6).
        let ratios = try await surface.evaluateInSurface(
            "Array.from(document.querySelectorAll('.ts-cov-ratio')).map(function (e) { return e.textContent; }).join('|')") as? String
        let parts = (ratios ?? "").split(separator: "|").map(String.init)
        XCTAssertEqual(parts.count, 2, "endings, rooms; got: \(ratios ?? "nil")")
        for part in parts {
            let numbers = part.split(separator: "/").compactMap { Int($0.trimmingCharacters(in: .whitespaces)) }
            XCTAssertEqual(numbers.count, 2, "a ratio is `n / m`; got: \(part)")
            if numbers.count == 2 { XCTAssertLessThanOrEqual(numbers[0], numbers[1], part) }
        }
        let rulePaths = try await surface.evaluateInSurface(
            "document.querySelector('.ts-derived-ratio').textContent") as? String ?? ""
        let declaredMatch = rulePaths.split(separator: " ").map(String.init)
        let branchesDeclared = declaredMatch.count > 2 ? Int(declaredMatch[2]) ?? -1 : -1
        XCTAssertGreaterThan(branchesDeclared, 0, "fernhill declares rules: \(rulePaths)")
        let accounted = try await surface.evaluateInSurface("""
        (function () {
          var open = document.querySelectorAll('.ts-derived-row').length;
          var grouped = 0;
          document.querySelectorAll('.ts-group-head .ts-count').forEach(function (e) {
            var n = parseInt(e.textContent, 10); if (!isNaN(n)) grouped += n;
          });
          return open + grouped;
        })()
        """) as? Int
        XCTAssertEqual(accounted, branchesDeclared, "failures open + passes by subject + SKIPPED by shape = declared")
        let verdict = try await surface.evaluateInSurface(
            "document.querySelector('.ts-verdict-text').textContent") as? String
        // The harness's own boot line never runs, so the verdict counts fernhill's
        // 11 passing lines of 12 and names none failing.
        XCTAssertEqual(verdict, "11 of 12 lines pass", "fernhill's lines pass and the boot line did not run; got: \(verdict ?? "nil")")

        // A span link from the real wire opens the real story copy.
        let clicked = try await surface.evaluateInSurface(
            "(function () { var a = document.querySelector('#ts-run-results .ts-src'); if (!a) return null; a.click(); return a.textContent; })()") as? String
        XCTAssertNotNil(clicked, "the real run carries at least one span")
        for _ in 0..<160 {
            if !opened.isEmpty { break }
            try await Task.sleep(nanoseconds: 50_000_000)
        }
        XCTAssertEqual(opened.count, 1)
        XCTAssertEqual(opened.first?.0.deletingLastPathComponent().standardizedFileURL,
                       project.standardizedFileURL, "the span resolves inside the story copy")
        XCTAssertGreaterThan(opened.first?.1 ?? 0, 0)
    }

    /// The claims section's words are the CLI report's (ADR-365 D6, ADR-367
    /// D6), on the REAL process: the Run button spawns the real devkit CLI on a
    /// scratch copy of devkit's claims-tier fixture whose fragment declares a
    /// claim a line reaches, a claim nothing can reach, and a claim the walk
    /// reaches whose lock does not hold at its card. The header is the
    /// report's ratio line (`claimsRatioLine`), the counts are the summary's,
    /// and each row carries the report's verdict word — the tab writes none of
    /// these itself. The expected strings are the ones the CLI printed on
    /// stderr for this same project (measured 2026-10-22).
    func testClaimsSectionShowsTheReportsRatioForHeldBrokenAndUnprovenClaims() async throws {
        try XCTSkipUnless(FileManager.default.fileExists(atPath: TestToolchain.devkitCLI.path),
                          "devkit CLI not built — run `./repokit build`")
        let source = TestToolchain.repoRoot.appendingPathComponent("packages/devkit/tests/fixtures/claims-tier", isDirectory: true)
        let project = tmp.appendingPathComponent("claims-tier", isDirectory: true)
        try FileManager.default.copyItem(at: source, to: project)
        try """
        claims
          needs rooms: the Hall, the Landing
          needs things: the note
          needs verbs: read

          claim the note has been read
            the note is read

          claim the note reaches the Landing
            the note is in the Landing

          claim the player is in the Landing
            the player is in the Landing
        end claims

        """.write(to: project.appendingPathComponent("claims-tier.claims.chord"), atomically: true, encoding: .utf8)
        // One typed card: `read note` reaches the first claim, and the third
        // claim is locked there while the player is still in the Hall.
        try """
        {
          "cards": [
            {
              "assertions": {
                "states": [
                  "the note is pinned"
                ]
              },
              "id": "r7t3p9ax",
              "type": "opening"
            },
            {
              "assertions": {
                "states": [
                  "the note is pinned"
                ]
              },
              "command": "read note",
              "id": "q5w8e2rt",
              "locks": [
                "the player is in the Landing"
              ],
              "type": "turn"
            }
          ],
          "id": "k2m8w1cl"
        }

        """.write(to: project.appendingPathComponent("claims-tier.tests/k2m8w1cl.json"), atomically: true, encoding: .utf8)

        try await boot()
        surface.storyFile = project.appendingPathComponent("claims-tier.story")
        surface.sharpeeExecutableOverride = TestToolchain.devkitCLI

        _ = try await surface.evaluateInSurface(
            "document.getElementById('ts-run-btn').click();")
        for _ in 0..<1800 {
            if let done = try? await surface.evaluateInSurface(
                "!!document.querySelector('.ts-run-verdict[data-ts-run-done=\"true\"]')"), done as? Bool == true { break }
            try await Task.sleep(nanoseconds: 100_000_000)
        }

        // The section's summary is the report's ratio line after its `claims:`
        // (C-4), and a broken lock opens the section by itself.
        let header = try await surface.evaluateInSurface("""
        (function () {
          var fold = document.querySelector('[data-ts-section="claims"]');
          return fold ? fold.querySelector('.ts-fold-title').textContent + '|' + fold.querySelector('.ts-fold-summary').textContent + '|' + fold.dataset.tsOpen : null;
        })()
        """) as? String
        XCTAssertEqual(header, "claims|2 of 3 held, 1 unproven (seed 7)|true", "the summary is the report's ratio line, and the section is open")

        let rows = try await surface.evaluateInSurface("""
        Array.from(document.querySelectorAll('.ts-claim-row')).map(function (row) {
          return row.querySelector('.ts-name').textContent + '=' + row.querySelector('.ts-badge').textContent;
        }).join('|')
        """) as? String
        XCTAssertEqual(rows, "the note has been read=HELD|the note reaches the Landing=UNPROVEN|the player is in the Landing=HELD")

        let broken = try await surface.evaluateInSurface("""
        Array.from(document.querySelectorAll('.ts-claim-lock.ts-broken')).map(function (e) { return e.textContent; }).join('|')
        """) as? String
        XCTAssertEqual(broken,
                       "lock \"the player is in the Landing\" at line \"main line\" at turn 1 — NOT held there: the player is in the Hall",
                       "the broken lock's line is the report's, and it is the only broken one")
    }

    /// The lock gesture's host seam (ADR-367 D7, AC-6), on the REAL process:
    /// the page posts `{lock:{args}}` with the `sharpee claim` arguments it
    /// wrote, the Swift host spawns the real devkit CLI on a scratch copy of
    /// fernhill through its own `startLock`, and hands the one object back
    /// through `lockResult`. Step one asks for the offer at a turn; step two
    /// writes a lock fragment-only, and the fragment on disk carries it while
    /// the tree is untouched — the page is the tree's writer. The page-side
    /// gesture (Lock… → picker → sheet → pin) is the web bundle's own
    /// real-path test; this is the host's half of the one path.
    func testLockPostsSpawnTheRealClaimCommandAndHandBackItsObject() async throws {
        try XCTSkipUnless(FileManager.default.fileExists(atPath: TestToolchain.devkitCLI.path),
                          "devkit CLI not built — run `./repokit build`")
        let source = TestToolchain.repoRoot.appendingPathComponent("branch-stories/fernhill", isDirectory: true)
        try XCTSkipUnless(FileManager.default.fileExists(atPath: source.appendingPathComponent("fernhill.tests").path),
                          "branch-stories/fernhill has no test tree")
        let project = tmp.appendingPathComponent("fernhill-lock", isDirectory: true)
        try FileManager.default.createDirectory(at: project, withIntermediateDirectories: true)
        for name in ["fernhill.story", "fernhill.tests", "fernhill.claims.chord", "fernhill.config.json",
                     "fernhill.world-ignore.json", "fernhill.recipe.json"] {
            let file = source.appendingPathComponent(name)
            if FileManager.default.fileExists(atPath: file.path) {
                try FileManager.default.copyItem(at: file, to: project.appendingPathComponent(name))
            }
        }
        let treeBefore = try FileManager.default.contentsOfDirectory(atPath: project.appendingPathComponent("fernhill.tests").path)
            .sorted()
            .map { try Data(contentsOf: project.appendingPathComponent("fernhill.tests").appendingPathComponent($0)) }

        try await boot()
        surface.storyFile = project.appendingPathComponent("fernhill.story")
        surface.sharpeeExecutableOverride = TestToolchain.devkitCLI
        surface.saveDocuments = { true }

        // Capture what the host hands back, in place of the page's own entry.
        // `; true` — a function is not a result WebKit can return.
        _ = try await surface.evaluateInSurface("""
        window.lockProbe = [];
        window.__sharpeeTestingSurface.lockResult = function (text) { window.lockProbe.push(text); }; true
        """)
        func postLock(_ args: [String]) async throws -> [String: Any] {
            let count = (try await surface.evaluateInSurface("window.lockProbe.length") as? Int) ?? 0
            let argsJSON = String(data: try JSONSerialization.data(withJSONObject: args), encoding: .utf8)!
            _ = try await surface.evaluateInSurface(
                "window.webkit.messageHandlers.testingSurface.postMessage(JSON.stringify({ lock: { args: \(argsJSON) } })); true")
            for _ in 0..<600 {
                if let now = try? await surface.evaluateInSurface("window.lockProbe.length") as? Int, now > count { break }
                try await Task.sleep(nanoseconds: 100_000_000)
            }
            let text = try await surface.evaluateInSurface("window.lockProbe[window.lockProbe.length - 1]") as? String
            XCTAssertNotNil(text, "the host handed nothing back")
            let object = try JSONSerialization.jsonObject(with: Data((text ?? "{}").utf8)) as? [String: Any]
            return object ?? [:]
        }

        // Step one: the offer at turn 2 of the main line.
        let offer = try await postLock(["claim", "weefpbmr", "--at", "2", "--json"])
        XCTAssertEqual(offer["kind"] as? String, "offer", "got: \(offer)")
        XCTAssertEqual(offer["turn"] as? Int, 2)
        XCTAssertNotNil(offer["cardId"] as? String)
        let facts = offer["offer"] as? [String] ?? []
        XCTAssertTrue(facts.contains("the player is in the Gravel Drive"), "got: \(facts)")

        // Step two: the write, fragment only, with the sheet's lists (things emptied), under a
        // name the fragment does not declare yet.
        let written = try await postLock(["claim", "weefpbmr", "the player is in the Gravel Drive", "--at", "2", "--json",
                                          "--name", "lock probe", "--rooms", "the Iron Gates, the Gravel Drive",
                                          "--things", "", "--verbs", "", "--fragment-only"])
        XCTAssertEqual(written["kind"] as? String, "written", "got: \(written)")
        XCTAssertEqual(written["pinned"] as? Bool, false)
        XCTAssertEqual(written["created"] as? Bool, false)
        let fragment = try String(contentsOf: project.appendingPathComponent("fernhill.claims.chord"), encoding: .utf8)
        XCTAssertTrue(fragment.contains("\n  claim lock probe\n    the player is in the Gravel Drive\n    needs rooms: the Iron Gates, the Gravel Drive\nend claims\n"),
                      "the lock's block is appended before `end claims`; got tail: \(fragment.suffix(240))")
        let treeAfter = try FileManager.default.contentsOfDirectory(atPath: project.appendingPathComponent("fernhill.tests").path)
            .sorted()
            .map { try Data(contentsOf: project.appendingPathComponent("fernhill.tests").appendingPathComponent($0)) }
        XCTAssertEqual(treeAfter, treeBefore, "fragment-only touches no tree file")

        // A refused step comes back as an error object the page can say.
        let refused = try await postLock(["claim", "nowhere0", "--at", "1", "--json"])
        XCTAssertEqual(refused["kind"] as? String, "error", "got: \(refused)")
        XCTAssertTrue((refused["message"] as? String ?? "").contains("nowhere0"))
    }

    /// T-3 (GH #782): a lock step that never answers is stopped at the
    /// deadline and named in the tab, instead of leaving it waiting.
    ///
    /// STUB JUSTIFICATION (rule 13a): the step is a node script that records
    /// its pid and never exits — a stand-in for a hung `sharpee claim`. The
    /// hang does not reproduce on the real CLI today (lodge with `put`,
    /// 2026-11-28), and this test is about the host's deadline, not the claim
    /// walk. The real CLI on this same `startLock` path is
    /// `testLockPostsSpawnTheRealClaimCommandAndHandBackItsObject` above.
    func testALockStepThatNeverAnswersIsStoppedAndNamed() async throws {
        let pidFile = tmp.appendingPathComponent("hung-claim.pid")
        let hung = tmp.appendingPathComponent("hung-claim.js")
        try """
        require('fs').writeFileSync(\(jsString(pidFile.path)), String(process.pid));
        setInterval(function () {}, 1000);
        """.write(to: hung, atomically: true, encoding: .utf8)
        let story = tmp.appendingPathComponent("probe.story")
        try "story \"probe\"\n".write(to: story, atomically: true, encoding: .utf8)

        try await boot()
        surface.storyFile = story
        surface.sharpeeExecutableOverride = hung
        surface.saveDocuments = { true }
        surface.lockTimeout = 1
        _ = try await surface.evaluateInSurface("""
        window.lockProbe = [];
        window.__sharpeeTestingSurface.lockResult = function (text) { window.lockProbe.push(text); }; true
        """)

        surface.startLock(arguments: ["claim", "line0001", "--at", "1", "--json"])
        XCTAssertTrue(surface.isLockRunning, "precondition: the step is running")
        try await waitFor("window.lockProbe.length > 0", "the timed-out step's hand-back")

        let text = try await surface.evaluateInSurface("window.lockProbe[0]") as? String
        let object = try JSONSerialization.jsonObject(with: Data((text ?? "{}").utf8)) as? [String: Any]
        XCTAssertEqual(object?["kind"] as? String, "error")
        XCTAssertEqual(object?["message"] as? String, TestingSurfaceViewController.lockTimedOutMessage(1))
        XCTAssertFalse(surface.isLockRunning, "the runner is free for the next step")
        let pid = try XCTUnwrap(Int32(String(contentsOf: pidFile, encoding: .utf8)))
        XCTAssertNotEqual(kill(pid, 0), 0, "the hung process is gone, not orphaned")
    }

    // MARK: - The real client (rule 13a: no stand-ins anywhere on this path)

    /// Fernhill's REAL devkit-built bundle: the actual `index-testing.html`
    /// the browser build emits, the actual `game.js` engine booting at the
    /// pinned seed, real turn records over the real bridge — the surface's
    /// cards and DOCUMENT built from a genuine play session. Skips (never
    /// fakes) when the bundle hasn't been built: `cd branch-stories/fernhill
    /// && node ../../packages/devkit/dist/cli.js build fernhill.story
    /// --browser`.
    func testRealFernhillPlaysBranchesAndWritesTheDocumentOnTheRealEngine() async throws {
        let repoRoot = URL(fileURLWithPath: #filePath)
            .deletingLastPathComponent()  // SharpeeIDETests
            .deletingLastPathComponent()  // ide
            .deletingLastPathComponent()  // tools
            .deletingLastPathComponent()  // repo root
        let fernhill = repoRoot.appendingPathComponent(
            "branch-stories/fernhill/dist/web/fernhill", isDirectory: true)
        try XCTSkipUnless(
            FileManager.default.fileExists(
                atPath: fernhill.appendingPathComponent("index-testing.html").path),
            "fernhill's browser bundle (with the testing page) is not built")

        surface = TestingSurfaceViewController(
            sessionStore: TestingSessionStore(fileURL: sidecarURL))
        _ = surface.view
        // The tree writes into the TEST's temp dir — never the repo.
        documentURL = tmp.appendingPathComponent("fernhill.tests", isDirectory: true)
        surface.testTreeURL = documentURL
        surface.load(bundleDirectory: fernhill)
        XCTAssertTrue(surface.isLoaded)

        // The real engine boots and its first record becomes the one opening
        // card: prologue, banner and first room together.
        for _ in 0..<300 {
            if let n = try? await surface.evaluateInSurface(
                "document.querySelectorAll('#ts-cards .ts-turn').length"),
               (n as? Int ?? 0) >= 1 { break }
            try await Task.sleep(nanoseconds: 100_000_000)
        }
        let openingText = try await surface.evaluateInSurface(
            "(document.querySelector('[data-ts-ordinal=\"0\"]') || {textContent:''}).textContent"
        ) as? String
        XCTAssertTrue(openingText?.contains("The Folly at Fernhill") == true,
                      "the opening card must carry the banner title; got: \(openingText ?? "nil")")

        // Three real norths: Gates → Drive → Court → Hall.
        try await type("north")
        try await type("north")
        try await type("north")
        try await waitFor("""
        (function () {
          var card = document.querySelector('[data-ts-ordinal="4"] .ts-prose');
          return !!card && card.textContent.indexOf('Entrance Hall') !== -1;
        })()
        """, "the real walk reaching the Entrance Hall")

        // Branch… FROM turn 3 (the Fountain Court): fernhill's real map goes
        // east to the Boiler Shed. The driver restarts the REAL engine,
        // replays the prefix, and plays the alternate live.
        try await clickAction(3, "Branch…")
        try await commitActionPrompt(3, "east")
        var landed = false
        for _ in 0..<300 {
            if let ok = try? await surface.evaluateInSurface("""
            (function () {
              var cards = document.querySelectorAll('#ts-cards .ts-turn:not(.ts-branch-point)');
              for (var i = 0; i < cards.length; i++) {
                if (cards[i].style.display !== 'none' &&
                    cards[i].textContent.indexOf('Boiler Shed') !== -1) return true;
              }
              return false;
            })()
            """), ok as? Bool == true { landed = true; break }
            try await Task.sleep(nanoseconds: 100_000_000)
        }
        XCTAssertTrue(landed, "the real branch's alternate must land as an ordinary feed turn")

        // Exactly one coherent lineage, chips named by branch-tester's lineNamesOf.
        let coherent = try await surface.evaluateInSurface("""
        (function () {
          var chips = document.querySelectorAll('.ts-branch-chip');
          return document.querySelector('[data-ts-ordinal="4"]').style.display === 'none' &&
                 document.querySelector('[data-ts-ordinal="2"]').style.display !== 'none' &&
                 chips.length === 2 &&
                 chips[0].textContent.indexOf('main line') !== -1 &&
                 chips[1].querySelector('.ts-chip-title').textContent === 'east';
        })()
        """)
        XCTAssertEqual(coherent as? Bool, true)

        // The TREE recorded the real session: the opening and three norths, the
        // branch on the second north (its own segment file), the pinned seed.
        try await waitForDocument("the real session with its branch") { object in
            let cards = (object["cards"] as? [[String: Any]]) ?? []
            return cards.count == 4 && cards[2]["branches"] != nil
        }
        let object = try documentJSON()
        XCTAssertEqual(object["story"] as? String, "fernhill")
        XCTAssertEqual(object["seed"] as? Int, 42)
        let cards = try XCTUnwrap(object["cards"] as? [[String: Any]])
        XCTAssertEqual(cards.map { $0["command"] as? String },
                       [nil, "north", "north", "north"])
        let branches = try XCTUnwrap(cards[2]["branches"] as? [[String: Any]])
        let branchCards = try XCTUnwrap(branches.first?["cards"] as? [[String: Any]])
        XCTAssertEqual(branchCards.map { $0["command"] as? String }, ["east"])
        let branchId = try XCTUnwrap(branches.first?["id"] as? String)
        XCTAssertTrue(FileManager.default.fileExists(
            atPath: documentURL.appendingPathComponent("\(branchId).json").path),
            "the branch is a segment file of its own (ADR-355 D2)")

        // The OPENING's recorded claims persisted from the real boot flush
        // (David 2026-08-10 — the fresh-start regression: they were only
        // written on creation and lost on replay). fernhill's banner title
        // must be among them.
        let openingAssertions = try XCTUnwrap(cards[0]["assertions"] as? [String: Any],
                                              "the opening card carries its recorded claims")
        let openingChannels = try XCTUnwrap(openingAssertions["channels"] as? [[String: Any]])
        XCTAssertTrue(openingChannels.contains {
            $0["id"] as? String == "info.title"
                && $0["is"] as? String == "The Folly at Fernhill"
        }, "the recorded info.title claim rides the opening card; got: \(openingChannels)")
    }

    // MARK: - Placeholder states

    func testABundleWithoutTheTestingPageNamesTheFix() async throws {
        let bare = tmp.appendingPathComponent("dist/web/bare", isDirectory: true)
        try FileManager.default.createDirectory(at: bare, withIntermediateDirectories: true)
        try Data("<html></html>".utf8).write(to: bare.appendingPathComponent("index.html"))
        surface = TestingSurfaceViewController(
            sessionStore: TestingSessionStore(fileURL: sidecarURL))
        _ = surface.view
        surface.load(bundleDirectory: bare)
        XCTAssertFalse(surface.isLoaded,
                       "a pre-ADR-306 bundle has no testing page — the surface must not load index.html")
    }

    // MARK: - ADR-357 D11: a result goes stale, it never vanishes

    /// A small story and its canonical tree document under `tmp/proj`: a
    /// main line whose `take lamp` claim fails, and a passing branch off it.
    private func writeMiniProject() throws -> (story: URL, tree: URL) {
        let project = tmp.appendingPathComponent("proj", isDirectory: true)
        try FileManager.default.createDirectory(at: project, withIntermediateDirectories: true)
        let story = """
        story
          title: Mini
          authors:
            T
          id: mini
          story-version: 0.0.1
          ifid: CF7091CC-6182-43A4-8FE0-516273849FA0

        create the Den
          a room

          A small square den.

        create the brass lamp
          a thing, singular
          in the Den

          It gleams dully.

        create Alex
          a person
          playable
          starts in the Den

          You.

        before the game starts
          change the player to Alex
        end before

        """
        let storyURL = project.appendingPathComponent("mini.story")
        try Data(story.utf8).write(to: storyURL)
        let tree = project.appendingPathComponent("mini.tests", isDirectory: true)
        try FileManager.default.createDirectory(at: tree, withIntermediateDirectories: true)
        try Data("""
        {
          "seed": 42,
          "story": "mini",
          "version": 3
        }

        """.utf8).write(to: tree.appendingPathComponent("manifest.json"))
        try Data("""
        {
          "cards": [
            {
              "assertions": {
                "contains": [
                  "A small square den"
                ]
              },
              "id": "card0001",
              "type": "opening"
            },
            {
              "assertions": {
                "contains": [
                  "no such text anywhere"
                ]
              },
              "command": "take lamp",
              "id": "card0003",
              "type": "turn"
            }
          ],
          "id": "root0000"
        }

        """.utf8).write(to: tree.appendingPathComponent("root0000.json"))
        try Data("""
        {
          "cards": [
            {
              "assertions": {
                "contains": [
                  "A small square den"
                ]
              },
              "command": "look",
              "id": "card0004",
              "type": "turn"
            }
          ],
          "id": "branch01",
          "ordinal": 1,
          "parent": "root0000"
        }

        """.utf8).write(to: tree.appendingPathComponent("branch01.json"))
        return (storyURL, tree)
    }

    /// What the run column and the outline say about staleness right now.
    private func stalenessProbe() async throws -> [String: Any] {
        let json = try await surface.evaluateInSurface("""
        (function () {
          var rows = Array.from(document.querySelectorAll('.ts-line-row.ts-line-passed, .ts-line-row.ts-line-failed'));
          var header = Array.from(document.querySelectorAll('.ts-run-section, .ts-cov'))
            .map(function (e) { return e.textContent; }).join('|');
          return JSON.stringify({
            rows: rows.length,
            stale: rows.filter(function (row) { return row.classList.contains('ts-stale'); }).length,
            whys: rows.map(function (row) {
              return Array.from(row.querySelectorAll('.ts-why')).map(function (e) { return e.textContent; }).join(' · ');
            }),
            derivedStale: header.indexOf('story rebuilt since') >= 0,
            stalePills: document.querySelectorAll('.ts-outline-pill.ts-verdict-stale').length
          });
        })()
        """) as? String
        let data = Data((json ?? "{}").utf8)
        return (try? JSONSerialization.jsonObject(with: data) as? [String: Any]) ?? [:]
    }

    /// Polls the staleness probe until `check` holds.
    private func waitForStaleness(_ what: String, _ check: ([String: Any]) -> Bool) async throws {
        for _ in 0..<160 {
            if let probe = try? await stalenessProbe(), check(probe) { return }
            try await Task.sleep(nanoseconds: 50_000_000)
        }
        XCTFail("timed out waiting for \(what): \(String(describing: try? await stalenessProbe()))")
    }

    /// Boots the page over the project's OWN tree (as the IDE does), runs it on
    /// the real CLI, and waits for the tally.
    private func bootAndRunMiniProject() async throws -> (story: URL, tree: URL) {
        let project = try writeMiniProject()
        surface = TestingSurfaceViewController(
            sessionStore: TestingSessionStore(fileURL: sidecarURL))
        _ = surface.view
        surface.testTreeURL = project.tree
        surface.storyFile = project.story
        surface.sharpeeExecutableOverride = TestToolchain.devkitCLI
        surface.load(bundleDirectory: bundleDir)
        try await waitFor("window.bootProbeReady === true", "fixture boot")
        try await waitForIdleInput()
        _ = try await surface.evaluateInSurface("document.getElementById('ts-run-btn').click();")
        for _ in 0..<1200 {
            if let done = try? await surface.evaluateInSurface(
                "!!document.querySelector('.ts-run-verdict[data-ts-run-done=\"true\"]')"), done as? Bool == true { break }
            try await Task.sleep(nanoseconds: 100_000_000)
        }
        return project
    }

    /// Finding C-7 on the real page: only the selected card shows its controls. The
    /// selection follows the play point (the last card) until the author clicks an
    /// earlier card; clicking a card moves the controls to it, and an inline prompt open
    /// on the card the selection leaves retires.
    func testOnlyTheSelectedCardShowsItsControls() async throws {
        try XCTSkipUnless(FileManager.default.fileExists(atPath: TestToolchain.devkitCLI.path),
                          "devkit CLI not built — run `./repokit build`")
        _ = try await bootAndRunMiniProject()
        func probe() async throws -> [String: Any] {
            let json = try await surface.evaluateInSurface("""
            (function () {
              var rows = Array.from(document.querySelectorAll('.ts-turn[data-ts-ordinal]')).filter(function (r) { return r.style.display !== 'none'; });
              var shown = rows.filter(function (r) { var a = r.querySelector('.ts-actions'); return a && getComputedStyle(a).display !== 'none'; });
              return JSON.stringify({
                ordinals: rows.map(function (r) { return Number(r.dataset.tsOrdinal); }),
                selected: rows.filter(function (r) { return r.classList.contains('ts-card-selected'); }).map(function (r) { return Number(r.dataset.tsOrdinal); }),
                shown: shown.map(function (r) { return Number(r.dataset.tsOrdinal); }),
                prompts: document.querySelectorAll('.ts-actions input').length
              });
            })()
            """) as? String ?? "{}"
            return (try? JSONSerialization.jsonObject(with: Data(json.utf8)) as? [String: Any]) ?? [:]
        }

        var state = try await probe()
        let ordinals = state["ordinals"] as? [Int] ?? []
        XCTAssertGreaterThanOrEqual(ordinals.count, 2, "the fixture shows at least two cards: \(state)")
        let first = try XCTUnwrap(ordinals.first), last = try XCTUnwrap(ordinals.last)
        XCTAssertEqual(state["selected"] as? [Int], [last], "the play point is selected: \(state)")
        XCTAssertEqual(state["shown"] as? [Int], [last], "only its controls show: \(state)")

        // A prompt open on the selected card, then a click on the first card's body.
        _ = try await surface.evaluateInSurface("""
        Array.from(document.querySelectorAll('.ts-turn.ts-card-selected .ts-actions button'))
          .find(function (b) { return b.textContent === 'Not contains…'; }).click(); true
        """)
        state = try await probe()
        XCTAssertEqual(state["prompts"] as? Int, 1, "the inline prompt opened: \(state)")
        _ = try await surface.evaluateInSurface(
            "document.querySelector('.ts-turn[data-ts-ordinal=\"\(first)\"] .ts-meta').click(); true")
        state = try await probe()
        XCTAssertEqual(state["selected"] as? [Int], [first], "the click selects the first card: \(state)")
        XCTAssertEqual(state["shown"] as? [Int], [first], "and its controls alone show: \(state)")
        XCTAssertEqual(state["prompts"] as? Int, 0, "the prompt on the card it left retired: \(state)")
    }

    /// ADR-357 D9 on the real page and the real CLI: the run's `command-result`
    /// events name their cards, so the FAIL row's click lands on the failing
    /// card itself — marked `.ts-card-landed` with the card's id — rather than
    /// at the top of the line, which is where the pre-D9 fallback lands and
    /// which sets no mark.
    func testRunColumnClickLandsOnTheFailingCardTheWireNamed() async throws {
        try XCTSkipUnless(FileManager.default.fileExists(atPath: TestToolchain.devkitCLI.path),
                          "devkit CLI not built — run `./repokit build`")
        _ = try await bootAndRunMiniProject()

        // Which card fails first is the fixture's business: the opening claim
        // the page recorded from the fixture's prologue (card0001) when the
        // real story does not say it, else `take lamp`'s claim (card0003).
        let why = try await surface.evaluateInSurface("""
        (function () {
          var row = document.querySelector('.ts-line-row.ts-line-failed');
          return row ? row.querySelector('.ts-why').textContent : '';
        })()
        """) as? String ?? ""
        XCTAssertFalse(why.isEmpty, "the main line's FAIL row is a visit button with its failure")
        let expected = why.contains("no such text anywhere") ? "card0003" : "card0001"

        let markedBefore = try await surface.evaluateInSurface("document.querySelectorAll('.ts-card-landed').length") as? Int
        XCTAssertEqual(markedBefore, 0, "nothing is marked landed before the click")
        _ = try await surface.evaluateInSurface("document.querySelector('.ts-line-row.ts-line-failed').click(); true")
        try await waitFor("!!document.querySelector('.ts-card-landed')", "the click landed on a card")

        let landed = try await surface.evaluateInSurface(
            "document.querySelector('.ts-card-landed').dataset.landedCard") as? String
        XCTAssertEqual(landed, expected, "the landed card is the one the wire named for the first failure (why: \(why))")
        let markedAfter = try await surface.evaluateInSurface("document.querySelectorAll('.ts-card-landed').length") as? Int
        XCTAssertEqual(markedAfter, 1, "one landing mark at a time")
    }

    /// ADR-357 D6/D10 on the real page and the real CLI: after a run, the
    /// failure header counts the failures, next (the button and F8) lands on
    /// the first failing card and marks it, the "failures only" switch narrows
    /// the outline to the one failing line and shows the filter field, and a
    /// filter nothing matches leaves "no failures" with next/previous inert.
    func testNextFailureAndTheFailuresOnlySwitchOnARealRun() async throws {
        try XCTSkipUnless(FileManager.default.fileExists(atPath: TestToolchain.devkitCLI.path),
                          "devkit CLI not built — run `./repokit build`")
        _ = try await bootAndRunMiniProject()

        let count = try await surface.evaluateInSurface("document.getElementById('ts-fail-count').textContent") as? String ?? ""
        XCTAssertTrue(count.hasSuffix(" failing") && !count.hasPrefix("no"), "the header counts the run's failures: \(count)")
        let nextDisabled = try await surface.evaluateInSurface("document.getElementById('ts-fail-next').disabled") as? Bool
        XCTAssertEqual(nextDisabled, false, "next is live when failures exist")

        // The first stop is the first failing card: the opening claim the page
        // recorded from the prologue (card0001) when the real story does not
        // say it, else `take lamp`'s claim (card0003) — the fixture's business.
        let why = try await surface.evaluateInSurface("""
        (function () { var r = document.querySelector('.ts-line-row.ts-line-failed'); return r ? r.querySelector('.ts-why').textContent : ''; })()
        """) as? String ?? ""
        let expected = why.contains("no such text anywhere") ? "card0003" : "card0001"
        _ = try await surface.evaluateInSurface("document.getElementById('ts-fail-next').click(); true")
        try await waitFor("!!document.querySelector('.ts-card-landed')", "next landed on a card")
        let landed = try await surface.evaluateInSurface("document.querySelector('.ts-card-landed').dataset.landedCard") as? String
        XCTAssertEqual(landed, expected, "next lands on the first failing card (why: \(why))")

        // F8 is the same step from the keyboard, and the walk wraps on one stop.
        _ = try await surface.evaluateInSurface("""
        document.querySelectorAll('.ts-card-landed').forEach(function (e) { e.classList.remove('ts-card-landed'); });
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'F8', bubbles: true, cancelable: true })); true
        """)
        try await waitFor("!!document.querySelector('.ts-card-landed')", "F8 landed on a card")

        // The switch: the outline keeps the failing line and says so; the filter shows.
        _ = try await surface.evaluateInSurface("document.getElementById('ts-fail-only').click(); true")
        try await waitFor("!!document.querySelector('.ts-outline-narrowed')", "the outline narrowed")
        let narrowed = try await surface.evaluateInSurface("""
        JSON.stringify({
          summary: document.querySelector('.ts-outline-narrowed').textContent,
          lines: document.querySelectorAll('.ts-outline-pill.ts-outline-root, .ts-outline-pill.ts-outline-line').length,
          filterShown: !document.getElementById('ts-fail-filter').hidden
        })
        """) as? String ?? "{}"
        let probe = (try? JSONSerialization.jsonObject(with: Data(narrowed.utf8)) as? [String: Any]) ?? [:]
        XCTAssertEqual(probe["summary"] as? String, "1 failing line", "the main line is the one failing line: \(probe)")
        XCTAssertEqual(probe["lines"] as? Int, 1, "only the failing line is listed: \(probe)")
        XCTAssertEqual(probe["filterShown"] as? Bool, true)

        // A filter nothing matches: no lines, the count says so, stepping is inert.
        _ = try await surface.evaluateInSurface("""
        (function () { var f = document.getElementById('ts-fail-filter'); f.value = 'nothing matches this'; f.dispatchEvent(new Event('input', { bubbles: true })); })(); true
        """)
        try await waitFor("document.querySelector('.ts-outline-narrowed').textContent === 'no failures'", "the filter emptied the outline")
        let after = try await surface.evaluateInSurface("""
        JSON.stringify({
          count: document.getElementById('ts-fail-count').textContent,
          disabled: document.getElementById('ts-fail-next').disabled,
          lines: document.querySelectorAll('.ts-outline-pill.ts-outline-root, .ts-outline-pill.ts-outline-line').length
        })
        """) as? String ?? "{}"
        let afterProbe = (try? JSONSerialization.jsonObject(with: Data(after.utf8)) as? [String: Any]) ?? [:]
        XCTAssertEqual(afterProbe["count"] as? String, "no failures", "\(afterProbe)")
        XCTAssertEqual(afterProbe["disabled"] as? Bool, true, "\(afterProbe)")
        XCTAssertEqual(afterProbe["lines"] as? Int, 0, "\(afterProbe)")
    }

    /// The D11 contract on the real page, the real CLI and the real sidecar:
    /// after a run, authoring a claim on the fork card makes both lines
    /// through it stale without clearing them, ⌘Z makes them current again, a
    /// saved source file makes every row and the derived tier stale until the
    /// source is put back, and a reload restores the last run from the sidecar
    /// and judges it against the build it boots with.
    func testRunResultsGoStaleOnEditAndOnSaveAndSurviveReload() async throws {
        try XCTSkipUnless(FileManager.default.fileExists(atPath: TestToolchain.devkitCLI.path),
                          "devkit CLI not built — run `./repokit build`")
        let project = try await bootAndRunMiniProject()

        var probe = try await stalenessProbe()
        XCTAssertEqual(probe["rows"] as? Int, 2, "both lines ran: \(probe)")
        XCTAssertEqual(probe["stale"] as? Int, 0, "a fresh run is current: \(probe)")
        XCTAssertEqual(probe["derivedStale"] as? Bool, false)
        XCTAssertEqual(probe["stalePills"] as? Int, 0)

        // An edit: a claim authored on the fork card (`take lamp`, ordinal 2).
        // Both lines pass through that card, so both go stale — and stay.
        try await clickAction(2, "Not contains…")
        try await commitActionPrompt(2, "a grue")
        try await waitForStaleness("both lines stale after the edit") { ($0["stale"] as? Int) == 2 }
        probe = try await stalenessProbe()
        XCTAssertEqual(probe["rows"] as? Int, 2, "nothing vanished: \(probe)")
        let whys = (probe["whys"] as? [String]) ?? []
        XCTAssertTrue(whys.allSatisfy { $0.hasPrefix("edited since this run — unverified") }, "rows say why: \(whys)")
        // The main line's first failure still reads under the stale note. (It
        // is the opening claim the page recorded from the fixture's prologue,
        // which the real story does not say — not `take lamp`'s; which claim
        // fails first is the fixture's business, that it stays is D11's.)
        XCTAssertTrue(whys.first.map { $0.count > "edited since this run — unverified · ".count } == true,
                      "the failure still reads under the stale note: \(whys)")
        XCTAssertGreaterThan(probe["stalePills"] as? Int ?? 0, 0, "the outline tints stale: \(probe)")
        XCTAssertEqual(probe["derivedStale"] as? Bool, false, "a tree edit never stales the derived tier")

        // ⌘Z puts the card back as the run saw it: current again.
        _ = try await surface.evaluateInSurface("""
        document.dispatchEvent(new KeyboardEvent('keydown',
          { key: 'z', metaKey: true, bubbles: true, cancelable: true }));
        """)
        try await waitForStaleness("current again after undo") { ($0["stale"] as? Int) == 0 }

        // A saved source file moves the build id: every row and the derived
        // tier are stale until the source is put back.
        let extra = project.story.deletingLastPathComponent().appendingPathComponent("extra.chord")
        try Data("create the extra thing\n  a thing, singular\n".utf8).write(to: extra)
        surface.noteSourceSaved()
        try await waitForStaleness("every row stale after a source save") {
            ($0["stale"] as? Int) == 2 && ($0["derivedStale"] as? Bool) == true
        }
        try FileManager.default.removeItem(at: extra)
        surface.noteSourceSaved()
        try await waitForStaleness("current again with the source restored") {
            ($0["stale"] as? Int) == 0 && ($0["derivedStale"] as? Bool) == false
        }

        // A reload: the last run comes back from the sidecar, judged against
        // this build — current, since the source is as the run saw it. The
        // old page stays up until the navigation commits, so a marker on it
        // tells the new page apart, and the surface bundle must have booted
        // (its real entries installed) before anything is read.
        _ = try await surface.evaluateInSurface("window.__oldPage = true; true")
        surface.load(bundleDirectory: bundleDir)
        try await waitFor("""
        window.__oldPage === undefined && window.bootProbeReady === true &&
        !!window.__sharpeeTestingSurface && typeof window.__sharpeeTestingSurface.buildChanged === 'function'
        """, "the NEW page booted with the surface's entries")
        try await waitForIdleInput()
        try await waitForStaleness("the last run restored and current") {
            ($0["rows"] as? Int) == 2 && ($0["stale"] as? Int) == 0
        }
        probe = try await stalenessProbe()
        XCTAssertTrue(((probe["whys"] as? [String]) ?? []).first.map { !$0.isEmpty } == true,
                      "the restored failure keeps its message: \(probe)")
        // The sidecar carried the baseline's build id through the reload.
        let sidecar = try JSONSerialization.jsonObject(with: Data(contentsOf: sidecarURL)) as? [String: Any]
        let storedBaseline = ((sidecar?["view"] as? [String: Any])?["lastRun"] as? [String: Any])?["baseline"] as? [String: Any]
        XCTAssertEqual(storedBaseline?["build"] as? String, surface.currentBuildIdentity(),
                       "the stored baseline's build id is the current one: \(String(describing: storedBaseline?["build"]))")

        // And the same build change after the reload stales the restored run.
        // The page's entry is wrapped to record what the host handed it.
        _ = try await surface.evaluateInSurface("""
        (function () {
          var entry = window.__sharpeeTestingSurface.buildChanged;
          window.__lastBuildChanged = null;
          window.__sharpeeTestingSurface.buildChanged = function (b) { window.__lastBuildChanged = b; return entry(b); };
        })();
        """)
        try Data("create the extra thing\n  a thing, singular\n".utf8).write(to: extra)
        surface.noteSourceSaved()
        try await waitForStaleness("the restored run stale after a source save") {
            ($0["stale"] as? Int) == 2 && ($0["derivedStale"] as? Bool) == true
        }
        let handed = try await surface.evaluateInSurface("window.__lastBuildChanged") as? String
        XCTAssertEqual(handed, surface.currentBuildIdentity(), "the host handed the page the new build id")
        if handed == nil {
            // Split host from page: drive the page's entry directly with the id
            // the host computed. If this stales the rows, the page is right and
            // the host's relay is what did not arrive.
            let id = try XCTUnwrap(surface.currentBuildIdentity())
            _ = try await surface.evaluateInSurface("window.__sharpeeTestingSurface.buildChanged(\(jsString(id))); true")
            try await waitForStaleness("the page's own entry staling the restored run") {
                ($0["stale"] as? Int) == 2 && ($0["derivedStale"] as? Bool) == true
            }
        }
    }
}
