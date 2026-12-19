/**
 * download-card.tsx — the Chord Ava downloads, as icon tiles rather than
 * inline text links, and the Linux download's commands and checksum.
 *
 * Chord Ava ships as SEPARATE PER-PLATFORM FILES (ADR-279 D4): each carries a
 * bundled Node runtime and devkit closure for exactly one processor and one
 * operating system, so there is no universal build and the reader has to
 * choose. A row of tiles makes that a choice between four things; four
 * sentences with links in them makes it a reading comprehension exercise.
 *
 * The registry pattern mirrors src/components/screenshot.tsx: one entry per
 * download holds the file, the label, the format and the requirement line, so
 * a page says which downloads to show and never restates their details.
 *
 * Public interface: <DownloadRow>, <LinuxCommands> and <LinuxChecksum> —
 * available in every .mdx via the global element map (src/mdx-components.tsx).
 * Owner: website.
 */

import Image from "next/image";

// The app's own icon, rendered from Contents/Resources/AppIcon.icns at 512px.
// Deliberately the shipped icon rather than separate download art: the tile is
// showing the reader the thing they are about to install (David, 2026-08-13).
import appIcon from "@/images/chord-writer/app-icon.png";
import { CodeBlock } from "@/components/prose";
import versions from "@/lib/versions.json";

type Download = {
  /** Served from public/downloads/ — the file plover actually holds. */
  file: string;
  /** What the reader is choosing between. Short: it sits under the icon. */
  label: string;
  /** Which machine this one is for. The deciding line. */
  requirement: string;
  /** The file's kind as the reader sees it, with its dot: ".dmg", ".AppImage". */
  format: string;
  /** Approximate download size, so a 112MB pull is not a surprise. */
  size: string;
};

// Version is DERIVED from tools/ide/project.yml via versions.json — the same
// line the release scripts read to name each file, so the link and the artifact
// cannot disagree about which release this is. The SIZES and the Linux SHA-256
// stay literal: the artifacts are not in the repository (release-avalonia/ is
// gitignored) and the site builds on the server, so there is nothing to measure
// at build time. Update them from the real artifacts when a release ships — a
// guessed size caused a wrong label on 1.0.1, and a hash that is not the
// uploaded file's tells every Linux reader their download is corrupt.
//
// From 2.0.0 the app is Chord Ava (the Avalonia head). tools/ide/release-
// avalonia.sh names the disk images ChordAva-<version>-<arch>.dmg and
// tools/ide/release-avalonia-linux.sh names ChordAva-<version>-x86_64.AppImage.
// From 3.0.1 there is a Windows file too, which tools/ide/package-avalonia-
// windows.sh names ChordAva-<version>-x86_64-Setup.exe on the Windows PC and
// tools/ide/release-avalonia-windows.sh collects on the Mac.
// Measured from the 3.1.1 release folder of 2026-12-18: 111,552,451 bytes
// (arm64), 119,210,982 (Intel) and 113,674,744 (Linux). The Windows size is
// still 3.1.0's (118,750,088) until the 3.1.1 installer is collected.
// macOS 12 is the minimum the packaged .NET runtime declares (minos 12.0).

/**
 * The Linux download. Unsigned, so its SHA-256 is published on the page beside
 * a `sha256sum` check. The requirement line names only the distribution
 * releases the packed app was launched on: Ubuntu 22.04, 24.04 and 26.04, and
 * Debian 12 and 13. Ubuntu 22.04 joined at 2.0.2, which is the first release
 * that starts there (#885; named on David's ruling, 2026-12-04). For 3.1.1 the
 * basis is the release run's survey of 2026-12-18, which launched the file's
 * unpacked contents in a container of each of the five. The survey never
 * starts the AppImage file itself (tools/ide/linux/run-in-container.sh says
 * why), and #887 still asks for that on a real 22.04 system.
 * Fedora 45 does not launch ("No usable version of libssl was found") and is
 * not named.
 */
const LINUX: Download & { sha256: string; packageName: string } = {
  file: `ChordAva-${versions.chordWriter}-x86_64.AppImage`,
  label: "Linux",
  requirement: "x86_64 · Ubuntu 22.04+ · Debian 12+",
  format: ".AppImage",
  size: "114 MB",
  sha256: "2f70a7b75a9afe029d5ad0ef7ebbb7ebab2bb19c4e5d3d8f33c6adaa7bfe67b8",
  packageName: "libwebkit2gtk-4.1-0",
};

/**
 * The Windows download. Signed (Azure Trusted Signing; ADR-412), so the page
 * publishes no checksum for it, as it publishes none for the notarized disk
 * images. The requirement line names only the Windows the installed file ran
 * on: 64-bit Windows 11 (build 26100, in Windows Sandbox, on 2026-12-18). It
 * has not been run on Windows 10 or on Windows on ARM, so neither is named.
 */
const WINDOWS: Download = {
  file: `ChordAva-${versions.chordWriter}-x86_64-Setup.exe`,
  label: "Windows",
  requirement: "64-bit · Windows 11",
  format: ".exe",
  size: "119 MB",
};

/**
 * Apple silicon first: it is the majority of Macs sold since 2020 and the
 * build we exercise natively. Intel is offered, not led with. Windows and
 * Linux follow the two Macs.
 */
const DOWNLOADS: Download[] = [
  {
    file: `ChordAva-${versions.chordWriter}-arm64.dmg`,
    label: "Apple silicon",
    requirement: "M1 or later · macOS 12+",
    format: ".dmg",
    size: "112 MB",
  },
  {
    file: `ChordAva-${versions.chordWriter}-x86_64.dmg`,
    label: "Intel",
    requirement: "Intel Mac · macOS 12+",
    format: ".dmg",
    size: "119 MB",
  },
  WINDOWS,
  LINUX,
];

/**
 * The download tiles, one per file, in two columns: the two Macs on one row
 * and Windows and Linux on the next. (Three columns left the fourth tile alone
 * on a row of its own.)
 */
export function DownloadRow() {
  return (
    <div className="not-prose my-6 grid gap-4 sm:grid-cols-2">
      {DOWNLOADS.map((d) => (
        <a
          key={d.file}
          href={`/downloads/${d.file}`}
          // The whole tile is the target, not just the words in it — a
          // 44pt-plus hit area, which a text link inside a sentence is not.
          className="group flex items-center gap-4 rounded-xl border border-navy-200 bg-white px-4 py-4 no-underline transition hover:border-navy-400 hover:shadow-sm dark:border-navy-700 dark:bg-navy-800 dark:hover:border-navy-500"
        >
          <Image
            src={appIcon}
            alt=""
            aria-hidden="true"
            width={56}
            height={56}
            className="shrink-0 rounded-lg"
          />
          <span className="flex min-w-0 flex-col">
            <span className="font-semibold leading-tight">{d.label}</span>
            <span className="text-[13px] leading-snug opacity-70">{d.requirement}</span>
            <span className="text-[13px] leading-snug opacity-55">
              {d.format} · {d.size}
            </span>
          </span>
        </a>
      ))}
    </div>
  );
}

/**
 * The commands that install and start the Linux download, with the real file
 * name: the one package it needs, the checksum, the executable bit, the launch.
 */
export function LinuxCommands() {
  return (
    <CodeBlock>
      {[
        `sudo apt install ${LINUX.packageName}`,
        `sha256sum ${LINUX.file}`,
        `chmod +x ${LINUX.file}`,
        `./${LINUX.file}`,
      ].join("\n")}
    </CodeBlock>
  );
}

/**
 * The published Linux file's SHA-256, alone on its line: with the file's name
 * after it, as `sha256sum` prints it, the line runs past the block's edge.
 */
export function LinuxChecksum() {
  return <CodeBlock>{LINUX.sha256}</CodeBlock>;
}
