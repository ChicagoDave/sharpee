// The window's half of exporting and importing the whole list of phrases (ADR-422 D9).
//
// AN EXPORT writes one file where the author says and changes nothing in the story. AN IMPORT
// goes in this order:
//
//   1. The file is read, or refused whole.
//   2. PhraseImport works out what it changes, and the compiler checks the story with those
//      changes made in a copy; the editor's text is not touched. An entry the check speaks
//      against is skipped, and what is left is checked again.
//   3. The author sees the summary, and imports or cancels.
//   4. The change lands as one transaction and is checked as an edit in the tab is
//      (ChangeOverridesAsync), and taken back when the story does not check as it did in 2.
//
// Public interface (internal, the route tests' seam): ExportPhrasesToAsync, ImportPhrasesFromAsync.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.ComponentModel;
using Avalonia.Platform.Storage;
using Avalonia.Threading;
using PaneHost.Hosting;
using PaneHost.Protocol;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    private static readonly FilePickerFileType CsvFiles = new("CSV, for a spreadsheet") { Patterns = new[] { "*.csv" } };
    private static readonly FilePickerFileType JsonFiles = new("JSON") { Patterns = new[] { "*.json" } };

    /// <summary>Asks where the list goes and in which format, and writes it there.</summary>
    private async Task ExportPhrasesAsync()
    {
        if (_project is null || LanguagePane.Package is not { } package) return;
        var picked = await StorageProvider.SaveFilePickerAsync(new FilePickerSaveOptions
        {
            Title = "Export the list of phrases",
            SuggestedFileName = $"{package.Locale.ToLowerInvariant()}-phrases.csv",
            DefaultExtension = "csv",
            FileTypeChoices = new[] { CsvFiles, JsonFiles },
            ShowOverwritePrompt = true,
        });
        if (picked?.TryGetLocalPath() is { } path) await ExportPhrasesToAsync(path);
    }

    /// <summary>Asks for a list to import, and imports it.</summary>
    private async Task ImportPhrasesAsync()
    {
        if (_project is null || LanguagePane.Package is null) return;
        var picked = await StorageProvider.OpenFilePickerAsync(new FilePickerOpenOptions
        {
            Title = "Import a list of phrases",
            FileTypeFilter = new[] { new FilePickerFileType("Lists of phrases") { Patterns = new[] { "*.csv", "*.json" } } },
        });
        if (picked.FirstOrDefault()?.TryGetLocalPath() is { } path) await ImportPhrasesFromAsync(path);
    }

    /// <summary>Writes every phrase of the package that a story can override, with the text the story uses, as the editor holds it.</summary>
    /// <param name="path">Where the file goes; `.json` makes it JSON, and any other name CSV.</param>
    /// <returns>True when the file was written.</returns>
    internal async Task<bool> ExportPhrasesToAsync(string path)
    {
        if (_project is not { } project || LanguagePane.Package is not { } package) return false;
        await _overrideTurn.WaitAsync();
        try
        {
            if (await OverridesToReadAsync(project) is not { } overrides) return false;
            var entries = PhraseImport.Export(package, overrides);
            await File.WriteAllBytesAsync(path, PhraseListFile.Write(PhraseListFile.FormatOf(path), package.Locale, entries));
            SayInReport($"{entries.Count:N0} phrases were exported to {Path.GetFileName(path)}.");
            return true;
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            _log.Line($"export phrases: {ex.GetType().Name}: {ex.Message}");
            SayInReport($"The list could not be exported: {ex.Message}");
            return false;
        }
        finally { _overrideTurn.Release(); }
    }

    /// <summary>Makes the story's overrides match a list, once the author has seen what that changes.</summary>
    /// <param name="path">The file.</param>
    /// <returns>True when the story was changed.</returns>
    internal async Task<bool> ImportPhrasesFromAsync(string path)
    {
        if (_project is not { } project || LanguagePane.Package is not { } package) return false;
        (PhraseImportPlan Plan, PhraseImportDraft? Draft, StoryOverrides Before)? worked;
        await _overrideTurn.WaitAsync();
        try
        {
            worked = await WorkOutImportAsync(project, package, path);
        }
        catch (OperationCanceledException) { return false; }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or InvalidOperationException or Win32Exception)
        {
            _log.Line($"import phrases: {ex.GetType().Name}: {ex.Message}");
            SayInReport($"The list could not be imported: {ex.Message}");
            return false;
        }
        finally { _overrideTurn.Release(); }

        if (worked is not var (plan, draft, before) || _project != project) return false;
        if (!await PhraseImportSummary.AskAsync(this, Path.GetFileName(path), plan) || draft is null) return false;
        if (!await ChangeOverridesAsync(SayInReport, (_, now) =>
                // The summary was made from the story as it was, whichever file has changed since.
                now.Texts.Count == before.Texts.Count && now.Texts.All(file => before.Texts.GetValueOrDefault(file.Key) == file.Value)
                    ? new OverrideChange(new PhraseEdit(draft.Transaction, null), draft.Expected)
                    : Refused("Your story changed after the summary was made, so nothing was imported. Import the file again."), needsFile: true))
            return false;
        SayInReport($"{Path.GetFileName(path)} was imported. Overrides written: {plan.Written}, changed: {plan.Changed}, undone: {plan.Undone}.");
        return true;
    }

    /// <summary>The story's overrides, when its check lets them be read; otherwise the report says why not.</summary>
    private async Task<StoryOverrides?> OverridesToReadAsync(StoryProject project)
    {
        var overrides = await CheckedOverridesAsync(project);
        if (_project != project) return null;
        if (overrides is { OnlyBreaks: true }) return overrides;
        SayInReport(overrides is null ? "Your story could not be checked, so nothing was done." : FixErrorsFirst);
        return null;
    }

    /// <summary>Works out what a file changes, with every entry the compiler speaks against left out.</summary>
    /// <returns>The plan, its draft when it changes something, and the check both were made from; null when there is none, and the report says why.</returns>
    private async Task<(PhraseImportPlan, PhraseImportDraft?, StoryOverrides)?> WorkOutImportAsync(StoryProject project, MessageCatalog package, string path)
    {
        var list = PhraseListFile.Read(await File.ReadAllBytesAsync(path, _languageStop.Token), package.Locale);
        if (list.Refusal is { } refusal)
        {
            SayInReport($"{Path.GetFileName(path)} was not imported. {refusal}");
            return null;
        }
        if (await OverridesToReadAsync(project) is not { } before) return null;
        var file = OverrideFileOf(project, package);
        if (file.Waits)
        {
            SayInReport(OverrideSourceEdit.NotImported(file));
            return null;
        }

        var story = Path.GetFullPath(project.StoryFile);
        var source = SourceIn(project, before);
        var plan = PhraseImport.Read(list.Entries, package, before, source);
        // Each time round leaves at least one entry out, so this ends.
        while (plan.Wants.Count > 0)
        {
            var draft = PhraseImport.Draft(plan, package.Locale, before, file, new PhraseSource(story, before.Texts[story]), source);
            var after = await CheckDraftAsync(project, draft);
            if (_project != project) return null;
            if (after is null)
            {
                SayInReport("Your story could not be checked with those phrases, so nothing was changed.");
                return null;
            }
            var bad = PhraseImport.Blame(plan, draft, package.Locale, before, after);
            if (bad.Count > 0)
            {
                plan = plan.Without(bad);
                continue;
            }
            if (WhyNot(before, after, draft.Expected) is { } why)
            {
                SayInReport($"{Path.GetFileName(path)} was not imported. {why}");
                return null;
            }
            var warned = plan.Wants.Where(want => want.Text is not null)
                .SelectMany(want => after.Of(want.Name, package.Locale)!.Warnings.Select(problem => new PhraseImportNote(want.Name, problem.Message)));
            return (plan with { Warnings = warned.ToArray() }, draft, before);
        }
        return (plan, null, before);
    }

    /// <summary>Checks the story with a draft's texts in place of the editor's, which stay as they are.</summary>
    /// <returns>What the check found; null when there was none to read.</returns>
    private async Task<StoryOverrides?> CheckDraftAsync(StoryProject project, PhraseImportDraft draft)
    {
        if (HostServices.Current.ToolchainShim is not { } shim) return null;
        var files = FilesOf(project).Read().Select(file => draft.Texts.TryGetValue(file.Path, out var text) ? file with { OpenText = text } : file)
            .Concat(draft.Transaction.Creations.Select(made => new SourceFile(made.Path, null, made.Text))).ToArray();
        var result = await ComposeCheck.RunAsync(HostServices.Current, shim, Array.Empty<string>(), project.StoryFile, files,
            line => Dispatcher.UIThread.Post(() => _log.Line($"import phrases: {line}")), _languageStop.Token);
        return result.Run is { } run ? StoryOverrides.From(run) : null;
    }
}
