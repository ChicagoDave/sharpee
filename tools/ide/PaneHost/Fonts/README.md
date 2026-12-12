# Bundled fonts

The font families Chord Ava carries inside its own assembly, offered in View ▸ Font beside
the two system families (Courier and SF Mono). `PaneHost.csproj` compiles every `.ttf` and
`.txt` below this folder in as an Avalonia resource; `Shell/FontPreference.cs` names each
family by its folder and by the family name inside its files.

They were added for David's comparison in AC-12 round 1 (2026-12-08, C-7). He picks the
default and which stay; a family that does not stay is removed here, folder and all.

| Folder | Family name in the files | Faces | Source, fetched 2026-12-08 | Licence |
|---|---|---|---|---|
| `CourierPrime` | Courier Prime | Regular, Bold | `github.com/google/fonts`, `ofl/courierprime` | SIL OFL 1.1 |
| `IAWriterMono` | iA Writer Mono S | Regular, Bold | `github.com/iaolo/iA-Fonts`, `iA Writer Mono/Static` | SIL OFL 1.1; Reserved Font Names "iA Writer" and "Plex" |
| `IBMPlexMono` | IBM Plex Mono | Regular, Bold | `github.com/google/fonts`, `ofl/ibmplexmono` (2.3) | SIL OFL 1.1; Reserved Font Name "Plex" |
| `AtkinsonHyperlegibleMono` | Atkinson Hyperlegible Mono | Regular, Bold | `github.com/googlefonts/atkinson-hyperlegible-next-mono`, `fonts/ttf` | SIL OFL 1.1 |
| `FiraCode` | Fira Code | Regular, Bold | `github.com/tonsky/FiraCode`, release 6.2, `ttf/` | SIL OFL 1.1; no Reserved Font Name |

**Regular and Bold only, and no italic face.** The app draws regular, medium, semibold and
bold text and no italics, so an italic face would never be asked for. It is also kept out
on purpose: Courier Prime's Italic and Bold Italic carry a `liga` feature that joins "fi"
and "fl" into one glyph each, which a fixed-pitch editor must not do. `PaneHost.csproj`
excludes `*Italic.ttf`, and `BundledFontsTests` fails if any font file is compiled in that
the table in `FontPreference.cs` does not name.

Each folder's `OFL.txt` is the licence file its source ships, unedited (iA's is named
`LICENSE.md` upstream, Fira Code's `LICENSE`). All five were read when the fonts were
added: the licence body is the same in each, and it allows bundling with software as long
as the copyright notice and the licence travel with every copy.

## What is not as upstream wrote it

**Fira Code's two files are modified.** Its ligatures are off, as C-7 asks, by removing
the `calt` feature from the files with `tools/ide/strip-font-ligatures.py`; the editor
component has no font-feature switch, and the font also reaches the Build log, Problems
and the drawn panels. `FiraCode/MODIFIED.txt` says exactly what changed and ships with the
font. To redo it from a fresh download:

```bash
python3 tools/ide/strip-font-ligatures.py FiraCode-Regular.ttf tools/ide/PaneHost/Fonts/FiraCode/FiraCode-Regular.ttf
python3 tools/ide/strip-font-ligatures.py FiraCode-Bold.ttf    tools/ide/PaneHost/Fonts/FiraCode/FiraCode-Bold.ttf
```

Every other file is byte for byte the one its source serves. The two families that
reserve their names must stay that way, or be renamed.

## Two things measured, 2026-12-08

- **iA Writer Mono S is fixed pitch except for one character.** Every printable ASCII
  character is 600 units wide but `%`, which is 667, and the font's own fixed-pitch flag
  is off. Indentation and alignment are unaffected unless a line holds a `%`.
- **Of the ten bundled files, only Fira Code's two carried ligatures** (`calt`, removed as
  above). The other eight have no `calt` or `liga` feature. Courier Prime's italic faces
  do have `liga`, which is one reason no italic face is bundled.

## Where an author reads the licences

The licences compiled into the assembly are where no person can read them, and the licence
asks that they be easy for the user to view. So every package also carries them as plain
files (David, 2026-12-12, to "a folder in the package" or "a window in the app": "a"; issue
909). `tools/ide/stage-font-licences.sh` copies each family's `OFL.txt`, and Fira Code's
`MODIFIED.txt`, into a `font-licences` folder: `Contents/Resources/font-licences/` in the
macOS app, and beside the app in the Linux AppImage. It refuses a family that has no
`OFL.txt`, and each package script checks the folder in what it built. A family added here
needs nothing more than its `OFL.txt`; a family removed here leaves the package with it.
