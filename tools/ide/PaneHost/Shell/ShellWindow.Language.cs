// The window's half of the Language tab (ADR-422 D1 to D3): it reads the package's messages
// from the toolchain the first time the tab is shown, asks the package for their previews,
// and hands the tab the story's phrases after every check.
//
// Its edits are in ShellWindow.LanguageEdit.cs.
//
// READ ONCE. A window's toolchain does not change, so a list that was read is kept. One that
// could not be read is asked for again the next time the tab is shown, so an author who
// updates Sharpee does not have to open the app again.
//
// Public interface (internal, for the route tests): LanguagePane, LanguageSettledAsync,
// PhrasePreviews.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Hosting;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    private readonly CancellationTokenSource _languageStop = new();
    private Task _languageWork = Task.CompletedTask;
    private bool _languageRead;

    /// <summary>The Language work tab.</summary>
    internal LanguageTabView LanguagePane { get; } = new();

    /// <summary>The running `sharpee preview`; null until the package's messages have been read.</summary>
    internal PhrasePreviewService? PhrasePreviews { get; private set; }

    /// <summary>Waits until the tab's list and previews are in, or are known not to be coming.</summary>
    internal async Task LanguageSettledAsync()
    {
        // A voice picked while the list was being read adds to the work.
        while (!_languageWork.IsCompleted) await _languageWork;
    }

    private void WireLanguage()
    {
        LanguageHost.Children.Add(LanguagePane);
        LanguagePane.VoicePicked += () => _languageWork = After(_languageWork, async () =>
        {
            await ShowPreviewsAsync();
            await ShowOverridePreviewsAsync();
        });
        WireLanguageEdits();
        FontPreference.Changed += LanguagePane.Redraw;
        Closed += (_, _) => FontPreference.Changed -= LanguagePane.Redraw;
    }

    private static async Task After(Task earlier, Func<Task> next)
    {
        await earlier;
        await next();
    }

    /// <summary>Reads the package's messages, unless they are read or being read.</summary>
    private void StartLanguage()
    {
        if (_languageRead || !_languageWork.IsCompleted) return;
        _languageWork = ReadLanguageAsync();
    }

    private async Task ReadLanguageAsync()
    {
        var host = HostServices.Current;
        LanguageCatalog catalog;
        try
        {
            catalog = await LanguageCatalog.ReadAsync(host, _languageStop.Token);
        }
        catch (OperationCanceledException)
        {
            return;
        }
        if (_languageStop.IsCancellationRequested) return;
        if (catalog.Messages is not { } messages)
        {
            _log.Line($"language tab: no phrases — {catalog.Why}");
            LanguagePane.ShowNoPackage(catalog.Why!);
            return;
        }

        _languageRead = true;
        _log.Line($"language tab: {messages.Messages.Count} message(s) of {messages.LanguageName} ({messages.Locale})");
        LanguagePane.LoadPackage(messages);
        LoadOverrides();
        // The list came from this shim, so it is there.
        var shim = host.ToolchainShim!;
        PhrasePreviews = new PhrasePreviewService(() => host.StartInfo(shim, new[] { "preview" }));
        await ShowPreviewsAsync();
        await ShowOverridePreviewsAsync();
    }

    /// <summary>Asks for every phrase's preview in the voice picked, and shows them.</summary>
    private async Task ShowPreviewsAsync()
    {
        if (PhrasePreviews is not { } service || LanguagePane.Package is not { } package || LanguagePane.Voice is not { } voice) return;
        var previews = await service.PreviewAllAsync(package.Messages.Select(m => (m.Id, m.Template)).ToArray(), voice.Id);
        if (_languageStop.IsCancellationRequested) return;
        if (previews is not null)
            LanguagePane.ShowPreviews(voice, package.Messages.Zip(previews).ToDictionary(pair => pair.First.Id, pair => pair.Second));
        else if (service.Off is { } why)
        {
            _log.Line($"language tab: {why} {service.LastError}");
            LanguagePane.ShowNoPreviews(why);
        }
    }

    /// <summary>Stops the read and the preview process with the window.</summary>
    private void StopLanguage()
    {
        _languageStop.Cancel();
        PhrasePreviews?.Dispose();
    }
}
