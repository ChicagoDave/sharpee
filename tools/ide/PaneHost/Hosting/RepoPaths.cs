// Every filesystem path PaneHost reads from or writes to, resolved rather than hard-coded.
//
// TWO HOMES, NOT ONE. PaneHost runs from a developer's checkout and from an installed
// app, and the assets live in different places in each. Product assets (the web panes,
// the editor bridge, the vendored toolchain) ship inside the installed app — in
// Contents/Resources of a macOS .app, beside the executable in a Linux or Windows package — and
// are resolved there when bundled. The development story is checkout-only and is therefore
// NULLABLE rather than assumed — a shipped app must not carry someone else's test story,
// so absence is a supported state, not an error. Resolving GH #474: before this, every
// path went through RepoRoot, which walks up for pnpm-workspace.yaml and THROWS when it
// finds none, so an installed app died at launch with
// "No ancestor of '/Applications/....app/Contents/Resources/' contains pnpm-workspace.yaml".
//
// Purpose: replace the spike's absolute-path constants with one resolver, so the app runs
// on any clone and no source file names a developer's home directory. The spike pointed at
// `/Users/david/repos/spikes/...` in nine places, four of them at a *sibling* spike's
// staging directory; none of that can live in the repository.
// Public interface: RepoPaths (static) — IsBundled, RepoRoot, DevOut, ApplicationData, one member per asset.
// Owner context: tools/ide — the Avalonia desktop head's host layer.

using System.Runtime.InteropServices;

namespace PaneHost.Hosting;

/// <summary>
/// Resolves the repository root and the assets PaneHost reads, with an environment
/// override for each machine-local dependency that cannot live in the repository.
/// </summary>
/// <remarks>
/// Three invariants hold here rather than at the call sites. <see cref="RepoRoot"/> is
/// discovered by marker file and <b>throws</b> when it cannot be found, so a misresolved
/// root fails immediately instead of producing a wrong path that a later `File.Exists`
/// reports as a missing asset — but nothing an installed app needs goes through it, which
/// is why a bundle never trips that throw. <see cref="DevOut"/> is never inside the
/// repository, carrying forward the spike's own rule that probe output does not land in a
/// working tree. And the development story is nullable, so a bundle without it is a state
/// the callers handle rather than an error they hit.
/// </remarks>
public static class RepoPaths
{
    /// <summary>Marker that identifies the repository root; present at the root and nowhere above it.</summary>
    private const string RootMarker = "pnpm-workspace.yaml";

    private static readonly Lazy<string> LazyRepoRoot = new(ResolveRepoRoot);
    private static readonly Lazy<string?> LazyCheckoutRoot = new(TryResolveRepoRoot);
    private static readonly Lazy<string?> LazyBundleResources = new(ResolveBundleResources);

    /// <summary>
    /// The file the Linux packager writes beside the app's executable, and the only thing
    /// that makes a directory a Linux package to this resolver. A marker and not a path
    /// shape: an AppImage's payload sits at <c>usr/bin</c> under a mount point whose name
    /// changes every launch, and an extracted or repackaged copy sits somewhere else again,
    /// so there is no shape to recognize. Its content is the packed version, for a person
    /// reading it; nothing parses it.
    /// </summary>
    internal const string LinuxBundleMarker = "chord-ava.bundle";

    /// <summary>
    /// The file the Windows packager writes beside the app's executable: the same file as
    /// <see cref="LinuxBundleMarker"/>, by construction and not by a second literal. A
    /// marker for the same reason as on Linux: the installer chooses the install directory
    /// (under the user's local app data), and a portable copy sits wherever it was
    /// unzipped, so there is no shape to recognize.
    /// </summary>
    internal const string WindowsBundleMarker = LinuxBundleMarker;

    /// <summary>
    /// The directory an installed app's product assets are resolved under, else null:
    /// <c>Contents/Resources</c> in a macOS .app, and the executable's own directory in a
    /// Linux or Windows package. The macOS relocated layout (build-relocated-app.sh) puts the whole
    /// payload in Resources, so the running assembly's own directory IS Resources and the
    /// app's Info.plist is one level up. The name says "Resources" on every platform because
    /// that is the role, whatever the directory is called.
    /// </summary>
    public static string? BundleResources => LazyBundleResources.Value;

    /// <summary>True when running from an installed app (a macOS .app, a Linux or Windows package) rather than a checkout.</summary>
    public static bool IsBundled => BundleResources is not null;

    /// <summary>The repository root, or null when running outside a checkout.</summary>
    public static string? CheckoutRoot => LazyCheckoutRoot.Value;

    /// <summary>
    /// The repository root. Honours <c>SHARPEE_REPO</c>, otherwise walks up from the
    /// running assembly looking for <see cref="RootMarker"/>.
    /// </summary>
    /// <exception cref="DirectoryNotFoundException">
    /// No ancestor carries the marker and no override is set — the app cannot locate the
    /// repository it reads its assets from.
    /// </exception>
    public static string RepoRoot => LazyRepoRoot.Value;

    /// <summary>
    /// Where PaneHost writes probe logs and other development output. Honours
    /// <c>SHARPEE_IDE_DEV_OUT</c>, otherwise a per-user cache directory.
    /// Deliberately never inside the repository.
    /// </summary>
    public static string DevOut
    {
        get
        {
            var overridden = Environment.GetEnvironmentVariable("SHARPEE_IDE_DEV_OUT");
            if (!string.IsNullOrWhiteSpace(overridden)) return overridden;

            return DefaultDevOut(
                OperatingSystem.IsLinux() ? OSPlatform.Linux
                    : OperatingSystem.IsWindows() ? OSPlatform.Windows
                    : OSPlatform.OSX,
                Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),
                Environment.GetEnvironmentVariable("XDG_CACHE_HOME"),
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData));
        }
    }

    /// <summary>
    /// The per-user cache directory <see cref="DevOut"/> falls back to. On Linux it is the
    /// XDG cache: <c>$XDG_CACHE_HOME</c> when that is an absolute path, else
    /// <c>~/.cache</c> (the XDG Base Directory rule; a relative value is ignored, as the
    /// specification requires). On Windows it is the local app-data directory, or
    /// <c>AppData\Local</c> under the home directory when Windows reports none. On macOS
    /// it is the caches directory, which is what every platform got before each was given
    /// its own.
    /// </summary>
    /// <param name="platform">The platform to answer for.</param>
    /// <param name="home">The user's home directory.</param>
    /// <param name="xdgCacheHome">The value of <c>XDG_CACHE_HOME</c>, or null when unset. Read on Linux only.</param>
    /// <param name="localAppData">The local app-data directory, or null or empty when there is none. Read on Windows only.</param>
    /// <returns>The directory; it is not created here.</returns>
    internal static string DefaultDevOut(OSPlatform platform, string home, string? xdgCacheHome, string? localAppData)
    {
        if (platform == OSPlatform.Windows)
        {
            var local = !string.IsNullOrWhiteSpace(localAppData)
                ? localAppData
                : Path.Combine(home, "AppData", "Local");
            return Path.Combine(local, "net.sharpee.panehost", "dev");
        }

        if (platform != OSPlatform.Linux) return Path.Combine(home, "Library", "Caches", "net.sharpee.panehost", "dev");

        var cache = !string.IsNullOrWhiteSpace(xdgCacheHome) && Path.IsPathRooted(xdgCacheHome)
            ? xdgCacheHome
            : Path.Combine(home, ".cache");
        return Path.Combine(cache, "net.sharpee.panehost", "dev");
    }

    /// <summary>
    /// The app's own per-user data directory: Application Support on macOS, the platform's
    /// local app-data directory elsewhere. IDE-side state lives here, never in the author's
    /// project.
    /// </summary>
    public static string ApplicationData
    {
        get
        {
            var home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
            return OperatingSystem.IsMacOS()
                ? Path.Combine(home, "Library", "Application Support", "ChordAva")
                : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "ChordAva");
        }
    }

    // --- The development story: checkout-only, therefore nullable ----------------
    //
    // fernhill is a DEVELOPMENT story. It is not product content and must never ship
    // inside an installed bundle, so every member below is null when bundled and each
    // caller opens empty instead. What an installed app opens instead — a welcome state,
    // the last document, a Documents folder per ADR-280 D6 — is product design and is
    // deliberately not decided here.

    /// <summary>fernhill's story folder — the development story this head opens, or null when bundled.</summary>
    /// <remarks>
    /// Bundled is checked FIRST, not just "is there a checkout". An installed .app that
    /// happens to sit inside a working tree — a build staged under `tools/ide/release-avalonia/`,
    /// say — would otherwise find fernhill above itself and load it, which is exactly the
    /// behaviour a shipped app must not have. Being bundled settles it regardless of what
    /// is above.
    /// </remarks>
    public static string? FernhillFolder =>
        IsBundled || CheckoutRoot is not { } root ? null : Path.Combine(root, "branch-stories", "fernhill");

    /// <summary>fernhill's `.story` source, or null when bundled.</summary>
    public static string? FernhillStory =>
        FernhillFolder is { } folder ? Path.Combine(folder, "fernhill.story") : null;

    /// <summary>fernhill's story IR, emitted by a build — null when bundled or never built.</summary>
    public static string? FernhillIr =>
        FernhillFolder is { } folder ? Path.Combine(folder, "dist", "fernhill.ir.json") : null;

    /// <summary>fernhill's test tree directory (ADR-355), read by the testing pane, or null when bundled.</summary>
    public static string? FernhillTests =>
        FernhillFolder is { } folder ? Path.Combine(folder, "fernhill.tests") : null;

    /// <summary>fernhill's built browser bundle, served to the play pane, or null when bundled.</summary>
    public static string? FernhillBundle =>
        FernhillFolder is { } folder ? Path.Combine(folder, "dist", "web", "fernhill") : null;

    /// <summary>
    /// Asserts a development-story path is present, for the probe harnesses that only ever
    /// run from a checkout.
    /// </summary>
    /// <param name="path">One of the nullable development-story members above.</param>
    /// <param name="what">What was being resolved, named in the message.</param>
    /// <returns>The path.</returns>
    /// <exception cref="InvalidOperationException">This build carries no development story.</exception>
    public static string RequireDevelopmentStory(string? path, string what) =>
        path ?? throw new InvalidOperationException(
            $"{what} is only available from a repository checkout; this build has no "
            + "development story. Run the probe from the repository, not an installed bundle.");

    // --- Product assets: shipped in the bundle, read from the checkout in dev -----

    // In a checkout the three live under tools/ide/PaneHost/Resources/, the app's own
    // folder, so the checkout and the bundle read alike: <resources>/<name>. Until
    // 2026-12-05 they lived in the retired Swift head's own resources folder (ADR-411
    // plan, ruling R-10).

    /// <summary>The testing-surface assets, built once from one source (ADR-341 D3/AC-3).</summary>
    public static string TestingSurface => ProductAsset(
        bundled: new[] { "testing-surface" },
        checkout: new[] { "tools", "ide", "PaneHost", "Resources", "testing-surface" });

    /// <summary>The docs-tab assets, as `build-docs-tab.sh` writes them.</summary>
    public static string DocsTab => ProductAsset(
        bundled: new[] { "docs-tab" },
        checkout: new[] { "tools", "ide", "PaneHost", "Resources", "docs-tab" });

    /// <summary>
    /// The built-in Play themes — platform-browser's set as `vendor-play-themes.sh` mirrors
    /// it — which the Play header offers and the Play page backfills.
    /// </summary>
    public static string PlayThemes => ProductAsset(
        bundled: new[] { "play-themes" },
        checkout: new[] { "tools", "ide", "PaneHost", "Resources", "play-themes" });

    /// <summary>
    /// The editor's lexer bridge, built from `tools/ide/editor-bridge` by its own `build.mjs`.
    /// Absent until that build has run, which the editor reports rather than crashing on.
    /// </summary>
    public static string EditorBridge => ProductAsset(
        bundled: new[] { "editor-bridge", "lexer-server.js" },
        checkout: new[] { "tools", "ide", "editor-bridge", "dist", "lexer-server.js" });

    /// <summary>
    /// The completion service's script (ADR-415 D8), beside the lexer's and built by the
    /// same <c>editor-bridge/build.mjs</c>. Absent until that build has run.
    /// </summary>
    public static string CompletionBridge => ProductAsset(
        bundled: new[] { "editor-bridge", "completion-server.js" },
        checkout: new[] { "tools", "ide", "editor-bridge", "dist", "completion-server.js" });

    /// <summary>
    /// Resolves an asset that ships in the bundle and also exists in a checkout.
    /// </summary>
    /// <param name="bundled">Path segments below <c>Contents/Resources</c>.</param>
    /// <param name="checkout">Path segments below the repository root.</param>
    /// <returns>The resolved absolute path.</returns>
    /// <exception cref="DirectoryNotFoundException">Neither home could be located.</exception>
    private static string ProductAsset(string[] bundled, string[] checkout) =>
        BundleResources is { } resources
            ? Path.Combine(resources, Path.Combine(bundled))
            : Path.Combine(RepoRoot, Path.Combine(checkout));

    // --- Machine-local dependencies, overridable ---------------------------------

    /// <summary>
    /// The vendored toolchain root — a `toolchain/` directory as `vendor-toolchain.sh` produces.
    /// Honours <c>SHARPEE_IDE_TOOLCHAIN</c>; null when unset, which the host layer treats as
    /// "no vendored toolchain" rather than guessing a location.
    /// </summary>
    /// <remarks>
    /// In an installed bundle the toolchain is not machine-local at all — it ships at
    /// <c>Contents/Resources/toolchain</c>, so the environment variable is a developer
    /// override there rather than the only source.
    /// </remarks>
    public static string? ToolchainRoot => ToolchainEnvironmentRoot ?? BundledToolchainRoot;

    /// <summary>The directory <c>SHARPEE_IDE_TOOLCHAIN</c> names, or null when it is unset.</summary>
    public static string? ToolchainEnvironmentRoot =>
        NullIfBlank(Environment.GetEnvironmentVariable("SHARPEE_IDE_TOOLCHAIN"));

    /// <summary>The toolchain inside the app bundle, or null when not bundled.</summary>
    public static string? BundledToolchainRoot =>
        BundleResources is { } resources ? Path.Combine(resources, "toolchain") : null;

    /// <summary>
    /// The `node` the editor bridge runs under: the vendored one when a toolchain is
    /// configured, otherwise whatever `node` the PATH resolves, so a developer without a
    /// staged toolchain can still run the editor.
    /// </summary>
    public static string Node => NodeIn(ToolchainRoot);

    /// <summary>The `node` under a toolchain root, by the platform's leaf (GH #478).</summary>
    /// <param name="toolchainRoot">A `toolchain/` directory, or null for none.</param>
    /// <returns>
    /// <c>node/bin/&lt;leaf&gt;</c> under the root when that file exists, else the bare
    /// <c>node</c> the PATH resolves.
    /// </returns>
    internal static string NodeIn(string? toolchainRoot)
    {
        if (toolchainRoot is null) return "node";

        var vendored = Path.Combine(toolchainRoot, "node", "bin", ToolchainResolution.NodeLeaf);
        return File.Exists(vendored) ? vendored : "node";
    }

    /// <summary>
    /// The directory holding devkit's Chord story template (<c>story.story.template</c>), which
    /// Create Story renders: the toolchain's own copy when a toolchain is configured or
    /// bundled, else the checkout's <c>packages/devkit</c> source. Null when neither exists,
    /// which Create Story reports as a missing template.
    /// </summary>
    /// <remarks>
    /// Unlike the macOS head, this head needs no separate template mirror: its toolchain is
    /// never optional in a bundle, and <c>vendor-toolchain.sh</c> refuses to stage one without
    /// <c>devkit/templates/story-chord</c>.
    /// </remarks>
    public static string? StoryTemplates
    {
        get
        {
            if (ToolchainRoot is { } toolchain)
            {
                var vendored = Path.Combine(toolchain, "devkit", "templates", "story-chord");
                if (Directory.Exists(vendored)) return vendored;
            }
            if (IsBundled || CheckoutRoot is not { } root) return null;
            var source = Path.Combine(root, "packages", "devkit", "templates", "story-chord");
            return Directory.Exists(source) ? source : null;
        }
    }

    /// <summary>
    /// A world-index JSON to feed the map surface. Honours <c>SHARPEE_IDE_WORLD_INDEX</c>;
    /// null when unset, and the map draws empty rather than failing.
    /// </summary>
    public static string? WorldIndex =>
        NullIfBlank(Environment.GetEnvironmentVariable("SHARPEE_IDE_WORLD_INDEX"));

    private static string? NullIfBlank(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value;

    /// <summary>
    /// Locates <c>Contents/Resources</c> when the running assembly sits inside an installed
    /// .app, by requiring both the directory shape and the app's own Info.plist beside it.
    /// </summary>
    /// <returns>The bundle's Resources directory, or null when not bundled.</returns>
    private static string? ResolveBundleResources() =>
        BundleResourcesFor(AppContext.BaseDirectory, CurrentBundleLayout);

    /// <summary>How an installed app is laid out on the running platform.</summary>
    internal static BundleLayout CurrentBundleLayout =>
        OperatingSystem.IsMacOS() ? BundleLayout.MacApp
        : OperatingSystem.IsLinux() ? BundleLayout.LinuxPackage
        : OperatingSystem.IsWindows() ? BundleLayout.WindowsPackage
        : BundleLayout.None;

    /// <summary>
    /// Decides whether <paramref name="baseDirectory"/> is an installed app's asset
    /// directory, by the one rule its platform has. The rule is per platform on purpose: a
    /// macOS bundle is recognized by its shape and its Info.plist, a Linux package by
    /// <see cref="LinuxBundleMarker"/>, a Windows package by <see cref="WindowsBundleMarker"/>,
    /// and no rule is tried on another's platform, so a stray marker cannot make a .app's
    /// Resources something else and a directory that happens to be called Contents/Resources
    /// is not a package on Linux or Windows.
    /// </summary>
    /// <param name="baseDirectory">The running assembly's directory.</param>
    /// <param name="layout">The platform's layout.</param>
    /// <returns>The asset directory, or null when this is not an installed app.</returns>
    internal static string? BundleResourcesFor(string baseDirectory, BundleLayout layout)
    {
        var resources = Path.TrimEndingDirectorySeparator(baseDirectory);
        switch (layout)
        {
            case BundleLayout.MacApp:
                if (!string.Equals(Path.GetFileName(resources), "Resources", StringComparison.Ordinal)) return null;
                var contents = Path.GetDirectoryName(resources);
                if (contents is null || !string.Equals(Path.GetFileName(contents), "Contents", StringComparison.Ordinal)) return null;
                return File.Exists(Path.Combine(contents, "Info.plist")) ? resources : null;

            case BundleLayout.LinuxPackage:
                return File.Exists(Path.Combine(resources, LinuxBundleMarker)) ? resources : null;

            case BundleLayout.WindowsPackage:
                return File.Exists(Path.Combine(resources, WindowsBundleMarker)) ? resources : null;

            default:
                return null;
        }
    }

    /// <summary>The repository root, or null when there is no checkout above the assembly.</summary>
    /// <returns>The root, or null — never throws, unlike <see cref="RepoRoot"/>.</returns>
    private static string? TryResolveRepoRoot()
    {
        try { return ResolveRepoRoot(); }
        catch (DirectoryNotFoundException) { return null; }
    }

    /// <summary>Walks up from the running assembly for <see cref="RootMarker"/>.</summary>
    private static string ResolveRepoRoot()
    {
        var overridden = Environment.GetEnvironmentVariable("SHARPEE_REPO");
        if (!string.IsNullOrWhiteSpace(overridden))
        {
            if (!File.Exists(Path.Combine(overridden, RootMarker)))
            {
                throw new DirectoryNotFoundException(
                    $"SHARPEE_REPO is set to '{overridden}', which has no {RootMarker}.");
            }
            return overridden;
        }

        for (var dir = new DirectoryInfo(AppContext.BaseDirectory); dir is not null; dir = dir.Parent)
        {
            if (File.Exists(Path.Combine(dir.FullName, RootMarker))) return dir.FullName;
        }

        throw new DirectoryNotFoundException(
            $"No ancestor of '{AppContext.BaseDirectory}' contains {RootMarker}. " +
            "Set SHARPEE_REPO to the repository root.");
    }
}

/// <summary>How an installed copy of the app is laid out, which decides how it is recognized.</summary>
internal enum BundleLayout
{
    /// <summary>A macOS .app: the payload in Contents/Resources, with Info.plist beside it.</summary>
    MacApp,

    /// <summary>A Linux package: the payload beside the executable, with <see cref="RepoPaths.LinuxBundleMarker"/> in it.</summary>
    LinuxPackage,

    /// <summary>A Windows package: the payload beside the executable, with <see cref="RepoPaths.WindowsBundleMarker"/> in it.</summary>
    WindowsPackage,

    /// <summary>
    /// No installed layout is recognized on this platform, so the app always resolves
    /// from a checkout. None of the three platforms the app is released for is here.
    /// </summary>
    None,
}
