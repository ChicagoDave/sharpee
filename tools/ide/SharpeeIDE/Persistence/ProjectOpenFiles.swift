// ProjectOpenFiles.swift
// Each project's open editor tabs, remembered across project switches and launches, so
// opening another story swaps the editor's set of open files rather than discarding it or
// mixing two stories' tabs (#390). The PaneHost counterpart is ShellState.OpenFilesOf /
// RememberOpenFiles: the same rule in both heads.
// Public interface: ProjectOpenFiles (the value), ProjectOpenFilesStore (load/remember).
// Owner context: tools/ide — Persistence.

import Foundation

/// One project's remembered tabs: its open files in tab order and the active one.
struct ProjectOpenFiles: Equatable {
    /// The open files that still exist, in tab order.
    var files: [URL]
    /// The active tab's index into `files`; nil when there are none.
    var active: Int?

    static let none = ProjectOpenFiles(files: [], active: nil)
}

enum ProjectOpenFilesStore {

    static let key = "SharpeeProjectOpenFiles"

    private struct Entry: Codable {
        var files: [String]
        var active: Int?
    }

    /// The tabs `project` had open when it was last left or persisted: only the files that
    /// still exist, with the active tab found by FILE, since skipping a deleted file shifts
    /// the ones after it. `.none` when the project was never remembered.
    static func load(for project: URL, from defaults: UserDefaults = .standard) -> ProjectOpenFiles {
        guard let entry = all(defaults)[keyFor(project)] else { return .none }
        let activeFile = entry.active.flatMap { entry.files.indices.contains($0) ? entry.files[$0] : nil }
        let surviving = entry.files.filter { FileManager.default.fileExists(atPath: $0) }
        guard !surviving.isEmpty else { return .none }
        let active = activeFile.flatMap { surviving.firstIndex(of: $0) }
            ?? min(max(entry.active ?? 0, 0), surviving.count - 1)
        return ProjectOpenFiles(files: surviving.map { URL(fileURLWithPath: $0) }, active: active)
    }

    /// Remembers `files` (tab order) and the active tab for `project`, replacing what was there.
    static func remember(_ files: [URL], active: Int?, for project: URL,
                         in defaults: UserDefaults = .standard) {
        var entries = all(defaults)
        entries[keyFor(project)] = Entry(files: files.map { $0.standardizedFileURL.path }, active: active)
        guard let data = try? JSONEncoder().encode(entries) else { return }
        defaults.set(data, forKey: key)
    }

    private static func all(_ defaults: UserDefaults) -> [String: Entry] {
        guard let data = defaults.data(forKey: key),
              let entries = try? JSONDecoder().decode([String: Entry].self, from: data) else { return [:] }
        return entries
    }

    private static func keyFor(_ project: URL) -> String {
        project.standardizedFileURL.path
    }
}
