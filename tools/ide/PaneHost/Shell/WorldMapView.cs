// WorldMapView.swift, drawn with a DrawingContext.
//
// Layout metrics from the shipping control (as recorded by the OpenSilver
// spike's Phase 4): 108×34 boxes, 24×22 gaps, 16 margin, 20 px band header,
// 18 px band gap, levels highest-first sharing one x origin. Doors dashed,
// start room stroked 2 px accent, displaced rooms dashed mauve, rooms play
// never reaches faded.
//
// Fed by the REAL analyzer: `sharpee compose` → `sharpee world-index`, read through the
// one typed document Research reads too (WorldIndexReader; the generated
// PaneHost.Protocol.WorldIndexDocument). Nothing here is synthetic.
//
// A click on a room opens where the story declares it: the view raises RoomActivated with the
// declaration the same document names for Research's rows, and the shell takes the editor
// there. A room the document has no span for, a passage and a door line open nothing.
//
// Public interface: WorldMapView (Load, RoomCount, ConnectionCount, DisplacedCount, RoomIds,
// RoomAt, RoomBox, PressAt, ActivateRoom, RoomActivated).
// Owner context: tools/ide — the Avalonia desktop head. Ported from the O6
// evaluation spike 2026-09-16; the evidence for its shape is that evaluation's record.

using Avalonia;
using Avalonia.Input;
using Avalonia.Media;
using PaneHost.Protocol;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>One placed room: its compass cell and the flags the map colours by.</summary>
internal sealed record MapRoom(string Id, int X, int Y, int Z, bool IsStart, bool Displaced, bool Reached);

/// <summary>One passage between two rooms; <paramref name="Door"/> non-null means a door sits in it.</summary>
internal sealed record MapLink(string From, string To, string? Door);

/// <summary>The World tab's map, drawn from world-index output.</summary>
public sealed class WorldMapView : DrawnSurface
{
    private const double BoxWidth = 108, BoxHeight = 34;
    private const double GapX = 24, GapY = 22;
    private const double Pad = 16;
    private const double BandHeader = 20, BandGap = 18;

    private readonly List<MapRoom> _rooms = new();
    private readonly List<MapLink> _links = new();
    private readonly Dictionary<string, Rect> _boxes = new();
    private readonly Dictionary<string, WorldFindingDestination> _declared = new();
    private Size _content = new(400, 200);

    /// <summary>Raised with a room's declaration when a room that has one is clicked.</summary>
    internal event Action<WorldFindingDestination>? RoomActivated;

    /// <summary>The ids of the rooms drawn, in the document's order.</summary>
    internal IReadOnlyList<string> RoomIds => _rooms.Select(r => r.Id).ToList();

    public int RoomCount => _rooms.Count;
    public int ConnectionCount => _links.Count;
    public int DisplacedCount => _rooms.Count(r => r.Displaced);
    public int LevelCount => _rooms.Select(r => r.Z).Distinct().Count();
    public int DoorCount => _links.Count(l => l.Door is not null);

    /// <summary>Lays one analysis's map out. Repaints.</summary>
    /// <param name="document">The analysis, as <see cref="WorldIndexReader.Read"/> returned it.</param>
    internal void Load(WorldIndexDocument document)
    {
        var map = document.Map;
        var displaced = map.Collisions.Select(c => c.Room).ToHashSet();
        var reached = document.Reach.Rooms.Reachable.ToHashSet();

        _rooms.Clear();
        _declared.Clear();
        foreach (var position in map.Positions)
        {
            _rooms.Add(new MapRoom(
                position.Room, position.Cell.X, position.Cell.Y, position.Cell.Z,
                position.Room == map.Start,
                displaced.Contains(position.Room),
                reached.Count == 0 || reached.Contains(position.Room)));
            if (WorldResearch.Declared(document, position.Room) is { } declared)
                _declared[position.Room] = declared;
        }

        _links.Clear();
        // A connection's `rooms` is a pair on the wire; one that is not is skipped, not guessed at.
        foreach (var connection in map.Connections.Where(c => c.Rooms.Count == 2))
            _links.Add(new MapLink(connection.Rooms[0], connection.Rooms[1], connection.Via));

        LayoutBoxes();
        InvalidateMeasure();
        InvalidateVisual();
    }

    /// <summary>
    /// The Swift view's `layoutBoxes`, transliterated: one band per level, highest
    /// first, every band sharing one x origin so a room keeps its column across levels.
    /// </summary>
    private void LayoutBoxes()
    {
        _boxes.Clear();
        if (_rooms.Count == 0) { _content = new Size(400, 200); return; }

        var minX = _rooms.Min(r => r.X);
        var levels = _rooms.Select(r => r.Z).Distinct().OrderByDescending(z => z).ToList();
        var maxWidth = 0.0;
        var y = Pad;

        foreach (var level in levels)
        {
            y += BandHeader;
            var band = _rooms.Where(r => r.Z == level).ToList();
            var minY = band.Min(r => r.Y);
            var rows = band.Max(r => r.Y) - minY + 1;

            foreach (var room in band)
            {
                var left = Pad + (room.X - minX) * (BoxWidth + GapX);
                // Compass north is up, so a higher y cell sits nearer the top of its band.
                var top = y + (band.Max(r => r.Y) - room.Y) * (BoxHeight + GapY);
                _boxes[room.Id] = new Rect(left, top, BoxWidth, BoxHeight);
                maxWidth = Math.Max(maxWidth, left + BoxWidth + Pad);
            }

            y += rows * (BoxHeight + GapY) + BandGap;
        }

        _content = new Size(maxWidth, y + Pad);
    }

    protected override Size MeasureOverride(Size availableSize) => _content;

    /// <summary>Where a room's box is drawn, in the view's own coordinates; null for a room the map does not hold.</summary>
    /// <param name="roomId">The room's id.</param>
    internal Rect? RoomBox(string roomId) => _boxes.TryGetValue(roomId, out var box) ? box : null;

    /// <summary>The room whose box holds a point; null over a passage, a band header or empty ground.</summary>
    /// <param name="point">A point in the view's own coordinates.</param>
    internal string? RoomAt(Point point) =>
        _rooms.Select(r => r.Id).FirstOrDefault(id => _boxes.TryGetValue(id, out var box) && box.Contains(point));

    /// <summary>Opens a room's declaration, as a click on its box does.</summary>
    /// <param name="roomId">The room's id.</param>
    /// <returns>True when the map holds the room, the document names where it is declared, and the request was raised.</returns>
    internal bool ActivateRoom(string roomId)
    {
        if (!_boxes.ContainsKey(roomId) || !_declared.TryGetValue(roomId, out var declared)) return false;
        RoomActivated?.Invoke(declared);
        return true;
    }

    /// <summary>What a click at a point does: on a room it opens the room's declaration; anywhere else, nothing.</summary>
    /// <param name="point">Where the pointer pressed, in the view's own coordinates.</param>
    /// <returns>True when the press opened a declaration.</returns>
    internal bool PressAt(Point point) => RoomAt(point) is { } room && ActivateRoom(room);

    /// <summary>A click with the main button on a room opens its declaration; anywhere else, or with another button, it does nothing.</summary>
    protected override void OnPointerPressed(PointerPressedEventArgs e)
    {
        base.OnPointerPressed(e);
        if (!e.GetCurrentPoint(this).Properties.IsLeftButtonPressed) return;
        if (PressAt(e.GetPosition(this))) e.Handled = true;
    }

    /// <summary>The pointer is a hand over a room that a click would open, and an arrow elsewhere.</summary>
    protected override void OnPointerMoved(PointerEventArgs e)
    {
        base.OnPointerMoved(e);
        var opens = RoomAt(e.GetPosition(this)) is { } room && _declared.ContainsKey(room);
        Cursor = opens ? HandCursor : Cursor.Default;
    }

    /// <summary>The pointer shown over a room a click would open.</summary>
    internal static readonly Cursor HandCursor = new(StandardCursorType.Hand);

    protected override void Draw(DrawingContext context)
    {
        context.FillRectangle(ThemeTokens.EditorBackground, new Rect(Bounds.Size));
        if (_rooms.Count == 0) return;

        // Band headers first, so boxes and links draw over them.
        var levels = _rooms.Select(r => r.Z).Distinct().OrderByDescending(z => z).ToList();
        foreach (var level in levels)
        {
            var band = _rooms.Where(r => r.Z == level).ToList();
            var top = band.Min(r => _boxes[r.Id].Y) - BandHeader;
            var label = Text(level == 0 ? "ground" : level > 0 ? $"level +{level}" : $"level {level}",
                10.5, ThemeTokens.ForegroundFaint);
            context.DrawText(label, new Point(Pad, top));
        }

        var connection = new Pen(ThemeTokens.WorldConnection, 1.5);
        var door = new Pen(ThemeTokens.WorldDoor, 1.5, new DashStyle(new double[] { 4, 3 }, 0));

        foreach (var link in _links)
        {
            if (!_boxes.TryGetValue(link.From, out var a) || !_boxes.TryGetValue(link.To, out var b)) continue;
            context.DrawLine(link.Door is null ? connection : door, a.Center, b.Center);
        }

        foreach (var room in _rooms)
        {
            var box = _boxes[room.Id];
            var fill = room.Reached ? ThemeTokens.WorldRoomFill : ThemeTokens.WorldRoomFillUnreached;
            var pen = room switch
            {
                { IsStart: true } => new Pen(ThemeTokens.Accent, 2),
                { Displaced: true } => new Pen(ThemeTokens.WorldDisplaced, 1.5, new DashStyle(new double[] { 3, 2 }, 0)),
                { Reached: false } => new Pen(ThemeTokens.WorldUnreached, 1),
                _ => new Pen(ThemeTokens.Border, 1),
            };
            context.DrawRectangle(fill, pen, new RoundedRect(box, 5));

            var name = Text(room.Id, 10.5, room.Reached ? ThemeTokens.Foreground : ThemeTokens.WorldUnreached);
            var clipped = Math.Min(name.Width, BoxWidth - 10);
            using (context.PushClip(box.Deflate(5)))
                context.DrawText(name, new Point(box.X + (BoxWidth - clipped) / 2, box.Y + (BoxHeight - name.Height) / 2));
        }
    }
}
