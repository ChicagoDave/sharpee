// Real-path tests for the Avalonia pane host (rule 13a).
//
// Every test reads fernhill's real built bundle and the IDE's real checked-in
// pane assets, and the origin tests drive a real HttpListener over real HTTP on
// loopback. Nothing here stubs PaneServer, the filesystem, or the transport.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head. Ported from the O6
// evaluation spike 2026-09-16; the evidence for its shape is that evaluation's record.

using System.Net;
using System.Text;
using PaneHost.Hosting;

namespace PaneHost.Tests;

public class PaneServerTests
{
    private static PaneServer Build() => new(
        RepoPaths.RequireDevelopmentStory(RepoPaths.FernhillBundle, "fernhill's browser bundle"),
        RepoPaths.TestingSurface,
        RepoPaths.DocsTab,
        """{"story":"fernhill","seed":42,"document":"{}","mode":"replay"}""");

    private static string Text(PaneResponse r) => Encoding.UTF8.GetString(r.Body);

    [Fact]
    public void serves_the_players_index_with_the_shim_injected_after_head()
    {
        var r = Build().Resolve(PaneServer.PlayScheme, "sharpee-play://app/index.html");

        Assert.Equal(200, r.Status);
        Assert.Equal("text/html; charset=utf-8", r.ContentType);
        var html = Text(r);
        var shimAt = html.IndexOf("__sharpeeShim", StringComparison.Ordinal);
        var gameAt = html.IndexOf("game.js", StringComparison.Ordinal);
        Assert.True(shimAt > 0, "shim not injected");
        Assert.True(gameAt > 0, "page is not the real bundle (no game.js)");
        Assert.True(shimAt < gameAt, "shim must be injected before the client script");
    }

    [Fact]
    public void serves_the_testing_page_with_shim_boot_session_and_asset_loader()
    {
        var r = Build().Resolve(PaneServer.PlayScheme, "sharpee-play://app/index-testing.html");

        Assert.Equal(200, r.Status);
        var html = Text(r);
        Assert.Contains("__SHARPEE_TESTING_SESSION__", html);
        Assert.Contains("\"seed\":42", html);
        Assert.Contains(PaneServer.TestingSurfacePrefix + "surface.js", html);
        Assert.Contains(PaneServer.TestingSurfacePrefix + "surface.css", html);
        // The page the repository actually ships, not a fixture: its own anchor contract survives injection.
        Assert.Contains("command-input", html);
    }

    // The Test run log's page (ADR-411 D4): made by the server, with the shim, the flag that
    // makes the surface's bundle boot as the log, and the surface's own script and stylesheet
    // — the real checked-in ones, which the page's two URLs resolve to on the same server.
    [Fact]
    public void serves_the_test_run_log_page_with_the_shim_the_log_flag_and_the_surface()
    {
        var panes = Build();

        var r = panes.Resolve(PaneServer.PlayScheme, "sharpee-play://app/" + PaneServer.TestRunLogPage);

        Assert.Equal(200, r.Status);
        Assert.Equal("text/html; charset=utf-8", r.ContentType);
        var html = Text(r);
        var shimAt = html.IndexOf("__sharpeeShim", StringComparison.Ordinal);
        var flagAt = html.IndexOf("window." + PaneServer.TestRunLogFlag + " = true", StringComparison.Ordinal);
        var scriptAt = html.IndexOf("src=\"" + PaneServer.TestingSurfacePrefix + "surface.js\"", StringComparison.Ordinal);
        Assert.True(shimAt > 0, "shim not injected");
        Assert.True(flagAt > shimAt, "the log flag is not set");
        Assert.True(scriptAt > flagAt, "the flag must be set before the surface's script loads");
        Assert.Contains("href=\"" + PaneServer.TestingSurfacePrefix + "surface.css\"", html);
        Assert.Contains("load: '" + panes.LoadId + "'", html);
        // It is the log's page and not the Testing page: no session, and no play client's input.
        Assert.DoesNotContain("__SHARPEE_TESTING_SESSION__", html);
        Assert.DoesNotContain("command-input\"", html);
        // The bundle those URLs serve is the one that reads the flag.
        var js = panes.Resolve(PaneServer.PlayScheme, "sharpee-play://app/" + PaneServer.TestingSurfacePrefix + "surface.js");
        Assert.Equal(200, js.Status);
        Assert.Contains(PaneServer.TestRunLogFlag, Text(js));
    }

    [Fact]
    public void serves_the_test_run_log_page_with_no_story_bundle_and_refuses_it_with_no_surface()
    {
        var noStory = new PaneServer(null, RepoPaths.TestingSurface, RepoPaths.DocsTab, "{}");
        var noSurface = new PaneServer(null, null, RepoPaths.DocsTab, "{}");

        Assert.Equal(200, noStory.Resolve(PaneServer.PlayScheme, "sharpee-play://app/" + PaneServer.TestRunLogPage).Status);
        Assert.Equal(404, noStory.Resolve(PaneServer.PlayScheme, "sharpee-play://app/index-testing.html").Status);
        Assert.Equal(404, noSurface.Resolve(PaneServer.PlayScheme, "sharpee-play://app/" + PaneServer.TestRunLogPage).Status);
    }

    [Fact]
    public void serves_the_surfaces_own_assets_under_the_reserved_prefix()
    {
        var panes = Build();

        var js = panes.Resolve(PaneServer.PlayScheme, $"sharpee-play://app/{PaneServer.TestingSurfacePrefix}surface.js");
        var css = panes.Resolve(PaneServer.PlayScheme, $"sharpee-play://app/{PaneServer.TestingSurfacePrefix}surface.css");

        Assert.Equal(200, js.Status);
        Assert.Equal("text/javascript; charset=utf-8", js.ContentType);
        Assert.Equal(new FileInfo(Path.Combine(RepoPaths.TestingSurface, "surface.js")).Length, js.Body.Length);
        Assert.Equal(200, css.Status);
        Assert.Equal("text/css; charset=utf-8", css.ContentType);
    }

    [Fact]
    public void serves_the_docs_page_and_its_corpus_index()
    {
        var panes = Build();

        var page = panes.Resolve(PaneServer.DocsScheme, "sharpee-docs://app/index.html");
        var index = panes.Resolve(PaneServer.DocsScheme, "sharpee-docs://app/docs-index.json");

        Assert.Equal(200, page.Status);
        Assert.Contains("__sharpeeShim", Text(page));
        Assert.Equal(200, index.Status);
        Assert.Equal("application/json; charset=utf-8", index.ContentType);
        Assert.True(index.Body.Length > 100_000, $"docs corpus looks truncated: {index.Body.Length} bytes");
    }

    // ── every post carries the load it came from (GH #855) ──

    [Fact]
    public void every_served_page_stamps_its_servers_own_load_id_on_the_posts_it_sends()
    {
        var panes = Build();

        Assert.Matches("^[0-9a-f]{32}$", panes.LoadId);
        foreach (var (scheme, url) in new[]
                 {
                     (PaneServer.PlayScheme, "sharpee-play://app/index.html"),
                     (PaneServer.PlayScheme, "sharpee-play://app/index-testing.html"),
                     (PaneServer.DocsScheme, "sharpee-docs://app/index.html"),
                 })
        {
            var html = Text(panes.Resolve(scheme, url));
            // The envelope's stamp is the one the shell's gate reads; the shim record's is a probe's.
            Assert.Contains($"body: text, load: '{panes.LoadId}'", html);
            Assert.Contains($"load: '{panes.LoadId}'\n  }};", html.Replace("\r\n", "\n"));
            Assert.DoesNotContain("__SHARPEE_LOAD_ID__", html);
        }
    }

    [Fact]
    public void two_servers_carry_different_load_ids()
    {
        Assert.NotEqual(Build().LoadId, Build().LoadId);
    }

    [Theory]
    [InlineData("")]
    [InlineData("not-a-load")]
    [InlineData("0123456789abcdef0123456789abcde")]
    [InlineData("0123456789abcdef0123456789abcdeg")]
    public void the_shim_refuses_a_load_id_that_is_not_32_hex_digits(string loadId)
    {
        Assert.Throws<ArgumentException>(() => PaneServer.HostShimScript(loadId));
    }

    [Fact]
    public void refuses_traversal_unknown_files_and_unknown_schemes()
    {
        var panes = Build();

        Assert.Equal(404, panes.Resolve(PaneServer.PlayScheme, "sharpee-play://app/../../fernhill.story").Status);
        Assert.Equal(404, panes.Resolve(PaneServer.PlayScheme, "sharpee-play://app/nope.js").Status);
        Assert.Equal(404, panes.Resolve("sharpee-nonsense", "sharpee-nonsense://app/index.html").Status);
    }

    [Theory]
    [InlineData("sharpee-play://app/a/b.css?x=1#y", "a/b.css")]
    [InlineData("sharpee-play://app/", "index.html")]
    [InlineData("sharpee-play://app", "index.html")]
    public void relative_path_strips_scheme_host_and_query(string url, string expected) =>
        Assert.Equal(expected, PaneServer.RelativePath(url));
}

public class LocalOriginTests
{
    private static PaneServer Panes() => new(
        RepoPaths.RequireDevelopmentStory(RepoPaths.FernhillBundle, "fernhill's browser bundle"),
        RepoPaths.TestingSurface,
        RepoPaths.DocsTab,
        """{"story":"fernhill","seed":42,"document":"{}","mode":"replay"}""");

    [Fact]
    public async Task serves_the_real_bundle_over_real_http_and_records_each_request()
    {
        using var origin = new LocalOrigin(Panes());
        origin.Start();
        Assert.NotEqual(0, origin.Port);

        using var http = new HttpClient();
        var page = await http.GetAsync(origin.BaseUri(PaneServer.PlayScheme) + "index-testing.html");
        var body = await page.Content.ReadAsStringAsync();
        var surface = await http.GetAsync(origin.BaseUri(PaneServer.PlayScheme) + PaneServer.TestingSurfacePrefix + "surface.js");

        Assert.Equal(HttpStatusCode.OK, page.StatusCode);
        Assert.Contains("__SHARPEE_TESTING_SESSION__", body);
        Assert.Equal(HttpStatusCode.OK, surface.StatusCode);

        var log = origin.Requests;
        Assert.Equal(2, log.Count);
        Assert.All(log, r => Assert.Equal(200, r.Status));
        Assert.Contains(log, r => r.Path == "index-testing.html");
        Assert.Contains(log, r => r.Path.EndsWith("surface.js", StringComparison.Ordinal));
    }

    [Fact]
    public async Task refuses_a_request_that_does_not_carry_this_runs_token()
    {
        using var origin = new LocalOrigin(Panes());
        origin.Start();

        using var http = new HttpClient();
        var wrong = await http.GetAsync($"http://127.0.0.1:{origin.Port}/not-the-token/{PaneServer.PlayScheme}/index.html");
        var bare = await http.GetAsync($"http://127.0.0.1:{origin.Port}/");

        Assert.Equal(HttpStatusCode.Forbidden, wrong.StatusCode);
        Assert.Equal("forbidden", await wrong.Content.ReadAsStringAsync());
        Assert.Equal(HttpStatusCode.Forbidden, bare.StatusCode);
        Assert.All(origin.Requests, r => Assert.Equal(403, r.Status));
        Assert.All(origin.Requests, r => Assert.Equal("-", r.Scheme));
    }

    [Fact]
    public async Task two_origins_bind_different_ports_and_do_not_accept_each_others_tokens()
    {
        using var a = new LocalOrigin(Panes());
        using var b = new LocalOrigin(Panes());
        a.Start();
        b.Start();

        Assert.NotEqual(a.Port, b.Port);

        using var http = new HttpClient();
        var crossed = await http.GetAsync($"http://127.0.0.1:{b.Port}/{a.Token}/{PaneServer.PlayScheme}/index.html");

        Assert.Equal(HttpStatusCode.Forbidden, crossed.StatusCode);
    }
}
