// StoryTarget.swift
// The one definition of what the IDE can open (ADR-258 D2/D8): a `.story` file,
// or a folder holding one at its top level. Recents filtering, session
// restoration, and project loading all gate on this — a stale TypeScript
// project is dropped rather than offered and failing at open time.
// Public interface: StoryTarget.storyFile(in:), isStoryProject(_:), openTarget(for:).
// Owner context: tools/ide — Workspace.

import Foundation

enum StoryTarget {

    /// The `.story` file the folder is organized around: prefers one named after
    /// the folder, else the alphabetically first at the top level. Nil for a
    /// non-Chord folder.
    static func storyFile(in url: URL) -> URL? {
        let fm = FileManager.default
        guard let entries = try? fm.contentsOfDirectory(at: url, includingPropertiesForKeys: nil,
                                                        options: [.skipsHiddenFiles]) else { return nil }
        let stories = entries.filter { $0.pathExtension == "story" }
            .sorted { $0.lastPathComponent < $1.lastPathComponent }
        let folderNamed = stories.first { $0.deletingPathExtension().lastPathComponent == url.lastPathComponent }
        return folderNamed ?? stories.first
    }

    /// True when `url` is something the IDE opens (D2): a `.story` file, or a
    /// folder containing one. False for anything else — including an ADR-185-era
    /// TypeScript story project (D8: dropped, never offered-then-failing).
    static func isStoryProject(_ url: URL) -> Bool {
        var isDir: ObjCBool = false
        guard FileManager.default.fileExists(atPath: url.path, isDirectory: &isDir) else { return false }
        if !isDir.boolValue { return url.pathExtension == "story" }
        return storyFile(in: url) != nil
    }

    /// What opening `url` means: the project folder to load and the `.story`
    /// file that is its Build target.
    struct OpenTarget: Equatable {
        /// The folder around the story (ADR-258 D2) — the project root.
        let projectFolder: URL
        /// The story the project is organized around.
        let story: URL
    }

    /// Resolves anything the IDE can be asked to open — a `.story` file from
    /// Finder or "Open With", or a project folder from the landing page — to
    /// the project it belongs to.
    ///
    /// A `.story` file opens its parent folder with THAT file as the target,
    /// even when the folder holds another story `storyFile(in:)` would prefer:
    /// the author asked for this one. A folder opens with `storyFile(in:)`.
    ///
    /// - Parameter url: a file or folder URL.
    /// - Returns: the target, or nil when `url` is missing or is neither a
    ///   `.story` file nor a folder holding one.
    static func openTarget(for url: URL) -> OpenTarget? {
        guard isStoryProject(url) else { return nil }
        var isDir: ObjCBool = false
        _ = FileManager.default.fileExists(atPath: url.path, isDirectory: &isDir)
        if isDir.boolValue {
            guard let story = storyFile(in: url) else { return nil }
            return OpenTarget(projectFolder: url, story: story)
        }
        return OpenTarget(projectFolder: url.deletingLastPathComponent(), story: url)
    }
}
