// WorldSourceEdit.swift
// The World tab's candidate list, made actionable: what text to change, and where,
// when the author accepts one of a card's offers (ADR-321 Amendment 3).
//
// It computes edits; it never applies them. The application goes through the
// editor's undoable `replaceText`, so an accepted offer is an ordinary typing edit
// the author can ⌘Z, see in a diff, and save when they choose — the same path the
// Problems panel's IFID fix already takes.
//
// IT NEVER WRITES PROSE. Adding `stout` to a door's aka words uses a word the
// author already wrote about that door; defining scenery writes the declaration and
// stops at the description, which is the author's to write. A tool that invents
// story text is a tool that has to be read suspiciously afterwards.
// Public interface: WorldSourceEdit, WorldSourceEdit.addingWord(_:to:in:),
// WorldSourceEdit.definingScenery(_:in:source:), WorldSourceEdit.declarationFix(in:for:inFile:).
// Owner context: tools/ide — World.

import Foundation

/// Where a new thing goes: which room it is in, and what it is written beside.
///
/// The two are different questions and the corpus makes that plain. *the pen* is
/// named in William Shakespeare's topic list, so it belongs in the Tiring-House
/// (where he is) and it belongs NEXT TO HIM in the file (that is what named it). A
/// room hosting its own scenery is just the case where both answers coincide.
struct WorldRoomPlacement: Equatable {
    /// The room's authored name for the `in the …` line, when a room can be named.
    let room: String?
    /// The authored name of the thing whose prose named it — the file anchor.
    let host: String
}

/// One text change, ready for the editor.
struct WorldSourceEdit: Equatable {
    /// The UTF-16 range to replace; zero length for an insertion.
    let range: NSRange
    /// What to put there.
    let text: String
    /// Where to leave the author afterwards, 1-based.
    let line: Int
    /// What the offer was, for the undo-worthy sentence a surface shows.
    let summary: String
}

extension WorldSourceEdit {

    /// Teach an existing thing one more word the prose already calls it.
    ///
    /// Writes the word on the block's `create` line, the one place a thing's aka
    /// words go (ADR-410): appended to its aka words when it has some
    /// (`create the stopcock aka cock, water valve, quarter-turn`), and opening them
    /// after the name when it has none (`create the plunger aka primer`).
    ///
    /// FOUND BY ITS `create` LINE, NOT BY LINE NUMBER. The analysis describes the story
    /// as it was BUILT; the text being edited is the author's buffer, which moves the
    /// moment they type or accept another offer. An edit anchored to a stale line
    /// number lands wherever that many lines now reach.
    ///
    /// - Parameters:
    ///   - word: the word to add, as the prose spells it
    ///   - name: the thing's authored name, e.g. `tiring-house door`
    ///   - text: the text that will be edited — the open buffer, not the file
    /// - Returns: the edit, or nil when the block cannot be found or already answers
    ///   to the word
    static func addingWord(_ word: String, toThingNamed name: String, in text: String) -> WorldSourceEdit? {
        let lines = text.components(separatedBy: "\n")
        guard let start = indexOfCreateLine(named: name, in: lines) else { return nil }
        let head = lines[start]

        // Already answers to it, WORD by word: `aka cock, water valve` is two aliases
        // and four words, and the parser resolves on the words — so adding `water`
        // would write a head that changes nothing. The name's own words count too.
        let known = Set(head
            .lowercased()
            .split(whereSeparator: { !$0.isLetter && $0 != "-" && $0 != "'" })
            .map(String.init))
        if known.contains(word.lowercased()) { return nil }

        let offset = utf16Offset(ofLine: start, in: lines) + (head as NSString).length
        if head.range(of: " aka ") != nil {
            return WorldSourceEdit(range: NSRange(location: offset, length: 0),
                                   text: ", \(word)",
                                   line: start + 1,
                                   summary: "add “\(word)” to its aka words")
        }
        return WorldSourceEdit(range: NSRange(location: offset, length: 0),
                               text: " aka \(word)",
                               line: start + 1,
                               summary: "give it the aka word “\(word)”")
    }

    /// A NEW THING GOES NEXT TO WHAT NAMED IT, not at the end of the file (David's
    /// ruling). A story is read in the order it is written, and a tavern's fittings
    /// belong with the tavern; appending to the end scatters them across the file in
    /// the order the author happened to accept offers. The host need not be a room —
    /// *the pen* is named in a poet's topic list, and belongs beside the poet, in the
    /// room the poet is in. Only a passage that belongs to NOTHING — a story-level
    /// phrase with no owner at all — has no better place than the end.
    ///
    /// - Parameters:
    ///   - phrase: the phrase the prose used, as written
    ///   - placement: the room it goes in and the declaration it goes beside
    ///   - text: the text that will be edited — the open buffer, not the file
    /// - Returns: the edit, always — a story can always take one more declaration
    static func definingScenery(_ phrase: String,
                                placedBy placement: WorldRoomPlacement?,
                                in text: String) -> WorldSourceEdit {
        // Chord 4.2.0 (ADR-409 D1): a thing is declared singular or plural; a
        // declared scenery phrase reads as singular, as an undeclared one did.
        var block = "create the \(phrase)\n  a thing, singular, scenery\n"
        if let room = placement?.room { block += "  in the \(room)\n" }

        let lines = text.components(separatedBy: "\n")
        guard let host = placement?.host,
              let start = indexOfCreateLine(named: host, in: lines) else {
            // No host to sit beside: the end of the file, and the END of the file —
            // measured on the text being edited, never on a copy of it read from disk.
            return atEnd(of: text, lines: lines, block: block, summary: "declare “\(phrase)” as scenery")
        }

        let summary = placement?.room.map { "declare “\(phrase)” as scenery in the \($0)" }
            ?? "declare “\(phrase)” as scenery beside \(host)"
        // After the HOST's own block, and after the blank lines it ends on, so the new
        // declaration sits between what named it and whatever came next, rather than
        // inside the gap the author left.
        var after = indexOfBlockEnd(from: start, in: lines)
        while after < lines.count, lines[after].trimmingCharacters(in: .whitespaces).isEmpty { after += 1 }
        // The host is the last block in the file: nothing follows it to sit in front of,
        // so the declaration goes at the end. Measured as the start of a line past the
        // last, the offset would fall one beyond the text and the edit would be refused
        // (#857).
        if after >= lines.count {
            return atEnd(of: text, lines: lines, block: block, summary: summary)
        }
        let offset = utf16Offset(ofLine: after, in: lines)
        return WorldSourceEdit(range: NSRange(location: offset, length: 0),
                               text: block + "\n",
                               line: after + 1,
                               summary: summary)
    }

    /// A declaration appended to the end of the text, after one blank line.
    /// - Parameters:
    ///   - text: the text being edited
    ///   - lines: that text, split on newlines
    ///   - block: the declaration
    ///   - summary: what the offer was
    /// - Returns: the insertion at the text's end
    private static func atEnd(of text: String, lines: [String], block: String, summary: String) -> WorldSourceEdit {
        let length = (text as NSString).length
        let endsCleanly = text.hasSuffix("\n")
        return WorldSourceEdit(range: NSRange(location: length, length: 0),
                               text: (endsCleanly ? "\n" : "\n\n") + block,
                               line: lines.count + (endsCleanly ? 1 : 2),
                               summary: summary)
    }

    /// The fix a declaration needs from the language, out of a compose of the edited text.
    ///
    /// A declared scenery thing is `singular` (Chord 4.2.0), and on an ending the rules
    /// cannot pluralize (`roof`) compose refuses that and attaches the `of` form as a fix
    /// (ADR-409 D7.2). The fix to take is the one whose every edit lies inside the block
    /// the declaration wrote — never a fix for something else in the story (#845). The
    /// head works no word out: the form is the language's, through compose.
    ///
    /// - Parameters:
    ///   - records: the compose's diagnostics, run over the text after `edit` was applied
    ///   - edit: the declaration, as `definingScenery` returned it
    ///   - path: the story file the declaration went into
    /// - Returns: the record whose fix to apply, or nil when the block compiles as written
    static func declarationFix(in records: [ComposeDiagnosticRecord], for edit: WorldSourceEdit,
                               inFile path: String) -> ComposeDiagnosticRecord? {
        let body = edit.text.trimmingCharacters(in: CharacterSet(charactersIn: "\n"))
        let lines = edit.line...(edit.line + body.filter { $0 == "\n" }.count)
        return records.first { record in
            guard record.file == path, let fix = record.fix, !fix.edits.isEmpty else { return false }
            return fix.edits.allSatisfy { lines.contains($0.span.line) && lines.contains($0.span.endLine) }
        }
    }

    /// Open the line a thing's description goes on.
    ///
    /// Writes a blank line and an indent after the block's last clause — the shape
    /// every described thing in the corpus has — and stops. What goes on that line is
    /// prose, and prose is the author's; this only takes them to it with the cursor in
    /// the right column (ADR-321 Amendment 3).
    ///
    /// - Parameters:
    ///   - name: the thing's authored name
    ///   - text: the text that will be edited — the open buffer, not the file
    /// - Returns: the edit, or nil when the block cannot be found
    static func openingDescription(forThingNamed name: String, in text: String) -> WorldSourceEdit? {
        let lines = text.components(separatedBy: "\n")
        guard let start = indexOfCreateLine(named: name, in: lines) else { return nil }
        let end = indexOfBlockEnd(from: start, in: lines)
        let last = max(start, end - 1)
        let indent = last > start ? leadingWhitespace(of: lines[last]) : "  "

        let offset = utf16Offset(ofLine: last, in: lines) + (lines[last] as NSString).length
        return WorldSourceEdit(range: NSRange(location: offset, length: 0),
                               text: "\n\n\(indent)",
                               line: last + 3,
                               summary: "open a description line for \(name)")
    }

    /// Where a thing of this name is declared.
    ///
    /// Matches `create the Tavern`, `create Will Kemp` and `create the plot-board`
    /// alike — Chord's article is optional and the corpus uses both. The name ends
    /// at ` aka `, so `create the stopcock aka cock, water valve` is the stopcock.
    ///
    /// - Parameters:
    ///   - name: the authored name
    ///   - lines: the text, split on newlines
    /// - Returns: the 0-based index of its `create` line, or nil
    static func indexOfCreateLine(named name: String, in lines: [String]) -> Int? {
        let wanted = name.lowercased()
        for (index, line) in lines.enumerated() {
            guard !line.hasPrefix(" "), !line.hasPrefix("\t") else { continue }
            var trimmed = line.trimmingCharacters(in: .whitespaces).lowercased()
            guard trimmed.hasPrefix("create ") else { continue }
            trimmed = String(trimmed.dropFirst("create ".count))
            if trimmed.hasPrefix("the ") { trimmed = String(trimmed.dropFirst(4)) }
            if let aka = trimmed.range(of: " aka ") { trimmed = String(trimmed[..<aka.lowerBound]) }
            if trimmed == wanted { return index }
        }
        return nil
    }

    /// Where a block stops: the next line at column 0 that opens something else.
    ///
    /// Indentation scopes a Chord block, so anything unindented ends it — the next
    /// `create`, a `define`, a `##` divider, or the end of the text.
    ///
    /// - Parameters:
    ///   - start: the 0-based index of the block's opening line
    ///   - lines: the text, split on newlines
    /// - Returns: the 0-based index one past the block's last line
    static func indexOfBlockEnd(from start: Int, in lines: [String]) -> Int {
        var end = start + 1
        var lastContent = start + 1
        while end < lines.count {
            let line = lines[end]
            let blank = line.trimmingCharacters(in: .whitespaces).isEmpty
            if !blank && !line.hasPrefix(" ") && !line.hasPrefix("\t") { break }
            end += 1
            if !blank { lastContent = end }
        }
        return lastContent
    }

    /// The UTF-16 offset where a line begins.
    /// - Parameters:
    ///   - index: 0-based line index
    ///   - lines: the source, split on newlines
    /// - Returns: the offset of that line's first character
    private static func utf16Offset(ofLine index: Int, in lines: [String]) -> Int {
        var offset = 0
        for line in lines.prefix(index) { offset += (line as NSString).length + 1 }
        return offset
    }

    /// The indentation a line opens with.
    /// - Parameter line: the line to read
    /// - Returns: its leading whitespace, or two spaces when it has none
    private static func leadingWhitespace(of line: String) -> String {
        let indent = line.prefix { $0 == " " || $0 == "\t" }
        return indent.isEmpty ? "  " : String(indent)
    }
}
