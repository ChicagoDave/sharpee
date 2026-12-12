// The five font families Chord Ava carries in its own assembly (AC-12 round 1, C-7): that
// each family's files and its licence are really compiled in, that the name a family's
// chain asks for is the name inside its files, that Fira Code's files carry no ligature
// feature, and that picking a bundled family reaches the editor.
//
// WHY THE FILES ARE READ. A chain that asks for a name its files do not carry does not
// fail: the font manager falls back to the system's fixed-pitch face and the menu item
// looks like it works. So the family name is read out of each file's own name table and
// compared with the one the chain asks for. The reader is held to a font built here that
// has the defect (a `calt` feature, another family name), so it is known to report it.
//
// STUB JUSTIFICATION (rule 13a): the headless platform draws with a stand-in font manager,
// so "the editor draws in Courier Prime" cannot be asserted here. That real path is the
// app's own run: ReportBundledFonts (ShellWindow.Preferences.cs) resolves and measures
// every bundled family on the real font manager, and tools/ide/check-real-pages.sh fails a
// run whose log does not say all of them drew in their own face.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Buffers.Binary;
using System.Text;
using Avalonia.Platform;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class BundledFontsTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "fonts-" + Guid.NewGuid().ToString("N"));

    public BundledFontsTests()
    {
        var state = Path.Combine(_scratch, "state");
        Directory.CreateDirectory(state);
        ShellState.DirectoryOverride = state;
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>
    /// Runs <paramref name="body"/> with the app started: the assembly's resources are read
    /// through the app's own loader, which exists only once the app does.
    /// </summary>
    private static Task InApp(Action body) =>
        HeadlessShell.RunAsync(() =>
        {
            body();
            return Task.CompletedTask;
        });

    /// <summary>The bytes of one resource compiled into the assembly; fails the test when it is not there. Call inside <see cref="InApp"/>.</summary>
    private static byte[] Asset(Uri uri)
    {
        Assert.True(AssetLoader.Exists(uri), $"{uri} is not compiled into the assembly");
        using var stream = AssetLoader.Open(uri);
        using var copy = new MemoryStream();
        stream.CopyTo(copy);
        return copy.ToArray();
    }

    [Fact]
    public void five_families_are_bundled_in_menu_order_after_the_two_system_ones()
    {
        Assert.Equal(
            new[]
            {
                FontFamilyChoice.CourierPrime, FontFamilyChoice.IaWriterMono, FontFamilyChoice.IbmPlexMono,
                FontFamilyChoice.AtkinsonHyperlegibleMono, FontFamilyChoice.FiraCode,
            },
            FontPreference.Bundled.Select(family => family.Choice));
        Assert.Equal(FontPreference.Families.Skip(2), FontPreference.Bundled.Select(family => family.Choice));
        Assert.Null(FontPreference.BundledFamily(FontFamilyChoice.Courier));
        Assert.Null(FontPreference.BundledFamily(FontFamilyChoice.SfMono));
    }

    [Fact]
    public Task every_bundled_family_carries_its_font_files_and_its_licence_in_the_assembly() =>
        InApp(() =>
        {
            foreach (var family in FontPreference.Bundled)
            {
                Assert.NotEmpty(family.Files);
                Assert.Contains(family.Files, file => file.EndsWith("-Regular.ttf", StringComparison.Ordinal));
                foreach (var file in family.Files)
                {
                    var bytes = Asset(family.FileUri(file));
                    Assert.True(bytes.Length > 10_000, $"{file} is {bytes.Length} bytes, too small to be a font");
                }

                var licence = Encoding.UTF8.GetString(Asset(family.FileUri(BundledFontFamily.LicenceFile)));
                Assert.Contains("SIL OPEN FONT LICENSE Version 1.1", licence);
                Assert.Contains("Copyright", licence);
            }
        });

    [Fact]
    public Task every_font_file_compiled_in_is_one_its_family_names_and_none_is_italic() =>
        InApp(() =>
        {
            // Read from the assembly, not from the table: a face compiled in and not named
            // is loaded with its family all the same, and the other tests would never open it.
            var compiled = AssetLoader.GetAssets(new Uri("avares://PaneHost/Fonts"), null)
                .Select(uri => uri.AbsolutePath)
                .Where(path => path.EndsWith(".ttf", StringComparison.OrdinalIgnoreCase))
                .OrderBy(path => path, StringComparer.Ordinal)
                .ToArray();
            var named = FontPreference.Bundled
                .SelectMany(family => family.Files.Select(file => family.FileUri(file).AbsolutePath))
                .OrderBy(path => path, StringComparer.Ordinal)
                .ToArray();

            Assert.Equal(named, compiled);
            Assert.Equal(10, compiled.Length);
            Assert.DoesNotContain(compiled, path => path.Contains("Italic", StringComparison.Ordinal));
        });

    [Fact]
    public Task the_name_each_chain_asks_for_is_the_family_name_inside_every_one_of_its_files() =>
        InApp(() =>
        {
            foreach (var family in FontPreference.Bundled)
            {
                foreach (var file in family.Files)
                {
                    Assert.Equal(family.FaceName, FontFile.FamilyName(Asset(family.FileUri(file))));
                }

                var chain = FontPreference.FaceChain(family.Choice);
                Assert.StartsWith($"avares://PaneHost/Fonts/{family.Folder}#{family.FaceName}, ", chain);
                Assert.EndsWith(FontPreference.MonoChain, chain);
            }
        });

    [Fact]
    public Task fira_codes_files_carry_no_ligature_feature_and_say_what_was_changed() =>
        InApp(() =>
        {
            var fira = FontPreference.BundledFamily(FontFamilyChoice.FiraCode)!;
            foreach (var file in fira.Files)
            {
                var features = FontFile.SubstitutionFeatures(Asset(fira.FileUri(file)));
                Assert.DoesNotContain("calt", features);
                Assert.DoesNotContain("liga", features);
                // The rest of the font's features are still there: the file was edited, not emptied.
                Assert.Contains("zero", features);
                Assert.Contains("ss01", features);
            }

            var note = Encoding.UTF8.GetString(Asset(fira.FileUri("MODIFIED.txt")));
            Assert.Contains("Modified Version", note);
            Assert.Contains("calt", note);
        });

    [Fact]
    public Task no_other_bundled_family_draws_ligatures() =>
        InApp(() =>
        {
            foreach (var family in FontPreference.Bundled)
            {
                foreach (var file in family.Files)
                {
                    var features = FontFile.SubstitutionFeatures(Asset(family.FileUri(file)));
                    Assert.DoesNotContain("calt", features);
                    Assert.DoesNotContain("liga", features);
                }
            }
        });

    [Fact]
    public void the_font_reader_reports_a_ligature_feature_and_another_family_name_when_a_file_has_them()
    {
        // The defect these tests exist to catch, built by hand: a font whose GSUB lists
        // `calt` and whose name table names some other family.
        var font = FontFile.Build(familyName: "Some Other Mono", features: new[] { "calt", "zero" });

        Assert.Equal(new[] { "calt", "zero" }, FontFile.SubstitutionFeatures(font));
        Assert.Equal("Some Other Mono", FontFile.FamilyName(font));
        Assert.NotEqual(FontPreference.BundledFamily(FontFamilyChoice.FiraCode)!.FaceName, FontFile.FamilyName(font));
    }

    [Fact]
    public Task a_bundled_family_picked_reaches_the_editor_and_the_build_log_and_is_stored() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
            window.Show();
            try
            {
                Assert.Equal("Courier New", window.Editor.FontFamily.FamilyNames[0]);
                foreach (var family in FontPreference.Bundled)
                {
                    FontPreference.Family = family.Choice;

                    Assert.Equal(family.Choice, FontPreference.Family);
                    Assert.Equal(family.FaceName, window.Editor.FontFamily.FamilyNames[0]);
                    Assert.Equal(family.FaceName, window.BuildLog.FontFamily.FamilyNames[0]);
                    Assert.Contains(family.Folder, window.Editor.FontFamily.ToString());
                    window.UpdateLayout();
                }
            }
            finally
            {
                window.Close();
            }
            return Task.CompletedTask;
        });

    /// <summary>
    /// Reads the two things these tests need out of a TrueType file's own tables, and builds
    /// a small file with chosen values to hold the reader to.
    /// </summary>
    private static class FontFile
    {
        private static ushort U16(ReadOnlySpan<byte> bytes, int at) => BinaryPrimitives.ReadUInt16BigEndian(bytes[at..]);

        private static uint U32(ReadOnlySpan<byte> bytes, int at) => BinaryPrimitives.ReadUInt32BigEndian(bytes[at..]);

        /// <summary>The offset of the table tagged <paramref name="tag"/>; fails the test when the file has none.</summary>
        private static int Table(ReadOnlySpan<byte> font, string tag)
        {
            var count = U16(font, 4);
            for (var index = 0; index < count; index++)
            {
                var record = 12 + index * 16;
                if (Encoding.ASCII.GetString(font.Slice(record, 4)) == tag) return (int)U32(font, record + 8);
            }
            Assert.Fail($"the font has no {tag} table");
            return 0;
        }

        /// <summary>The tags of the font's glyph-substitution features, in file order, without repeats.</summary>
        public static string[] SubstitutionFeatures(byte[] font)
        {
            var gsub = Table(font, "GSUB");
            var list = gsub + U16(font, gsub + 6);
            var count = U16(font, list);
            var tags = new List<string>();
            for (var index = 0; index < count; index++)
            {
                var tag = Encoding.ASCII.GetString(font, list + 2 + index * 6, 4);
                if (!tags.Contains(tag)) tags.Add(tag);
            }
            return tags.ToArray();
        }

        /// <summary>The font's family name: its typographic family (name 16) when it has one, else its family (name 1).</summary>
        public static string FamilyName(byte[] font)
        {
            var name = Table(font, "name");
            var count = U16(font, name + 2);
            var strings = name + U16(font, name + 4);
            string? family = null, typographic = null;
            for (var index = 0; index < count; index++)
            {
                var record = name + 6 + index * 12;
                var platform = U16(font, record);
                var id = U16(font, record + 6);
                if (id is not (1 or 16)) continue;
                var text = font.AsSpan(strings + U16(font, record + 10), U16(font, record + 8));
                // Windows and Unicode names are UTF-16, big-endian; Macintosh names are one byte each.
                var value = platform is 0 or 3 ? Encoding.BigEndianUnicode.GetString(text) : Encoding.Latin1.GetString(text);
                if (id == 16) typographic ??= value;
                else family ??= value;
            }
            Assert.True(family is not null || typographic is not null, "the font names no family");
            return typographic ?? family!;
        }

        /// <summary>A font file holding only a name table and a GSUB table, with the given family name and features.</summary>
        public static byte[] Build(string familyName, string[] features)
        {
            var nameText = Encoding.BigEndianUnicode.GetBytes(familyName);
            var name = new byte[18 + nameText.Length];
            BinaryPrimitives.WriteUInt16BigEndian(name.AsSpan(2), 1);                       // one record
            BinaryPrimitives.WriteUInt16BigEndian(name.AsSpan(4), 18);                      // strings start
            BinaryPrimitives.WriteUInt16BigEndian(name.AsSpan(6), 3);                       // Windows
            BinaryPrimitives.WriteUInt16BigEndian(name.AsSpan(8), 1);                       // Unicode BMP
            BinaryPrimitives.WriteUInt16BigEndian(name.AsSpan(10), 0x409);                  // English
            BinaryPrimitives.WriteUInt16BigEndian(name.AsSpan(12), 1);                      // family name
            BinaryPrimitives.WriteUInt16BigEndian(name.AsSpan(14), (ushort)nameText.Length);
            nameText.CopyTo(name, 18);

            var gsub = new byte[10 + 2 + features.Length * 6];
            BinaryPrimitives.WriteUInt16BigEndian(gsub.AsSpan(0), 1);                       // version 1.0
            BinaryPrimitives.WriteUInt16BigEndian(gsub.AsSpan(6), 10);                      // feature list
            BinaryPrimitives.WriteUInt16BigEndian(gsub.AsSpan(10), (ushort)features.Length);
            for (var index = 0; index < features.Length; index++)
            {
                Encoding.ASCII.GetBytes(features[index]).CopyTo(gsub, 12 + index * 6);
            }

            var tables = new (string Tag, byte[] Bytes)[] { ("GSUB", gsub), ("name", name) };
            var font = new byte[12 + tables.Length * 16 + gsub.Length + name.Length];
            BinaryPrimitives.WriteUInt32BigEndian(font, 0x00010000);
            BinaryPrimitives.WriteUInt16BigEndian(font.AsSpan(4), (ushort)tables.Length);
            var at = 12 + tables.Length * 16;
            for (var index = 0; index < tables.Length; index++)
            {
                var record = 12 + index * 16;
                Encoding.ASCII.GetBytes(tables[index].Tag).CopyTo(font, record);
                BinaryPrimitives.WriteUInt32BigEndian(font.AsSpan(record + 8), (uint)at);
                BinaryPrimitives.WriteUInt32BigEndian(font.AsSpan(record + 12), (uint)tables[index].Bytes.Length);
                tables[index].Bytes.CopyTo(font, at);
                at += tables[index].Bytes.Length;
            }
            return font;
        }
    }
}
