/**
 * context.ts — what an entity-block line builder reads and writes.
 *
 * Building one `create` block into its IR entity is a sequence of builders,
 * one per line kind the block accepts. Each builder reads the parsed lines
 * it owns from the declaration, resolves them through the analyzer surface
 * this module declares, and writes its slice into a draft. The runner
 * (`Analyzer.buildEntity`) creates the draft, runs the builders in their
 * declared order, and assembles the wire entity from the draft — so the
 * wire key order is the assembler's alone, and a builder's position in the
 * list decides only when its diagnostics are reported.
 *
 * Public interface: EntityDraft, EntityBuildContext, EntityLineBuilder,
 * newEntityDraft(), isPersonDecl(), isPlayableDecl().
 * Owner context: @sharpee/chord analyzer (language frontend; browser-safe).
 *
 * References:
 * - ADR-336 D2 — one builder per entity-block line kind, keyed by the
 *   keyword family the parser produces.
 * - ADR-327 D10 — `a person` is the floor for the player role; `playable`
 *   marks the eligible character.
 */
import type {
  CompositionItem,
  ConditionNode,
  CounterDecl,
  CreateDecl,
  DefinePronouns,
  ForcePairDecl,
  GoalStepDecl,
  LandingDecl,
  MoveClause,
  NameRef,
  NeverDecl,
  ObligationLineDecl,
  OnClause,
  ScopeRefDecl,
  TimerClause,
} from '../../ast.js';
import type { DiagnosticBag } from '../../diagnostics.js';
import { entityIdOf, hasAdjectiveDecl, isKindDecl } from '../declared.js';
import type { VehicleDecl } from '../vehicles.js';
import type { ExpanseDecl } from '../expanses.js';
import type {
  IRBlockedExit,
  IRComposition,
  IRCondition,
  IRContainedMember,
  IRCounterDecl,
  IRDeadlyExit,
  IRDeadlyRoom,
  IRExit,
  IRFactDef,
  IRFeelsEntry,
  IRGoalDef,
  IRGoalStep,
  IRHonorDecl,
  IRInfluenceDef,
  IRKnowsEntry,
  IRMemory,
  IRLanding,
  IRMoveClause,
  IROnClause,
  IRObligationEntry,
  IRPersonalityEntry,
  IRPlacement,
  IRPrincipleEntry,
  IRResistsEntry,
  IRInterrupts,
  IRSayEntry,
  IRScopeRef,
  IRSpreads,
  IRTextSource,
  IRTemperamentBinding,
  IRTemperamentDef,
  IRStateGroup,
  IRThinksEntry,
  IRTimerClause,
  IRVehicle,
  IRExpanse,
  IRPushingWay,
  IREntityForms,
} from '../../ir.js';
import type { Span } from '../../span.js';
import type { EntitySymbol, Scope } from '../../analyzer.js';
import type { RoomGroupOrigin } from '../room-groups.js';
import type { SingularPluralFacts } from '../../forms.js';

/**
 * The entity under construction. Identity fields are set at creation; each
 * other field is one builder's slice. Optional fields stay absent when the
 * block declares nothing for them, and the assembler keeps them absent on
 * the wire.
 */
export interface EntityDraft {
  /** Canonical id — the pass-1 symbol's, else derived from the name. */
  readonly id: string;
  /** The pass-1 symbol, or null when collection rejected the block. */
  readonly sym: EntitySymbol | null;
  /** `a person` is composed on the block. */
  readonly isPerson: boolean;
  /** The block's own scope for conditions and clauses (`it` is this entity). */
  readonly scope: Scope;
  readonly name: string;
  readonly article: string | null;
  readonly aka: string[];
  readonly isPlayable: boolean;
  readonly span: Span;

  pronouns?: string;
  /** The name's other form and the aka words' worked-out forms (ADR-409); undefined on rooms and regions. */
  forms?: IREntityForms;
  kinds: IRComposition[];
  traits: IRComposition[];
  personality: IRPersonalityEntry[];
  profile?: Record<string, string>;
  mood?: string;
  feels: IRFeelsEntry[];
  knows: IRKnowsEntry[];
  thinks: IRThinksEntry[];
  spreads?: IRSpreads;
  goals: IRGoalDef[];
  influences: IRInfluenceDef[];
  resists: IRResistsEntry[];
  interrupts: IRInterrupts[];
  temperaments: IRTemperamentBinding[];
  principles: IRPrincipleEntry[];
  obligations: IRObligationEntry[];
  honor?: IRHonorDecl;
  burdenedBy: string[];
  startsStates: string[];
  /** The `remembers` lines (ADR-418); undefined when the block has none. */
  memory?: IRMemory;
  placement: IRPlacement | null;
  wears: string[];
  carries: string[];
  containing: IRContainedMember[];
  landing?: IRLanding;
  exits: IRExit[];
  blockedExits: IRBlockedExit[];
  deadlyExits: IRDeadlyExit[];
  deadly: IRDeadlyRoom | null;
  stateGroups: IRStateGroup[];
  counters: IRCounterDecl[];
  /** `holds <n>` (ADR-369 D2); undefined when the block has no line. */
  holds?: number;
  /** `servings <n>`; undefined when the block has no line. */
  servings?: number;
  /** `opens when unlocked`; undefined when the block has no line. */
  opensWhenUnlocked?: true;
  /** `closes when switched off`; undefined when the block has no line. */
  closesWhenSwitchedOff?: true;
  /** The vehicle's declaration (ADR-366); undefined off a `vehicle` block. */
  vehicle?: IRVehicle;
  /** `admits:` (ADR-366 D6) as entity ids; undefined when the block has no line. */
  admits?: string[];
  /** The `pushing` block (ADR-378 D6b) as directed room pairs; undefined when the block has none. */
  pushing?: IRPushingWay[];
  /** The expanse's declaration (ADR-376 D2); undefined off an `expanse` block. */
  expanse?: IRExpanse;
  /** `sight: <n>` on a landmark room or an instrument (ADR-376 D6); undefined when absent. */
  sight?: number;
  /** `seen from afar:` on a landmark room (ADR-376 D6); undefined when absent. */
  seenFromAfar?: string;
  descriptionKey: string | null;
  initialDescriptionKey: string | null;
  descriptionSource?: IRTextSource;
  roomNameSource?: IRTextSource;
  onClauses: IROnClause[];
  timerClauses?: IRTimerClause[];
  moveClauses?: IRMoveClause[];
}

/**
 * The analyzer surface a builder resolves through. Every member delegates to
 * the analyzer; the maps are the analyzer's own tables (a builder that
 * synthesizes a temperament definition writes it there).
 */
export interface EntityBuildContext {
  readonly diagnostics: DiagnosticBag;
  /** Extensions the header `use`s — extension vocabulary is admitted only under its `use`. */
  readonly usedExtensions: ReadonlySet<string>;
  /** `define pronouns` sets by name. */
  readonly pronounSetDecls: ReadonlyMap<string, DefinePronouns>;
  /** Entity symbols by id (a `while <state>` binding reads the owner's states). */
  readonly byId: ReadonlyMap<string, EntitySymbol>;
  /** `define fact` by id — `thinks` values resolve against it. */
  readonly factById: ReadonlyMap<string, IRFactDef>;
  /** Temperament definitions by name; inline and override bindings add synthesized ones. */
  readonly temperamentDefs: Map<string, IRTemperamentDef>;
  /** `define code` bundles by name. */
  readonly codes: ReadonlyMap<string, { principles: IRPrincipleEntry[]; obligations: IRObligationEntry[] }>;
  /** `define honor` bundles by name — the face acts each names. */
  readonly honorDefs: ReadonlyMap<string, string[]>;
  /** The `rooms` group each created room came from (ADR-360 D1); written blocks are absent. */
  readonly groupOrigins: ReadonlyMap<CreateDecl, RoomGroupOrigin>;
  /** The story locale's singular and plural rules and its name stopwords (ADR-409 D2). */
  readonly singularPluralFacts: SingularPluralFacts;

  /**
   * The settings of a composition word that take a thing's name: each field's
   * words, and an empty list for a word whose one setting has no key
   * (`lockable with the iron key`).
   */
  nameSettingsOf(word: string): readonly (readonly string[])[];
  resolveEntityId(ref: NameRef): string | null;
  /** Resolve a name without reporting — for a check whose owner reports the name itself. */
  resolveEntityIdSilent(ref: NameRef): string | null;
  /** The topic a name means as a feeling's target; null when it is a thing's name, or nobody knows of it. */
  eventNamed(ref: NameRef): string | null;
  /** Every `vehicle` block's declaration, by entity id (ADR-366). */
  readonly vehicles: ReadonlyMap<string, VehicleDecl>;
  /** Every `expanse` block's declaration, by entity id (ADR-376). */
  readonly expanses: ReadonlyMap<string, ExpanseDecl>;
  resolveCondition(cond: ConditionNode, scope: Scope): IRCondition;
  /** The ids of the characters who may hold the player role, in file order. */
  playableIds(): string[];
  /**
   * Check that a `say` list never leaves a choice open: one entry with no
   * `when`, last, and no two entries that can both apply (ADR-421 D4).
   * @param speaker whose list it is
   */
  checkSayList(entries: readonly IRSayEntry[], speaker: EntitySymbol): void;
  suggestText(input: string, candidates: string[]): string;
  /**
   * Check that a phrase name on a line resolves, and record the use.
   * @param nameSpan the span of the name itself
   * @param thing the thing whose block the line is in
   */
  requirePhrase(key: string, nameSpan: Span, thing?: EntitySymbol | null): void;
  routeProfileComposition(comp: CompositionItem, isPerson: boolean, entityName: string, isDuplicate: boolean): Record<string, string> | null;
  routeCharacterComposition(comp: CompositionItem, isPerson: boolean, entityName: string, out: IRPersonalityEntry[]): boolean;
  isMoodWord(word: string): boolean;
  moodVocabulary(): string[];
  checkTheoryOfMind(ref: NameRef, construct: 'knows' | 'thinks'): boolean;
  classifyKnowledgeSlots(
    slots: Array<{ word: string; span: Span }>,
    construct: 'knows' | 'thinks',
  ): { source?: string; confidence?: string; confided?: boolean; ok: boolean };
  canonicalFactValue(v: NameRef): string | null;
  lowerPerformStep(step: Extract<GoalStepDecl, { kind: 'perform' }>): IRGoalStep | null;
  resolveForcePairs(pairs: ForcePairDecl[], owner: string): Array<[string, string]>;
  categorySurface(category: string): string;
  resolveNeverLine(n: NeverDecl): IRPrincipleEntry | null;
  resolveObligationLine(o: ObligationLineDecl): IRObligationEntry | null;
  resolveScopeRefDecl(s: ScopeRefDecl): IRScopeRef | null;
  buildLanding(landing: LandingDecl): IRLanding;
  /** The phrase keys a block's description and `first time` prose are registered under. */
  descriptionKeysOf(id: string, decl: CreateDecl): { description: string; initialDescription: string };
  buildCounterDecl(decl: CounterDecl): IRCounterDecl;
  checkClausesBeside(clauses: IROnClause[]): IROnClause[];
  buildOnClause(clause: OnClause, scope: Scope, ownerKey: string): IROnClause;
  buildTimerClause(clause: TimerClause, scope: Scope, ownerKey: string, index: number): IRTimerClause;
  buildMoveClause(clause: MoveClause, scope: Scope, ownerKey: string, index: number): IRMoveClause;
}

/**
 * One entity-block line builder: reads the lines it owns from the
 * declaration and writes its slice of the draft. `requires` names the
 * builders whose slices it reads, and the list order is checked against it.
 */
export interface EntityLineBuilder {
  readonly name: string;
  readonly requires: readonly string[];
  build(decl: CreateDecl, entity: EntityDraft, context: EntityBuildContext): void;
}

/** `a person` composed on a create block — the eligibility floor for the player role. */
export function isPersonDecl(decl: CreateDecl): boolean {
  return isKindDecl(decl, 'person');
}

/**
 * `playable` composed on a create block — a bare, single-word composition
 * matched ahead of profile/personality/trait routing, so the word never
 * reaches parser vocabulary or the unknown-trait census gate.
 */
export function isPlayableDecl(decl: CreateDecl): boolean {
  return hasAdjectiveDecl(decl, 'playable');
}

/**
 * Create the draft for one `create` block with its identity fields set and
 * every slice at its empty value.
 * @param decl the block
 * @param sym its pass-1 symbol, or null when collection rejected the block
 * @param scope the block's own scope
 */
export function newEntityDraft(decl: CreateDecl, sym: EntitySymbol | null, scope: Scope): EntityDraft {
  return {
    id: sym?.id ?? entityIdOf(decl.name.words),
    sym,
    isPerson: isPersonDecl(decl),
    scope,
    name: decl.name.words.join(' '),
    article: decl.name.article,
    aka: decl.aka,
    isPlayable: isPlayableDecl(decl),
    span: decl.span,
    kinds: [],
    traits: [],
    personality: [],
    feels: [],
    knows: [],
    thinks: [],
    goals: [],
    influences: [],
    resists: [],
    interrupts: [],
    temperaments: [],
    principles: [],
    obligations: [],
    burdenedBy: [],
    startsStates: [],
    placement: null,
    wears: [],
    carries: [],
    containing: [],
    exits: [],
    blockedExits: [],
    deadlyExits: [],
    deadly: null,
    stateGroups: [],
    counters: [],
    descriptionKey: null,
    initialDescriptionKey: null,
    onClauses: [],
  };
}
