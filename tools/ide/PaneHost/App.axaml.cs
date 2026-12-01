using Avalonia;
using Avalonia.Controls.ApplicationLifetimes;
using Avalonia.Markup.Xaml;
using Avalonia.Platform.Storage;

namespace PaneHost;

public partial class App : Application
{
    public override void Initialize()
    {
        AvaloniaXamlLoader.Load(this);
    }

    public override void OnFrameworkInitializationCompleted()
    {
        if (ApplicationLifetime is IClassicDesktopStyleApplicationLifetime desktop)
        {
            // The host the shell runs its toolchain commands through. Without this the
            // default host carries no toolchain root, so `ToolchainShim` is null and Build,
            // Check and Run Tests can only report that they cannot run — which is what an
            // installed app did until 2026-09-17 (GH #482). In a bundle the root is
            // Contents/Resources/toolchain; in a checkout it is SHARPEE_IDE_TOOLCHAIN.
            //
            // Which `sharpee` that is has three tiers (parity row 19): the variable, an
            // author's own install on their login PATH, then the bundle. Finding the second
            // starts their shell, so it is begun here off the UI thread; the first command
            // that needs it waits only for whatever is left.
            var host = new Hosting.NativeHostServices(Hosting.RepoPaths.ToolchainRoot, Hosting.ToolchainResolution.ResolveForApp);
            Hosting.HostServices.Current = host;
            _ = Task.Run(() => host.Toolchain);

            // A story the OS asked us to open (T-1, GH #850). Windows and Linux pass it in
            // argv; macOS sends an open-documents event, which Avalonia raises as a File
            // activation — at launch and again for every later double-click.
            Shell.StoryOpenRequests.Shared.Request(Shell.StoryOpenRequests.StoryArgument(desktop.Args));
            if (TryGetFeature(typeof(IActivatableLifetime)) is IActivatableLifetime activatable)
            {
                activatable.Activated += (_, e) =>
                {
                    if (e is not FileActivatedEventArgs files) return;
                    foreach (var item in files.Files)
                        if (Shell.StoryOpenRequests.Shared.Request(item.TryGetLocalPath())) break;
                };
            }

            // THE APP IS THE SHELL. The evaluation windows (`--pane-probe`, `--editor`)
            // were removed 2026-11-29 (GH #498); the shell's own `--app-exit-state` run and
            // the headless route tests carry the evidence they used to produce.
            desktop.MainWindow = new Shell.ShellWindow();
        }

        base.OnFrameworkInitializationCompleted();
    }
}