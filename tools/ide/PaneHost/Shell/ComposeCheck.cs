// One check of a story's buffer through `compose --json` (ADR-258 D5), for the Avalonia
// head's Problems surface and its Index. Like the macOS head's ComposeRunner it runs without
// `--check`, so a clean compile also returns the IR the Index is drawn from (ADR-258 D6).
//
// A check reads the text Chord Ava holds for every source file (ADR-416 D2). When every one
// matches the disk, compose is given the story file itself. Otherwise each is written into a
// hidden folder beside the story's folder, at the same path relative to the story file, and
// compose is given the copy: beside, not inside, so that an import climbing out of the story's
// folder still reaches the real file. The copy is removed whatever happens, and the records
// naming it are mapped back to the real files. The run keeps the text it composed for every
// file, which is what decides whether a fix is still current (ComposeProblems.CurrentFixes).
//
// Out of the window so it can be run against a real compose: the shell supplies the
// toolchain command and a line sink for stderr, and keeps the result.
//
// Public interface: ComposeCheck.CopyPrefix, ComposeCheck.Result, ComposeCheck.RunAsync.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Hosting;

namespace PaneHost.Shell;

public static class ComposeCheck
{
    /// <summary>How the name of the hidden copy's folder begins; the story folder's name and a fresh id follow.</summary>
    public const string CopyPrefix = ".sharpee-compose-";

    /// <summary>
    /// A finished check: the compose's exit code, its run (null when it printed no readable
    /// payload), and the IR a clean compile emitted (null when it failed or printed none).
    /// </summary>
    public sealed record Result(int Exit, ComposeRun? Run, PaneHost.Protocol.ComposeStoryIR? Ir = null);

    /// <summary>Checks the story as the maps hold it.</summary>
    /// <param name="host">The process runner.</param>
    /// <param name="executable">The toolchain command: the `sharpee` shim, or `node` for an in-repo CLI.</param>
    /// <param name="prefix">Arguments before `compose` (the CLI script, when <paramref name="executable"/> is node).</param>
    /// <param name="storyFile">The story file.</param>
    /// <param name="files">The story's source files; one with no open text is read from disk here.</param>
    /// <param name="onStderr">Where compose's stderr lines go.</param>
    /// <param name="cancellation">Stops the compose.</param>
    /// <returns>The exit code and the run; the run's records name the real files, never the copy.</returns>
    /// <exception cref="IOException">A source file could not be read, or the copy could not be written.</exception>
    /// <exception cref="UnauthorizedAccessException">The same, refused by the file system.</exception>
    public static async Task<Result> RunAsync(
        IHostServices host, string executable, IReadOnlyList<string> prefix, string storyFile,
        IReadOnlyList<SourceFile> files, Action<string> onStderr, CancellationToken cancellation)
    {
        storyFile = Path.GetFullPath(storyFile);
        var folder = Path.GetDirectoryName(storyFile)!;

        var composed = new Dictionary<string, string>(StringComparer.Ordinal);
        var unsaved = false;
        foreach (var file in files)
        {
            var onDisk = File.Exists(file.Path) ? await File.ReadAllTextAsync(file.Path, cancellation) : null;
            // Gone since the list was read, and not open: compose will not find it either.
            if ((file.OpenText ?? onDisk) is not { } text) continue;
            composed[file.Path] = text;
            unsaved |= !string.Equals(text, onDisk, StringComparison.Ordinal);
        }

        var copy = unsaved
            ? Path.Combine(Path.GetDirectoryName(folder) ?? folder,
                CopyPrefix + Path.GetFileName(folder) + "-" + Guid.NewGuid().ToString("N")[..8])
            : null;
        var target = copy is null ? storyFile : Path.Combine(copy, Path.GetFileName(storyFile));

        var stdout = new System.Text.StringBuilder();
        int exit;
        try
        {
            // Inside the try: a check stopped while the copy is being written (the check while
            // typing is stopped by every newer edit) must still take it away.
            if (copy is not null)
            {
                foreach (var (path, text) in composed)
                {
                    var mirrored = Path.Combine(copy, Path.GetRelativePath(folder, path));
                    Directory.CreateDirectory(Path.GetDirectoryName(mirrored)!);
                    await File.WriteAllTextAsync(mirrored, text, cancellation);
                }
            }
            exit = await host.RunAsync(executable, prefix.Concat(new[] { "compose", target, "--json" }).ToList(),
                folder, line => stdout.AppendLine(line), onStderr, cancellation);
        }
        finally
        {
            if (copy is not null && Directory.Exists(copy)) Directory.Delete(copy, recursive: true);
        }

        if (ComposeProblems.Read(stdout.ToString()) is not { } payload) return new Result(exit, null);
        var records = payload.Diagnostics
            .Select(r => copy is null ? r : r with { File = RealPath(r.File, copy, folder) })
            .ToList();
        return new Result(exit, new ComposeRun(storyFile, composed, records)
        {
            Overrides = payload.Overrides ?? Array.Empty<PaneHost.Protocol.ComposeOverride>(),
        }, payload.Ir);
    }

    /// <summary>The real file a record's path in the copy stands for; a path outside the copy is itself.</summary>
    private static string RealPath(string recorded, string copy, string folder)
    {
        var full = Path.GetFullPath(recorded);
        return full.StartsWith(copy + Path.DirectorySeparatorChar, StringComparison.Ordinal)
            ? Path.Combine(folder, Path.GetRelativePath(copy, full))
            : full;
    }
}
