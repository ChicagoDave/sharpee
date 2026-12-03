// Which platform's menu conventions the shell's menu follows (parity row 57).
//
// ONE MENU, TWO SHAPES. The items and their actions are the same everywhere; what varies is
// where the platform puts About, Settings and Quit, and which modifier a shortcut uses.
// macOS has an app-name menu that holds those three and renders key equivalents itself.
// Windows has neither: they go under File and Help, the modifier is Ctrl, and a shortcut
// only works if the window binds the key. The shape is a parameter of the menu build, not a
// platform test scattered through it, so both shapes can be built and tested on one machine.
//
// Public interface: MenuShape, MenuShapes (Current, Modifier, Gesture), MenuCommand.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Runtime.InteropServices;
using System.Windows.Input;
using Avalonia.Input;

namespace PaneHost.Shell;

/// <summary>The menu conventions a shell window's menu is built to.</summary>
internal enum MenuShape
{
    /// <summary>An app-name menu holds About, Settings and Quit; shortcuts use Cmd.</summary>
    MacOS,

    /// <summary>No app-name menu: Settings and Exit under File, About under Help; shortcuts use Ctrl.</summary>
    Windows,
}

/// <summary>What each <see cref="MenuShape"/> means for a shortcut.</summary>
internal static class MenuShapes
{
    /// <summary>The running platform's shape.</summary>
    public static MenuShape Current => For(
        OperatingSystem.IsMacOS() ? OSPlatform.OSX
        : OperatingSystem.IsLinux() ? OSPlatform.Linux
        : OSPlatform.Windows);

    /// <summary>
    /// The shape for a platform. There are two: macOS's, and the one Windows and Linux
    /// share. Linux is given the Windows shape by decision, not by default (the Linux
    /// download plan, 2026-12-03): a Linux desktop has no app-name menu either, its
    /// shortcuts use Ctrl, and the bar sits in the window, because a global menu bar is the
    /// exception among Linux desktops and Avalonia exports none on X11. The enum member
    /// keeps the name "Windows" because that is where the shape was first built.
    /// </summary>
    /// <param name="platform">The platform.</param>
    /// <returns><see cref="MenuShape.MacOS"/> on macOS; <see cref="MenuShape.Windows"/> on Windows and on Linux.</returns>
    public static MenuShape For(OSPlatform platform) => platform == OSPlatform.OSX ? MenuShape.MacOS : MenuShape.Windows;

    /// <summary>The shortcut modifier's name as a message shows it: "Cmd" or "Ctrl".</summary>
    /// <param name="shape">The menu shape.</param>
    /// <returns>The modifier's name.</returns>
    public static string Modifier(MenuShape shape) => shape == MenuShape.MacOS ? "Cmd" : "Ctrl";

    /// <summary>
    /// The gesture an item carries in a shape, from the gesture the macOS head gives it.
    /// </summary>
    /// <param name="shape">The menu shape.</param>
    /// <param name="macGesture">The macOS gesture as text, e.g. "Cmd+Shift+N"; null for none.</param>
    /// <returns>
    /// The parsed gesture: unchanged for macOS, and with Cmd replaced by Ctrl for Windows.
    /// Null when <paramref name="macGesture"/> is null.
    /// </returns>
    /// <exception cref="FormatException">The text is not a gesture Avalonia can parse.</exception>
    public static KeyGesture? Gesture(MenuShape shape, string? macGesture)
    {
        if (macGesture is null) return null;
        var parsed = KeyGesture.Parse(macGesture);
        if (shape == MenuShape.MacOS || !parsed.KeyModifiers.HasFlag(KeyModifiers.Meta)) return parsed;
        return new KeyGesture(parsed.Key, (parsed.KeyModifiers & ~KeyModifiers.Meta) | KeyModifiers.Control);
    }
}

/// <summary>A menu item's action as the command a window key binding runs.</summary>
/// <param name="run">What the item does.</param>
internal sealed class MenuCommand(Action run) : ICommand
{
    /// <summary>Never raised: a menu command can always run.</summary>
    public event EventHandler? CanExecuteChanged { add { } remove { } }

    /// <summary>Always true.</summary>
    /// <param name="parameter">Unused.</param>
    /// <returns>True.</returns>
    public bool CanExecute(object? parameter) => true;

    /// <summary>Runs the item's action.</summary>
    /// <param name="parameter">Unused.</param>
    public void Execute(object? parameter) => run();
}
