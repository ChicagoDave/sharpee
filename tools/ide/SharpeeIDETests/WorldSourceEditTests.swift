// WorldSourceEditTests.swift
// A card's offer becomes text in the author's story, so the text is pinned here
// against the REAL Fernhill source — the shape of a `create` block, its indentation,
// and where its aka words sit (on the `create` line, ADR-410) are facts about that
// file, not about a fixture.

import XCTest
@testable import SharpeeIDE

@MainActor
final class WorldSourceEditTests: XCTestCase {

    /// The stopcock's block, as Fernhill actually writes it (lines 269-271).
    private let source = """
    create the doormat aka mat
      a supporter, singular, scenery
      in the Fountain Court

    create the stopcock aka cock, water valve
      a thing, singular, scenery
      in the Boiler Shed

    create the plunger
      a thing, scenery
      in the Boiler Shed
    """

    private func apply(_ edit: WorldSourceEdit, to text: String) -> String {
        (text as NSString).replacingCharacters(in: edit.range, with: edit.text)
    }

    /// Adding a word the prose already uses extends the head's aka words in place.
    func testAddingAWordExtendsTheHeadsAkaWords() throws {
        let edit = try XCTUnwrap(WorldSourceEdit.addingWord("quarter-turn", toThingNamed: "stopcock", in: source))
        let after = apply(edit, to: source)

        XCTAssertTrue(after.contains("create the stopcock aka cock, water valve, quarter-turn\n  a thing, singular, scenery"), after)
        XCTAssertTrue(after.contains("create the doormat aka mat\n"), "the doormat above is untouched")
        XCTAssertEqual(edit.line, 5, "the author lands on the line that changed")
        XCTAssertEqual(edit.summary, "add “quarter-turn” to its aka words")
        XCTAssertEqual(after.components(separatedBy: "\n").count,
                       source.components(separatedBy: "\n").count,
                       "extending a line adds no lines")
    }

    /// A thing with no aka words gets them ON ITS `create` LINE, after the name.
    ///
    /// The head is the one place aka words go (ADR-410); an `aka` line under the
    /// block is a removed form that no longer compiles.
    func testAddingAWordGivesTheHeadItsAkaWords() throws {
        let edit = try XCTUnwrap(WorldSourceEdit.addingWord("primer", toThingNamed: "plunger", in: source))
        let after = apply(edit, to: source)

        XCTAssertTrue(after.contains("create the plunger aka primer\n  a thing, scenery\n  in the Boiler Shed"), after)
        XCTAssertFalse(after.contains("\n  aka "), "no aka body line is written")
        XCTAssertEqual(edit.line, 9, "the author lands on the line that was written")
        XCTAssertEqual(edit.summary, "give it the aka word “primer”")
    }

    /// The case that showed the old bug: a room, whose first clause is its kind.
    func testAddingAWordToARoomWritesItOnTheHead() throws {
        let tavern = """
        create the Tavern
          a room
          north to the Yard
          east to Your Lodging
        """
        let edit = try XCTUnwrap(WorldSourceEdit.addingWord("bankside", toThingNamed: "Tavern", in: tavern))

        XCTAssertEqual((tavern as NSString).replacingCharacters(in: edit.range, with: edit.text),
                       """
                       create the Tavern aka bankside
                         a room
                         north to the Yard
                         east to Your Lodging
                       """)
    }

    /// A word it already answers to is not an edit — it is a no-op worth refusing.
    func testAddingAWordItAlreadyAnswersToIsRefused() {
        XCTAssertNil(WorldSourceEdit.addingWord("cock", toThingNamed: "stopcock", in: source))
        XCTAssertNil(WorldSourceEdit.addingWord("WATER", toThingNamed: "stopcock", in: source),
                     "case is not a difference in what a thing answers to")
        XCTAssertNil(WorldSourceEdit.addingWord("plunger", toThingNamed: "plunger", in: source),
                     "a word of the name itself is already answered to")
    }

    /// A head that carries aka words is still found by its name (ADR-410).
    func testAHeadWithAkaWordsIsFoundByItsName() {
        let lines = source.components(separatedBy: "\n")
        XCTAssertEqual(WorldSourceEdit.indexOfCreateLine(named: "stopcock", in: lines), 4)
        XCTAssertEqual(WorldSourceEdit.indexOfCreateLine(named: "doormat", in: lines), 0)
        XCTAssertNil(WorldSourceEdit.indexOfCreateLine(named: "cock", in: lines), "an aka word is not the name")
    }

    /// A NEW THING GOES NEXT TO ITS ROOM, not at the end of the file (David's ruling).
    ///
    /// Declaring it writes the block and STOPS: the description is prose, and prose is
    /// the author's — a tool that writes it is a tool to read suspiciously afterwards.
    func testDefiningSceneryLandsAfterItsRoomAndWritesNoProse() {
        let story = """
        create the Tavern
          a room
          north to the Yard

        create the Yard
          a room
        """
        let edit = WorldSourceEdit.definingScenery(
            "bankside sign",
            placedBy: WorldRoomPlacement(room: "Tavern", host: "Tavern"),
            in: story)

        XCTAssertEqual((story as NSString).replacingCharacters(in: edit.range, with: edit.text),
                       """
                       create the Tavern
                         a room
                         north to the Yard

                       create the bankside sign
                         a thing, singular, scenery
                         in the Tavern

                       create the Yard
                         a room
                       """)
        XCTAssertEqual(edit.line, 5, "the author lands where the description goes")
        XCTAssertFalse(edit.text.lowercased().contains("a bankside"), "no invented prose: \(edit.text)")
    }

    /// THE HOST NEED NOT BE A ROOM (David's case: `pen`, in Shakespeare's topic list).
    ///
    /// Two different questions, answered from the same host: the pen goes IN the room
    /// the poet is in, and it goes NEXT TO the poet in the file — because his topic
    /// list is what named it. Answering only the first is how it kept landing at the
    /// end of the file.
    func testDefiningSceneryFromATopicLandsBesideTheSpeaker() {
        let story = """
        create William Shakespeare aka shakespeare, the poet
          a person, proper, cunning
          in the Tiring-House

          topic quill
            He talks about his pen the way other men talk about money.
          end topic

        define phrase ides-nothing
          Opening night, and you carry nothing.
        end phrase
        """
        let edit = WorldSourceEdit.definingScenery(
            "pen",
            placedBy: WorldRoomPlacement(room: "Tiring-House", host: "William Shakespeare"),
            in: story)
        let after = (story as NSString).replacingCharacters(in: edit.range, with: edit.text)

        XCTAssertEqual(after, """
        create William Shakespeare aka shakespeare, the poet
          a person, proper, cunning
          in the Tiring-House

          topic quill
            He talks about his pen the way other men talk about money.
          end topic

        create the pen
          a thing, singular, scenery
          in the Tiring-House

        define phrase ides-nothing
          Opening night, and you carry nothing.
        end phrase
        """)
        XCTAssertFalse(after.hasSuffix("in the Tiring-House\n"), "not at the end of the file")
    }

    /// A host with nowhere to be still anchors the file position.
    ///
    /// A door belongs to two rooms and is in neither, so it names no room to put a
    /// thing in — but it is still what named the phrase, so the declaration sits
    /// beside it rather than at the end, and goes in unplaced.
    func testAHostWithNoRoomStillAnchorsTheBlock() {
        let story = """
        create the tiring-house door
          a door, openable

        create the Yard
          a room
        """
        let edit = WorldSourceEdit.definingScenery(
            "iron latch",
            placedBy: WorldRoomPlacement(room: nil, host: "tiring-house door"),
            in: story)
        let after = (story as NSString).replacingCharacters(in: edit.range, with: edit.text)

        XCTAssertEqual(after, """
        create the tiring-house door
          a door, openable

        create the iron latch
          a thing, singular, scenery

        create the Yard
          a room
        """)
        XCTAssertFalse(edit.text.contains("in the"), "no room to name, so none is invented")
    }

    /// A phrase from prose that belongs to no room is declared at the end, unplaced.
    func testDefiningSceneryWithoutARoomOmitsThePlacement() {
        let edit = WorldSourceEdit.definingScenery("false modesty", placedBy: nil, in: source)
        let after = apply(edit, to: source)

        XCTAssertFalse(edit.text.contains("in the"), edit.text)
        XCTAssertTrue(after.hasSuffix("create the false modesty\n  a thing, singular, scenery\n"), after)
        XCTAssertTrue(after.hasPrefix(source), "an append never disturbs what is already there")
    }

    /// A host that is the last block takes the declaration at the end of the file (#857).
    ///
    /// Nothing follows it to sit in front of, and "the line after its block" is a line
    /// past the last: measured that way the offset fell one beyond the text, and the
    /// editor refused the edit — the button did nothing.
    func testAHostThatIsTheLastBlockTakesTheDeclarationAtTheEnd() {
        let story = "create the Tavern\n  a room\n"
        let edit = WorldSourceEdit.definingScenery(
            "long bar", placedBy: WorldRoomPlacement(room: "Tavern", host: "Tavern"), in: story)

        XCTAssertLessThanOrEqual(edit.range.location, (story as NSString).length, "the edit fits the text")
        XCTAssertEqual(apply(edit, to: story),
                       "create the Tavern\n  a room\n\ncreate the long bar\n  a thing, singular, scenery\n  in the Tavern\n")
        XCTAssertEqual(edit.line, 4)
        XCTAssertEqual(edit.summary, "declare “long bar” as scenery in the Tavern")
    }

    /// The fix a declaration takes is the one inside the block it wrote, and no other (#845).
    func testTheDeclarationTakesOnlyTheFixInsideItsOwnBlock() {
        let story = "create the Porch\n  a room\n\ncreate the Hall\n  a room\n"
        let edit = WorldSourceEdit.definingScenery(
            "tin roof", placedBy: WorldRoomPlacement(room: "Porch", host: "Porch"), in: story)
        XCTAssertEqual(edit.line, 4, "the block occupies lines 4-6")

        func record(_ line: Int, file: String = "/s.story", text: String) -> ComposeDiagnosticRecord {
            let span = DiagnosticSpan(line: line, column: 12, endLine: line, endColumn: 20)
            return ComposeDiagnosticRecord(severity: .error, code: "analysis.singular-plural-unsafe-ending",
                                           message: "m", file: file, line: line, span: span,
                                           fix: ComposeFix(label: "Write `\(text)`",
                                                           edits: [ComposeFixEdit(span: span, text: text)]))
        }
        let elsewhere = record(8, text: "plural of house")
        let otherFile = record(5, file: "/other.story", text: "singular of shelves")
        let mine = record(5, text: "singular of tin rooves")

        XCTAssertEqual(WorldSourceEdit.declarationFix(in: [elsewhere, otherFile, mine], for: edit, inFile: "/s.story"),
                       mine)
        XCTAssertNil(WorldSourceEdit.declarationFix(in: [elsewhere, otherFile], for: edit, inFile: "/s.story"),
                     "a block that compiles as written takes nothing")
    }

    /// THE EDIT IS COMPUTED AGAINST THE TEXT IT WILL CHANGE.
    ///
    /// The failing case, exactly: accept one offer, leave the buffer unsaved, accept a
    /// second. Measured against the FILE, the second edit is short by everything the
    /// first added and lands that many characters early — inside the last `define
    /// phrase` block, which is what an author saw.
    func testASecondOfferLandsCorrectlyInAnUnsavedBuffer() throws {
        let onDisk = """
        create the Tavern
          a room

        define phrase closing-time
          The taps run dry and Bankside goes home.
        end phrase
        """
        // The author accepted one offer already; the buffer is longer than the file.
        let first = try XCTUnwrap(WorldSourceEdit.addingWord("bankside", toThingNamed: "Tavern", in: onDisk))
        let buffer = (onDisk as NSString).replacingCharacters(in: first.range, with: first.text)

        let second = WorldSourceEdit.definingScenery(
            "long bar",
            placedBy: WorldRoomPlacement(room: "Tavern", host: "Tavern"),
            in: buffer)
        let after = (buffer as NSString).replacingCharacters(in: second.range, with: second.text)

        XCTAssertEqual(after, """
        create the Tavern aka bankside
          a room

        create the long bar
          a thing, singular, scenery
          in the Tavern

        define phrase closing-time
          The taps run dry and Bankside goes home.
        end phrase
        """)
        XCTAssertTrue(after.contains("end phrase"), "the phrase block survives intact")
        XCTAssertFalse(after.contains("The taps run dry and Bankside goes home.\ncreate"),
                       "nothing is spliced into the middle of a phrase")
    }

    /// A block ends where indentation stops, whatever follows it.
    func testABlockEndsAtTheNextTopLevelLine() {
        let lines = """
        create the Yard
          a room
          north to the Stage

        ## ---- things ----
        create the boards
        """.components(separatedBy: "\n")

        XCTAssertEqual(WorldSourceEdit.indexOfCreateLine(named: "Yard", in: lines), 0)
        XCTAssertEqual(WorldSourceEdit.indexOfCreateLine(named: "boards", in: lines), 5)
        XCTAssertEqual(WorldSourceEdit.indexOfBlockEnd(from: 0, in: lines), 3,
                       "the room ends at its last indented line, not at the divider")
        XCTAssertNil(WorldSourceEdit.indexOfCreateLine(named: "tavern", in: lines))
    }

    /// Opening a description writes the SHAPE and nothing else.
    ///
    /// Every described thing in the corpus reads `create … / clauses / blank / indented
    /// prose`, so that is what the button makes — and then stops, because what goes on
    /// the line is the author's.
    func testOpeningADescriptionWritesTheBlankLineAndIndentOnly() throws {
        let story = """
        create the bankside sign
          a thing, scenery
          in the Tavern

        create the Yard
          a room
        """
        let edit = try XCTUnwrap(WorldSourceEdit.openingDescription(forThingNamed: "bankside sign",
                                                                    in: story))
        let after = (story as NSString).replacingCharacters(in: edit.range, with: edit.text)

        XCTAssertEqual(after, """
        create the bankside sign
          a thing, scenery
          in the Tavern

          

        create the Yard
          a room
        """)
        XCTAssertEqual(edit.line, 5, "the cursor lands on the opened line")
        XCTAssertEqual(edit.text, "\n\n  ", "a blank line and an indent — no words")
    }

    /// The fourth class's card asks one question and offers one answer.
    func testUndescribedCardOffersOnlyTheDescription() {
        let span = WorldSourceSpan(line: 1, column: 1, endLine: 3, endColumn: 16)
        let row = WorldFindingRow(title: "bankside sign says nothing",
                                  detail: "declared, and never described",
                                  line: 1, phrase: "bankside sign", passage: span,
                                  targetName: "bankside sign", needsDescription: true)

        XCTAssertEqual(WorldCandidateCard.offers(for: row), [.writeDescription, .ignore])
        XCTAssertFalse(row.canDefineScenery, "it exists — that offer is spent")
    }

    /// The offers a card shows, and their order: fixes first, dismissal last.
    func testCardOffersFixesBeforeDismissal() {
        let span = WorldSourceSpan(line: 1, column: 1, endLine: 4, endColumn: 1)
        let row = WorldFindingRow(title: "“stout oak door” in tiring-house door",
                                  phrase: "stout oak door", passage: span, declaration: span,
                                  targetName: "tiring-house door",
                                  unknownWords: ["stout", "oak"])

        XCTAssertEqual(WorldCandidateCard.offers(for: row),
                       [.addWord("stout"), .addWord("oak"), .showPhrase, .showTarget, .ignore])
        XCTAssertEqual(WorldCandidateCard.title(of: .addWord("stout"), row: row), "+ stout")

        let ignored = row.markingIgnored(true)
        XCTAssertEqual(WorldCandidateCard.offers(for: ignored), [.showPhrase, .showTarget, .unignore],
                       "a dismissed card offers no fixes — it offers to come back")
    }

    /// THE LAST ADJECTIVE FINISHES THE CARD (David's ruling).
    ///
    /// The analysis still reports the finding — it describes the story as it was built
    /// — so the card answers for itself in between: each accepted word leaves it, and
    /// when the last one does the card is FIXED. Not ignored: ignoring is what an
    /// author does to a finding they disagree with, and this one they agreed with.
    func testAcceptingTheLastWordCompletesTheCardRatherThanIgnoringIt() {
        let span = WorldSourceSpan(line: 1, column: 1, endLine: 4, endColumn: 1)
        let card = WorldFindingRow(title: "“stout oak door” in tiring-house door",
                                   phrase: "stout oak door", passage: span, declaration: span,
                                   targetName: "tiring-house door",
                                   unknownWords: ["stout", "oak"])

        let oneLeft = card.withUnknownWords(["oak"], done: false)
        XCTAssertFalse(oneLeft.isDone, "one word of two is not a fix")
        XCTAssertEqual(WorldCandidateCard.offers(for: oneLeft).first, .addWord("oak"),
                       "the word already added stops being offered")

        let fixed = oneLeft.withUnknownWords([], done: true)
        XCTAssertTrue(fixed.isDone)
        XCTAssertFalse(fixed.isIgnored, "fixed is not dismissed")
        XCTAssertEqual(WorldCandidateCard.offers(for: fixed), [],
                       "a finished card offers nothing — the next build takes it away")
        XCTAssertFalse(WorldIncompleteView.shows(fixed, showing: .remaining,
                                                 ignores: WorldIgnoreStore(storyURL: nil)),
                       "it leaves the working list")
        XCTAssertTrue(WorldIncompleteView.shows(fixed, showing: .all,
                                                ignores: WorldIgnoreStore(storyURL: nil)),
                      "and can still be seen under All")
    }

    /// DECLARING IT ASKS THE NEXT QUESTION (David's ruling). The thing exists now and
    /// says nothing, and the author is already here with the file open.
    func testDefiningSceneryTurnsTheCardIntoADescriptionCard() throws {
        let span = WorldSourceSpan(line: 1, column: 1, endLine: 4, endColumn: 1)
        let card = WorldFindingRow(title: "“bankside sign” in Tavern",
                                   phrase: "bankside sign", passage: span,
                                   canDefineScenery: true,
                                   room: WorldRoomPlacement(room: "Tavern", host: "Tavern"))

        let next = card.declaredAwaitingDescription(line: 42)
        XCTAssertTrue(next.needsDescription)
        XCTAssertEqual(next.line, 42, "the button goes where the description belongs")
        XCTAssertEqual(WorldCandidateCard.offers(for: next), [.writeDescription, .ignore])
        XCTAssertEqual(WorldCandidateCard.title(of: .writeDescription, row: next),
                       "Write the description")
        XCTAssertTrue(next.title.contains("says nothing"), next.title)
        XCTAssertFalse(next.canDefineScenery, "it is declared — that offer is spent")
        XCTAssertNil(card.targetName, "precondition: a no-object row matched nothing")
        XCTAssertEqual(next.targetName, "bankside sign",
                       "the description button finds the block it just declared (#857)")
        XCTAssertNotNil(WorldSourceEdit.openingDescription(
            forThingNamed: try XCTUnwrap(next.targetName),
            in: "create the bankside sign\n  a thing, singular, scenery\n  in the Tavern\n"))
    }

    /// A candidate nothing answers to offers to declare it instead.
    func testNoObjectCardOffersToDeclareIt() {
        let span = WorldSourceSpan(line: 1, column: 1, endLine: 4, endColumn: 1)
        let row = WorldFindingRow(title: "“bankside tavern” in Tavern",
                                  phrase: "bankside tavern", passage: span,
                                  canDefineScenery: true,
                                  room: WorldRoomPlacement(room: "Tavern", host: "Tavern"))

        XCTAssertEqual(WorldCandidateCard.offers(for: row), [.defineScenery, .showPhrase, .ignore])
    }
}
