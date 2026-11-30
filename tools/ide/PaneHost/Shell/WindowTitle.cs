// The window's title, from the composed story (parity row 7; GH #188, ADR-279 D1 Amendment
// A1): a port of tools/ide/SharpeeIDE/UI/WindowTitle.swift. The story's own title when a
// compile has revealed one, the product name otherwise. A story title is the work's name,
// which is what a document window carries; the project folder's name is not.
//
// Public interface: WindowTitle.For.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Protocol;

namespace PaneHost.Shell;

/// <summary>Derives the window title from the compose state.</summary>
public static class WindowTitle
{
    /// <summary>
    /// The window title for <paramref name="ir"/>: the story's trimmed title, or the product
    /// name when no story is composed, when the file is a grammar file (not a story), or
    /// when the story block's title is blank.
    /// </summary>
    /// <param name="ir">The story's current IR, or null when there is none.</param>
    /// <returns>The title to show; never empty.</returns>
    public static string For(ComposeStoryIR? ir)
    {
        if (ir is null || ir.GrammarFile is not null) return AppIdentity.ProductName;
        var title = ir.Meta.Title.Trim();
        return title.Length == 0 ? AppIdentity.ProductName : title;
    }
}
