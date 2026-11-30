// Real-path tests for the pane door contract (rule 13a).
//
// The door is driven as the shell drives it — Open, PaneUri, Dispose — over a real
// HttpListener on loopback, serving fernhill's real built bundle and the IDE's real
// checked-in pane assets. Nothing is stubbed.
//
// WHAT THESE DO NOT COVER, deliberately: Configure(NativeWebView) and the messaging
// pair it wires. Both need a constructed Avalonia view and therefore a running
// application, so they belong to Phase 4's exit-state run — the real panes in a real
// view with both directions proven — not to a headless suite. A fake view here would
// assert that a stand-in works, which is the one thing rule 13a says a test may not do.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's host layer.

using System.Net;
using PaneHost.Hosting;

namespace PaneHost.Tests;

public class PaneDoorTests
{
    private static PaneServer Panes() => new(
        RepoPaths.RequireDevelopmentStory(RepoPaths.FernhillBundle, "fernhill's browser bundle"),
        RepoPaths.TestingSurface,
        RepoPaths.DocsTab,
        """{"story":"fernhill","seed":42,"document":"{}","mode":"replay"}""");

    [Fact]
    public async Task an_open_door_serves_the_real_panes_with_the_host_shim_injected()
    {
        using var door = new LoopbackPaneDoor();
        Assert.False(door.IsOpen);

        door.Open(Panes());

        Assert.True(door.IsOpen);
        Assert.Contains("loopback", door.Mechanism, StringComparison.OrdinalIgnoreCase);

        using var http = new HttpClient();
        var play = await http.GetAsync(door.PaneUri(PaneServer.PlayScheme, "index-testing.html"));
        var body = await play.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.OK, play.StatusCode);
        // The shim is what makes a pane portable across backends, so a pane served
        // without it is served wrong even though it is served successfully.
        Assert.Contains("__sharpeeShim", body);
        Assert.Contains(PaneServer.HostHandlerName, body);

        var docs = await http.GetAsync(door.PaneUri(PaneServer.DocsScheme, "index.html"));
        Assert.Equal(HttpStatusCode.OK, docs.StatusCode);
    }

    [Fact]
    public void a_closed_door_has_no_pane_uri_to_give()
    {
        using var door = new LoopbackPaneDoor();
        var error = Assert.Throws<InvalidOperationException>(
            () => door.PaneUri(PaneServer.PlayScheme, "index.html"));
        Assert.Contains("not open", error.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public void opening_an_open_door_is_refused_rather_than_orphaning_the_first_listener()
    {
        using var door = new LoopbackPaneDoor();
        door.Open(Panes());

        var error = Assert.Throws<InvalidOperationException>(() => door.Open(Panes()));
        Assert.Contains("already open", error.Message, StringComparison.OrdinalIgnoreCase);
        Assert.True(door.IsOpen);
    }

    [Fact]
    public async Task a_closed_door_can_be_opened_again_for_a_different_story()
    {
        // Opening a second story is ordinary for an app, and until Close existed the door
        // could only ever serve the first one it was given.
        using var door = new LoopbackPaneDoor();
        door.Open(Panes());
        var first = door.PaneUri(PaneServer.PlayScheme, "index.html");

        door.Close();
        Assert.False(door.IsOpen);

        door.Open(Panes());
        Assert.True(door.IsOpen);
        var second = door.PaneUri(PaneServer.PlayScheme, "index.html");
        Assert.NotEqual(first, second);

        using var http = new HttpClient();
        var served = await http.GetAsync(second);
        Assert.Equal(HttpStatusCode.OK, served.StatusCode);
    }

    [Fact]
    public void closing_a_closed_door_is_not_an_error()
    {
        using var door = new LoopbackPaneDoor();
        door.Close();
        door.Close();
        Assert.False(door.IsOpen);
    }

    [Fact]
    public async Task disposing_the_door_stops_serving()
    {
        var door = new LoopbackPaneDoor();
        door.Open(Panes());
        var uri = door.PaneUri(PaneServer.PlayScheme, "index.html");

        door.Dispose();

        Assert.False(door.IsOpen);
        using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(5) };
        await Assert.ThrowsAnyAsync<Exception>(() => http.GetAsync(uri));
    }

    // ── the envelope the shim posts, read back (GH #855) ──

    [Fact]
    public void the_door_reads_the_handler_body_and_load_off_the_shims_envelope()
    {
        var message = LoopbackPaneDoor.ReadEnvelope(
            "{\"handler\":\"testingSurface\",\"body\":\"{\\\"run\\\":true}\",\"load\":\"0123456789abcdef0123456789abcdef\"}",
            view: null);

        Assert.Equal("testingSurface", message.Handler);
        Assert.Equal("{\"run\":true}", message.Body);
        Assert.Equal("0123456789abcdef0123456789abcdef", message.Load);
    }

    [Fact]
    public void an_envelope_without_a_load_reads_as_one_with_no_load()
    {
        var message = LoopbackPaneDoor.ReadEnvelope("{\"handler\":\"testingSurface\",\"body\":\"{}\"}", view: null);

        Assert.Equal("testingSurface", message.Handler);
        Assert.Null(message.Load);
    }

    [Fact]
    public void a_post_that_is_not_the_envelope_surfaces_raw_under_the_unknown_handler()
    {
        var message = LoopbackPaneDoor.ReadEnvelope("plain text", view: null);

        Assert.Equal("?", message.Handler);
        Assert.Equal("plain text", message.Body);
        Assert.Null(message.Load);
    }
}
