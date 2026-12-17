// What the editor library lets Chord Ava do with one document's undo history (issue 949):
// put a step of its own beside an ordinary replace, have the editor's own undo and redo reach
// it, be told while it is being undone, and take that undo back with a redo as soon as it
// returns. The last two facts pin what the library does not allow (a look at the latest step
// before an undo, and a refusal from inside the step), so an upgrade that changes either is
// noticed here.
//
// Everything is real: AvaloniaEdit's TextEditor in a window under headless Avalonia, its own
// text input and its own undo key. The step is this file's own IUndoableOperation; it is the
// thing under test being supplied to the library, not a stand-in for anything.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Input;
using Avalonia.Input.Platform;
using Avalonia.Themes.Fluent;
using AvaloniaEdit;
using AvaloniaEdit.Document;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class EditorHistoryStepTests
{
    /// <summary>A step that records when the history told it, and what the text was then.</summary>
    private sealed class Step(TextDocument document) : IUndoableOperation
    {
        public List<string> Told { get; } = new();
        public Action? DuringUndo;

        public void Undo()
        {
            Told.Add("undo:" + document.Text);
            DuringUndo?.Invoke();
        }

        public void Redo() => Told.Add("redo:" + document.Text);
    }

    /// <summary>
    /// An editor holding "abc" with an empty history, then one change to "XYZ" with the step
    /// pushed last in the same group, so the history calls it first when the group is undone.
    /// </summary>
    private static Task WithLandedStep(Action<Window, TextEditor, Step> body) => HeadlessShell.RunAsync(() =>
    {
        var editor = new TextEditor { Document = new TextDocument("abc") };
        var window = new Window { Content = editor, Width = 400, Height = 300 };
        window.Show();
        window.UpdateLayout();
        editor.Document.UndoStack.ClearAll();

        var document = editor.Document;
        var step = new Step(document);
        using (document.RunUpdate())
        {
            document.Replace(0, 3, "XYZ");
            document.UndoStack.Push(step);
        }

        try { body(window, editor, step); }
        finally { window.Close(); }
        return Task.CompletedTask;
    });

    /// <summary>Types into the editor as the keyboard would, at the end of the text.</summary>
    private static void Type(Window window, TextEditor editor, string text)
    {
        editor.TextArea.Focus();
        editor.CaretOffset = editor.Document.TextLength;
        window.KeyTextInput(text);
    }

    [Fact]
    public Task The_editors_undo_and_redo_reach_the_step_and_tell_it_before_the_text_reverts() =>
        WithLandedStep((_, editor, step) =>
        {
            Assert.True(editor.Undo());
            Assert.Equal("abc", editor.Document.Text);
            Assert.Equal(new[] { "undo:XYZ" }, step.Told);

            Assert.True(editor.Redo());
            Assert.Equal("XYZ", editor.Document.Text);
            Assert.Equal("redo:XYZ", step.Told[^1]);
        });

    [Fact]
    public Task Typing_after_the_step_is_taken_back_alone() =>
        WithLandedStep((window, editor, step) =>
        {
            Type(window, editor, "!");
            Assert.Equal("XYZ!", editor.Document.Text);

            editor.Undo();

            Assert.Equal("XYZ", editor.Document.Text);
            Assert.Empty(step.Told);
            Assert.True(editor.CanUndo);
        });

    [Fact]
    public Task An_undo_taken_back_at_once_leaves_the_text_and_the_history_as_they_were() =>
        WithLandedStep((window, editor, step) =>
        {
            // Typing, then undone, leaves the step latest and the typing waiting to be redone.
            Type(window, editor, "!");
            editor.Undo();

            editor.Undo();
            editor.Redo();

            Assert.Equal("XYZ", editor.Document.Text);
            Assert.True(editor.CanRedo);
            editor.Redo();
            Assert.Equal("XYZ!", editor.Document.Text);
            editor.Undo();
            editor.Undo();
            Assert.Equal("abc", editor.Document.Text);
            Assert.False(editor.CanUndo);
        });

    [Fact]
    public Task The_undo_key_reaches_the_step() =>
        WithLandedStep((window, editor, step) =>
        {
            editor.TextArea.Focus();
            // The gesture the editor binds for itself, which is not the platform settings' one.
            var gesture = AvaloniaEdit.ApplicationCommands.Undo.Gesture!;

            window.KeyPress(gesture.Key, (RawInputModifiers)gesture.KeyModifiers, PhysicalKey.Z, "z");

            Assert.Equal("abc", editor.Document.Text);
            Assert.Equal(new[] { "undo:XYZ" }, step.Told);
        });

    [Fact]
    public Task The_step_cannot_redo_from_inside_its_own_undo() =>
        WithLandedStep((_, editor, step) =>
        {
            step.DuringUndo = () => editor.Document.UndoStack.Redo();

            Assert.Throws<InvalidOperationException>(() => editor.Undo());

            // The history has already moved the step to redo and the text never reverted.
            Assert.Equal("XYZ", editor.Document.Text);
            Assert.False(editor.CanUndo);
            Assert.True(editor.CanRedo);
        });

    [Fact]
    public Task The_history_offers_no_look_at_its_latest_step() =>
        WithLandedStep((_, _, _) =>
        {
            var members = typeof(UndoStack).GetMembers().Select(member => member.Name).ToList();

            Assert.Contains("Push", members);
            Assert.DoesNotContain(members, name => name.Contains("Peek", StringComparison.Ordinal));
        });
}
