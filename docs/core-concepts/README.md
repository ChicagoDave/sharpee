# Sharpee Core Concepts Quick Reference

## Overview
Sharpee is an interactive fiction (IF) engine that uses a trait-based entity system, event-driven architecture, and a four-phase action pattern (validate/execute/report/blocked) for handling player commands.

Authors write stories in **Chord**, Sharpee's story language (`.story` files), which compiles to a Story IR that the platform interprets. Stories can also be written directly in TypeScript against the same packages.

### Where the work is

**The platform is now secondary to the Chord language and the IDE.** The engine, world model, stdlib, and the rest of `packages/` are the mature layer underneath; the active product is Chord — what an author actually writes — and Chord Ava, the desktop app for macOS, Windows and Linux where they write it.

Secondary does not mean subordinate. **Sharpee and Chord need to align as elegantly as possible**, and that is a two-sided obligation: a platform concept that Chord cannot express cleanly is as much a platform problem as a language one, and the fix belongs on whichever side makes the seam simpler. The recurring failure is a capability that exists in the engine with no natural way to say it in a `.story` file — a channel whose value is a record while `define channel` can only describe a scalar, say — which leaves authors reaching around the language for something the platform already does.

So the test for a `packages/` change is not "did Chord ask for this." It is whether the change makes the platform and the language fit together more elegantly than they did before. A change that does neither — that serves the platform's own internal tidiness while the seam stays where it was — is a change to question rather than a detail to sort out later.

### Chord has no default clauses

David has settled this, and it is not to be asked again (ADR-423 D2). It is a rule of the language's design. The compiler enforces it from Phase 5 of `docs/work/reduced-chord-syntax/plan.md`.

- **Every clause beside another has its own `while`, the last one too.** Two clauses in one block are beside each other when one command can fit both. A general clause and one that names a thing are such a pair, in any order: `showing` beside `showing the tobacco tin`. So are two topic rows on one subject, two answers and two greetings.
- **They are read from the top, and the first that holds answers.** When none holds, the platform or the action answers.
- **A clause that stands alone needs no `while`.** It means every time.
- **The words `then`, `otherwise` and `else` are not proposed for any new form.**
- **The one place for a stock reply is `default responses`**, on a story's own action or on a person.

Do not propose a clause that means "the rest of the time", even where the rule leaves something an author cannot say. Name the limit and go on.

### Before you build anything

A build, a test run, a commit, and a publish each have prerequisites that announce
themselves only as `ENOENT`, `exit 127`, an unresolvable module, or a silent no-op that
returns zero. They are listed with their checks — and with the record of every session
they have cost — in [`prerequisites.md`](./prerequisites.md), beside this file. Read it
before the first build on a machine, a clone, or a platform that has not done this work
before.

## The Packages

Twenty-nine packages under `packages/`. Grouped by what they are for, not by dependency order.

### Contracts and types

**`@sharpee/core`** — Foundation data structures everything else builds on: the event system (`ISemanticEvent`, the `EventDataRegistry` other packages merge into), IFID utilities, story metadata, shared types. Every package depends on it; it depends on none of them.

**`@sharpee/if-domain`** — The shared domain contracts: domain events, the `Parser` interface, `LanguageProvider`, and the types engine, stdlib, and parsers all agree on. Pure types, so it sits under Node and browser packages alike without dragging a runtime along.

**`@sharpee/if-services`** — Runtime *service* interfaces that need access to the world model, deliberately separated from `if-domain`'s pure domain types. `IPerceptionService` lives here: the interface the engine accepts and stdlib implements.

**`@sharpee/text-blocks`** — Structured text output: the interfaces (`ITextBlock`, `IDecoration`) and type guards for the shape the engine's prose pipeline produces and every client consumes, and the small code that belongs with that shape (ADR-414): the one bracket reader (`readBrackets`), the platform's default list of bracket names, the check of a story's own list (`checkBrowserClassNames`), and the one rule for prose read as plain text (`extractPlainText`). It depends on nothing, so the engine, a browser bundle and the Chord compiler all import it.

**`@sharpee/media`** — Audio and media type definitions (ADR-138), types-only beyond `@sharpee/core`. Importing it activates TypeScript declaration merging so audio event keys join core's `EventDataRegistry`.

**`@sharpee/ide-protocol`** — Wire types for the IDE's project-introspection manifest (ADR-184), the single source of truth shared by the `--introspect` CLI emitter and the Play-panel bridge. Types only, so the Node emitter and the browser bridge both import it cleanly.

**`@sharpee/story-runtime-baseline`** — The manifest (ADR-178) declaring the canonical set of packages a `.sharpee` story bundle may import. A host installs the baseline transitively from it and the story build validates bundles against it; bumping it is an amendment to ADR-178.

### World and engine

**`@sharpee/world-model`** — Entities, traits, and behaviors: the world's state and the rules for changing it. Behaviors own every mutation, and the capability registry (ADR-090) lives here, letting a trait claim action ids and supply its own validate/execute/report/blocked.

**`@sharpee/engine`** — The runtime: turn cycle, command execution, event dispatch, save/restore, and the prose pipeline that turns turn-end events into `ITextBlock[]`. `GameEngine` takes `{ world, parser, language, perceptionService?, config? }` — no player: the role holder comes from the story at `installStory()` (ADR-344 D6) — and owns the master seed every random stream derives from (ADR-293).

**`@sharpee/event-processor`** — Runs each turn's semantic events past the world's validators, records them, and hands them to the handlers registered for their type: a story's own, the world-level handlers the engine wires in, and event chains. Handlers return effects, which its effects system (ADR-075) applies. It registers no handlers of its own and writes no state for a standard action: a behavior does that in the action's execute phase, and the event is the record.

**`@sharpee/stdlib`** — The standard actions (taking, going, opening, and the rest) written in the four-phase pattern, plus scope resolution, command validation, capability schemas, and the `PerceptionService` implementation. Each action is a directory of six files rather than a single module.

**`@sharpee/plugins`** — The contracts for turn-cycle extensibility: `TurnPlugin`, `TurnPluginContext`, `PluginRegistry`. It also carries the banded-scalar crossing engine (ADR-262) for narrating threshold crossings. The NPC turn phase is not a plugin package: the engine owns it (ADR-328 D5) — `GameEngine.getNpcService()` is where a story registers `NpcBehavior`s, and every act a behavior chooses runs the real standard action as that NPC through the same execution entry the player's commands take. The decision layer (`NpcBehavior`, `NpcContext.act`/`narrate`, the standard behaviors) lives in `@sharpee/stdlib`'s `npc/`.

**`@sharpee/plugin-scheduler`** — Daemons and fuses (ADR-071, ADR-120), the recurring and delayed events a story schedules, plus its own seeded random source.

**`@sharpee/plugin-state-machine`** — Declarative puzzle and narrative orchestration (ADR-119, ADR-120): states, guards, and effects, with a guard evaluator and an effect executor.

### Language

**`@sharpee/parser-en-us`** — Turns typed English into structured commands; `EnglishParser` implements `if-domain`'s `Parser` interface. Grammar patterns (ADR-087) live here, and stories extend them rather than forking the parser.

**`@sharpee/lang-en-us`** — All user-facing English: vocabulary, message templates, action patterns and messages, NPC messages, formatting and lemmatization. If a player can read it, the text belongs here and not in an action.

### Chord — the story language

**`@sharpee/chord`** — The Chord compiler (ADR-210): lexer, indentation-aware parser, semantic analysis, Story IR wire types, and diagnostics carrying source spans. It is deliberately browser-safe and must never depend on platform-runtime packages.

**`@sharpee/story-loader`** — The Story IR interpreter (ADR-210): constructs a generic `Story` from compiled IR, covering world building, phrase registration, custom vocabulary, endings, event rules, expression evaluation, and seeded RNG. Language-neutral by design — it consumes IR, never Chord syntax.

### Authoring conveniences

**`@sharpee/helpers`** — Fluent entity builders for authors (ADR-140); `createHelpers(world)` returns builders bound to that world. Author-facing only: ADR-237 D1 forbids any platform package from depending on it.

**`@sharpee/queries`** — A LINQ-style chainable query API over entities (ADR-150). Importing it augments `WorldModel` with entry points like `w.rooms` and `w.contents()` — the augmentation is on the concrete class, not the `IWorldModel` interface.

**`@sharpee/character`** — A fluent builder for NPCs with rich internal state (ADR-141). Authors describe a character in words and the builder compiles that to trait data `CharacterModelTrait` consumes at runtime.

### Channels and clients

**`@sharpee/channel-service`** — The channel-I/O wire producer (ADR-163), the universal surface carrying every story→UI signal: prose, status, media, layout. It runs in-process wherever the engine runs — Node CLI, browser clients, Chord Ava's Play and Tests tabs. The full guide — the three packets, channel modes and emit policy, the shipped inventory, why the prose is seven channels, and how a story declares its own — is [`channel-io.md`](./channel-io.md), beside this file.

**`@sharpee/platform-browser`** — Browser client infrastructure: `BrowserClient`, a renderer per channel, and managers for save/restore, themes, menus, dialogs, input, and display. Framework-free, with `lz-string` as its only runtime dependency.

**`@sharpee/bridge`** and **`@sharpee/runtime`** — RETIRED 2026-11-08 (ADR-393), archived at `packages/_archive/bridge` and `packages/_archive/runtime`. The stdio-subprocess (ADR-135) and iframe-postMessage engine transports, built in March 2026 for Lantern, a private authoring tool that is dead. Neither was ever published, bundled, tested, or imported in-repo; the IDE heads run the engine in-process in the web panes, and a Node host goes through `@sharpee/bootstrap`. The umbrella's `runtime-surface` subpath existed only for them and went with them. ADR-135 stands as written.

**`@sharpee/interpreter`** — RETIRED 2026-08-13, archived at `packages/_archive/interpreter`. The legacy Tauri story runner; ADR-180 had already dropped it from the build. The `zifmia` name it carried is retired with it — the multi-user product is archived at `tools/_archive/zifmia`. The ADRs that decided all of this stay as written; only the live docs moved on.

### Build, test, and tooling

**`@sharpee/bootstrap`** — The single story-loading implementation: resolves a story module (entry-aware) and assembles engine, world, player, parser, language, and perception, wired to the channel-packet output path. transcript-tester, the CLI bundle, and devkit all call it rather than hand-copying the wiring (ADR-180).

**`@sharpee/devkit`** — The `sharpee` author CLI (ADR-180, ADR-187): scaffold, build, test, verify, compose, and introspect an author's own story project. In-repo platform builds deliberately use a separate tool, `repokit`.

**`@sharpee/transcript-tester`** — Transcript-based testing: the `.transcript` parser and its matched canonical serializer, the runner, golden recordings, coverage, outcome search, and watch mode. It owns the transcript grammar, so parser and serializer ship as a pair pinned by their own tests. The full guide — syntax, assertions, directives, CLI flags — is [`transcript-testing.md`](./transcript-testing.md), beside this file.

**`@sharpee/branch-tester`** — The tree-document testing runtime (ADR-307). One test tree per story, stored as the directory `<story-id>.tests/`: a `manifest.json` holding the version, story and pinned seed, plus one file per run of cards between fork points, each named by its stable id (ADR-355). The walker replays it against a real engine and owns the shared assertion machinery — channel claims, policy synthesis — that both the walker and Chord Ava's Tests tab consume. Distinct from `transcript-tester`, which owns the `.transcript` grammar for Sharpee's own hand-authored suites; the Chord/IDE world uses this one.

**`@sharpee/sharpee`** — The umbrella package aggregating the others for consumption. It deliberately does not re-export everything (ADR-178); the baseline sub-packages remain the import contract.

**`@sharpee/map-editor`** — A visual map and region editor for stories, and the one package that is not a library: an Electron application with a React and Vite front end.

## The Command Lines

Three different things carry the name `sharpee` or sit next to it, and confusing them wastes real time. They are split by audience (ADR-180, ADR-187).

**`./sharpee` — the author tool.** A repo-local bash shim over `packages/devkit/dist/cli.js`, the published `@sharpee/devkit` engine. It builds, tests, verifies, and scaffolds *an author's own story project*, project-relative, and it is what an outside author installs. In-repo it is only a wrapper; a globally installed `sharpee` command is ADR-180 Phase U2. Passing a workspace story to `./sharpee build` redirects to `./repokit`, because building the platform is not devkit's job.

**`./repokit` — the in-repo platform build.** A repo-local shim over `tools/repokit/dist/cli.js` (`@sharpee/repokit`), which lives in `tools/`, not `packages/`, and is never published. It is devkit's platform-side counterpart: it builds the platform packages, the CLI bundle, `verify`, `test:npm`, and the in-repo example stories, so `./repokit build dungeo` is the command for all platform and story work in this repository. Use `--skip <pkg>` to resume a build rather than rebuilding the tree.

**`dist/cli/sharpee.js` — the platform bundle.** The esbuild output produced by `./repokit build`, and the thing to run for transcript testing and interactive play: `--test`, `--chain`, `--play`, `--exec`. It loads in roughly 170ms against about five seconds for the equivalent package-by-package path, which is why it is the required entry point for all in-repo transcript testing. It is a testing and development surface, not an authoring product.

The short version: **`./sharpee` is for authors, `./repokit` builds the platform, and `dist/cli/sharpee.js` runs the tests.**

## Build outputs: `dist/` and `dist-esm/`

Every platform package builds twice, into two directories that differ by **module format**,
not by audience. Both are published and both are used in-repo (`packages/engine/package.json`
is representative):

| Directory | Format | Who points at it |
| --- | --- | --- |
| `dist/` | CommonJS, **plus the `.d.ts` declarations for both formats** | `main`, `types`, `exports["."].require`, `exports["."].types` |
| `dist-esm/` | ESM | `module`, `exports["."].import` |

`files` lists both — `["dist", "dist-esm"]` — so the npm tarball carries both. In-repo, the
CLI bundle and every `require` path resolve through `dist/`, while **browser bundling resolves
`@sharpee/*` through the `import` condition and therefore needs `dist-esm/`**: a package
missing it breaks `./repokit build --browser` with "Could not resolve", and a package that
*promises* `exports["."].import` without building it fails `tsf validate --publish` — which
is what broke the 5.1.0 publish dry run for `@sharpee/character`.

How they are produced: `tsf build` compiles each project's `tsconfig.json` into `dist/`;
`./repokit build` then runs **one whole-tree** `tsf build --target esm` pass for `dist-esm/`
(not a per-package loop — that was the defect that skipped four packages with no
`tsconfig.esm.json`) and writes a `{"type":"module"}` marker into each `dist-esm/`, because
the package root is CJS and without the marker Node reparses every ESM file and sprays
`MODULE_TYPELESS_PACKAGE_JSON` warnings onto stderr.

**There is no `dist-npm`.** Eighteen `dist-npm -> dist` symlinks were committed by accident
on 2026-04-24 with the since-retired multiuser-server work ("also includes: dist-npm build
artifacts") and untracked on 2026-09-12. Nothing ever read them; the only reference in the
repository was a scanner's skip-list. If you see one, it is a leftover, not a target.

## Publishing to npm

**Publishing is not a local command.** Running `tsf publish` from a workstation fails with `npm error code EOTP`. The npm account requires two-factor authentication to publish, and npm does that through a browser handshake — it prints a `https://www.npmjs.com/auth/cli/…` URL and waits for approval — so it needs an interactive terminal, which `tsf publish` shelling out once per package across 34 packages is not. There is no token to fix in `~/.npmrc` and no `--otp` code to pass; neither is the route.

**The release path is the `Publish to npm` GitHub Actions workflow** (`.github/workflows/publish-npm.yml`), dispatched by hand. It authenticates by OIDC trusted publishing (`id-token: write`), so no npm credential exists anywhere in the repository or the runner. The `dry_run` input defaults to `true`, which packs and validates without publishing:

```bash
gh workflow run publish-npm.yml --ref main -f dry_run=true    # pack and validate only
gh workflow run publish-npm.yml --ref main -f dry_run=false   # the real publish
gh run list --workflow=publish-npm.yml --limit 1              # watch it
```

**Versions must be committed before dispatch.** The workflow stamps versions with `./repokit build --no-genai` and then runs `git diff --exit-code`, so if stamping changes a tracked file the run fails rather than shipping a version the repository does not record. It uses the repokit build specifically because `pnpm run build` is `turbo run build` and does not stamp — that gap is how `@sharpee/stdlib@3.6.0` once shipped a stale `ENGINE_VERSION`.

**`tsf publish --changed` carries no `--tag`, so everything lands on `latest`.** That is the channel every published release has used. `--changed` also means only packages whose version is ahead of the registry ship, which makes a re-dispatch after a partial failure safe: it resumes where the last run stopped instead of erroring on conflicts.

**A dry run fails when no version has moved.** With every package already on the registry at the repository's version, `tsf publish --changed --dry-run` has nothing to pack: it prints `No publishable packages found` and exits 1, so the run ends red at "Publish (dry run)" although the build and validate steps passed. That happened on 2026-12-21 (run 50955187172), with repository and registry both at 5.8.2. Dropping `--changed` does not get around it, because `npm publish --dry-run` refuses a version that is already published ("You cannot publish over the previously published versions"). So the publish step can only be tried after a version cut is committed, and a dry run dispatched before the cut checks the build and validate steps only.

**`./repokit verify` is the local pre-flight, not the publish.** It runs `tsf build --npm` plus a publish dry-run and answers "would this pack and validate," which is worth knowing before spending three or four minutes of CI (the dry run of 5.8.3 took 3m33s on TSF 2.0.0; runs before it took seven to eleven minutes). Note that its dry-run passes `--tag beta`; that is a verification detail with no bearing on the release channel, and reading it as one has cost a session before.

### First publish of a new package

**A brand-new package cannot ride a CI release until it has been published once by hand.** Trusted publishing is configured per package at `npmjs.com/package/<name>/access`, and that page only exists for a package that already exists — so under OIDC the first publish of a new package fails with:

```
npm error code E404
npm error 404 Not Found - PUT https://registry.npmjs.org/@sharpee%2f<name>
```

**No dry run catches this.** A dry run never issues the `PUT`, so a never-published package packs, validates, and reports `+ @sharpee/<name>@x.y.z` locally, then fails only against the live registry. `./repokit verify` being green says nothing about it.

**Worse, it fails mid-release.** `tsf publish` runs in dependency order and stops on the first error, so an unbootstrapped package strands every package behind it while the ones ahead of it are already live. That is how 4.5.0 shipped 28 of 33 packages and left `@sharpee/sharpee` resolving to the previous version.

The one-time bootstrap, done **before** the package is first included in a release:

1. **Stage the artifact** — `./repokit verify` (or `pnpm exec tsf build --npm`) writes it to `~/.tsf-publish/sharpee/<name>/`, with `workspace:*` dependencies rewritten to real version ranges.

2. **Publish it once by hand, from a real interactive terminal:**
   ```bash
   npm publish ~/.tsf-publish/sharpee/<name> --access public --tag latest
   ```
   `npm publish` packs the directory. There is no `--otp` code to pass — npm prints a `https://www.npmjs.com/auth/cli/…` URL, waits, and continues once you approve it in the browser. **This step needs a TTY**: run from a script, a tool call, or CI, npm cannot wait on that round-trip and exits `EOTP` immediately, which looks like a credential problem and is not one.

3. **Register its trusted publisher** at `npmjs.com/package/@sharpee/<name>/access` → Trusted Publisher → GitHub Actions:

   | Field | Value |
   | --- | --- |
   | Organization or user | `ChicagoDave` |
   | Repository | `sharpee` |
   | Workflow filename | `publish-npm.yml` |
   | Environment name | *(leave empty)* |
   | Allowed actions | `npm publish` |

   All fields are case-sensitive and must match exactly; mistakes surface at publish time, not at setup time.

4. **Tick it off** in the `npm-ci.md` Part C checklist, so the next person can tell registered from merely-published.

5. **Re-dispatch the workflow.** `--changed` republishes nothing and ships only what is behind the registry.

**Expect the registry to 404 the package for a few minutes afterward.** `npm view @sharpee/<name>` reads the CDN packument, which lags a first publish; `npm access get status @sharpee/<name>` reads the auth layer and answers immediately. A `public` there means the publish landed regardless of what `npm view` says.

This is a **seventh registration point** for a new publishable package, on top of the six in the workspace config, and the only one that lives outside the repository. It was learned from the **4.5.0 release**, which broke on exactly this: a package with no publish history has no npm settings page, so it cannot be configured as a trusted publisher and cannot ride a CI release until it has been published once by hand. Any package added to the workspace from now on needs that bootstrap first.

## Entity System

### Entity Creation
Entities are the fundamental building blocks representing everything in the game world.

```typescript
// Entity creation
const entity = world.createEntity(displayName: string, type?: string, opts?: { defaultTraits?: boolean })
```

**Default traits by type (ADR-189):** `createEntity` consults a default-trait
registry and gives the entity the traits its type implies. Today the only mapping is
`scenery` → `SceneryTrait`, so an `EntityType.SCENERY` entity is non-takeable by
construction (no separate `SceneryTrait` add needed). Pass `{ defaultTraits: false }`
to skip this. To configure a defaulted trait, just `add()` your own afterward; `add()`
is replace-on-same-type, so the later one wins. See ADR-189.

**Key Properties:**
- `id`: Unique identifier (auto-generated)
- `type`: Entity type (room, item, actor, etc.)
- `attributes`: Key-value pairs for entity data
- `relationships`: Entity relationships (e.g., parent-child)
- `traits`: Map of trait instances
- `on`: Event handlers for custom logic

**Location:** `/packages/world-model/src/entities/if-entity.ts`

### Entity Types
Common entity types with auto-generated ID prefixes:
- `room` (r_) - Game locations
- `door` (d_) - Connections between rooms
- `item` (i_) - Portable objects
- `actor` (a_) - NPCs and player
- `container` (c_) - Objects that can hold other objects
- `supporter` (s_) - Objects that can support other objects
- `scenery` (y_) - Fixed decorative objects

## Trait System

Traits add behaviors and properties to entities through composition.

### Core Traits
Located in `/packages/world-model/src/traits/`:

- **Identity** - Basic entity properties (name, description)
- **Container** - Can hold other entities (inventory, boxes)
- **Room** - Represents a location
- **Openable** - Can be opened/closed (doors, containers)
- **Lockable** - Can be locked/unlocked
- **Wearable** - Can be worn by actors
- **Edible** - Can be eaten
- **Switchable** - Can be turned on/off
- **Pushable** - Can be pushed
- **Pullable** - Can be pulled
- **Supporter** - Can have objects placed on top
- **LightSource** - Provides illumination
- **Scenery** - Fixed in place, can't be taken
- **NightVision** - The observer sees in the dark (a marker; ADR-328 D5)
- **Actor** - Represents player or NPCs
- **Door** - Connects two rooms

### Using Traits
```typescript
// Check if entity has a trait
if (entity.has(TraitType.CONTAINER)) { }

// Get a typed trait
const container = entity.get(TraitType.CONTAINER)
if (container && container.capacity > 0) { }

// Add a trait
entity.add(new ContainerTrait({ capacity: 10 }))

// Remove a trait
entity.remove(TraitType.WEARABLE)
```

## Action System (Four-Phase Pattern)

Actions follow a strict four-phase pattern as defined in ADR-051/052:

### Phase 1: Validate
Check if the action can be performed.
```typescript
validate(context: ActionContext): ValidationResult {
  // Check preconditions
  // Return { valid: true } or { valid: false, error: 'error_code' }
}
```

### Phase 2: Execute
Perform the actual world mutations.
```typescript
execute(context: ActionContext): void {
  // IMPORTANT: Execute should be minimal - delegate to behaviors
  // Store data in context.sharedData for report phase
  // NO event emission here - that's for report phase
  
  const result = SomeBehavior.doThing(entity, world);
  context.sharedData.result = result;
}
```

**Key Principle**: The execute phase should be minimal. Complex logic belongs in behaviors (see Behaviors vs Actions section). Execute only coordinates behaviors and stores results.

### Phase 3: Report
Generate events for output and game logic.
```typescript
report(context: ActionContext): ISemanticEvent[] {
  const events: ISemanticEvent[] = [];
  
  // Always emit world event first
  events.push(context.event('if.event.something_happened', { ... }));
  
  // Then add success/error messages
  events.push(context.event('action.success', { ... }));
  
  // Return all events together - no early returns
  return events;
}
```

### Phase 4: Blocked
Generate events when `validate()` refused. This phase runs *instead of* execute and report, never alongside them.
```typescript
blocked?(context: ActionContext, result: ValidationResult): ISemanticEvent[] {
  // Turn the ValidationResult's error code into the action's own
  // blocked message. Optional — omitting it falls back to a standard
  // 'action.blocked' event.
}
```

**Why it is a phase and not an error return**: each action owns the wording of its own refusals, so a blocked attempt is reported through the same event path as a successful one rather than through a thrown error or a bare string. `blocked` is optional on the interface (`enhanced-types.ts`); the default implementation covers actions with nothing special to say.

### Action Structure
Each action lives in `/packages/stdlib/src/actions/standard/[action-name]/`. Two files are always present, and the others appear only when the action has something to put in them (measured across the 57 standard actions, 2026-09-08):
- `[action-name].ts` - Main action implementation (always)
- `index.ts` - Barrel (always)
- `[action-name]-events.ts` - Event type definitions, when the action emits its own event types (46 of 57)
- `[action-name]-messages.ts` - Message ids the action can emit, when it has more than the default success and failure ids (21 of 57)
- `[action-name]-data.ts` - Data builder configuration, when the action builds event data (12 of 57)
- `[action-name]-types.ts` - Action-specific types, including its sharedData shape, when the shape is non-trivial (7 of 57)

A directory with only the two required files is a complete action, not an unfinished one.

### Action Categories

#### World-Mutating Actions
Actions that change game state:
- **taking/dropping** - Pick up/put down objects
- **opening/closing** - Open/close containers and doors
- **going** - Move between rooms
- **entering/exiting** - Enter/exit containers
- **putting/inserting** - Put objects in/on containers
- **giving** - Give objects to actors
- **wearing/removing** - Wear/remove clothing
- **eating/drinking** - Consume edibles
- **pushing/pulling** - Manipulate pushable/pullable objects
- **switching** - Turn devices on/off
- **locking/unlocking** - Lock/unlock lockable objects

#### Query Actions
Actions that only read state:
- **examining** - Look at objects
- **looking** - Examine current location
- **inventory** - List carried items

#### Meta-Actions (Signal Actions)
Actions that emit signals without world interaction:
- **about** - Display game information
- **help** - Show available commands
- **save/restore** - Game state management
- **quit** - Exit the game

Meta-actions typically have:
- `validate()` that always succeeds
- Empty `execute()` phase
- `report()` that emits a simple signal event

## ActionContext

The context object passed to all action phases, providing access to world state and utilities.

### Key Properties
- `world`: WorldModel instance for querying/mutating
- `player`: The player entity
- `currentLocation`: Player's current room
- `command`: Parsed and validated command
- `scopeResolver`: Determines what's perceivable
- `action`: The action being executed
- `sharedData`: Type-safe data storage for passing data between phases

### Using sharedData (Type-Safe Pattern)
```typescript
// Define typed interface for your action's shared data
interface AttackingSharedData {
  targetId?: string;
  weaponId?: string;
  wasBlindAttack?: boolean;
  attackResult?: AttackResult;  // Result from behavior
}

// In execute phase - minimal!
execute(context: ActionContext): void {
  const sharedData = context.sharedData as AttackingSharedData;
  const target = context.command.directObject!.entity!;
  
  // Just call behavior and store result
  const result = AttackBehavior.attack(player, target, weapon, world);
  sharedData.attackResult = result;
  sharedData.targetId = target.id;
}

// In report phase - all events
report(context: ActionContext): ISemanticEvent[] {
  const sharedData = context.sharedData as AttackingSharedData;
  const events: ISemanticEvent[] = [];
  
  // Generate events based on shared data
  events.push(context.event('if.event.attacked', { ... }));
  events.push(context.event('action.success', { ... }));
  
  return events;
}
```

**Important**: 
- Never use `(context as any)._*` patterns - this is context pollution
- Execute stores behavior results, report generates all events
- sharedData is the ONLY way to pass data between phases

### Helper Methods
- `canSee(entity)`: Check visibility
- `canReach(entity)`: Check reachability
- `canTake(entity)`: Check if takeable
- `isInScope(entity)`: Check if in scope
- `getVisible()`: Get all visible entities
- `getInScope()`: Get all entities in scope
- `event(type, data)`: Create semantic events

**Location:** `/packages/stdlib/src/actions/enhanced-types.ts`

## World Model

The central game state manager.

### Key Methods

**Entity Management:**
- `createEntity(displayName, type?)`: Create new entity
- `getEntity(id)`: Get entity by ID
- `removeEntity(id)`: Remove entity
- `getAllEntities()`: Get all entities

**Spatial Management:**
- `getLocation(entityId)`: Get entity's container
- `getContents(containerId)`: Get container contents
- `moveEntity(entityId, targetId)`: Move entity
- `getContainingRoom(entityId)`: Find containing room

**Queries:**
- `findByTrait(traitType)`: Find entities with trait
- `findByType(entityType)`: Find entities by type
- `getVisible(observerId)`: Get visible entities
- `canSee(observerId, targetId)`: Check visibility

**State:**
- `getState()`: Get world state dictionary
- `setState(state)`: Set world state
- `playerCharacter`: The actor holding the player role (ADR-390) — derived from the actor's role flag, throws when none holds it
- `hasPlayerCharacter`: Whether any actor holds the role yet
- `setPlayer(entityId)`: The first assignment of the role (start-game); `changePlayer(entityId)`: a move during play

**Location:** `/packages/world-model/src/world/WorldModel.ts`

## Event System

Sharpee uses **domain events** for event sourcing and text rendering. Understanding the distinction between domain events and event handlers is crucial.

### Domain Events (Event Sourcing)

Domain events (`if.event.*`) are **records of what happened** in the game world. They are NOT traditional pub/sub events to be "fired and handled" - they're event sourcing records written to event sources.

**Key characteristics:**
- Describe completed actions in past tense (taken, dropped, opened)
- Written to one of THREE event sources: **game**, **debug**, **platform**
- Consumed by the engine's **prose pipeline** at turn end for rendering
- Carry both domain data (what happened) and rendering data (messageId + params)

**Domain event structure (ADR-064 pattern):**
```typescript
context.event('if.event.taken', {
  // Rendering data (the prose pipeline uses these)
  messageId: 'if.action.taken.success',
  params: { item: 'brass lamp' },

  // Domain data (event sourcing / handlers can use these)
  itemId: lamp.id,
  actorId: player.id,
  previousLocation: room.id
});
```

### Event Sources

The Engine maintains three event sources:
- **game**: Domain events from player actions and world changes
- **debug**: Diagnostic events for development/testing
- **platform**: System events (save, restore, quit)

At turn end, events are popped from these sources and handed to the engine's
**prose pipeline** (`packages/engine/src/prose-pipeline/`).

### Text Rendering Flow

**Actions NEVER emit text directly.** The flow is:

1. Actions emit **domain events** with `messageId` and `params`
2. Events are written to the appropriate event source
3. At turn end, the engine's **prose pipeline** consumes the events
4. The prose pipeline resolves each `messageId` against the language layer
   (`@sharpee/lang-en-us`) and renders `ITextBlock[]` ("blocks")
5. The blocks — plus status, media, and other per-turn signals — are delivered to
   the client over **channels** (`@sharpee/channel-service`, ADR-163); a per-client
   `Renderer` (ADR-165) turns each channel's payload into what the player sees

> **Note:** the former `@sharpee/text-service` package was removed (ADR-174).
> Turn-end rendering is now the engine-internal prose pipeline; channel-IO carries
> the output to clients.

```typescript
// CORRECT: Emit domain event with messageId
events.push(context.event('if.event.taken', {
  messageId: 'if.action.taken.success',
  params: { item: noun.name },
  itemId: noun.id,
  actorId: actor.id
}));

// WRONG: Never emit text directly
events.push({ text: 'Taken.' });  // DON'T DO THIS
```

This separation enables:
- Internationalization (different languages)
- Customizable prose styles
- Story-specific message overrides
- Consistent output formatting
- Event replay and debugging

### Domain Event Types

- **World Events** (`if.event.*`): What happened in the game world
  - `if.event.taken`: Object picked up
  - `if.event.dropped`: Object dropped
  - `if.event.opened`: Container opened
  - `if.event.pushed`: Object pushed
  - etc.

- **Platform Events** (`platform.*`): System operations
  - `platform.save_completed`: Game saved
  - `platform.restore_completed`: Game restored

- **Game Events** (`game.*`): Game lifecycle
  - `game.started`: Game began
  - `game.message`: System message

### Event Handlers (ADR-052)

Event handlers are a **separate mechanism** that lets stories react to domain events. When a domain event is recorded, registered handlers can execute custom logic.

**Entity-level handlers:**
```typescript
const redBook = {
  on: {
    'if.event.pushed': (event) => {
      // React when this book is pushed
      // This runs as the domain event is being processed
    }
  }
}
```

**Story-level handlers (daemons):**
```typescript
world.registerEventHandler('if.event.pushed', (event, world) => {
  // React to any push event globally
})
```

**Important distinction:**
- Domain events are **records** written to event sources
- Event handlers **react** to those records during processing
- Handlers can return additional events or modify world state

## Perception System

For every event that happens in a turn, the engine works out what each actor perceives of it, by the same rules for the player and for NPCs. It uses what the player perceived to choose how the event is told. It keeps what each NPC perceived until that NPC's next turn.

### PerceptionService (ADR-069, ADR-400)

`PerceptionService` is the only place that decides who perceives an event. Do not compare locations or test for darkness somewhere else to decide it: ask the service.

**Location:**
- Interface: `/packages/if-services/src/perception-service.ts`
- Implementation: `/packages/stdlib/src/services/PerceptionService.ts`

The engine always has one. `GameEngine` builds a `PerceptionService` when none is passed, and the `perceptionService` option replaces it:

```typescript
const engine = new GameEngine({
  world,
  parser,
  language,
  perceptionService,  // optional: replaces the default
  config              // optional (seed, narrative settings)
});
```

**The engine is never handed a player.** `installStory()` settles the role holder
from the story's own source, and the install seam refuses one that is not placed,
not an actor, or not `playable` (ADR-344 D1, D6). Every caller used to satisfy a
required `player` option with a placeholder the install discarded seconds later.

### The percept

`perceive(event, actor, world)` returns a `Percept`. It changes nothing: not the event, the actor or the world.

```typescript
interface Percept {
  event: ISemanticEvent;           // the event as it happened
  presence: Presence;              // 'present' | 'concealed' | 'absent'
  perceived: boolean;              // whether it reached the actor
  sense?: Sense;                   // 'sight' | 'hearing' | 'smell' | 'touch'
  blocked?: PerceptionBlockReason; // why it did not reach an actor who was there
}
```

The rules, in the order the service applies them:

1. A heard sound (`sound.audibility.heard`) is perceived by the hearer it was delivered to and nobody else.
2. An actor who was somewhere else perceives nothing. An event that names no place reaches only the player.
3. An event that declares its senses (`data.renderings`) is perceived through the first of sight, hearing, smell and touch that it declares and the actor has.
4. A room description or a contents list needs sight, even when the actor asked for it: LOOK in the dark is refused.
5. An actor perceives its own acts.
6. Any other event is perceived by sight, and **seeing an act means seeing who does it**: `world.canSee(perceiver, whoever did it)`. Darkness, night vision, hiding and closed containers all count. When nobody did it, or whoever did it has since left, it is seen if the room is not dark for the perceiver.

Sight and hearing are worked out in full. `canPerceive(actor, place, world, 'hearing')` asks `HearingBehavior`, described next. `canPerceive` still returns `true` for smell and touch.

### Hearing (ADR-401)

`HearingBehavior` (`/packages/world-model/src/world/HearingBehavior.ts`) is the only place that decides who hears a sound, and how clearly. The engine's sound stage, `canPerceive`, the scope resolver, LISTEN and Chord's `can hear` all ask it.

- **Who hears.** The player, an entity with `ListenerTrait` (Chord's `listener`), and an actor with `AcuteHearingTrait` (Chord's `acute-hearing`). Nobody else hears anything.
- **Where a sound goes.** It is heard in its own room. It leaves the room only by an exit whose data says `audible: true` (Chord's `, audible`), or by a wall that has an `AcousticTrait`. For an acute hearer it leaves by every exit and every wall. An exit hidden by its `while` condition carries nothing.
- **How clearly it arrives.** The sound's loudness is a budget, and each way it crosses costs some of it (ADR-172). An open exit costs 1 and a closed door 4, and each room passed through adds 1. What is left gives one of four tiers: `full`, `muffled`, `fragments` or `presence-only`. With nothing left, the sound does not arrive. Loudness also counts in the sound's own room, where a whisper arrives as `presence-only`.
- **Closed containers.** A thing in a closed container is heard outside it only at `raised` or louder.

When no hearer is in reach, the sound stage works nothing out and makes no heard event.

**An act has a sound side.** Each standard action's lifecycle descriptor can declare a loudness (`sound: 'whisper'`). In a story that says `use action-sounds`, or that calls `world.registerActionSounds()`, a successful act makes a sound at that loudness, and the sound names the act's event. A hearer who perceived the act is not sent the sound, so nobody gets both. An action's code never emits this sound itself. The player's conversation acts, such as ASK and TELL, are speech, and make a sound in every story.

**A spoken line has a sound side.** Every line raises a wire event (`character.scene.utterance` or `character.scene.thread-parting`) and a prose event (`character.line.spoken`), and makes a `speech` sound that names the wire event. Someone who sees the speaker perceives the line. A hearer who cannot see the speaker gets the sound, with the words when it arrives at `full` or `muffled`.

**A character's own lines go through one step (ADR-421).** On a character's own turn, a line can come from a goal, a reaction, a conversation thread or a passed fact. The speech sub-step (`/packages/character/src/conversation/speech-sub-step.ts`) decides who speaks before any of them is said. A line somebody interrupts, or one that waits for a later turn, is kept on `CharacterModelTrait.pendingLines`. It has not been spoken, so it raises no event and makes no sound until it is said. Do not say a character's line from another sub-step.

### What the player is told

The engine makes the player's percept visible in three ways:

- `event.presence` says whether the player was there. The default client hides `absent`.
- `event.perceived` is `false` when the player was there and did not perceive the event, and is not set otherwise. The default client hides those too. The omniscient presentation shows everything. The player's own acts are never marked.
- `filterEvents` picks the line for the sense the event came through, and replaces a description the player cannot see with `if.event.perception.blocked`, which prints nothing itself. The looking action prints its own line for a dark room.

No event is dropped. An act the player cannot see stays in the turn, with its mark, and the client decides what to show.

### What other actors do with a percept: the perception queue

Each NPC that takes turns has a perception queue. Every event it perceives joins its queue in the order things happened, except its own acts. The actor phase empties every queue once, when it starts. So an NPC reacts to the player's action in the same turn, and to what another NPC did, or to a sound, on its next turn. The queues are kept in the world's state, so a save and an undo both carry them.

Two readers get the same list:

- **An NPC behavior** reads `ctx.perceived`. `ctx.playerVisible` is separate, and asks `world.canSee(npc, player)`.
- **The character model's observer** changes mood and threat, and records witnessed acts, for characters who perceived the event. It never changes what a character feels about somebody: a feeling changes only where the author writes it (ADR-423 change 31).

**What a person feels now** is `FeelingBehavior`'s to say (`/packages/world-model/src/world/FeelingBehavior.ts`, ADR-423 D12). A feeling comes from a plain line or `make`, which `CharacterModelTrait.feelings` holds; from a line with a `while`, which is asked each time; or from an influence, for as long as it is on them. Do not read the trait: `feeling-readers.test.ts` in world-model fails when another file does.

**An act seen (ADR-423 D12).** An action's own event does not say which act made it, because taking and removing share one. In a world that calls `world.registerActRecords()`, each act that succeeds makes one `if.event.acted` more, with no message (`/packages/stdlib/src/actions/lifecycle/act-record.ts`; `actedOf` reads it). Chord's `after seeing <person> <act>` runs from those in a person's queue, and the loader makes the call for a story that has such a clause. Only then does the played character have a queue too.

```typescript
const sentry: NpcBehavior = {
  id: 'refectory.sentry',
  onTurn(ctx) {
    if (ctx.perceived.some((percept) => percept.event.type === 'if.event.taken')) {
      ctx.narrate('refectory.sentry.saw_theft');
    }
  },
};
```

**Losing face (ADR-423).** A story makes one of the six acts happen with a line such as `Ansgar admits fault`. The line raises `npc.character.lost_face`, which has no message and names the person and the room. Act detection (`/packages/character/src/act-detection/act-detection.ts`) reads it like any other act, so those who perceived it know the act's topic.

In Chord, `after hearing <phrase-key>` asks the service whether the clause's owner perceived a line, by seeing the speaker or by hearing the words, and `make <character> know <topic>` gives a character knowledge. A bystander who perceives a line learns nothing from it unless the story says so.

### Memory (ADR-418)

Every actor remembers the things, people and rooms it perceives, the player's character included. Nothing registers for it.

- **The record.** `MemoryTrait` on the actor holds one memory for each subject: how it came about (`seen`, `examined`, `been-in`, `given`), where the subject was last perceived, and the turn. An actor gets the trait with its first memory. It is saved with the world and undone with it.
- **When it forms.** The engine's memory step runs once at the end of each turn, and once after the opening. It asks what each actor can see, hear and smell then. A thing touched, or a sound heard clearly, is remembered as it happens. A dead or unconscious actor forms none, and neither does one who has stopped remembering.
- **Asking.** `RecallBehavior` (`/packages/world-model/src/world/RecallBehavior.ts`) is the only place that says whether a memory is held: `recall`, `hasMark`, `lastPlace`, `heldBy`. It compares the memory's age with the actor's length. A memory the author gave never fades.
- **Changing.** `MemoryBehavior` (`/packages/world-model/src/traits/memory/memoryBehavior.ts`) makes every change: `remember`, `forget`, `stopRemembering`, `rememberFor`, `startRemembering`, `setUsualLength`. Each of the first five returns an event with no message, or none when nothing changed.
- **One home.** `memory-readers.test.ts` in world-model fails when another file reads the raw record.

A first visit is the actor's own `been-in` mark. There is no shared "visited" flag on a room.

Memory is not knowledge. The character model's knowledge holds topics (`knows`), and a story event is never remembered.

In Chord: the `remembers` lines, `make <person> remember` and its four companions, the conditions `remembers`, `has seen` and `has examined`, and the requirement word `remembered`. The player's command is REMEMBER.

### Story Integration Example

```typescript
// In story setup
const bar = world.createEntity('Dark Bar', EntityType.ROOM);
bar.add(new RoomTrait({ requiresLight: true }));  // Dark until lit

// When the player enters carrying the cloak (which absorbs light):
// - The room description becomes if.event.perception.blocked
// - "Blundering in dark" still prints (game.message)
// - Action failures still print

// When the cloak is hung and the bar is lit:
roomTrait.requiresLight = false;
// The room description shows normally
```

## Command Processing Flow

1. **Parse**: Text → ParsedCommand (parser)
2. **Validate**: ParsedCommand → ValidatedCommand (validator)
3. **Execute**: ValidatedCommand → Events (the action's four phases)
   - validate(): Check preconditions
   - execute(): Mutate world (only if validate passed)
   - report(): Generate events (only if validate passed)
   - blocked(): Generate refusal events instead, if validate failed
4. **Process**: Events → Output (event processor)

## Behaviors vs Actions

- **Behaviors** (`/packages/world-model/src/behaviors/`): 
  - Pure game logic for manipulating traits and state
  - **Handle ALL world mutations** - behaviors own the state changes
  - Can call other behaviors (composition)
  - Return minimal data for reporting
  - Example: `BreakableBehavior.break(entity, world)`
  
- **Actions** (`/packages/stdlib/src/actions/`):
  - Handle player commands
  - **Coordinate behaviors** - actions don't mutate directly
  - Store results in sharedData between phases
  - Generate events for output in report phase

**Key Insight**: If your execute phase is complex, you're doing it wrong. Move the logic to a behavior.

**The one recorded exception**: `CharacterModelTrait` keeps its own mutators (mood, threat, goals, lucidity, influences, pressure, the told record) on the trait, called by the character tick's sub-steps, because the model is one stateful object whose invariants span those fields together and a behavior would hold no state of its own (ADR-338 D3; ADR-310 D17 Amendment).

### Systems (ADR-379)

A **system** is a rule over the whole world that answers one question for every entity and belongs to none of them: "may this mover take this way now?" (`TraversalBehavior.wayFor`), "can this actor see here?" (`VisibilityBehavior`). It lives in `packages/world-model/src/world/` as static functions over `WorldModel`, and it has **one home**: every mover (the walking player, a steered vehicle, a pushed thing, an NPC) and every action that asks the question reads that one answer, and none keeps a copy of the gates. The test for when a rule is a system: it is consulted by more than one mover, more than one action, or by both an action and a Chord condition. A structural test (`traversal-readers.test.ts`) enumerates the allowed readers of the raw data and fails on any other, so a second copy cannot creep back in.

A system that the turn cycle runs lives in the engine or in a stdlib service the engine calls, not in `world-model` (ADR-379 D3). **Perception** is one: "what does this actor perceive of this event?" is answered by `PerceptionService.perceive` in stdlib, for the player and every NPC (see [Perception System](#perception-system)). **Hearing** is a system over the world, so it lives in `world-model`: "does this sound reach this hearer, and how clearly?" is answered by `HearingBehavior`, and "can this actor smell that?" by `SmellBehavior` beside it. `perception-readers.test.ts` in stdlib lists every file that still works out perception, hearing or smell for itself, each with the issue that will move it, and fails when a file not on the list starts to.

## Capability Dispatch (ADR-090)

Capability dispatch allows entities to handle generic actions (like "lower" or "raise") with entity-specific behaviors. Instead of having fixed action semantics, these actions delegate to behaviors registered for specific traits.

### How It Works

1. **Trait declares capabilities**: A trait lists which action IDs it can handle
2. **Behavior implements 4-phase pattern**: validate/execute/report/blocked
3. **Story registers behaviors**: Connect trait+capability to behavior
4. **The action dispatches**: finds the trait, runs its behavior

There are two dispatch paths. For an ordinary action (taking, going), the engine's **universal dispatch** lets a claiming trait's behavior replace the action outright — that is how the troll blocks going. For a verb with no standard semantics (lowering, raising, setting, turning, cutting, digging, burning), the action **dispatches itself**: it finds the target's behavior and runs it inside its own phases, so the target's interceptors — a Chord `on the player lowering` clause — are still consulted around it, and a behavior and a clause on one thing can both fire (ADR-371 D1a). Such an action carries `dispatchesImplementations: true`, and the engine's universal dispatch steps aside for it.

### Example: Basket Elevator

```typescript
// 1. Trait declares capabilities
class BasketElevatorTrait implements ITrait {
  static readonly type = 'dungeo.trait.basket_elevator';
  static readonly capabilities = ['if.action.lowering', 'if.action.raising'];

  position: 'top' | 'bottom' = 'top';
  topRoomId: string;
  bottomRoomId: string;
}

// 2. Behavior implements the logic
const BasketLoweringBehavior: CapabilityBehavior = {
  validate(entity, world, actorId): CapabilityValidationResult {
    const trait = entity.get(BasketElevatorTrait);
    if (trait.position === 'bottom') {
      return { valid: false, error: 'if.lower.already_down' };
    }
    return { valid: true };
  },

  execute(entity, world, actorId): void {
    const trait = entity.get(BasketElevatorTrait);
    trait.position = 'bottom';
  },

  report(entity, world, actorId): CapabilityEffect[] {
    return [
      createEffect('if.event.lowered', { targetId: entity.id }),
      createEffect('action.success', {
        actionId: 'if.action.lowering',
        messageId: 'if.lower.lowered',
        params: { target: entity.name }
      })
    ];
  },

  blocked(entity, world, actorId, error): CapabilityEffect[] {
    return [
      createEffect('action.blocked', {
        actionId: 'if.action.lowering',
        messageId: error,
        params: { target: entity.name }
      })
    ];
  }
};

// 3. Register behavior at story initialization — on the world instance
// (ADR-207: a per-world binding map, idempotent, so no already-registered guard)
world.registerCapabilityBehavior(
  BasketElevatorTrait.type,
  'if.action.lowering',
  BasketLoweringBehavior
);
```

### Creating a Dispatching Verb

A story that needs a verb with no standard semantics builds it with `createImplementationDispatchingAction()`, the same builder lowering, raising and setting use (ADR-371). The action mutates nothing itself: it finds the target's capability behavior or a claiming interceptor, runs the behavior inside its own phases, consults the target's interceptors around them, and refuses with `cantDoThat` when the target has neither.

```typescript
import { createImplementationDispatchingAction } from '@sharpee/stdlib';

const winding = createImplementationDispatchingAction({
  actionId: 'dungeo.action.winding',
  group: 'manipulation',
  reportEventType: 'dungeo.event.wound',     // the standard event, interceptor surface
  blockedEventType: 'dungeo.event.wind_blocked',
  messages: { noTarget: 'no_target', cantDoThat: 'cant_wind_that', done: 'wound' }
});

export const windingAction = winding.action;       // register with the engine
export const windingLifecycle = winding.lifecycle; // the interceptor surface
```

`earlyRefusal`, `seed` and `reportParams` cover what a verb needs beyond its target: `setting` refuses a missing value early and seeds the typed value into the behavior's shared data. A behavior's effect message ids must be fully qualified (`dungeo.wind.wound`); they are forwarded unchanged.

### When to Use Capability Dispatch

Use capability dispatch when:
- The same verb can mean different things for different objects (lower basket vs lower blinds)
- Story-specific objects need custom handling for generic verbs
- You want to avoid littering stdlib actions with special cases

Don't use when:
- The action has fixed, universal semantics (taking, dropping)
- All objects handle the verb the same way

### Key Files

- Registry: `/packages/world-model/src/capabilities/capability-binding.ts` (per-world bindings, ADR-207)
- Helpers: `/packages/world-model/src/capabilities/capability-helpers.ts`
- Dispatching-verb builder: `/packages/stdlib/src/actions/standard/dispatch-shared.ts` (`createImplementationDispatchingAction`, `hasInterceptorImplementation`)
- Universal dispatch: `/packages/engine/src/command/capability-dispatch-helper.ts`, called from `command-executor.ts`

## Scope System

Determines what entities are perceivable to the player.

### Scope Levels
`ScopeLevel` (`/packages/world-model/src/entities/scope-level.ts`, re-exported by stdlib) has six levels. Each one includes the levels below it, so an action asks for the least it needs.

- `CARRIED`: Held or worn by the actor
- `REACHABLE`: Can be physically touched
- `VISIBLE`: Can be seen
- `AWARE`: Can be heard or smelled now
- `REMEMBERED`: Out of perception, but the actor remembers it
- `UNAWARE`: None of these

`VISIBLE` is what a slot gets when its action names no level. A slot that asks for `REMEMBERED` can name a thing in another room, or a room. In Chord that is `the <slot> must be remembered`. Write the level's name and never its number.

### Parser Scope vs Action Validation
```typescript
// In parser grammar - be permissive
grammar
  .define('attack :target')
  .where('target', scope => scope.touchable())  // NOT visible()
  .mapsTo('if.action.attacking')
  
// In action validation - check specifics
validate(context: ActionContext): ValidationResult {
  if (!context.canReach(target)) {
    return { valid: false, error: 'not_reachable' };
  }
  // Allow blind attacks - don't check canSee()
}
```

**Key Principle**: Parser scope should be permissive (touchable, not visible) to allow actions like attacking in darkness. Let the action decide if visibility is truly required.

### Scope Resolution
The scope resolver determines which entities are available for commands based on the action's requirements and the player's current context.

## Testing Patterns

### Which harness: transcript-tester or branch-tester

Two runtimes run a story and assert on what it says. They are split by **who authored the story**, not by what is under test.

**`@sharpee/transcript-tester`** owns the `.transcript` text grammar and Sharpee's own hand-authored suites — Dungeo's `wt-*` walkthrough chain and the unit transcripts under `stories/{story}/tests/transcripts/`. It also owns the **assertion core** that both runtimes evaluate their claims with (ADR-340 D1).

**`@sharpee/branch-tester`** owns the tree-document runtime (ADR-307): one test tree per story as the `<story-id>.tests/` directory (ADR-355), a walker that replays it against a real engine, and the channel-claim and policy-synthesis machinery the walker and Chord Ava's Tests tab both consume. It imports the assertion core and never copies it (ADR-340 D3).

So a **Chord** feature's runtime test belongs in a tree document, and a **platform** feature exercised through Sharpee's own in-repo stories belongs in a transcript. The failure this prevents is writing a Dungeo transcript for a Chord construct: Dungeo declares none of them, and it is not a design input for Chord work.

Neither harness is where a **structural** invariant goes. "Both consumers read the same projection" is a property of the code, not of a run — it belongs in a package unit test, where it fails at the moment someone adds a second derivation instead of wherever a sampled turn happens to notice.

### Unit Tests
- Test individual action phases
- Mock ActionContext and entities
- Located in `packages/[package]/tests/unit/`

### Integration Tests
- Test complete action execution
- Use real world model
- Located in `packages/[package]/tests/integration/`

### Golden Tests
- Compare action output against expected results
- Files like `opening-golden.test.ts`
- Ensure consistent behavior

### World State Verification (CRITICAL)

**Actions must be tested for actual world state changes, not just events.**

The "dropping bug" revealed that actions can appear to work (good messages, correct events) while failing to actually change state. All mutation actions must include tests that verify the world state changed.

**Test Pattern:**
```typescript
test('should actually move item to player inventory', () => {
  const { world, player, room } = setupBasicWorld();
  const ball = world.createEntity('ball', 'object');
  world.moveEntity(ball.id, room.id);

  // PRECONDITION: Verify initial state
  expect(world.getLocation(ball.id)).toBe(room.id);

  const context = createRealTestContext(takingAction, world, command);
  takingAction.validate(context);
  takingAction.execute(context);

  // POSTCONDITION: Verify state actually changed
  expect(world.getLocation(ball.id)).toBe(player.id);
});
```

**Helper Utilities** (in `packages/stdlib/tests/test-utils/index.ts`):
```typescript
// Location verification
expectLocation(world, ball.id, player.id);
expectLocationChanged(world, ball.id, room.id, player.id);

// Trait property verification
expectTraitValue(door, TraitType.OPENABLE, 'isOpen', true);
expectTraitChanged(door, TraitType.OPENABLE, 'isOpen', false, true);

// State snapshots for debugging
const before = captureEntityState(world, item.id);
action.execute(context);
const after = captureEntityState(world, item.id);
```

**Required Tests by Action Type:**

| Action Type | Required Verification |
|-------------|----------------------|
| Movement (take, drop, put) | `world.getLocation()` changed |
| Property (open, lock, switch) | Trait property changed |
| Consumption (eat, drink) | Servings/amount decremented |
| Player movement (go, enter, exit) | Player location changed |

## Common Patterns

### Checking Entity Capabilities
```typescript
// Check single trait
if (entity.has(TraitType.CONTAINER)) { }

// Check multiple traits
if (entity.hasAll(TraitType.OPENABLE, TraitType.LOCKABLE)) { }

// Get trait and check property
const container = entity.get(TraitType.CONTAINER)
if (container?.open) { }
```

### World Queries
```typescript
// Find all doors
const doors = world.findByTrait(TraitType.DOOR)

// Get room contents
const items = world.getContents(room.id)

// Check visibility
if (world.canSee(player.id, target.id)) { }
```

### Creating Events
```typescript
// In report phase
return [
  context.event('if.event.taken', { item: noun.name }),
  context.event('action.success', { 
    actionId: IFActions.TAKING,
    messageId: 'taken' 
  })
]
```

## File Structure

For the full package inventory see [The Packages](#the-packages) above. The internal
layout of the three packages you will touch most:

```
packages/
  world-model/        # Core world representation
    src/
      entities/       # Entity system
      traits/         # Trait definitions
      behaviors/      # Pure game logic
      capabilities/   # Capability registry + helpers (ADR-090)
      world/          # World model implementation

  stdlib/             # Standard library
    src/
      actions/        # Action implementations
        standard/     # Standard IF actions (one directory each)
        base/         # Base action types
      scope/          # Scope resolution
      validation/     # Command validation
      channels/       # Channel keys and standard channel definitions

  engine/             # Game engine
    src/
      command-executor.ts        # Orchestrates action execution
      action-context-factory.ts  # Creates ActionContext
      game-engine.ts             # Main game loop
      prose-pipeline/            # Turn-end events → ITextBlock[]
```

## Key Interfaces

### ISemanticEvent
```typescript
interface ISemanticEvent {
  type: string          // Event type (e.g., 'if.event.taken')
  data: any            // Event-specific data
  timestamp?: number   // When event occurred
  turn?: number        // Game turn number
}
```

### ValidationResult  
```typescript
interface ValidationResult {
  valid: boolean       // Can action proceed?
  error?: string      // Error code if invalid
  params?: Record<string, any>  // Error parameters
}
```

### Action
```typescript
interface Action {
  id: string           // Action identifier
  validate(context: ActionContext): ValidationResult
  execute(context: ActionContext): void
  report(context: ActionContext): ISemanticEvent[]
  blocked?(context: ActionContext, result: ValidationResult): ISemanticEvent[]
}
```

## Extensibility Patterns

### Story Handler Pattern
Stories can add custom logic by reacting to domain events:

```typescript
// React to domain events to implement consequences
world.registerEventHandler('if.event.taken', (event, world) => {
  // A treasure WAS taken - update score as a consequence
  if (isTreasure(event.data.itemId)) {
    updateScore(10);
  }
});

// Entity-level handler for specific object
lever.on = {
  'if.event.pulled': (event) => {
    // The lever WAS pulled - open door as consequence
    secretDoor.get(TraitType.OPENABLE).isOpen = true;
    return { message: 'A door grinds open nearby.' };
  }
};
```

See ADR-106 for the distinction between domain events (facts) and handlers (reactions).

### Signal Action Pattern
For meta-actions that don't mutate world state:

```typescript
export const metaAction: Action = {
  validate(): ValidationResult {
    return { valid: true } // Usually always succeeds
  },
  execute(): void {
    // Empty - no world mutations
  },
  report(): ISemanticEvent[] {
    return [{ type: 'if.action.meta', data: {} }]
  }
}
```

This pattern enables maximum flexibility - the action just signals intent, allowing stories to handle it however they want.

## Development Workflow

1. **Adding a new trait**: Create in `/packages/world-model/src/traits/`
2. **Adding a new action**: Create in `/packages/stdlib/src/actions/standard/`
3. **Custom game logic**: Add event handlers to entities or story
4. **Testing**: Write unit and integration tests

## Reading This Repository

**Never take an ADR as a description of current code.** ADRs record what was
decided, at the moment it was decided. Code moves; the ADR does not follow it,
and Status lines are unreliable — "Proposed" often means shipped, and an
accepted decision may have been superseded by a later one that never
back-referenced it. Before asserting how something works, read the source.

The concrete failure this prevents, seen repeatedly: a claim is built from an
adjacent fact — another ADR's wording, a type name that matches a domain term,
a package that exists — instead of from the thing itself, and it survives until
review or someone opens the file. Recent instances include a decision citing
"ADR-306 D4" (ADR-306 has no D4; that boundary is ADR-305's, and ADR-306 records
it superseded), and a design whose central mechanism assumed
`WorldModel.evaluateScope()` took a location when it takes an actor.

**The rule: if a statement is about what the code does now, cite a file and a
line you have actually read.** A grep is cheap; a design built on a stale
premise is not. This applies to ADR authoring, review, planning, and ordinary
answers alike.

*(This directive was reported as written on 2026-08-12 and was not — it existed
only in session summaries until 2026-08-13. That is itself an instance of the
pattern.)*

## Important Notes

- Actions MUST follow the four-phase pattern (validate/execute/report/blocked)
- World mutations ONLY in execute phase
- Event generation ONLY in report phase
- Use `context.sharedData` to pass data between phases
- Never use `(context as any)._*` patterns (context pollution)
- Traits are data + behaviors, not just flags
- Events drive both output and game logic
- Not all actions need data builders - signal actions don't transform state
- Keep actions simple - complexity belongs in behaviors or event handlers