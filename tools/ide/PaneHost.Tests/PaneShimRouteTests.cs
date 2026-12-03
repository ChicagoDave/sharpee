// PaneShimRouteTests — which native route the host shim takes on each web engine, and what
// it posts through it.
//
// Purpose: PaneServer.HostShimScript is JavaScript that picks, at page load, the one way a
// pane's message can reach this host: WKWebView's named handler on macOS, chrome.webview on
// Windows, the handler Avalonia's WebKitGTK backend names on Linux, or nothing. Until
// 2026-12-03 only the first two existed and no test ran the script at all, so Linux shipped
// "missing" unnoticed: every pane loaded and none could be heard.
//
// HOW IT IS TESTED. The real shim text, as PaneServer serves it, is evaluated by the
// vendored Node (the same one the editor bridge runs under) against a window that offers
// exactly one engine's bridge. Each case then posts one message through window.sharpeeHost
// and asserts on what arrived at that bridge: the envelope's handler, body and load id.
// The REAL PATH for each engine is the `--app-exit-state` run on that platform, whose log
// prints the route the live page reports and whether its ping arrived; for WebKitGTK that
// is `tools/ide/linux/run-in-container.sh exit-state`.
//
// Public interface: none (xUnit test class).
// Owner context: tools/ide — the Avalonia desktop head's host layer.

using System.Diagnostics;
using System.Text.Json.Nodes;
using PaneHost.Hosting;
using Xunit;

namespace PaneHost.Tests;

public class PaneShimRouteTests
{
    private const string LoadId = "0123456789abcdef0123456789abcdef";

    /// <summary>
    /// The harness: builds a window offering one engine's bridge, evaluates the shim in it,
    /// posts one message, and prints what the shim recorded and what the bridge received.
    /// A second, decoy WebKitGTK handler in the "wkwebview-with-gtk" case tags what it
    /// receives, so a shim that preferred it would be seen.
    /// </summary>
    private const string Harness = """
        const vm = require('node:vm');
        const fs = require('node:fs');
        const shim = fs.readFileSync(process.argv[2], 'utf8');
        const engine = process.argv[3];
        const received = [];
        const bridge = { postMessage: (text) => received.push(text) };
        const decoy = { postMessage: (text) => received.push('DECOY:' + text) };
        const window = { addEventListener: () => {} };
        if (engine === 'wkwebview') window.webkit = { messageHandlers: { sharpeeAvaloniaHost: bridge } };
        if (engine === 'webview2') window.chrome = { webview: bridge };
        if (engine === 'webkitgtk') window.webkit = { messageHandlers: { postAvWebViewMessage: bridge } };
        if (engine === 'wkwebview-with-gtk') window.webkit = { messageHandlers: { sharpeeAvaloniaHost: bridge, postAvWebViewMessage: decoy } };
        const sandbox = { window, document: { getElementById: () => null, addEventListener: () => {} }, HTMLMediaElement: function () {} };
        vm.runInContext(shim, vm.createContext(sandbox));
        let threw = null;
        try { window.sharpeeHost.postMessage('turn', { n: 1 }); } catch (error) { threw = String(error); }
        process.stdout.write(JSON.stringify({ shim: window.__sharpeeShim, received, threw }));
        """;

    [Theory]
    [InlineData("wkwebview", "webkit.messageHandlers.sharpeeAvaloniaHost")]
    [InlineData("webview2", "chrome.webview")]
    [InlineData("webkitgtk", "webkit.messageHandlers.postAvWebViewMessage")]
    public void each_engine_gets_its_own_route_and_the_envelope_arrives_through_it(string engine, string expectedRoute)
    {
        var result = RunShim(engine);

        Assert.Equal(expectedRoute, result["shim"]!["via"]!.GetValue<string>());
        Assert.True(result["shim"]!["installed"]!.GetValue<bool>());
        Assert.Null(result["threw"]);

        // The state that matters: one message reached the engine's own bridge, and it is the
        // envelope the door reads (LoopbackPaneDoor.ReadEnvelope) with this page's load id.
        var received = result["received"]!.AsArray();
        var only = Assert.Single(received);
        var envelope = LoopbackPaneDoor.ReadEnvelope(only!.GetValue<string>(), view: null);
        Assert.Equal("turn", envelope.Handler);
        Assert.Equal("{\"n\":1}", envelope.Body);
        Assert.Equal(LoadId, envelope.Load);
    }

    [Fact]
    public void the_webkitgtk_route_is_tried_last_so_wkwebview_keeps_its_named_handler()
    {
        var result = RunShim("wkwebview-with-gtk");

        Assert.Equal("webkit.messageHandlers.sharpeeAvaloniaHost", result["shim"]!["via"]!.GetValue<string>());
        var only = Assert.Single(result["received"]!.AsArray());
        Assert.DoesNotContain("DECOY:", only!.GetValue<string>());
    }

    [Fact]
    public void an_engine_with_no_bridge_is_reported_missing_and_a_post_goes_nowhere_without_throwing()
    {
        var result = RunShim("none");

        Assert.Equal("missing", result["shim"]!["via"]!.GetValue<string>());
        Assert.True(result["shim"]!["installed"]!.GetValue<bool>());
        Assert.Null(result["threw"]);
        Assert.Empty(result["received"]!.AsArray());
    }

    [Fact]
    public void the_gtk_handler_name_is_the_one_the_pinned_backend_registers()
    {
        // Not a tautology on the constant: the shim text a page is served must carry it, or
        // the route above would be testing a name no page ever looks for.
        Assert.Equal("postAvWebViewMessage", PaneServer.GtkHandlerName);
        Assert.Contains("gtk['postAvWebViewMessage'].postMessage(t)", PaneServer.HostShimScript(LoadId));
    }

    /// <summary>Evaluates the real shim under the vendored Node for one engine.</summary>
    /// <param name="engine">Which bridge the harness's window offers.</param>
    /// <returns>The harness's report: the shim's own record, what the bridge received, and any throw.</returns>
    private static JsonNode RunShim(string engine)
    {
        var scratch = Directory.CreateTempSubdirectory("pane-shim-route-").FullName;
        try
        {
            var shimFile = Path.Combine(scratch, "shim.js");
            var harnessFile = Path.Combine(scratch, "harness.cjs");
            File.WriteAllText(shimFile, PaneServer.HostShimScript(LoadId));
            File.WriteAllText(harnessFile, Harness);

            var node = Path.Combine(CapabilityPaths.ToolchainRoot, "node", "bin", CapabilityPaths.NodeLeaf);
            var start = new ProcessStartInfo(node)
            {
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
            };
            start.ArgumentList.Add(harnessFile);
            start.ArgumentList.Add(shimFile);
            start.ArgumentList.Add(engine);

            using var process = Process.Start(start)!;
            var stdout = process.StandardOutput.ReadToEnd();
            var stderr = process.StandardError.ReadToEnd();
            process.WaitForExit();
            Assert.True(process.ExitCode == 0, $"the shim harness exited {process.ExitCode}: {stderr}");
            return JsonNode.Parse(stdout)!;
        }
        finally
        {
            Directory.Delete(scratch, recursive: true);
        }
    }
}
