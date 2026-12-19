# 006 — Native Windows IDE

**Status**: SHIPPED, in Chord Ava 3.0.1 for Windows, 2026-12-14
**Built?**: yes. Chord Ava ships a signed x64 Setup program for Windows 11, beside its macOS and Linux builds; all three are built from one commit of `tools/ide/PaneHost`
**Created**: 2026-08-14 (first recorded as a roadmap item; no prior design doc)
**Target date**: shipped 2026-12-14
**Target Sharpee version**: 5.8.1 (shipped)
**Target Chord version**: 4.3.0 (shipped)
**Traces to**: ADR-341 · ADR-412 · issue [#386](https://github.com/ChicagoDave/sharpee/issues/386) · issue [#915](https://github.com/ChicagoDave/sharpee/issues/915) · builds on ADR-279 (packaging) and ADR-280 (project model)

---

## What it is

A Chord authoring app for Windows. Before it shipped, Windows authors had the command line and
a text editor.

## Where it stands

**Shipped.** Windows authors have the same app as everyone else. Chord Ava is one desktop app
for macOS, Linux and Windows, and its Windows build first went out as 3.0.1 on 2026-12-14. The
current release is on the [download page](https://sharpee.net/chord-writer/download).

It did not arrive the way this item first described. ADR-341 (accepted 2026-09-08) decided on a
Windows app built natively as a mirror of the macOS app, Chord Writer, with the framework left
to a spike. What shipped is a single app for all three platforms:

- **2.0.0, 2026-12-01.** Chord Ava, the first release of the cross-platform app, replaced Chord
  Writer on the download page. It was built for macOS.
- **2.0.1, 2026-12-03.** A Linux build joined the two macOS disk images.
- **3.0.1, 2026-12-14.** Windows x64 joined macOS and Linux, and from here the three platforms
  move together.

The macOS-only Chord Writer was retired as reference on 2026-12-04, so there is no longer a
macOS app for a Windows one to mirror.

## What carried over from ADR-341

- **The same author on another platform.** Chord Ava on Windows is the same product with the
  same features, not a different one.
- **Shared web panes.** The Play, Tests and Docs panes are built once and hosted by the app on
  every platform.
- **Generated protocol types.** The app's C# types for the IDE protocol are generated from
  `packages/ide-protocol`, so they cannot drift from it.
- **x64 and signed.** The Windows Setup program is signed and targets 64-bit PCs.

## What is different in practice

A Windows release is built and signed by hand on a Windows PC (ADR-412), then checked and
uploaded with the macOS and Linux files, so a release's files go up together.
