using Avalonia;
using System;

namespace PaneHost;

class Program
{
    // Initialization code. Don't use any Avalonia, third-party APIs or any
    // SynchronizationContext-reliant code before AppMain is called: things aren't initialized
    // yet and stuff might break.
    [STAThread]
    public static void Main(string[] args)
    {
#if VELOPACK
        // Windows builds only (PaneHost.csproj). Setup starts the app with its install,
        // update and uninstall hook arguments; Velopack handles those here and exits, so no
        // window opens for them. An ordinary launch returns at once. It must come before
        // everything else, and vpk on Windows refuses to pack an app that lacks it.
        Velopack.VelopackApp.Build().Run();
#endif

        // First, before the web engine's GLib can take the child-exit signal from .NET
        // (GH #885). Plain .NET, so it is allowed ahead of AppMain; it does nothing off Linux.
        Hosting.ChildExitSignal.Shared = Hosting.ChildExitSignal.Start();

        BuildAvaloniaApp().StartWithClassicDesktopLifetime(args);
    }

    // Avalonia configuration, don't remove; also used by visual designer.
    public static AppBuilder BuildAvaloniaApp()
        => AppBuilder.Configure<App>()
            .UsePlatformDetect()
#if DEBUG
            .WithDeveloperTools()
#endif
            .WithInterFont()
            .LogToTrace();
}
