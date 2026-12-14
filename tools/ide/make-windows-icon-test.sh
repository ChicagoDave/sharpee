#!/usr/bin/env bash
# make-windows-icon-test.sh — the tests for make-windows-icon.py.
#
# Purpose: show that the script writes the icon file it says it writes, and that
# it refuses the inputs it must refuse without writing anything.
#   - The file from the committed images holds five pictures of the stated sizes
#     and forms, and the committed chord-ava.ico is that file, byte for byte.
#   - A known pixel lands where a Windows icon reader looks for it: bottom row
#     first, blue-green-red-alpha, with its transparency-mask bit.
#   - A second run writes the same bytes.
#   - A missing image, an image of the wrong size, and a PNG without an alpha
#     channel are each refused by name, with no file written.
#
# Public interface:
#   make-windows-icon-test.sh     exit 0 when every case passes, 1 otherwise
#
# Needs python3. It writes only inside a temporary folder it removes on exit.
#
# Owner context: tools/ide — packaging for Chord Ava's Windows build.
set -uo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT="$HERE/make-windows-icon.py"
readonly SOURCE="$HERE/PaneHost/Resources/app-icon"
readonly COMMITTED="$SOURCE/chord-ava.ico"

command -v python3 >/dev/null || { echo "make-windows-icon-test: python3 is not on PATH" >&2; exit 1; }

WORK="$(mktemp -d)"
readonly WORK
trap 'rm -rf "$WORK"' EXIT

passed=0
failed=0
ok()   { echo "  ✓ $1"; passed=$((passed + 1)); }
bad()  { echo "  ✗ $1"; failed=$((failed + 1)); }
check() { if [ "$2" = "$3" ]; then ok "$1"; else bad "$1 (expected '$3', got '$2')"; fi; }

# A copy of the real source folder that a case can damage.
fresh_source() {
  local dir="$WORK/$1"
  mkdir -p "$dir"
  cp "$SOURCE"/icon_*.png "$dir/"
  echo "$dir"
}

# ---------------------------------------------------------------------------
echo "=== the icon from the committed images"
out="$WORK/real.ico"
python3 "$SCRIPT" --out "$out" >"$WORK/real.stdout" 2>"$WORK/real.stderr"
check "it exits 0" "$?" "0"

layout="$(python3 - "$out" "$SOURCE/icon_256x256.png" <<'PY'
import struct, sys
data = open(sys.argv[1], 'rb').read()
png = open(sys.argv[2], 'rb').read()
reserved, kind, count = struct.unpack('<HHH', data[:6])
parts = [f'reserved={reserved}', f'type={kind}', f'count={count}']
end = 0
for i in range(count):
    w, h, colours, zero, planes, bits, size, offset = struct.unpack('<BBBBHHII', data[6 + 16 * i:22 + 16 * i])
    image = data[offset:offset + size]
    end = max(end, offset + size)
    if image[:8] == b'\x89PNG\r\n\x1a\n':
        form = 'png-same-as-source' if image == png else 'png-other'
    else:
        head, bw, bh, bplanes, bbits = struct.unpack('<IiiHH', image[:16])
        form = f'bitmap-header{head}-{bw}x{bh}-{bbits}bit'
    parts.append(f'{w}x{h}:{bits}bit:{form}')
parts.append('length-matches' if end == len(data) else 'length-differs')
print(' '.join(parts))
PY
)"
check "its directory and five pictures are as documented" "$layout" \
  "reserved=0 type=1 count=5 16x16:32bit:bitmap-header40-16x32-32bit 32x32:32bit:bitmap-header40-32x64-32bit 64x64:32bit:bitmap-header40-64x128-32bit 128x128:32bit:bitmap-header40-128x256-32bit 0x0:32bit:png-same-as-source length-matches"

if [ -f "$COMMITTED" ]; then
  if cmp -s "$out" "$COMMITTED"; then ok "the committed chord-ava.ico is this file, byte for byte"
  else bad "the committed chord-ava.ico differs from a fresh one: run make-windows-icon.py and commit the result"; fi
else
  bad "no committed chord-ava.ico at $COMMITTED"
fi

python3 "$SCRIPT" --out "$WORK/again.ico" >/dev/null 2>&1
if cmp -s "$out" "$WORK/again.ico"; then ok "a second run writes the same bytes"
else bad "a second run wrote different bytes"; fi

# ---------------------------------------------------------------------------
echo "=== a known pixel lands where an icon reader looks for it"
dir="$(fresh_source pixel)"
# A 16 by 16 image: the top-left pixel opaque red, the pixel to its right opaque
# with blue 10 green 20 red 30, everything else fully transparent.
python3 - "$dir/icon_16x16.png" <<'PY'
import struct, sys, zlib
def chunk(kind, body):
    return struct.pack('>I', len(body)) + kind + body + struct.pack('>I', zlib.crc32(kind + body))
rows = b''
for y in range(16):
    row = bytearray(16 * 4)
    if y == 0:
        row[0:4] = bytes((255, 0, 0, 255))
        row[4:8] = bytes((30, 20, 10, 255))
    rows += b'\x00' + bytes(row)
png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', 16, 16, 8, 6, 0, 0, 0)) \
    + chunk(b'IDAT', zlib.compress(rows)) + chunk(b'IEND', b'')
open(sys.argv[1], 'wb').write(png)
PY
python3 "$SCRIPT" --source "$dir" --out "$WORK/pixel.ico" >/dev/null 2>"$WORK/pixel.stderr"
check "it exits 0" "$?" "0"
pixels="$(python3 - "$WORK/pixel.ico" <<'PY'
import struct, sys
data = open(sys.argv[1], 'rb').read()
size, offset = struct.unpack('<II', data[6 + 8:6 + 16])
image = data[offset:offset + size]
xor = image[40:40 + 16 * 16 * 4]
mask = image[40 + 16 * 16 * 4:]
last_row = xor[15 * 16 * 4:]             # the top row of the picture is stored last
first_row = xor[:16 * 4]                 # and the bottom row first
top_mask = mask[15 * 4:16 * 4]           # one 4-byte mask row per picture row
print('top-left=' + '-'.join(str(b) for b in last_row[0:4]),
      'next=' + '-'.join(str(b) for b in last_row[4:8]),
      'bottom-left=' + '-'.join(str(b) for b in first_row[0:4]),
      'top-mask=' + top_mask.hex(),
      'mask-bytes=' + str(len(mask)))
PY
)"
check "the pixels are blue-green-red-alpha, bottom row first, with the mask set on transparent pixels" "$pixels" \
  "top-left=0-0-255-255 next=10-20-30-255 bottom-left=0-0-0-0 top-mask=3fff0000 mask-bytes=64"

# ---------------------------------------------------------------------------
echo "=== a source folder with one image missing"
dir="$(fresh_source missing)"
rm "$dir/icon_32x32.png"
python3 "$SCRIPT" --source "$dir" --out "$WORK/missing.ico" >"$WORK/missing.stdout" 2>"$WORK/missing.stderr"
check "it exits 1" "$?" "1"
if grep -q "icon_32x32.png" "$WORK/missing.stderr"; then ok "it names the missing file"; else bad "it does not name icon_32x32.png"; fi
if [ ! -e "$WORK/missing.ico" ]; then ok "it writes no file"; else bad "it wrote a file"; fi

# ---------------------------------------------------------------------------
echo "=== an image that is not the size its name says"
dir="$(fresh_source wrongsize)"
cp "$SOURCE/icon_32x32.png" "$dir/icon_16x16.png"
python3 "$SCRIPT" --source "$dir" --out "$WORK/wrongsize.ico" >"$WORK/wrongsize.stdout" 2>"$WORK/wrongsize.stderr"
check "it exits 1" "$?" "1"
if grep -q "icon_16x16.png: is 32 by 32 pixels" "$WORK/wrongsize.stderr"; then ok "it names the file and the size it found"
else bad "it does not say icon_16x16.png is 32 by 32"; fi
if [ ! -e "$WORK/wrongsize.ico" ]; then ok "it writes no file"; else bad "it wrote a file"; fi

# ---------------------------------------------------------------------------
echo "=== a PNG with no alpha channel"
dir="$(fresh_source noalpha)"
python3 - "$dir/icon_128x128.png" <<'PY'
import struct, sys, zlib
def chunk(kind, body):
    return struct.pack('>I', len(body)) + kind + body + struct.pack('>I', zlib.crc32(kind + body))
rows = (b'\x00' + bytes(128 * 3)) * 128
png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', 128, 128, 8, 2, 0, 0, 0)) \
    + chunk(b'IDAT', zlib.compress(rows)) + chunk(b'IEND', b'')
open(sys.argv[1], 'wb').write(png)
PY
python3 "$SCRIPT" --source "$dir" --out "$WORK/noalpha.ico" >"$WORK/noalpha.stdout" 2>"$WORK/noalpha.stderr"
check "it exits 1" "$?" "1"
if grep -q "icon_128x128.png: must be an 8-bit RGBA PNG" "$WORK/noalpha.stderr"; then ok "it names the file and the kind it needs"
else bad "it does not say icon_128x128.png must be 8-bit RGBA"; fi
if [ ! -e "$WORK/noalpha.ico" ]; then ok "it writes no file"; else bad "it wrote a file"; fi

echo
echo "make-windows-icon-test: $passed passed, $failed failed"
[ "$failed" -eq 0 ]
