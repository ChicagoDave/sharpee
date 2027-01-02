# Tooling

Build/CLI orchestration (devkit) and the transcript test engine.

---

## @sharpee/devkit

### commands/register

```typescript
/** `sharpee register <location> [--name <n>]` — upsert a name→path mapping. */
export declare function runRegister(args: string[]): void;
/** `sharpee list` — show registered stories, flagging stale entries. */
export declare function runList(): void;
```

### registry

```typescript
export interface Registry {
    stories: Record<string, {
        path: string;
    }>;
}
export interface RegistryEntry {
    name: string;
    path: string;
    /** true if the registered path no longer exists. */
    stale: boolean;
}
/** The registry file path (`~/.sharpee/devkit`; overridable via SHARPEE_DEVKIT_REGISTRY). */
export declare function registryPath(): string;
/** Read the registry, or an empty one if absent/unparseable. */
export declare function readRegistry(): Registry;
/**
 * Upsert a name→path mapping. Resolves `location` to an absolute path; the default
 * name is its basename. Returns the stored entry.
 * @throws if the location does not exist.
 */
export declare function registerStory(location: string, name?: string): {
    name: string;
    path: string;
};
/** All registered stories, each flagged stale if its path no longer exists. */
export declare function listStories(): RegistryEntry[];
/**
 * Resolve a registered name to its absolute path.
 * @throws if the name is registered but its path no longer exists (stale, never silently skipped).
 * @returns the path, or null if the name is not registered.
 */
export declare function lookupStory(name: string): string | null;
```

### repo

```typescript
/**
 * Walk up from `start` to the Sharpee monorepo root (the dir holding
 * pnpm-workspace.yaml AND packages/core — the monorepo signature, so an author's
 * coincidental pnpm workspace is not mistaken for it). Returns null if not found.
 */
export declare function findMonorepoRoot(start?: string): string | null;
/**
 * The monorepo root, or throw. Use when an operation is monorepo-only.
 * @throws if not inside the Sharpee monorepo.
 */
export declare function findRepoRoot(start?: string): string;
/**
 * 'monorepo' when run inside the Sharpee monorepo (build platform + bundle + in-repo
 * stories); 'standalone' when run in an author's own project (build their story via its
 * own toolchain). The location-aware split behind `sharpee build` (ADR-180 unify).
 */
export declare function detectMode(start?: string): 'monorepo' | 'standalone';
/**
 * Resolve a story name to its directory (build.sh resolve_story_dir, 39-48):
 * `stories/<name>` then `tutorials/<name>`. Returns absolute path or null.
 */
export declare function resolveStoryDir(root: string, name: string): string | null;
/** The story version.ts path build.sh stamps (stories/<name> only — tutorials are NOT stamped). */
export declare function storyVersionFile(root: string, name: string): string;
export interface ResolvedStory {
    /** Story slug (directory basename). */
    name: string;
    /** Absolute story directory. */
    dir: string;
    /** The story's real `package.json` name (the pnpm `--filter` target); null if absent. */
    pkg: string | null;
    /** True iff dir is a direct child of <root>/stories or <root>/tutorials. */
    inRepo: boolean;
    /** True iff dir is under <root>/stories (build.sh stamps version.ts only for these). */
    underStories: boolean;
    /**
     * True iff the story is a monorepo workspace member — detected by a `workspace:*`
     * dependency. A story with published (non-workspace) deps is a *decoupled*
     * standalone project that builds via its own toolchain even inside the repo
     * (e.g. the Family Zoo tutorial), so it is NOT built via `pnpm --filter`.
     */
    workspace: boolean;
}
/**
 * Resolve a story given either a **path** (a directory with a package.json, tried
 * relative to cwd then to root) or a bare **name** (stories/<name> then tutorials/<name>).
 * Returns null if neither resolves. This is the single resolver `build` + `stampVersions`
 * share, so path and name forms behave identically (ADR-180 Decision 4: a story is a location).
 */
export declare function resolveStory(root: string, nameOrPath: string): ResolvedStory | null;
/** Read a package.json's `version` field. */
export declare function readVersion(pkgJsonPath: string): string;
```

### standalone/browser-core

```typescript
/**
 * browser-core.ts — the ONE browser-build core (ADR-252 D5).
 *
 * Both callers — devkit's author build (`sharpee build <file>.story`) and
 * repokit's in-repo build (`./repokit build --browser <story>`) — run this
 * core. They differ ONLY in resolution mode (where platform-browser's styles,
 * the templates, and the esbuild alias resolve from), which is injected as a
 * `BrowserBuildEnv`. The core owns all build *logic*; the caller owns *where
 * things resolve*. This is the rule-8b collapse of the two copy-drifted builds
 * (`devkit/standalone/build-browser.ts` + `tools/repokit/src/commands/browser.ts`).
 *
 * Owner context: @sharpee/devkit (author tool, ADR-187). repokit depends on the
 * workspace and delegates here rather than reimplementing.
 *
 * Public interface: BrowserMeta, BrowserClientConfig, BrowserBuildEnv,
 * buildBrowser(); plus the theme-wiring helpers (WiredTheme, resolveWiredThemes,
 * copyWiredThemes, injectThemes) and escapeHtml, shared by both callers.
 */
import type { IRMeta } from '@sharpee/chord';
/** Browser-app identity — sourced from `IRMeta`, never from package.json (D2). */
export interface BrowserMeta {
    /** `meta.fields.id` — the output slug (dist/web/<id>) + storage-prefix default. */
    storyId: string;
    /** `meta.title`. */
    storyTitle: string;
    /** `meta.fields.authors`, joined ", " — display string (ADR-298). */
    author: string;
    /** `meta.fields.storyVersion` (ADR-298 rename of `version:`). */
    version: string;
    /** `meta.fields.description` (ADR-298 rename of `blurb:`). */
    description: string;
    /**
     * `meta.fields.publishSource` — does the `.story` source travel in the
     * bundle? The DEFAULT LIVES HERE, not in the language: an absent field is
     * `false`, so a story that never mentions publishing ships no source
     * (ADR-284; Inform's `Release along with the source text` precedent).
     */
    publishSource: boolean;
}
/** Browser-client config — from `story`-header `key:` lines in `meta.fields` (D3). */
export interface BrowserClientConfig {
    /** `client:` — the client target (D1 defaults it to `browser`). */
    client: string;
    /** `theme:` — the theme PACKAGE the story uses (ADR-188), or null. */
    theme: string | null;
    /** `template:` — the template/layout PACKAGE (ADR-253), or null. */
    template: string | null;
    /** `themes:` — comma-split in-client theme-menu ids. */
    themes: string[];
    /** `default-theme:` — boot theme; declared `theme:` else `classic`. */
    defaultTheme: string;
    /** `storage-prefix:` — save-storage key prefix; defaults to the story id. */
    storagePrefix: string;
}
/**
 * Derive the browser-app metadata from the compiled Story IR (D2). All identity
 * comes from the `.story` header — never package.json / src/index.ts.
 * @throws if the story declares no `id:` (the output slug + storage prefix key).
 */
export declare function readBrowserMeta(meta: IRMeta): BrowserMeta;
/**
 * Derive the browser-client config from the typed header fields (ADR-252 D3
 * via the ADR-298 amendment, GH #221), applying every documented default.
 * `warnings` is retained for the caller contract but is always empty now —
 * the closed header schema (ADR-298 D4) makes an unknown key a compile-time
 * parse error, so a typo like `tempate:` never reaches this function.
 */
export declare function readClientConfig(meta: IRMeta): {
    config: BrowserClientConfig;
    warnings: string[];
};
/** A theme wired into the build (ADR-188). */
export interface WiredTheme {
    id: string;
    name: string;
    /** Absolute path to a BUILT-IN theme's CSS (copied into dist/web/themes/), or
     *  null for an AUTHOR theme whose `[data-theme]` block lives in the author
     *  override stylesheet (browser/<package-name>.css) — nothing to copy or link. */
    cssPath: string | null;
    /** Dir holding the built-in CSS + its assets (platform-browser's styles/themes),
     *  or null for an author theme. */
    srcDir: string | null;
    /** Sibling dirs (e.g. `system-6`) to copy alongside a built-in's CSS. */
    assets: string[];
}
/** A built-in theme's entry in platform-browser's styles/themes/manifest.json. */
export interface BuiltinThemeEntry {
    name: string;
    css: string;
    assets?: string[];
}
/**
 * Resolve the themes a story lists. Each entry is either:
 *  - a string id of a BUILT-IN theme (shipped by @sharpee/platform-browser under
 *    styles/themes/, looked up in `themesDir`'s manifest.json), or
 *  - an inline `{ id, name }` for the author's OWN theme — its `[data-theme]`
 *    token block lives in the author override stylesheet (browser/<package-name>.css),
 *    so the build only adds a menu entry.
 * Explicit opt-in; no scanning (AC-9). `classic` is the engine default and is
 * always present, so it need not be listed.
 *
 * @param themesDir platform-browser's styles/themes/ directory
 * @param entries   the story's declared theme entries (built-in ids / { id, name })
 * @throws on an unknown built-in id or a malformed entry.
 */
export declare function resolveWiredThemes(themesDir: string, entries: unknown[]): WiredTheme[];
/**
 * Copy each BUILT-IN theme's CSS to `<outDir>/themes/<id>.css` and its declared
 * sibling assets into `<outDir>/themes/` so relative `@font-face` URLs resolve.
 * Author themes copy nothing (their CSS is in the override stylesheet). The
 * `themes/` dir is rebuilt from scratch so a de-listed theme never lingers.
 */
export declare function copyWiredThemes(themes: WiredTheme[], outDir: string): void;
/** Escape the four HTML-significant characters for text injected into index.html. */
export declare function escapeHtml(s: string): string;
/**
 * Wire the resolved themes into index.html: a `<link>` for each BUILT-IN theme
 * at the THEME_LINKS marker (after the engine CSS; author themes need no link,
 * their CSS is in the override stylesheet), plus the wired list as page DATA —
 * a JSON script tag ThemeManager renders the `#theme-menu` from at runtime
 * (P-4, issue 251). The split is deliberate: what the build WIRED is a build
 * fact (the entry's scaffold-time theme constant can go stale on the TS path,
 * which would silently drop author themes from the menu — ADR-188 AC-5), but
 * the menu MARKUP has exactly one owner, ThemeManager. Links stay build-time
 * because they belong in `<head>` before first paint (no flash of default).
 */
export declare function injectThemes(html: string, themes: WiredTheme[]): string;
/**
 * Strip the client's in-page menu bar from a page (ADR-290 D6, GH #196): the
 * `<menu … id="menu-bar">…</menu>` block, on the default template or an
 * author's custom page alike. The client tolerates its absence (`menuBar` is
 * nullable; MenuManager wires every item with optional chaining), the dialogs
 * stay (inert without the menu), and a page with no such block is returned
 * unchanged. One mechanism, two consumers — never an IDE-special page.
 *
 * @param html the page after token/theme substitution
 * @returns the page without its menu bar
 */
export declare function stripClientMenu(html: string): string;
/**
 * Resolution-mode injection (ADR-252 D5). The two callers differ ONLY in where
 * platform-browser's styles, the templates, and the esbuild alias resolve from,
 * and where the output tree lands. Everything else is core logic.
 */
export interface BrowserBuildEnv {
    /** platform-browser's styles/ dir (engine CSS + built-in themes/). */
    stylesDir: string;
    /** The devkit templates/browser dir (index.html + entry template) — the ONE
     *  canonical template both callers share, so their output matches (D5). */
    templatesDir: string;
    /** cwd for esbuild + the root under which `dist/web/<id>` is written
     *  (author: the project dir; in-repo: the repo root). Both resolve @sharpee/*
     *  from node_modules via `--conditions=require`, so the bundle is identical —
     *  no in-repo alias fork (byte-identical parity, verified). */
    esbuildCwd: string;
    /** Post-build mirror (in-repo: website/public/web/<id>); undefined in author mode. */
    mirror?: (outDir: string, storyId: string) => void;
}
/** Per-invocation build knobs. */
export interface BrowserBuildOpts {
    minify?: boolean;
    sourcemap?: boolean;
    quiet?: boolean;
    /**
     * Keep the client's in-page menu bar (File / Settings / Help) — default
     * true. `false` strips it (ADR-290 D6, GH #196): the IDE's Play pane always
     * builds menu-less (its header owns those controls); a publishing author
     * chooses, knowing Save/Restore/Restart/Quit are reachable only from it.
     */
    menu?: boolean;
    /** Fixed build stamp (BUILD_DATE); defaults to now. Injected by the AC test so
     *  the two callers' output is byte-identical, not merely identical-modulo-stamp. */
    buildDate?: string;
}
/**
 * Build a Chord `.story` into a self-contained browser app (ADR-252). Compiles
 * the story as the fail-fast gate, derives ALL metadata + client config from the
 * IR (never package.json — D2/D3), ships the source for compile-at-boot (ADR-210),
 * bundles the entry (hand-written escape hatch, else generated — D4), wires the
 * page + engine CSS + themes, and asserts the deliverable. The two callers differ
 * only in `env`.
 *
 * Synchronous: esbuild runs via execFileSync, so there is no async work — callers
 * invoke it directly (no await needed).
 *
 * @param storyFile absolute path to the `.story` file
 * @param env       resolution-mode injection (D5)
 * @param opts      per-invocation knobs
 * @returns the output directory (`<cwd>/dist/web/<id>`)
 * @throws on gate errors, an unknown `client:`, or an empty bundle
 */
export declare function buildBrowser(storyFile: string, env: BrowserBuildEnv, opts?: BrowserBuildOpts): string;
/** Resolution-mode injection for the playground build (cf. BrowserBuildEnv). */
export interface PlaygroundBuildEnv {
    /** platform-browser's styles/ dir (engine CSS). */
    stylesDir: string;
    /** The devkit templates/browser dir (index.html + playground entry template). */
    templatesDir: string;
    /** cwd for esbuild + the root under which `dist/playground` is written. */
    esbuildCwd: string;
    /** The playground app's own version — the platform version, which is what
     *  the website pins it under (AC-8). Not stamped as an engine version:
     *  nothing carries that but the platform constant itself. */
    version: string;
    /** Version-pinned sync of the built bundle (in-repo: website/public/playground/v<X.Y.Z>/). */
    sync?: (outDir: string, version: string) => void;
}
/**
 * Build the story-agnostic playground bundle (ADR-191 Phase 1) into
 * `<esbuildCwd>/dist/playground/`: a generated entry that compiles `.story`
 * source supplied at runtime (compile → IR → story-loader → engine), the
 * default player-pane page, engine CSS, and a stamped version.ts (version =
 * platform `X.Y.Z`). No story is baked in; no wasm. On success, calls
 * `env.sync?.(outDir, version)` to version-pin it into the website.
 *
 * @param env  resolution-mode injection
 * @param opts per-invocation knobs (minify/sourcemap/quiet/buildDate)
 * @returns the output directory (`<cwd>/dist/playground`)
 * @throws if game.js is missing or empty after esbuild (no silent empty build)
 */
export declare function buildPlaygroundBundle(env: PlaygroundBuildEnv, opts?: BrowserBuildOpts): string;
```

### standalone/author-game

```typescript
import type { LoadedGame } from '@sharpee/bootstrap';
import type { Story } from '@sharpee/engine';
/**
 * Build an fs-backed `importResolver` for `compile()` (ADR-251 Phase 2).
 * The compiler appends `.chord` and hands us the full fragment name (e.g.
 * `"regions/harbor.chord"`); we read it relative to the `.story` file's
 * directory. A missing file resolves to `null` (the compiler's
 * unresolved-import contract → `analysis.import-unresolved`); any other fs
 * error propagates. Keeps @sharpee/chord filesystem-free — the host owns
 * the base directory.
 *
 * @param storyDir directory of the importing `.story` file
 * @returns a resolver mapping `<name>.chord` → source text or null
 */
export declare function makeFsImportResolver(storyDir: string): (fragmentName: string) => string | null;
/**
 * Find the project's Chord source: exactly one root-level `.story` file.
 *
 * @param dir project directory
 * @returns the `.story` file's absolute path, or null when the project has
 *   none (a module project)
 * @throws when more than one `.story` file exists — ambiguity is an error
 *   with the candidates named, never a guess (house never-guess rule)
 */
export declare function findStoryFile(dir: string): string | null;
/**
 * Compile a Chord project's story file to its IR, imports resolved against
 * the story's directory. The one compile path for an author project: the
 * game boot (`loadChordStory`) and the derived rule-test suite (ADR-356)
 * both read this, so the IR under test is always the IR that runs.
 *
 * @param storyFile absolute or cwd-relative path to the `.story` file
 * @returns the compiled Story IR
 * @throws when the load-time gates report any error, each named with its site
 */
export declare function compileChordStory(storyFile: string): import('@sharpee/chord').StoryIR;
/**
 * Compile a Chord `.story` file and construct its story via
 * @sharpee/story-loader. Load-time-gate diagnostics abort
 * with `.story` line numbers (ADR-210 AC-3).
 *
 * @param storyFile absolute or cwd-relative path to the `.story` file
 * @param seed master seed for the chord evaluator's stream (ADR-293 D1);
 *   omitted, the stream is time-seeded (interactive play with no pin)
 * @returns the constructed story instance (not yet assembled into a game)
 * @throws on gate errors, with every diagnostic in the message
 */
export declare function loadChordStory(storyFile: string, seed?: number): Story;
/**
 * Reports the boundaries of the work that happens before a test can run.
 *
 * For a Chord project the compile is the expensive half and it happens INSIDE
 * this loader, so a caller wrapping the whole call can only report "loading" and
 * cannot say where the seconds went. Hence the callback rather than timing from
 * outside.
 *
 * The recompile behind `freshStory` (ADR-248's in-process RESTART) is not
 * reported: it happens inside a command rather than before the run, and
 * announcing a compile mid-transcript would read as a new run starting.
 */
export type LoadPhaseReporter = (name: 'compile' | 'load', status: 'started' | 'finished', detail?: string) => void;
/**
 * Load an author project (or an explicit `.story` file) into a runnable game.
 *
 * @param target a project directory, or a path ending in `.story`
 * @param opts.entry optional story sub-entry (module projects only; ignored
 *   for `.story` sources, matching the platform bundle's contract)
 * @param opts.channels declared capture channels (ADR-294 D15), forwarded to
 *   the assembler — the tree-document runner derives these from the
 *   document's channel claims (ADR-307 Phase 2)
 * @param opts.undoSnapshots how many undo snapshots the engine keeps — `0`
 *   takes none (a test runner's game that cannot be asked to undo); absent is
 *   the engine's default. A Chord story only: a module project boots as before
 * @param opts.onPhase optional progress reporter — see {@link LoadPhaseReporter}
 * @returns the assembled game (engine + channel packet plumbing)
 * @throws on gate errors, ambiguous `.story` sets, or unresolvable modules
 */
export declare function loadAuthorGame(target: string, opts?: {
    entry?: string;
    seed?: number;
    channels?: string[];
    undoSnapshots?: number;
    onPhase?: LoadPhaseReporter;
}): Promise<LoadedGame>;
```

## @sharpee/transcript-tester

### types

```typescript
/**
 * types.ts — the shared shapes of both testing runtimes: parsed transcripts,
 * claims, run configuration, golden recordings, results, and runner options.
 *
 * One type set for two worlds (ADR-340 D1): the text-transcript runner here
 * and `@sharpee/branch-tester`'s tree runner build and read the same
 * `Transcript`, `Assertion`, `CommandResult`, and `RunnerOptions`. Fields one
 * world never sets are optional and say which world sets them (the golden
 * tier's `tier`/`goldenPath`, the tree world's `turn`/`ending`/`world`).
 * Type-only beyond `@sharpee/core`'s force spec, so the browser bundle can
 * import it.
 *
 * Public interface: every exported type. Owner context: transcript-tester
 * (testing tooling).
 */
import type { CharacterWordRead, StatePinRead } from '@sharpee/story-loader/pin-grammar';
import type { RandomForceSpec } from '@sharpee/core';
import type { CommandCause } from '@sharpee/ide-protocol';
import type { CoverageTracker } from './coverage.js';
/**
 * Directive kinds surviving ADR-294 D4. The control-flow/condition layer
 * (IF, WHILE, RETRY, DO/UNTIL, REQUIRES, ENSURES, NAVIGATE) is removed
 * grammar — the parser rejects those forms as named errors. GOAL survives
 * as pure structural annotation (a section label; nothing is evaluated).
 */
export type DirectiveType = 'goal' | 'end_goal' | 'save' | 'restore' | 'test-command';
/**
 * A directive in the transcript
 */
export interface Directive {
    type: DirectiveType;
    lineNumber: number;
    goalName?: string;
    saveName?: string;
    testCommand?: string;
}
/**
 * A goal segment — a named section of the transcript (structural only;
 * ADR-294 D4 removed the REQUIRES/ENSURES condition layer).
 */
export interface GoalDefinition {
    name: string;
    lineNumber: number;
    startIndex: number;
    endIndex: number;
}
/**
 * A comment annotation from the transcript (# lines)
 */
export interface TranscriptComment {
    lineNumber: number;
    text: string;
}
/**
 * A transcript item - either a command, directive, or comment
 */
export interface TranscriptItem {
    type: 'command' | 'directive' | 'comment';
    command?: TranscriptCommand;
    directive?: Directive;
    comment?: TranscriptComment;
}
/**
 * Header metadata from a transcript file
 */
export interface TranscriptHeader {
    title?: string;
    story?: string;
    /** Optional story sub-entry to load (e.g. `v16` → dist/v16.js). ADR-180. */
    entry?: string;
    author?: string;
    description?: string;
    /**
     * Parent transcript's filename stem (ADR-302 D1) — this transcript begins in
     * the state its parent ended in. Absent means a root: a fresh game. Set by
     * the tree world only.
     *
     * **A stem, not a path**: no `.transcript` extension, no directory
     * component, and no way to address a point *inside* the parent. There is no
     * `at <n>` form and never will be — a parent is always a whole file, which
     * is what makes D14's rename a mechanical operation rather than a
     * renumbering.
     */
    continues?: string;
    [key: string]: string | undefined;
}
/**
 * Parsed, validated run configuration from the transcript header (ADR-294 D3).
 *
 * The parser always attaches one to the transcript with defaults applied, so
 * consumers never re-derive defaults from the raw header map.
 */
export interface TranscriptRunConfig {
    /**
     * Pinned seeds: one entry from `seed: N`, several from `seeds: A, B` (D8 —
     * each seed gets its own recording). Empty when the transcript pins nothing
     * (legal in the assertion tier; a golden transcript must pin at least one).
     */
    seeds: number[];
    /** Channels the recording scopes to (D15). Default: `[]` (ADR-300 D8). */
    channels: string[];
    /** Record the event stream alongside prose (D6). Default: `false`. */
    events: boolean;
    /** Locale the recording is bound to (D19). Absent = the story's primary. */
    locale?: string;
    /**
     * Declared outcome forces (ADR-293 D8/D9, surfaced per ADR-294 D13), as
     * canonical `point[#occurrence]=CLASS` strings — the provenance form.
     * Parsed and validated by the parser; the structured specs live in
     * `forceSpecs`.
     */
    forces: string[];
    /**
     * Structured force specs the runner loads into the engine (ADR-293 D8/D9).
     * Transcript forces are always mode `once` (D9's transcript default).
     * Present only when the transcript declares forces, so a force-less
     * transcript's config stays byte-identical to its pre-Phase-C parse.
     */
    forceSpecs?: RandomForceSpec[];
    /** Line the `forces:` header field appeared on, for load-error reporting. */
    forcesLineNumber?: number;
    /**
     * Per-point starting-seed overrides (ADR-293 D11), from the `point-seed:`
     * header field. Present only when the transcript declares overrides.
     */
    pointSeeds?: Array<{
        point: string;
        seed: number;
    }>;
    /** Line the `point-seed:` header field appeared on, for error reporting. */
    pointSeedsLineNumber?: number;
    /**
     * Presence presentation (ADR-328 D3), from the `presence:` header field.
     * Absent = the platform default (an `absent` entry is hidden, so goldens
     * mean what a player sees). `omniscient` shows every actor emission
     * labelled by location — for testing NPC behaviour off-stage.
     */
    presence?: 'default' | 'omniscient';
}
/**
 * Provenance header of a `.golden` recording (ADR-294 D3/D7).
 *
 * A replay whose runtime disagrees with any of these fails with the named
 * "stale recording — re-bless" error, never a raw content diff.
 */
export interface GoldenProvenance {
    /** Source transcript filename the recording was made from. */
    transcript: string;
    /** Story name the recording was made against. */
    story: string;
    /** The seed the session was pinned to. One recording per seed (D8). */
    seed: number;
    /** `SEED_DERIVATION_VERSION` at record time (ADR-293). */
    derivation: number;
    /** Save-format version at record time (e.g. `3.0.0`). */
    saveFormat: string;
    /** Channels captured by this recording (D15). */
    channels: string[];
    /** Whether the recording includes event lines (D6). */
    events: boolean;
    /** Locale the recorded prose is bound to (D19). */
    locale: string;
    /** Forces the recording was made under (D13). Serialized as `(none)` when empty. */
    forces: string[];
    /**
     * Point-seed overrides the recording was made under (ADR-293 D11), as
     * `point=seed` strings. OPTIONAL in the format: the `point-seeds:` line is
     * written only when non-empty, so pre-Phase-C recordings stay valid, and
     * absence parses as empty.
     */
    pointSeeds?: string[];
}
/**
 * One recorded event line (`• type {json}`) inside a golden turn.
 *
 * The JSON payload is kept as its raw string so a parse → serialize round
 * trip is byte-faithful (re-stringifying could reorder keys or reformat
 * numbers, which would show up as phantom recording diffs).
 */
export interface GoldenEvent {
    type: string;
    json: string;
}
/** One recorded turn: the command and its output, verbatim (ADR-294 D7). */
export interface GoldenTurn {
    /** The command as typed, without the `> ` prefix. */
    command: string;
    /** Recorded output lines, verbatim — blank lines and indentation preserved. */
    output: string[];
    /** Present only when the recording's provenance says `events: true`. */
    events?: GoldenEvent[];
    /**
     * Declared non-`main` channel captures (ADR-294 D15): flattened lines per
     * channel id, in emission order. Present only when the provenance declares
     * channels beyond `main` AND the channel emitted this turn — a declared
     * channel that emitted nothing has no key (sparse; absence is diffed).
     */
    channels?: Record<string, string[]>;
}
/** A parsed `.golden` recording: provenance plus the recorded turns. */
export interface GoldenRecording {
    provenance: GoldenProvenance;
    turns: GoldenTurn[];
}
/**
 * A single assertion about command output, events, or state.
 *
 * The retained assertion-tier DSL (ADR-294 D2): exact match, contains,
 * not-contains, expected failure, skip/todo, and the event/state pins.
 * The fuzzy forms (`ok-any`, `contains_any`, `matches`) are removed
 * grammar — at a pinned seed there is exactly one output.
 */
export interface Assertion {
    type: 'ok' | 'ok-contains' | 'ok-not-contains' | 'fail' | 'skip' | 'todo' | 'event-assert' | 'state-assert' | 'ending-assert' | 'lock-assert' | 'channel-contains' | 'channel-not-contains' | 'channel-is' | 'channel-is-not' | 'channel-absent' | 'channel-present';
    /**
     * For contains/not-contains, the text. For `lock-assert` (ADR-367 D6),
     * the locked claim's name: the tree walker records a card's lock verdicts
     * as assertions of this type, evaluated by the claims floor against the
     * world, never by the assertion core, and with no `.transcript` spelling.
     */
    value?: string;
    reason?: string;
    /**
     * The ending id an `ending-assert` claim expects the world's Ending to
     * carry (ADR-356 D4): the id the story's `win`/`lose` statement named
     * (its `messageId`) or its `kill` statement named (its `cause`). The
     * claim holds when the story has ended and the Ending carries this id;
     * it is the END STATE card's own claim, synthesized by the tree walker,
     * and has no `.transcript` spelling.
     */
    endingId?: string;
    /**
     * Channel this assertion reads, for the `channel-*` forms.
     *
     * `[OK: contains "…"]` reads the main prose, which is where a command's
     * response goes. Everything else the story says — the banner, the prologue,
     * the status line — travels on its own channel, and naming one here is how a
     * transcript asserts on it. Must be declared in the transcript's `channels:`
     * header, or there is nothing captured to read.
     */
    channelId?: string;
    /**
     * Dotted path into a record channel's value (ADR-300 D13).
     *
     * `[CHANNEL: banner.title, …]` addresses the `title` member of the `banner`
     * channel's record, so a test names the piece it means instead of
     * substring-matching a flattened rendering of the whole thing. Empty for an
     * assertion about the channel's value as a whole.
     *
     * A path segment that lands on a LIST matches if any element matches — a
     * `credits` list has no useful index for a test to name, and asserting on
     * position would fail whenever an author adds a name.
     */
    channelPath?: string[];
    /**
     * Expected scalar for the `channel-is` / `channel-is-not` forms, already
     * typed: a number when the transcript wrote a bare number, a string when it
     * wrote a quoted one. The distinction is load-bearing — `is 5` against a
     * text channel carrying `"5"` is a wrong-type failure, not a match
     * (ADR-300 D13).
     */
    channelExpected?: string | number | boolean;
    assertTrue?: boolean;
    eventPosition?: number;
    eventType?: string;
    eventData?: Record<string, any>;
    stateExpression?: string;
    /**
     * Literal `text` block content (ADR-287 D1), one entry per line,
     * uninterpreted — brackets, `>`, `#`, quotes, blank lines and leading
     * whitespace all survive verbatim. Storage is byte-faithful even though
     * MATCHING normalizes; that distinction is why the block delimiter is a
     * keyword and not indentation.
     *
     * Set only on `ok` (exact match against the block) and payload-less
     * `ok-contains` (the block is the fragment). Stored separately from
     * `TranscriptCommand.expectedOutput` so D1's "a block or a classic block,
     * never both" stays checkable rather than conflated.
     */
    block?: string[];
    /**
     * Line of the assertion tag this block hangs off, for failure display.
     *
     * Deliberately set ONLY on block assertions: stamping every assertion would
     * change the parse of all 182 existing transcripts and break ADR-287 D2's
     * byte-identical guarantee (tests/parse-baseline.test.ts).
     */
    lineNumber?: number;
}
/**
 * A structural problem found while parsing, carrying the line it occurred on.
 *
 * These cannot be recovered from a finished AST — an unclosed block leaves no
 * trace once parsing has swallowed the rest of the file — so the parser records
 * them as it goes and `validateTranscript` merges them into its report.
 */
export interface ParseError {
    lineNumber: number;
    message: string;
}
/**
 * A single command with its expected output and assertions
 */
export interface TranscriptCommand {
    lineNumber: number;
    input: string;
    expectedOutput: string[];
    assertions: Assertion[];
    /**
     * The id of the tree card this command came from (ADR-357 D9). Set by the
     * tree walker, which builds a transcript per line from cards that carry
     * stable ids; a `.transcript` file has no cards and never sets it. Rides
     * the result so a consumer lands on the card without re-deriving the
     * walker's command-to-card rule.
     */
    cardId?: string;
}
/**
 * A fully parsed transcript file
 */
export interface Transcript {
    filePath: string;
    header: TranscriptHeader;
    commands: TranscriptCommand[];
    items?: TranscriptItem[];
    /**
     * Assertions about the game's opening, written above the first command.
     *
     * The banner and the prologue happen before anything is typed, so an
     * assertion about them has no command to hang off. These run once, against
     * what the story emitted on the way up. Absent when the transcript makes no
     * claim about the opening, which is nearly all of them.
     */
    opening?: Assertion[];
    /**
     * The id of the tree card whose claims `opening` holds (ADR-357 D9). The
     * runner puts it on the `(opening)` row it synthesizes, so that row names
     * its card like every typed command does. Absent for `.transcript` files.
     */
    openingCardId?: string;
    goals?: GoalDefinition[];
    comments: string[];
    /**
     * Structural parse failures (ADR-287 AC4), surfaced via `validateTranscript`.
     *
     * Absent — not an empty array — when the file parsed cleanly, so a clean
     * transcript's AST is byte-identical to its pre-block parse (ADR-287 D2).
     */
    parseErrors?: ParseError[];
    /**
     * Config header keys this transcript DECLARED, in declaration order
     * (ADR-302 D8). Set by the tree world only.
     *
     * Needed because `config` always carries defaults, so a field's value cannot
     * say whether the author wrote it: `channels: []` means both "declared
     * empty" and "not declared". Inheritance has to distinguish them — a child
     * that says nothing takes its parent's, a child that says something takes
     * its own — so the declaration itself is recorded rather than inferred.
     */
    declaredConfigKeys?: string[];
    /**
     * Master seed pinned by the `seed:` header field (ADR-293 D14 as amended by
     * ADR-294 D3 — the body-positional `[SEED:]` directive is a parse error).
     * Set only by the singular `seed:` form; a `seeds:` matrix (D8) lives in
     * `config.seeds` and is threaded per-recording by the runner. In a chain,
     * only the first transcript's seed is honored — the CLI rejects a pin on a
     * later chain member as a loud error.
     */
    seed?: number;
    /** Line the `seed:` header field appeared on, for chain-rule error reporting. */
    seedLineNumber?: number;
    /**
     * Validated run configuration from the header (ADR-294 D3), defaults
     * applied. Always set by the parser; optional only so hand-built
     * transcript literals in older tests keep compiling.
     */
    config?: TranscriptRunConfig;
}
/**
 * Snapshot of an entity's traits at the time of event capture.
 * Used by --emit-traits to show trait state for entities referenced in events.
 */
export interface EntityTraitSnapshot {
    entityId: string;
    traits: Record<string, Record<string, any>>;
    /** Set for a room the player does not remember having been in. The formatter has no world to ask. */
    unvisited?: true;
}
/**
 * Simplified event info for test results
 */
export interface TestEventInfo {
    type: string;
    data: Record<string, any>;
    /** Trait snapshots for entities referenced in event data. Only populated with --emit-traits. */
    entityTraits?: EntityTraitSnapshot[];
}
/**
 * Result of running a single command
 */
export interface CommandResult {
    command: TranscriptCommand;
    actualOutput: string;
    actualEvents: TestEventInfo[];
    passed: boolean;
    expectedFailure: boolean;
    skipped: boolean;
    assertionResults: AssertionResult[];
    error?: string;
    /**
     * Golden replay divergence (ADR-294 D1): the recorded output and the
     * actual output for this turn, verbatim. Present exactly when a golden
     * diff failed this command; the reporter renders the line diff.
     */
    diff?: {
        recorded: string[];
        actual: string[];
    };
    /**
     * The engine turn this command executed as (1-based, the engine's own
     * counter via `lastTurnResult`). Engine knowledge the transcript text
     * cannot supply: meta commands do not advance the counter, a refused
     * action does. Absent when nothing executed (a synthesized error result,
     * an engine seam that does not report turns).
     */
    turn?: number;
    /**
     * The story ended during this command — the engine emitted `game.ended`
     * with a real ending (`victory`/`defeat`/`quit`) on this turn. What lets
     * the IDE mark a file terminal when its LAST command ends the story
     * cleanly (ADR-307 R9): such a command leaves no dead tail behind it to
     * observe. `restart` never sets this (the harness reboots in place — the
     * story continues); `abort` never sets it (a runtime failure, carried as
     * `error`, not an ending).
     */
    ending?: 'victory' | 'defeat' | 'quit';
    /**
     * The first failed assertion's message, verbatim (`Output does not
     * contain "…"`). Present exactly when an assertion failed this command —
     * the one-line answer a minimal consumer (the testing surface's run
     * column) shows without re-deriving it from `assertionResults`, which
     * never crosses the wire. Runtime throws keep riding `error` instead.
     */
    failure?: string;
    /**
     * Why the engine refused this command, in the author's terms (UPPS
     * finding F-15). The runner never fills it: the tree walker attaches it
     * after joining the turn's events with the story's Reach findings, and the
     * wire carries it as `command-result.cause`. Failed results only.
     */
    cause?: CommandCause;
    /**
     * The world AFTER this command (ADR-307 R3), captured under
     * `captureWorld`: player location and inventory, each named with a display
     * name and the single token a `[STATE:]` expression resolves back to the
     * entity. Deliberately only the two facts the state evaluator can provably
     * check.
     */
    world?: WorldSnapshot;
    /**
     * The auto-assertion policy wrote this command's assertions on THIS run
     * (Phase 6e, #253): the command arrived bare, the story declares
     * `auto-assertion:`, and the runner synthesized + evaluated the policy's
     * assertions from the turn's real output, then rewrote the transcript
     * file. A consumer shows "assertion written" rather than a plain pass.
     */
    autoAsserted?: boolean;
}
/**
 * The story's `auto-assertion:` policy as the runner consumes it (Phase 6e,
 * #253). Matches the `.story` header's closed value set; the loaded game
 * carries it (`GameEngine.autoAssertionPolicy`). Absent = "let me decide" —
 * a bare command keeps the ADR-294 D2 tier-boundary failure.
 */
export type AutoAssertionPolicy = 'all-emitted-text' | 'room-description' | 'room-name-and-description';
/** One entity as a {@link WorldSnapshot} names it (ADR-307 R3). */
export interface WorldEntityRef {
    /** Display name — what a surface shows. */
    name: string;
    /** The single whitespace-free token `[STATE:]`'s evaluator resolves back. */
    token: string;
}
/**
 * A compact world snapshot: where the player is and what they carry
 * (ADR-307 R3/R5). A consumer derives "what changed" by comparing
 * consecutive snapshots.
 */
export interface WorldSnapshot {
    /** The player's location. Absent when the seam could not name one. */
    location?: WorldEntityRef;
    /** What the player carries, in world order. */
    inventory: WorldEntityRef[];
}
/**
 * How a story runtime keys its declared states in world state, so the state
 * evaluator can read `story.state = x` and `[the] name is state` claims
 * (GH #355) without knowing which runtime wrote them. Chord's loader keys
 * are the one instance today; branch-tester supplies them, the text
 * transcript world supplies none.
 */
export interface StoryStateKeys {
    /** World-state key holding the story's own phase (`states:` in the header). */
    storyState: string;
    /** Prefix joined with an entity's runtime id → that entity's current state. */
    entityStatePrefix: string;
    /** Entity attribute carrying the runtime id the prefix is joined with. */
    entityIdAttribute: string;
    /**
     * Prefix joined with an entity's runtime id → `true` while a story
     * `remove` has taken it out of play (the `is gone` claim, ADR-356 D3).
     * Absent → the claim is not recognized.
     */
    entityGonePrefix?: string;
    /**
     * Prefix joined with a timer's qualified key → its record, whose `phase`
     * the `<timer> has started|expired` claim reads (ADR-356 D2 as amended
     * 2026-09-27). An absent record is idle. Absent prefix → the claim is not
     * recognized.
     */
    timerPrefix?: string;
    /**
     * Prefix joined with a clause's identity — `<owner-ir-id>[.<trait>].<n>`,
     * or `story.<n>` — → that clause's firing counter, which the
     * `[the] <owner> [trait <trait>] clause <n> occurrence = <k>` claim reads
     * (ADR-356 D2 as amended 2026-10-11; the clause named by its head per
     * ADR-388 D7). An absent counter is 0. Absent prefix → the claim is not
     * recognized.
     */
    clauseOccurrencePrefix?: string;
    /**
     * Whether a character's word (`angry`, `interrupted`) holds of an entity,
     * asked of the story that is running, by the entity's runtime id. The one
     * reader here and not a key: only the story knows its own moods and which
     * states an entity declares. Undefined for any other word. Absent → no
     * character word is recognized.
     */
    characterWord?: (entityId: string, word: string) => CharacterWordRead | undefined;
    /**
     * The state an owner is in, in the group a pin means, asked of the story
     * that is running (ADR-423 change 13). The owner is an entity's runtime
     * id, `story`, or a machine's name. Undefined for an owner that declares
     * no states. Absent → the keys above are read, which know no groups.
     */
    statePin?: (owner: string, group: string | null, word: string) => StatePinRead | undefined;
}
/**
 * Result of a single assertion check
 */
export interface AssertionResult {
    assertion: Assertion;
    passed: boolean;
    message?: string;
}
/**
 * Result of running an entire transcript
 */
export interface TranscriptResult {
    transcript: Transcript;
    commands: CommandResult[];
    /**
     * Per-transcript outcome (ADR-277 D1). `error` = the transcript never ran
     * (validation or story-load failure) — it still gets a result record
     * instead of vanishing from the run.
     */
    status: 'passed' | 'failed' | 'error';
    passed: number;
    failed: number;
    expectedFailures: number;
    skipped: number;
    duration: number;
    /** Present exactly when `status` is `'error'`: why the transcript never ran. */
    errorMessage?: string;
    /**
     * Which tier ran (ADR-294 D2): `golden` when a recording exists (or was
     * being created), `assertion` otherwise. Absent on `error` results that
     * never reached tier selection.
     */
    tier?: 'golden' | 'assertion';
    /** Path of the `.golden` recording this run diffed against or created. */
    goldenPath?: string;
    /** True when this run created or overwrote the recording (`--bless`). */
    blessed?: boolean;
    /**
     * Path of the divergence save written on a failed golden replay (ADR-294
     * D18): a real save (world, turn counter, RNG stream states) captured at
     * the last matching turn. Working artifact, never committed.
     */
    divergenceSavePath?: string;
}
/**
 * Result of running multiple transcripts
 */
export interface TestRunResult {
    transcripts: TranscriptResult[];
    totalPassed: number;
    totalFailed: number;
    totalExpectedFailures: number;
    totalSkipped: number;
    /** Count of transcripts with `status: 'error'` (ADR-277 D1). */
    totalErrors: number;
    totalDuration: number;
}
/**
 * Options for the test runner
 */
/**
 * Interface for ext-testing extension (optional)
 */
export interface TestingExtensionInterface {
    executeTestCommand(input: string, world: any): {
        success: boolean;
        output: string[];
        error?: string;
    };
    /** Set context for annotation commands (called after each command execution) */
    setCommandContext?(command: string, response: string): void;
    /** Add an annotation directly (for # comments) */
    addAnnotation?(type: string, text: string, world: any): any;
}
/**
 * Watches a transcript execute, as it executes.
 *
 * The runner otherwise reports only by returning a finished `TranscriptResult`,
 * which forces every consumer — the terminal reporter, the `--json` stream — to
 * wait for the whole file. A transcript takes about half a second and a tree or
 * an explorer run takes minutes, so "wait for the whole thing" is the difference
 * between a progress bar and watching the story play.
 *
 * Deliberately domain-shaped, not wire-shaped: no schema version, no sequence
 * number, no envelope. The runner reports what happened; translating that into
 * the ADR-277 event stream is the CLI's job, which keeps `@sharpee/ide-protocol`
 * out of the execution path.
 *
 * Every method is optional and every implementation must be non-throwing —
 * observation must not be able to fail a test. Callbacks are synchronous and run
 * inline, so a slow observer slows the run.
 */
export interface RunObserver {
    /**
     * A transcript is about to run — fired before its first command, and before
     * any early validation failure, so a transcript that never executes is still
     * announced rather than appearing from nowhere at its own error.
     *
     * @param info `commandCount` is the transcript's command total, known from the
     *   parse that precedes execution.
     */
    onTranscriptStart?(info: {
        file: string;
        commandCount: number;
    }): void;
    /**
     * One command finished, in execution order. Fires for every result the run
     * accumulates — including the synthesized opening-assertion result and
     * directive failures, so the live sequence matches the returned
     * `TranscriptResult.commands` exactly.
     */
    onCommandResult?(result: CommandResult): void;
}
export interface RunnerOptions {
    verbose?: boolean;
    emitTraits?: boolean;
    /** Continue the RUN after a failed transcript. Never suppresses a failure (ADR-294 D5). */
    stopOnFailure?: boolean;
    savesDirectory?: string;
    testingExtension?: TestingExtensionInterface;
    /** Create/overwrite the recording instead of diffing against it (ADR-294 D1). */
    bless?: boolean;
    /** Recording path override; defaults to the transcript's `.golden` sibling (D7). */
    goldenPath?: string;
    /**
     * The transcript's EFFECTIVE config when it runs as a tree node (ADR-302
     * D8): seeds, channels, events, forces as inherited root-to-here.
     * Declared-keyed behaviour (session instruments, reseeds) deliberately
     * does NOT read this: declaring an instrument is an instruction,
     * inheriting one is not (D8/D9). Absent for flat and chain runs, where
     * declared IS effective.
     */
    resolvedConfig?: TranscriptRunConfig;
    /**
     * Capture a {@link WorldSnapshot} after every executed command (ADR-307
     * R3), and at each tree node's entry (R5's inherited-state header). Off by
     * default: the IDE's runs always ask for it; a CLI consumer's green stream
     * stays exactly as small as it was.
     */
    captureWorld?: boolean;
    /**
     * How the story runtime keys declared states, for the Chord-spelled state
     * claims (GH #355). The tree runner supplies Chord's keys; absent, the
     * `story.state` and `[the] name is state` forms are not recognized.
     */
    storyStateKeys?: StoryStateKeys;
    /**
     * This transcript runs as a chain member (one session across transcripts).
     * Later members legally pin no seed; their recordings carry the session
     * seed, and replaying one standalone is refused (D7).
     */
    chain?: boolean;
    /**
     * The channels the session's game was assembled with (ADR-294 D15) — the
     * capability profile and capture set are fixed at assembly, so a
     * transcript declaring a different channels: set is a named failure.
     * Absent (unit stubs, legacy callers) → the check is skipped.
     */
    assembledChannels?: string[];
    /** Story name for recording provenance; falls back to the `story:` header. */
    storyName?: string;
    /** Locale for recording provenance when the transcript declares none (D19). */
    locale?: string;
    /**
     * Run-scoped coverage accumulator (ADR-293 D15). One tracker per run —
     * the CLI owns it so a chain's members fold into one report; the runner
     * feeds it each command's `system.draw` trace events.
     */
    coverage?: CoverageTracker;
    /**
     * Watches execution as it happens (live terminal output, the `--json` event
     * stream). Absent → the runner behaves exactly as it did before observers
     * existed.
     */
    observer?: RunObserver;
}
/**
 * Story loader function type
 */
export type StoryLoader = (storyPath: string) => Promise<{
    engine: any;
    story: any;
}>;
```

### parser

```typescript
/**
 * parser.ts — the `.transcript` grammar: text in, a `Transcript` out.
 *
 * Owns what a transcript may say: the header fields and their validation
 * (seeds, channels, forces, point-seeds, the auto-assertion policy), the
 * body's commands, claims, directives, and comments, and the fenced text
 * blocks. Its matched pair is `serializer.ts`, which writes the same grammar
 * back canonically (ADR-300 D11/D17); the two ship together, pinned by the
 * round-trip tests. The `REMOVED_FORMS` table names every control-flow
 * directive ADR-294 D4 retired, so each is rejected by name rather than
 * silently ignored.
 *
 * Public interface: `parseTranscript`, `parseTranscriptFile`,
 * `validateTranscript`. Owner context: transcript-tester (testing tooling) —
 * the transcript grammar's one home; the tree world does not parse this
 * grammar (ADR-307).
 *
 * References: ADR-294 D4 (removed forms), ADR-300 D11/D17 (the serializer
 * pair), ADR-287 (fenced text blocks), ADR-293 D14 (`seed:`).
 */
import { Transcript } from './types.js';
/**
 * Parse a transcript file from disk
 */
export declare function parseTranscriptFile(filePath: string): Transcript;
/**
 * Parse transcript content string
 */
export declare function parseTranscript(content: string, filePath?: string): Transcript;
/**
 * Validate a transcript for common issues
 */
export declare function validateTranscript(transcript: Transcript): string[];
```

### serializer

```typescript
/**
 * serializer.ts — write a parsed transcript back out as a `.transcript` file.
 *
 * The matched pair to `parseTranscript`: whatever the parser can read, this
 * writes, and reading it back gives the same transcript. Editing tools work on
 * the parsed transcript and re-emit the whole file on save, so an author never
 * has to format one by hand — and never has to wonder whether saving cost them
 * something they had typed.
 *
 * Formatting follows what transcripts in this repository already do most often,
 * so adopting it is a small diff and none of it is a matter of taste.
 *
 * Public interface: `serializeTranscript(transcript) => string`.
 * Owner context: @sharpee/transcript-tester (test authoring infrastructure).
 */
import { Transcript } from './types.js';
/**
 * Write a parsed transcript back out as `.transcript` source.
 *
 * Writing an already-written file changes nothing, so saving a transcript you
 * edited one line of produces a one-line diff.
 *
 * @param transcript a transcript as produced by `parseTranscript`
 * @returns the file's full text, ending in a newline
 */
export declare function serializeTranscript(transcript: Transcript): string;
```

### golden

```typescript
/**
 * `.golden` recording format — reader/writer (ADR-294 D3/D7).
 *
 * A golden recording is the committed regression baseline for one transcript
 * at one seed: a provenance header (`key: value` lines), a `---` separator,
 * then the recorded turns verbatim. This module owns (de)serialization only —
 * recording, diffing, and blessing live in the runner.
 *
 * Sibling naming (D7/D8): a single-seed transcript records to
 * `<name>.golden`; a `seeds:` matrix records one file per seed as
 * `<name>.<seed>.golden` (e.g. `combat.42.golden`, `combat.777.golden`) —
 * each replay diffs only against its own seed's recording.
 *
 * Public interface: `serializeGolden`, `parseGolden`, `parseGoldenFile`,
 * `GoldenFormatError`. Owner context: transcript-tester (testing tooling).
 */
import { GoldenRecording } from './types.js';
/**
 * A malformed `.golden` file. Recordings are machine-written, so any shape
 * error means corruption or a hand edit — a single hard error (with the line
 * it occurred on) rather than the transcript parser's collected-errors style.
 */
export declare class GoldenFormatError extends Error {
    readonly filePath: string;
    readonly lineNumber?: number | undefined;
    constructor(message: string, filePath: string, lineNumber?: number | undefined);
}
/**
 * Serialize a recording to `.golden` text.
 *
 * Turns are separated by exactly one blank line; `parseGolden` strips exactly
 * one trailing blank line per non-final turn, so output that itself ends in
 * blank lines round-trips losslessly.
 */
export declare function serializeGolden(recording: GoldenRecording): string;
/**
 * Parse `.golden` content.
 *
 * @param content the file's text
 * @param filePath used in error messages only
 * @returns the parsed recording
 * @throws GoldenFormatError on any structural problem — a recording either
 *   parses completely or is rejected; there is no partial result
 */
export declare function parseGolden(content: string, filePath?: string): GoldenRecording;
/** Read and parse a `.golden` file from disk. */
export declare function parseGoldenFile(filePath: string): GoldenRecording;
```

### runner

```typescript
/**
 * Transcript Runner — golden replay/record and assertion-tier execution
 * (ADR-294).
 *
 * Two tiers, one source grammar (D2): a transcript with a `.golden` sibling
 * replays against the recording (the recording IS the assertion); `--bless`
 * creates or overwrites the recording; a transcript with no recording runs
 * the retained per-command assertion DSL. Any failed directive fails the
 * transcript unconditionally (D5) — `--stop-on-failure` only ever controls
 * whether the RUN continues to other transcripts.
 *
 * The per-command machinery both tiers share — instruments, directives,
 * running a command and evaluating its claims — is the assertion core
 * (`assertion-core.ts`, `command-core.ts`, ADR-340 D1); this file owns the
 * two loops and the golden tier.
 *
 * Public interface: `runTranscript`, `goldenPathFor`, `divergencePathFor`.
 * Owner context: transcript-tester (testing tooling).
 */
import { Transcript, TranscriptResult, RunnerOptions } from './types.js';
import { type GameEngine } from './command-core.js';
/**
 * Recording path for a transcript (D7/D8). A single-seed transcript records
 * to its `.golden` sibling; a `seeds:` matrix records one file per seed as
 * `<name>.<seed>.golden` — each replay diffs only against its own seed's
 * recording.
 */
export declare function goldenPathFor(transcriptPath: string, matrixSeed?: number): string;
/** Divergence-save path for a transcript (D18). Working artifact, never committed. */
export declare function divergencePathFor(transcriptPath: string): string;
/**
 * Run a single transcript against an engine.
 *
 * Tier selection (D2): `--bless` records; an existing recording replays;
 * otherwise the assertion tier runs. Parse errors never execute (AC-4).
 */
export declare function runTranscript(transcript: Transcript, engine: GameEngine, options?: RunnerOptions): Promise<TranscriptResult>;
```

### assertion-core

```typescript
/**
 * assertion-core.ts — the claim language's one evaluator (ADR-340 D1).
 *
 * Both testing runtimes — `@sharpee/transcript-tester`'s text transcripts and
 * `@sharpee/branch-tester`'s tree documents — write the same claims: `[OK]`
 * output forms, channel claims over structured captures, event claims, and
 * `[STATE:]` expressions over the live world. This module evaluates them,
 * once, for both. It also carries the auto-assertion policy's synthesis, the
 * other half of "what a claim means".
 *
 * Browser-safe by construction: no Node import, no package barrel — the
 * IDE's testing surface bundles this file from source. Its three
 * cross-package imports are `@sharpee/story-loader/pin-grammar`,
 * `@sharpee/story-loader/platform-state-reads` and
 * `@sharpee/chord/clause-ids`, pure subpaths the surface aliases to source
 * beside this file. Per-command execution,
 * directives, and session instruments are Node-bound and live in
 * `command-core.ts`.
 *
 * Public interface: `checkAssertion`, `checkEventAssertion`,
 * `checkStateAssertion`, `checkEmittedAssertion`, `evaluateStateExpression`,
 * `evaluateEmittedClaim`, `findEntity`,
 * `getEntityProperty`, `resolveValue`, `collectStrings`,
 * `captureEntityTraits`, `normalizeOutput`, `synthesizePolicyAssertions`,
 * `proseTextLinesOf`, `firstStableProseLine`; the `WorldModel` seam; every
 * shared type, re-exported.
 * Owner context: transcript-tester (testing tooling) — the home of the
 * assertion core; branch-tester imports it and carries no copy (D3).
 *
 * References: ADR-340 D1/D3 (one owner, drift is a test), ADR-300 D13
 * (channel claims), ADR-294 D2 (the auto-assertion boundary), GH #355 (the
 * Chord-spelled state claim), ADR-356 D2 (the pin grammar is parsed once,
 * in the loader, for the read and the write direction alike).
 */
import type { Assertion, AssertionResult, AutoAssertionPolicy, EntityTraitSnapshot, StoryStateKeys, TestEventInfo } from './types.js';
export type * from './types.js';
/**
 * Minimal interface for world model state queries ([STATE:] assertions).
 * Structural, so neither tester imports the world-model class.
 */
export interface WorldModel {
    getEntityById?(id: string): any;
    getEntity?(id: string): any;
    findEntityByName?(name: string): any;
    getAllEntities?(): any[];
    getLocation?(entityId: string): string | undefined;
    getContents?(containerId: string): any[];
    /** Whether any actor holds the player role (ADR-390 D1). */
    readonly hasPlayerCharacter?: boolean;
    /** The actor holding the player role; the live world throws when none does. */
    readonly playerCharacter?: any;
    /** Region membership (ADR-149): whether the entity's containing room is in the region. A `location` claim over a region reads this. */
    isInRegion?(entityId: string, regionId: string): boolean;
    /** World-state lookup — carries the Chord story phase (`story.state` claims). */
    getStateValue?(key: string): unknown;
    /** The Ending the world carries once the story has ended (ADR-347 D2a). */
    getEnding?(): {
        kind: string;
        messageId?: string;
        cause?: string;
    } | undefined;
}
/**
 * Check one assertion against the turn: its output, its events, the world,
 * and the structured channel captures.
 *
 * @param assertion the parsed claim
 * @param actualOutput the turn's composed prose, normalized
 * @param expectedOutput the classic expected-output block, normalized
 * @param events the turn's captured events (system.* already filtered)
 * @param world the live world, for `[STATE:]` claims
 * @param channels channel id → structured emissions this turn (ADR-300 D13)
 * @param storyStateKeys how the story runtime keys declared states, when the
 *   session has one (the Chord claim forms); absent → those forms are not
 *   recognized
 * @returns the verdict, with a message on a miss
 */
export declare function checkAssertion(assertion: Assertion, actualOutput: string, expectedOutput: string, events: TestEventInfo[], world?: WorldModel, channels?: Record<string, unknown[]>, storyStateKeys?: StoryStateKeys): AssertionResult;
/**
 * Check an event assertion: the event exists (or does not), at a position or
 * anywhere, with matching data properties.
 *
 * @param assertion the `event-assert` claim
 * @param events the turn's captured events
 * @returns the verdict, naming what was found instead on a miss
 */
export declare function checkEventAssertion(assertion: Assertion, events: TestEventInfo[]): AssertionResult;
/**
 * Check an `emitted <message-id>` claim (ADR-356 D3) against the turn's
 * captured events.
 *
 * @param assertion the `state-assert` claim whose expression is the emitted form
 * @param events the turn's captured events
 * @returns the verdict, naming what was emitted instead on a miss
 */
export declare function checkEmittedAssertion(assertion: Assertion, events: TestEventInfo[]): AssertionResult;
/**
 * Check an END STATE card's claim (ADR-356 D4): the story has ended, and the
 * Ending the world carries names the id the card declares. The id is read
 * off the Ending record, never off prose: a `win`/`lose` stamps it as
 * `messageId`, a `kill` as `cause`, and either spelling satisfies the claim.
 * A miss names the ending that was not reached and what the story did
 * instead, so a truncated line fails by name.
 *
 * @param assertion the `ending-assert` claim, carrying `endingId`
 * @param world the live world, read after the card's command ran
 * @returns the verdict, naming the declared ending on a miss
 */
export declare function checkEndingAssertion(assertion: Assertion, world?: WorldModel): AssertionResult;
/**
 * Whether the turn emitted a message id: a phrase or refusal rides an event
 * whose data carries `messageId` (a story action's `chord.phrase`, a standard
 * action's own event), and an author `emit` is an event of that type. A
 * phrase an entity defines for itself is emitted owner-qualified
 * (`solicitor's-letter.summons-text`) while the story names it bare
 * (`summons-text`), so a bare id matches the last segment of a qualified one.
 * A platform event written in its Chord spelling matches its dotted type.
 *
 * @param messageId the phrase key or event id a claim wrote
 * @param events the turn's captured events
 * @returns whether it was emitted, with what was emitted instead on a miss
 */
export declare function evaluateEmittedClaim(messageId: string, events: TestEventInfo[]): {
    matches: boolean;
    details?: string;
};
/**
 * Check a state assertion against the world model.
 *
 * @param assertion the `state-assert` claim
 * @param world the live world; absent → a named failure, never a pass
 * @param storyStateKeys the story runtime's state keys, for the Chord forms
 * @returns the verdict; an evaluator throw is reported, never propagated
 */
export declare function checkStateAssertion(assertion: Assertion, world?: WorldModel, storyStateKeys?: StoryStateKeys): AssertionResult;
/**
 * Evaluate a state expression against the world model.
 *
 * Recognition is the loader's `parsePin` (ADR-356 D2 — one grammar, one
 * parser, read here and written by `arrange()`); this function owns only
 * what each recognized form MEANS as a claim. The forms:
 *   story.state = value / story.state != value        (the story's phase)
 *   entity.location = value, entity.property = value (and != for both;
 *     a location whose value names a REGION is membership — the entity's
 *     room is one of the region's rooms — read through the world's own
 *     `isInRegion`, as the loader's evaluator reads `is in` — GH #538)
 *   entity.collection contains item / not-contains item
 *   [the] name is state / [the] name is not state     (a Chord entity's own
 *     `states:`, spelled the way Chord spells the condition — GH #355;
 *     `the story is state` reads the story's phase the same way)
 *   [the] name is gone / is not gone                   (a Chord `remove` took
 *     the entity out of play — ADR-356 D3; needs `entityGonePrefix`)
 *   timer has started / timer has expired              (the timer's phase —
 *     ADR-356 D2 as amended 2026-09-27; needs `timerPrefix`)
 *
 * With keys, an entity name in any form may also be the runtime id the
 * loader stamps (`silver-locket`), so a claim derived from the story's own
 * IR resolves without a display-name round trip.
 *
 * The `story.state` and `[the] name is state` forms read the story runtime's
 * declared states, keyed as `storyStateKeys` says; with no keys supplied
 * (a session without a story runtime that declares states) neither form is
 * recognized: `story.state` is then read as the entity form (an entity
 * named `story`, its `state` property) and the Chord-spelled form is not a
 * claim at all. The two shapes the grammar names but the floor does not
 * write (topic history, timer position) are not claims either: no read of
 * them is defined here. A clause's occurrence is read when the keys carry
 * `clauseOccurrencePrefix` (2026-10-11). `emitted` is read by
 * `checkEmittedAssertion`, which has the events this function does not.
 *
 * @param expression - The pin text from a tree-document card or a `[STATE:]` line
 * @param world - The live world after the command ran
 * @param storyStateKeys - how the story runtime keys declared states, if any
 * @returns Whether the pin holds, with a details line on a miss
 */
export declare function evaluateStateExpression(expression: string, world: WorldModel, storyStateKeys?: StoryStateKeys): {
    matches: boolean;
    details?: string;
};
/**
 * Find an entity by name in the world model.
 *
 * `player` is a reserved word that always resolves to the player entity via
 * the world's player character, regardless of what the story named it. With an
 * `idAttribute`, the token is next tried as the story runtime's own id for
 * an entity (the attribute the loader stamps). Otherwise entities match by
 * name, by id, by their IdentityTrait name, or by any of their IdentityTrait
 * aliases.
 *
 * @param name the token a claim wrote
 * @param world the live world
 * @param idAttribute the entity attribute carrying the story runtime's id, when the session has one
 * @returns the entity, or null when nothing matches
 */
export declare function findEntity(name: string, world: WorldModel, idAttribute?: string): any;
/**
 * Read a property off an entity. `location`, `contents`, and `inventory` are
 * spatial and go through the world; anything else reads the entity, then its
 * traits.
 *
 * @param entity the entity `findEntity` resolved
 * @param property the property name a claim wrote
 * @param world the live world, for the spatial properties
 * @returns the value, or undefined when the entity has no such property
 */
export declare function getEntityProperty(entity: any, property: string, world?: WorldModel): any;
/**
 * Resolve the right-hand side of a claim: an entity name becomes its id;
 * `null`/`undefined`/`nowhere`/`offstage` become undefined, the location of
 * an entity in no place (`offstage` is Chord's word for it); `true`/`false`
 * become booleans; anything else stays the literal string.
 *
 * @param value the text a claim wrote
 * @param world the live world, for entity names
 * @param idAttribute the story runtime's id attribute, when the session has one
 * @returns the comparable value
 */
export declare function resolveValue(value: string, world: WorldModel, idAttribute?: string): any;
/**
 * Recursively collect every string value in a data structure into `out`.
 *
 * @param value any event payload
 * @param out the accumulator, appended in encounter order
 */
export declare function collectStrings(value: unknown, out: string[]): void;
/**
 * Extract entity ids from event data values and capture their trait snapshots.
 *
 * @param data the event payload; every string value is tried as an entity id
 * @param world the live world
 * @returns one snapshot per entity found with at least one trait
 */
export declare function captureEntityTraits(data: Record<string, any>, world: WorldModel): EntityTraitSnapshot[];
/**
 * Normalize output for assertion-tier comparison: CRLF → LF, every line
 * trimmed, leading and trailing blank lines dropped.
 *
 * @param output raw captured prose
 * @returns the comparable form
 */
export declare function normalizeOutput(output: string): string;
/**
 * Build the assertions an `auto-assertion:` policy writes for a bare command's
 * first run, from the turn's real output.
 *
 * - `all-emitted-text` — `[OK]` + literal block of the whole composed turn
 *   (ADR-287 exact match): every ordered emission — before text, room name,
 *   description, list contents, NPC activity — in order, all of them.
 * - `room-description` / `room-name-and-description` — contains-form built
 *   from the turn's `room-name`/`room-description` STRUCTURED channel
 *   captures (churn survival is the point of choosing less than all-text;
 *   the flattened capture is a JSON rendering, so the text is read out of
 *   the structured values). A turn that emitted neither chosen channel gets
 *   `[SKIP]` — under a policy, "nothing of what I assert on was said" is a
 *   deliberate skip, and the file then distinguishes it from a command
 *   still awaiting its first run.
 *
 * @param policy the story's declared policy
 * @param actualOutput the turn's composed prose, as captured
 * @param channelValues the turn's structured channel captures (bootstrap
 *   auto-captures the two room channels whenever a room policy is declared)
 * @returns the assertions to push onto the command — never empty
 */
export declare function synthesizePolicyAssertions(policy: AutoAssertionPolicy, actualOutput: string, channelValues?: Record<string, unknown[]>): Assertion[];
/**
 * Extract the player-visible text of a prose channel's structured capture,
 * one line per captured entry. A prose entry is `{ content: [...] }` where
 * content items are plain strings or decorations (`{ className, content }`,
 * ADR-174) — decorations flatten to their inner text, exactly what a
 * `contains` fragment should hold. Plain strings pass through, so unit
 * stubs and simple channels need no wrapping.
 *
 * @param values one channel's structured emissions this turn
 * @returns the non-empty trimmed lines, in order
 */
export declare function proseTextLinesOf(values: unknown[] | undefined): string[];
/**
 * The first line of a list of prose entries that is safe to pin (ADR-364
 * D4): the text of the first entry that has text and holds no chosen run.
 * A chosen run (`{ chosen: true, content }`, the wire's mark for text the
 * world selected from alternatives) changes between games, so an entry that
 * holds one at any depth is passed over whole.
 *
 * Written for the `prologue` channel's value (ADR-413 D2), which is one list
 * of entries, where a strategy phrase's variant is a chosen run.
 *
 * @param entries one list of prose entries; anything else has no line, and
 *   an element that is not an entry (a string, say) is passed over
 * @returns the line, trimmed, or undefined when no entry is safe to pin
 */
export declare function firstStableProseLine(entries: unknown): string | undefined;
```

### channel-assert

```typescript
/**
 * channel-assert.ts — evaluating channel assertions against structured values
 * (ADR-300 D13, D14).
 *
 * v1 could only substring-match a flattened rendering of a channel, so a test
 * about the banner's title had to match text that also contained the version
 * lines and the credits. D7 made a channel's value real structure; this is the
 * assertion tier catching up to it.
 *
 * Four things are load-bearing here and none is obvious:
 *
 *  - **A path onto a list matches any element.** `banner.credits` has no index
 *    a test could usefully name, and asserting on position would break every
 *    time an author adds a name.
 *  - **Type mismatches fail by name.** `is 5` against a channel carrying the
 *    string `"5"` is a wrong-type failure, not a match. Coercing would make the
 *    assertion vocabulary weaker than the values it reads.
 *  - **Absence is assertable and distinct from emptiness.** A sparse channel
 *    that stayed quiet is a fact worth pinning; conflating it with a channel
 *    that emitted `""` hides a cue that stopped firing.
 *
 *  - **A prose entry is read as its text.** A `contains` on a channel that
 *    carries prose entries matches the words a player sees, not the entry's
 *    JSON, where a quotation mark is escaped and a decoration splits a line.
 *
 * Public interface: `resolveChannelPath`, `checkChannelAssertion`,
 * `channelsReferencedBy`, `proseTextOf`.
 * Owner context: transcript-tester (testing tooling) — part of the assertion
 * core both testing runtimes evaluate their claims with (ADR-340 D1).
 *
 * @see ADR-300 — Addressable Channels — D13, D14
 */
import { Assertion, AssertionResult } from './types.js';
/** Outcome of walking a dotted path into a channel's value. */
export interface PathResolution {
    /** True when the path landed somewhere — even on `null`. */
    readonly found: boolean;
    /**
     * Every value the path resolved to. More than one when a segment crossed a
     * list: `banner.credits` yields each credit, so a `contains` matches if any
     * element does.
     */
    readonly values: unknown[];
}
/**
 * Walk a dotted path into a channel's emitted values (ADR-300 D13).
 *
 * `emissions` is what the channel emitted this turn, in order — one entry per
 * emission, so an append-mode channel that fired twice has two. An empty path
 * resolves to the emissions themselves.
 *
 * Crossing a list fans out rather than failing: every element is carried
 * forward, and a later segment applies to each.
 */
export declare function resolveChannelPath(emissions: unknown[], path: readonly string[]): PathResolution;
/**
 * Evaluate one channel assertion against the turn's structured captures.
 *
 * @param assertion the assertion, already parsed
 * @param captured channel id → that channel's emissions this turn. A channel
 *   absent from the map emitted nothing.
 */
export declare function checkChannelAssertion(assertion: Assertion, captured: Record<string, unknown[]> | undefined): AssertionResult;
/**
 * Every channel id a transcript's assertions read (ADR-300 D14).
 *
 * This is the capture set. A transcript does not separately declare which
 * channels to record — what it asserts about is what gets captured, so a
 * `channels:` header cannot drift out of step with the assertions beneath it,
 * and an assertion about an undeclared channel stops being an error about
 * bookkeeping.
 */
export declare function channelsReferencedBy(assertions: Iterable<Assertion>): string[];
/**
 * The text a player reads in a prose value: a string is itself, a content
 * list is its pieces joined, and anything carrying `content` (a prose entry,
 * a decoration, a chosen run) is its content's text. Anything else has none.
 *
 * The text of a styled run is the one rule every text surface shares
 * (`extractPlainText` in `@sharpee/text-blocks`, ADR-414 D7): a class reads
 * as its words; `[br]`, `center`, `right` and `indent` each start a new
 * line; `[p]` leaves a blank line. So a claim reads what the command line
 * prints.
 *
 * @param value a prose entry, a piece of its content, or a list of either
 * @returns the text, untrimmed
 */
export declare function proseTextOf(value: unknown): string;
```

### command-core

```typescript
/**
 * command-core.ts — per-command execution shared by both testing runtimes
 * (ADR-340 D1).
 *
 * The transcript runner and the tree runner each own their loop (which
 * commands run, in what order, how the opening is checked) and share
 * everything one command needs: session instruments from the header
 * (ADR-293 Phase C), directives (`$save`/`$restore`/test commands), running a
 * command and evaluating its claims through `assertion-core`, and the
 * synthetic results a failure produces. Node-bound: `$save`/`$restore` write
 * files, so this module is reached through the package barrel, never from
 * the browser.
 *
 * Public interface: `openNewGame`, `runCommand`, `executeDirective`,
 * `configureRandomInstruments`, `unfiredForceError`, `forcesFailResult`,
 * `directiveFailResult`, `errorResult`, `endingFrom`, `worldEntityRef`,
 * `captureWorldSnapshot`; the `GameEngine` and `PlatformRandomService`
 * seams.
 * Owner context: transcript-tester (testing tooling) — the home of the
 * assertion core; branch-tester imports it and carries no copy (D3).
 *
 * References: ADR-340 D1/D3, ADR-293 Phase C (instruments), ADR-294 D2/D5
 * (the assertion boundary, failed directives), ADR-307 R3/R4/R9 (the tree
 * world's turn, ending, and world snapshot).
 */
import { type RandomForceSpec, type RandomForceStatus } from '@sharpee/core';
import type { Transcript, TranscriptCommand, Directive, AutoAssertionPolicy, CommandResult, TranscriptResult, RunnerOptions, WorldEntityRef, WorldSnapshot } from './types.js';
import { type WorldModel } from './assertion-core.js';
/**
 * Run a new game's opening before its first command (ADR-404 decision 4:
 * no head types an opening `look`; the runner is a head).
 *
 * A game is opened once: a chain's later members, and a game whose commands
 * have begun, are found not pending and left alone. A game wrapper with no
 * `runOpening` (a test stub) is left alone too.
 *
 * @param engine the game the runner was handed
 * @returns an error message when the opening threw, otherwise undefined
 */
export declare function openNewGame(engine: Pick<GameEngine, 'openingPending' | 'runOpening'>): Promise<string | undefined>;
/**
 * Interface for the game engine wrapper the CLIs hand the runner.
 */
export interface GameEngine {
    executeCommand(input: string): Promise<string> | string;
    /**
     * Whether the game's opening can still be run — bootstrap's
     * `LoadedGame.openingPending`: true on a new game until its opening or its
     * first command. The runner opens a game it finds pending (ADR-404).
     */
    openingPending?: boolean;
    /**
     * Run the story's opening (prologue, banner, first look) outside the turn
     * cycle — bootstrap's `LoadedGame.runOpening`. Its captures land in
     * `bootChannelValues`, which the `(opening)` row asserts against.
     */
    runOpening?(): Promise<string>;
    getOutput?(): string;
    lastEvents?: Array<{
        type: string;
        data?: any;
    }>;
    /**
     * The engine's own record of the last executed turn — bootstrap's
     * `LoadedGame` sets it after every `executeCommand`. The runner reads only
     * `turn`: the 1-based counter the command executed as, which is engine
     * knowledge (meta commands share a turn, refused actions consume one) and
     * rides each `CommandResult` for the IDE's turn-budget view (R4).
     */
    lastTurnResult?: {
        turn: number;
    } | null;
    /**
     * The message of the error the last command's turn threw, `undefined` when
     * it completed — bootstrap's `LoadedGame.lastError`, set by the one layer
     * that catches the throw. The runner reads it to tell a turn the engine
     * refused from ordinary engine text; matching the rendered output for a
     * sentinel string is what broke here before (#425).
     */
    lastError?: string;
    /**
     * The story's `auto-assertion:` policy (Phase 6e, #253), read off the
     * loaded game — bootstrap sets it from `story.config.autoAssertion`.
     * Consulted only at the assertion tier's D2 boundary; absent = "let me
     * decide" (the boundary failure stands).
     */
    autoAssertionPolicy?: AutoAssertionPolicy;
    /**
     * Declared channel captures for the last command (ADR-294 D15): flattened
     * lines per channel id. Populated by bootstrap's assembleGame when the
     * session declared any channels. The turn's composed prose is not among
     * them — it rides the command's return value (ADR-300 D8/D9).
     */
    lastChannels?: Record<string, string[]>;
    /**
     * The same emissions as `lastChannels`, kept as their STRUCTURED values
     * (ADR-300 D13). A dotted-path assertion (`banner.title`) reads these; a
     * flattened-line consumer reads `lastChannels`. A flattened line cannot
     * be un-flattened, which is why both exist.
     */
    lastChannelValues?: Record<string, unknown[]>;
    /** Channel values captured during BOOT (banner, prologue) — the opening's
     *  claims read these; per-command resets never see them (bootstrap D-note,
     *  David 2026-08-09). */
    bootChannelValues?: Record<string, unknown[]>;
    /**
     * The opening's packets in arrival order — bootstrap's
     * `LoadedGame.openingPackets`. The tree runner's `(opening)` row reads its
     * prose from them, in the order the story's opening states (ADR-404
     * decision 12).
     */
    openingPackets?: ReadonlyArray<{
        output: string;
        channelValues: Record<string, unknown[]>;
    }>;
    /**
     * The events the opening emitted — bootstrap's `LoadedGame.openingEvents`.
     * An event claim on the tree's opening card is checked against these.
     */
    openingEvents?: ReadonlyArray<{
        type: string;
        data?: any;
    }>;
    world?: WorldModel;
    /**
     * The underlying platform engine. $save/$restore go through its real
     * save format (version, turn counter, RNG stream states — ADR-293 D7)
     * rather than a hand-rolled world snapshot; the tester owns only WHERE
     * the file lives, never WHAT is in it. Golden provenance reads the
     * session's master seed from here (ADR-294 D3).
     */
    engine?: {
        /**
         * Registration MERGES on the real engine and every hook is optional
         * (issue #229), so this declares the loosest shape that still says what
         * the tester uses. It compiles either way here — this seam passes through
         * a cast — but the declaration was making a claim about the engine that
         * stopped being true, and v1 broke on exactly that.
         */
        registerSaveRestoreHooks(hooks: {
            onSaveRequested?(data: any): Promise<void>;
            onRestoreRequested?(): Promise<any>;
        }): void;
        save(): Promise<boolean>;
        restore(): Promise<boolean>;
        getMasterSeed?(): number;
        /** ADR-293 Phase C: the per-point stream owner (forces, point-seed overrides). */
        getRandomService?(): PlatformRandomService;
        /** ADR-293 D16: per-draw trace onto the system-event channel; the runner opts in. */
        setRandomTraceEnabled?(enabled: boolean): void;
    };
}
/**
 * The slice of `EngineRandomService` the runner drives (ADR-293 D8/D9/D11).
 * Structural so the tester never imports the engine class itself.
 */
export interface PlatformRandomService {
    loadForces(specs: readonly RandomForceSpec[]): void;
    clearForces(): void;
    getForceReport(): RandomForceStatus[];
    setPointSeedOverrides(overrides: Readonly<Record<string, number>>): void;
    /**
     * Drop the named points' stream continuity (ADR-302 D5/D8).
     *
     * A save carries the parent's stream states and `restore` adopts them, which
     * is what a save is for. A branch child wants the parent's WORLD without the
     * parent's luck, and this is how it says so: `save → restore → reseed`.
     * Without it, a child's `seed:` or `point-seed:` is silently inert for every
     * point that had already drawn — which is every point worth varying, since
     * you branch after the interesting thing has started.
     */
    reseedStreams(points: 'all' | readonly string[]): void;
}
/**
 * Configure the engine's session instruments from the transcript header:
 * reset then load forces (D8/D9), apply point-seed overrides (D11), and
 * enable trace — the runner is an opted-in surface (D16). Returns an error
 * message on failure, null on success. Always resets instruments even for a
 * transcript declaring none, so a chain member never inherits the previous
 * member's forces.
 *
 * @param transcript the transcript whose header declares the instruments
 * @param engine the engine wrapper; its platform engine owns the streams
 * @returns an error message, or null on success
 */
export declare function configureRandomInstruments(transcript: Transcript, engine: GameEngine): string | null;
/**
 * The unfired-`once`-force check (D9 / AC-9): every transcript force is mode
 * `once` and must have fired by end of run. Returns the error message naming
 * each unfired force, or null when all fired (or none were declared).
 *
 * @param transcript the transcript that declared the forces
 * @param engine the engine wrapper whose platform engine reports them
 * @returns the error message, or null
 */
export declare function unfiredForceError(transcript: Transcript, engine: GameEngine): string | null;
/**
 * A failed synthetic result for the unfired-force check (D9).
 *
 * @param transcript the transcript, for the `forces:` line number
 * @param error the unfired-force message
 * @returns a command result carrying the error, never passed
 */
export declare function forcesFailResult(transcript: Transcript, error: string): CommandResult;
/**
 * Execute one directive. GOAL markers are structural and always succeed;
 * `$save`/`$restore` go through the platform engine's real save format
 * (ADR-293 D7); `test-command` needs ext-testing.
 *
 * @param directive the parsed directive
 * @param engine the engine wrapper
 * @param options saves directory, testing extension, verbosity
 * @returns an error message on failure, null on success
 */
export declare function executeDirective(directive: Directive, engine: GameEngine, options: RunnerOptions): Promise<string | null>;
/**
 * A failed synthetic result for a directive (D5 — recorded, never swallowed).
 *
 * @param directive the directive that failed
 * @param error its error message
 * @returns a command result labelled with the directive, never passed
 */
export declare function directiveFailResult(directive: Directive, error: string): CommandResult;
/**
 * An error-status result: the transcript never (fully) ran.
 *
 * @param transcript the transcript
 * @param startTime when the run began, for the duration
 * @param message what stopped it
 * @param tier the golden tier's tier, when it is the caller (ADR-294 D2)
 * @param goldenPath the recording path, when the golden tier is the caller
 * @returns a `status: 'error'` result with zero counts
 */
export declare function errorResult(transcript: Transcript, startTime: number, message: string, tier?: 'golden' | 'assertion', goldenPath?: string): TranscriptResult;
/**
 * Run one command against the engine and evaluate its assertions.
 *
 * `[SKIP]`/`[TODO]` commands still execute (ADR-294 D2: output not asserted,
 * command still run). The turn number, the story ending, and — under
 * `captureWorld` — a world snapshot ride the result for the tree world
 * (ADR-307 R3/R4/R9); a transcript-world caller never reads them.
 *
 * @param command the command to run
 * @param engine the engine wrapper
 * @param options runner options; `storyStateKeys` reaches the state evaluator
 * @param synthesize the auto-assertion policy, when the command arrived bare
 * @returns the command's result
 */
export declare function runCommand(command: TranscriptCommand, engine: GameEngine, options: RunnerOptions, 
/**
 * Phase 6e (#253): the command arrived bare and the story declares this
 * `auto-assertion:` policy — after execution, synthesize the policy's
 * assertions from the turn's REAL output, push them onto the command, and
 * evaluate them through the normal loop.
 */
synthesize?: AutoAssertionPolicy): Promise<CommandResult>;
/**
 * The story ending the engine announced during the command that just executed,
 * read off the same per-command event capture both tiers already consume.
 *
 * Exactly ONE place maps `game.ended` to `CommandResult.ending` (R9), so the
 * exclusions live here and nowhere else: `restart` is not an ending — the
 * engine stops but the harness reboots the story within the same command;
 * `abort` is not an ending — it is a runtime failure the result already
 * carries as `error`. Returns undefined when the story did not end this turn
 * or the engine seam does not expose events.
 *
 * @param engine the engine wrapper, after a command ran
 * @returns the ending, or undefined
 */
export declare function endingFrom(engine: GameEngine): CommandResult['ending'];
/**
 * One entity as a snapshot names it (R3): the display name, and the single
 * whitespace-free token the `[STATE:]` evaluator's own `findEntity` resolves
 * back to this entity — an alias when one qualifies, the identity name or the
 * entity's own name when they are single tokens, else the id (which always
 * resolves). The runner picks the token because only the runner can vouch for
 * the round-trip; a consumer that emitted `name` instead would trip the
 * single-token parse rule R3 exists to bury.
 *
 * @param entity a world entity
 * @returns its display name and its round-trippable token
 */
export declare function worldEntityRef(entity: any): WorldEntityRef;
/**
 * The world as it stands right now (R3/R5): player location and inventory,
 * through the same structural seam the `[STATE:]` evaluator reads. Undefined
 * when the seam has no world or no player — absent, never guessed, like every
 * other optional fact on the wire.
 *
 * @param engine anything with a `world` seam
 * @returns the snapshot, or undefined
 */
export declare function captureWorldSnapshot(engine: {
    world?: WorldModel;
}): WorldSnapshot | undefined;
```

### watch

```typescript
/**
 * Watch mode (ADR-294 D14) — targeted reruns with an inline bless affordance.
 *
 * A change to a watched transcript (or one of its recordings) reruns that one
 * test; a change to the story's files reruns every watched transcript. Golden
 * failures offer `bless? [y/n/all]` when a prompt is available; an unattended
 * watch (no prompt wired) never blesses anything — it only reports.
 *
 * Public interface: `classifyChange`, `BlessPolicy`, `runCycle`, `startWatch`.
 * The host CLI supplies the run/prompt/log callbacks; this module owns only
 * the watch/decision logic, so both are testable without a real terminal.
 * Owner context: transcript-tester (testing tooling).
 */
import { TranscriptResult } from './types.js';
/** Where a filesystem change points: one transcript, the whole story, or noise. */
export type ChangeTarget = {
    kind: 'transcript';
    transcriptPath: string;
} | {
    kind: 'story';
} | {
    kind: 'ignored';
};
/**
 * Classify one changed path against the watch set.
 *
 * Order matters: a watched transcript's own artifacts map to that transcript;
 * OTHER transcript artifacts are noise even inside a story dir (an unwatched
 * suite's files must not retrigger this one); save churn from our own runs is
 * noise; anything else under a story dir is a story change (rerun all).
 */
export declare function classifyChange(changedPath: string, watchedTranscripts: string[], storyDirs: string[]): ChangeTarget;
/**
 * The bless decision state machine (D14). With no prompt wired (headless,
 * no TTY), `decide` is always false — an unattended watch never blesses.
 * An explicit `all` answer is sticky for the rest of the watch session.
 */
export declare class BlessPolicy {
    private readonly promptBless?;
    private blessAll;
    constructor(promptBless?: ((transcriptPath: string) => Promise<'y' | 'n' | 'all'>) | undefined);
    decide(transcriptPath: string): Promise<boolean>;
}
/** Host-supplied callbacks: run one transcript (all its matrix seeds), log. */
export interface WatchRunIO {
    /** Run one transcript file fresh; returns one result per matrix seed. */
    run(transcriptPath: string, bless: boolean): Promise<TranscriptResult[]>;
    log(message: string): void;
}
/**
 * Run one watch cycle over the affected transcripts. A golden-tier non-pass
 * offers bless via the policy; assertion-tier failures only report (bless is
 * a golden affordance). Returns the golden paths this cycle wrote, so the
 * watcher can suppress its own write events.
 */
export declare function runCycle(transcriptPaths: string[], io: WatchRunIO, policy: BlessPolicy, onBlessed?: (goldenPath: string) => void): Promise<{
    blessedGoldens: string[];
}>;
export interface WatchConfig {
    /** The transcript files this watch session runs. */
    transcripts: string[];
    /** Directories whose non-artifact changes rerun every transcript. */
    storyDirs: string[];
    /** Debounce window for coalescing change events (ms). */
    debounceMs?: number;
}
/**
 * Start watching. Never resolves on its own — the returned handle's `close`
 * stops the watchers (tests and Ctrl+C both go through it).
 */
export declare function startWatch(config: WatchConfig, io: WatchRunIO, policy: BlessPolicy): {
    close(): void;
};
```

### reporter

```typescript
/**
 * Transcript Test Reporter
 *
 * Formats and displays test results with colors and diffs.
 */
import { TranscriptResult, TestRunResult, CommandResult } from './types.js';
/**
 * Report options — the parameter type of the barrel's `reportCommandResult`
 * and `reportTranscript`, kept and barrel-exported for that reason
 * (ADR-340 D4).
 */
export interface ReporterOptions {
    verbose?: boolean;
    emitTraits?: boolean;
    showDiff?: boolean;
    color?: boolean;
}
/**
 * The transcript's opening lines — its path and title.
 *
 * Split out of {@link reportTranscript} so the terminal can print it BEFORE the
 * transcript runs, driven by the runner's observer, rather than after it has
 * finished. A half-second transcript printed nothing until it was over; a tree
 * or explorer run would print nothing for minutes.
 */
export declare function reportTranscriptStart(info: {
    filePath: string;
    title?: string;
}): void;
/** One command's row. The live counterpart of the per-command loop below. */
export declare function reportCommandResult(result: CommandResult, options?: ReporterOptions): void;
/**
 * The transcript's closing lines: the error banner for a transcript that never
 * ran (ADR-277 D1 — never a silent skip), or the bless/match line and summary.
 */
export declare function reportTranscriptEnd(result: TranscriptResult): void;
/**
 * Report results of running a single transcript, after the fact.
 *
 * Retained for callers that have a finished result and no observer (the bundle,
 * the tree runner, watch mode). Implemented in terms of the three live pieces
 * above, so the post-hoc and live renderings cannot drift apart — there is one
 * implementation of each line, not two.
 */
export declare function reportTranscript(result: TranscriptResult, options?: ReporterOptions): void;
/**
 * Report results of running multiple transcripts
 * Note: Individual transcripts should already be reported as they run.
 * This function only shows the aggregate summary.
 */
export declare function reportTestRun(result: TestRunResult, options?: ReporterOptions): void;
/**
 * Get exit code based on results.
 *
 * 1 when any command failed OR any transcript errored (validation/load —
 * ADR-277 D1: an errored transcript must fail the run, not slip through).
 * The `totalErrors` check tolerates legacy callers whose aggregate predates
 * the field (undefined compares false).
 */
export declare function getExitCode(result: TestRunResult): number;
/**
 * Generate a timestamp string for filenames
 */
export declare function generateTimestamp(): string;
/**
 * Write test results to a JSON file
 */
export declare function writeResultsToJson(result: TestRunResult, outputDir: string, timestamp: string): string;
/**
 * Write a human-readable report to a text file
 */
export declare function writeReportToFile(result: TestRunResult, outputDir: string, timestamp: string): string;
```

### run-event-stream

```typescript
/**
 * run-event-stream.ts — building the run-event stream as a run happens.
 *
 * Purpose: translate what the runner reports (domain facts: a transcript is
 *   starting, a command finished) into the versioned wire events a consumer
 *   decodes, and own the envelope bookkeeping — the monotonic `seq` and the
 *   `elapsedMs` clock — in one place so no producer can get them wrong.
 *   Emission is immediate: every method writes as it is called, which is what
 *   lets the IDE's Testing tab fill while the run is still going.
 * Public interface: `RunEventStream`, `ndjsonEventLine`, and the five
 * `Streamable*` result shapes its methods take — kept (ADR-340 D4) because
 * they are the parameter types of public methods; the barrel exports them.
 * The two derived shapes (ADR-356), the two claims shapes (ADR-365 D6,
 * ADR-367 D6) and the two lens shapes (ADR-408 D8) are the wire's own
 * payloads minus the envelope: `branch-tester` and devkit map their outcomes
 * onto them, this module sequences them.
 * Owner context: transcript-tester (testing tooling). The wire SHAPES are owned
 *   by `@sharpee/ide-protocol`; this module only builds and sequences them.
 *
 * @see ADR-277 D1, as amended 2026-08-06 — the record stream becomes an event
 *   stream, because records built from a completed result cannot announce a
 *   transcript before it runs.
 */
import type { RunEvent, RunMode, BudgetUse, ProgressEvent, DerivedBranchEvent, DerivedRunSummaryEvent, ClaimResultEvent, ClaimsSummaryEvent, LensFindingEvent, LensSummaryEvent, RunEventEnvelope, CommandCause } from '@sharpee/ide-protocol';
/**
 * One derived branch's outcome as the wire carries it (ADR-356 D1 to D3):
 * the `derived-branch` payload without its envelope. `branch-tester`'s
 * `streamableDerivedOutcome` produces it; the failure line is rendered there,
 * where the claim shapes live, so the wire only moves it.
 */
export type StreamableDerivedOutcome = Omit<DerivedBranchEvent, keyof RunEventEnvelope | 'type'>;
/**
 * The derived tier's report as the wire carries it (ADR-356 D5): the
 * `derived-summary` payload without its envelope, produced by
 * `branch-tester`'s `streamableDerivedSummary` from the same coverage values
 * the CLI report prints.
 */
export type StreamableDerivedSummary = Omit<DerivedRunSummaryEvent, keyof RunEventEnvelope | 'type'>;
/**
 * One claim's verdict as the wire carries it (ADR-365 D6, ADR-367 D6): the
 * `claim-result` payload without its envelope, built by `branch-tester`'s
 * `claimResultRowOf` beside the sentence both surfaces read it in.
 */
export type StreamableClaimResult = Omit<ClaimResultEvent, keyof RunEventEnvelope | 'type'>;
/** The claims tier's ratio as the wire carries it: the `claims-summary` payload without its envelope. */
export type StreamableClaimsSummary = Omit<ClaimsSummaryEvent, keyof RunEventEnvelope | 'type'>;
/**
 * One examinable-lens finding as the wire carries it (ADR-408 D8): the
 * `lens-finding` payload without its envelope, built by devkit's lens tier
 * with every span resolved.
 */
export type StreamableLensFinding = Omit<LensFindingEvent, keyof RunEventEnvelope | 'type'>;
/** The lens tier's soundness line or refusal as the wire carries it: the `lens-summary` payload without its envelope. */
export type StreamableLensSummary = Omit<LensSummaryEvent, keyof RunEventEnvelope | 'type'>;
/**
 * What the stream needs from ONE command's outcome — structurally, not by name.
 *
 * `branch-tester` carries its own copy of the result types (ADR-302 D15) and its
 * assertion grammar has since grown ADR-300's channel forms, which are
 * deliberately NOT back-ported here. Naming `./types.js`'s `CommandResult` made
 * those two copies nominally incompatible and broke the npm build for a devkit
 * that legitimately drives both harnesses. Nothing below reads an assertion, so
 * the honest parameter is the set of fields actually used.
 */
export interface StreamableCommandResult {
    /** `cardId` is the tree card the command came from (ADR-357 D9); a `.transcript` command has none. */
    command: {
        input: string;
        lineNumber: number;
        cardId?: string;
    };
    passed: boolean;
    expectedFailure: boolean;
    skipped: boolean;
    error?: string;
    actualOutput?: string;
    /**
     * The engine turn the command executed as. Optional because only harnesses
     * whose engine seam reports it (branch-tester's) can say; a result without
     * it emits an event without one, never a guess.
     */
    turn?: number;
    /**
     * The story ended during this command (R9). Same optionality reasoning as
     * `turn`: only a harness whose engine seam surfaces the `game.ended`
     * announcement can say, and a result without it emits an event without one.
     */
    ending?: 'victory' | 'defeat' | 'quit';
    /**
     * The first failed assertion's message (`Output does not contain "…"`).
     * Carried verbatim — the runner computed it, the wire only moves it.
     * Optional because only harnesses that compute it (branch-tester's) say;
     * a result without it emits an event without one.
     */
    failure?: string;
    /**
     * Why the engine refused the command (UPPS finding F-15), composed by the
     * tree walker from the turn's events and the story's Reach findings. The
     * wire only moves it. Failed results only.
     */
    cause?: CommandCause;
    /**
     * The world after this command (R3), captured under `--capture-world`.
     * Carried verbatim; structurally the wire's `WorldSnapshot`.
     */
    world?: {
        location?: {
            name: string;
            token: string;
        };
        inventory: Array<{
            name: string;
            token: string;
        }>;
    };
    /**
     * Every evaluated assertion's verdict, in authored order — the wire's
     * `AssertionOutcome[]` (run detail view, ADR-307 / David 2026-08-10).
     * The CALLER renders descriptions (assertion shapes are the harness's
     * domain); the wire only moves them.
     */
    assertionResults?: Array<{
        description: string;
        passed: boolean;
        message?: string;
    }>;
}
/** What the stream needs from a whole run's aggregate. Same reasoning. */
export interface StreamableRunResult {
    totalPassed: number;
    totalFailed: number;
    totalExpectedFailures: number;
    totalSkipped: number;
    totalErrors: number;
    totalDuration: number;
}
/** What the stream needs from ONE transcript's outcome. Same reasoning. */
export interface StreamableTranscriptResult {
    transcript: {
        filePath: string;
    };
    /** Both harnesses spell these the same; the wire narrows to them (D13). */
    status: 'passed' | 'failed' | 'error' | 'unreached';
    passed: number;
    failed: number;
    expectedFailures: number;
    skipped: number;
    duration: number;
    errorMessage?: string;
}
import type { CoverageReport } from './coverage.js';
/** Where an event goes. Called once per event, in emission order. */
export type RunEventWriter = (event: RunEvent) => void;
/**
 * Sequences and emits one run's events.
 *
 * **Invariants.** `seq` is monotonic from 0 and never reused; `elapsedMs` is
 * measured from construction, which the caller performs immediately before
 * `runStart`. Both are enforced here rather than documented for callers,
 * because a consumer that sorts by `seq` is trusting them.
 */
export declare class RunEventStream {
    private readonly write;
    private readonly now;
    private seq;
    private readonly startedAt;
    /**
     * @param write Receives each event as it is emitted.
     * @param now Injectable clock — tests pin `elapsedMs` rather than sleeping.
     */
    constructor(write: RunEventWriter, now?: () => number);
    /** The envelope every event carries. Consumes one sequence number. */
    private envelope;
    /**
     * Open the stream.
     *
     * @param mode The run model — `tree` and `explore` are not transcript lists.
     * @param transcriptCount Omit when the count is not knowable in advance,
     *   which is the explorer's normal case.
     */
    runStart(mode: RunMode, transcriptCount?: number): void;
    /**
     * Work that is not a transcript but costs real time — compile, load, the
     * whole-tree assembly ADR-302 D11 performs before anything executes.
     */
    phase(name: 'compile' | 'load' | 'assemble' | 'execute', status: 'started' | 'finished', detail?: string): void;
    /**
     * A transcript is about to run. Emitted BEFORE its first command.
     *
     * @param index 0-based position in the run's EXECUTION order — a tree node
     *   re-executed for a sibling takes a new index, since the pairing of start
     *   to end is positional, not by file.
     * @param file the unit's identity: a transcript's path, or a tree line's id.
     * @param extra `commandCount` for a real progress bar; `parent`/`replayed`
     *   for tree runs (ADR-302 parentage and D17 replay); `label` when `file`
     *   is an opaque id (ADR-355 D5).
     */
    transcriptStart(file: string, index: number, extra?: {
        /** The display name when `file` is an opaque identity (a tree line's label). */
        label?: string;
        commandCount?: number;
        parent?: string;
        replayed?: boolean;
        /** The world at this transcript's entry (R5), under `--capture-world`. */
        world?: StreamableCommandResult['world'];
    }): void;
    /**
     * One command finished.
     *
     * @param captureOutput Carry `actualOutput` on every command rather than only
     *   on failures. The default keeps a green run's stream small; replay
     *   verification needs every command's text.
     */
    commandResult(file: string, result: StreamableCommandResult, captureOutput?: boolean): void;
    /**
     * A node that never ran because an ancestor failed (ADR-302 D13).
     *
     * Its own method because there is no `TranscriptResult` behind it — nothing
     * executed. Synthesizing a fake result in the caller to reach
     * {@link transcriptEnd} would put a `status` the domain type cannot express
     * through a type that promises it can.
     */
    transcriptUnreached(file: string, blockedBy: string): void;
    /**
     * A transcript with no commands, run as a skip (phase-6 F1, David's ruling
     * 2026-08-08): the editor's designed starting state, not a defect and not
     * a block. Also has no result behind it — nothing executed.
     */
    transcriptSkipped(file: string): void;
    /**
     * A transcript that could not run at all — a parse failure, or a structural
     * tree defect (ADR-302 D11, where nothing in the tree runs). Also has no
     * result behind it, and for the same reason.
     */
    transcriptError(file: string, errorMessage: string): void;
    /** A transcript finished. */
    transcriptEnd(result: StreamableTranscriptResult): void;
    /**
     * How far along the current work is — advisory, and safe to ignore.
     * `budgets` is a list because a bounded search is bounded in several
     * dimensions at once (ADR-294: states, depth, and wall-clock).
     */
    progress(scope: ProgressEvent['scope'], done: number, extra?: {
        total?: number;
        budgets?: BudgetUse[];
    }): void;
    /** The run's coverage report (ADR-293 D15) — once per run, opt-in. */
    coverage(report: CoverageReport): void;
    /**
     * One derived rule test finished (ADR-356) — emitted as the branch
     * completes, after the tree's own events. `status` is the four-valued
     * verdict; SKIPPED and error never masquerade as failures here.
     */
    derivedBranch(outcome: StreamableDerivedOutcome): void;
    /** The derived tier's three ratios and gap lists (ADR-356 D5) — once per run. */
    derivedSummary(summary: StreamableDerivedSummary): void;
    /**
     * One claim's verdict (ADR-365 D6, ADR-367 D5/D6) — emitted after the
     * derived tier, one per declared claim. `branch-tester`'s
     * `claimResultRowOf` builds the payload; this only sequences it.
     */
    claimResult(row: StreamableClaimResult): void;
    /** The claims tier's held-over-declared ratio (ADR-365 D6) — once per run, after every `claim-result`. */
    claimsSummary(summary: StreamableClaimsSummary): void;
    /**
     * One examinable-lens finding (ADR-408 D8) — emitted after the claims
     * tier, one per folded finding. devkit's lens tier builds the payload;
     * this only sequences it.
     */
    lensFinding(row: StreamableLensFinding): void;
    /** The lens tier's soundness line or refusal (ADR-408 D8) — once per run, after every `lens-finding`. */
    lensSummary(summary: StreamableLensSummary): void;
    /**
     * Close the stream.
     *
     * @param totalUnreached Transcripts that never ran because an ancestor
     *   failed. Always 0 for a flat or chained run — only a tree blocks.
     */
    runEnd(run: StreamableRunResult, exitCode: number, totalUnreached?: number): void;
}
/** Serialize one event as an NDJSON line, terminator included. */
export declare function ndjsonEventLine(event: RunEvent): string;
```

### aggregate

```typescript
/**
 * aggregate.ts — run-level aggregation and the `test --json` NDJSON record
 * builders (ADR-277 D1).
 *
 * Purpose: the ONE shared aggregation over TranscriptResults (replacing the
 *   per-caller inline reduces) and the pure builders that turn results into
 *   `@sharpee/ide-protocol` test-result records. Builders, not a buffered
 *   serializer: the emitting CLI writes `run-start` before the loop, each
 *   transcript's records as it completes, and `run-end` last — so the stream
 *   is live (D1's streaming ruling) while the record shapes live once in the
 *   contract.
 * Public interface: aggregateTestRun, runStartRecord, transcriptRecords,
 *   runEndRecord, ndjsonLine.
 * Owner context: @sharpee/transcript-tester. The ide-protocol import is
 *   TYPE-ONLY (ADR-277 D1, review finding 2) — ide-protocol re-exports the
 *   Chord Story IR wholesale, and this package must not gain a runtime edge
 *   to it; builders construct plain literals shaped by the imported types.
 */
import type { CoverageRecord, RunEndRecord, RunStartRecord, TestResultRecord } from '@sharpee/ide-protocol';
import type { TestRunResult, TranscriptResult } from './types.js';
import type { CoverageReport } from './coverage.js';
/**
 * Aggregate per-transcript results into a run result — the one shared
 * reduce (ADR-277 D1 Consequences).
 *
 * @param transcripts Results in run order, including error-status entries.
 * @returns Totals over every entry; `totalErrors` counts `status: 'error'`.
 */
export declare function aggregateTestRun(transcripts: TranscriptResult[]): TestRunResult;
/**
 * Build the stream's opening record.
 *
 * @param mode `'chain'` when state persists across transcripts (D3).
 * @param transcriptCount Number of transcripts about to run.
 */
export declare function runStartRecord(mode: 'tests' | 'chain', transcriptCount: number): RunStartRecord;
/**
 * Build one finished transcript's records: `transcript-start`, one
 * `command-result` per executed command (with its 1-based `.transcript`
 * source line for click-through), and the closing `transcript-end` whose
 * `status: 'error'` carries `errorMessage` (never a silent skip). A FAILED
 * command result also carries `actualOutput` — what the story really printed
 * (ADR-282 D2), which the IDE's failure view shows against the blessed text.
 *
 * With `captureOutput` (ADR-299's replay capture — `--capture-output`),
 * `actualOutput` rides EVERY executed command result instead: the transcript
 * interpreter exposing what each command printed, pass/fail irrelevant. The
 * default stays failures-only so a green chain run's stream stays small.
 *
 * @param result The transcript's result — including error-status results
 *   that never ran (zero commands).
 * @param index 0-based position in the run order.
 * @param options `captureOutput` — carry `actualOutput` on every command.
 */
export declare function transcriptRecords(result: TranscriptResult, index: number, options?: {
    captureOutput?: boolean;
}): TestResultRecord[];
/**
 * Build the run's coverage record (ADR-293 D15 / ADR-294 D13). Emitted once
 * per run, before `run-end`, only when the caller opted in (`--coverage`) —
 * coverage aggregates across a chain, never per transcript.
 *
 * @param report The tracker's report (`CoverageTracker.buildReport`).
 */
export declare function coverageRecord(report: CoverageReport): CoverageRecord;
/**
 * Build the stream's closing record.
 *
 * @param run The aggregated run result.
 * @param exitCode The exit code the CLI is about to return.
 */
export declare function runEndRecord(run: TestRunResult, exitCode: number): RunEndRecord;
/** Serialize one record as an NDJSON line (single line, trailing newline). */
export declare function ndjsonLine(record: TestResultRecord): string;
```

### coverage

```typescript
/**
 * coverage.ts — outcome-class coverage over the trace stream (ADR-293 D15).
 *
 * Purpose: accumulate per-point firings from the engine's `system.draw` trace
 *   events across one run (a `--chain` run is ONE session and produces ONE
 *   report — D15's aggregation ruling), then cross the process-global catalog
 *   (`getRegisteredPoints()`) against what fired: `catalog − fired` needs no
 *   static scan because declaration is the capability to draw (D2).
 * Public interface: `CoverageTracker`, `CoverageReport` (re-exported
 *   ide-protocol shapes), `formatCoverageSummary`, `formatCoverageBreakdown`.
 * Owner context: @sharpee/transcript-tester. The ide-protocol import is
 *   TYPE-ONLY (ADR-277 D1's standing rule for this package).
 */
import type { CoveragePoint } from '@sharpee/ide-protocol';
/** The report payload — the {@link CoverageRecord} minus its wire framing. */
export interface CoverageReport {
    /** Every declared point in scope, sorted by name. */
    points: CoveragePoint[];
    /** Count of points with `fired > 0`. */
    pointsFired: number;
    /** Count of points never fired (`catalog − fired`, D2). */
    pointsNeverFired: number;
    /** Total declared classes never observed, across all points. */
    classesUnobserved: number;
}
/** The slice of a trace record coverage consumes (core's `IRandomTraceData`). */
interface TraceLike {
    point: string;
    cls?: string;
}
/**
 * Accumulates firings across a run. One tracker per run — the CLI creates it
 * before the transcript loop and reads the report after, so a chain's members
 * all land in one report (D15).
 */
export declare class CoverageTracker {
    private firings;
    /** Record one firing (drawn or forced — D8 reports class coverage). */
    record(trace: TraceLike): void;
    /**
     * Collect every `system.draw` trace event from a command's event batch —
     * the shape the engine re-emits trace records in (`type: 'system.draw'`,
     * `data: IRandomTraceData`). Non-trace events are ignored.
     */
    collectFrom(events?: Array<{
        type: string;
        data?: unknown;
    }>): void;
    /**
     * Cross the catalog against the accumulated firings (D15): every declared
     * point in scope, its firing count, and — for choice points — observed and
     * unobserved classes.
     *
     * @param prefixes - keep only points whose first dotted segment is listed
     *   (the D2/A1 multi-story filter; also what isolates a report from other
     *   test files' catalog entries, since the catalog is process-global).
     *   Omit to report the whole catalog — correct in a single-story CLI run.
     */
    buildReport(prefixes?: readonly string[]): CoverageReport;
}
/**
 * The one-line end-of-run summary D15 rules always prints — the never-fired
 * count is worthless if it has to be asked for.
 */
export declare function formatCoverageSummary(report: CoverageReport): string;
/**
 * The full per-point breakdown (D15's `--output-dir` / `--coverage` surface):
 * one line per point — firing count, then unobserved classes for choice
 * points or a plain-draw marker.
 */
export declare function formatCoverageBreakdown(report: CoverageReport): string;
export {};
```

### search

```typescript
/**
 * search.ts — first-firing outcome search with a measured budget (ADR-293 D12).
 *
 * Purpose: find a point-seed override (D11) under which a target point's first
 *   *drawn* firing produces a desired class, by forking the engine's real save
 *   state per candidate — never a subprocess (ruled Decision 5(a)), never a
 *   model of the engine (D12: "search executes the real engine").
 * Mechanics: the tool varies the TARGET POINT'S OWN STREAM, not the master
 *   seed — master-seed variation changes every stream and with it the firing
 *   schedule, which is exactly the degradation D12 warns about. A base pass
 *   replays the driver transcript's commands to locate the first drawn firing
 *   and capture the engine save just before its turn; each try restores that
 *   save, applies the candidate override, re-executes the one firing turn,
 *   and reads the trace. Force-prefix composition (D12) falls out of
 *   zero-draw forcing: a forced prefix never materializes the target stream,
 *   so the candidate override governs the first drawn firing. Limitation: a
 *   force prefix must complete in turns BEFORE the searched firing's turn —
 *   occurrence counters are session state and are not rolled back by restore.
 * Budget: 10 × declared class count by default (uniform prior — D12's ~10×
 *   inverse probability with p ≈ 1/classCount), caller-overridable per use;
 *   measured per use, never declared on the point.
 * Public interface: `searchOutcome`, `SearchTarget`, `SearchResult`; the
 *   in-memory save fork `captureSave` / `restoreSave` over a
 *   `SaveForkPlatform` (with `SaveForkHooks`), shared with the golden
 *   runner and with branch-tester's tree walker, derived runner and claims
 *   walk (ADR-340 D3: one owner, never a copy; ADR-365 D10). A fork leaves
 *   the engine's save and restore hooks as it found them.
 * Owner context: @sharpee/transcript-tester (testing tooling).
 */
import { type ISaveData, type RandomForceSpec } from '@sharpee/core';
import type { Transcript } from './types.js';
/** The searched-for outcome: a declared point and one of its declared classes. */
export interface SearchTarget {
    point: string;
    cls: string;
}
/** Outcome of one search run (D12: tries-spent on success, named exhaustion on failure). */
export interface SearchResult {
    found: boolean;
    /** Attempts consumed, including the base pass as try 1. */
    tries: number;
    /** The budget the search ran under. */
    budget: number;
    /** The session's master seed — half of the reproducible artifact. */
    masterSeed: number;
    /**
     * On success: the `point-seed:` override that reproduces the outcome —
     * absent when the base pass already drew the target class naturally (the
     * natural derivation needs no override).
     */
    pointSeed?: number;
    /** 0-based index of the driver command whose turn fires the point. */
    firingCommandIndex?: number;
    /** On failure: why — 'budget-exhausted', 'never-fires', or a validation message. */
    reason?: string;
}
/** The two client hooks a save fork borrows for one step and hands back. */
export interface SaveForkHooks {
    onSaveRequested?: (data: ISaveData) => Promise<void>;
    onRestoreRequested?: () => Promise<ISaveData | null>;
}
/**
 * The engine slice an in-memory save fork needs: the hook registration the
 * platform routes `save`/`restore` through, and a read of the hooks held
 * now, so the fork can hand them back. The real `GameEngine` satisfies it
 * structurally.
 */
export interface SaveForkPlatform {
    /** Merges: a named hook replaces the one of that name; naming it `undefined` removes it. */
    registerSaveRestoreHooks(hooks: SaveForkHooks): void;
    /**
     * The hooks registered now. A platform without this read is taken to hold
     * none, so a fork on it ends with both hooks removed.
     */
    getSaveRestoreHooks?(): SaveForkHooks | undefined;
    save(): Promise<boolean>;
    restore(): Promise<boolean>;
}
/** The engine-wrapper slice the search drives (same shape the runner uses). */
interface SearchEngine {
    executeCommand(input: string): Promise<string> | string;
    /** See `GameEngine.openingPending` (command-core). */
    openingPending?: boolean;
    /** See `GameEngine.runOpening` (command-core). */
    runOpening?(): Promise<string>;
    lastEvents?: Array<{
        type: string;
        data?: unknown;
    }>;
    engine?: SaveForkPlatform & {
        getMasterSeed?(): number;
        getRandomService?(): {
            loadForces(specs: readonly RandomForceSpec[]): void;
            clearForces(): void;
            setPointSeedOverrides(overrides: Readonly<Record<string, number>>): void;
        };
        setRandomTraceEnabled?(enabled: boolean): void;
    };
}
/**
 * Search the target point's stream for a candidate start under which its
 * first drawn firing produces `target.cls`, driving the world with the
 * transcript's commands.
 *
 * The driver transcript's own `forces:`/`point-seed:` instruments are
 * honored (D12's force-prefix-then-search-last composition); the candidate
 * override wins over a transcript `point-seed:` on the target itself.
 *
 * @param transcript - the parsed driver transcript (its commands walk the
 *   world to the firing; assertions and goldens are ignored)
 * @param engine - the loaded game (the REAL engine — D12)
 * @param target - point name and desired declared class
 * @param options - `budget` overrides the 10 × class-count default
 * @returns the search result; validation problems return `found: false` with
 *   a named `reason`, never a throw
 */
export declare function searchOutcome(transcript: Transcript, engine: SearchEngine, target: SearchTarget, options?: {
    budget?: number;
}): Promise<SearchResult>;
/**
 * Capture the engine's current save payload in memory (the runner's D18
 * pattern). The payload is opaque: it is only ever handed back to
 * {@link restoreSave} on the same engine. The engine's save and restore
 * hooks are left as they were found.
 *
 * @param platform the engine to fork
 * @returns the save payload, or null when the engine refused to save
 */
export declare function captureSave(platform: SaveForkPlatform): Promise<ISaveData | null>;
/**
 * Restore the engine from an in-memory save payload taken by
 * {@link captureSave}. Entity INSTANCES are replaced by a restore; ids
 * survive, so a caller holding an entity resolves it through the world again.
 * The engine's save and restore hooks are left as they were found.
 *
 * @param platform the engine to restore
 * @param payload a payload from `captureSave` on the same engine
 * @returns whether the engine accepted the restore
 */
export declare function restoreSave(platform: SaveForkPlatform, payload: ISaveData | null): Promise<boolean>;
export {};
```

### trait-formatter

```typescript
/**
 * Trait-to-prose formatter.
 *
 * Converts raw trait snapshots into human-readable summaries.
 * Each trait type has a dedicated template; unknown traits fall back to compact JSON.
 *
 * Public interface: formatEntityTraits(), formatTraitProse()
 * Owner context: transcript-tester display layer
 */
import { EntityTraitSnapshot } from './types.js';
/**
 * Format all entity trait snapshots as prose lines for CLI display.
 * Returns an array of formatted lines (no leading whitespace — caller indents).
 */
export declare function formatEntityTraitLines(snapshots: EntityTraitSnapshot[]): string[];
/**
 * Format a single trait's properties as a prose string.
 *
 * @param traitType the trait's type
 * @param props its fields
 * @param unvisited for a room, whether the player has yet to be in it
 * @returns one line
 */
export declare function formatTraitProse(traitType: string, props: Record<string, any>, unvisited?: boolean): string;
```

### story-loader

```typescript
/**
 * Story Loader — thin facade over @sharpee/bootstrap (ADR-180).
 *
 * Story loading/assembly now lives in @sharpee/bootstrap — the single loader
 * shared by transcript-tester, the CLI bundle, and devkit. This module keeps
 * the historical export surface (loadStory / createTestableGame / TestableGame /
 * findTranscripts) and threads the optional `entry:` sub-entry through.
 *
 * Owner context: transcript-tester (test harness).
 */
import { type LoadedGame } from '@sharpee/bootstrap';
import type { Story } from '@sharpee/engine';
/** A loaded, runnable game — now provided by @sharpee/bootstrap. */
export type TestableGame = LoadedGame;
/**
 * Load a story from a path (entry-aware) and create a testable game instance.
 *
 * @param storyPath story directory (resolved against cwd if relative)
 * @param entry     optional story sub-entry from the transcript `entry:` header
 * @param seed      optional master seed from the transcript `seed:` header
 *   (ADR-293 D1) — the runner verifies the session seed against the pin, it
 *   never sets it, so the host must seed the engine at assembly
 * @param channels  optional declared capture channels (ADR-294 D15)
 * @param presence  optional presence presentation from the transcript
 *   `presence:` header (ADR-328 D3); absent → the platform default
 */
export declare function loadStory(storyPath: string, entry?: string, seed?: number, channels?: string[], presence?: 'default' | 'omniscient'): Promise<TestableGame>;
/**
 * Assemble a testable game from an already-loaded story instance.
 */
export declare function createTestableGame(story: Story): TestableGame;
/**
 * Find all transcript files in a directory.
 */
export declare function findTranscripts(dir: string, pattern?: string): string[];
```
