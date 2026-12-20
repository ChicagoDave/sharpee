# 5.0.1 - Chord Writer installs without Node

**Status**: PUBLISHED
**Published**: 2026-08-14
**Chord language**: 3.0.0
**Traces to**: ADR-279 · ADR-284

## What shipped

A patch release. Its main change is in the desktop app. Chord Writer can now be installed on a
Mac that has no Node toolchain. The disk image carries its own copy of the toolchain, one for
each processor architecture, so the download page no longer tells an author to run `npm install`
before the app will do anything.

## Details

- The app is built and packaged once for each processor architecture, and the site has two
  download tiles, one for each. There is no universal build.
- The app runs on any Apple silicon Mac, not only the machine it was built on.
- sharpee.net has its own analytics, hosted on the site's server. The deploy sets it up, and its
  salt is kept from one deploy to the next.
- The app has an icon: parchment at large sizes and a single note at small ones, cut to the shape
  of a macOS tile.
