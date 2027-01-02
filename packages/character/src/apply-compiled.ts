/**
 * Apply COMPILED-STORY character data to an entity (ADR-310 Phase 3).
 *
 * The one seam between the Chord compiler's wire shape (IRCharacter,
 * words never numbers) and the character model: the story-loader calls
 * this at load (Phase 5), and the AC1 round-trip tests call it directly.
 * It drives the normalized CharacterBuilder, so the produced trait is the
 * builder's own output for the same declaration — ADR-310 Acceptance 1 by
 * construction, with word-mapping and completion defects still caught.
 *
 * Public interface: applyCompiledCharacter, CompiledCharacterContext.
 * Owner context: @sharpee/character
 */

import type {
  IFEntity,
  CognitiveProfile,
  FeelingStrength,
  FeelingWord,
  FactSource,
  ConfidenceWord,
  MoodModifier,
  ActCategory,
  FaceAct,
  Force,
  LineAddressee,
  TemperamentDef,
} from '@sharpee/world-model';
import { MOOD_AXES, applyMoodModifier, eventFeelingTarget } from '@sharpee/world-model';
import type { IRCharacter, IRFeelsEntry, IRGoalStep, IRMoodDef, IRWordDef, IRScopeRef, IRTemperamentDef } from '@sharpee/chord';
import { conditionRequiresSelfBreaking } from '@sharpee/chord';
import { CharacterBuilder } from './character-builder.js';
import { applyCharacter, AppliedCharacter } from './apply.js';
import { VocabularyExtension } from './vocabulary-extension.js';
import type { GoalPriority, GoalStep, PerformSlots, SayEntry } from './goals/goal-types.js';
import type { GoalBuilder } from './goals/builder.js';

/**
 * Story-level context for compiled character application: the custom
 * vocabulary the story's `define mood` / `define personality` lines
 * declared (StoryIR.customMoods / customPersonalities), plus the loader's
 * IR→world entity-id mapping.
 */
export interface CompiledCharacterContext {
  customMoods?: readonly IRMoodDef[];
  customPersonalities?: readonly IRWordDef[];
  /**
   * Maps a wire entity ref (IR id) to the built world entity id. The
   * LOADER owns the mapping (it is the only party holding both id
   * spaces); this seam owns the walk over every ref-bearing field.
   * Absent = identity (direct seam callers, AC1 round-trip tests).
   * Implementations should throw on an unresolvable id — an unresolved
   * ref here is rogue IR, not a story state.
   */
  resolveEntityId?: (irId: string) => string;
  /**
   * Qualifies a `perform` step's bare action name (ADR-329 D10) to the id
   * the execution entry runs — `chord.action.<name>` for the story's own
   * actions, `if.action.<name>` for the standard ones. The LOADER owns the
   * story's action list, so it supplies the rule; absent, every name is
   * taken as standard.
   */
  resolveActionId?: (name: string) => string;
}

/**
 * Build the vocabulary extension for a story's custom words: each custom
 * mood anchors at its platform mood's coordinates, nudged one axis by the
 * modifier word (Option 2, David 2026-08-15) — the numbers live here, on
 * the runtime side, never in Chord.
 *
 * @param ctx - Story-level custom vocabulary
 * @returns The extension, or undefined when the story declares none
 */
function buildVocabulary(ctx?: CompiledCharacterContext): VocabularyExtension | undefined {
  if (!ctx?.customMoods?.length && !ctx?.customPersonalities?.length) return undefined;
  const ext = new VocabularyExtension();
  for (const mood of ctx.customMoods ?? []) {
    const anchor = MOOD_AXES[mood.like as keyof typeof MOOD_AXES];
    const axes = mood.but ? applyMoodModifier(anchor, mood.but as MoodModifier) : anchor;
    ext.defineMood(mood.name, axes.valence, axes.arousal);
  }
  for (const word of ctx.customPersonalities ?? []) {
    ext.definePersonality(word.name);
  }
  return ext;
}

/** IR→world entity-id mapping function (identity when no loader is involved). */
type ResolveEntityId = (irId: string) => string;
/** Qualifies a `perform` step's bare action name to its execution id (ADR-329 D10). */
type ResolveActionId = (name: string) => string;

/**
 * Canonical trait-side spelling of a wire scope ref (ADR-318 D4/D7):
 * `anyone` / `a <classifier>` / the WORLD entity id — the resists-except
 * idiom. Entity refs pass through the loader's id mapping.
 */
function scopeToString(scope: IRScopeRef, resolve: ResolveEntityId): string {
  switch (scope.kind) {
    case 'anyone':
      return 'anyone';
    case 'classifier':
      return `a ${scope.value}`;
    case 'entity':
      return resolve(scope.value);
  }
}

/**
 * Map compiled `define temperament` defs (plus the compiler's synthesized
 * inline/override defs) to the arbiter's registry shape — the loader hands
 * the result to ArbiterContext.temperamentDefs at load (ADR-318 D3).
 *
 * @param defs - StoryIR.temperaments
 * @returns name → TemperamentDef record
 */
export function temperamentDefsFrom(defs: readonly IRTemperamentDef[]): Record<string, TemperamentDef> {
  const out: Record<string, TemperamentDef> = {};
  for (const def of defs) {
    out[def.name] = { name: def.name, pairs: def.pairs.map(([a, b]) => [a, b] as [Force, Force]) };
  }
  return out;
}

/** Map one compiled goal step to the builder-native GoalStep shape (entity refs through the loader's id mapping). */
function mapGoalStep(step: IRGoalStep, resolve: ResolveEntityId, resolveAction: ResolveActionId): GoalStep {
  const mapped = mapStepAct(step, resolve, resolveAction);
  return step.when !== undefined ? { ...mapped, when: step.when } : mapped;
}

/** What a step does, without its `when`. */
function mapStepAct(step: IRGoalStep, resolve: ResolveEntityId, resolveAction: ResolveActionId): GoalStep {
  switch (step.kind) {
    case 'perform': {
      const slots: PerformSlots = {};
      if (step.slots.directObject !== undefined) slots.directObject = resolve(step.slots.directObject);
      if (step.slots.indirectObject !== undefined) slots.indirectObject = resolve(step.slots.indirectObject);
      if (step.slots.instrument !== undefined) slots.instrument = resolve(step.slots.instrument);
      if (step.slots.direction !== undefined) slots.direction = step.slots.direction;
      return { type: 'perform', actionId: resolveAction(step.action), slots };
    }
    case 'statement':
      // The story runs it, so its refs stay IR ids.
      return { type: 'statement', statement: step.statement };
    case 'seek':
      return { type: 'seek', target: resolve(step.target), ...(step.in !== undefined ? { from: resolve(step.in) } : {}) };
    case 'acquire':
      return { type: 'acquire', target: resolve(step.target) };
    case 'wait-for':
      // The structured condition rides `conditionCompiled` in IR terms —
      // the story oracle evaluates it, so its refs stay IR ids; the
      // string surface stays empty.
      return { type: 'waitFor', conditions: [], conditionCompiled: step.condition };
    case 'move-to':
      return { type: 'moveTo', target: resolve(step.target) };
    case 'act':
      return { type: 'act', messageId: step.phraseKey };
    case 'say': {
      // `to the player` names a role, resolved when the line is said (ADR-390).
      const to: LineAddressee | undefined =
        step.target === undefined ? undefined
          : step.target === 'player' ? { kind: 'player' }
            : { kind: 'entity', id: resolve(step.target) };
      const said = { type: 'say' as const, ...(to ? { to } : {}) };
      const [first] = step.phrases;
      if (step.phrases.length === 1 && first.kind === 'phrase' && first.condition === null) {
        // A line with a `when` of its own may have to wait. It is asked again
        // when it is said, and let go if it no longer holds.
        if (step.when !== undefined) return { ...said, list: [{ messageId: first.phraseKey, when: step.when }, { holdTongue: true }] };
        return { ...said, messageId: first.phraseKey };
      }
      return {
        ...said,
        list: step.phrases.map((entry): SayEntry => ({
          ...(entry.kind === 'phrase' ? { messageId: entry.phraseKey } : { holdTongue: true as const }),
          ...(entry.condition !== null ? { when: entry.condition } : {}),
        })),
      };
    }
    case 'give':
      return { type: 'give', item: resolve(step.item), target: resolve(step.target) };
    case 'drop':
      return { type: 'drop', item: resolve(step.item), ...(step.in !== undefined ? { location: resolve(step.in) } : {}) };
  }
}

/**
 * The key a compiled feeling's target is kept under.
 *
 * @param target - A person or a thing by its IR id, or an event by its topic
 * @param resolve - IR id to world id
 */
export function feelingTargetOf(target: IRFeelsEntry['target'], resolve: (irId: string) => string): string {
  return target.kind === 'event' ? eventFeelingTarget(target.topic) : resolve(target.id);
}

/**
 * Apply compiled-story character data to an entity: builds the
 * CharacterModelTrait via the normalized builder and attaches it,
 * returning the same shape applyCharacter returns (trait, service
 * configs, mood-decay baseline).
 *
 * @param entity - The NPC entity to apply the character model to
 * @param data - The entity's compiled character block (IREntity.character)
 * @param ctx - Story-level custom vocabulary, if any
 * @returns The trait and compiled behavior configuration
 */
export function applyCompiledCharacter(
  entity: IFEntity,
  data: IRCharacter,
  ctx?: CompiledCharacterContext,
): AppliedCharacter {
  const builder = new CharacterBuilder(entity.id);
  const resolve: ResolveEntityId = ctx?.resolveEntityId ?? ((irId) => irId);
  const resolveAction: ResolveActionId = ctx?.resolveActionId ?? ((name) => `if.action.${name}`);

  const vocabulary = buildVocabulary(ctx);
  if (vocabulary) builder.withVocabulary(vocabulary);

  if (data.personality.length > 0) {
    builder.personality(...data.personality.map((p) => (p.intensity !== undefined ? `${p.intensity} ${p.trait}` : p.trait)));
  }
  if (data.mood !== undefined) builder.mood(data.mood);
  for (const f of data.feels) {
    // Neutral is no feeling at all, so there is nothing to record. One with
    // a `while` is never recorded: the loader gives the world its condition.
    if (f.feeling === 'neutral' || f.while !== undefined) continue;
    builder.feelsToward(feelingTargetOf(f.target, resolve), f.feeling as FeelingWord, f.strength as FeelingStrength | undefined);
  }
  for (const k of data.knows) {
    builder.knows(k.topic, {
      source: k.source as FactSource,
      ...(k.confidence !== undefined ? { confidence: k.confidence as ConfidenceWord } : {}),
      ...(k.confided ? { confided: true } : {}),
    });
  }
  for (const t of data.thinks) {
    builder.thinks(t.factId, t.value, {
      ...(t.confidence !== undefined ? { confidence: t.confidence as ConfidenceWord } : {}),
      ...(t.source !== undefined ? { source: t.source as FactSource } : {}),
    });
  }
  if (data.profile !== undefined) {
    // Kebab (Chord) → camelCase (TS) — same concept, each surface's own
    // convention (ADR-310 D11a). The compiler emitted a COMPLETE profile.
    builder.cognitiveProfile({
      perception: data.profile['perception'],
      beliefFormation: data.profile['belief-formation'],
      coherence: data.profile['coherence'],
      lucidity: data.profile['lucidity'],
      selfModel: data.profile['self-model'],
    } as CognitiveProfile);
  }
  if (data.spreads !== undefined) {
    if (data.spreads.kind === 'nothing') {
      builder.propagation({ tendency: 'mute' });
    } else {
      builder.propagation({
        tendency: 'chatty',
        audience: data.spreads.to as 'trusted' | 'anyone' | 'allied',
        ...(data.spreads.topics.length > 0 ? { spreads: [...data.spreads.topics] } : {}),
        ...(data.spreads.except.length > 0 ? { excludes: data.spreads.except.map(resolve) } : {}),
      });
    }
  }
  for (const g of data.goals) {
    // goal(id) without a numeric priority always returns the GoalBuilder.
    const gb = builder.goal(g.id) as GoalBuilder<CharacterBuilder>;
    gb.priority(g.priority as GoalPriority)
      .mode('sequential')
      .pursues(g.steps.map((s) => mapGoalStep(s, resolve, resolveAction)));
    if (g.repeat === 'repeating') gb.repeating();
    if (g.repeat === 'once') gb.once();
    if (g.while !== undefined) {
      gb.onlyWhile(g.while);
      if (conditionRequiresSelfBreaking(g.while)) gb.discharges();
    }
    if (g.activeWhen !== null) {
      gb.activeWhenCompiled(g.activeWhen);
      // Seam-2 ruling (2026-08-16): a goal provably gated on the owner's
      // own `breaking` band is a conscience outlet — completing it
      // discharges. The gate IS the marker; no authored surface.
      if (conditionRequiresSelfBreaking(g.activeWhen)) gb.discharges();
    }
    gb.done();
  }
  for (const rule of data.interrupts) {
    builder.interrupts(resolve(rule.target), {
      ...(rule.condition !== null ? { while: rule.condition } : {}),
      ...(rule.phrase !== undefined ? { phrase: rule.phrase } : {}),
    });
  }
  for (const inf of data.influences) {
    const ib = builder
      .influence(inf.name)
      .mode(inf.mode as 'passive' | 'active')
      .range(inf.range as 'proximity' | 'targeted' | 'room')
      .effect({ ...inf.effect })
      // Duration defaults by mode (ADR-146): passive clears when the
      // influencer leaves; active lasts the turn.
      .duration(inf.mode === 'active' ? 'momentary' : 'while present');
    if (inf.witnessed !== undefined) ib.witnessed(inf.witnessed);
    if (inf.resisted !== undefined) ib.resisted(inf.resisted);
    if (inf.expired !== undefined) ib.expired(inf.expired);
    if (inf.while !== undefined) ib.onlyWhile(inf.while);
    for (const f of inf.feelings ?? []) {
      ib.makesThemFeel(feelingTargetOf(f.target, resolve), f.feeling as FeelingWord, f.strength as FeelingStrength | undefined);
    }
    ib.done();
  }
  for (const r of data.resists) {
    builder.resistsInfluence(r.influence, r.exceptFrom !== undefined
      ? {
          // Canonical except-predicate spellings the runtime interprets:
          // `from a <classifier>` / `from <world-entity-id>`.
          except: [r.exceptFrom.kind === 'classifier' ? `from a ${r.exceptFrom.value}` : `from ${resolve(r.exceptFrom.value)}`],
        }
      : undefined);
  }

  // Normative layer (ADR-318). Scopes and excepts canonicalize to the
  // resists-except string idiom; the runtime interprets them at the
  // arbitration seam (Phases 5-6), never here.
  for (const t of data.temperaments) {
    builder.temperament(t.name, t.while !== undefined ? { while: t.while } : undefined);
  }
  for (const p of data.principles) {
    builder.never(p.category as ActCategory, {
      ...(p.scope !== undefined ? { scope: scopeToString(p.scope, resolve) } : {}),
      ...(p.except !== undefined
        ? { except: p.except.kind === 'protect' ? `to protect ${scopeToString(p.except.scope, resolve)}` : scopeToString(p.except.scope, resolve) }
        : {}),
    });
  }
  for (const o of data.obligations) {
    if (o.kind === 'protects') builder.protects(scopeToString(o.scope!, resolve));
    else builder.answersHonestly();
  }
  if (data.honor !== undefined) {
    builder.honor(scopeToString(data.honor.scope, resolve), {
      faceActs: data.honor.faceActs as FaceAct[],
      ...(data.honor.except.length > 0 ? { except: data.honor.except.map(resolve) } : {}),
    });
  }
  for (const topic of data.burdenedBy) {
    builder.burdenedBy(topic);
  }

  return applyCharacter(entity, builder.compile());
}
