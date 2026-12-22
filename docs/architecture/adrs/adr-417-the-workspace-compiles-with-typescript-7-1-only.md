# ADR-417: The workspace compiles with TypeScript 7.1 only

**Planning**: IMPLEMENTED

**Summary**: Every workspace member compiles with `typescript` `~7.1.2` and the build tool is `@davidcornelson/tsf` `^2.0.0`. A tsconfig must be valid on TypeScript 7 (no `baseUrl`, no `moduleResolution: node`, `types` listed where Node's globals are used), building the repository needs Node 22.12 or later, code that reads source through the compiler imports `typescript/sync` and `typescript/ast`, and ESLint is gone. The author-facing TypeScript pins and the published packages' `engines` are unchanged.

**Status**: **ACCEPTED** (2026-12-21, session 9586bc, at David's "a" to the question of whether this decision gets a record. The option he chose read "Write the ADR, then commit and push everything", after he was told the record would hold three things: tsconfigs must be valid on TypeScript 7, Node 22.12 is the contributor floor, and code reading source goes through `typescript/sync` and `typescript/ast`. The decisions themselves are his rulings D1 to D6 of the plan, given earlier the same day. He has not read this text.)

**Date**: 2026-12-21

**Kind**: technical

**Scope**: package.json, pnpm-lock.yaml, tsconfig.base.json, packages, stories, tools/repokit, tools/vscode-ext, tools/ide/editor-bridge, tools/ide/web/testing-surface, scripts/fix-global-tsc.sh

## Context

TSF 2.0.0 was published on 2026-12-21. It compiles with its own TypeScript 7.1.2 and nothing else, and it needs Node 22.12 or later (the tsf repository's ADR-0004). Sharpee is its only consumer.

Moving the build tool alone was not possible, for three reasons found by reading the code:

- `./repokit build` compiles each package's CommonJS `dist/` with that package's own `tsc`, and uses tsf only for the ES module pass (`buildPlatform` in `tools/repokit/src/commands/build.ts`). So each member's own `typescript` is on the main build path.
- TypeScript 7 removed `baseUrl` and `moduleResolution: node`. The base tsconfig therefore has to say `bundler`, and TypeScript 5.9.3 rejects `bundler` beside `module: commonjs` (TS5095). The root, every member and the tsconfigs have to change together.
- From 7.0 the bare `typescript` import holds only the version. The compiler API is under `typescript/sync` and `typescript/ast`, with a different shape. Eight files loaded TypeScript as a library and would have failed when run.

Two more facts shaped the decision. `@typescript-eslint` reads source through the old library API and cannot load TypeScript 7, and nothing ran the eight `lint` scripts that used it. And an outside author's project is built by that project's own `tsc`: devkit's production dependencies hold neither tsf nor TypeScript.

Measured the same day on one Mac, before and after the move: the CLI bundle is byte-identical (SHA-256 `0fd421e29e617e65f226397fef8a1f35ba9e7cb9a15718f23fbdb782ae190052`), and the `test:ci` gate, the repository script suites, the Dungeo walkthrough chain, both type-check runs, the IDE suites and the explorer probe gave the same results. The figures are in the plan named under Session.

## Decision

- **D1. One TypeScript.** The root and every workspace member declare `typescript` `~7.1.2`, and the root declares `@davidcornelson/tsf` `^2.0.0`. No second TypeScript is kept under an alias. The range is tilde, so a 7.2 arrives only as a deliberate change.
- **D2. Tsconfigs are valid on TypeScript 7.** No `baseUrl`: a `paths` entry is relative to its tsconfig or absolute. `moduleResolution` is `bundler`, never `node`. `types` is empty unless set, so a tsconfig whose code uses Node's globals lists `"types": ["node"]`; `tsconfig.base.json` does.
- **D3. Node 22.12 or later builds the repository.** The root `package.json` and `tools/repokit/package.json` say so in `engines`. The published packages' `engines` are not changed, because what they need to run did not change.
- **D4. The compiler API is reached through `typescript/sync` and `typescript/ast`.** `typescript/sync` parses, builds programs and holds the checker; `typescript/ast` tells nodes apart. The compiler runs as a process beside the caller, so a file that uses it opens an `API`, disposes each source file or program it retains, and closes the `API` when it is done. The eight files are `tools/repokit/src/commands/protocol-model.ts`, the engine's `tests/unit/public-surface.test.ts`, and six source guards: chord's `removed-forms`, devkit's and story-loader's `record-citations`, lang-en-us's `structural-mandate`, story-loader's `no-marker-pattern` and world-index's `no-statement-walk`.
- **D5. ESLint is removed.** The eight `lint` scripts, their three devDependencies, `.eslintrc.js` and `packages/core/.eslintrc.json` are gone. This decision names no replacement.
- **D6. The author-facing toolchain is not changed.** Devkit's TypeScript story template and the `test:npm` consumer keep `typescript` `^5.0.0`. Whether declarations written by TypeScript 7.1.2 read correctly for an author on TypeScript 5 is checked after the next publish, with `./repokit test:npm <story> --registry`.
- **D7. After a TypeScript or tsf upgrade, build once from clean.** `pnpm -r run clean`, delete `.tsf-cache/`, then the three cold-start steps. tsf's cache does not record which compiler wrote its output.

## Consequences

- A tsconfig added with `baseUrl` or `moduleResolution: node` fails the build. The three tsconfigs nothing read (`tsconfig.dev.json`, `tsconfig.package.json`, `packages/core/tsconfig.standalone.json`) were deleted and not fixed.
- A new syntax-tree guard or generator imports `typescript/sync` and `typescript/ast`. Microsoft has not said this API is stable. Moving to 7.2 means running the eight files' suites and `./repokit protocol --check` again, and each guard keeps a fixture it is known to fail on.
- A machine below Node 22.12 cannot build: tsf fails as it loads with `ERR_REQUIRE_ESM` and does not name the floor. That covers the deploy host and the Windows PC as well as CI.
- Nothing lints the workspace. The `no-explicit-any` rule that `.eslintrc.js` held for package source is enforced by no tool, as it was enforced by none while the scripts went unrun. `packages/map-editor`, outside the workspace, loses the root config its own `lint` script relied on.
- From the next publish, the `@sharpee/*` declaration files are written by TypeScript 7.1.2. They keep the source's quote style and may list union members in another order; the types are the same. D6's check is open until that publish.
- `packages/map-editor`, `packages/extensions/conversation`, `stories/armoured`, the two `tutorials/familyzoo` projects, `website` and everything under an `_archive` folder are outside the workspace and keep their own TypeScript 5.
- The 16 `tsconfig.test.json` files that fail to type-check, and the three `typecheck` scripts that compile them, fail on TypeScript 7.1.2 as they did on 5.9.3. This decision does not touch them.
- GitHub issue 131, open since 2026-06-19 for adopting TypeScript 7, is this work.

## Session

Session 9586bc, 2026-12-21, Phases 1 to 3 of `docs/work/archive/tsf-2-migration/plan-20261221-tsf-2-migration.md` (the plan was archived the same day, when its last phase closed). David's goal: "there's a new tsf v2 published to npm...need to migrate sharpee's build to use it", with the adoption list in the tsf repository's `docs/work/archive/typescript-7-support/findings.md`, section 4. His rulings, "a" to the plan's approval prompt: port the eight files to the 7.1 API, remove the lint scripts and the ESLint files, delete the three unread tsconfigs, add the root `engines` field, leave the author-facing pins, and check the TypeScript 5 consumer after the next publish.
