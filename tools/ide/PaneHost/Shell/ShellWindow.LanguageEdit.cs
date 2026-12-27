// The window's half of editing in the Language tab (ADR-422 D4, D5, D11): it hands the tab the
// overrides each check finds, lands the changes the tab asks for, and runs Check Overrides.
//
// THE COMPILER HAS THE LAST WORD. A change is made in this order:
//
//   1. The story is checked as the editor holds it, unless the last check read that text. The
//      check must have no errors, or none but overrides that break their contract.
//   2. A text that breaks the contract is not written: `sharpee preview` says why.
//   3. The change lands as one transaction, unsaved.
//   4. The story is checked again. The change is taken back, and the reason shown, when that
//      check has an error the first did not, or when the overrides it reports are not the ones
//      there were with this one change made to them.
//
// ONE AT A TIME. A change asked for while another is being checked waits for it, because each is
// worked out from the check that follows the one before.
//
// CHECK OVERRIDES reads the files on disk and saves nothing, so it does not go through
// RunToolchainAsync, which saves every open file first. It names the files that hold overrides
// and are not saved, because those were not tested as the editor has them.
//
// Exporting and importing the whole list is in ShellWindow.LanguageList.cs.
//
// Public interface (internal, the route tests' seam): Overrides, KeepOverrideAsync,
// UndoOverrideAsync, AddOverridesImportAsync, CheckOverridesAsync, LanguageEditsSettledAsync.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.ComponentModel;
using System.Text;
using System.Text.Json;
using PaneHost.Hosting;
using PaneHost.Protocol;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    private readonly SemaphoreSlim _overrideTurn = new(1, 1);
    private Task _languageEdits = Task.CompletedTask;
    /// <summary>The story the tab's typed texts belong to.</summary>
    private string? _languageStory;

    /// <summary>A change to the overrides, and what the story's overrides must be once it is made.</summary>
    /// <param name="Edit">The change.</param>
    /// <param name="Expected">The signature of every override afterwards, in any order; null when that is not known beforehand.</param>
    private sealed record OverrideChange(PhraseEdit Edit, IEnumerable<string>? Expected);

    /// <summary>The open story's overrides, as its last check found them; null before a check.</summary>
    internal StoryOverrides? Overrides =>
        _project is { } project && _composeRun is { } run && run.StoryFile == Path.GetFullPath(project.StoryFile) ? StoryOverrides.From(run) : null;

    private void WireLanguageEdits()
    {
        var pane = LanguagePane;
        pane.Typed += (message, text, typed) => Begin(PreviewTypedAsync(message, text, typed));
        pane.KeepRequested += (row, text, typed) =>
            Begin(KeepOverrideAsync(row, text.Index, typed, why => pane.Say(text, typed, why), () => pane.Kept(text, typed)));
        pane.KeepStoryRequested += (row, text, typed) =>
            Begin(KeepPhraseTextAsync(row, typed, why => pane.Say(text, typed, why), () => pane.Kept(text, typed), text.Index));
        pane.UndoRequested += row => Begin(UndoOverrideAsync(row, SayInReport));
        pane.AddImport.Click += (_, _) => Begin(AddOverridesImportAsync(SayInReport));
        pane.Check.Click += (_, _) => Begin(CheckOverridesAsync());
        pane.Export.Click += (_, _) => Begin(ExportPhrasesAsync());
        pane.Import.Click += (_, _) => Begin(ImportPhrasesAsync());

        void Begin(Task asked) => _languageEdits = Task.WhenAll(_languageEdits, asked);
    }

    /// <summary>Waits until everything the author has asked of the tab is done, and the tab shows it.</summary>
    internal async Task LanguageEditsSettledAsync()
    {
        while (!_languageEdits.IsCompleted) await _languageEdits;
        await EditCheckSettledAsync();
        await LanguageSettledAsync();
    }

    private void SayInReport(string why) => LanguagePane.ShowReport(new[] { new LanguageReportLine(why) });

    /// <summary>Hands the tab the last check's overrides, and asks how their texts read.</summary>
    private void ShowOverrides()
    {
        // What was typed or found in one story says nothing about the next.
        if (_languageStory != _project?.StoryFile)
        {
            _languageStory = _project?.StoryFile;
            LanguagePane.ForgetStory();
        }
        if (LanguagePane.Package is null) return;
        LoadOverrides();
        _languageWork = After(_languageWork, ShowOverridePreviewsAsync);
    }

    private void LoadOverrides()
    {
        if (LanguagePane.Package is not { } package) return;
        var file = _project is { } project ? OverrideFileOf(project, package) : null;
        LanguagePane.LoadOverrides(Overrides?.In(package.Locale) ?? Array.Empty<ComposeOverride>(),
            file is { Waits: true } ? OverrideSourceEdit.NotImported(file) : null);
    }

    private OverrideFile OverrideFileOf(StoryProject project, MessageCatalog package) =>
        OverrideFile.Find(Path.GetFullPath(project.StoryFile), package.Locale, CurrentOrDiskText);

    /// <summary>Asks for the preview of every text the story overrides a message with, and shows them.</summary>
    private async Task ShowOverridePreviewsAsync()
    {
        if (PhrasePreviews is not { } service || LanguagePane.Package is not { } package || LanguagePane.Voice is not { } voice) return;
        var ids = package.Messages.Where(m => m.Alias is not null).ToDictionary(m => m.Alias!, m => m.Id);
        // A verbatim text prints as it is, so there is nothing to ask.
        var overrides = (Overrides?.In(package.Locale) ?? Array.Empty<ComposeOverride>())
            .Where(o => !o.Verbatim && ids.ContainsKey(o.Name)).DistinctBy(o => o.Name).ToArray();
        if (overrides.Length == 0) return;
        var previews = await service.PreviewAllAsync(
            overrides.SelectMany(o => o.Texts.Select(text => (ids[o.Name], text.Text))).ToArray(), voice.Id, PreviewFor.Overrides);
        if (_languageStop.IsCancellationRequested || previews is null) return;
        var next = 0;
        LanguagePane.ShowOverridePreviews(voice, overrides.ToDictionary(o => o.Name, o =>
        {
            var its = previews.Skip(next).Take(o.Texts.Count).ToArray();
            next += o.Texts.Count;
            return (IReadOnlyList<PhrasePreview>)its;
        }));
    }

    private async Task PreviewTypedAsync(MessageCatalogEntry message, LanguageText text, string typed)
    {
        if (PhrasePreviews is not { } service || LanguagePane.Voice is not { } voice) return;
        if (await service.PreviewAsync(message.Id, OverrideText.AsSource(typed), voice.Id) is { } preview)
            LanguagePane.ShowTyped(text, typed, preview);
    }

    /// <summary>
    /// Keeps a text for one of the package's phrases: as a new override, or in the override the
    /// story has already.
    /// </summary>
    /// <param name="row">The phrase, as the author saw it.</param>
    /// <param name="index">Which of its texts, from 0.</param>
    /// <param name="typed">The text as typed.</param>
    /// <param name="say">Shows why nothing was changed.</param>
    /// <param name="kept">Called when the story holds the text.</param>
    /// <returns>True when the story holds the text.</returns>
    internal async Task<bool> KeepOverrideAsync(LanguageRow.PackagePhrase row, int index, string typed, Action<string> say, Action kept)
    {
        if (LanguagePane.Package is not { } package || row.Message.Alias is not { } name) return false;
        if (row.Override?.Verbatim != true && PhrasePreviews is { } service && LanguagePane.Voice is { } voice && !string.IsNullOrWhiteSpace(typed)
            && await service.PreviewAsync(row.Message.Id, OverrideText.AsSource(typed), voice.Id, PreviewFor.Writing) is { Problem: { } problem })
        {
            say($"{problem} {LanguageRow.PackagePhrase.Variables(row.Message)}");
            return false;
        }

        var done = await ChangeOverridesAsync(say, (project, before) =>
        {
            var expected = before.All.Select(o => StoryOverrides.Signature(o));
            if (before.Of(name, package.Locale) is not { } of)
            {
                // Another one was seen, and it has gone.
                if (row.Override is not null) return Refused($"{name} just changed. Try again in a moment.");
                var story = Path.GetFullPath(project.StoryFile);
                var edit = OverrideSourceEdit.Write(name, typed, OverrideFileOf(project, package), new PhraseSource(story, before.Texts[story]));
                return new OverrideChange(edit, expected.Append(StoryOverrides.Signature(name, package.Locale, null, false, false,
                    new[] { OverrideText.Kept(typed, verbatim: false) })));
            }
            string? Text(ComposeOverride? its) => its?.Texts.ElementAtOrDefault(index) is { } text ? OverrideText.ForEditing(text.Text, its.Verbatim) : null;
            // Asked for twice: the first time wrote it. Otherwise the text changed has to be the one the author saw.
            if (Text(of) != OverrideText.Kept(typed, of.Verbatim)
                && (row.Override is not { } seen || seen.Texts.Count != of.Texts.Count || Text(seen) != Text(of)))
                return Refused($"{name} just changed. Try again in a moment.");
            return new OverrideChange(OverrideSourceEdit.ChangeText(of, index, typed, SourceIn(project, before)),
                before.All.Select(o => ReferenceEquals(o, of)
                    ? StoryOverrides.Signature(o, index, OverrideText.Kept(typed, of.Verbatim)) : StoryOverrides.Signature(o)));
        }, needsFile: true);
        if (done) kept();
        return done;
    }

    /// <summary>Takes a phrase's override out, wherever it is written.</summary>
    /// <param name="row">The phrase, as the author saw it.</param>
    /// <param name="say">Shows why nothing was changed.</param>
    /// <returns>True when the story no longer overrides the phrase.</returns>
    internal Task<bool> UndoOverrideAsync(LanguageRow.PackagePhrase row, Action<string> say) =>
        ChangeOverridesAsync(say, (project, before) =>
        {
            var name = row.Name;
            if (LanguagePane.Package is not { } package || before.Of(name, package.Locale) is not { } of)
                return Refused($"Your story no longer overrides {name}.");
            return new OverrideChange(OverrideSourceEdit.Remove(of, before.All, SourceIn(project, before)),
                before.All.Where(o => !ReferenceEquals(o, of)).Select(o => StoryOverrides.Signature(o)));
        });

    /// <summary>
    /// Adds the line that imports the overrides file, when the file is there and nothing imports
    /// it. An override in it that breaks its contract does not stop this: the tab can mend it.
    /// </summary>
    /// <param name="say">Shows why nothing was changed.</param>
    /// <returns>True when the story imports the file.</returns>
    internal Task<bool> AddOverridesImportAsync(Action<string> say) =>
        ChangeOverridesAsync(say, (project, before) =>
        {
            if (LanguagePane.Package is not { } package) return Refused("There is no list of phrases to change.");
            var story = Path.GetFullPath(project.StoryFile);
            return new OverrideChange(OverrideSourceEdit.AddImport(OverrideFileOf(project, package), new PhraseSource(story, before.Texts[story])), null);
        });

    private static OverrideChange Refused(string why) => new(PhraseEdit.Refused(why), null);

    /// <summary>The file a span names, with the text the check read for it; null when it is not one of the story's.</summary>
    private static Func<string?, PhraseSource?> SourceIn(StoryProject project, StoryOverrides checkedStory) => file =>
        PhrasePath(project, file) is var path && checkedStory.Texts.TryGetValue(path, out var text) ? new PhraseSource(path, text) : null;

    /// <summary>Makes one change to the story's overrides, by the steps in this file's header.</summary>
    /// <param name="say">Shows why nothing was changed.</param>
    /// <param name="change">Works the change out from the check of the story as it stands.</param>
    /// <param name="needsFile">True when the change waits until an overrides file that is there is imported.</param>
    /// <returns>True when the story holds the change, one that changes nothing included.</returns>
    private async Task<bool> ChangeOverridesAsync(Action<string> say, Func<StoryProject, StoryOverrides, OverrideChange> change, bool needsFile = false)
    {
        if (_project is not { } project) return false;
        await _overrideTurn.WaitAsync();
        try
        {
            if (await CheckedOverridesAsync(project) is not { } before)
            {
                if (_project == project) say("Your story could not be checked, so nothing was changed.");
                return false;
            }
            if (!before.OnlyBreaks)
            {
                say(FixErrorsFirst);
                return false;
            }
            if (needsFile && LanguagePane.Package is { } package && OverrideFileOf(project, package) is { Waits: true } waiting)
            {
                say(OverrideSourceEdit.NotImported(waiting));
                return false;
            }

            var (edit, expected) = change(project, before);
            if (!LandPhraseEdit(edit, say)) return false;
            if (edit.Transaction is not { } transaction) return true;

            var after = await CheckedOverridesAsync(project);
            if (_project != project) return false;
            if (WhyNot(before, after, expected) is not { } why) return true;

            var files = FilesOf(project);
            if (Undone(transaction))
            {
                say("The change was undone before it was checked.");
                return false;
            }
            if (files.TakeBack(transaction) is TransactionResult.Refused refused)
            {
                say($"{why} The change could not be taken back, because {Path.GetFileName(refused.File)} {refused.Reason}. Undo it in the editor.");
                return false;
            }
            say(why);
            // The tab shows the story as it is again before another change is worked out.
            await CheckNowAsync(project);
            return false;
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            _log.Line($"language tab: {ex.GetType().Name}: {ex.Message}");
            say($"One of your story’s files could not be read: {ex.Message}");
            return false;
        }
        finally
        {
            _overrideTurn.Release();
        }
    }

    /// <summary>Why the check after a change does not bear the change out; null when it does.</summary>
    private static string? WhyNot(StoryOverrides before, StoryOverrides? after, IEnumerable<string>? expected)
    {
        if (after is null) return "Your story could not be checked with that change, so it was taken back.";
        var errors = after.NewErrors(before);
        // An import can bring in overrides that break their contract, which the tab can mend.
        if (expected is null)
        {
            var breaks = after.All.SelectMany(o => o.Breaks).Select(problem => problem.Message).ToHashSet();
            return after.OnlyBreaks ? null : (errors.FirstOrDefault(error => !breaks.Contains(error.Message)) ?? after.Errors[0]).Message;
        }
        if (errors.Count > 0) return errors[0].Message;
        return expected.Order(StringComparer.Ordinal).SequenceEqual(after.All.Select(o => StoryOverrides.Signature(o)).Order(StringComparer.Ordinal))
            ? null
            : "Chord does not read that text back as you wrote it, so it was not kept.";
    }

    /// <summary>Whether the author has undone a landed change: every file it changed reads as it did before.</summary>
    private bool Undone(SourceTransaction transaction) =>
        transaction.ComputedAgainst.All(file => CurrentOrDiskText(file.Key) == file.Value)
        && transaction.Creations.All(file => CurrentOrDiskText(file.Path) is null);

    /// <summary>Checks the story as the editor holds it, now.</summary>
    private async Task CheckNowAsync(StoryProject project)
    {
        _editCheck.NoteEdit(stop => CheckWhileTypingAsync(project, stop));
        await EditCheckSettledAsync();
    }

    /// <summary>
    /// The overrides from a check of the story as it is held now, checking again when the last
    /// one read another text. A build or another command stops the check while typing, so one
    /// that was stopped is asked for again; it waits for the command to end.
    /// </summary>
    /// <returns>Null when the story could not be checked, or was left.</returns>
    private async Task<StoryOverrides?> CheckedOverridesAsync(StoryProject project)
    {
        await EditCheckSettledAsync();
        for (var tries = 0; tries < 5 && _project == project && !Current(); tries++) await CheckNowAsync(project);
        return _project == project && Current() ? Overrides : null;

        bool Current()
        {
            if (Overrides is not { } last) return false;
            var files = FilesOf(project).Read();
            return files.Count == last.Texts.Count
                && files.All(file => last.Texts.TryGetValue(file.Path, out var read) && CurrentOrDiskText(file.Path) == read);
        }
    }

    /// <summary>Runs `sharpee overrides` over the saved story and lists what breaks its contract.</summary>
    internal async Task CheckOverridesAsync()
    {
        if (_project is not { } project || HostServices.Current.ToolchainShim is not { } shim) return;
        var printed = new StringBuilder();
        var said = new List<string>();
        OverrideList? list = null;
        try
        {
            await HostServices.Current.RunAsync(shim, new[] { "overrides", Path.GetFullPath(project.StoryFile), "--json" },
                project.Folder, line => printed.AppendLine(line), said.Add, _languageStop.Token);
            list = JsonSerializer.Deserialize<OverrideList>(printed.ToString());
        }
        catch (OperationCanceledException) { return; }
        catch (Exception ex) when (ex is JsonException or InvalidOperationException or IOException or Win32Exception)
        {
            _log.Line($"check overrides: {ex.GetType().Name}: {ex.Message}");
        }
        if (_project != project) return;
        if (list is not { SchemaVersion: OverrideList.SchemaVersionValue })
        {
            SayInReport($"The overrides could not be tested.{(said.Count == 0 ? "" : " Sharpee said: " + string.Join(" ", said))}");
            return;
        }

        var broken = list.Overrides.Where(o => o.Contract == ContractVerdict.Broken).ToArray();
        var lines = new List<LanguageReportLine>
        {
            new(list.Overrides.Count == 0 ? "Your saved story overrides no phrases."
                : broken.Length == 0 ? $"All {list.Overrides.Count} overrides in your saved story keep their contracts."
                : $"{broken.Length} of the {list.Overrides.Count} overrides in your saved story break their contracts."),
        };
        // What the overrides of the open text are in counts too: a new one is on no disk yet.
        var holding = list.Overrides.Select(o => Path.GetFullPath(o.File))
            .Concat(Overrides?.All.Select(o => PhrasePath(project, o.Span.File)) ?? Array.Empty<string>()).ToHashSet(StringComparer.Ordinal);
        var unsaved = FilesOf(project).Read().Where(file => file.Unsaved && holding.Contains(file.Path)).Select(file => Path.GetFileName(file.Path)).ToArray();
        if (unsaved.Length > 0)
            lines.Add(new($"Not saved: {string.Join(", ", unsaved)}. The overrides changed there since the last save were not tested."));
        if (said.Any(line => line.Contains("other error", StringComparison.Ordinal))) lines.Add(new("Your saved story has other errors, so an override may be missing from this list."));
        lines.AddRange(broken.SelectMany(o => o.Breaks.Select(problem => new LanguageReportLine(
            $"{o.Name}, {Path.GetFileName(o.File)} line {problem.Start.Line}: {problem.Message}",
            () => _ = RevealAsync(new IndexSpan(o.File, problem.Start.Line, problem.Start.Column))))));
        LanguagePane.ShowReport(lines);
    }
}
