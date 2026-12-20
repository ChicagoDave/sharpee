# 5.4.1 - packages install again, and the banner shows the right engine version

**Status**: PUBLISHED
**Published**: 2026-09-11
**Chord language**: 3.6.0
**Traces to**: ADR-334 · [ChicagoDave/tsf#1](https://github.com/ChicagoDave/tsf/issues/1) · [#433](https://github.com/ChicagoDave/sharpee/issues/433)

## What shipped

Two fixes, both for mistakes made by build tools. The 5.4.0 packages could not be installed,
because the tool that publishes them dropped every subpath export. And a story's banner could show
the wrong engine version, or none.

The first: the build tool that publishes the packages discarded every subpath export on the way to
npm, so `require("@sharpee/branch-tester")` failed with `ERR_PACKAGE_PATH_NOT_EXPORTED` on a file
that was in the tarball. That is fixed in the toolchain. This release is the first one published
with the fix, which is the main reason for it.

The second is the engine version a player sees: `Sharpee Engine v5.4.1` under `version`, and
`Powered by Sharpee version 5.4.1` under `about`. Five separate build steps each wrote that number
into a story's own source file, and two of them wrote different numbers. An author's build wrote
the lowest version of the same major, so a story built on 5.4.0 told its player the engine was
5.0.0. A story that no build step wrote to, which is every Chord `.story` file, showed no engine
line in its banner at all. The engine now reports its own version, and the build steps no longer
write one into the story.

## Details

- The engine version comes from one place, a constant written when the platform is built. The
  `version` and `about` actions, the `info` channel and the opening banner all read it directly.
- **A Chord story's banner now shows its engine line.** `start()` read the version from
  `StoryInfoTrait`, which only a build writes. A story loaded from IR therefore emitted
  `game.started` with no version, and the banner left the `platform-version` block out without
  saying so.
- **An author's build no longer writes a version range as the version.** It took the value from
  the `^<major>.0.0` dependency range with the caret removed, so every 5.x author build reported
  `5.0.0`.
- `engineVersion` is removed from `StoryInfoTrait`, from the story-info projection, from
  `BrowserBuildEnv`, from the browser client's `StoryInfo` config, and from every generated story
  `version.ts`. `STORY_VERSION` and `BUILD_DATE` are still written at build time, because they
  belong to the story and its build.
- The `info` channel still carries `engineVersion` for clients that show it. It is now always
  present, and it comes from the constant, not from the value written into the story.
- Published packages include their subpath exports again (tsf 1.0.4). `@sharpee/platform-browser`
  exports `./channels`, `./channels/prose`, `./channels/status`, `./channels/text-content` and
  `./styles/*`. `@sharpee/transcript-tester` exports `./assertion-core`.

## Upgrading

Breaking in its public types, though in nothing a story reads:

- `StoryInfoTrait.engineVersion` is removed. A story that set it can delete the line. The engine
  now supplies the value.
- `BrowserBuildEnv.engineVersion` is removed, and `PlaygroundBuildEnv.engineVersion` is renamed to
  `version`. It was the playground's own version pin and never an engine version.
- `StoryInfo.engineVersion` is removed from the browser client's config, and the generated browser
  entries no longer pass it.
- A generated `src/version.ts` no longer exports `ENGINE_VERSION`. A hand-written browser entry
  that imports it should drop the import. The next build writes the file again either way.

Anyone on 5.4.0 should move to 5.4.1. 5.4.0 still cannot be installed for any package that
declares a subpath entry point.
