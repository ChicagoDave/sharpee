# ADR-251: Chord generalized `import` — multi-file story sources

**Planning**: IMPLEMENTED
**Summary**: `import "<name>"` pastes the whole declarations of `<name>.chord` at that line before analysis. Fragments may import other fragments, paths are relative to the main story's folder, a cycle is `analysis.import-cycle`, and a fragment may not hold a `story` block. `Span.file` names the fragment a diagnostic is in. Hosts supply a simple name-to-text resolver.

## Status: ACCEPTED + IMPLEMENTED (2026-07-21 — all five decisions ruled by David directly, session eb743f: story block main-file-only; imports carry complete declarations only, no partials; `.chord` extension assumed; no nested imports; single bare `import "<file>"` folding `import phrasebook`; compiler appends `.chord`, resolver stays dumb. No Open Questions. adr-review 13/15 same-session → both FAILs closed by the `## Acceptance` worked-example section added before the flip. Supersedes ADR-250 D2 in part; ADR-250 carries a supersession pointer here. IMPLEMENTED same session via `docs/work/adr-251-generalized-import/plan.md` Phases 1–4, David-gated per phase: chord parser/AST/splice/diagnostics + devkit fs resolver + browser inline-bundle resolver; regression green — chord 452, devkit 45, dungeo `--browser` clean, fernhill 496/496. One correction folded back mid-implementation: the "both hosts already wire `importResolver`" claim in Consequences was false — neither did; both were wired in Phases 2–3. **Amended 2026-08-22 (session 2fa584, David): D6's span contract gains `Span.file` — see D6 amendment and the Consequences entry; implementation owned by `docs/work/tier-2-import-seam/plan.md` Phase 2, GH #301. Amended again 2026-08-22 (session c8aa87, David): D5 reversed — imports nest, depth-first, story-rooted paths, `analysis.import-cycle`; D3's `import` exclusion struck; `analysis.import-fragment-nested` retired. Implementation: same plan, Phase 4, GH #302.**)

## Date: 2026-07-21

## Parent: ADR-245 (phrasebooks — parked the generalized `import` for its own ADR: "Once `import phrasebook <file>` exists, `import <file>` for any story source … is the obvious generalization … it wants its own ADR when taken up"). Supersedes ADR-250 D2 in part (see Consequences). Contracts honored: ADR-210 (Chord `.story` author language; interpreter-primary, IR-centric), ADR-249 (comments — fragment files may carry them).

## Context

ADR-245 introduced phrasebooks and, alongside them, `import phrasebook
"<file>"` as the author's file-organization axis. It deliberately parked
the *general* case — importing any story source, not just phrasebook
blocks — for a dedicated ADR, and required the phrasebook design to
"shape `import` so the keyword generalizes rather than becoming a
one-off." ADR-250 D2 did exactly that: it made `import` a `TOP_KEYWORD`,
parsed the typed sub-word form `import phrasebook "<file>"`, and
explicitly **reserved bare `import "<file>"`** for this ADR (its
`parse.import-form` diagnostic points here).

So this is not greenfield. The shipped seam (verified against source,
2026-07-21):

1. **`import` is already a live top-level keyword.**
   `TOP_KEYWORDS` in `packages/chord/src/parser.ts:115` includes
   `import`; the `case 'import'` branch (line 270) parses today's
   `import phrasebook "<file>"` into an `ImportPhrasebookDecl`
   (`ast.ts:136`).
2. **Splice-at-site already exists.** `compile(source, { importResolver
   })` in `packages/chord/src/index.ts` runs `resolvePhrasebookImports`
   *before* analysis: each import is replaced in place by the imported
   file's `define phrasebook` blocks — "import site = arbitration
   position." The host provides `importResolver: (path) => string |
   null` (fs for `sharpee compose`, a bundle map for the browser's
   compile-at-boot).
3. **The narrow rules are diagnostics, not architecture.** Today a
   fragment must contain *only* `define phrasebook` blocks
   (`analysis.import-fragment-content`); a missing file is
   `analysis.import-unresolved`; the imported file uses `.story`. These
   are the exact constraints this ADR widens.

The generalization ADR-245 flagged has real questions — what a fragment
may contain, ordering across files, cross-file diagnostics, and how the
two compile hosts handle multiple sources. David ruled all of them
directly (below); the result is a single, small widening of the existing
splice seam rather than a new subsystem.

## Decision

### D1 — One bare `import "<file>"`; `import phrasebook` folds in

The general spelling is the reserved bare form:

```story
import "winter-voice"
import "regions/harbor"
```

`import phrasebook "<file>"` is **removed** as a distinct form. A
phrasebook block is just one more complete declaration the importer
splices, so a file of `define phrasebook` blocks imports through the same
bare `import` — its blocks land at the import site and take their
arbitration position there, exactly as before. There is one `import`
keyword and no typed sub-words: a fragment file is not "one kind," so
typing the import by kind never fit the general case (a single `.chord`
may mix rooms, people, and phrasebooks).

`TOP_KEYWORDS` keeps `import`. The parser's `case 'import'` now expects
`STRING NL` directly (`"import" STRING NL`); `import` followed by a bare
word (the old `phrasebook` sub-word, or anything else) is
`parse.import-form`.

### D2 — `.chord` extension, assumed; compiler appends, resolver stays dumb

Importable fragment files are named `<name>.chord`. This is a distinct
extension from the main `.story` file — `.story` = the story (has the
`story` header, may import); `.chord` = an importable fragment (no
header, cannot import). **The extension is assumed and never spelled in
source:** `import "winter-voice"` on disk is `winter-voice.chord`.

The **compiler appends `.chord`** to the import string before calling the
host, so `importResolver` receives the full `"winter-voice.chord"` and
does nothing but map name → text. `.chord` is thus a language fact, not a
host convention; both hosts (`sharpee compose` fs, browser bundle map)
stay dumb. Paths resolve relative to the importing story file's
directory (unchanged from ADR-250).

### D3 — Imports carry complete declarations only; no partials; no `story`; no `import`

A `.chord` fragment may contain **any complete top-level declaration** a
story file may — `create`, `define phrase`, `define phrasebook`,
`when`/`once`/`every` rules, comments (ADR-249) — with three hard
exclusions:

- **No `story` block** — the story header lives only in the main `.story`
  file (single home for story identity/config). A `story` block in a
  fragment is a diagnostic.
- ~~**No `import` line** — imports do not nest (D5). An `import` inside a
  fragment is a diagnostic.~~ **Struck 2026-08-22** — fragments may
  import (D5 amendment). The `story`-block exclusion stands, and it is
  what makes the main `.story` file un-importable: a fragment that
  imports it trips `analysis.import-fragment-story`.
- **No partials** — a fragment holds *whole* declarations; a declaration
  is never split across files. (The parser already rejects a half-block,
  so this is enforced by construction plus an explicit content check.)

This widens ADR-250's phrasebook-only `analysis.import-fragment-content`
to "complete declarations, minus `story`, minus `import`."

### D4 — Splice-in-place before analysis is the whole semantic model

The compiler replaces each `import "x"` line in the main file with the
complete declarations from `x.chord`, **at that exact position**, then
analyzes and builds IR from the assembled whole. Downstream, everything
behaves *exactly as if the author had pasted the fragment's contents at
the import line*. This is the existing `import phrasebook` mechanism,
now general. It settles three would-be questions with no new rule:

- **Ordering / arbitration** is inherited per kind: phrasebooks arbitrate
  by spliced position (ADR-245/250), `when`/`once`/`every` rules fire in
  spliced order, `create` declarations stay order-independent.
- **Collisions** reuse the existing analyzer: a duplicate entity id
  across a fragment and the main story is the *same* duplicate-declaration
  error as within one file — caught post-splice, no cross-file special
  case.
- **Cross-file references** are free: spliced in place, a fragment and the
  main story share one namespace, so a fragment references story
  entities/states with no binding rules of its own. (This generalizes
  ADR-250's existing "fragments may reference story entities" allowance.)

### D5 — Imports nest; depth-first paste; cycles are a diagnostic

~~Only the main `.story` file may carry `import` lines. A `.chord` fragment
cannot import (D3). Import is therefore one level deep and **cycles
cannot arise** — no cycle detection, no `analysis.import-cycle`. Nesting
was rejected in favor of a model an author can hold in their head: the
main file lists its imports, and that list is the whole graph.~~

**Amended 2026-08-22 (David, session c8aa87; GH #302).** The flat model
held at three imports and had already failed its own rationale at
three: *The Secret Letter* port's `npc-teisha.chord` stands in
`grubbers-market.chord`, the market could not import her, and the main
file had to carry an edge that is internal to two other files. At the
port's end (~50 fragments, 47 NPCs, 23 conversation trees) the main
file is a fifty-line manifest whose order is the story's entire
arbitration order, sorted by hand. A tree is the model an author can
hold; a long flat list is not. The rule is now:

- **Any `.chord` fragment may carry `import` lines.** They mean exactly
  what they mean in the main file: a paste at that line (D4). Nothing
  in the semantic model changes — paste a fragment that contains an
  import and the inner import is pasted at *its* line, so the assembled
  order is **depth-first at each import line**. Arbitration order is
  thereby local: a component decides the order of its own parts, the
  main file decides the order of its components.
- **Import paths are story-rooted everywhere.** `import "npcs/teisha"`
  inside `regions/market.chord` resolves `npcs/teisha.chord` relative
  to the main file's directory, exactly as it would from the main file.
  This is the same string the host resolver already receives (D2) and
  the same string `Span.file` already holds (D6), so neither changes.
  Fragment-relative paths were rejected: they need `..` normalization in
  the compiler and make `Span.file` a computed path rather than the one
  the author wrote.
- **The main `.story` file is never importable.** Not a new rule: it
  carries the `story` block, which a fragment may not (D3), so importing
  it is `analysis.import-fragment-story` by construction.
- **Cycles are detected, not impossible.** The splice keeps the set of
  fragments currently being resolved; an `import` whose target is in
  that set raises **`analysis.import-cycle`** on the offending `import`
  line (in the file that contains it, via `Span.file`), with the chain
  in the message — `a.chord → b.chord → a.chord`. The import is dropped
  and the splice continues so the rest of the story still diagnoses.
- **Diamonds are not cycles and are not deduplicated.** A fragment
  imported by two different fragments is pasted twice, and its
  declarations collide post-splice as the ordinary duplicate-declaration
  error — the same outcome as pasting the text twice by hand. No
  import-once rule; that would break the paste model.
- **Hosts are untouched.** Both resolvers are `(name) => text | null`
  (`packages/devkit/src/commands/compose.ts`,
  `packages/devkit/src/standalone/browser-core.ts`); recursion lives
  inside `resolveImports`, and the browser build already captures every
  name the compiler asks for into its bundle.

### D6 — Diagnostics

| id | when | severity |
| -- | ---- | -------- |
| `parse.import-form` | `import` not followed by `STRING NL` (bare word, missing string) | error |
| `analysis.import-unresolved` | resolver returned null for `<name>.chord` (or no resolver provided) | error |
| `analysis.import-fragment-story` | fragment contains a `story` block | error |
| ~~`analysis.import-fragment-nested`~~ | ~~fragment contains an `import` line~~ — retired 2026-08-22 (D5 amendment) | — |
| `analysis.import-cycle` | an `import` names a fragment already being resolved on the current chain (D5 amendment, 2026-08-22) | error |
| `analysis.import-fragment-content` | fragment contains anything but complete story declarations + comments | error |

~~Cross-file span attribution keeps ADR-250's approach: fragment
diagnostics prefix the message with `[<name>.chord]` and carry the
fragment's own span; the unresolved-import diagnostic carries the import
line's span in the main file.~~

**Amended 2026-08-22 (David, session 2fa584; GH #301).** The original
text held only for the diagnostics `resolveImports` raises itself. After
the splice (D4) a fragment's declarations join the main AST carrying
fragment-relative spans with no file identity, so every *analyzer*
diagnostic on a spliced declaration was reported as a main-file line —
measured: twenty `analysis.phrase-overlap` errors from one fragment, all
pointing at innocent lines of `secret-letter.story`. The span contract
is now:

- **`Span` carries an optional `file?: string`.** Absent means "the file
  handed to `compile()`" — the main `.story`. A single-file story never
  sets it; nothing in the lexer or parser changes.
- **`file` holds the import path as the author wrote it, plus
  `.chord`** — `import "grubbers-market"` → `grubbers-market.chord`,
  `import "regions/harbor"` → `regions/harbor.chord`. It is the same
  string the compiler hands the `importResolver` (D2), relative to the
  main file's directory; never an absolute path.
- **Populated at splice time, in `resolveImports`, and only there.**
  `parseStory` stays file-agnostic. After parsing a fragment, the splice
  stamps `file` onto every span in the fragment's AST (declarations and
  their nested nodes) and onto every diagnostic the fragment's parse
  raised, then pushes the declarations. The analyzer runs after and
  inherits correct attribution with no cross-file special case. This
  composes with any future nesting (see D5 / GH #302): an inner fragment
  is stamped with its own name at its own splice.
- **The `[<name>.chord]` message prefix stays** as the human-readable
  half of the same fact; hosts should render the site from `span.file`,
  not parse the prefix.
- **Invariant:** `mergeSpans` is only meaningful for two spans with the
  same `file`; the merged span carries the first span's `file`. The
  analyzer only merges within one declaration, so this holds by
  construction.
- The unresolved-import diagnostic still carries the import line's span
  in the main file (`file` absent).

## Acceptance

**Worked example.** Main `harbor.story`:

```story
story ...
import "regions/harbor"
create lighthouse ...
```

`regions/harbor.chord`:

```story
create pier ...
create gull ...
when the player arrives at the pier ...
```

→ the compiler appends `.chord`, resolves `regions/harbor.chord` via the
host, and splices its three declarations at the `import` line before
analysis. The assembled story compiles exactly as if `pier`, `gull`, and
the `when` rule were written between `import` and `create lighthouse`:
all three entities/rules exist, the rule fires in its spliced order, and
the fragment freely references `lighthouse` or any story state (one
namespace, D4).

**Rejection cases** (one per D6 diagnostic — each a rejection test):

- import of a missing file → `analysis.import-unresolved`
- fragment containing a `story` block → `analysis.import-fragment-story`
- ~~fragment containing its own `import` line → `analysis.import-fragment-nested`~~ (retired 2026-08-22)
- fragment whose `import` chain returns to a fragment already being resolved → `analysis.import-cycle`, anchored on that `import` line in its own file
- a fragment imported by two fragments → the ordinary duplicate-declaration error, not an import diagnostic
- fragment containing a partial or non-declaration content → `analysis.import-fragment-content`
- `import` not followed by a string → `parse.import-form`

**Done when**: bare `import "<file>"` parses and splices any complete
fragment; `import phrasebook` no longer parses; the compiler resolves a
name it has appended `.chord` to; each rejection case above fires its
named diagnostic with correct cross-file span attribution; and the
existing phrasebook stories are migrated `.story`→`.chord` with the
extension dropped from the import string.

## Consequences

- **ADR-250 D2 is superseded in part.** Its typed `import phrasebook
  "<file>"` grammar (D1 here folds it into bare `import`) and its
  `.story` extension for imported fragments (D2 here makes it `.chord`)
  no longer hold. ADR-250 gets a supersession pointer to ADR-251 on
  acceptance; its remaining D2 content (splice-at-site, resolver seam,
  relative resolution) stands and is what this ADR generalizes.
- **The `import phrasebook` migration surface is tiny** (audited
  2026-07-21, plan Grounding): **no story** uses `import phrasebook` yet —
  the live sites are one test file (`packages/chord/tests/phrasebooks.test.ts`)
  plus two doc sections. Migration is: change `import phrasebook
  "x.story"` → `import "x"` (drop extension), rename any fixture fragment
  `.story` → `.chord`. Find-and-replace scale, not a redesign; the
  implementation plan owns it.
- **The parser/analyzer change is small**: one keyword branch narrows to
  `STRING NL`, one AST node generalizes (`ImportPhrasebookDecl` →
  `ImportDecl`), one splice function widens its content check, and two
  diagnostics split out of `analysis.import-fragment-content`. The host
  `importResolver` contract is unchanged except that it now receives a
  name already carrying `.chord`.
- **Author mental model gains multi-file stories cheaply**: a large story
  splits into a thin main `.story` (header + `import` manifest) plus
  region/character/voice `.chord` files, with zero new semantics to
  learn — "an import is a paste."
- **`sharpee compose` and browser compile-at-boot both need an
  `importResolver` wired** (corrected 2026-07-21 after a source audit —
  the earlier "already drive it" claim was wrong): today all four devkit
  `compile()` call sites and the browser template pass **zero** options,
  and `importResolver` is exercised only in `packages/chord`'s own tests.
  So the hosts gain real, unbuilt work — an fs-backed resolver for
  `sharpee compose`/devkit and a bundle-map resolver for the browser
  (plan Phases 2–3), not no-op verification. Neither needs recursion —
  true under flat D5 and still true under the 2026-08-22 nesting
  amendment, because recursion lives in the compiler's `resolveImports`;
  each host resolves a `.chord` name the compiler hands it.
- **Stories may be organised as components** (D5 amendment,
  2026-08-22): a place fragment imports the people who stand in it, a
  chapter imports its places, the main file lists its chapters. The
  `[<name>.chord]` prefix and `Span.file` name the fragment a diagnostic
  is in, whatever depth it was reached at. Implementation is Phase 4 of
  `docs/work/tier-2-import-seam/plan.md`, GH #302.
- **Hosts resolve the site as `span.file ?? <main file>`** (D6
  amendment, 2026-08-22). `sharpee compose` stamps every compile
  diagnostic with the main story's path today
  (`packages/devkit/src/commands/compose.ts`); it must read `span.file`
  first so its `file:line:col` stderr line and the IDE's
  `ComposeDiagnostic.file` (already on the wire) name the fragment.
  Chord Writer then opens the right file at the right line with no
  IDE-side change beyond honoring a `.chord` path (GH #287).
- This ADR **decides language + compile semantics only**. It authorizes
  no implementation — a separate plan, gated on David's go-ahead, owns
  the code change, the `import phrasebook` migration audit, and the E2E
  spine (per the ADR-first workflow).

## Session

Session eb743f (2026-07-21, branch chord-foundations). Authored directly
from David's five rulings in conversation (D1–D6), no interview skill
run — every open question ADR-245 parked was resolved in the same
session. Follows ADR-247's completion (session 99aee6) as the next parked
Open Item taken up.

D6 amendment: session 2fa584 (2026-08-22, branch
feat/adr-321-world-index), ruled by David in conversation from the
measured #301 evidence; implementation is Phase 2 of
`docs/work/tier-2-import-seam/plan.md`.

D5 amendment: session c8aa87 (2026-08-22, branch
feat/adr-321-world-index), ruled by David in conversation from the
Secret Letter port's measured shape (3 imports today, ~50 at the end,
the Teisha edge already misplaced at 3); implementation is Phase 4 of
`docs/work/tier-2-import-seam/plan.md`.
