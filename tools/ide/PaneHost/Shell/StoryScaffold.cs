// Creates a new Chord story (parity row 12) by rendering devkit's `story.story.template`
// into a chosen folder as `<id>.story`, with its config sidecar and a `.gitignore`. A port of
// StoryScaffold.swift. It writes no package.json, no src/ and no tsconfig: a `.story` needs
// none of them (ADR-258 D2), which is why this head stopped scaffolding through
// `sharpee init`, whose Chord scaffold still writes a package.json.
//
// THE STORY IS BORN WITH IDENTITY (ADR-309 D2). The config sidecar is written first and the
// header rendered from the same value, so the two agree from the first byte on disk.
//
// Public interface: StoryScaffold.Create, CreateAt, StoryId, DefaultAuthor, Info,
// StoryTemplateMissingException, StoryDirectoryNotEmptyException.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Diagnostics;
using System.Text.RegularExpressions;
using PaneHost.Hosting;

namespace PaneHost.Shell;

/// <summary>The story template could not be found where the scaffold looked.</summary>
public sealed class StoryTemplateMissingException : Exception
{
    /// <summary>Builds the refusal.</summary>
    /// <param name="name">The template's file name.</param>
    public StoryTemplateMissingException(string name) : base($"Story template is missing: {name}") { }
}

/// <summary>The folder a story was to be scaffolded into already holds something.</summary>
public sealed class StoryDirectoryNotEmptyException : Exception
{
    /// <summary>Builds the refusal.</summary>
    /// <param name="directory">The occupied folder.</param>
    public StoryDirectoryNotEmptyException(string directory)
        : base($"“{Path.GetFileName(Path.TrimEndingDirectorySeparator(directory))}” is not empty.") { }
}

/// <summary>Writes a new story folder from the template.</summary>
public static partial class StoryScaffold
{
    /// <summary>The author-provided metadata for a new story.</summary>
    /// <param name="Title">The title as typed; it goes into the story source unsanitised.</param>
    /// <param name="Author">The author's name.</param>
    /// <param name="Description">The one-line description.</param>
    public sealed record Info(string Title, string Author, string Description);

    /// <summary>The template's file name inside the template directory.</summary>
    public const string TemplateName = "story.story.template";

    /// <summary>The description a new story starts with.</summary>
    public const string DefaultDescription = "An interactive fiction adventure";

    private const string Gitignore = "dist/\n*.log\n.DS_Store";

    [GeneratedRegex("[^a-z0-9]+")]
    private static partial Regex NotIdCharacters();

    /// <summary>A title as a kebab-case story id: "The Lost Key" becomes "the-lost-key".</summary>
    /// <param name="title">The story title.</param>
    /// <returns>The id, or "my-story" when the title holds no letter or digit.</returns>
    public static string StoryId(string title)
    {
        var id = NotIdCharacters().Replace(title.ToLowerInvariant(), "-").Trim('-');
        return id.Length == 0 ? "my-story" : id;
    }

    /// <summary>
    /// Scaffolds a story into <paramref name="directory"/>: `&lt;id&gt;.config.json`, then
    /// `&lt;id&gt;.story` rendered from the template with the same IFID, then `.gitignore`.
    /// Creates the folder and any missing parents.
    /// </summary>
    /// <param name="directory">The story folder to write into.</param>
    /// <param name="info">The story's title, author and description.</param>
    /// <param name="templateDirectory">
    /// The directory holding <see cref="TemplateName"/>; null for <see cref="RepoPaths.StoryTemplates"/>.
    /// </param>
    /// <returns>The path of the `.story` file written.</returns>
    /// <exception cref="StoryDirectoryNotEmptyException">The folder holds a non-hidden entry. Nothing is written.</exception>
    /// <exception cref="StoryTemplateMissingException">No template was found. Nothing is written.</exception>
    public static string Create(string directory, Info info, string? templateDirectory = null)
    {
        ArgumentNullException.ThrowIfNull(info);
        if (StoryHome.IsOccupied(directory)) throw new StoryDirectoryNotEmptyException(directory);

        // Read before anything is created, so a missing template leaves no empty folder behind.
        var templates = templateDirectory ?? RepoPaths.StoryTemplates;
        var templateFile = templates is null ? null : Path.Combine(templates, TemplateName);
        if (templateFile is null || !File.Exists(templateFile)) throw new StoryTemplateMissingException(TemplateName);
        var template = File.ReadAllText(templateFile);

        Directory.CreateDirectory(directory);
        var id = StoryId(info.Title);
        var storyFile = Path.Combine(directory, id + ".story");
        var ifid = StoryHeaderIFID.Mint();
        StoryConfigStore.Write(new StoryConfig(ifid), StoryConfigStore.PathFor(storyFile));

        var rendered = template
            .Replace("{{STORY_ID}}", id)
            .Replace("{{STORY_TITLE}}", info.Title)
            .Replace("{{AUTHOR}}", info.Author)
            .Replace("{{IFID}}", ifid)
            .Replace("{{DESCRIPTION}}", info.Description);
        File.WriteAllText(storyFile, rendered);
        File.WriteAllText(Path.Combine(directory, ".gitignore"), Gitignore);
        return storyFile;
    }

    /// <summary>
    /// Creates the story the Create Story sheet asked for: checks the folder is free, then
    /// scaffolds it under the default author and description.
    /// </summary>
    /// <param name="directory">The folder the author chose.</param>
    /// <param name="title">The title as typed.</param>
    /// <param name="templateDirectory">The template directory; null for the default.</param>
    /// <returns>The new story, resolved as every opened story is.</returns>
    /// <exception cref="StoryAlreadyExistsException">The folder is occupied. Nothing is written.</exception>
    /// <exception cref="StoryTemplateMissingException">No template was found. Nothing is written.</exception>
    public static StoryProject CreateAt(string directory, string title, string? templateDirectory = null)
    {
        StoryHome.ResolveNewProjectDirectory(directory);
        var storyFile = Create(directory, new Info(title, DefaultAuthor(), DefaultDescription), templateDirectory);
        return StoryProject.Resolve(storyFile)
               ?? throw new InvalidOperationException($"the story written at {storyFile} does not resolve");
    }

    /// <summary>
    /// The name a new story is credited to: the account's full name where the platform will
    /// say it, else the login name, else "Anonymous". The author edits it in the header.
    /// </summary>
    public static string DefaultAuthor()
    {
        var full = OperatingSystem.IsWindows() ? null
            : OperatingSystem.IsLinux() ? FullNameFromPasswordEntry(RunForOutput("getent", "passwd", Environment.UserName))
            : RunForOutput("id", "-F");
        if (!string.IsNullOrWhiteSpace(full)) return full.Trim();
        return string.IsNullOrWhiteSpace(Environment.UserName) ? "Anonymous" : Environment.UserName;
    }

    /// <summary>
    /// The full name in one password-database entry, as <c>getent passwd &lt;user&gt;</c>
    /// prints it: seven colon-separated fields, the fifth being the GECOS field, whose first
    /// comma-separated part is the full name. GNU <c>id</c> has no <c>-F</c>, so this is how
    /// Linux says what macOS says with <c>id -F</c>.
    /// </summary>
    /// <param name="entry">The entry's line, or null when the lookup produced none.</param>
    /// <returns>The full name, or null when the entry has none or is not an entry.</returns>
    internal static string? FullNameFromPasswordEntry(string? entry)
    {
        if (string.IsNullOrWhiteSpace(entry)) return null;
        var fields = entry.Split('\n')[0].Trim().Split(':');
        if (fields.Length < 7) return null;
        var fullName = fields[4].Split(',')[0].Trim();
        return fullName.Length == 0 ? null : fullName;
    }

    /// <summary>Runs a short lookup command and returns what it printed.</summary>
    /// <param name="command">The program.</param>
    /// <param name="arguments">Its arguments, passed as given with no shell.</param>
    /// <returns>Standard output when the command exits 0 within two seconds; null when it does not, or cannot be started.</returns>
    private static string? RunForOutput(string command, params string[] arguments)
    {
        try
        {
            var start = new ProcessStartInfo(command)
            {
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
            };
            foreach (var argument in arguments) start.ArgumentList.Add(argument);
            using var lookup = Process.Start(start);
            if (lookup is null) return null;
            // Read without blocking, so the two seconds are a real limit: a directory
            // lookup that hangs (a slow LDAP or NSS source behind getent) is stopped and
            // the caller falls back to the login name, instead of the app waiting on it.
            var output = lookup.StandardOutput.ReadToEndAsync();
            if (!lookup.WaitForExit(2000))
            {
                try { lookup.Kill(entireProcessTree: true); } catch (InvalidOperationException) { /* it exited in between */ }
                return null;
            }
            return lookup.ExitCode == 0 ? output.GetAwaiter().GetResult() : null;
        }
        catch (Exception error) when (error is System.ComponentModel.Win32Exception or InvalidOperationException or IOException)
        {
            return null;
        }
    }
}
