// The app's identity and version line (parity row 2, #480; ADR-279 D1), ported from
// AppIdentityTests.swift: the status-bar label and the About toolchain line, the product
// name David ruled on 2026-11-30 ("Chord Ava"), and the places that name has to agree —
// the menu-bar Name in App.axaml, the window, the packaged bundle's title and id, and the
// per-user data folder.
//
// STUB JUSTIFICATION (rule 13a): the window cases drive the real ShellWindow through the
// headless harness's RecordingPaneDoor (scaffolding; real path: `--app-exit-state`). The
// rest read the real source files and the real assembly.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Reflection;
using System.Reflection.Emit;
using System.Text.RegularExpressions;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class AppIdentityTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "identity-" + Guid.NewGuid().ToString("N"));

    private static string IdeDirectory => Path.Combine(RepoPaths.RepoRoot, "tools", "ide");

    public AppIdentityTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    // ── Status-bar label ────────────────────────────────────────────────────

    [Fact]
    public void status_bar_shows_the_app_and_both_toolchain_versions() =>
        Assert.Equal("Chord Ava 1.0.0 · Sharpee 4.2.0 / Chord 2.1.0",
            AppIdentity.StatusBarLabel("1.0.0", "4.2.0", "2.1.0"));

    [Fact]
    public void status_bar_shows_the_app_version_alone_when_no_toolchain_resolved() =>
        Assert.Equal("Chord Ava 1.0.0", AppIdentity.StatusBarLabel("1.0.0", null, null));

    [Fact]
    public void status_bar_omits_only_the_unknown_toolchain_component()
    {
        Assert.Equal("Chord Ava 1.0.0 · Sharpee 4.2.0", AppIdentity.StatusBarLabel("1.0.0", "4.2.0", null));
        Assert.Equal("Chord Ava 1.0.0 · Chord 2.1.0", AppIdentity.StatusBarLabel("1.0.0", null, "2.1.0"));
    }

    // ── About toolchain line ────────────────────────────────────────────────

    [Fact]
    public void about_line_shows_both_toolchain_versions() =>
        Assert.Equal("Sharpee 4.2.0 · Chord 2.1.0", AppIdentity.AboutToolchainLine("4.2.0", "2.1.0"));

    [Fact]
    public void about_line_states_the_absence_rather_than_going_quiet() =>
        Assert.Equal("No Sharpee toolchain resolved.", AppIdentity.AboutToolchainLine(null, null));

    [Fact]
    public void about_line_omits_only_the_unknown_component()
    {
        Assert.Equal("Sharpee 4.2.0", AppIdentity.AboutToolchainLine("4.2.0", null));
        Assert.Equal("Chord 2.1.0", AppIdentity.AboutToolchainLine(null, "2.1.0"));
    }

    // ── The version line ────────────────────────────────────────────────────

    [Fact]
    public void version_drops_the_source_revision_suffix() =>
        Assert.Equal("1.4.0", AppIdentity.ReadVersion(AssemblyWithInformationalVersion("1.4.0+9f3c2ab")));

    [Fact]
    public void version_without_a_suffix_is_read_as_is() =>
        Assert.Equal("1.4.0", AppIdentity.ReadVersion(AssemblyWithInformationalVersion("1.4.0")));

    [Fact]
    public void version_of_an_assembly_with_no_informational_version_is_zero() =>
        Assert.Equal("0.0.0", AppIdentity.ReadVersion(AssemblyWithInformationalVersion(null)));

    [Fact]
    public void a_checkout_build_does_not_claim_a_release_version() =>
        Assert.Equal("0.0.0", AppIdentity.Version);

    [Fact]
    public void packaging_passes_project_yml_version_to_publish()
    {
        var script = File.ReadAllText(Path.Combine(IdeDirectory, "package-avalonia.sh"));
        Assert.Matches(new Regex(@"dotnet publish[^\n]*\n[^\n]*-p:Version=""\$VERSION"""), script);
    }

    // ── The name, everywhere it has to agree ────────────────────────────────

    [Fact]
    public void product_name_is_davids_ruling() =>
        Assert.Equal("Chord Ava", AppIdentity.ProductName);

    [Fact]
    public void menu_bar_name_in_app_axaml_is_the_product_name()
    {
        var axaml = File.ReadAllText(Path.Combine(IdeDirectory, "PaneHost", "App.axaml"));
        Assert.Contains($"Name=\"{AppIdentity.ProductName}\"", axaml);
    }

    [Fact]
    public void packaged_bundle_carries_the_product_name_and_its_own_bundle_id()
    {
        var script = File.ReadAllText(Path.Combine(IdeDirectory, "package-avalonia.sh"));
        Assert.Contains($"PACK_TITLE=\"${{PACK_TITLE:-{AppIdentity.ProductName}}}\"", script);
        Assert.Contains("BUNDLE_ID=\"${BUNDLE_ID:-net.sharpee.chord-ava}\"", script);
    }

    [Fact]
    public void bundle_id_differs_from_the_swift_apps_so_both_install_side_by_side()
    {
        var projectYml = File.ReadAllText(Path.Combine(IdeDirectory, "project.yml"));
        Assert.Contains("PRODUCT_BUNDLE_IDENTIFIER: net.sharpee.chord-writer\n", projectYml);
        Assert.Contains("PRODUCT_NAME: Chord Writer\n", projectYml);
        Assert.NotEqual("Chord Writer", AppIdentity.ProductName);
    }

    [Fact]
    public void per_user_data_lives_in_the_products_own_folder() =>
        Assert.Equal("ChordAva", Path.GetFileName(RepoPaths.ApplicationData));

    [Fact]
    public Task window_opens_titled_with_the_product_name_and_shows_the_version_line() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
            window.Show();

            Assert.Equal("Chord Ava", window.Title);
            Assert.DoesNotContain("Avalonia", window.Title, StringComparison.Ordinal);
            Assert.Equal($"Chord Ava {AppIdentity.Version}", window.VersionText.Text);
            window.Close();
            return Task.CompletedTask;
        });

    /// <summary>An in-memory assembly whose only attribute is the given informational version.</summary>
    private static Assembly AssemblyWithInformationalVersion(string? informational)
    {
        var builder = AssemblyBuilder.DefineDynamicAssembly(
            new AssemblyName("identity-probe-" + Guid.NewGuid().ToString("N")), AssemblyBuilderAccess.Run);
        if (informational is not null)
        {
            var constructor = typeof(AssemblyInformationalVersionAttribute).GetConstructor(new[] { typeof(string) })!;
            builder.SetCustomAttribute(new CustomAttributeBuilder(constructor, new object[] { informational }));
        }
        return builder;
    }
}
