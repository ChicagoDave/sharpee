# 5.3.1 - internal restructuring of the platform packages

**Status**: PUBLISHED
**Published**: 2026-09-10
**Chord language**: 3.6.0
**Traces to**: ADR-334 · ADR-335 · ADR-336 · ADR-337 · ADR-338 · ADR-339 · ADR-340 · ADR-342 · [#376](https://github.com/ChicagoDave/sharpee/issues/376)

## What shipped

A patch release of internal restructuring. The platform's packages were surveyed, and seven ADRs
each took one package, described how its code was organized, and reorganized it. No syntax an
author writes changed, so Chord stays at 3.6.0 and this is a patch release, not a minor one.

## Details

- ADR-334: the engine runs a turn as a list of stages. The turn helpers moved out of
  `game-engine.ts`. One platform dispatcher and one place where events are enriched replace two of
  each. The package's source is now in `command/`, `install/`, `session/`, `ports/` and
  `introspection/`.
- ADR-342: the engine's main entry point exports 31 names, each listed, with no `export *`. A type
  that appears only in the signature of one of those exports is not exported itself.
- ADR-337: interceptors are called from one place, the executor's phase runner, and one validation
  pipeline replaces two.
- ADR-338: `AuthorModel` now works on the live world directly. It no longer keeps its own copy of
  the world's methods.
- ADR-339: the seven steps of a character's turn each sit with the subsystem they belong to. They
  are held as a list that states what each step requires, and a test checks the list.
- ADR-340: `transcript-tester` and `branch-tester` share one copy of the assertion code. Before,
  each had its own copy of the same 1,129 lines.
- Chord Writer 1.4.0 was released with this version.
