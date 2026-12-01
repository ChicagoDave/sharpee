// The landing page an author meets at launch (parity row 11, GH #479): the product name, the
// five most recent stories, and Open… / Create Story / Close. A port of
// LandingPageViewController.swift. It CHOOSES only: opening, scaffolding and quitting belong
// to LaunchGate, so the page never owns a file dialog or the app's lifetime.
//
// THERE IS NO WAY TO WAVE IT AWAY. It has no close button and no Escape, because an app with
// no story open and no way back to this page is the state the page exists to prevent. It
// closes when the author chooses, or when the app withdraws it because a story was opened by
// another route (a Finder double-click, File ▸ Open Project…).
//
// Public interface: LandingPage(recents), Choice, Chosen, AskAsync, Withdraw, Heading,
// RowTitle, RowPath, and the automation ids OpenId, CreateStoryId, QuitId, RecentId.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Automation;
using Avalonia.Controls;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>The launch page: recent stories and the three ways forward.</summary>
public sealed class LandingPage : Window
{
    /// <summary>What the author picked. There is no cancel: the page cannot be dismissed.</summary>
    public abstract record Choice
    {
        private Choice() { }

        /// <summary>One of the listed stories.</summary>
        /// <param name="StoryFile">The story's `.story` path.</param>
        public sealed record OpenRecent(string StoryFile) : Choice;

        /// <summary>Open…: choose a project folder.</summary>
        public sealed record Open : Choice;

        /// <summary>Create Story.</summary>
        public sealed record CreateStory : Choice;

        /// <summary>Close the app.</summary>
        public sealed record Quit : Choice;
    }

    /// <summary>The Open… button's automation id.</summary>
    public const string OpenId = "landing.open";

    /// <summary>The Create Story button's automation id.</summary>
    public const string CreateStoryId = "landing.createStory";

    /// <summary>The Close button's automation id.</summary>
    public const string QuitId = "landing.quit";

    /// <summary>A recent row's automation id: `landing.recent.0` to `landing.recent.4`.</summary>
    /// <param name="index">The row's position, from 0.</param>
    public static string RecentId(int index) => $"landing.recent.{index}";

    /// <summary>The line under the product name.</summary>
    public const string Tagline = "Write interactive fiction in Chord.";

    private readonly TaskCompletionSource<Choice?> _chosen = new(TaskCreationOptions.RunContinuationsAsynchronously);

    /// <summary>The stories offered, newest first, as given.</summary>
    public IReadOnlyList<string> Recents { get; }

    /// <summary>The list's heading: "Recent Projects", or "No Projects Yet" on a fresh install.</summary>
    public string Heading => Recents.Count == 0 ? "No Projects Yet" : "Recent Projects";

    /// <summary>
    /// Completes once, with the author's choice, or with null when the app withdrew the page
    /// (<see cref="Withdraw"/>) or shut down under it.
    /// </summary>
    public Task<Choice?> Chosen => _chosen.Task;

    /// <summary>Builds the page for a list of stories.</summary>
    /// <param name="recents">
    /// `.story` paths to offer, newest first, already filtered to ones that resolve
    /// (<see cref="LandingRecents.Entries"/>). May be empty.
    /// </param>
    public LandingPage(IReadOnlyList<string> recents)
    {
        Recents = recents ?? throw new ArgumentNullException(nameof(recents));

        Title = AppIdentity.ProductName;
        Width = 520;
        SizeToContent = SizeToContent.Height;
        CanResize = false;
        ShowInTaskbar = false;
        WindowDecorations = WindowDecorations.BorderOnly;
        WindowStartupLocation = WindowStartupLocation.CenterOwner;
        Background = ThemeTokens.EditorBackground;

        var stack = new StackPanel { Margin = new Thickness(28, 28, 28, 24) };
        stack.Children.Add(new TextBlock
        {
            Text = AppIdentity.ProductName,
            FontSize = 28,
            FontWeight = FontWeight.Light,
            Foreground = ThemeTokens.Foreground,
        });
        stack.Children.Add(new TextBlock
        {
            Text = Tagline,
            FontSize = 13,
            Foreground = ThemeTokens.ForegroundDim,
            Margin = new Thickness(0, 4, 0, 20),
        });
        stack.Children.Add(RecentsSection());
        stack.Children.Add(ButtonRow());
        Content = stack;

        // The page closes only by a choice or a withdrawal. Anything else the window system
        // offers is refused, except the app going away, which nothing should hold up.
        Closing += (_, e) =>
        {
            if (!_chosen.Task.IsCompleted && !e.IsProgrammatic && e.CloseReason == WindowCloseReason.WindowClosing)
                e.Cancel = true;
        };
        Closed += (_, _) => _chosen.TrySetResult(null);
    }

    /// <summary>Shows the page over <paramref name="owner"/> and waits for the choice.</summary>
    /// <param name="owner">The shell window the page sits over.</param>
    /// <returns>The author's choice, or null when the page was withdrawn.</returns>
    public async Task<Choice?> AskAsync(Window owner)
    {
        await ShowDialog(owner);
        return await Chosen;
    }

    /// <summary>
    /// Takes the page down without a choice, because a story was opened by another route and
    /// the author no longer has this question to answer. <see cref="Chosen"/> completes null.
    /// </summary>
    public void Withdraw()
    {
        if (!_chosen.TrySetResult(null)) return;
        Close();
    }

    /// <summary>A row's first line: the name of the folder the story lives in.</summary>
    /// <param name="storyFile">The story's `.story` path.</param>
    public static string RowTitle(string storyFile) =>
        Path.GetFileName(Path.GetDirectoryName(Path.GetFullPath(storyFile))) ?? Path.GetFileNameWithoutExtension(storyFile);

    /// <summary>
    /// A row's second line: where that folder is, with the home directory written `~`. Two
    /// stories can share a name, so the row shows which one it is.
    /// </summary>
    /// <param name="storyFile">The story's `.story` path.</param>
    public static string RowPath(string storyFile)
    {
        var parent = Path.GetDirectoryName(Path.GetDirectoryName(Path.GetFullPath(storyFile))) ?? string.Empty;
        return HomePath.Abbreviate(parent);
    }

    private Control RecentsSection()
    {
        var section = new StackPanel { Spacing = 8, Margin = new Thickness(0, 0, 0, 20) };
        section.Children.Add(new TextBlock
        {
            Text = Heading,
            FontSize = 11,
            FontWeight = FontWeight.SemiBold,
            Foreground = ThemeTokens.ForegroundDim,
        });

        if (Recents.Count == 0)
        {
            section.Children.Add(new TextBlock
            {
                Text = "Create a story to begin, or open one you already have.",
                FontSize = 12,
                Foreground = ThemeTokens.ForegroundDim,
            });
            return section;
        }

        for (var index = 0; index < Recents.Count; index++) section.Children.Add(RecentRow(Recents[index], index));
        return section;
    }

    /// <summary>
    /// One recent row: the folder's name over where it is. A button, not a list item: five
    /// rows never need selection, sorting or scrolling, and a button is what each row is.
    /// </summary>
    private Button RecentRow(string storyFile, int index)
    {
        var title = RowTitle(storyFile);
        var row = new Button
        {
            Height = 42,
            Padding = new Thickness(10, 0),
            HorizontalAlignment = HorizontalAlignment.Stretch,
            HorizontalContentAlignment = HorizontalAlignment.Left,
            VerticalContentAlignment = VerticalAlignment.Center,
            Background = Brushes.Transparent,
            BorderThickness = new Thickness(0),
            CornerRadius = new CornerRadius(6),
            Content = new StackPanel
            {
                Spacing = 1,
                Children =
                {
                    new TextBlock
                    {
                        Text = title,
                        FontSize = 13,
                        FontWeight = FontWeight.Medium,
                        Foreground = ThemeTokens.Foreground,
                        TextTrimming = TextTrimming.CharacterEllipsis,
                    },
                    new TextBlock
                    {
                        Text = RowPath(storyFile),
                        FontSize = 11,
                        Foreground = ThemeTokens.ForegroundDim,
                        TextTrimming = TextTrimming.CharacterEllipsis,
                    },
                },
            },
        };
        ToolTip.SetTip(row, Path.GetDirectoryName(Path.GetFullPath(storyFile)));
        AutomationProperties.SetAutomationId(row, RecentId(index));
        AutomationProperties.SetName(row, title);
        row.Click += (_, _) => Choose(new Choice.OpenRecent(storyFile));
        return row;
    }

    private Control ButtonRow()
    {
        var quit = new Button { Content = $"Close {AppIdentity.ProductName}", Padding = new Thickness(14, 3) };
        AutomationProperties.SetAutomationId(quit, QuitId);
        quit.Click += (_, _) => Choose(new Choice.Quit());

        var open = new Button { Content = "Open…", Padding = new Thickness(14, 3) };
        AutomationProperties.SetAutomationId(open, OpenId);
        open.Click += (_, _) => Choose(new Choice.Open());

        // Return creates a story: the one action a first-time author always has.
        var create = new Button { Content = "Create Story", IsDefault = true, Padding = new Thickness(14, 3) };
        AutomationProperties.SetAutomationId(create, CreateStoryId);
        create.Click += (_, _) => Choose(new Choice.CreateStory());

        // Close on the left, then a gap, then Open… and Create Story on the right: the
        // children are in reading order, which is also the order assistive tools meet them.
        var row = new Grid { ColumnDefinitions = new ColumnDefinitions("Auto,*,Auto,Auto") };
        open.Margin = new Thickness(0, 0, 10, 0);
        Grid.SetColumn(quit, 0);
        Grid.SetColumn(open, 2);
        Grid.SetColumn(create, 3);
        row.Children.Add(quit);
        row.Children.Add(open);
        row.Children.Add(create);
        return row;
    }

    /// <summary>Records the first choice and closes; a second click on a closing page is ignored.</summary>
    private void Choose(Choice choice)
    {
        if (!_chosen.TrySetResult(choice)) return;
        Close();
    }
}
