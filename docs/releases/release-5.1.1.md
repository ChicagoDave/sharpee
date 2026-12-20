# 5.1.1 - a fix to the ESM build

**Status**: PUBLISHED
**Published**: 2026-08-19
**Chord language**: 3.3.0
**Traces to**: [#276](https://github.com/ChicagoDave/sharpee/issues/276) · [#277](https://github.com/ChicagoDave/sharpee/issues/277) · [#279](https://github.com/ChicagoDave/sharpee/issues/279) · [#280](https://github.com/ChicagoDave/sharpee/issues/280)

## What shipped

A patch release, almost all of it about the build. The ESM build was not being made for the whole
set of packages. Vitest could not resolve the `dist-esm/` packages, and that stopped the Chord
Writer release from being built. The ESM build now runs by default, and vitest's workspace aliases
are worked out for it, so the tests no longer need `dist-esm` built first.

## Details

- Chord Writer 1.3.1 was released with this version, and its release build works again.
- [#280](https://github.com/ChicagoDave/sharpee/issues/280): fixed an opening card that could never be claimed.
- The conversation stories have full sets of cards and walkthroughs, and The Ides of March is now
  tested with the tree runner, `@sharpee/branch-tester`.
- sharpee.net has author documentation for characters and conversation, written for the syntax
  released in 5.1.0.
