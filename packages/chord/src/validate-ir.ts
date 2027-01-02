/**
 * validate-ir.ts — the Story IR's own invariants, checked once over the
 * finished IR: the targets and shapes of grammar alterations, the `use`
 * line every extension's construct and word needs, kind nouns and the
 * block that names none, the classifier after `is a` and in a character
 * line's scope (a kind or a story trait), a `define action` that tests its
 * slot for identity with a named thing, composition and trait adjectives with their
 * settings, the opening's routine list, the story-event vocabulary, exits on a non-room, worn items, tool-gated gerunds, listeners,
 * who a `make … know` statement teaches, whom an `interrupts` line names, that every `initiative` row has an id of its own, conditional deadly exits, every door's connection, and the flag entity
 * that only holds a state for something else (a warning). Each is a fact of
 * the IR alone — no AST, no analyzer state —
 * so the compile reports it as its last analysis pass and the loader asks
 * the same function once before it builds a world. One rule, two callers.
 *
 * Public interface: validateIR(ir): Diagnostic[].
 * Owner context: @sharpee/chord (language frontend; browser-safe).
 *
 * References:
 * - ADR-389 D4 — the IR's invariants live here; the loader's backstop is one call.
 * - ADR-276 D1 (as amended by ADR-389) — compile is authoritative; the rule has one home.
 * - ADR-336 D3 — `ANALYSIS_PASSES` is the named list this joins as the last entry.
 * - ADR-270 D2/D3, ADR-382 D6 — alteration targets resolve story-first; removals match by shape.
 * - ADR-394 D2 — a classifier names a kind or a story trait.
 * - ADR-394 D4 — an action does not test its slot for identity with a named thing.
 * - ADR-394 D6 — a story action does not repeat standard grammar.
 * - ADR-394 D7 — a flag entity draws a warning.
 * - ADR-394 D9 — a story action runs no thing's own `on` clause and no bare head.
 * - ADR-400 D12 — only a character with a model can be made to know a topic.
 * - ADR-421 — an `interrupts` line names another person; a row's id is what a save keeps.
 * - ADR-405 — the story-event vocabulary matches the story's `emit` statements.
 */
import { nameInSentence } from './name-in-sentence.js';
import { KIND_NOUNS, TRAIT_ADJECTIVES } from './catalog.js';
import { type Diagnostic, DiagnosticBag } from './diagnostics.js';
import { nearest } from './edit-distance.js';
import type { IRActionDef, IREntity, IROnClause, IRTraitDef, StoryIR } from './ir.js';
import { collectStatements } from './ir-statements.js';
import { manifestForAdjective, manifestForKindNoun, manifestForMovementType } from './manifests/index.js';
import type { PatternElement } from '@sharpee/if-domain';
import { expandReadings, lowerParts, renderPattern, samePatternShape } from './patterns.js';
import { type Span, spanOf } from './span.js';
import { STDLIB_MANIFEST } from './stdlib-manifest.js';
import { collectStoryEvents } from './story-events.js';

/** The three routine names an opening list may hold (ADR-404 decision 6). */
const OPENING_ROUTINES: ReadonlySet<string> = new Set(['show-prologue', 'show-banner', 'do-first-look']);

/**
 * Check every invariant of a finished Story IR.
 *
 * @param ir the compiled Story IR
 * @returns the diagnostics, in report order; empty when the IR is sound
 */
export function validateIR(ir: StoryIR): Diagnostic[] {
  const diagnostics = new DiagnosticBag();
  const usedExtensions = new Set(ir.uses ?? []);
  const traitDefs = new Map(ir.traits.map((t) => [t.name, t]));

  // ADR-394 D2: a story trait is a classifier, so its name must not already
  // be a kind or a platform trait word — `is a container` and a composed
  // `scenery` would each mean two things.
  for (const trait of ir.traits) {
    const taken = takenTraitName(trait.name);
    if (taken !== null) {
      diagnostics.error(
        'analysis.trait-name-taken',
        `\`define trait ${trait.name}\`: \`${trait.name}\` is already ${taken}, so a trait of that name would mean two things wherever it is written. Give the trait a name of its own.`,
        trait.span,
      );
    }
  }

  // Grammar alterations name their targets against the story's own actions
  // and the generated stdlib manifest (ADR-276 census 1–3).
  const storyActionNames = new Set(ir.actions.map((a) => a.name));
  const stdlibBareNames = [...STDLIB_MANIFEST.actionIds].map((id) => id.slice('if.action.'.length));

  for (const ext of ir.grammarExtensions ?? []) {
    // Story-first (the shadowing semantic): a story-defined action of the
    // same name wins and needs no stdlib id.
    if (storyActionNames.has(ext.action)) continue;
    if (!STDLIB_MANIFEST.actionIds.has(`if.action.${ext.action}`)) {
      diagnostics.error(
        'analysis.extend-target',
        `\`extend action ${ext.action}\` — no story action or standard action has that name${suggestText(ext.action, [...storyActionNames, ...stdlibBareNames])}.`,
        ext.span,
      );
    }
  }
  for (const removal of ir.grammarRemovals ?? []) {
    // Removals name STANDARD actions only (ADR-270 D3) — a story action
    // has no standard-tier rules to remove.
    if (!STDLIB_MANIFEST.actionIds.has(`if.action.${removal.action}`)) {
      diagnostics.error(
        'analysis.removal-target',
        `\`remove from action ${removal.action}\` — no standard action has that name${suggestText(removal.action, stdlibBareNames)}.`,
        removal.span,
      );
      continue;
    }
    // Census 3: each removal pattern must match a standard-grammar shape,
    // by shape (ADR-382 D6): slot names ignored, words lowercased,
    // alternations as sets — the same samePatternShape the loader removes
    // by. The manifest's shapes are lowered by the same module that
    // lowers the registered rules, so agreement is structural. The loader
    // still checks the LIVE grammar when it removes: a shape the manifest
    // carries but the running parser does not is its own load-time fact.
    const shapes = STDLIB_MANIFEST.locales['en-US'].grammarShapes[`if.action.${removal.action}`] ?? [];
    for (const pattern of removal.patterns) {
      const parts = lowerParts(pattern.parts);
      if (!shapes.some((shape) => samePatternShape(shape, parts))) {
        diagnostics.error(
          'analysis.unmatched-removal-pattern',
          `\`remove from action ${removal.action}\` — no standard rule matches \`${renderPattern(parts)}\`. The action's standard patterns are: ${shapes.map((s) => `\`${renderPattern(s)}\``).join(', ') || '(none)'}.`,
          removal.span,
        );
      }
    }
  }

  // ADR-394 D6: a story action does not repeat standard grammar. A grammar
  // file is the standard grammar itself, and `extend action` blocks are
  // grammar extensions, not story actions; a reading whose standard shape
  // the story removes with `remove from action` is the deliberate route to
  // replacing a standard action.
  if (ir.grammarFile === undefined) {
    for (const action of ir.actions) {
      for (const pattern of action.patterns) {
        const repeated = repeatedStandardReading(lowerParts(pattern.parts, action.greedy ?? []), ir);
        if (repeated === null) continue;
        diagnostics.error(
          'analysis.repeats-standard-grammar',
          repeatsStandardGrammarMessage(repeated.reading, repeated.gerund),
          action.span,
        );
      }
    }
  }

  // ADR-261 D4, ADR-330 D1, ADR-376 D1, ADR-375 D1: a `use`-gated construct
  // is admitted only under its `use` line, and is never silently dead. The
  // declarations are read where they lie; the words inside clause bodies —
  // an `award`, a chapter condition, a sight read, a visibility write, a
  // `comes into sight` step — are found by one walk of the lowered tree,
  // each reported at the nearest enclosing span. One report per construct
  // kind for scoring, as the analyzer always gave.
  if (!usedExtensions.has('scoring')) {
    if (ir.scores.length > 0) {
      diagnostics.error(
        'analysis.scoring-needs-use',
        'A `score … worth N` line needs `use scoring` in the story header — without it the game has no score at all, and SCORE says so.',
        ir.scores[0].span,
      );
    }
    if (ir.ranks.length > 0) {
      diagnostics.error(
        'analysis.scoring-needs-use',
        'A `rank` rung needs `use scoring` in the story header — without it the game has no score at all, and SCORE says so.',
        ir.ranks[0].span,
      );
    }
  }
  if ((ir.chapters ?? []).length > 0 && !usedExtensions.has('chapters')) {
    diagnostics.error(
      'analysis.chapters-needs-use',
      'A `define chapters` block needs `use chapters` in the story header — chapters are an extension, on precisely when the header says so.',
      ir.chapters![0].span,
    );
  }
  // ADR-404: the opening list names each routine once, names only the three
  // routines, and names `show-prologue` only when there is a prologue. A
  // compile refuses each on its own line and leaves the line out of the
  // list, so this fires for IR that reached a loader without one. The list
  // carries no span of its own; the story's first line stands in.
  if (ir.opening !== undefined && ir.opening !== null) {
    const at = spanOf(1, 1);
    const seen = new Set<string>();
    for (const routine of ir.opening as readonly string[]) {
      if (!OPENING_ROUTINES.has(routine)) {
        diagnostics.error(
          'analysis.opening-unknown-routine',
          `The story's opening names \`${routine}\`, which is not a routine. An opening holds \`show-prologue\`, \`show-banner\` and \`do-first-look\`.`,
          at,
        );
        continue;
      }
      if (seen.has(routine)) {
        diagnostics.error(
          'analysis.opening-routine-repeated',
          `The story's opening names \`${routine}\` twice. An opening runs each routine once.`,
          at,
        );
        continue;
      }
      seen.add(routine);
      if (routine === 'show-prologue' && ir.meta.fields.prologue === undefined) {
        diagnostics.error(
          'analysis.opening-no-prologue',
          '`show-prologue` has nothing to show: the story header has no `prologue:` field.',
          at,
        );
      }
    }
  }
  // ADR-405: the story-event vocabulary is exactly the event ids the story's
  // `emit` statements name. A compile always records it that way, so this
  // fires for IR that reached a loader with a list written some other way:
  // a name left off it would let that story event print as prose. The list
  // carries no span of its own; the story's first line stands in.
  {
    const declared: readonly string[] = ir.storyEvents ?? [];
    const emitted = collectStoryEvents(ir);
    const declaredSet = new Set(declared);
    const emittedSet = new Set(emitted);
    const missing = emitted.filter((id) => !declaredSet.has(id));
    const surplus = declared.filter((id) => !emittedSet.has(id));
    if (missing.length > 0 || surplus.length > 0 || declared.length !== emitted.length) {
      const parts: string[] = [];
      if (missing.length > 0) parts.push(`it leaves out ${missing.map((id) => `\`${id}\``).join(', ')}`);
      if (surplus.length > 0) parts.push(`it names ${surplus.map((id) => `\`${id}\``).join(', ')}, which no \`emit\` raises`);
      if (parts.length === 0) parts.push('it names an event more than once');
      diagnostics.error(
        'analysis.story-events-mismatch',
        `The story's list of story events does not match its \`emit\` statements: ${parts.join('; ')}. The list is recorded by the compiler; compile the story again.`,
        spanOf(1, 1),
      );
    }
  }
  // ADR-394 D4: an action does not decide what happens by testing which
  // thing the player named; a response that belongs to one thing is written
  // on that thing. Slot-against-thing identity anywhere in a `define action`
  // (refusal, requirement, statement `when`, nested blocks, topic rows), and
  // a `select on` over an entity slot, are refused.
  for (const action of ir.actions) {
    const entitySlots = actionEntitySlots(action);
    if (entitySlots.size === 0) continue;
    for (const site of irNodes(action, action.span)) {
      const at = site.span ?? action.span;
      const kind = stringField(site.node, 'kind');
      if (kind === 'predicate' && stringField(site.node, 'pred') === 'is') {
        const identity = slotIdentity(site.node, entitySlots);
        if (identity !== null) {
          diagnostics.error('analysis.slot-identity-test', slotIdentityMessage(identity, action.name, ir), at);
        }
      } else if (kind === 'select-on') {
        const subject = objectField(site.node, 'subject');
        const slot = subject !== undefined && stringField(subject, 'kind') === 'slot' ? stringField(subject, 'name') : undefined;
        if (slot !== undefined && entitySlots.has(slot)) {
          diagnostics.error(
            'analysis.slot-identity-test',
            `\`select on the ${slot}\` picks a response by which thing the player named. A response that belongs to one thing is written on that thing: in its \`create\` block, write \`after the player ${action.name}\` to react once the action succeeds, or give it a trait whose \`on the player ${action.name}\` clause refuses or answers in the action's place. To ask what sort of thing it is, test \`the ${slot} is a <kind or trait>\`.`,
            at,
          );
        }
      }
    }
  }

  let awardReported = false;
  for (const site of irNodes(ir, undefined)) {
    const kind = stringField(site.node, 'kind');
    const at = site.span ?? HEADER_SPAN;
    if (kind === 'award') {
      if (!usedExtensions.has('scoring') && !awardReported) {
        awardReported = true;
        diagnostics.error(
          'analysis.scoring-needs-use',
          'An `award` statement needs `use scoring` in the story header — without it the game has no score at all, and SCORE says so.',
          at,
        );
      }
    } else if (kind === 'predicate' && stringField(site.node, 'pred') === 'is-a') {
      // ADR-394 D2: `is a <word>` names a kind or a story trait, or it
      // could only ever be false.
      const object = objectField(site.node, 'object');
      const classifier = object !== undefined && stringField(object, 'kind') === 'symbol' ? stringField(object, 'name') : undefined;
      if (classifier !== undefined && !isClassifier(classifier, traitDefs)) {
        diagnostics.error('analysis.unknown-classifier', unknownClassifierMessage(classifier, 'is', traitDefs), at);
      }
    } else if (kind === 'classifier') {
      // ADR-394 D2, the character lines' half: a scope's `a <word>`
      // (`never harms a servant`) classifies by the same rule as `is a`.
      const classifier = stringField(site.node, 'value');
      if (classifier !== undefined && !isClassifier(classifier, traitDefs)) {
        diagnostics.error('analysis.unknown-classifier', unknownClassifierMessage(classifier, 'scope', traitDefs), at);
      }
    } else if (kind === 'chapter' && stringField(site.node, 'relation') !== undefined) {
      if (!usedExtensions.has('chapters')) {
        diagnostics.error(
          'analysis.chapters-needs-use',
          `\`${stringField(site.node, 'relation')} <chapter>\` reads a chapter — add \`use chapters\` and a \`define chapters\` block to the story.`,
          at,
        );
      }
    } else {
      if (!usedExtensions.has('expanses')) {
        // ADR-376 D6, D7: the sight reads, the visibility write and the
        // `comes into sight` step anchor (an `{ owner, state }` pair).
        const word =
          kind === 'in-sight'
            ? 'is in sight'
            : kind === 'sight-band'
              ? `is ${(stringField(site.node, 'band') ?? '').replace(/-/g, ' ')}`
              : kind === 'expanse-visibility'
                ? 'set … visibility'
                : kind === undefined && stringField(site.node, 'state') === 'in sight' && stringField(site.node, 'owner') !== undefined
                  ? 'comes into sight'
                  : null;
        if (word !== null) {
          diagnostics.error(
            'analysis.expanses-needs-use',
            `\`${word}\` is \`use expanses\` vocabulary — add \`use expanses\` to the story header.`,
            at,
          );
        }
      }
      if (!usedExtensions.has('sailing')) {
        // ADR-375 D2, D4, D5, D7: the wind and sails writes, a bearing on a
        // start or a heading read, `in irons` and the sails read. The sails
        // kind names a statement (it carries `stmtWhen`) or a condition.
        const hasBearing = numberField(site.node, 'bearing') !== undefined;
        const word =
          kind === 'expanse-wind'
            ? 'set … wind'
            : kind === 'vehicle-sails'
              ? hasOwnField(site.node, 'stmtWhen')
                ? 'set … sails'
                : 'sails are <setting>'
              : kind === 'vehicle-start' && hasBearing
                ? 'heading <n> degrees'
                : kind === 'vehicle-heading' && hasBearing
                  ? 'is heading <n> degrees'
                  : kind === 'in-irons'
                    ? 'is in irons'
                    : null;
        if (word !== null) {
          diagnostics.error(
            'analysis.sailing-needs-use',
            `\`${word}\` is \`use sailing\` vocabulary — add \`use sailing\` to the story header.`,
            at,
          );
        }
      }
    }
  }

  for (const entity of ir.entities) {
    // ADR-227: `<direction> is deadly while <condition>: <phrase>` is
    // parsed and lowered, but the conditional deadly exit is post-scope —
    // the loader has no wiring for the condition, so the IR refuses it.
    for (const deadly of entity.deadlyExits) {
      if (deadly.condition !== null) {
        diagnostics.error(
          'analysis.deadly-while-unsupported',
          '`is deadly while <condition>` is not wired yet — the conditional deadly exit is post-scope. Use an unconditional `is deadly:` or an `on going` clause with `kill the player when <condition>`.',
          deadly.span,
        );
      }
    }
    // Census 17 (discovered in Phase 1 — the phrasebook fixtures compiled
    // `a thing` clean): kind nouns are the closed catalog set the loader's
    // entity builder switches on.
    for (const k of entity.kinds) {
      // ADR-366 D12, ADR-376 D2: an extension's kind noun is admitted only
      // under its `use` line.
      const contributedKind = manifestForKindNoun(k.name);
      if (contributedKind && !contributedKind.core && !usedExtensions.has(contributedKind.name)) {
        diagnostics.error(
          `analysis.${contributedKind.name}-needs-use`,
          `\`${entity.name}\`: \`a ${k.name}\` is \`use ${contributedKind.name}\` vocabulary — add \`use ${contributedKind.name}\` to the story header.`,
          k.span,
        );
      } else if (!KIND_NOUNS.has(k.name) && !contributedKind) {
        diagnostics.error(
          'analysis.unknown-kind-noun',
          `\`${entity.name}\`: unknown kind noun \`${k.name}\`.`,
          k.span,
        );
      }
      // ADR-359 D1: a kind cannot come and go, so it never takes `while`.
      if (k.condition !== null) {
        diagnostics.error(
          'analysis.conditional-kind',
          `\`${entity.name}\`: a kind cannot come and go — remove the \`while\` condition from \`a ${k.name}\`.`,
          k.span,
        );
      }
    }
    // ADR-359 D1: `a thing` beside another kind names the fix — every
    // kind but room and region is already a thing.
    const hasThing = entity.kinds.some((k) => k.name === 'thing');
    const kindWithThing = hasThing ? entity.kinds.find((k) => k.name !== 'thing') : undefined;
    if (kindWithThing) {
      diagnostics.error(
        'analysis.thing-with-kind',
        thingWithKindMessage(entity.name, kindWithThing.name),
        kindWithThing.span,
      );
    } else if (entity.kinds.length > 1) {
      // Census 18 (discovered in Phase 1): one kind noun per entity.
      diagnostics.error(
        'analysis.multiple-kind-nouns',
        `\`${entity.name}\` declares more than one kind noun.`,
        entity.kinds[1].span,
      );
    }

    // `servings <n>` counts the bites or sips of something eaten or drunk,
    // so it means nothing on a block that is neither.
    if (entity.servings !== undefined && !entity.traits.some((t) => t.name === 'edible' || t.name === 'drinkable')) {
      diagnostics.error(
        'analysis.servings-owner',
        `\`servings\` says how many bites or sips \`${entity.name}\` has — add \`edible\` or \`drinkable\` beside its kind.`,
        entity.span,
      );
    }

    // `opens when unlocked` is what a lockable, openable thing does when its
    // lock turns; `closes when switched off` is what a switchable, openable
    // thing does when it goes off. A door is openable by construction; any
    // other kind says `openable`.
    const isOpenable = entity.kinds[0]?.name === 'door' || entity.traits.some((t) => t.name === 'openable');
    if (entity.opensWhenUnlocked) {
      if (!entity.traits.some((t) => t.name === 'lockable')) {
        diagnostics.error(
          'analysis.opens-when-not-lockable',
          `\`opens when unlocked\` says what \`${entity.name}\` does when its lock turns — a thing with a lock is \`lockable\`. Add it beside its kind.`,
          entity.span,
        );
      } else if (!isOpenable) {
        diagnostics.error(
          'analysis.opens-when-not-openable',
          `\`opens when unlocked\` needs something to open — \`${entity.name}\` is lockable but not openable. Add \`openable\` beside \`lockable\`.`,
          entity.span,
        );
      }
    }
    if (entity.closesWhenSwitchedOff) {
      if (!entity.traits.some((t) => t.name === 'switchable')) {
        diagnostics.error(
          'analysis.closes-when-not-switchable',
          `\`closes when switched off\` says what \`${entity.name}\` does when it goes off — a thing that goes off is \`switchable\`. Add it beside its kind.`,
          entity.span,
        );
      } else if (!isOpenable) {
        diagnostics.error(
          'analysis.closes-when-not-openable',
          `\`closes when switched off\` needs something to close — \`${entity.name}\` is switchable but not openable. Add \`openable\` beside \`switchable\`.`,
          entity.span,
        );
      }
    }

    // ADR-359 D1: every block names its kind. A kind noun written bare is
    // named as such below, so it does not also report as missing.
    if (entity.kinds.length === 0 && !entity.traits.some((t) => KIND_NOUNS.has(t.name))) {
      diagnostics.error(
        'analysis.missing-kind-noun',
        `\`${entity.name}\` names no kind. Begin its block with one: \`a room\`, \`a door\`, \`a person\`, \`a container\`, \`a supporter\`, \`a region\`, or \`a thing\` for anything that is not a room, door, person, container, supporter or region.`,
        entity.span,
      );
    }

    // ADR-366 D12, ADR-376 D1, ADR-375 D1: an extension's words on an
    // entity are admitted only under its `use` line — the movement type,
    // the expanse's lines and placement, the sailing lines. One report per
    // entity and extension; `an expanse` itself reported with the kinds.
    const movementManifest = entity.vehicle ? manifestForMovementType(entity.vehicle.movement) : null;
    if (entity.vehicle && movementManifest && !movementManifest.core && !usedExtensions.has(movementManifest.name)) {
      diagnostics.error(
        `analysis.${movementManifest.name}-needs-use`,
        `\`movement: ${entity.vehicle.movement}\` is \`use ${movementManifest.name}\` vocabulary — add \`use ${movementManifest.name}\` to the story header.`,
        entity.span,
      );
    }
    const isExpanse = entity.kinds.some((k) => k.name === 'expanse');
    const expansesNamed = isExpanse || movementManifest?.name === 'expanses';
    const writesExpanses =
      entity.expanse !== undefined ||
      entity.sight !== undefined ||
      entity.seenFromAfar !== undefined ||
      entity.placement?.at !== undefined;
    if (!usedExtensions.has('expanses') && writesExpanses && !expansesNamed) {
      diagnostics.error(
        'analysis.expanses-needs-use',
        `\`${entity.name}\` writes \`use expanses\` vocabulary — add \`use expanses\` to the story header.`,
        entity.span,
      );
    }
    const writesSailing =
      entity.expanse?.wind !== undefined ||
      entity.vehicle?.sailing !== undefined ||
      entity.vehicle?.sails !== undefined ||
      (entity.vehicle?.commands ?? []).includes('naval');
    if (!usedExtensions.has('sailing') && writesSailing) {
      diagnostics.error(
        'analysis.sailing-needs-use',
        `\`${entity.name}\` writes \`use sailing\` vocabulary — add \`use sailing\` to the story header.`,
        entity.span,
      );
    }

    // ADR-289 D6: exits leave a room. An expanse's blocked-exit lines are
    // its edges (ADR-376 D8), read as such by the expanse builder.
    const isRoom = entity.kinds.some((k) => k.name === 'room');
    if (!isRoom) {
      const stray = entity.exits[0] ?? (isExpanse ? undefined : entity.blockedExits[0]) ?? entity.deadlyExits[0];
      if (stray) {
        diagnostics.error(
          'analysis.exit-non-room',
          `Exits belong to rooms — \`${entity.name}\` is not a room. Remove the line, or make this block \`a room\`.`,
          stray.span,
        );
      }
    }
    // ADR-401 D1: `to outside` leads to a different room as the vehicle
    // moves, and a way with no fixed room carries no sound.
    for (const exit of entity.exits) {
      if (!exit.audible || exit.to.kind !== 'outside') continue;
      diagnostics.error(
        'analysis.audible-outside',
        `An exit \`to outside\` carries no sound, because where it leads changes as the vehicle moves. Remove \`audible\` from it.`,
        exit.span,
      );
    }

    // ADR-215: extension vocabulary is admitted only under its `use` line
    // (core manifests — npc — always), and its `with`-fields are the
    // manifest's closed, typed set — an unknown key or a mistyped value is
    // refused here, never dropped at the loader. `[ … ]` list values exist
    // only as manifest list fields.
    for (const comp of entity.traits) {
      const contributed = manifestForAdjective(comp.name);
      if (!contributed) {
        for (const cfg of comp.config) {
          if (cfg.valueKind === 'list') {
            diagnostics.error(
              'analysis.config-list-host',
              `A list of rooms belongs to a word that takes one, such as \`patrol\` with its \`route\` — \`${comp.name}\` has none.`,
              comp.span,
            );
          }
        }
        continue;
      }
      if (!contributed.manifest.core && !usedExtensions.has(contributed.manifest.name)) {
        diagnostics.error(
          'analysis.extension-not-used',
          `\`${comp.name}\` is \`${contributed.manifest.name}\` extension vocabulary — add \`use ${contributed.manifest.name}\` to the story header.`,
          comp.span,
        );
        continue;
      }
      for (const cfg of comp.config) {
        const field = contributed.adjective.fields.find((f) => f.key === cfg.key);
        if (!field) {
          const known = contributed.adjective.fields.map((f) => f.key).join(', ');
          diagnostics.error(
            'analysis.extension-config-key',
            `\`${cfg.key}\` is not a \`${comp.name}\` field — known fields: ${known}.`,
            comp.span,
          );
        } else if (field.valueKind !== cfg.valueKind) {
          diagnostics.error(
            'analysis.extension-config-value',
            `\`${cfg.key}\` takes a ${field.valueKind} value, not ${cfg.valueKind === 'name' ? 'an entity name' : `a ${cfg.valueKind}`}.`,
            comp.span,
          );
        }
      }
    }

    for (const comp of entity.traits) {
      // ADR-359 D1: a kind noun written bare (`scenery, container`) reads
      // as a trait; name the fix instead of an undeclared-trait error.
      if (KIND_NOUNS.has(comp.name)) {
        if (hasThing && comp.name !== 'thing') {
          diagnostics.error('analysis.thing-with-kind', thingWithKindMessage(entity.name, comp.name), comp.span);
        } else {
          diagnostics.error(
            'analysis.kind-noun-needs-article',
            `\`${entity.name}\`: \`${comp.name}\` is a kind and takes an article — write \`a ${comp.name}\`.`,
            comp.span,
          );
        }
        continue;
      }
      // ADR-369 D1: `transparent` is a container word, and unconditional —
      // the flag is a property of the thing, not a state the story toggles.
      // Checked ahead of the generic conditional gate so its message wins.
      // ADR-371 D3: `settable` reads the thing's own `states, reversible:`
      // line — a dial goes anywhere; a forward-only set is a phase, not a dial.
      if (comp.name === 'settable') {
        if (entity.stateGroups.length === 0) {
          diagnostics.error(
            'analysis.settable-states',
            `\`settable\` needs the values to set \`${entity.name}\` to — add a \`states, reversible: <first>, <second>, …\` line to its block.`,
            comp.span,
          );
          continue;
        }
        const dials = entity.stateGroups.filter((group) => group.reversible && group.trait === undefined);
        if (dials.length > 1) {
          diagnostics.error(
            'analysis.settable-two-dials',
            `\`${entity.name}\` is settable, so one reversible \`states\` line is its dial, and it has ${dials.length}: ${dials.map((g) => `\`${g.name ?? 'states'}\``).join(', ')}. Leave \`reversible\` on one of them.`,
            comp.span,
          );
          continue;
        }
        if (dials.length === 0) {
          diagnostics.error(
            'analysis.settable-irreversible',
            `\`${entity.name}\` is settable but its states march forward only — a dial goes anywhere, so write \`states, reversible: …\`.`,
            comp.span,
          );
          continue;
        }
      }
      // ADR-374 D10: power is what is inside a device — so a switchable
      // container, nothing else.
      if (comp.name === 'powered') {
        if (!entity.traits.some((t) => t.name === 'switchable')) {
          diagnostics.error(
            'analysis.powered-not-switchable',
            `\`powered by\` says what \`${entity.name}\` needs inside it to run — a thing that runs is \`switchable\`. Add it beside \`powered by\`.`,
            comp.span,
          );
          continue;
        }
        if ((entity.kinds[0]?.name ?? 'thing') !== 'container') {
          diagnostics.error(
            'analysis.powered-not-container',
            `\`${entity.name}\` holds its power inside it, so it is \`a container\` — write \`a container, switchable, powered by …\`.`,
            comp.span,
          );
          continue;
        }
      }
      // ADR-374 D3: night vision is a property of whoever looks — a
      // person, and unconditionally.
      if (comp.name === 'night-vision') {
        const kind = entity.kinds[0]?.name ?? 'thing';
        if (kind !== 'person') {
          diagnostics.error(
            'analysis.night-vision-not-person',
            `\`night-vision\` is how a person sees — \`${entity.name}\` is a ${kind}. Give it to the one who looks.`,
            comp.span,
          );
          continue;
        }
        if (comp.condition !== null) {
          diagnostics.error(
            'analysis.conditional-composition-unsupported',
            `\`night-vision\` is what \`${entity.name}\` is, not a state it changes — write it without \`while\`.`,
            comp.span,
          );
          continue;
        }
      }
      // ADR-401 D1: acute hearing is a property of whoever listens — a
      // person, and unconditionally.
      if (comp.name === 'acute-hearing') {
        const kind = entity.kinds[0]?.name ?? 'thing';
        if (kind !== 'person') {
          diagnostics.error(
            'analysis.acute-hearing-not-person',
            `\`acute-hearing\` is how a person hears, and \`${entity.name}\` is a ${kind}. Give it to the one who listens.`,
            comp.span,
          );
          continue;
        }
        if (comp.condition !== null) {
          diagnostics.error(
            'analysis.conditional-composition-unsupported',
            `\`acute-hearing\` is what \`${entity.name}\` is, not a state it changes. Write it without \`while\`.`,
            comp.span,
          );
          continue;
        }
      }
      if (comp.name === 'transparent') {
        const kind = entity.kinds[0]?.name ?? 'thing';
        // ADR-366 D2, D3: a vehicle the player is in composes a container,
        // and the enclosure rule reads `transparent` on it for seeing out.
        if (kind !== 'container' && kind !== 'vehicle') {
          diagnostics.error(
            'analysis.transparent-not-container',
            `\`transparent\` is a container word — \`${entity.name}\` is a ${kind}. A thing that shows what is inside it is \`a container, transparent\`.`,
            comp.span,
          );
          continue;
        }
        if (comp.condition !== null) {
          diagnostics.error(
            'analysis.transparent-conditional',
            `\`transparent\` is what \`${entity.name}\` is, not a state it changes — write it without \`while\`.`,
            comp.span,
          );
          continue;
        }
      }
      // ADR-373 D1/D4: `detachable` qualifies `attached to`, `fragile`
      // qualifies `breakable` — neither means anything alone.
      if (comp.name === 'detachable' && !entity.traits.some((t) => t.name === 'attached')) {
        diagnostics.error(
          'analysis.detachable-not-attached',
          `\`detachable\` says how \`${entity.name}\` comes free of what holds it — add \`attached to <the thing>\` beside it.`,
          comp.span,
        );
        continue;
      }
      if (comp.name === 'fragile' && !entity.traits.some((t) => t.name === 'breakable')) {
        diagnostics.error(
          'analysis.fragile-not-breakable',
          `\`fragile\` says \`${entity.name}\` breaks when dropped or thrown — add \`breakable\` beside it.`,
          comp.span,
        );
        continue;
      }
      // Census 14: conditional composition legality — room-`dark`, or a
      // declared trait whose clauses are ALL NPC-behavior-shaped (`on
      // every turn …`).
      if (comp.condition !== null) {
        const def = traitDefs.get(comp.name);
        const npcShaped =
          def !== undefined && def.onClauses.length > 0 && def.onClauses.every((c) => c.binding === 'every-turn');
        if (!(comp.name === 'dark' && isRoom) && !npcShaped) {
          diagnostics.error(
            'analysis.conditional-composition-unsupported',
            `Conditional composition isn't supported for \`${comp.name}\` — move the condition inside the trait (\`on the player <action>\` clauses can test it) or split the behavior.`,
            comp.span,
          );
          continue;
        }
      }
      // Census 11: `dark` is room-only (the room builder consumes it).
      if (comp.name === 'dark' && !isRoom) {
        diagnostics.error('analysis.dark-rooms-only', '`dark` applies to rooms only.', comp.span);
        continue;
      }
      // Census 10 (ADR-276 Phase 6): the hiding-position domain is the
      // manifest's closed set (ratchet G3, one source with the loader).
      if (comp.name === 'hiding-spot') {
        const position = comp.config.find((c) => c.key === 'position')?.value;
        if (position !== undefined && !STDLIB_MANIFEST.hidingPositions.includes(position)) {
          const list = [...STDLIB_MANIFEST.hidingPositions];
          const listed = `${list.slice(0, -1).join(', ')}, or ${list[list.length - 1]}`;
          diagnostics.error(
            'analysis.unknown-hiding-position',
            `\`${position}\` is not a hiding position — use ${listed}.`,
            comp.span,
          );
        }
      }

      // Census 9: a `patrol` NPC needs a route. A route whose entries all
      // failed to resolve has already errored through the unknown-entity
      // gate — only a MISSING route reports here (an emptied list is
      // hand-built IR, refused where the behavior is built).
      if (comp.name === 'patrol' && !comp.config.some((c) => c.key === 'route')) {
        diagnostics.error(
          'analysis.patrol-needs-route',
          'A `patrol` person needs a `route` section — write `route` on a line of its own, and each room on a line under it.',
          comp.span,
        );
      }
      // ADR-372 D5: a price is a whole number in a currency some playable
      // character carries as a counter — the buyer's own purse.
      if (comp.name === 'costs') {
        const price = comp.config.find((c) => c.key === 'price');
        const currency = comp.config.find((c) => c.key === 'currency');
        if (price && !/^\d+$/.test(price.value)) {
          diagnostics.error(
            'analysis.costs-price',
            `\`costs ${price.value}\` — a price is a whole number of a currency, e.g. \`costs 3 credits\`.`,
            comp.span,
          );
        } else if (price && currency && !ir.entities.some((e) => e.isPlayable && e.counters.some((k) => k.name === currency.value))) {
          diagnostics.error(
            'analysis.costs-counter-unknown',
            `\`costs ${price.value} ${currency.value}\` on \`${entity.name}\` — no playable character carries a \`${currency.value}\` counter, so nothing could pay. Give the player character \`counter ${currency.value} starts <n>\`.`,
            comp.span,
          );
        }
      }
      // Census 15: neither a v1 adjective, nor extension vocabulary, nor
      // a declared `define trait`.
      if (!TRAIT_ADJECTIVES.has(comp.name) && !manifestForAdjective(comp.name) && !traitDefs.has(comp.name)) {
        diagnostics.error(
          'analysis.trait-not-declared',
          `Trait \`${comp.name}\` is not declared (\`define trait ${comp.name}\`) and is not a v1 adjective.`,
          comp.span,
        );
      }

      // Census 4/6 (ADR-276 Phase 5): setting value domains from the
      // manifest's schema slice. Extension traits run only when admitted —
      // the extension gate above owns the `use`-missing case. The
      // number domain needs no check here: valueKind mismatch is already
      // `analysis.extension-config-value` (census 5 was pre-gated).
      const schema = STDLIB_MANIFEST.settingSchema[comp.name];
      if (schema) {
        const contributed = manifestForAdjective(comp.name);
        const admitted =
          !contributed || contributed.manifest.core || usedExtensions.has(contributed.manifest.name);
        if (admitted) {
          for (const cfg of comp.config) {
            // Keyless v1 entity ref (`lockable with the iron key`): the
            // parser stores it under the empty key; the schema's one
            // entity-ref entry supplies the message label.
            const label =
              cfg.key !== '' ? cfg.key : Object.keys(schema).find((k) => schema[k] === 'entity-ref') ?? cfg.key;
            const type = schema[label];
            if (type === 'boolean' && cfg.value !== 'true' && cfg.value !== 'false') {
              diagnostics.error(
                'analysis.setting-not-boolean',
                `\`${entity.name}\`: \`${label}\` takes \`true\` or \`false\`, got \`${cfg.value}\`.`,
                comp.span,
              );
            } else if (type === 'entity-ref' && cfg.valueKind === 'name' && !resolveConfigEntity(ir, cfg.value)) {
              diagnostics.error(
                'analysis.setting-names-no-entity',
                `\`${cfg.value}\` (config \`${label}\`) names no entity.`,
                comp.span,
              );
            }
          }
        }
      } else if (traitDefs.has(comp.name)) {
        // Census 6 (declared traits, IR-internal): a `with <key> <name>`
        // value resolves against the story's entities — mirroring the
        // loader's duck-typing on valueKind exactly (the declared field
        // type is not consulted; behavior parity over strictness).
        for (const cfg of comp.config) {
          if (cfg.valueKind === 'name' && !resolveConfigEntity(ir, cfg.value)) {
            diagnostics.error(
              'analysis.setting-names-no-entity',
              `\`${cfg.value}\` (config \`${cfg.key}\`) names no entity.`,
              comp.span,
            );
          }
        }
      }
    }

    // Census 12: what a character wears must be wearable — every wearer,
    // since the loader dresses NPCs and the role holder alike (ADR-327 D10).
    for (const wornId of entity.wears) {
      const worn = ir.entities.find((e) => e.id === wornId);
      if (worn && !worn.traits.some((t) => t.name === 'wearable')) {
        diagnostics.error(
          'analysis.worn-not-wearable',
          `\`${wornId}\` is worn by \`${entity.name}\` but is not wearable.`,
          worn.span,
        );
      }
    }
  }

  // Census 13: tool-gated gerunds (ADR-230 D3c) — exactly one
  // implementation. The Chord surfaces (entity clause, composed-trait
  // clause) are the only surfaces a Chord story has: the ADR-090
  // capability surface was reachable only through a TS hatch, and hatches
  // are gone (ADR-361), so both halves are decided here.
  // ADR-374 D6: only a listener hears — `after hearing` on anything else
  // would never fire. A person with acute hearing is a listener too
  // (ADR-401 D1).
  for (const entity of ir.entities) {
    if (entity.traits.some((t) => t.name === 'listener' || t.name === 'acute-hearing')) continue;
    for (const clause of entity.onClauses) {
      // ADR-400 D12: a spoken line reaches a person by any sense.
      if (clause.action !== 'hearing' || clause.binding === 'every-turn' || clause.line !== undefined) continue;
      diagnostics.error(
        'analysis.hearing-not-listener',
        `\`${entity.name}\` reacts to a sound but cannot hear one — add \`listener\` to it.`,
        clause.span,
      );
    }
  }

  // ADR-421 D3 and ADR-388 D2: the author's own mistakes are reported where
  // the lines are read; these hold for any IR, however it was made.
  const personIds = new Set(ir.entities.filter((e) => e.kinds.some((k) => k.name === 'person')).map((e) => e.id));
  for (const entity of ir.entities) {
    for (const line of entity.character?.interrupts ?? []) {
      if (line.target !== entity.id && personIds.has(line.target)) continue;
      diagnostics.error('analysis.interrupts-target', `\`${entity.name}\`: an \`interrupts\` line names \`${line.target}\`, which is not another person in the story.`, line.span);
    }
    const rowIds = new Set<string>();
    for (const row of entity.initiative ?? []) {
      if (row.id && !rowIds.has(row.id)) {
        rowIds.add(row.id);
        continue;
      }
      diagnostics.error('analysis.initiative-row-id', `\`${entity.name}\`: an \`initiative\` row has ${row.id ? `the same id as another, \`${row.id}\`` : 'no id'}, so a save could not keep its place.`, row.span);
    }
  }

  // ADR-400 D12: knowledge lives on the character model, so whoever is made
  // to know a topic must have one. `the player` is whoever holds the role,
  // so every playable person needs it.
  for (const stmt of collectStatements(ir, 'know')) {
    const who = stmt.character;
    const learners = who.kind === 'player' ? ir.entities.filter((e) => e.isPlayable)
      : who.kind === 'entity' ? ir.entities.filter((e) => e.id === who.id) : [];
    if (learners.length > 0 && learners.every((e) => e.character !== undefined)) continue;
    const named = learners.find((e) => e.character === undefined)?.name;
    diagnostics.error(
      'analysis.know-not-character',
      named === undefined
        ? '`make … know` names who learns — a character declared in this story, or `the player`.'
        : `\`${named}\` cannot know a topic: only a person with a character line (\`mood\`, \`knows\`, a feeling, a goal) keeps knowledge. Add one to that block, e.g. \`mood calm\`.`,
      stmt.span,
    );
  }

  // ADR-423 changes 30 and 31: a mood and a feeling live there too. `it`, a
  // slot and the match are people known only in play, where the loader asks.
  const feelers = (from: object) => [...collectStatements(from, 'change-mood'), ...collectStatements(from, 'make-feeling')];
  for (const trait of ir.traits) {
    const own = feelers(trait).find((stmt) => stmt.person.kind === 'it');
    const carrier = own && ir.entities.find((e) => e.character === undefined && e.traits.some((one) => one.name === trait.name));
    if (!carrier) continue;
    diagnostics.error(
      'analysis.feeler-not-character',
      `\`${trait.name}\` changes a mood or a feeling of whoever carries it, and \`${carrier.name}\` carries it with no line about an inner life. ${personIds.has(carrier.id) ? 'Add one to that block, e.g. `mood calm`.' : 'Only a person has one.'}`,
      own.span,
    );
  }
  for (const stmt of feelers(ir)) {
    const who = stmt.person;
    const people = who.kind === 'player' ? ir.entities.filter((e) => e.isPlayable)
      : who.kind === 'entity' ? ir.entities.filter((e) => e.id === who.id && personIds.has(e.id)) : [];
    const named = people.find((e) => e.character === undefined)?.name;
    if (named === undefined) continue;
    diagnostics.error(
      'analysis.feeler-not-character',
      `\`${named}\` has no line about their inner life, so there is no mood or feeling to change. Add one to that block, e.g. \`mood calm\`.`,
      stmt.span,
    );
  }

  // ADR-423 change 10: a trait's clause that names nobody is its carrier's own
  // act, and only a person acts.
  for (const trait of ir.traits) {
    const clause = trait.onClauses.find((one) => one.binding === 'self' && one.action !== 'hearing');
    const carriers = ir.entities.filter((entity) => entity.traits.some((one) => one.name === trait.name));
    if (!clause || carriers.length === 0 || carriers.some((entity) => personIds.has(entity.id))) continue;
    diagnostics.warning(
      'analysis.trait-act-without-person',
      `This clause names nobody, so it is about what the one who carries \`${trait.name}\` does. No person carries it, so it never runs. Name who acts: \`${clause.clauseKind} the player ${clause.action.replace(/_/g, ' ')}\`.`,
      clause.actionSpan ?? clause.span,
    );
  }

  const TOOL_GATED_GERUNDS = [
    { adjective: 'cuttable', gerund: 'cutting' },
    { adjective: 'diggable', gerund: 'digging' },
    { adjective: 'flammable', gerund: 'burning' }, // ADR-371 D2
  ] as const;
  const gerundSurface = (c: IROnClause, gerund: string): boolean =>
    c.clauseKind === 'on' && c.action === gerund && c.binding !== 'every-turn';
  for (const { adjective, gerund } of TOOL_GATED_GERUNDS) {
    for (const entity of ir.entities) {
      const site = entity.traits.find((t) => t.name === adjective);
      if (!site) continue;
      let surfaces = 0;
      if (entity.onClauses.some((c) => gerundSurface(c, gerund))) surfaces++;
      for (const comp of entity.traits) {
        const def = traitDefs.get(comp.name);
        if (def?.onClauses.some((c) => gerundSurface(c, gerund))) surfaces++;
      }
      if (surfaces > 1) {
        diagnostics.error(
          'analysis.gerund-implementation',
          `\`${entity.name}\` has ${surfaces} ${gerund} implementations — a ${adjective} entity registers exactly one (one \`on ${gerund} it\` clause or one capability behavior).`,
          site.span,
        );
      } else if (surfaces === 0) {
        diagnostics.error(
          'analysis.gerund-implementation',
          `\`${entity.name}\` is ${adjective} but registers no ${gerund} implementation — add \`on ${gerund} it:\` (or compose a trait that has one).`,
          site.span,
        );
      }
    }
  }

  // ADR-234 D3: a declared door no `through` exit line references is
  // unanswerable — its room pair could never resolve — so it is refused
  // here, over the IR's exits, the same hard class as a memberless region.
  const referencedDoors = new Set<string>();
  for (const owner of ir.entities) {
    for (const exit of owner.exits) {
      if (exit.via !== null && exit.via !== '') referencedDoors.add(exit.via);
    }
  }
  for (const door of ir.entities) {
    if (!door.kinds.some((k) => k.name === 'door') || referencedDoors.has(door.id)) continue;
    diagnostics.error(
      'analysis.door-unconnected',
      `Door \`${door.name}\` is never referenced by a \`through\` exit line — an unconnected door is unanswerable (its room pair could never resolve). Add \`<direction> to the <room> through the ${door.name}\` on a room.`,
      door.span,
    );
  }

  // ADR-394 D7: a thing that is never anywhere, never described, has no
  // clauses of its own, and is only ever changed and tested is holding a
  // state for something else. A warning: it refuses nothing.
  const references = entityReferences(ir);
  for (const entity of ir.entities) {
    if (isFlagEntity(entity, references.get(entity.id), traitDefs)) {
      diagnostics.warning('analysis.flag-entity', flagEntityMessage(entity), entity.span);
    }
  }

  return [...diagnostics.all()];
}

/** How an entity is referenced across the IR: as a held state's owner, or any other way. */
interface EntityReferences {
  /** `change <thing> to <state>` targets and `<thing> is <state>` subjects. */
  stateOnly: number;
  /** Every other mention: a placement, a `move`, a held or worn line, a value, a setting. */
  other: number;
}

/**
 * Count every reference to every entity in the IR. An IR field that names
 * an entity carries its id, as an `{ kind: 'entity' }` value or a bare id
 * string, so any string equal to an entity id counts; a trait setting names
 * its entity by name or alias. A string that only happens to equal an id
 * counts as a reference too, which can only withhold a warning, never add one.
 *
 * @param ir the compiled Story IR
 * @returns the references by entity id; an entity referenced nowhere is absent
 */
function entityReferences(ir: StoryIR): Map<string, EntityReferences> {
  const ids = new Set(ir.entities.map((e) => e.id));
  const byName = new Map<string, string>();
  for (const e of ir.entities) {
    for (const name of [e.name.toLowerCase(), ...e.aka]) if (!byName.has(name)) byName.set(name, e.id);
  }
  const references = new Map<string, EntityReferences>();
  const count = (id: string, how: keyof EntityReferences): void => {
    const counted = references.get(id) ?? { stateOnly: 0, other: 0 };
    counted[how]++;
    references.set(id, counted);
  };
  const visit = (node: object, skip: ReadonlySet<string>): void => {
    const kind = stringField(node, 'kind');
    const stateKey = kind === 'change' ? 'entity' : kind === 'predicate' && stringField(node, 'pred') === 'is' ? 'subject' : undefined;
    const asked = stateKey !== undefined ? objectField(node, stateKey) : undefined;
    // `<owner>'s <group>` is a question about the owner's state too.
    const stateTarget = asked !== undefined && stringField(asked, 'kind') === 'state' ? objectField(asked, 'base') : asked;
    const stateOwner = stateTarget !== undefined && stringField(stateTarget, 'kind') === 'entity' ? stringField(stateTarget, 'id') : undefined;
    if (stateKey !== undefined && stateOwner !== undefined) count(stateOwner, 'stateOnly');
    const valueKind = stringField(node, 'valueKind');
    const settingValue = valueKind !== undefined ? stringField(node, 'value') : undefined;
    const named = settingValue !== undefined ? byName.get(settingValue.toLowerCase()) : undefined;
    if (named !== undefined) count(named, 'other');
    for (const [key, value] of Object.entries(node) as Array<[string, object | string | number | boolean | null | undefined]>) {
      if (skip.has(key) || (stateOwner !== undefined && key === stateKey)) continue;
      if (typeof value === 'string') {
        if (ids.has(value)) count(value, 'other');
      } else if (typeof value === 'object' && value !== null) {
        visit(value, NO_KEYS);
      }
    }
  };
  // `identity` is the save manifest derived from the rest of the IR, listing
  // every entity by id; it restates references, it makes none.
  for (const [key, value] of Object.entries(ir) as Array<[string, object | string | number | boolean | null | undefined]>) {
    if (key === 'entities' || key === 'identity' || typeof value !== 'object' || value === null) continue;
    visit(value, NO_KEYS);
  }
  // An entity's own id, name, aliases and singular and plural forms name it;
  // they do not refer to it (ADR-409).
  for (const e of ir.entities) visit(e, ENTITY_IDENTITY_KEYS);
  return references;
}

/** No keys skipped. */
const NO_KEYS: ReadonlySet<string> = new Set();

/**
 * Gerunds whose clauses bind to the event stream on some owner (story-loader's
 * event-contract.ts: `entering` on a room or region, `leaving` on a region,
 * `hearing` on any listener), or answer what a person perceived (`seeing`), so a clause naming one is not an action clause.
 */
const EVENT_REACTION_GERUNDS: ReadonlySet<string> = new Set(['entering', 'leaving', 'hearing', 'seeing']);

/** The fields of an entity record that are its own identity. */
const ENTITY_IDENTITY_KEYS: ReadonlySet<string> = new Set(['id', 'name', 'article', 'aka', 'forms']);

/**
 * Whether an entity is a flag entity (ADR-394 D7): a thing that declares
 * states, has no placement, no description and no clauses of its own, is
 * not playable and carries and wears nothing, composes no trait with
 * clauses, and is referenced only as the target of `change … to` and the
 * subject of `is` — at least once.
 *
 * @param entity the entity
 * @param references how the IR refers to it, or undefined when nothing does
 * @param traitDefs the story's declared traits by name
 * @returns true when the entity only holds a state for something else
 */
function isFlagEntity(
  entity: IREntity,
  references: EntityReferences | undefined,
  traitDefs: ReadonlyMap<string, IRTraitDef>,
): boolean {
  if (references === undefined || references.stateOnly === 0 || references.other > 0) return false;
  const kind = entity.kinds[0]?.name ?? 'thing';
  if (kind === 'room' || kind === 'region' || entity.expanse !== undefined) return false;
  if (entity.stateGroups.length === 0 || entity.placement !== null || entity.isPlayable) return false;
  if (entity.descriptionKey !== null || entity.initialDescriptionKey !== null) return false;
  if (entity.wears.length > 0 || entity.carries.length > 0) return false;
  const ownClauses = [
    entity.onClauses,
    entity.topics,
    entity.noAnswer ? [entity.noAnswer] : [],
    entity.timerClauses ?? [],
    entity.moveClauses ?? [],
    entity.manner ?? [],
    entity.greetings ?? [],
    entity.exchanges ?? [],
    entity.initiative ?? [],
    entity.conversations ?? [],
  ];
  if (ownClauses.some((clauses) => clauses.length > 0) || entity.character !== undefined) return false;
  return !entity.traits.some((t) => (traitDefs.get(t.name)?.onClauses.length ?? 0) > 0);
}

/**
 * The warning for a flag entity: what the thing is doing, and where its
 * states belong instead.
 *
 * @param entity the flag entity
 * @returns the problem and its remedy
 */
function flagEntityMessage(entity: IREntity): string {
  const name = nameInSentence(entity.article, entity.name);
  return `\`${name}\` is never anywhere and is only ever changed and tested: it is holding a state for something else. Put the states on the thing they describe, or on the story (\`states:\` in the story block).`;
}

/**
 * Resolve a trait-config entity NAME the way the loader's entityRefFor
 * does — display-name or `aka` alias, lowercased, first match — so the
 * census-6 compile gate is exactly as strict as the load check it fronts.
 */
/** The span the header occupies: the site of a diagnostic on a node with no enclosing span. */
const HEADER_SPAN: Span = { line: 1, column: 1, endLine: 1, endColumn: 1 };

/** A node of the lowered tree, with the span of the nearest enclosing node that carries one. */
interface IRNodeSite {
  readonly node: object;
  readonly span: Span | undefined;
}

/**
 * Walk every object in the lowered IR, depth first, carrying the nearest
 * enclosing span down to the nodes — conditions carry none of their own.
 * @param root the node to start from (the IR, or any node inside it)
 * @param enclosing the span of the nearest ancestor that carries one
 */
function* irNodes(root: object, enclosing: Span | undefined): Generator<IRNodeSite> {
  const own =
    'span' in root && typeof root.span === 'object' && root.span !== null && 'line' in root.span && typeof root.span.line === 'number'
      ? (root.span as Span)
      : enclosing;
  yield { node: root, span: own };
  const children: ReadonlyArray<object | string | number | boolean | null | undefined> = Object.values(root);
  for (const child of children) {
    if (typeof child === 'object' && child !== null) yield* irNodes(child, own);
  }
}

/** A string-valued field of a node, or undefined when absent or not a string. */
function stringField(node: object, key: string): string | undefined {
  const value: object | string | number | boolean | null | undefined = Object.getOwnPropertyDescriptor(node, key)?.value;
  return typeof value === 'string' ? value : undefined;
}

/** An object-valued field of a node, or undefined when absent or not an object. */
function objectField(node: object, key: string): object | undefined {
  const value: object | string | number | boolean | null | undefined = Object.getOwnPropertyDescriptor(node, key)?.value;
  return typeof value === 'object' && value !== null ? value : undefined;
}

/**
 * Whether a word may follow `is a`: a kind noun (the catalog's or an
 * extension's) or a story `define trait` name (ADR-394 D1, D2). Platform
 * trait adjectives are not classifiers.
 *
 * @param word the word after the article
 * @param traitDefs the story's declared traits by name
 * @returns true when the word names a kind or a declared story trait
 */
function isClassifier(word: string, traitDefs: ReadonlyMap<string, object>): boolean {
  return KIND_NOUNS.has(word) || manifestForKindNoun(word) !== null || traitDefs.has(word);
}

/**
 * The first reading of a story pattern that repeats a standard action's
 * grammar, comparing readings (alternations and optionals spelled out), and
 * skipping a standard shape the story removes from that action.
 *
 * @param parts the story pattern's lowered elements
 * @param ir the IR, for the story's removals
 * @returns the repeated reading and the standard action's gerund, or null
 */
function repeatedStandardReading(
  parts: readonly PatternElement[],
  ir: StoryIR,
): { reading: PatternElement[]; gerund: string } | null {
  const readings = expandReadings(parts);
  const shapesById = STDLIB_MANIFEST.locales['en-US'].grammarShapes;
  for (const [actionId, shapes] of Object.entries(shapesById)) {
    const gerund = actionId.slice('if.action.'.length);
    const removed = (ir.grammarRemovals ?? [])
      .filter((r) => r.action === gerund)
      .flatMap((r) => r.patterns.map((p) => lowerParts(p.parts)));
    for (const shape of shapes) {
      if (removed.some((r) => samePatternShape(r, shape))) continue;
      for (const standard of expandReadings(shape)) {
        const reading = readings.find((candidate) => samePatternShape(candidate, standard));
        if (reading !== undefined) return { reading, gerund };
      }
    }
  }
  return null;
}

/**
 * The fix-it for a repeated standard pattern: answer it on the owner, extend
 * it for new wording, or remove the standard shape to replace the action.
 *
 * @param reading the repeated reading
 * @param gerund the standard action's gerund
 * @returns the problem and its remedies, the owner clause first
 */
function repeatsStandardGrammarMessage(reading: readonly PatternElement[], gerund: string): string {
  return `\`${renderPattern(reading)}\` is already the standard \`${gerund}\` grammar, so this action would take that command from it. To give a thing its own response, write \`on the player ${gerund}\` in that thing's block or its trait's. To add new wording, use \`extend action ${gerund}\`. To replace the standard action, first remove its shape with \`remove from action ${gerund}\`.`;
}

/**
 * The slots of a `define action` that bind an entity: every pattern slot but
 * the `direction` slot under a `directions` block, a greedy slot (text), and
 * a topic-typed slot (text).
 *
 * @param action the compiled action
 * @returns the entity slot names
 */
function actionEntitySlots(action: IRActionDef): Set<string> {
  const textSlots = new Set<string>([
    ...(action.greedy ?? []),
    ...(action.slotTypes ?? []).filter((t) => t.type === 'topic').map((t) => t.slot),
    ...((action.directions ?? []).length > 0 ? ['direction'] : []),
  ]);
  const slots = new Set<string>();
  for (const pattern of action.patterns) {
    for (const part of pattern.parts) {
      if (part.kind === 'slot' && !textSlots.has(part.word)) slots.add(part.word);
    }
  }
  return slots;
}

/** A slot compared for identity with a named thing: which slot, which thing, and in which polarity. */
interface SlotIdentity {
  readonly slot: string;
  readonly entityId: string;
  readonly negated: boolean;
}

/**
 * Whether an `is` predicate compares an entity slot with a named entity, in
 * either order.
 *
 * @param node an IR `is` predicate node
 * @param entitySlots the action's entity slots
 * @returns the slot, the entity id and the polarity, or null when the
 *   predicate is anything else
 */
function slotIdentity(node: object, entitySlots: ReadonlySet<string>): SlotIdentity | null {
  const subject = objectField(node, 'subject');
  const object = objectField(node, 'object');
  if (subject === undefined || object === undefined) return null;
  const negated = Object.getOwnPropertyDescriptor(node, 'negated')?.value === true;
  const slotOf = (value: object): string | undefined =>
    stringField(value, 'kind') === 'slot' ? stringField(value, 'name') : undefined;
  const entityOf = (value: object): string | undefined =>
    stringField(value, 'kind') === 'entity' ? stringField(value, 'id') : undefined;
  for (const [slotSide, entitySide] of [[subject, object], [object, subject]] as const) {
    const slot = slotOf(slotSide);
    const entityId = entityOf(entitySide);
    if (slot !== undefined && entityId !== undefined && entitySlots.has(slot)) return { slot, entityId, negated };
  }
  return null;
}

/**
 * The fix-it for a slot identity test: the test as written, the owner to put
 * the response on, and the clause to write there.
 *
 * @param identity the slot, the named thing and the polarity
 * @param gerund the action's name, the clause head's gerund
 * @param ir the IR, to name the thing as the author wrote it
 * @returns the problem and its fix
 */
function slotIdentityMessage(identity: SlotIdentity, gerund: string, ir: StoryIR): string {
  const owner = ir.entities.find((e) => e.id === identity.entityId);
  const name = owner ? `the ${owner.name}` : identity.entityId;
  const test = `the ${identity.slot} is ${identity.negated ? 'not ' : ''}${name}`;
  return `\`${test}\` asks which thing the player named. A response that belongs to one thing is written on that thing: in \`create ${name}\`, write \`after the player ${gerund}\` to react once the action succeeds, or give ${name} a trait whose \`on the player ${gerund}\` clause refuses or answers in the action's place. To ask what sort of thing it is, \`the ${identity.slot} is a <kind or trait>\` is the test.`;
}

/**
 * What a would-be story trait name already names, if anything (ADR-394 D2).
 *
 * @param name the `define trait` name
 * @returns a phrase for the message ("a kind", "a platform trait word", or
 *   the extension's vocabulary), or null when the name is free
 */
function takenTraitName(name: string): string | null {
  if (KIND_NOUNS.has(name)) return 'a kind';
  if (TRAIT_ADJECTIVES.has(name)) return 'a platform trait word';
  const kindManifest = manifestForKindNoun(name);
  if (kindManifest !== null) return `a kind in the \`${kindManifest.name}\` extension`;
  const adjective = manifestForAdjective(name);
  if (adjective !== null) return `a trait word in the \`${adjective.manifest.name}\` extension`;
  return null;
}

/**
 * The message for a classifier that names nothing.
 *
 * @param word the word after the article
 * @param site `is` for an `is a` / `must be a` test, `scope` for a character line's `a <word>`
 * @param traitDefs the story's declared traits by name, for the suggestion
 * @returns the problem and its fix, with a nearest-name suggestion when one is close
 */
function unknownClassifierMessage(word: string, site: 'is' | 'scope', traitDefs: ReadonlyMap<string, object>): string {
  if (site === 'is' && (TRAIT_ADJECTIVES.has(word) || manifestForAdjective(word) !== null)) {
    return `\`is a ${word}\`: \`${word}\` is something a thing is, not a sort of thing. Write \`is ${word}\`, without \`a\`.`;
  }
  const best = nearest(word, [...KIND_NOUNS, ...traitDefs.keys()]);
  const suggestion = best ? ` Did you mean \`${best}\`?` : '';
  const sort = `\`${word}\` is not a kind, and the story declares no trait of that name`;
  const fix = site === 'is'
    ? 'After `is a`, write a kind (`a container`, `a person`) or a `define trait` name; to give things a sort of your own, declare it with `define trait`'
    : 'A scope is `anyone`, a kind (`a person`), a `define trait` name, or one entity';
  return `\`a ${word}\`: ${sort}. ${fix}.${suggestion}`;
}

/** A number-valued field of a node, or undefined when absent or not a number. */
function numberField(node: object, key: string): number | undefined {
  const value: object | string | number | boolean | null | undefined = Object.getOwnPropertyDescriptor(node, key)?.value;
  return typeof value === 'number' ? value : undefined;
}

/** True when the node carries the field at all, whatever its value (a statement's `stmtWhen` may be null). */
function hasOwnField(node: object, key: string): boolean {
  return Object.getOwnPropertyDescriptor(node, key) !== undefined;
}

function resolveConfigEntity(ir: StoryIR, name: string): boolean {
  const lower = name.toLowerCase();
  return ir.entities.some((e) => e.name.toLowerCase() === lower || e.aka.includes(lower));
}

/** `— did you mean \`x\`?` when a near match exists, else empty. */
function suggestText(input: string, candidates: string[]): string {
  const best = nearest(input, candidates);
  return best ? ` — did you mean \`${best}\`?` : '';
}

/**
 * The fix for `a thing` written beside another kind (ADR-359 D1).
 *
 * @param entityName the entity the block creates
 * @param kind the other kind noun (`container`)
 * @returns "a container is already a kind of thing; write `a container`",
 *   or for a room or region, which are not things, the plain instruction to
 *   keep one kind
 */
function thingWithKindMessage(entityName: string, kind: string): string {
  if (kind === 'room' || kind === 'region') {
    return `\`${entityName}\`: a ${kind} is not a thing — write \`a ${kind}\` alone.`;
  }
  return `\`${entityName}\`: a ${kind} is already a kind of thing; write \`a ${kind}\`.`;
}
