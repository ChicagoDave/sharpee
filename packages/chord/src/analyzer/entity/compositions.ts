/**
 * compositions.ts — the block's composition line: kind nouns (`a room`),
 * trait adjectives (`lockable`, `dark while …`), personality adjectives,
 * and a cognitive profile.
 *
 * The reserved bare word `playable` is consumed first, so it never reaches
 * vocabulary. A `cognitive-profile` composition compiles into character
 * data, as does a bare composition that reads as a personality adjective;
 * consumed words never enter parser vocabulary. What remains is a kind
 * (with an article) or a trait (without), each with its `with` config,
 * a name joined to its words when it has no article, and its `while` condition resolved in
 * the entity's scope. Extension vocabulary is admitted only under its
 * `use`, and its config keys and value kinds are the manifest's closed set;
 * a `route`, `allowed-rooms` or `forbidden-rooms` section becomes the list
 * setting of the word it belongs to. Every block names
 * exactly one kind, and it leads the block.
 *
 * Public interface: compositionsBuilder.
 * Owner context: @sharpee/chord analyzer (language frontend; browser-safe).
 *
 * References:
 * - ADR-327 D10 — `playable` is a reserved bare composition.
 * - ADR-310 D2/D4 — personality adjectives and `cognitive-profile` compile to character data.
 * - ADR-215 — extension vocabulary, `use` gating, and the typed config set.
 */
import type { CompositionItem, CreateDecl } from '../../ast.js';
import { STDLIB_MANIFEST } from '../../stdlib-manifest.js';
import type { IRComposition, IRPersonalityEntry } from '../../ir.js';
import type { EntityBuildContext, EntityLineBuilder } from './context.js';

export const compositionsBuilder: EntityLineBuilder = {
  name: 'compositions',
  requires: [],
  build(decl, entity, context) {
    const { isPerson, scope } = entity;
    const { kinds, traits, personality } = entity;
    let profile: Record<string, string> | undefined;
    let sawProfileLine = false;
    for (const comp of decl.compositions) {
      // ADR-327 D10: `playable` is a reserved bare composition. Consumed here,
      // ahead of profile/personality/trait routing, so the word never enters
      // parser vocabulary and never reaches the unknown-trait census gate.
      if (!comp.article && comp.words.length === 1 && comp.words[0].toLowerCase() === 'playable') {
        continue;
      }
      // ADR-310 D4: `cognitive-profile <name> [with …]` rides the
      // composition grammar and compiles into character data.
      if (!comp.article && comp.words[0]?.toLowerCase() === 'cognitive-profile') {
        const built = context.routeProfileComposition(comp, isPerson, decl.name.words.join(' '), sawProfileLine);
        sawProfileLine = true;
        if (built) profile = built;
        continue;
      }
      // ADR-310 D2: a bare composition that reads as a personality
      // adjective (`very honest`, `cowardly`) compiles into character data.
      // Consumed words never reach trait composition, so they never enter
      // parser vocabulary (the D2 no-parser-vocabulary rule) and never hit
      // the census-15 unknown-trait gate.
      if (!comp.article && context.routeCharacterComposition(comp, isPerson, decl.name.words.join(' '), personality)) {
        continue;
      }
      // Refused by the identity builder, which says what to write (ADR-423 change 1).
      if (!comp.article && comp.words.join(' ').toLowerCase() === 'proper') continue;
      const built: IRComposition = {
        name: comp.words.join(' ').toLowerCase(),
        config: lowerConfig(comp, context),
        condition: comp.condition ? context.resolveCondition(comp.condition, scope) : null,
        span: comp.span,
      };
      if (comp.article) kinds.push(built);
      else traits.push(built);

      // ADR-215: extension vocabulary is admitted only under its `use`
      // line, and its `with`-fields are the manifest's closed, typed set —
      // validateIR refuses both over the lowered composition (ADR-389 D4).
    }

    addRoomLists(decl, traits, context);
    checkKindLine(decl, context);
    entity.profile = profile;
  },
};

/**
 * A composition's `with` settings. A name written with no article arrives as
 * words split between key and value (`with food goat feed`), and is joined
 * here for the settings that take a name (ADR-423 change 3).
 */
function lowerConfig(comp: CompositionItem, context: EntityBuildContext): IRComposition['config'] {
  const nameSettings = context.nameSettingsOf(comp.words.join(' ').toLowerCase());
  const lowered: IRComposition['config'] = [];
  for (const setting of comp.config) {
    if (setting.valueKind === 'word') {
      const words = [...setting.key, setting.value];
      const field = [...nameSettings]
        .sort((a, b) => b.length - a.length)
        .find((key) => key.length < words.length && key.every((word, i) => word.toLowerCase() === words[i].toLowerCase()));
      if (field) {
        lowered.push({ key: field.join(' '), value: words.slice(field.length).join(' '), valueKind: 'name' });
        continue;
      }
      if (setting.key.length === 0) {
        context.diagnostics.error('parse.config-value', `Expected a value after \`${setting.value}\`.`, setting.span);
        continue;
      }
    }
    lowered.push({ key: setting.key.join(' '), value: setting.value, valueKind: setting.valueKind });
  }
  return lowered;
}

/** Give each room-list section to the composition word that takes it (ADR-423 change 4). */
function addRoomLists(decl: CreateDecl, traits: IRComposition[], context: EntityBuildContext): void {
  for (const section of decl.roomLists) {
    const host = traits.find((trait) => STDLIB_MANIFEST.settingSchema[trait.name]?.[section.field] === 'rooms');
    if (!host) {
      const hosts = Object.keys(STDLIB_MANIFEST.settingSchema).filter((word) => STDLIB_MANIFEST.settingSchema[word][section.field] === 'rooms');
      context.diagnostics.error(
        'analysis.room-list-host',
        `\`${section.field}\` belongs to ${hosts.map((word) => `\`${word}\``).join(', ')} — add the word to this block's first line, or take the section out.`,
        section.span,
      );
      continue;
    }
    const values = section.rooms.map((room) => context.resolveEntityId(room)).filter((id): id is string => id !== null);
    host.config.push({ key: section.field, value: '', valueKind: 'list', values });
  }
}

/**
 * Every block names its kind, and the kind leads the block: it is the first
 * item of the first composition line. A kind noun written bare already has
 * its own diagnostic (the composition-legality pass), so it does not also
 * report as missing.
 *
 * References:
 * - ADR-359 D1 — `analysis.missing-kind-noun`; kind-first in the block (clarified 2026-10-05).
 */
function checkKindLine(decl: CreateDecl, context: EntityBuildContext): void {
  const name = decl.name.words.join(' ');
  const kindIndex = decl.compositions.findIndex((c) => c.article !== null);
  // ADR-359 D1: a block that names no kind is refused by validateIR over the
  // lowered entity (ADR-389 D4); with no kind there is nothing to lead.
  if (kindIndex === -1) return;
  if (kindIndex > 0) {
    const kind = decl.compositions[kindIndex];
    context.diagnostics.error(
      'analysis.kind-not-first',
      `\`${name}\`: the kind leads the block — move \`${kind.article} ${kind.words.join(' ')}\` to the front of the first composition line.`,
      kind.span,
    );
  }
}
