// The window's played turn in an `--app-exit-state` run: one command typed into the real
// Play page, and the page's transcript read before and after it.
//
// WHY IT EXISTS: until 2026-12-13 the exit-state run loaded the Play page, restyled it,
// restarted it and made it throw, and never played it. "The page loaded" is not "a story
// can be played": the engine, the parser and the story's own bundle run only when a command
// is taken. On Windows this is the first place the built bundle is played in the web view
// at all.
//
// Public interface: none; ProbePlayTurnAsync is called by RunAppExitStateAsync.
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>The command the probe types: one every story's parser takes, and that always prints.</summary>
    private const string PlayTurnCommand = "look";

    // The built page brings its own input and transcript (devkit's templates/browser/index.html:
    // #command-input, #text-content). platform-browser's BrowserClient makes
    // #sharpee-input-field and #sharpee-main only for a page that has none, so the page's
    // own come first.

    /// <summary>JavaScript naming the Play page's command input, or null.</summary>
    private const string PlayInputElement =
        "(document.getElementById('command-input')||document.getElementById('sharpee-input-field'))";

    /// <summary>JavaScript naming the Play page's transcript element, or an empty object.</summary>
    private const string PlayTranscriptElement =
        "(document.getElementById('text-content')||document.getElementById('sharpee-main')||{})";

    /// <summary>How long the Play page's transcript is, in characters, as the page draws it.</summary>
    private const string PlayTranscriptLengthScript =
        "String((" + PlayTranscriptElement + ".innerText||'').length)";

    /// <summary>Whether the Play page has its command input, and it accepts typing.</summary>
    private const string PlayInputReadyScript =
        "(function(){var i=" + PlayInputElement + ";return String(!!i&&!i.disabled);})()";

    /// <summary>
    /// The `--app-exit-state` probe for a played turn: waits for the Play page's opening to
    /// stop growing, types <see cref="PlayTurnCommand"/> into the page's own input and presses
    /// Enter there, and logs the transcript's length before and after. The key press goes to
    /// the input element's own listener (platform-browser's InputManager); nothing is posted
    /// to the engine on the page's behalf.
    ///
    /// ITS LINE IS READ BY A SCRIPT. tools/ide/check-real-pages.sh passes a run only when a
    /// "play turn: typed" line shows the transcript longer after the command than before it
    /// and the input emptied. Change the wording here and there together; the script's own
    /// test holds a log of each kind.
    /// </summary>
    private async Task ProbePlayTurnAsync()
    {
        RightTabs.ActiveIndex = (int)RightTab.Play;
        await ShowRightTabAsync(RightTab.Play);

        var ready = false;
        for (var wait = 0; wait < 150 && !ready; wait++)
        {
            ready = await AnswerAsync(PlayWeb, PlayInputReadyScript) == "true";
            if (!ready) await Task.Delay(100);
        }
        if (!ready)
        {
            _log.Line("  play turn: FAILED — the Play page has no command input that accepts typing");
            return;
        }

        // The baseline is the opening once it has stopped arriving: text still landing from
        // the boot would otherwise count as the command's answer.
        var before = await SettledPlayTranscriptLengthAsync();
        if (before <= 0)
        {
            _log.Line($"  play turn: FAILED — the Play page's opening never settled (transcript length read {before})");
            return;
        }

        var command = System.Text.Json.JsonSerializer.Serialize(PlayTurnCommand);
        await EvaluateAsync(PlayWeb,
            "(function(){var i=" + PlayInputElement + "; i.focus(); i.value=" + command + ";"
            + "i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})); return 'typed';})()");

        var after = before;
        for (var wait = 0; wait < 100 && after <= before; wait++)
        {
            await Task.Delay(100);
            after = await PlayTranscriptLengthAsync();
        }
        if (after > before) after = Math.Max(after, await SettledPlayTranscriptLengthAsync());

        var answered = await AnswerAsync(PlayWeb,
            "(" + PlayTranscriptElement + ".innerText||'').slice(" + before + ").replace(/\\s+/g,' ').trim()");
        var emptied = await AnswerAsync(PlayWeb,
            "String((" + PlayInputElement + "||{}).value==='')") == "true";
        _log.Line($"  play turn: typed \"{PlayTurnCommand}\" and pressed Enter in the Play page's input; "
                  + $"transcript {before} → {after} character(s), the page answered \"{Trim(answered, 60)}\", "
                  + $"grew={after > before}, input emptied={emptied}");
    }

    /// <summary>The Play transcript's length now, or -1 when the page gave no number.</summary>
    private async Task<int> PlayTranscriptLengthAsync() =>
        int.TryParse(await AnswerAsync(PlayWeb, PlayTranscriptLengthScript), out var length) ? length : -1;

    /// <summary>
    /// The Play transcript's length once three readings 250 ms apart agree on a length above
    /// zero, or the last reading when they never do within 15 seconds.
    /// </summary>
    /// <returns>The settled length; zero or less when the page showed nothing or never settled.</returns>
    private async Task<int> SettledPlayTranscriptLengthAsync()
    {
        var last = -1;
        var same = 0;
        for (var wait = 0; wait < 60; wait++)
        {
            var length = await PlayTranscriptLengthAsync();
            same = length > 0 && length == last ? same + 1 : 0;
            if (same >= 2) return length;
            last = length;
            await Task.Delay(250);
        }
        return same >= 2 ? last : 0;
    }
}
