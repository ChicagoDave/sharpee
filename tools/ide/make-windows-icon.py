#!/usr/bin/env python3
"""Writes Chord Ava's Windows icon file (`.ico`) from the committed app-icon images.

Purpose: Windows takes an application's icon from one `.ico` file holding the picture
at several sizes. The pictures already exist as the PNG files the macOS package builds
its `.icns` from; this script packs five of them into the `.ico` the Windows packager
hands to `dotnet publish` (`ApplicationIcon`) and to `vpk` (`--icon`).

Public interface: the command line.

    python3 tools/ide/make-windows-icon.py [--source DIR] [--out FILE]

    --source DIR   the folder of icon images
                   (default: tools/ide/PaneHost/Resources/app-icon)
    --out FILE     the file to write (default: <source>/chord-ava.ico)

It prints one line per size written and exits 0. It exits 1, naming the file and the
reason, when a source image is missing, is not the size its name says, or is not an
8-bit RGBA PNG without interlacing. Nothing is written in that case.

What is in the file: 16, 32, 64, 128 and 256 pixels square, each taken from the image
of exactly that size (no picture is resized here). The four small sizes are stored as
32-bit bitmaps with a transparency mask, the form every Windows icon reader accepts;
the 256 pixel size is stored as the PNG file itself, as Windows has taken it since
Vista. There is no 24 or 48 pixel picture because no source image has that size:
Windows scales one of the others where it wants those.

The output depends only on the source images, so a second run writes the same bytes,
and the committed `.ico` can be checked against a fresh one
(tools/ide/make-windows-icon-test.sh does).

Standard library only: the Windows PC that packs the installer has no Python, so this
runs on the Mac and its output is committed (David, 2026-12-13: "the Mac generates the
.ico").

Owner context: tools/ide — packaging for Chord Ava's Windows build.
"""
import argparse
import struct
import sys
import zlib
from pathlib import Path

PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"

# Each icon size and the committed image that already has exactly that size.
SOURCES = (
    (16, "icon_16x16.png"),
    (32, "icon_32x32.png"),
    (64, "icon_32x32@2x.png"),
    (128, "icon_128x128.png"),
    (256, "icon_256x256.png"),
)

# Sizes at or above this are stored as the PNG file; smaller ones as bitmaps.
PNG_ENTRY_SIZE = 256


class IconSourceError(Exception):
    """A source image cannot be used; the message names the file and the reason."""


def read_png(path):
    """Decode one 8-bit RGBA PNG without interlacing.

    Returns (width, height, rows), where rows is a list of `height` byte strings of
    `width * 4` bytes each, red, green, blue, alpha, top row first.

    Raises IconSourceError when the file is missing, is not a PNG, or is any other
    kind of PNG (another bit depth, no alpha channel, a palette, interlaced).
    """
    try:
        data = path.read_bytes()
    except OSError as error:
        raise IconSourceError(f"{path.name}: cannot be read ({error.strerror})") from error
    if not data.startswith(PNG_SIGNATURE):
        raise IconSourceError(f"{path.name}: not a PNG file")

    header = None
    compressed = bytearray()
    offset = len(PNG_SIGNATURE)
    while offset + 8 <= len(data):
        length, kind = struct.unpack(">I4s", data[offset:offset + 8])
        body = data[offset + 8:offset + 8 + length]
        offset += 12 + length  # length, type, body, checksum
        if kind == b"IHDR":
            header = struct.unpack(">IIBBBBB", body)
        elif kind == b"IDAT":
            compressed += body
        elif kind == b"IEND":
            break
    if header is None:
        raise IconSourceError(f"{path.name}: no image header")

    width, height, depth, colour_type, _compression, _filter, interlace = header
    if depth != 8 or colour_type != 6 or interlace != 0:
        raise IconSourceError(
            f"{path.name}: must be an 8-bit RGBA PNG without interlacing "
            f"(found bit depth {depth}, colour type {colour_type}, interlace {interlace})"
        )

    stride = width * 4
    raw = zlib.decompress(bytes(compressed))
    if len(raw) != height * (stride + 1):
        raise IconSourceError(f"{path.name}: image data is the wrong length")

    rows = []
    previous = bytearray(stride)
    for y in range(height):
        start = y * (stride + 1)
        filter_type = raw[start]
        line = bytearray(raw[start + 1:start + 1 + stride])
        if filter_type == 1:  # Sub
            for i in range(4, stride):
                line[i] = (line[i] + line[i - 4]) & 0xFF
        elif filter_type == 2:  # Up
            for i in range(stride):
                line[i] = (line[i] + previous[i]) & 0xFF
        elif filter_type == 3:  # Average
            for i in range(stride):
                left = line[i - 4] if i >= 4 else 0
                line[i] = (line[i] + ((left + previous[i]) >> 1)) & 0xFF
        elif filter_type == 4:  # Paeth
            for i in range(stride):
                left = line[i - 4] if i >= 4 else 0
                up = previous[i]
                up_left = previous[i - 4] if i >= 4 else 0
                estimate = left + up - up_left
                d_left, d_up, d_up_left = abs(estimate - left), abs(estimate - up), abs(estimate - up_left)
                if d_left <= d_up and d_left <= d_up_left:
                    nearest = left
                elif d_up <= d_up_left:
                    nearest = up
                else:
                    nearest = up_left
                line[i] = (line[i] + nearest) & 0xFF
        elif filter_type != 0:
            raise IconSourceError(f"{path.name}: unknown PNG filter {filter_type}")
        rows.append(bytes(line))
        previous = line
    return width, height, rows


def bitmap_entry(size, rows):
    """Build one icon bitmap from decoded RGBA rows.

    Returns the bytes of a Windows icon image: a 40-byte bitmap header whose height is
    twice the picture's (the icon convention), the pixels bottom row first as blue,
    green, red, alpha, then a one-bit transparency mask, bottom row first, each row
    padded to four bytes, with a bit set where the pixel's alpha is zero.
    """
    pixels = bytearray()
    mask = bytearray()
    mask_stride = ((size + 31) // 32) * 4
    for row in reversed(rows):
        mask_row = bytearray(mask_stride)
        for x in range(size):
            red, green, blue, alpha = row[x * 4:x * 4 + 4]
            pixels += bytes((blue, green, red, alpha))
            if alpha == 0:
                mask_row[x // 8] |= 0x80 >> (x % 8)
        mask += mask_row
    header = struct.pack(
        "<IiiHHIIiiII",
        40,                        # header size
        size,                      # width
        size * 2,                  # height: picture plus mask
        1,                         # planes
        32,                        # bits per pixel
        0,                         # no compression
        len(pixels) + len(mask),   # image size
        0, 0, 0, 0,
    )
    return header + bytes(pixels) + bytes(mask)


def build_icon(source_dir):
    """Build the whole `.ico` file from the images in `source_dir`.

    Returns (data, lines): the file's bytes, and one description per size for the
    caller to print. Writes nothing.

    Raises IconSourceError when any source image is missing, unreadable, of the wrong
    kind, or not the size its place in SOURCES says.
    """
    images = []
    lines = []
    for size, name in SOURCES:
        path = source_dir / name
        width, height, rows = read_png(path)
        if (width, height) != (size, size):
            raise IconSourceError(
                f"{name}: is {width} by {height} pixels, and the {size} pixel icon needs {size} by {size}"
            )
        if size >= PNG_ENTRY_SIZE:
            image, form = path.read_bytes(), "PNG"
        else:
            image, form = bitmap_entry(size, rows), "bitmap"
        images.append((size, image))
        lines.append(f"{size:>3} x {size:<3}  {form:<6}  {len(image):>6} bytes  from {name}")

    directory = struct.pack("<HHH", 0, 1, len(images))
    offset = len(directory) + 16 * len(images)
    body = b""
    for size, image in images:
        edge = 0 if size >= 256 else size  # a zero byte means 256
        directory += struct.pack("<BBBBHHII", edge, edge, 0, 0, 1, 32, len(image), offset)
        offset += len(image)
        body += image
    return directory + body, lines


def main(argv):
    """Parse the command line, build the icon, and write it. Returns the exit code."""
    default_source = Path(__file__).resolve().parent / "PaneHost" / "Resources" / "app-icon"
    parser = argparse.ArgumentParser(description="Write Chord Ava's Windows .ico from the app-icon PNG files.")
    parser.add_argument("--source", type=Path, default=default_source, help="folder of icon images")
    parser.add_argument("--out", type=Path, default=None, help="file to write (default: <source>/chord-ava.ico)")
    args = parser.parse_args(argv)
    out = args.out if args.out is not None else args.source / "chord-ava.ico"

    try:
        data, lines = build_icon(args.source)
    except IconSourceError as error:
        print(f"make-windows-icon: {error}", file=sys.stderr)
        return 1

    out.write_bytes(data)
    for line in lines:
        print(line)
    print(f"make-windows-icon: wrote {out} ({len(data)} bytes, {len(lines)} sizes)")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
