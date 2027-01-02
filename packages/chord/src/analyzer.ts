/**
 * analyzer.ts — Chord semantic analysis: two-pass resolution, the load-time
 * gates, and Story IR construction.
 *
 * Pass 1 collects declarations (entities + aliases + states, phrases per
 * locale, named conditions, flags). Pass 2 resolves every
 * reference with article stripping and builds the IR, reporting the gate
 * classes as errors with `.story` spans:
 *   missing phrase key · unknown predicate value (nearest-valid suggestion)
 *   · undeclared state · ambiguous entity reference (rename suggestion)
 *   · refusal after mutation (phase-order rule) · unbound `{…}` marker.
 * The passes run in the order `ANALYSIS_PASSES` declares, each entry naming
 * the passes it reads from; one `create` block compiles through the entity
 * line builders under `analyzer/entity/`, in their declared order.
 *
 * Public interface: analyze(); ANALYSIS_PASSES and
 * analysisPassOrderViolations() for the pass-order test; normalizeTopic().
 * Owner context: @sharpee/chord (language frontend; browser-safe).
 *
 * Invariants:
 * - Ambiguity is an error with a suggestion, never a guess.
 * - The returned IR is pure JSON data (round-trips through JSON.stringify).
 * - Diagnostics gate the load (atomic): callers must check hasErrors().
 * - The pass list and the builder list satisfy their own `requires`.
 *
 * References:
 * - design.md §5.2/§5.3 — the two-pass shape and the AC-3 gate classes.
 * - ADR-336 D2/D3 — entity line builders; the pass list as data.
 */
import { MESSAGE_CONTRACTS } from './message-contract-table.js';
import {
  ActStmt,
  ActionPattern,
  ClientHasNode,
  CompositionItem,
  ConditionNode,
  CreateDecl,
  StartBlockDecl,
  OpeningBlockDecl,
  CounterDecl,
  DefineCounter,
  DefaultResponseCase,
  DefineAction,
  DefineChannel,
  ChannelReturn,
  DefineCondition,
  DefineMachine,
  DefinePhrase,
  DefinePhrasebook,
  DefinePhrases,
  OverrideMessage,
  OverrideMessages,
  DefineFact,
  DefineTemperament,
  DefineCode,
  ForcePairDecl,
  NeverDecl,
  ObligationLineDecl,
  ScopeRefDecl,
  ClaimsTagDecl,
  DefineWitnessedTopic,
  DefineMood,
  DefinePersonality,
  DefinePronouns,
  DefineTrait,
  EmitField,
  EmitValue,
  ExtendAction,
  GoalStepAct,
  RemoveFromAction,
  MachineTransition,
  MediaStmt,
  NameRef,
  PlaceExpr,
  OnClause,
  DefineTimer,
  DefineChapters,
  DefineBrowserClasses,
  ChapterTrigger,
  TimerClause,
  MoveClause,
  KillStmt,
  LandingDecl,
  PatternPart,
  StateName,
  StatesLine,
  Statement,
  WearStmt,
  KnowStmt,
  MakeFeelingStmt,
  RememberStmt,
  SetRememberingStmt,
  StoryFile,
  TextMarker,
  TextValue,
  TraitField,
  UsePhrasebookDecl,
  ValueExpr,
  Predicate,
  TimerVerbStmt,
  CoordinatesExpr,
  TopicRow,
  GreetingRow,
  ExchangeRow,
} from './ast.js';
import { capabilityKeyOf, CHANGE_STATE_PAIRINGS, CLIENT_CAPABILITY_FLAGS, EVENT_VERBS, MESSAGE_OVERRIDE_ALIASES, PLATFORM_STATE_PAIRS, PRONOUN_CASES, PRONOUN_WORDS, SCOPE_REQUIREMENT_PREDICATES, STARTS_STATE_PAIRINGS, STATE_ADJECTIVES, TRAIT_ADJECTIVES } from './catalog.js';
import { STDLIB_MANIFEST } from './stdlib-manifest.js';
import { type HeadWord, JOINING_WORDS, actInWords } from './clause-head.js';
import { expandReadings, lowerParts, renderPattern, samePatternShape, seatTable, type LowerableAction, type SeatProblem, type SeatTable } from './patterns.js';
import type { PatternElement } from '@sharpee/if-domain';
import { CHARACTER_MANIFEST } from './character-manifest.js';
import { memoryNotPersonMessage, memorySubjectMessage } from './memory-words.js';
import { HELD_LINE_WORDS } from './who-speaks-words.js';
import { nearest } from './edit-distance.js';
import { nameInSentence } from './name-in-sentence.js';
import { irStrength, NEUTRAL, writtenMake } from './feelings.js';
import { storyActsWithTheseWords, writtenFaceAct } from './face-acts.js';
import { collectStatements } from './ir-statements.js';
import { removedFormMessage } from './removed-forms.js';
import { assignClauseIds, assignRowIds } from './clause-ids.js';
import { clausesAbove, clausesBeside } from './clauses-beside.js';
import { normalizeTopic } from './analyzer/topic.js';
import { requiresOrderViolations, type OrderViolation } from './analyzer/requires.js';
import { windToIR } from './analyzer/sailing.js';
import { ENTITY_LINE_BUILDERS, assembleEntity, isPersonDecl, isPlayableDecl, lowerExit, newEntityDraft, passageKeyOfForm } from './analyzer/entity/index.js';
import type { EntityBuildContext } from './analyzer/entity/context.js';
import { expandRoomGroups, type RoomGroupOrigin } from './analyzer/room-groups.js';
import { feelingsInCircles } from './analyzer/feeling-circles.js';
import { collectVehicles, MOVEMENT_TABLE, placeIdsOf, type VehicleDecl, vehicleLineOf } from './analyzer/vehicles.js';

export { normalizeTopic };
import { buildSingleValuedAxes, provablyDisjoint, type SingleValuedAxes } from './condition-disjoint.js';
import type { ScopeRequirementWord } from './catalog.js';
import { EXTENSION_MANIFESTS, manifestForAdjective } from './manifests/index.js';
import { collectExpanses, type ExpanseDecl } from './analyzer/expanses.js';
import { entityIdOf, factIdOf, hasAdjectiveDecl, isKindDecl } from './analyzer/declared.js';
import { PHRASEBOOK_REGISTRY } from './phrasebooks.js';
import { DiagnosticBag } from './diagnostics.js';
import { buildIdentity, emptyIdentity } from './identity.js';
import { collectStoryEvents } from './story-events.js';
import { validateIR } from './validate-ir.js';
import { dialOf, groupNamed, groupsHolding, wordsOf } from './state-groups.js';
import { CHORD_LANGUAGE_VERSION } from './version.js';
import { checkBrowserClassNames, PLATFORM_VOCABULARY_NAMES } from '@sharpee/text-blocks';
import type { MessageContractTables } from './message-contract.js';
import { checkOverrides, unknownMessageText, unusedLocaleText, type MessageOverride } from './message-overrides.js';
import { proseRunsOf, recordProseRuns, unregisteredBrackets } from './prose-brackets.js';
import {
  exitRoomId,
  qualifiedTimerKey,
  IR_FORMAT,
  IRActionDef,
  IRCondition,
  IREntity,
  IRPlacement,
  IRExit,
  IRDataChannelDef,
  IRChannelReturn,
  IRChannelRecordMember,
  IRChannelDef,
  IRPronounSetDef,
  IREmitField,
  IREmitValue,
  IRMachineDef,
  IRMachineTransition,
  IROnClause,
  IRPatternPart,
  IRPhrase,
  IRPhraseFiredBy,
  IRPhraseUse,
  IRRankDef,
  IRHungerDef,
  IRMeterRung,
  IRCounterDef,
  IRTimerDef,
  IRTimerStage,
  IRTextValue,
  IRPhraseVariant,
  IRChapterDef,
  IRChapterTrigger,
  IRTimerClause,
  IRMoveClause,
  IRLanding,
  IRCounterDecl,
  IRGrammarExtension,
  IRGrammarRemoval,
  IRScoreDef,
  IRSeenAct,
  IRStatement,
  IROpeningRoutine,
  IRFactDef,
  IRFeelingTarget,
  IRGoalDef,
  IRGoalStepAct,
  IRSayEntry,
  IRPerformSlots,
  IRInfluenceDef,
  IRKnowsEntry,
  IRPersonalityEntry,
  IRPhrasebook,
  IRResistsEntry,
  IRSpreads,
  IRTemperamentDef,
  IRTemperamentBinding,
  IRPrincipleEntry,
  IRObligationEntry,
  IRScopeRef,
  IRWitnessedTopicDef,
  IRThinksEntry,
  IRTopicRow,
  IRMannerRow,
  IRGreetingRow,
  IRExchange,
  IRExchangeRow,
  IRInitiativeRow,
  IRConversation,
  IRConversationBeat,
  IRStateGroup,
  IRTraitDef,
  IRValue,
  IRCoordinates,
  IRStoryFields,
  StoryIR,
} from './ir.js';
import { MOVEMENT_TYPES } from './ir.js';
import { actionRoles, seatActBindings, type ActionRoles, type RoleSource } from './act-seats.js';
import { mergeSpans, Span, spanOf } from './span.js';

/**
 * The `story` block's opening keyword. Its length is how far a header-level
 * diagnostic underlines: a field missing from the block has no span of its own,
 * so the block's opening token is the honest target.
 */
const STORY_KEYWORD = 'story';

/** AST pattern part → IR: span dropped; `optional` present only when written `[…]` (ADR-267 D9). */
function lowerPatternPart(part: PatternPart): IRPatternPart {
  const base: IRPatternPart =
    part.kind === 'alt' ? { kind: 'alt', words: part.words } : { kind: part.kind, word: part.word };
  return part.optional ? { ...base, optional: true } : base;
}

/** A `define action` or `extend action` declaration as the pattern module reads it. */
function lowerableOf(decl: DefineAction | ExtendAction): LowerableAction {
  return {
    patterns: decl.patterns.map((p) => ({ parts: p.parts.map(lowerPatternPart), cardinality: p.cardinality })),
    constraints: [],
    greedy: decl.greedy.map((g) => g.slot),
    slotTypes: decl.slotTypes.map((st) => ({ slot: st.slot, type: st.type as 'instrument' | 'topic' })),
    directions: decl.directions,
  };
}

/** Phase A stories register text in this locale (design.md §2.6). */
const DEFAULT_LOCALE = 'en-US';

/**
 * Kebab-case a quoted author string into a story key (ADR-254).
 *
 * Used to derive a rank's id from its name, so a rank is addressable in
 * diagnostics and in `if.event.band_crossed` without the author declaring one.
 */
function kebabId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Exit-direction opposites (parser DIRECTIONS vocabulary) — the same
 * inference every plain exit line performs platform-side; here it backs
 * the door mirror-line check (ADR-234 D2/D3, `checkDoors`).
 */
const OPPOSITE_DIRECTION: Record<string, string> = {
  north: 'south', south: 'north', east: 'west', west: 'east',
  northeast: 'southwest', southwest: 'northeast',
  northwest: 'southeast', southeast: 'northwest',
  up: 'down', down: 'up',
};
/** Whether a platform act is done with a tool: its grammar has `with the tool` or `with the key`, and no other second thing. */
function takesTool(action: string): boolean {
  const { grammarShapes, grammarSeats } = STDLIB_MANIFEST.locales['en-US'];
  const id = `if.action.${action}`;
  return (
    !Object.values(grammarSeats[id] ?? {}).includes('indirect') &&
    (grammarShapes[id] ?? []).some((shape) => shape.some((part) => part.kind === 'slot' && (part.name === 'tool' || part.name === 'key')))
  );
}

/** The words the platform's grammar has between the two things of an act. `putting … in …` is its act of inserting. */
function platformJoiningWords(action: string): string[] {
  const shapes = ['', ...(action === 'putting' ? ['inserting'] : [])].flatMap((other) => STDLIB_MANIFEST.locales['en-US'].grammarShapes[`if.action.${other || action}`] ?? []);
  return shapes.flatMap((shape) => {
    const slots = shape.flatMap((part, at) => (part.kind === 'slot' ? [at] : []));
    return slots.length < 2 ? [] : shape.slice(slots[0] + 1, slots[1]).flatMap((part) => (part.kind === 'alt' ? part.words : part.kind === 'word' ? [part.word] : []));
  });
}

/** The phrase key of text written under a heading of an action's `default responses`. An author cannot write a dot in a name, so it never meets one of theirs. */
function defaultResponseKey(action: string, responseCase: DefaultResponseCase): string {
  return `action.${action}.${responseCase}`;
}

/**
 * The phrase key an inline `kill the player` body registers under (ADR-325
 * D3i): source-position keyed, so two inline deaths never collide and the
 * key is derivable from the statement alone in both the collection and
 * lowering passes.
 */
function inlineKillKey(stmt: KillStmt): string {
  // GH #324: spans are fragment-relative after import splicing, so two
  // imported files can kill at the same line:col — `Span.file` (ADR-251 D6)
  // keeps the keys apart. The main file carries no file tag, so a story
  // without imports keeps its old keys byte for byte.
  const fileTag = stmt.span.file ? `${stmt.span.file.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-` : '';
  return `death-at-${fileTag}${stmt.span.line}-${stmt.span.column}`;
}

const PLAYER_WORDS = new Set(['player', 'you', 'yourself']);

/** Reserved-name gate text (David, 2026-07-12 — each package P3; ratchet E3). */
const RESERVED_MATCH_MESSAGE =
  '`match` is reserved for the `each`-block binder `the match` — pick another name.';

/**
 * Z3/Z3b reserved channel keys — entity-owned, platform-PULLED phrase
 * surfaces (occupant lifecycle family + examine detail). Bare declarations
 * and `phrase`-statement pushes are load errors; the entity `phrase <key>:`
 * block is the one authoring surface.
 */
const RESERVED_CHANNEL_KEYS = new Set(['present', 'entered', 'exited', 'disappeared', 'detail']);

/**
 * Image layers the platform pre-registers (`image:background|main|
 * overlay`, stdlib MEDIA_CHANNELS) — implied like the `main` ambient
 * bed; `define layer` covers only layers beyond these (ADR-241 D3).
 */
const IMPLIED_IMAGE_LAYERS = new Set(['background', 'main', 'overlay']);

/** Ring 1 of the boolean-state gate (D9): literal booleans as state names. */
const BOOLEAN_STATE_WORDS = new Set(['true', 'false', 'yes', 'no']);
/** The word of `states, reversible:`. It modifies a set and never names a state in one. */
const STATES_MODIFIER_WORD = 'reversible';


/** The words a possessive already reads on something, so that no state group may take one as its name. */
/** Whether two move clauses are about one mover. */
function sameMover(a: IRMoveClause, b: IRMoveClause): boolean {
  return a.mover.kind === 'entity' && b.mover.kind === 'entity' && a.mover.id === b.mover.id;
}

/** What a possessive may read or write that no trait or counter declares: the platform's own. */
const PLATFORM_FIELDS: ReadonlySet<string> = new Set(['location', 'landing', 'sails', 'wind', 'visibility', 'heading', 'bearing', 'mood']);
/** The head of a greeting as it is written, by the key its rows are told apart by. */
const GREETING_HEADS: Readonly<Record<string, string>> = {
  'first-time': 'first time', 'return:plain': 'on return', 'return:again-so-soon': 'on return, again so soon', 'return:after-a-while': 'on return, after a while',
  'return:after-days': 'on return, after days', 'asked:once': 'asked once', 'asked:again': 'asked again', 'asked:many-times': 'asked many times', leaving: 'on leaving',
};
const RESERVED_GROUP_NAMES = new Set(['location', 'state', 'states', 'mood', 'landing', 'sails', 'wind', 'visibility']);

/** A name's words in lower case, joined, without a leading article. */
function nameWithoutArticle(words: readonly string[]): string {
  const lower = words.map((w) => w.toLowerCase());
  return (lower.length > 1 && ['the', 'a', 'an', 'some'].includes(lower[0]) ? lower.slice(1) : lower).join(' ');
}

/**
 * Reference scope for statement/condition resolution. `owner` binds `it`
 * (entity-scoped clauses); `fields` are the enclosing trait's data fields
 * (Phase B); `slots` are grammar-slot / role context values.
 */
export interface Scope {
  owner: EntitySymbol | null;
  fields: Map<string, TraitField> | null;
  slots: Set<string> | null;
  /** The state groups visible on `it` in trait scope (ratchet D8). */
  ownGroups: IRStateGroup[] | null;
  /** The `define trait` whose body this is, so a statement on `it` can ask what its composers carry. */
  traitName?: string;
  /**
   * ADR-327 D2/D8: `it`/`its` are a carrier word here — the block has no
   * name for its subject. True inside a `define trait` body (the carrying
   * entity) and a `define condition` (the quantified subject of an open
   * condition). Everywhere else `it`/`its` are `analysis.it-removed`.
   */
  carrierIt?: boolean;
  /** Score-owner key for `award` resolution (entity id, `trait.<t>`, `action.<a>`; null = story). */
  scoreOwner: string | null;
  /** Inside an `each` block body — the `the match` binder is in scope (E3). */
  inEach: boolean;
  /**
   * A story-owned clause body (ADR-236 D7): `it`/`its` has no entity
   * referent — referencing it is `analysis.story-clause-it`, the
   * unbound-referent gate this scope makes reachable.
   */
  storyOwned?: boolean;
  /**
   * ADR-275 D4: semantic keys in scope (directions `direction`, `means`
   * keys) → the word set each can statically hold (directions canonicals /
   * collected means values). `is <word>` against one validates against
   * this set instead of the state/trait vocabulary.
   */
  semanticValues?: Map<string, string[]>;
  /**
   * GH #349: a dialogue-dispatch body — a row of `define topics`,
   * `define greetings`, `define exchange`, `define initiative`, `define
   * manner`, or `define conversation` — where the runtime frames a
   * conversation partner. The partner-only predicates (`was discussed`,
   * `asked`, `is concluded`, `subject changes`) hold here and nowhere else;
   * elsewhere they are `analysis.dialogue-only`.
   */
  dialogue?: boolean;
  /** What fires the body being read, recorded on each phrase use in it (ADR-415 D9). */
  firedBy?: IRPhraseFiredBy;
  /** Who acts, in a clause: what `holding` and `wearing` are asked of (ADR-423 change 8). */
  actor?: IRValue;
  /**
   * Set on a condition that chooses what a character says in a line that can
   * be held (ADR-421 D4): the character. `is asked` holds only there, and
   * only about them.
   */
  heldLineSpeaker?: EntitySymbol | null;
}

const TOP_SCOPE: Scope = { owner: null, fields: null, slots: null, ownGroups: null, scoreOwner: null, inEach: false };

/** Scope of a story-owned clause (ADR-236 D7): no owner, `it` unbound. */
const STORY_SCOPE: Scope = { ...TOP_SCOPE, storyOwned: true };

function entityScope(owner: EntitySymbol | null): Scope {
  return { owner, fields: null, slots: null, ownGroups: null, scoreOwner: owner?.id ?? null, inEach: false };
}

/** True when the scope binds `it` (entity clause or trait clause). */
function scopeHasIt(scope: Scope): boolean {
  return scope.owner !== null || scope.fields !== null;
}

/**
 * Can this entity act (ADR-327 D1)? A `a person` block — the block kind whose
 * owner can be a clause head's subject.
 */
function isActorSymbol(sym: EntitySymbol): boolean {
  // ADR-327 D10 removed the player block, so `a person` is the whole rule —
  // the role-holder is one of these characters, chosen at run time.
  return isPersonDecl(sym.decl);
}

/** A name as the author wrote it, article first. */
function writtenName(ref: NameRef): string {
  return [ref.article, ...ref.words].filter((w): w is string => !!w).join(' ');
}

/** The entity's name as a sentence uses it (`the Grocery Stall`), for fix-its. */
function entityDisplayName(sym: EntitySymbol): string {
  return nameInSentence(sym.decl.name.article, sym.decl.name.words.join(' '));
}

/** A value expression's words as written, for quoting heads in diagnostics. */
function valueExprText(expr: ValueExpr): string {
  switch (expr.kind) {
    case 'ref':
      return [expr.ref.article, ...expr.ref.words].filter((w): w is string => !!w).join(' ');
    case 'bare':
      return expr.words.join(' ');
    case 'literal':
      return expr.value;
    case 'possessive':
      return `${valueExprText(expr.base)}'s ${expr.field.join(' ')}`;
    case 'match':
      return 'the match';
  }
}

// The when-header verb-derivation table (petting → pets) died with floating
// `when` rules (ownership package, ratchet 2026-07-11) — event clauses use
// the same gerund register as every other on/after clause.

/** True when a name reference is the word `it`. */
function nameIsIt(ref: NameRef): boolean {
  return ref.words.length === 1 && ref.words[0].toLowerCase() === 'it';
}

/** Whether a condition's subject is the story object, `the story` (GH #705). */
function isStorySubject(subject: ValueExpr): boolean {
  return subject.kind === 'ref' && subject.ref.words.length === 1 && subject.ref.words[0].toLowerCase() === STORY_KEYWORD;
}

/**
 * The first `client has <capability>` written in a condition, through its
 * `and` / `or` / `not`, or undefined. A named condition it refers to is not
 * opened.
 */
function clientHasIn(cond: ConditionNode): ClientHasNode | undefined {
  switch (cond.kind) {
    case 'client-has':
      return cond;
    case 'or':
    case 'and':
      for (const operand of cond.operands) {
        const found = clientHasIn(operand);
        if (found) return found;
      }
      return undefined;
    case 'not':
      return clientHasIn(cond.operand);
    default:
      return undefined;
  }
}

/**
 * OPEN/CLOSED classification (grammar log 2026-07-11): a condition that
 * references `it`/`its` is a selection criterion over entities.
 */
function conditionReferencesIt(cond: ConditionNode): boolean {
  const visitValue = (v: ValueExpr): boolean => {
    switch (v.kind) {
      case 'ref':
        return nameIsIt(v.ref);
      case 'bare':
        return v.words.length === 1 && ['it', 'its'].includes(v.words[0].toLowerCase());
      case 'possessive':
        return visitValue(v.base);
      case 'literal':
        return false;
      case 'match':
        // The `each`-block binder is its own binding — not `it` (E3).
        return false;
    }
  };
  switch (cond.kind) {
    case 'actor-has':
      return nameIsIt(cond.thing);
    case 'or':
    case 'and':
      return cond.operands.some(conditionReferencesIt);
    case 'not':
      return conditionReferencesIt(cond.operand);
    case 'chance':
    case 'condition-ref':
    case 'client-has':
    case 'chapter':
      return false;
    case 'any-of':
    case 'none-of':
      // Quantifiers test the world, not the clause owner — no `it` here.
      return false;
    case 'subject-changes':
    case 'asked':
      // ADR-320 scene reads — the owner comes from the evaluation context,
      // never from an `it` in the condition text.
      return false;
    case 'predicate': {
      if (visitValue(cond.subject)) return true;
      const p = cond.predicate;
      switch (p.kind) {
        case 'is':
          return visitValue(p.value);
        case 'compare':
          return visitValue(p.value);
        case 'is-in':
        case 'is-on':
          return p.place.kind === 'name' ? nameIsIt(p.place.ref)
            : p.place.kind === 'location' ? visitValue(p.place.owner)
            : false;
        case 'has':
        case 'holds':
        case 'wears':
        case 'can':
        case 'remembers':
        case 'has-seen':
        case 'has-examined':
          return nameIsIt(p.thing);
        case 'feels':
          // D13: the target can be `it` (`the Colonel is wary of it`).
          return nameIsIt(p.target);
        case 'knows':
          return nameIsIt(p.topic);
        // ADR-366: the vehicle reads name a place by its own name, never `it`.
        case 'at':
          return nameIsIt(p.place);
        case 'within':
          return p.of.kind === 'coordinates' ? false : nameIsIt(p.of);
        case 'under-way':
        case 'heading':
        case 'in-irons':
        case 'sails':
        case 'in-sight':
        case 'sight-band':
        case 'is-a':
        // `is here` has no object node — the subject was already visited above.
        case 'is-here':
        case 'timer-has':
        // The membership form's condition selects its own entities — the
        // subject was already visited above (E1/P3).
        case 'recency':
        case 'was-discussed':
        case 'concluded':
          return false;
      }
    }
  }
}

/** How a story's message overrides are tested, and where they are listed (ADR-422 D11). */
export interface OverrideCheck {
  /** The contract to test against; the package's when left out. */
  contracts?: MessageContractTables;
  /** Every override found is added here, on a story with errors too. */
  overrides?: MessageOverride[];
}

/**
 * Analyze a parsed story and build its IR.
 * @param ast parser output (may be partial when parse errors occurred)
 * @param diagnostics receives load-time gate errors
 * @param overrideCheck the contract the story's message overrides are tested
 *   against, and where to list them
 * @returns the IR — meaningful only when diagnostics has no errors (atomic load)
 */
export function analyze(ast: StoryFile, diagnostics: DiagnosticBag, overrideCheck: OverrideCheck = {}): StoryIR {
  // ADR-360 D1: `rooms` groups become ordinary room blocks before any pass
  // runs, so every pass sees a created room exactly as a written one.
  const expansion = expandRoomGroups(ast, diagnostics);
  // The expansion may hand back a new root. The prose record sits beside the
  // root the parser built (ADR-414), so it is carried to whichever root the
  // analyzer is given; without this a story with a `rooms` group would have
  // no prose to check.
  if (expansion.ast !== ast) recordProseRuns(expansion.ast, proseRunsOf(ast));
  storyActsWithTheseWords(expansion.ast);
  return new Analyzer(expansion.ast, diagnostics, expansion.origins, overrideCheck).run();
}


export interface EntitySymbol {
  id: string;
  nameLower: string;
  nameWords: string[];
  aka: string[];
  /** The thing's own groups, then each composed trait's (ADR-423 change 13). */
  groups: IRStateGroup[];
  /** Every word of `groups`, each once. */
  states: string[];
  decl: CreateDecl;
}

/**
 * Every namespace that admits one declaration per name (ADR-289 D5).
 *
 * The list is the point. The rule was implemented seven times, each slightly
 * differently, and two constructs — `define action` and `define trait` — were
 * simply missed, which nothing could reveal because there was nowhere for a
 * row to be absent from. A construct that forgets its gate is now a missing
 * entry here rather than an omission nobody notices.
 *
 * Each value is the noun the diagnostic uses; the article is derived.
 */
const UNIQUE_NAMESPACES = [
  'action',
  'ambient bed',
  'asset',
  'channel',
  'code',
  'counter',
  'entity',
  'fact',
  'image layer',
  'machine',
  'mood',
  'personality adjective',
  'phrasebook',
  'pronoun set',
  'temperament',
  'trait',
] as const;

type UniqueNamespace = (typeof UNIQUE_NAMESPACES)[number];

/**
 * How a clause body's leading validate partition ended (ADR-289 D3): the
 * first non-refusal statement, and whether it mutated. Null while the
 * partition is still open and a refusal may still be written.
 */
interface PhaseOrderState {
  ended: { kind: 'mutation' | 'statement'; what: string } | null;
}

/** The platform's force that no `temperament` line names any more. */
const HONOR = 'honor';

/** The forces a `temperament` line weighs. */
const FORCE_WORDS: readonly string[] = CHARACTER_MANIFEST.forces.filter((force) => force !== HONOR);

/** The source keyword a statement was written with, for phase-order messages. */
/** Leading articles an acting statement's names may carry (ADR-329 D1). */
const ACT_ARTICLES = new Set(['the', 'a', 'an']);

/**
 * The manifest's going shapes spell directions both long and short (`go
 * north`, `go n`, `go inside`); the IR carries the canonical word the loader's
 * direction lookup expects (`north`, `in`).
 */
const ACT_DIRECTION_CANONICAL: Record<string, string> = {
  n: 'north', s: 'south', e: 'east', w: 'west',
  ne: 'northeast', nw: 'northwest', se: 'southeast', sw: 'southwest',
  u: 'up', d: 'down', inside: 'in', outside: 'out',
};

/** The words of an acting statement or a `perform` step, as the parser carried them. */
type ActWords = ReadonlyArray<{ text: string; span: Span }>;

/** One declared timer, by owner (ADR-325 D3a); `owner` null is the story's. */
interface TimerDecl {
  name: string;
  owner: string | null;
  states: string[];
  stages: IRTimerStage[];
  decl: DefineTimer;
}

/** A timer a value names: its name and its owner — an entity, the player role, or null for the story. */
interface TimerRef {
  name: string;
  owner: { kind: 'entity'; id: string } | { kind: 'player' } | null;
}

/** The span covering `words[from..to)`. */
function actWordsSpan(words: ActWords, from: number, to: number): Span {
  let sp = words[from].span;
  for (let i = from + 1; i < to; i++) sp = mergeSpans(sp, words[i].span);
  return sp;
}

/** `words[from..to)` as a name reference, a leading article split off (ADR-329 D1). */
function actWordsNameRef(words: ActWords, from: number, to: number): NameRef {
  const hasArticle = to - from > 1 && ACT_ARTICLES.has(words[from].text.toLowerCase());
  return {
    kind: 'name',
    article: hasArticle ? words[from].text.toLowerCase() : null,
    words: words.slice(hasArticle ? from + 1 : from, to).map((w) => w.text),
    span: actWordsSpan(words, from, to),
  };
}

/** The inflections a written verb may stand for (ADR-329 D1/Q-1) — mirrors the parser's admission test. */
function verbLemmas(word: string): Set<string> {
  const w = word.toLowerCase();
  const out = new Set([w]);
  if (w.endsWith('ies') && w.length > 4) out.add(`${w.slice(0, -3)}y`);
  if (w.endsWith('es') && w.length > 3) out.add(w.slice(0, -2));
  if (w.endsWith('s') && w.length > 2) out.add(w.slice(0, -1));
  return out;
}

/** A shape an acting statement may match: as written, for diagnostics, and its readings (ADR-382 D5). */
interface ActShape {
  display: string;
  readings: PatternElement[][];
}

/** A pattern's acting-statement shape: its display text and every reading. */
function actShapeOf(parts: PatternElement[]): ActShape {
  return { display: renderPattern(parts), readings: expandReadings(parts) };
}

/** The manifest's standard shapes by bare action name, expanded once. */
let manifestShapeCache: Map<string, ActShape[]> | null = null;
function manifestActShapes(): Map<string, ActShape[]> {
  if (manifestShapeCache) return manifestShapeCache;
  const out = new Map<string, ActShape[]>();
  for (const [id, shapes] of Object.entries(STDLIB_MANIFEST.locales['en-US'].grammarShapes)) {
    out.set(id.slice('if.action.'.length), shapes.map((shape) => actShapeOf([...shape])));
  }
  manifestShapeCache = out;
  return out;
}

/**
 * Match lowercased words against one reading of a shape (words and slots
 * only). The first word matches by lemma, later words exactly; a slot
 * consumes at least one word, up to the next word (or the end). Returns the
 * slot bindings as word ranges, or null when the words do not fit.
 */
function matchShapeWords(words: string[], parts: readonly PatternElement[]): Array<{ slot: string; from: number; to: number }> | null {
  const slots: Array<{ slot: string; from: number; to: number }> = [];
  let i = 0;
  for (let j = 0; j < parts.length; j++) {
    const part = parts[j];
    if (part.kind === 'slot') {
      const next = parts[j + 1];
      let end: number;
      if (next === undefined) {
        end = words.length;
      } else if (next.kind !== 'word') {
        return null; // two adjacent slots cannot be split without a parser — no standard shape has them
      } else {
        const word = next.word.toLowerCase();
        end = words.findIndex((w, k) => k > i && w === word);
        if (end === -1) return null;
      }
      if (end <= i) return null;
      slots.push({ slot: part.name, from: i, to: end });
      i = end;
    } else if (part.kind === 'word') {
      if (i >= words.length) return null;
      const word = part.word.toLowerCase();
      const ok = j === 0 ? verbLemmas(words[i]).has(word) : words[i] === word;
      if (!ok) return null;
      i++;
    } else {
      return null; // a reading carries no alternation
    }
  }
  return i === words.length ? slots : null;
}

/** Every topic the source's `knows` lines and `make … know` statements name. */
function knownTopicsOf(source: object): Set<string> {
  const topics = new Set<string>();
  const add = (topic: NameRef): void => {
    topics.add(normalizeTopic(topic.words.join(' ')));
  };
  const visit = (node: object): void => {
    if ('kind' in node && node.kind === 'know') add((node as KnowStmt).topic);
    if ('knows' in node && Array.isArray(node.knows)) (node as CreateDecl).knows.forEach((line) => add(line.topic));
    for (const child of Object.values(node)) if (typeof child === 'object' && child !== null) visit(child);
  };
  visit(source);
  return topics;
}

function statementWord(stmt: Statement): string {
  if (stmt.kind === 'lose-face') return writtenFaceAct(stmt.act);
  if (stmt.kind === 'remember' || stmt.kind === 'forget' || stmt.kind === 'set-remembering' || stmt.kind === 'make-feeling') return 'make';
  return stmt.kind === 'media' ? stmt.form : stmt.kind === 'timer-verb' ? stmt.verb : stmt.kind;
}

/**
 * One analysis pass: a named step of `Analyzer.run`, and the passes whose
 * results it reads. The order is checked against `requires`, never inferred.
 */
export interface AnalysisPass {
  /** The pass name — the method it runs, or the step it performs. */
  readonly name: string;
  /** Names of earlier passes this one reads the results of. */
  readonly requires: readonly string[];
  /** Run the pass against the analyzer. */
  run: (analyzer: Analyzer) => void;
}

/**
 * Every `requires` an ordered pass list fails to satisfy — see
 * `requiresOrderViolations`. Pure, so a test can check a reordered copy.
 * @param passes the list to check, in execution order
 * @returns the faults, empty when the order satisfies every entry
 */
export function analysisPassOrderViolations(passes: ReadonlyArray<AnalysisPass>): OrderViolation[] {
  return requiresOrderViolations(passes);
}

export class Analyzer {
  private entities: EntitySymbol[] = [];
  private byId = new Map<string, EntitySymbol>();
  private conditionNames = new Set<string>();
  /** locale → key → IRPhrase */
  private phrases = new Map<string, Map<string, IRPhrase>>();
  /** Every use of a phrase name, keyed by where it is written (ADR-415 D1). */
  private readonly phraseUses = new Map<string, IRPhraseUse>();
  /** ADR-255: locale → override alias → IRPhrase (validated against MESSAGE_OVERRIDE_ALIASES). */
  private messageOverrides = new Map<string, Map<string, IRPhrase>>();
  // Phase B namespaces:
  private traitNames = new Set<string>();
  /** action name → declared grammar-slot names. */
  private actionSlots = new Map<string, Set<string>>();
  /** Each built action's and extension's pattern spans, in pattern order, for the seat check. */
  private patternSpans = new Map<IRActionDef | IRGrammarExtension, Span[]>();
  /**
   * ADR-329 D2: the story's own grammar shapes by action name — every
   * `define action` pattern and every `extend action` addition, rendered
   * like the manifest's (`kick :target`). Built on first use from the AST,
   * so a clause body that precedes its action's declaration still matches.
   */
  private actShapes: Map<string, ActShape[]> | null = null;
  /**
   * emit event id (dotless) → the top-level payload field names it carries
   * (ADR-253 D1). Collected across every `emit` during resolution so
   * `checkChannelReturns` can flag a channel returning a field the event never
   * emits. An event with no collected entry (a platform event, or one never
   * emitted here) is left unchecked — the field set is unknown, not empty.
   */
  private emitFields = new Map<string, Set<string>>();
  /** Owner-qualified score id (`pygmy-goats.fed`, story-level bare) → worth. */
  private scoreNames = new Map<string, number>();
  /** Story-global counter names (ADR-264) — for `raise`/`lower`/read resolution. */
  private storyCounterNames = new Set<string>();
  /** ADR-325 D3: timers by `qualified` key (`<owner>.<name>` / `<name>`). */
  private timers = new Map<string, TimerDecl>();
  /** Lowered timer defs, in declaration order — the IR `timers` list. */
  private timerDefs: IRTimerDef[] = [];
  /** Entity id → its per-entity counter names (ADR-264). */
  private entityCounterNames = new Map<string, Set<string>>();
  /** Owner-qualified score declarations, for ir.scores emission. */
  private scoreDecls: IRScoreDef[] = [];
  /** condition name → OPEN (references `it`/`its`; usable as a selection). */
  private openConditions = new Map<string, boolean>();
  /** Spans already reported as `analysis.it-removed` (ADR-327 D2) — one per source position. */
  private itRemovedSpans = new Set<string>();
  // Ownership package (Phase C):
  /** The story's state groups (ratchet D2); bare state names are condition refs. */
  private storyGroups: IRStateGroup[] = [];
  /** Every word of `storyGroups`, each once. */
  private storyStates: string[] = [];
  /** trait name → its state groups (ratchet D8). */
  private traitGroups = new Map<string, IRStateGroup[]>();
  /** Each declared trait's field names, every kind of field. */
  private traitFieldNames = new Map<string, Set<string>>();
  /** Each machine's states, by its name in lower case without an article (ADR-423 change 16). */
  private machineStates = new Map<string, { name: string; states: string[] }>();
  /** Each declared trait's fields that hold a thing, as the words of their names (ADR-423 change 3). */
  private traitNameFields = new Map<string, string[][]>();
  /**
   * trait name → groups visible on `it` inside the trait's clauses: its own
   * plus every composer's (D8: `restless` reads feedable's `hungry` —
   * resolution is across the composer's trait set).
   */
  private traitVisibleGroups = new Map<string, IRStateGroup[]>();
  /**
   * `define pronouns` sets by name (ADR-242 D7), collected in pass 1 so a
   * `pronouns <word>` line resolves against sets declared later in the
   * file. Span doubles as the pass-2 emission guard (family-channel
   * precedent: an errored duplicate never emits a second entry).
   */
  private pronounSetDecls = new Map<string, DefinePronouns>();
  /** `define fact` declarations in order (ADR-310 D14), and their built defs by id. */
  private factDecls: DefineFact[] = [];
  /** `define chapters` blocks (ADR-330) — at most one; built after timers. */
  private chapterDecls: DefineChapters[] = [];
  private chapterDefs: IRChapterDef[] = [];
  /** The story's one `define browser classes` block (ADR-414 D3), once met. */
  private browserClassesDecl: DefineBrowserClasses | null = null;
  /**
   * The story's registered bracket names (ADR-414 D3): the block's names that
   * keep every rule, in the order written. A name that breaks a rule is
   * reported and left out, so the prose check does not also report every
   * bracket that uses it.
   */
  private browserClasses: string[] = [];
  private factDefs: IRFactDef[] = [];
  private factById = new Map<string, IRFactDef>();
  /** `define temperament` defs plus per-entity synthesized inline/override defs (ADR-318 D3), in declaration order. */
  private temperamentDefs = new Map<string, IRTemperamentDef>();
  private codeDecls: DefineCode[] = [];
  /** `define code` bundles resolved to IR entries (ADR-318 D4) — flattened into entities, never on the wire. */
  private codes = new Map<string, { principles: IRPrincipleEntry[]; obligations: IRObligationEntry[] }>();
  /** `claims` tags awaiting the fact table (ADR-318 D9) — resolveClaims stamps each phrase after buildFacts. */
  private pendingClaims: Array<{ claims: ClaimsTagDecl; phrase: IRPhrase }> = [];
  private witnessedTopicDecls: DefineWitnessedTopic[] = [];
  /** Resolved `define topic … as …` aliases (ADR-318 D12a). */
  private witnessedTopics: IRWitnessedTopicDef[] = [];
  /** Custom vocabulary (ADR-310 D5): `define mood` / `define personality` by word. */
  private customMoods = new Map<string, DefineMood>();

  /** Declared `define conversation` keys (D14) — lazy, order-independent. */
  private conversationKeysMemo: Set<string> | null = null;

  /** Every declared thread key, normalized — the `is concluded` gate's universe. */
  private get conversationKeys(): Set<string> {
    if (!this.conversationKeysMemo) {
      this.conversationKeysMemo = new Set();
      for (const d of this.ast.declarations) {
        if (d.kind === 'define-conversation' && d.name) this.conversationKeysMemo.add(normalizeTopic(d.name));
      }
    }
    return this.conversationKeysMemo;
  }
  private customPersonalities = new Map<string, DefinePersonality>();

  constructor(
    private readonly ast: StoryFile,
    private readonly diagnostics: DiagnosticBag,
    /** The `rooms` group each created room came from (ADR-360 D1). */
    private readonly groupOrigins: ReadonlyMap<CreateDecl, RoomGroupOrigin> = new Map(),
    private readonly overrideCheck: OverrideCheck = {},
  ) {}

  /** Extensions admitted by validated `use` lines (ADR-215). */
  private usedExtensions = new Set<string>();
  /** Every `vehicle` block's declaration (ADR-366), collected on first use. */
  private vehicleDecls: Map<string, VehicleDecl> | null = null;
  private expanseDecls: Map<string, ExpanseDecl> | null = null;
  /** Every `expanse` block's declaration, by entity id (ADR-376), collected once. */
  private get expanses(): Map<string, ExpanseDecl> {
    this.expanseDecls ??= collectExpanses(this.ast.declarations);
    return this.expanseDecls;
  }
  private get vehicles(): Map<string, VehicleDecl> {
    this.vehicleDecls ??= collectVehicles(this.ast.declarations);
    return this.vehicleDecls;
  }

  /**
   * The vehicle a statement or condition names, or null when the name is no
   * vehicle (unresolved names are the caller's to report).
   */
  private vehicleNamed(expr: ValueExpr | NameRef): VehicleDecl | null {
    const ref: NameRef | null =
      expr.kind === 'name' ? expr
      : expr.kind === 'ref' ? expr.ref
      : expr.kind === 'bare' ? { kind: 'name', article: null, words: expr.words, span: expr.span }
      : null;
    if (!ref || ref.words.length === 0) return null;
    const sym = this.findEntitySilent(ref);
    return sym ? (this.vehicles.get(sym.id) ?? null) : null;
  }

  /** `analysis.vehicle-statement-not-for-movement` for a verb a vehicle's type or drive does not take. */
  private reportVehicleStatement(verb: string, vehicle: VehicleDecl, span: Span): void {
    const type = vehicle.movement ? `\`movement: ${vehicle.movement}\`` : 'a vehicle with no movement type';
    const drive = vehicle.drive ? ` under \`drive: ${vehicle.drive}\`` : '';
    this.diagnostics.error(
      'analysis.vehicle-statement-not-for-movement',
      `\`${verb}\` is not a statement of \`${vehicle.name}\`, ${type}${drive}.`,
      span,
    );
  }
  /** `use <name>, announce <mode>` per extension (ADR-262 D3), recorded by `validateUses`. */
  private announceModes: Record<string, string> = {};
  /** The lowered `use hunger` body, built before the IR and spread in only when present. */
  private hungerDef: IRHungerDef | undefined;
  /** The IR under construction — null until `createIR` runs (see `builtIR`). */
  private storyIR: StoryIR | null = null;
  /** The entity line builders' surface, built on first use (see `entityContext`). */
  private entityBuildContext: EntityBuildContext | null = null;

  /**
   * Phrasebooks in arbitration order (ADR-250 D3): header `use phrasebook`
   * lines first (file position), then body `define phrasebook` blocks in
   * declaration order. Conditions resolve in run() (pass 2), after every
   * entity symbol exists.
   */
  private phrasebookDecls: Array<{
    name: string;
    source: 'define' | 'use';
    condition: ConditionNode | null;
    entries?: Record<string, IRPhrase>;
    span: Span;
  }> = [];

  /**
   * The single duplicate-declaration store (ADR-289 D5): `<namespace> <name>`
   * → the span that first declared it. One map, so every namespace in
   * `UNIQUE_NAMESPACES` gets the same rule and the same message shape.
   */
  private uniqueNames = new Map<string, Span>();

  /** Book name → declaring span (`analysis.duplicate-phrasebook` gate). */
  private phrasebookNames = new Map<string, Span>();

  /**
   * Story key → true when a predicate-less (default/always) book covers
   * it. Book coverage counts as declaration for the missing-phrase gate
   * (ADR-250 D4.6); predicated-only coverage earns the partial-coverage
   * warning at first reference.
   */
  private bookKeys = new Map<string, boolean>();
  private partialCoverageWarned = new Set<string>();
  /**
   * Phrase-table keys derived from entity DESCRIPTIONS (`<id>.description`,
   * `<id>.initial-description`) rather than authored phrase bodies. The
   * phrase-in-phrase gate (GH #286) exempts them: room descriptions resolve
   * their markers through the Z2 snippet path, and non-room descriptions
   * keep markers unrewritten by pinned contract (zoo surfaces phase 2).
   */
  private descriptionKeys = new Set<string>();
  /**
   * Entity phrase-override gates (`phrase detail while …:`, `phrase present
   * while …:`) collected in pass 1 and resolved in pass 2 (GH #359), so a
   * gate may read a timer or any symbol pass 1 has not registered yet.
   */
  private deferredOverrideGates: Array<{ key: string; condition: ConditionNode; owner: EntitySymbol }> = [];

  /**
   * The analysis passes, in the order `run` executes them. Each entry names
   * the passes whose results it reads; `analysisPassOrderViolations` checks
   * the list against those names, and a test pins it, so a pass that reads a
   * table before the pass that builds it fails by name. Passes that apply
   * only sometimes keep their condition inside the entry — the list itself
   * is unconditional. Declared inside the class so the entries can name
   * private methods; exported as `ANALYSIS_PASSES` beside the class.
   */
  static readonly PASSES: ReadonlyArray<AnalysisPass> = [
    // A `grammar` header confines the file to define-action grammar surfaces;
    // behavior and story declarations are named errors, never ignored.
    { name: 'checkGrammarFileMode', requires: [], run: (a) => { if (a.ast.grammarHeader) a.checkGrammarFileMode(); } },
    // Pass 1: entities, aliases, states, phrases, named conditions.
    { name: 'collect', requires: [], run: (a) => a.collect() },
    { name: 'validateUses', requires: [], run: (a) => a.validateUses() },
    // Built before the IR because it emits diagnostics; createIR spreads the
    // result in only when present.
    { name: 'buildHunger', requires: ['collect'], run: (a) => { a.hungerDef = a.buildHunger(); } },
    // Fact-value sets build before entities: `thinks` lines resolve against them.
    { name: 'buildFacts', requires: ['collect'], run: (a) => a.buildFacts() },
    // Code bundles resolve once, before entities flatten them; a scope may name an entity.
    { name: 'buildCodes', requires: ['collect'], run: (a) => a.buildCodes() },
    // Claims tags check against the built fact table.
    { name: 'resolveClaims', requires: ['buildFacts'], run: (a) => a.resolveClaims() },
    // Witnessed-act aliases resolve against the entity table.
    { name: 'buildWitnessedTopics', requires: ['collect'], run: (a) => a.buildWitnessedTopics() },
    // Timers resolve their owners against the entity table.
    { name: 'buildTimers', requires: ['collect'], run: (a) => a.buildTimers() },
    // Entity `phrase detail while` / `phrase present while` gates resolve once timers are known (GH #359).
    { name: 'resolveOverrideGates', requires: ['collect', 'buildTimers'], run: (a) => a.resolveOverrideGates() },
    // Chapters resolve their triggers against entities, timers, and states.
    { name: 'buildChapters', requires: ['collect', 'validateUses', 'buildTimers'], run: (a) => a.buildChapters() },
    // The IR skeleton, from every table the passes above filled.
    {
      name: 'createIR',
      requires: ['collect', 'validateUses', 'buildHunger', 'buildFacts', 'buildWitnessedTopics', 'buildTimers', 'buildChapters'],
      run: (a) => a.createIR(),
    },
    // Pass 2 over the declarations: entities, and every `define` that emits.
    { name: 'buildDeclarations', requires: ['createIR', 'buildFacts', 'buildCodes', 'buildTimers'], run: (a) => a.buildDeclarations() },
    // After every entity: `change the player to <name>` may name a character declared anywhere.
    { name: 'buildStartBlock', requires: ['buildDeclarations'], run: (a) => { a.builtIR().startBlock = a.buildStartBlock(); } },
    // The opening block reads the header's `prologue:` and nothing else.
    { name: 'buildOpening', requires: ['createIR'], run: (a) => { a.builtIR().opening = a.buildOpening(); } },
    { name: 'buildPhrasebooks', requires: ['createIR', 'collect'], run: (a) => a.buildPhrasebooks() },
    // The implied bed's span is recorded while statements resolve.
    { name: 'emitImpliedMainBed', requires: ['buildDeclarations'], run: (a) => a.emitImpliedMainBed() },
    // Phrase conditions resolve during pass 2.
    { name: 'emitPhraseTables', requires: ['buildDeclarations', 'resolveOverrideGates'], run: (a) => a.emitPhraseTables() },
    // The `define` tables fold onto their owner entities after every entity is built.
    { name: 'applyTopics', requires: ['buildDeclarations'], run: (a) => a.applyTopics(a.builtIR().entities) },
    { name: 'applyNoAnswers', requires: ['applyTopics'], run: (a) => a.applyNoAnswers(a.builtIR().entities) },
    { name: 'applyManner', requires: ['buildDeclarations'], run: (a) => a.applyManner(a.builtIR().entities) },
    { name: 'applyGreetings', requires: ['buildDeclarations'], run: (a) => a.applyGreetings(a.builtIR().entities) },
    { name: 'applyExchanges', requires: ['buildDeclarations'], run: (a) => a.applyExchanges(a.builtIR().entities) },
    { name: 'applyInitiative', requires: ['buildDeclarations'], run: (a) => a.applyInitiative(a.builtIR().entities) },
    { name: 'applyConversations', requires: ['buildDeclarations'], run: (a) => a.applyConversations(a.builtIR().entities) },
    { name: 'modelTalkers', requires: ['applyManner', 'applyGreetings', 'applyExchanges', 'applyInitiative', 'applyConversations'], run: (a) => a.modelTalkers(a.builtIR().entities) },
    // Conversation targets validate after every fold: an opened exchange and
    // a deflect row must both be the owner's own.
    {
      name: 'checkConversationTargets',
      requires: ['applyTopics', 'applyNoAnswers', 'modelTalkers', 'applyManner', 'applyGreetings', 'applyExchanges', 'applyInitiative', 'applyConversations'],
      run: (a) => a.checkConversationTargets(a.builtIR().entities),
    },
    // Whole-graph gates: cross-entity lookups need every entity built.
    // Membership comes from rooms' `in` lines, so it is collected before any region gate reads it.
    { name: 'collectRegionMembers', requires: ['buildDeclarations'], run: (a) => a.collectRegionMembers(a.builtIR().entities) },
    { name: 'checkRegions', requires: ['collectRegionMembers'], run: (a) => a.checkRegions(a.builtIR().entities) },
    // Table rows join their rooms' exits before any exit gate reads them; a row names a member.
    { name: 'applyExitTables', requires: ['collectRegionMembers'], run: (a) => a.applyExitTables(a.builtIR().entities) },
    { name: 'checkDoors', requires: ['applyExitTables'], run: (a) => a.checkDoors(a.builtIR().entities) },
    { name: 'checkArrivals', requires: ['buildDeclarations'], run: (a) => a.checkArrivals(a.builtIR().entities) },
    { name: 'checkDuplicateExits', requires: ['applyExitTables'], run: (a) => a.checkDuplicateExits(a.builtIR().entities) },
    // A `pushing` row names a way the map already has (ADR-378 D6b), so it reads every room's exits.
    { name: 'checkPushingWays', requires: ['applyExitTables'], run: (a) => a.checkPushingWays(a.builtIR().entities) },
    // The influencer may be declared after the resister.
    // A feeling's condition may ask about one of somebody declared later.
    { name: 'checkFeelingCircles', requires: ['buildDeclarations'], run: (a) => a.checkFeelingCircles(a.builtIR()) },
    { name: 'checkInfluenceReferences', requires: ['buildDeclarations'], run: (a) => a.checkInfluenceReferences(a.builtIR()) },
    // Inline and override bindings synthesize temperament defs during entity build.
    { name: 'emitTemperaments', requires: ['buildDeclarations'], run: (a) => a.emitTemperaments() },
    // An extension seats from its target's table, and a story action may be declared after its extension.
    { name: 'checkSeats', requires: ['buildDeclarations'], run: (a) => a.checkSeats(a.builtIR()) },
    // The values texts name, once every line that may pass one is lowered.
    {
      name: 'resolveTextValues',
      requires: ['collect', 'buildTimers', 'buildDeclarations', 'buildStartBlock', 'applyTopics', 'applyManner', 'applyGreetings', 'applyExchanges', 'applyInitiative', 'applyConversations'],
      run: (a) => a.resolveTextValues(),
    },
    // Bare `{…}` markers must name a declared phrase key.
    { name: 'checkMarkers', requires: ['collect', 'buildDeclarations', 'resolveTextValues'], run: (a) => a.checkMarkers() },
    { name: 'checkDescriptionMarkers', requires: ['collect'], run: (a) => a.checkDescriptionMarkers() },
    // A marker where nothing can fill it in: a `present` phrase, a phrase set into a description.
    { name: 'checkUnbindableMarkers', requires: ['collect', 'resolveTextValues'], run: (a) => a.checkUnbindableMarkers() },
    // A bracket in prose names a platform class or one the story registered;
    // the block may sit anywhere, so this waits for every declaration.
    { name: 'checkProseBrackets', requires: ['collect'], run: (a) => a.checkProseBrackets() },
    // Header phrase references resolve against the collected phrase table.
    { name: 'checkHeaderFields', requires: ['collect', 'resolveTextValues'], run: (a) => a.checkHeaderFields() },
    // Return-field cross-check once every `emit` is collected.
    { name: 'checkChannelReturns', requires: ['buildDeclarations'], run: (a) => a.checkChannelReturns(a.builtIR().channels) },
    // ADR-415 D1: every phrase use, in source order — after every pass that
    // checks a name, and after the marker checks' inputs are complete.
    {
      name: 'emitPhraseUses',
      requires: [
        'collect', 'buildHunger', 'createIR', 'buildDeclarations', 'buildStartBlock', 'applyTopics', 'applyManner',
        'applyGreetings', 'applyExchanges', 'applyInitiative', 'applyConversations', 'applyExitTables',
      ],
      run: (a) => a.emitPhraseUses(),
    },
    // ADR-405: the story-event vocabulary, read off the built IR so every
    // `emit` is found wherever it sits. It waits for the same passes the
    // identity manifest does: they are the ones that write statement bodies.
    {
      name: 'emitStoryEvents',
      requires: ['buildDeclarations', 'buildStartBlock', 'applyTopics', 'applyConversations', 'collectRegionMembers', 'applyExitTables'],
      run: (a) => {
        a.builtIR().storyEvents = collectStoryEvents(a.builtIR());
      },
    },
    // ADR-388 D4: the identity manifest and stamp, over the resolved IR —
    // last, after every pass that writes an entity, exit, clause, select,
    // topic row or start block it enumerates.
    {
      name: 'emitIdentity',
      requires: ['buildDeclarations', 'buildStartBlock', 'applyTopics', 'applyConversations', 'collectRegionMembers', 'applyExitTables'],
      run: (a) => {
        a.builtIR().identity = buildIdentity(a.builtIR());
      },
    },
    // ADR-389 D4: the IR's own invariants, over the finished IR — the same
    // function the loader calls once before it builds a world, so a rogue
    // IR and a rogue story are refused by one rule.
    {
      name: 'validateIR',
      requires: ['emitIdentity', 'emitStoryEvents'],
      run: (a) => {
        for (const diagnostic of validateIR(a.builtIR())) a.diagnostics.add(diagnostic);
      },
    },
  ];

  /**
   * Run every analysis pass in `ANALYSIS_PASSES` order and return the IR.
   * The order is data: each entry names the passes it reads from, and a
   * test asserts the list satisfies every one of those `requires`.
   */
  run(): StoryIR {
    for (const pass of ANALYSIS_PASSES) pass.run(this);
    return this.builtIR();
  }

  /**
   * The IR under construction. Asserts `createIR` has run: every pass after
   * it writes into this object, and one ordered before it would otherwise
   * write into nothing.
   */
  private builtIR(): StoryIR {
    if (this.storyIR === null) throw new Error('Analyzer: a pass read the IR before createIR built it');
    return this.storyIR;
  }

  /**
   * Validate the header's `use` lines against the manifest registry and
   * record each line's announce mode. An unknown name is a compile error
   * (the loader's trusted-registry check backstops rogue IR), core
   * vocabulary is never `use`d, and a second `use` of one extension is a
   * duplicate.
   * References: ADR-215 (the registry); ADR-262 D3 (`, announce <mode>`).
   */
  private validateUses(): void {
    const VALID_ANNOUNCE_MODES = ['all', 'collapsed', 'combined', 'silent'];
    for (const use of this.ast.header?.uses ?? []) {
      // ADR-262 D3: validate the `, announce <mode>` suffix and record it.
      if (use.announce !== undefined) {
        if (!VALID_ANNOUNCE_MODES.includes(use.announce)) {
          this.diagnostics.error(
            'analysis.invalid-announce-mode',
            `\`announce ${use.announce}\` is not a mode — use one of: ${VALID_ANNOUNCE_MODES.join(', ')}.`,
            use.span,
          );
        } else {
          this.announceModes[use.name] = use.announce;
        }
      }
      const manifest = EXTENSION_MANIFESTS.get(use.name);
      if (!manifest) {
        const gated = [...EXTENSION_MANIFESTS.values()].filter((m) => !m.core).map((m) => m.name);
        this.diagnostics.error(
          'analysis.unknown-extension',
          `\`use ${use.name}\` names no trusted extension — known: ${gated.join(', ')}.`,
          use.span,
        );
      } else if (manifest.core) {
        // ADR-215 Q4 (npc) and ADR-377 (state-machines): core vocabulary is
        // always on, never `use`d.
        this.diagnostics.error(
          'analysis.extension-core',
          `\`${use.name}\` vocabulary is core — it is always available; remove the \`use\` line.`,
          use.span,
        );
      } else if (this.usedExtensions.has(use.name)) {
        this.diagnostics.error(
          'analysis.duplicate-use',
          `\`use ${use.name}\` is already declared — one \`use\` per extension.`,
          use.span,
        );
      } else {
        this.usedExtensions.add(use.name);
      }
    }
    // ADR-366 D12: an extension that builds on another says so, and the
    // author writes both lines — no `use` line turns on another.
    for (const use of this.ast.header?.uses ?? []) {
      const manifest = EXTENSION_MANIFESTS.get(use.name);
      for (const required of manifest?.requires ?? []) {
        if (!this.usedExtensions.has(required)) {
          this.diagnostics.error(
            `analysis.${use.name}-needs-${required}`,
            `\`use ${use.name}\` builds on \`use ${required}\` — add \`use ${required}\` to the story header as well.`,
            use.span,
          );
        }
      }
    }
  }

  /**
   * Build the IR skeleton from the tables the passes before it filled — in
   * wire order, optional sections spread in only when present so a story
   * without one never carries the field. The passes after it write into
   * this object through `builtIR()`.
   */
  private createIR(): void {
    this.storyIR = {
      format: IR_FORMAT,
      languageVersion: CHORD_LANGUAGE_VERSION, // ADR-257 D3 — the language version that compiled this story
      // ADR-388 D4: filled by `emitIdentity`, the last pass, once every
      // identity it enumerates has been built; empty until then.
      identity: emptyIdentity(),

      meta: {
        title: this.ast.header?.title ?? '',
        fields: this.buildMetaFields(),
      },
      // ADR-269 D8: mark grammar files so consumers (the standard-grammar
      // build step) can switch on grammar-file handling; spread in only when
      // present so a story's IR never carries the field.
      ...(this.ast.grammarHeader ? { grammarFile: { name: this.ast.grammarHeader.name } } : {}),
      uses: [...this.usedExtensions],
      announceModes: this.announceModes,
      story: {
        stateGroups: this.storyGroups,
        // Story-owned every-turn clauses (ADR-236 D7): built in STORY_SCOPE
        // so `it` reports the unbound-referent gate; narration broadcasts
        // (the story is everywhere — D11 satisfied trivially).
        onClauses: assignClauseIds(
          (this.ast.header?.onClauses ?? []).map((c) => ({
            ...this.buildOnClause(c, STORY_SCOPE, 'story'),
            narration: 'broadcast' as const,
          })),
          'story',
        ),
        ...((this.ast.header?.timerClauses ?? []).length > 0
          ? { timerClauses: (this.ast.header?.timerClauses ?? []).map((c, i) => this.buildTimerClause(c, STORY_SCOPE, 'story', i)) }
          : {}),
      },
      entities: [],
      // ADR-327 D10: resolved after the declaration loop, so its statements
      // see every entity the story declares.
      startBlock: null,
      // ADR-404: resolved by `buildOpening`; null is "no block".
      opening: null,
      // ADR-405: filled by `emitStoryEvents` once every statement is built.
      storyEvents: [],
      conditions: [],
      phrases: { defaultLocale: DEFAULT_LOCALE, locales: {}, uses: [] },
      messageOverrides: { defaultLocale: DEFAULT_LOCALE, locales: {} },
      phrasebooks: [],
      traits: [],
      actions: [],
      scores: this.scoreDecls,
      ranks: this.buildRanks(),
      ...(this.hungerDef !== undefined ? { hunger: this.hungerDef } : {}),
      counters: [],
      timers: this.timerDefs,
      sequences: [],
      machines: [],
      channels: [],
      pronounSets: [],
      // Additive and optional — absent when the story declares no facts.
      ...(this.factDefs.length > 0 ? { facts: this.factDefs } : {}),
      // ADR-330 chapters — additive and optional, present only under `use chapters`.
      ...(this.chapterDefs.length > 0 ? { chapters: this.chapterDefs } : {}),
      // ADR-414 D3/D4 — the story's registered bracket names; additive and
      // optional, absent when the story registers none.
      ...(this.browserClasses.length > 0 ? { browserClasses: this.browserClasses } : {}),
      // ADR-318 D12a witnessed-act aliases — additive and optional.
      ...(this.witnessedTopics.length > 0 ? { witnessedTopics: this.witnessedTopics } : {}),
      // ADR-310 D5 custom vocabulary — additive and optional.
      ...(this.customMoods.size > 0
        ? {
            customMoods: [...this.customMoods.values()].map((m) => ({
              name: m.name,
              like: m.like.word,
              ...(m.but ? { but: m.but.word } : {}),
              span: m.span,
            })),
          }
        : {}),
      ...(this.customPersonalities.size > 0
        ? { customPersonalities: [...this.customPersonalities.values()].map((p) => ({ name: p.name, span: p.span })) }
        : {}),
    };
  }

  /**
   * Pass 2 over the declarations: build each entity, and lower every
   * `define` that emits into the IR. Declarations collected in pass 1 that
   * only apply onto owners after all entities exist are named here as
   * deliberate no-ops, so the switch stays exhaustive.
   */
  private buildDeclarations(): void {
    const ir = this.builtIR();
    for (const decl of this.ast.declarations) {
      switch (decl.kind) {
        case 'create':
          ir.entities.push(this.buildEntity(decl));
          break;
        case 'define-condition':
          ir.conditions.push({
            name: decl.name,
            open: this.openConditions.get(decl.name) ?? false,
            // `it` is the quantified subject here — a carrier word, the
            // second of ADR-327 D8's two allowances (see Scope.carrierIt).
            condition: this.resolveCondition(decl.condition, { ...TOP_SCOPE, carrierIt: true }),
            span: decl.span,
          });
          break;
        case 'define-trait':
          ir.traits.push(this.buildTrait(decl));
          break;
        case 'define-action': {
          const action = this.buildAction(decl);
          this.patternSpans.set(action, decl.patterns.map((p) => p.span));
          ir.actions.push(action);
          break;
        }
        case 'extend-action': {
          // ADR-270 D2: story-scoped grammar addition to an existing action.
          const extension = this.buildExtension(decl);
          this.patternSpans.set(extension, decl.patterns.map((p) => p.span));
          (ir.grammarExtensions ??= []).push(extension);
          break;
        }
        case 'remove-from-action':
          // ADR-270 D3: standard-grammar shapes removed at load.
          (ir.grammarRemovals ??= []).push(this.buildRemoval(decl));
          break;
        case 'define-machine':
          ir.machines.push(this.buildMachine(decl));
          break;
        case 'define-counter':
          // ADR-264 D1: a story-global numeric counter.
          ir.counters.push(this.buildCounterDef(decl));
          break;
        case 'define-asset':
          // Collected in pass 1 as data references. A sound also goes to the
          // IR with its heard lines, so the loader can register what the
          // player reads on hearing it. The span guard keeps an errored
          // duplicate from producing a second entry.
          if (decl.assetKind === 'sound' && this.assets.get(decl.name)?.span === decl.span) {
            (ir.sounds ??= []).push({
              name: decl.name,
              ...(decl.heard ? { heard: decl.heard.text } : {}),
              ...(decl.heardFromAfar ? { heardFromAfar: decl.heardFromAfar.text } : {}),
            });
          }
          break;
        case 'define-family-channel':
          // ADR-241 D2/D4: the declaration joins the channel manifest.
          // The pass-1 span guard keeps an errored duplicate from
          // producing a second entry.
          if (this.familyChannels[decl.family].get(decl.name) === decl.span) {
            ir.channels.push({ name: decl.name, family: decl.family, span: decl.span });
          }
          break;
        case 'define-channel':
          ir.channels.push(this.buildChannel(decl));
          break;
        case 'define-pronouns':
          // ADR-242 D7 — the pass-1 span guard keeps a shadowing/duplicate
          // declaration from emitting (family-channel precedent).
          if (this.pronounSetDecls.get(decl.name) === decl) {
            ir.pronounSets.push(this.buildPronounSet(decl));
          }
          break;

        case 'define-sequence':
          ir.sequences.push({
            name: decl.name.join(' '),
            // Decision 10: sequences are story-owned — narration broadcasts.
            narration: 'broadcast',
            steps: decl.steps.map((step, stepIndex) => ({
              timing: step.timing,
              turns: step.turns,
              anchor: this.resolveStepAnchor(step),
              body: step.body.map((s, i) =>
                this.resolveStatement(s, TOP_SCOPE, `sequence.${decl.name.join('-')}.step-${stepIndex}.${i}`),
              ),
              span: step.span,
            })),
            span: decl.span,
          });
          break;
        case 'define-phrase':
          // Collected in pass 1; the Z2 header gate resolves here, in pass 2,
          // where every entity symbol already exists (`while the zookeeper is
          // here` may reference an entity declared after the phrase).
          if (decl.condition) {
            const entry = this.phrases.get(DEFAULT_LOCALE)?.get(decl.key);
            if (entry) entry.condition = this.resolveCondition(decl.condition, TOP_SCOPE);
          }
          break;
        case 'override-message':
          // ADR-255: same two-pass split as define-phrase — the optional
          // `while <cond>` gate resolves here in pass 2. Only set when the
          // alias survived pass-1 validation (an entry exists).
          if (decl.condition) {
            const entry = this.messageOverrides.get(DEFAULT_LOCALE)?.get(decl.alias);
            if (entry) entry.condition = this.resolveCondition(decl.condition, TOP_SCOPE);
          }
          break;
        case 'override-messages':
          break; // flat entries collected in pass 1; no per-entry condition
        case 'define-phrases':
          break; // collected in pass 1
        case 'define-phrasebook':
        case 'import':
          break; // collected/diagnosed in pass 1; conditions resolve below
        case 'define-fact':
        case 'define-temperament':
        case 'define-code':
        case 'define-witnessed-topic':
        case 'define-mood':
        case 'define-personality':
        case 'define-chapters':
        case 'define-browser-classes':
          break; // collected in pass 1; built before entities (buildFacts/custom vocabulary)
        case 'define-topics':
          break; // applied onto owners after all entities are built (applyTopics)
        case 'claims':
          break; // never reaches the analyzer: compile() reports and drops it (analysis.claims-in-story)
        case 'define-manner':
        case 'define-greetings':
          break; // applied onto owners after all entities are built (applyManner/applyGreetings)
        case 'define-exchange':
        case 'define-initiative':
          break; // applied onto owners after all entities are built (applyExchanges/applyInitiative)
        case 'define-conversation':
          break; // applied onto owners after all entities are built (applyConversations)
      }
    }

  }

  /**
   * Phrasebooks in arbitration order; their `while` predicates resolve here
   * in pass 2, since an entity declared after the book may appear in one.
   * Reference: ADR-250 D3.
   */
  private buildPhrasebooks(): void {
    const ir = this.builtIR();
    ir.phrasebooks = this.phrasebookDecls.map((b) => ({
      name: b.name,
      source: b.source,
      condition: b.condition ? this.resolveCondition(b.condition, TOP_SCOPE) : null,
      ...(b.entries ? { entries: b.entries } : {}),
      span: b.span,
    }));
    this.stampPhrasebookSpecificity(ir.phrasebooks);
  }

  /**
   * The implied `main` ambient bed — used by an ambient statement without a
   * declaration — joins the channel manifest so the loader registers it
   * (nothing platform-side pre-registers ambient).
   * Reference: ADR-241 D3/D4.
   */
  private emitImpliedMainBed(): void {
    const ir = this.builtIR();
    if (this.impliedMainBedSpan && !this.familyChannels.ambient.has('main')) {
      ir.channels.push({ name: 'main', family: 'ambient', span: this.impliedMainBedSpan });
    }
  }

  /** Copy the per-locale phrase and message-override tables onto the IR. */
  private emitPhraseTables(): void {
    const ir = this.builtIR();
    for (const [locale, table] of this.phrases) {
      ir.phrases.locales[locale] = Object.fromEntries(table);
    }
    for (const [locale, table] of this.messageOverrides) {
      ir.messageOverrides.locales[locale] = Object.fromEntries(table);
    }
  }

  /** Put the uses recorded on every line, and those of every marker, onto the IR in source order. */
  private emitPhraseUses(): void {
    this.recordMarkerUses();
    this.builtIR().phrases.uses = [...this.phraseUses.values()].sort(compareBySource);
  }

  /**
   * Temperament definitions onto the IR — after entities, because inline
   * and override bindings synthesize defs during entity build. Additive
   * and optional, the facts idiom.
   * Reference: ADR-318 D3.
   */
  private emitTemperaments(): void {
    const ir = this.builtIR();
    if (this.temperamentDefs.size > 0) ir.temperaments = [...this.temperamentDefs.values()];
  }

  /**
   * ADR-298: project the header's typed fields into the IR. Spans are
   * dropped — the IR is snapshot-stable and carries no source positions here.
   */
  private buildMetaFields(): IRStoryFields {
    const f = this.ast.header?.fields;
    if (!f) return { authors: [], testers: [], themes: [] };
    return {
      ...(f.id !== undefined ? { id: f.id } : {}),
      ...(f.storyVersion !== undefined ? { storyVersion: f.storyVersion } : {}),
      ...(f.ifid !== undefined ? { ifid: f.ifid } : {}),
      authors: f.authors,
      testers: f.testers,
      ...(f.prologue ? { prologue: { kind: f.prologue.kind, value: f.prologue.value } } : {}),
      ...(f.description ? { description: { kind: f.description.kind, value: f.description.value } } : {}),
      // ADR-252 D3 client-config keys (ADR-298 amendment, GH #221).
      ...(f.client !== undefined ? { client: f.client } : {}),
      ...(f.theme !== undefined ? { theme: f.theme } : {}),
      ...(f.template !== undefined ? { template: f.template } : {}),
      themes: f.themes,
      ...(f.defaultTheme !== undefined ? { defaultTheme: f.defaultTheme } : {}),
      ...(f.storagePrefix !== undefined ? { storagePrefix: f.storagePrefix } : {}),
      // Publishing (ADR-284): absent stays absent, so the build's own default
      // (do not ship source) is the one place that rule is written down.
      ...(f.publishSource !== undefined ? { publishSource: f.publishSource } : {}),
      // Testing (Phase 6e): absent stays absent — "let me decide" is the
      // runner's default, written down only there.
      ...(f.autoAssertion !== undefined ? { autoAssertion: f.autoAssertion } : {}),
    };
  }

  /**
   * ADR-298 header gates. A `prologue:`/`description:` phrase reference must
   * resolve to a declared phrase (D4 — a lone kebab atom is always a
   * reference, so an unresolved one is an error, never silent literal text).
   * Grammar files carry no story header and are exempt.
   *
   * The missing-`ifid:` warning that lived here retired with ADR-309: the
   * toolchain now OWNS the identifier (minted at creation into
   * `<story-name>.config.json`, rendered into the header on every save and
   * build), so an absent line is a state the tool repairs rather than one an
   * author is told about. `sharpee publish` keeps its refusal (ADR-284) as
   * the backstop for a story that never passed through a host.
   */
  private checkHeaderFields(): void {
    const header = this.ast.header;
    if (!header) return;
    for (const prose of [header.fields.prologue, header.fields.description]) {
      if (prose?.kind !== 'phrase-ref') continue;
      this.requirePhrase(prose.value, prose.nameSpan ?? prose.span);
      if (this.phrases.get(DEFAULT_LOCALE)?.get(prose.value)?.variants.some((variant) => variant.values)) {
        this.diagnostics.error(
          'analysis.header-text-value',
          `The text of \`${prose.value}\` names a value, and the header is read before the story has any. Write the words out.`,
          prose.nameSpan ?? prose.span,
        );
      }
    }
  }

  /**
   * ADR-276 Phase 3 (census entries 1–2): alteration target names resolve at
   * compile against the story's own actions plus the generated stdlib
   * manifest, mirroring the loader's story-first order (ADR-270 D2) exactly.
   * The loader keeps the same checks as first-throw backstops for rogue IR.
   */
  /**
   * ADR-383 D3, D4: every action's seat table seats each of its lines, and
   * every extension seats from its target's table — the story action's own,
   * else the standard action's from the manifest. Each line the table cannot
   * seat is a compile error, so the loader's lowering never guesses.
   */
  private checkSeats(ir: StoryIR): void {
    const storyTables = new Map<string, SeatTable>();
    for (const action of ir.actions) {
      const { table, problems } = seatTable(action);
      storyTables.set(action.name, table);
      for (const problem of problems) this.reportSeatProblem(action.name, action, problem);
    }
    const standardSeats = STDLIB_MANIFEST.locales['en-US'].grammarSeats;
    for (const ext of ir.grammarExtensions ?? []) {
      // Story-first, as the target resolves (validateIR's alteration-target
      // gate): a story action's own table, else the standard action's. An
      // unknown target is that gate's error, not a seat problem.
      const inherited =
        storyTables.get(ext.action) ??
        (STDLIB_MANIFEST.actionIds.has(`if.action.${ext.action}`) ? (standardSeats[`if.action.${ext.action}`] ?? {}) : undefined);
      if (inherited === undefined) continue;
      for (const problem of seatTable(ext, inherited).problems) this.reportSeatProblem(ext.action, ext, problem, inherited);
    }
  }

  /**
   * One seat-table problem as its diagnostic, at the offending pattern line:
   * `analysis.seat-conflict` naming both slots and the lines that seated
   * them, or `analysis.unknown-slot` listing the names an extension line may
   * seat from.
   */
  private reportSeatProblem(name: string, owner: IRActionDef | IRGrammarExtension, problem: SeatProblem, inherited?: SeatTable): void {
    const line = (index: number) => `\`${renderPattern(lowerParts(owner.patterns[index].parts, owner.greedy ?? []))}\``;
    const span = this.patternSpans.get(owner)?.[problem.pattern] ?? owner.span;
    const [first, second] = problem.slots;
    if (problem.kind === 'unknown') {
      const names = Object.keys(inherited ?? {}).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      this.diagnostics.error(
        'analysis.unknown-slot',
        `${line(problem.pattern)} names neither of its slots from \`${name}\`, so which one is the thing acted on would be a guess. Name at least one of: ${names.join(', ') || '(none)'}.`,
        span,
      );
      return;
    }
    const by = (index: number | 'inherited' | null) =>
      index === 'inherited' ? `the action \`${name}\` extends` : index === null ? 'this line' : line(index);
    const message =
      problem.seat === undefined
        ? `${line(problem.pattern)} has no seat left for \`${second}\` — direct and indirect are both taken on this line (\`${first}\` holds indirect). A line seats at most two nouns.`
        : `${line(problem.pattern)} puts \`${first}\` and \`${second}\` in one seat (${problem.seat}): \`${first}\` was seated ${problem.seat} by ${by(problem.seatedBy[0])}, \`${second}\` by ${by(problem.seatedBy[1])}. Within one action a slot name keeps one seat; rename one of them.`;
    this.diagnostics.error('analysis.seat-conflict', message, span);
  }

  /**
   * ADR-360 D4/D5: region membership, written where each room is. A room's
   * `in the <region>` line — written, or the one a `rooms` group gives each
   * room it creates — makes it a member: the room joins the region's
   * `containing` list and loses the placement, which was never a location.
   * The gates: an `in` line on a room naming something that is not a
   * region, a room naming two regions, and anything but a room placed in a
   * region. Runs after every entity is built, so imports are already
   * spliced and a member may live in any fragment.
   */
  private collectRegionMembers(entities: IREntity[]): void {
    const byId = new Map(entities.map((e) => [e.id, e]));
    const isRegionEntity = (e: IREntity) => e.kinds.some((k) => k.name === 'region');
    const isRoomEntity = (e: IREntity) => e.kinds.some((k) => k.name === 'room');
    const isScenery = (e: IREntity) => e.traits.some((t) => t.name === 'scenery');
    // ADR-374 D2: a scenery thing `in the <region>` is a backdrop of the
    // region's rooms — expanded once every room has joined.
    const regionBackdrops: Array<[IREntity, IREntity]> = [];
    // A list may name regions beside rooms (ADR-423 change 21), expanded the same way.
    const listBackdrops: IREntity[] = [];
    for (const entity of entities) {
      const placement = entity.placement;
      if (!placement || placement.place === '') continue; // none, or unresolved (already reported)
      if (placement.places && !this.checkBackdropList(entity, placement, byId, isRoomEntity, isScenery)) {
        delete placement.places;
        continue;
      }
      if (placement.places) {
        listBackdrops.push(entity);
        continue;
      }
      const place = byId.get(placement.place);
      if (!place) continue;
      const isRoom = isRoomEntity(entity);
      if (!isRoom) {
        // A region or a door placed anywhere already has its own host gate.
        const hasOwnGate = entity.kinds.some((k) => k.name === 'region' || k.name === 'door');
        if (isRegionEntity(place) && !hasOwnGate && isScenery(entity) && placement.relation === 'in') {
          regionBackdrops.push([entity, place]);
          continue;
        }
        if (isRegionEntity(place) && !hasOwnGate) {
          this.diagnostics.error(
            'analysis.thing-in-region',
            `\`${entity.name}\` is placed in the region \`${place.name}\` — a region holds rooms, not objects. Which of its rooms is \`${entity.name}\` in? Name that room instead.`,
            placement.span,
          );
        }
        continue;
      }
      if (placement.relation !== 'in') continue;
      if (!isRegionEntity(place)) {
        this.diagnostics.error(
          'analysis.room-in-non-region',
          `\`${place.name}\` is not a region — a room can only be \`in\` a region. To connect the rooms, write an exit instead.`,
          placement.span,
        );
        continue;
      }
      const lines = this.byId.get(entity.id)?.decl.placementLines.filter((p) => p.relation === 'in') ?? [];
      if (lines.length > 1) {
        this.diagnostics.error(
          'analysis.room-two-regions',
          `\`${entity.name}\` already names a region on line ${lines[0].span.line} — a room is in at most one region. Remove one of the \`in\` lines.`,
          lines[1].span,
        );
        continue;
      }
      place.containing.push({ id: entity.id, span: placement.span });
      entity.placement = null;
    }
    for (const [entity, region] of regionBackdrops) {
      const members = region.containing.map((m) => m.id);
      if (members.length === 0 || !entity.placement) continue; // a memberless region is its own diagnostic
      entity.placement = { ...entity.placement, place: members[0], places: members };
    }
    for (const entity of listBackdrops) {
      const named = entity.placement!.places!;
      const rooms = [...new Set(named.flatMap((id) => {
        const place = byId.get(id)!;
        return isRegionEntity(place) ? place.containing.map((m) => m.id) : [id];
      }))];
      if (rooms.length === 0) continue; // regions with no rooms, reported on each
      entity.placement = { ...entity.placement!, place: rooms[0], places: rooms };
    }
  }

  /**
   * ADR-374 D2: a list placement makes a backdrop — a scenery thing `in`
   * rooms or regions. Reports each breach once.
   *
   * @returns true when the list stands
   */
  private checkBackdropList(
    entity: IREntity,
    placement: IRPlacement,
    byId: Map<string, IREntity>,
    isRoomEntity: (e: IREntity) => boolean,
    isScenery: (e: IREntity) => boolean,
  ): boolean {
    if (placement.relation !== 'in') {
      this.diagnostics.error(
        'analysis.placement-list-relation',
        `\`${placement.relation === 'on' ? 'on' : 'starts in'}\` names one place — only \`in\` takes a list, for a backdrop present in several rooms.`,
        placement.span,
      );
      return false;
    }
    if (isRoomEntity(entity) || !isScenery(entity)) {
      this.diagnostics.error(
        'analysis.backdrop-not-scenery',
        `\`${entity.name}\` is placed in several rooms — only scenery can be in more than one place (a thing the player could take cannot). Add \`scenery\`, or name one room.`,
        placement.span,
      );
      return false;
    }
    const notRooms = (placement.places ?? []).filter((id) => id !== '' && !isRoomEntity(byId.get(id)!) && !byId.get(id)!.kinds.some((k) => k.name === 'region'));
    if (notRooms.length > 0) {
      this.diagnostics.error(
        'analysis.backdrop-not-room',
        `\`${byId.get(notRooms[0])!.name}\` is not a room or a region, and this list names the places the scenery is in.`,
        placement.span,
      );
      return false;
    }
    return !(placement.places ?? []).includes('');
  }

  /**
   * ADR-360 D3: a region's exit tables lower onto the rooms they name. Each
   * row's exits join that room's own exits, after the ones its block writes,
   * so every later exit gate — doors, duplicate directions, contradicted
   * reverses — sees one list per room wherever its lines were written. A
   * table is legal only in a region (`analysis.exit-table-owner`), one of
   * each kind (`analysis.exit-table-duplicate`), and a row must name one of
   * the region's own rooms (`analysis.exit-row-not-member`). Runs after
   * membership is collected and before the exit gates.
   */
  private applyExitTables(entities: IREntity[]): void {
    const byId = new Map(entities.map((e) => [e.id, e]));
    for (const decl of this.ast.declarations) {
      if (decl.kind !== 'create' || decl.exitTables.length === 0) continue;
      const owner = byId.get(entityIdOf(decl.name.words));
      if (!owner) continue; // collection rejected the block — already reported
      if (!owner.kinds.some((k) => k.name === 'region')) {
        for (const table of decl.exitTables) {
          this.diagnostics.error(
            'analysis.exit-table-owner',
            `An \`exits\` table belongs in a region — \`${owner.name}\` is not one. A room writes its exits as lines in its own block (\`north to the Hall\`).`,
            table.headSpan,
          );
        }
        continue;
      }
      const seenKinds = new Map<string, Span>();
      const members = new Set(owner.containing.map((m) => m.id));
      for (const table of decl.exitTables) {
        // The head as written is the table's kind: `exits`, with `, one-way`
        // and `, audible` (ADR-401 D1) or without.
        const head = `exits${table.oneWay ? ', one-way' : ''}${table.audible ? ', audible' : ''}`;
        const prior = seenKinds.get(head);
        if (prior) {
          this.diagnostics.error(
            'analysis.exit-table-duplicate',
            `\`${owner.name}\` already has an \`${head}\` table (line ${prior.line}) — a region has one table of each kind. Move these rows into it.`,
            table.headSpan,
          );
          continue;
        }
        seenKinds.set(head, table.headSpan);
        for (const row of table.rows) {
          const roomId = this.resolveEntityId(row.room);
          if (roomId === null) continue; // reported by resolveEntityId
          const room = byId.get(roomId);
          if (!room || !members.has(roomId)) {
            this.diagnostics.error(
              'analysis.exit-row-not-member',
              `\`${room?.name ?? row.room.words.join(' ')}\` is not one of \`${owner.name}\`'s rooms — a table row connects the region's own rooms. Write this room's exits in its own block, or put \`in the ${owner.name}\` in it.`,
              row.room.span,
            );
            continue;
          }
          room.exits.push(...row.exits.map((e) => lowerExit(e, (ref) => this.resolveEntityId(ref))));
        }
      }
    }
  }

  /**
   * Gates over the whole region graph: no memberless regions (ADR-236 D2,
   * counting the members ADR-360 collects) and landings inside their region
   * (ADR-325 D5). Membership is single by construction: a room names one
   * region, and a region names none, so regions never nest.
   */
  private checkRegions(entities: IREntity[]): void {
    const byId = new Map(entities.map((e) => [e.id, e]));
    const regions = entities.filter((e) => e.kinds.some((k) => k.name === 'region'));

    // Memberless region: declared-but-unanswerable, uniformly hard (D2 —
    // ruled no warning tier; its daemon could otherwise silently never fire).
    for (const region of regions) {
      if (region.containing.length === 0) {
        this.diagnostics.error(
          'analysis.region-memberless',
          `Region \`${region.name}\` has no rooms — an empty region is unanswerable (its daemons and crossings could never fire). Give it a \`rooms\` group, or put \`in the ${region.name}\` in a room's block.`,
          region.span,
        );
      }
    }

    // ADR-325 D5: every landing room is one of the region's rooms.
    for (const region of regions) {
      if (!region.landing) continue;
      const within = new Set(region.containing.map((m) => m.id));
      for (const roomId of region.landing.rooms) {
        const target = byId.get(roomId);
        if (!target) continue;
        if (!target.kinds.some((k) => k.name === 'room')) {
          this.diagnostics.error(
            'analysis.landing-kind',
            `\`${target.name}\` is not a room — a landing is a room the region contains.`,
            region.landing.span,
          );
        } else if (!within.has(roomId)) {
          this.diagnostics.error(
            'analysis.landing-not-contained',
            `\`${target.name}\` is not in \`${region.name}\` — a landing must be one of the region's own rooms.`,
            region.landing.span,
          );
        }
      }
    }
  }

  /**
   * ADR-234 D3 never-guess gates over the whole door graph: every
   * `through` target is a door, a door connects exactly one room pair
   * (the only legal second reference is the exact mirror — other side,
   * opposite direction), and every declared door is referenced somewhere
   * (an unconnected door is unanswerable, same hard class as a
   * memberless region). Runs after every entity is built so cross-entity
   * lookups and spans are all available.
   */
  private checkDoors(entities: IREntity[]): void {
    const byId = new Map(entities.map((e) => [e.id, e]));
    const isDoorEntity = (e: IREntity) => e.kinds.some((k) => k.name === 'door');

    // First `through` reference per door — the canonical pair.
    const firstRef = new Map<string, { owner: IREntity; exit: IRExit }>();
    // Doors whose mirror side has already been stated.
    const mirrored = new Set<string>();

    for (const owner of entities) {
      for (const exit of owner.exits) {
        if (exit.via === null || exit.via === '') continue; // plain, or unresolved (already reported)
        const door = byId.get(exit.via);
        if (!door) continue;
        if (!isDoorEntity(door)) {
          const kind = door.kinds[0]?.name ?? 'thing';
          this.diagnostics.error(
            'analysis.door-through-kind',
            `\`${door.name}\` is a ${kind} — \`through\` names a door (\`create the ${door.name} / a door\`).`,
            exit.span,
          );
          continue;
        }
        const first = firstRef.get(door.id);
        if (!first) {
          firstRef.set(door.id, { owner, exit });
          continue;
        }
        // An outside way's far side is the vehicle's to decide at each use
        // (ADR-366 D7); two outside lines through one door name the same pair.
        const to = exitRoomId(exit);
        const firstTo = exitRoomId(first.exit);
        const firstToName = firstTo === undefined ? 'outside' : (byId.get(firstTo)?.name ?? firstTo);
        const samePair = (owner.id === first.owner.id && to === firstTo)
          || (owner.id === firstTo && to === first.owner.id);
        if (!samePair) {
          this.diagnostics.error(
            'analysis.door-multi-pair',
            `\`${door.name}\` already connects \`${first.owner.name}\` and \`${firstToName}\` (line ${first.exit.span.line}) — a door connects exactly two rooms.`,
            exit.span,
          );
          continue;
        }
        const isMirror = owner.id === firstTo
          && to === first.owner.id
          && exit.direction === OPPOSITE_DIRECTION[first.exit.direction]
          && !mirrored.has(door.id);
        if (isMirror) {
          mirrored.add(door.id);
        } else {
          this.diagnostics.error(
            'analysis.door-pair-mismatch',
            `\`${door.name}\` is already wired by \`${first.owner.name}\`'s \`${first.exit.direction}\` line (line ${first.exit.span.line}) — the only legal second reference is the exact mirror (\`${OPPOSITE_DIRECTION[first.exit.direction] ?? '?'} to the ${first.owner.name} through the ${door.name}\` in \`${firstToName}\`), stated at most once.`,
            exit.span,
          );
        }
      }
    }

    // Plain mirror of a door exit (platform-issue-sweep Phase 8 #6): a
    // plain `<dir> to <room>` line whose reverse side is door-wired would
    // re-stamp BOTH directions without the door at load, silently unwiring
    // it (the loader's connectRooms stamps the reverse too). The author
    // must name the door — or drop the line entirely, since one door-wired
    // side already connects both rooms.
    for (const owner of entities) {
      for (const exit of owner.exits) {
        if (exit.via !== null) continue;
        const toId = exitRoomId(exit);
        const target = toId === undefined ? undefined : byId.get(toId);
        if (!target) continue;
        const reverse = target.exits.find(
          (e) => e.via !== null && e.via !== '' && exitRoomId(e) === owner.id
            && e.direction === OPPOSITE_DIRECTION[exit.direction],
        );
        if (reverse) {
          const doorName = byId.get(reverse.via!)?.name ?? reverse.via;
          this.diagnostics.error(
            'analysis.door-plain-mirror',
            `\`${owner.name}\`'s plain \`${exit.direction}\` line mirrors a door exit — \`${target.name}\` wires \`${reverse.direction}\` through \`${doorName}\` (line ${reverse.span.line}), and a plain mirror would silently unwire the door at load. Name the door (\`${exit.direction} to the ${target.name} through the ${doorName}\`) or drop this line (the door side already connects both rooms).`,
            exit.span,
          );
        }
      }
    }

    // The unconnected-door gate (`analysis.door-unconnected`) is an IR
    // invariant and reports from `validateIR` (ADR-389 D4).
  }

  /**
   * A room has one exit per direction (ADR-360 D3a, GH #569), or several that
   * each have a `while` (ADR-423 change 20).
   * Reports `analysis.duplicate-exit` for two exit lines in one direction on
   * one room, and for an explicit exit that contradicts the reverse a plain
   * exit elsewhere infers — the loader would otherwise keep whichever it
   * wired last. A reverse that agrees (the Den's own `west to the Hall`
   * beside the Hall's `east to the Den`) is the same exit stated twice and
   * passes, which is also what lets a door's mirror line through. A door
   * exit infers its reverse like a plain one, so doors are checked too; a
   * direction with no opposite infers nothing.
   * @param entities every built IR entity
   */
  /**
   * A thing's `pushing` rows name ways the map already has (ADR-378 D6b):
   * each directed pair must be a compass exit the first room declares to
   * the second, or the inferred reverse of one the second declares back. A
   * passage is not a direction, so it does not count. Reports
   * `analysis.pushing-no-exit` on the row; the block can never say more than
   * the map does.
   * @param entities every built IR entity
   */
  private checkPushingWays(entities: IREntity[]): void {
    const byId = new Map(entities.map((e) => [e.id, e]));
    const compassExit = (from: IREntity, toId: string): boolean =>
      from.exits.some((e) => exitRoomId(e) === toId && !e.passage);
    const hasWay = (fromId: string, toId: string): boolean => {
      const from = byId.get(fromId);
      const to = byId.get(toId);
      if (!from || !to) return true; // the unknown entity is already reported
      if (compassExit(from, toId)) return true;
      // The inferred reverse of a two-way line the far room wrote.
      return to.exits.some((e) => exitRoomId(e) === fromId && !e.passage && !e.oneWay && OPPOSITE_DIRECTION[e.direction] !== undefined);
    };
    for (const thing of entities) {
      for (const way of thing.pushing ?? []) {
        if (hasWay(way.from, way.to)) continue;
        const from = byId.get(way.from)?.name ?? way.from;
        const to = byId.get(way.to)?.name ?? way.to;
        this.diagnostics.error(
          'analysis.pushing-no-exit',
          `\`${from}\` has no exit to \`${to}\`, so \`${thing.name}\` cannot be pushed that way. A \`pushing\` row names a way the map already has — write the exit on \`${from}\` first.`,
          way.span,
        );
      }
    }
  }

  /**
   * `when <vehicle> arrives at <place>` (ADR-423 change 22): the mover is a
   * vehicle, the place a room it can arrive at, and the line stands in the
   * block of one of the two. Two about one arrival each need a `while`.
   */
  private checkArrivals(entities: IREntity[]): void {
    const byId = new Map(entities.map((e) => [e.id, e]));
    for (const owner of entities) {
      const arrivals = (owner.moveClauses ?? []).filter((clause) => clause.place !== undefined);
      for (const clause of arrivals) {
        if (clause.place === '' || clause.mover.kind === 'unresolved') continue; // already reported
        const vehicle = clause.mover.kind === 'entity' ? byId.get(clause.mover.id) : undefined;
        const place = byId.get(clause.place!)!;
        const report = (code: string, message: string) => this.diagnostics.error(code, message, clause.span);
        if (!vehicle?.vehicle) {
          report('analysis.arrival-not-a-vehicle', '`arrives at` is for a vehicle. For a person, write `after <person> entering <room>` in the room\'s block.');
        } else if (!place.kinds.some((k) => k.name === 'room') || vehicle.vehicle.aboard?.includes(place.id)) {
          report('analysis.arrival-place', `\`${vehicle.name}\` arrives at a room, and \`${place.name}\` is not one it can arrive at.`);
        } else if (owner.id !== vehicle.id && owner.id !== place.id) {
          report('analysis.arrival-elsewhere', `This line goes in the block of \`${vehicle.name}\` or of \`${place.name}\`.`);
        } else if (!clause.condition && arrivals.some((other) => other !== clause && other.place === clause.place && sameMover(other, clause))) {
          report('analysis.clause-needs-while', 'Another line here answers the same arrival, so each needs its own `while`. They are read from the top, and the first that holds answers.');
        }
      }
    }
  }

  private checkDuplicateExits(entities: IREntity[]): void {
    const byId = new Map(entities.map((e) => [e.id, e]));
    const lineOf = (exit: IRExit): string => `line ${exit.span.line}${exit.span.file ? ` of ${exit.span.file}` : ''}`;

    // Two exit lines in one direction on one room — or, for passages
    // (ADR-378 D1), two passage lines with a form in common: a form names
    // one way, so the key check is by every form rather than the first.
    for (const room of entities) {
      for (const [index, exit] of room.exits.entries()) {
        const formsOf = (one: IRExit): string[] => (one.passage ? one.passage.map((form) => passageKeyOfForm(form)) : [one.direction]);
        const forms = new Set(formsOf(exit));
        // Each with its own `while` is a way for each situation (ADR-423
        // change 20). A way out of a vehicle is one line a direction.
        const beside = (other: IRExit): boolean =>
          !!exit.condition && !!other.condition && exit.to.kind !== 'outside' && other.to.kind !== 'outside';
        const earlier = room.exits.slice(0, index).find((other) => formsOf(other).some((form) => forms.has(form)) && !beside(other));
        if (!earlier) continue;
        const what = exit.passage
          ? `a passage \`${exit.passage.find((form) => formsOf(earlier).includes(passageKeyOfForm(form)))}\``
          : `a \`${exit.direction}\` exit`;
        this.diagnostics.error(
          'analysis.duplicate-exit',
          `\`${room.name}\` already has ${what} (${lineOf(earlier)}) — so each of them needs its own \`while\`, as in \`out to the Near Bank while the ferry is moored\`. They are read from the top, and the first that holds is the way.`,
          exit.span,
        );
      }
    }

    // An explicit exit that contradicts an inferred reverse.
    for (const owner of entities) {
      for (const exit of owner.exits) {
        if (exit.oneWay) continue;
        const reverseDirection = OPPOSITE_DIRECTION[exit.direction];
        const toId = exitRoomId(exit);
        const target = toId === undefined ? undefined : byId.get(toId);
        if (!reverseDirection || !target) continue;
        const written = target.exits.filter((e) => e.direction === reverseDirection);
        const explicit = written[0];
        if (!explicit || written.some((e) => exitRoomId(e) === owner.id)) continue;
        const explicitTo = exitRoomId(explicit);
        const elsewhere = explicitTo === undefined ? 'outside' : (byId.get(explicitTo)?.name ?? explicitTo);
        this.diagnostics.error(
          'analysis.duplicate-exit',
          `\`${target.name}\`'s \`${reverseDirection}\` exit leads to \`${elsewhere}\`, but \`${owner.name}\`'s \`${exit.direction} to the ${target.name}\` (${lineOf(exit)}) also makes \`${reverseDirection}\` from \`${target.name}\` lead back to \`${owner.name}\`. If that line should not lead back, write it \`${exit.direction} to the ${target.name}, one-way\`.`,
          explicit.span,
        );
      }
    }
  }

  /**
   * ADR-239 D4's never-guess table gates + lowering: resolve each
   * `define topics` block onto its owner entity's `topics` rows. Runs
   * after every entity is built so owner kinds and cross-tier name
   * lookups are all available. Gates (each its own diagnostic): a second
   * block for the same owner, a non-person host, a duplicate topic
   * (entity or normalized quoted text, aliases included), and a quoted
   * entry colliding with the name/aka of an entity used in an
   * entity-tier row of the same table.
   */
  private applyTopics(entities: IREntity[]): void {
    const byId = new Map(entities.map((e) => [e.id, e]));
    /** owner id → first block's span (duplicate-block gate). */
    const blockOwners = new Map<string, Span>();

    for (const decl of this.ast.declarations) {
      if (decl.kind !== 'define-topics') continue;
      if (decl.owner.words.length === 0) continue; // header parse error already reported
      const ownerId = this.resolveEntityId(decl.owner);
      if (!ownerId) continue; // unknown/ambiguous — standard errors already reported
      const owner = byId.get(ownerId);
      const sym = this.byId.get(ownerId) ?? null;
      if (!owner) continue;

      const first = blockOwners.get(ownerId);
      if (first) {
        this.diagnostics.error(
          'analysis.duplicate-topics-block',
          `\`${owner.name}\` already has a \`define topics\` block at line ${first.line} — the table lives in one place; merge the rows.`,
          decl.span,
        );
        continue;
      }
      blockOwners.set(ownerId, decl.span);

      // ADR-372 D4: a readable thing answers `consult` from its table, as a
      // person answers `ask`/`tell`.
      const isPerson = owner.kinds.some((k) => k.name === 'person');
      const isReadable = owner.traits.some((t) => t.name === 'readable');
      if (!isPerson && !isReadable) {
        const kind = owner.kinds[0] ? `a ${owner.kinds[0].name}` : 'a thing';
        this.diagnostics.error(
          'analysis.topics-host',
          `\`define topics\` needs a person or a readable thing — \`${owner.name}\` is ${kind}; people answer \`ask\`/\`tell\` and readable things answer \`consult\` (a table here could never be reached).`,
          decl.span,
        );
        continue;
      }
      if (!isPerson) {
        // A book has no memory of being asked: its rows are plain responses.
        for (const row of decl.rows) {
          this.refuseActWords(row, `\`${owner.name}\` is read, not asked or told`);
          for (const stmt of row.body) {
            if (stmt.kind === 'then-open' || stmt.kind === 'deflect' || stmt.kind === 'leave') {
              this.diagnostics.error(
                'analysis.topics-readable-conversation',
                `\`${owner.name}\` is a readable thing, not a person — its topic rows answer \`consult\` with plain lines; conversation statements (\`<person> asks\`, \`deflect to\`, \`leave\`) belong in a person's table.`,
                stmt.span,
              );
            }
          }
        }
      }

      const scope: Scope = { ...entityScope(sym), dialogue: true, firedBy: { kind: 'topic' } };
      const rows = this.resolveTopicRows(decl.rows, scope, `topic.${ownerId}`);

      const axes = this.phraseAxesFor(owner);
      for (const row of rows) this.checkPhraseExclusivity(row, axes);

      owner.topics = rows;
    }
  }

  /**
   * Resolve one set of `about` rows — a topic table's, or a `define action`'s
   * (ADR-383 D9) — with the topic table's checks: a duplicate row
   * (`analysis.duplicate-topic`, aliases included) and a quoted row
   * colliding with an entity-tier row's name (`analysis.topic-entity-collision`).
   * A rejected or unresolved row is dropped, its error reported.
   *
   * @param source the parsed rows, in written order
   * @param scope the scope every row body resolves in
   * @param keyPrefix the occurrence-key prefix; each statement keys as
   *   `<prefix>.row-<IR row index>.<statement index>`
   * @returns the resolved rows, in written order
   */
  private resolveTopicRows(source: readonly TopicRow[], scope: Scope, keyPrefix: string): IRTopicRow[] {
    // Entity-tier refs resolve once, up front: the cross-tier collision
    // gate must see every entity-tier row's names, even those declared
    // AFTER a colliding quoted row.
    const resolvedRefs = source.map((row) =>
      row.filter.kind === 'entity' ? this.resolveEntityId(row.filter.ref) : null,
    );
    /** normalized name/aka of entity-tier row entities → display name. */
    const entityTierNames = new Map<string, string>();
    for (const id of resolvedRefs) {
      if (!id) continue;
      const rowSym = this.byId.get(id);
      if (!rowSym) continue;
      entityTierNames.set(normalizeTopic(rowSym.nameLower), rowSym.nameLower);
      for (const alias of rowSym.aka) entityTierNames.set(normalizeTopic(alias), rowSym.nameLower);
    }

    const rows: IRTopicRow[] = [];
    /** The first row on each topic: rows beside it are on the same one (ADR-423 D2). */
    const seenEntities = new Map<string, TopicRow[]>();
    const seenTexts = new Map<string, TopicRow[]>();
    /** Rows that one command can reach: TELL alone and ASK alone are not beside each other (ADR-423 change 25). */
    const besides = (rows: readonly TopicRow[] | undefined, row: TopicRow): TopicRow | undefined =>
      rows?.find((other) => other === row || !(other.by && row.by && other.by !== row.by));

    for (let i = 0; i < source.length; i++) {
      const row = source[i];
      if (row.filter.kind === 'entity') {
        const id = resolvedRefs[i];
        if (!id) continue; // unresolved — already reported
        const above = besides(seenEntities.get(id), row);
        if (above) this.requireRowWhiles(this.byId.get(id)?.nameLower ?? id, above, row);
        seenEntities.set(id, [...(seenEntities.get(id) ?? []), row]);
        rows.push({
          ...(row.by ? { by: row.by } : {}),
          filter: { kind: 'entity', id },
          ...(row.condition ? { condition: this.resolveCondition(row.condition, scope) } : {}),
          // Keyed on the IR row index — the same index the runtime's topic
          // occurrence key uses, so the two cannot drift.
          body: row.body.map((s, i) =>
            this.resolveStatement(s, scope, `${keyPrefix}.row-${rows.length}.${i}`),
          ),
          span: row.span,
        });
      } else {
        const texts = [row.filter.primary, ...row.filter.aliases];
        let rejected = false;
        for (const text of texts) {
          const norm = normalizeTopic(text);
          const written = seenTexts.get(norm) ?? [];
          const above = written.includes(row) ? row : besides(written, row);
          if (above === row) {
            this.diagnostics.error('analysis.duplicate-topic', `"${text}" is written twice in this row.`, row.filter.span);
            rejected = true;
            continue;
          }
          if (above) this.requireRowWhiles(text, above, row);
          seenTexts.set(norm, [...written, row]);
          const collidesWith = entityTierNames.get(norm);
          if (collidesWith) {
            this.diagnostics.error(
              'analysis.topic-entity-collision',
              `"${text}" collides with \`${collidesWith}\` — that entity is already an entity-tier row of this table, and the quoted spelling would shadow its quiet entity resolution. Remove one.`,
              row.filter.span,
            );
            rejected = true;
          }
        }
        if (rejected) continue;
        rows.push({
          ...(row.by ? { by: row.by } : {}),
          filter: { kind: 'text', primary: row.filter.primary, aliases: row.filter.aliases },
          ...(row.condition ? { condition: this.resolveCondition(row.condition, scope) } : {}),
          body: row.body.map((s, i) =>
            this.resolveStatement(s, scope, `${keyPrefix}.row-${rows.length}.${i}`),
          ),
          span: row.span,
        });
      }
      this.checkPhaseOrder(row.body, { ended: null });
    }
    return rows;
  }

  /** `told about` and `asked about` are for a person (ADR-423 change 25). */
  private refuseActWords(row: TopicRow, why: string): void {
    if (!row.by) return;
    this.diagnostics.error('analysis.topic-act-word', `${why}, so its rows begin with \`about\`. Take \`${row.by}\` out.`, row.span);
  }

  /** Two rows of one table on the same topic each have a `while` (ADR-423 D2); each that lacks one is reported once. */
  private requireRowWhiles(topic: string, above: TopicRow, below: TopicRow): void {
    for (const [row, other] of [[above, below], [below, above]] as const) {
      if (row.condition || this.rowsWithoutWhile.has(row)) continue;
      this.rowsWithoutWhile.add(row);
      this.diagnostics.error(
        'analysis.duplicate-topic',
        `\`${topic}\` is also answered at line ${other.span.line}, so each row on it needs its own \`while\`. They are read from the top, and the first that holds answers: \`about … while <condition>:\`.`,
        row.span,
      );
    }
  }

  /** The rows a missing `while` has been reported on. */
  private readonly rowsWithoutWhile = new Set<TopicRow | GreetingRow | ExchangeRow>();

  /** The same for answers and greetings (ADR-423 change 28): rows for the same words each have a `while`. */
  private requireWhilesBeside(head: string, above: readonly (GreetingRow | ExchangeRow)[] | undefined, row: GreetingRow | ExchangeRow): void {
    if (!above?.length) return;
    for (const one of [...above, row]) {
      if (one.condition || this.rowsWithoutWhile.has(one)) continue;
      this.rowsWithoutWhile.add(one);
      this.diagnostics.error(
        'analysis.row-needs-while',
        `There is more than one \`${head}\` here, so each needs its own \`while\`: \`${head} while <condition>:\`. They are read from the top, and the first that holds is used.`,
        one.span,
      );
    }
  }

  /** A question where the talk is over (fault 265) could not be answered. */
  private refuseQuestions(body: readonly Statement[], where: string): void {
    for (const stmt of body) {
      if (stmt.kind === 'then-open') {
        this.diagnostics.error('analysis.question-at-the-end', `The talk is over in ${where}, so nobody can answer a question asked there. Ask it in a row that comes before.`, stmt.span);
      } else if (stmt.kind === 'select-on') stmt.arms.forEach((arm) => this.refuseQuestions(arm.body, where));
      else if (stmt.kind === 'select-strategy') stmt.alternatives.forEach((alt) => this.refuseQuestions(alt, where));
      else if (stmt.kind === 'ordinal' || stmt.kind === 'each') this.refuseQuestions(stmt.body, where);
    }
  }

  /**
   * A conversation is kept on the character model, so whoever has one written
   * gets a model, with nothing in it, when no line of theirs gives them one.
   */
  private modelTalkers(entities: IREntity[]): void {
    for (const entity of entities) {
      const talks = [entity.greetings, entity.exchanges, entity.conversations, entity.manner, entity.initiative].some((blocks) => blocks?.length);
      if (!talks || entity.character) continue;
      entity.character = {
        personality: [], feels: [], knows: [], thinks: [], goals: [], influences: [], resists: [],
        interrupts: [], temperaments: [], principles: [], obligations: [], burdenedBy: [],
      };
    }
  }

  /**
   * A person's `no answer:` (ADR-423 change 27): what they say or do when ASK or
   * TELL names a subject no topic covers. Its phrases are all said, so they
   * need not exclude each other as a topic row's do.
   */
  private applyNoAnswers(entities: IREntity[]): void {
    for (const entity of entities) {
      const sym = this.byId.get(entity.id);
      const written = sym?.decl.noAnswer;
      if (!sym || !written) continue;
      if (!entity.kinds.some((k) => k.name === 'person')) {
        this.diagnostics.error('analysis.no-answer-host', `Only a person is asked and told things, and \`${entity.name}\` is not one. Take the \`default responses\` out.`, written.span);
        continue;
      }
      const scope: Scope = { ...entityScope(sym), dialogue: true, firedBy: { kind: 'topic' } };
      entity.noAnswer = { body: written.body.map((stmt, i) => this.resolveStatement(stmt, scope, `no-answer.${entity.id}.${i}`)), span: written.span };
      this.checkPhaseOrder(written.body, { ended: null });
    }
  }

  /**
   * ADR-320 D5 (vocabulary frozen 2026-08-17): fold each `define manner`
   * block onto its owner entity's `manner` rows. Gates: a second block for
   * the same owner, a non-person host, more than one `voice` word in a
   * row. Rows are NOT required to be mutually exclusive — several may be
   * live at once (the ADR's own example conditions one row on mood and
   * one on band); selection layering is the scene runtime's. Beat phrase
   * keys re-derive pass 1's deterministic minting
   * (`<owner>.manner-<row>-<line>`), so the two cannot drift.
   */
  private applyManner(entities: IREntity[]): void {
    const byId = new Map(entities.map((e) => [e.id, e]));
    /** owner id → first block's span (duplicate-block gate). */
    const blockOwners = new Map<string, Span>();

    for (const decl of this.ast.declarations) {
      if (decl.kind !== 'define-manner') continue;
      if (decl.owner.words.length === 0) continue; // header parse error already reported
      const ownerId = this.resolveEntityId(decl.owner);
      if (!ownerId) continue; // unknown/ambiguous — standard errors already reported
      const owner = byId.get(ownerId);
      const sym = this.byId.get(ownerId) ?? null;
      if (!owner) continue;

      const first = blockOwners.get(ownerId);
      if (first) {
        this.diagnostics.error(
          'analysis.duplicate-manner-block',
          `\`${owner.name}\` already has a \`define manner\` block at line ${first.line} — a character's manner lives in one place; merge the rows.`,
          decl.span,
        );
        continue;
      }
      blockOwners.set(ownerId, decl.span);

      if (!owner.kinds.some((k) => k.name === 'person')) {
        const kind = owner.kinds[0] ? `a ${owner.kinds[0].name}` : 'a thing';
        this.diagnostics.error(
          'analysis.manner-host',
          `\`define manner\` needs a person — \`${owner.name}\` is ${kind}, and manner colors a character's delivery (a block here could never fire).`,
          decl.span,
        );
        continue;
      }

      const scope: Scope = { ...entityScope(sym), dialogue: true };
      const rows: IRMannerRow[] = [];
      decl.rows.forEach((row, r) => {
        const beatKeys: string[] = [];
        let voice: string | undefined;
        row.lines.forEach((mline, b) => {
          if (mline.kind === 'beat') {
            beatKeys.push(`${ownerId}.manner-${r}-${b}`);
          } else if (voice !== undefined) {
            this.diagnostics.error(
              'analysis.manner-voice-duplicate',
              'This manner row already sets `voice` — one voice word per row.',
              mline.span,
            );
          } else {
            voice = mline.word;
          }
        });
        rows.push({
          condition: this.resolveCondition(row.condition, scope),
          beatKeys,
          ...(voice !== undefined ? { voice } : {}),
          span: row.span,
        });
      });
      owner.manner = rows;
    }
  }

  /**
   * ADR-320 D4 (spelling frozen 2026-08-17): fold each `define greetings`
   * block onto its owner entity's `greetings` rows. Gates: a second block
   * for the same owner, a non-person host, and a duplicate boundary head
   * (a boundary answers in one place). Bodies lower exactly as topic-row
   * bodies do, occurrence-keyed on the IR row index.
   */
  private applyGreetings(entities: IREntity[]): void {
    const byId = new Map(entities.map((e) => [e.id, e]));
    /** owner id → first block's span (duplicate-block gate). */
    const blockOwners = new Map<string, Span>();

    for (const decl of this.ast.declarations) {
      if (decl.kind !== 'define-greetings') continue;
      if (decl.owner.words.length === 0) continue; // header parse error already reported
      const ownerId = this.resolveEntityId(decl.owner);
      if (!ownerId) continue; // unknown/ambiguous — standard errors already reported
      const owner = byId.get(ownerId);
      const sym = this.byId.get(ownerId) ?? null;
      if (!owner) continue;

      const first = blockOwners.get(ownerId);
      if (first) {
        this.diagnostics.error(
          'analysis.duplicate-greetings-block',
          `\`${owner.name}\` already has a \`define greetings\` block at line ${first.line} — the boundary rows live in one place; merge them.`,
          decl.span,
        );
        continue;
      }
      blockOwners.set(ownerId, decl.span);

      if (!owner.kinds.some((k) => k.name === 'person')) {
        const kind = owner.kinds[0] ? `a ${owner.kinds[0].name}` : 'a thing';
        this.diagnostics.error(
          'analysis.greetings-host',
          `\`define greetings\` needs a person — \`${owner.name}\` is ${kind}, and only people hold conversation boundaries (a block here could never be reached).`,
          decl.span,
        );
        continue;
      }

      const scope: Scope = { ...entityScope(sym), dialogue: true };
      const rows: IRGreetingRow[] = [];
      const seenHeads = new Map<string, GreetingRow[]>();
      for (const row of decl.rows) {
        const headKey =
          row.head.kind === 'return' ? `return:${row.head.absence ?? 'plain'}`
          : row.head.kind === 'asked' ? `asked:${row.head.word}`
          : row.head.kind;
        const beside = seenHeads.get(headKey) ?? [];
        this.requireWhilesBeside(GREETING_HEADS[headKey] ?? headKey, beside, row);
        seenHeads.set(headKey, [...beside, row]);
        if (row.head.kind === 'leaving') this.refuseQuestions(row.body, '`on leaving`');

        const head: IRGreetingRow['head'] =
          row.head.kind === 'first-time' ? { kind: 'first-time' }
          : row.head.kind === 'return' ? { kind: 'return', absence: row.head.absence }
          : row.head.kind === 'asked' ? { kind: 'asked', word: row.head.word }
          : { kind: 'leaving' };
        rows.push({
          head,
          ...(row.condition ? { condition: this.resolveCondition(row.condition, scope) } : {}),
          body: row.body.map((s, i) =>
            this.resolveStatement(s, scope, `greeting.${ownerId}.row-${rows.length}.${i}`),
          ),
          span: row.span,
        });
        this.checkPhaseOrder(row.body, { ended: null });
      }
      owner.greetings = rows;
    }
  }

  /**
   * ADR-320 D4/D10 (vocabulary frozen 2026-08-17): fold each `define
   * exchange` block onto its owner entity's `exchanges` list. Gates: a
   * second exchange with the same key for the same owner, a non-person
   * host, a duplicate response row (an answer answers in one place —
   * aliases included, plus the quoted-vs-entity-tier collision, the
   * topic-table rules), a duplicate act row, a second `on silence` row.
   * Bodies lower exactly as topic-row bodies do, occurrence-keyed on the
   * exchange name and IR row index.
   */
  private applyExchanges(entities: IREntity[]): void {
    const byId = new Map(entities.map((e) => [e.id, e]));
    /** owner id → exchange key → first block's span (duplicate gate). */
    const seen = new Map<string, Map<string, Span>>();

    for (const decl of this.ast.declarations) {
      if (decl.kind !== 'define-exchange') continue;
      if (decl.owner.words.length === 0 || decl.name === '') continue; // header parse error already reported
      const ownerId = this.resolveEntityId(decl.owner);
      if (!ownerId) continue; // unknown/ambiguous — standard errors already reported
      const owner = byId.get(ownerId);
      const sym = this.byId.get(ownerId) ?? null;
      if (!owner) continue;

      let ownerSeen = seen.get(ownerId);
      if (!ownerSeen) {
        ownerSeen = new Map();
        seen.set(ownerId, ownerSeen);
      }
      const first = ownerSeen.get(decl.name);
      if (first) {
        this.diagnostics.error(
          'analysis.duplicate-exchange',
          `\`${owner.name}\` already has an exchange \`${decl.name}\` at line ${first.line} — an exchange lives in one place; merge the rows or rename one.`,
          decl.span,
        );
        continue;
      }
      ownerSeen.set(decl.name, decl.span);

      if (!owner.kinds.some((k) => k.name === 'person')) {
        const kind = owner.kinds[0] ? `a ${owner.kinds[0].name}` : 'a thing';
        this.diagnostics.error(
          'analysis.exchange-host',
          `\`define exchange\` needs a person — \`${owner.name}\` is ${kind}, and an exchange is a speaker's own moment (a block here could never open).`,
          decl.span,
        );
        continue;
      }

      // Entity-tier answer refs resolve once, up front — the cross-tier
      // collision gate must see every entity-tier row's names (the
      // topic-table discipline).
      const resolvedRefs = decl.rows.map((row) =>
        row.head.kind === 'answer' && row.head.filter.kind === 'entity'
          ? this.resolveEntityId(row.head.filter.ref)
          : null,
      );
      /** normalized name/aka of entity-tier answer entities → display name. */
      const entityTierNames = new Map<string, string>();
      for (const id of resolvedRefs) {
        if (!id) continue;
        const rowSym = this.byId.get(id);
        if (!rowSym) continue;
        entityTierNames.set(normalizeTopic(rowSym.nameLower), rowSym.nameLower);
        for (const alias of rowSym.aka) entityTierNames.set(normalizeTopic(alias), rowSym.nameLower);
      }

      const scope: Scope = { ...entityScope(sym), dialogue: true };
      const rows: IRExchangeRow[] = [];
      const seenEntities = new Map<string, ExchangeRow[]>();
      const seenTexts = new Map<string, ExchangeRow[]>();
      const seenActs = new Map<string, ExchangeRow[]>();
      const seenSilence: ExchangeRow[] = [];

      for (let i = 0; i < decl.rows.length; i++) {
        const row = decl.rows[i];
        let head: IRExchangeRow['head'] | null = null;
        if (row.head.kind === 'answer') {
          if (row.head.filter.kind === 'entity') {
            const id = resolvedRefs[i];
            if (!id) continue; // unresolved — already reported
            this.requireWhilesBeside(`answer ${this.byId.get(id)?.nameLower ?? id}`, seenEntities.get(id), row);
            seenEntities.set(id, [...(seenEntities.get(id) ?? []), row]);
            head = { kind: 'answer', filter: { kind: 'entity', id } };
          } else {
            const texts = [row.head.filter.primary, ...row.head.filter.aliases];
            let rejected = false;
            for (const text of texts) {
              const norm = normalizeTopic(text);
              const beside = seenTexts.get(norm) ?? [];
              if (beside.includes(row)) {
                this.diagnostics.error('analysis.duplicate-answer', `"${text}" is written twice in this answer.`, row.head.filter.span);
                rejected = true;
                continue;
              }
              this.requireWhilesBeside(`answer "${text}"`, beside, row);
              seenTexts.set(norm, [...beside, row]);
              const collidesWith = entityTierNames.get(norm);
              if (collidesWith) {
                this.diagnostics.error(
                  'analysis.answer-entity-collision',
                  `"${text}" collides with \`${collidesWith}\` — that entity is already an entity-tier answer of this exchange, and the quoted spelling would shadow its quiet entity resolution. Remove one.`,
                  row.head.filter.span,
                );
                rejected = true;
              }
            }
            if (rejected) continue;
            head = { kind: 'answer', filter: { kind: 'text', primary: row.head.filter.primary, aliases: row.head.filter.aliases } };
          }
        } else if (row.head.kind === 'act') {
          this.requireWhilesBeside(`on ${row.head.action}`, seenActs.get(row.head.action), row);
          seenActs.set(row.head.action, [...(seenActs.get(row.head.action) ?? []), row]);
          head = { kind: 'act', action: row.head.action };
        } else {
          this.requireWhilesBeside('on silence', seenSilence, row);
          seenSilence.push(row);
          head = { kind: 'silence' };
        }

        rows.push({
          head,
          ...(row.condition ? { condition: this.resolveCondition(row.condition, scope) } : {}),
          body: row.body.map((s, j) =>
            this.resolveStatement(s, scope, `exchange.${ownerId}.${decl.name}.row-${rows.length}.${j}`),
          ),
          span: row.span,
        });
        this.checkPhaseOrder(row.body, { ended: null });
      }

      const axes = this.phraseAxesFor(owner);
      for (const row of rows) this.checkPhraseExclusivity(row, axes);

      (owner.exchanges ??= []).push({
        name: decl.name,
        ...(decl.strength ? { strength: decl.strength } : {}),
        rows,
        span: decl.span,
      });
    }
  }

  /**
   * ADR-320 D7 (vocabulary frozen 2026-08-17): fold each `define
   * initiative` block onto its owner entity's `initiative` rows. Gates: a
   * second block for the same owner, a non-person host, and a `hold
   * their tongue` sharing a row body with other statements (a suppression
   * cannot also speak). Rows are NOT required to be mutually exclusive —
   * most-specific-wins selection is the scene runtime's.
   */
  private applyInitiative(entities: IREntity[]): void {
    const byId = new Map(entities.map((e) => [e.id, e]));
    /** owner id → first block's span (duplicate-block gate). */
    const blockOwners = new Map<string, Span>();

    for (const decl of this.ast.declarations) {
      if (decl.kind !== 'define-initiative') continue;
      if (decl.owner.words.length === 0) continue; // header parse error already reported
      const ownerId = this.resolveEntityId(decl.owner);
      if (!ownerId) continue; // unknown/ambiguous — standard errors already reported
      const owner = byId.get(ownerId);
      const sym = this.byId.get(ownerId) ?? null;
      if (!owner) continue;

      const first = blockOwners.get(ownerId);
      if (first) {
        this.diagnostics.error(
          'analysis.duplicate-initiative-block',
          `\`${owner.name}\` already has a \`define initiative\` block at line ${first.line} — a character's initiative lives in one place; merge the rows.`,
          decl.span,
        );
        continue;
      }
      blockOwners.set(ownerId, decl.span);

      if (!owner.kinds.some((k) => k.name === 'person')) {
        const kind = owner.kinds[0] ? `a ${owner.kinds[0].name}` : 'a thing';
        this.diagnostics.error(
          'analysis.initiative-host',
          `\`define initiative\` needs a person — \`${owner.name}\` is ${kind}, and initiative is a character's own seizure of a moment (a block here could never fire).`,
          decl.span,
        );
        continue;
      }

      const scope: Scope = { ...entityScope(sym), dialogue: true };
      const axes = this.phraseAxesFor(owner);
      const rows: IRInitiativeRow[] = [];
      const heads: string[][] = [];
      for (const row of decl.rows) {
        // ADR-421 D2: a priority orders lines, and this row has none.
        if (row.priority && !holdsPhraseLine(row.body)) {
          this.diagnostics.error(
            'analysis.initiative-priority-silent',
            `This row says nothing, so a priority has no effect on it. Remove \`${row.priority.word}\`.`,
            row.priority.span,
          );
        }
        // A suppression cannot also speak: `hold their tongue` is the
        // row's only statement, or an error.
        if (row.body.some((s) => s.kind === 'hold-tongue') && row.body.length > 1) {
          this.diagnostics.error(
            'analysis.hold-tongue-alone',
            '`hold their tongue` must be the row\'s only statement — a suppression cannot also speak; split the row if both behaviors are wanted under different conditions.',
            row.span,
          );
          continue;
        }
        const occasion: IRInitiativeRow['occasion'] =
          row.head.kind === 'act' ? { kind: 'act', action: row.head.action } : { kind: row.head.kind };
        const lowered: IRInitiativeRow = {
          id: '', // assigned below, once every head is known
          occasion,
          ...(row.priority ? { priority: row.priority.word } : {}),
          condition: row.condition ? this.resolveCondition(row.condition, scope) : null,
          body: row.body.map((s, j) =>
            this.resolveStatement(s, heldLineScope(s, scope, sym), `initiative.${ownerId}.row-${rows.length}.${j}`),
          ),
          span: row.span,
        };
        rows.push(lowered);
        heads.push(row.headWords);
        this.checkPhraseExclusivity(lowered, axes);
        this.checkPhaseOrder(row.body, { ended: null });
      }
      assignRowIds(rows, heads, ownerId);
      owner.initiative = rows;
    }
  }

  /**
   * ADR-320 D14 (vocabulary frozen 2026-08-17): fold each `define
   * conversation` block onto its owner entity's `conversations`. Gates: a
   * duplicate (owner, key) pair, a non-person host. The parser already
   * gated the block shape (at least one beat, exactly one conclusion,
   * one-per-block rows); bodies lower through the same statement
   * resolution as every conversation row, so a question's target joins
   * `checkConversationTargets`'s walk.
   */
  private applyConversations(entities: IREntity[]): void {
    const byId = new Map(entities.map((e) => [e.id, e]));
    /** owner id → key → first span (duplicate gate). */
    const seen = new Map<string, Map<string, Span>>();

    for (const decl of this.ast.declarations) {
      if (decl.kind !== 'define-conversation') continue;
      if (decl.owner.words.length === 0 || !decl.name) continue; // header parse error already reported
      const ownerId = this.resolveEntityId(decl.owner);
      if (!ownerId) continue; // unknown/ambiguous — standard errors already reported
      const owner = byId.get(ownerId);
      const sym = this.byId.get(ownerId) ?? null;
      if (!owner) continue;

      let ownerSeen = seen.get(ownerId);
      if (!ownerSeen) {
        ownerSeen = new Map();
        seen.set(ownerId, ownerSeen);
      }
      const first = ownerSeen.get(decl.name);
      if (first) {
        this.diagnostics.error(
          'analysis.duplicate-conversation',
          `\`${owner.name}\` already has a conversation \`${decl.name}\` at line ${first.line} — a thread lives in one place; merge the beats or rename one.`,
          decl.span,
        );
        continue;
      }
      ownerSeen.set(decl.name, decl.span);

      if (!owner.kinds.some((k) => k.name === 'person')) {
        const kind = owner.kinds[0] ? `a ${owner.kinds[0].name}` : 'a thing';
        this.diagnostics.error(
          'analysis.conversation-host',
          `\`define conversation\` needs a person — \`${owner.name}\` is ${kind}, and a thread is a speaker's own subject (a block here could never open).`,
          decl.span,
        );
        continue;
      }

      const scope: Scope = { ...entityScope(sym), dialogue: true };
      const keyOf = (part: string): string => `conversation.${ownerId}.${decl.name}.${part}`;
      const lowerBody = (body: Statement[], part: string): IRStatement[] =>
        body.map((s, j) => this.resolveStatement(s, scope, `${keyOf(part)}.${j}`));
      // ADR-421 D4: a beat's line, and the conclusion's, can be held.
      const lowerSpokenBody = (body: Statement[], part: string): IRStatement[] =>
        body.map((s, j) => this.resolveStatement(s, heldLineScope(s, scope, sym), `${keyOf(part)}.${j}`));

      // The `about` filter — the exchange-answer lowering: entity tier
      // resolves to a world id; the text tier carries its spellings.
      let filter: IRConversation['filter'];
      if (decl.about) {
        if (decl.about.kind === 'entity') {
          const id = this.resolveEntityId(decl.about.ref);
          if (id) filter = { kind: 'entity', id };
          // an unresolved ref is already reported by resolveEntityId
        } else {
          filter = { kind: 'text', primary: decl.about.primary, aliases: decl.about.aliases };
        }
      }

      const beats: IRConversationBeat[] = decl.beats.map((beat, i) => {
        this.checkPhaseOrder(beat.body, { ended: null });
        return {
          condition: beat.condition ? this.resolveCondition(beat.condition, scope) : null,
          ...(beat.asked ? { asked: true as const } : {}),
          body: lowerSpokenBody(beat.body, `beat-${i}`),
          span: beat.span,
        };
      });

      const conversation: IRConversation = {
        name: decl.name,
        ...(decl.strength ? { strength: decl.strength } : {}),
        ...(decl.priority ? { priority: decl.priority.word } : {}),
        ...(filter ? { filter } : {}),
        ...(decl.opensWhen ? { opensWhen: this.resolveCondition(decl.opensWhen, scope) } : {}),
        beats,
        ...(decl.onParting ? { onParting: lowerBody(decl.onParting, 'parting') } : {}),
        ...(decl.onResuming ? { onResuming: lowerBody(decl.onResuming, 'resuming') } : {}),
        ...(decl.onRefusing ? { onRefusing: lowerBody(decl.onRefusing, 'refusing') } : {}),
        conclusion: lowerSpokenBody(decl.conclusion ?? [], 'conclusion'),
        span: decl.span,
      };
      if (decl.onParting) this.refuseQuestions(decl.onParting, '`on parting`');
      for (const body of [decl.onParting, decl.onResuming, decl.onRefusing, decl.conclusion]) {
        if (body) this.checkPhaseOrder(body, { ended: null });
      }

      const axes = this.phraseAxesFor(owner);
      for (const beat of conversation.beats) this.checkPhraseExclusivity(beat, axes);
      this.checkPhraseExclusivity({ body: conversation.conclusion }, axes);

      (owner.conversations ??= []).push(conversation);
    }
  }

  /**
   * ADR-320 D4/D8 target validation, after every conversation fold: a
   * `<person> asks` or `invites` must name an exchange of the SAME owner
   * (a cross-owner open makes no sense — the exchange is the speaker's
   * own moment), and a `deflect to` must name a row of the owner's OWN
   * topic table. Walks every conversation body recursively (select
   * arms, ordinal and each bodies included). An empty deflect text
   * primary is the resolveStatement marker for an entity reference that
   * already failed to resolve — skipped, the miss is reported.
   */
  private checkConversationTargets(entities: IREntity[]): void {
    for (const e of entities) {
      const exchangeNames = new Set((e.exchanges ?? []).map((x) => x.name));
      const topicEntityIds = new Set<string>();
      const topicTexts = new Set<string>();
      for (const row of e.topics) {
        if (row.by === 'told') continue; // a deflection leads to what they say when asked
        if (row.filter.kind === 'entity') topicEntityIds.add(row.filter.id);
        else {
          topicTexts.add(normalizeTopic(row.filter.primary));
          for (const alias of row.filter.aliases) topicTexts.add(normalizeTopic(alias));
        }
      }

      const visit = (stmts: IRStatement[]): void => {
        for (const stmt of stmts) {
          switch (stmt.kind) {
            case 'then-open':
              if (!exchangeNames.has(stmt.exchange) && !this.questionsReported.has(stmt.span)) {
                this.diagnostics.error(
                  'analysis.then-target',
                  `\`${stmt.exchange}\` is not an exchange of \`${e.name}\` — \`${stmt.word}\` opens one of the speaker's own \`define exchange\` blocks${this.suggestText(stmt.exchange, [...exchangeNames])}.`,
                  stmt.span,
                );
              }
              break;
            case 'deflect':
              if (stmt.target.kind === 'entity') {
                if (!topicEntityIds.has(stmt.target.id)) {
                  this.diagnostics.error(
                    'analysis.deflect-target',
                    `\`${this.byId.get(stmt.target.id)?.nameLower ?? stmt.target.id}\` is not a topic of \`${e.name}\`'s table — \`deflect to\` redirects to a row of the owner's own \`define topics\` block.`,
                    stmt.span,
                  );
                }
              } else if (stmt.target.primary !== '' && !topicTexts.has(normalizeTopic(stmt.target.primary))) {
                this.diagnostics.error(
                  'analysis.deflect-target',
                  `"${stmt.target.primary}" is not a topic of \`${e.name}\`'s table — \`deflect to\` redirects to a row of the owner's own \`define topics\` block.`,
                  stmt.span,
                );
              }
              break;
            case 'select-on':
              for (const arm of stmt.arms) visit(arm.body);
              break;
            case 'select-strategy':
              for (const alt of stmt.alternatives) visit(alt);
              break;
            case 'ordinal':
            case 'each':
              visit(stmt.body);
              break;
            // Every other kind carries no conversation target and no nested
            // body. Listed so that a new kind is a compile error here until
            // this check has decided whether to look inside it.
            case 'refuse':
            case 'phrase':
            case 'emit':
            case 'play-sound':
            case 'set':
            case 'change':
            case 'change-player':
            case 'change-mood':
            case 'make-feeling':
            case 'lose-face':
            case 'move':
            case 'wear':
            case 'take-off':
            case 'know':
            case 'remember':
            case 'forget':
            case 'set-remembering':
            case 'act':
            case 'remove':
            case 'award':
            case 'raise':
            case 'lower':
            case 'set-counter':
            case 'timer':
            case 'vehicle-start':
            case 'vehicle-stop':
            case 'vehicle-send':
            case 'expanse-visibility':
            case 'expanse-wind':
            case 'vehicle-sails':
            case 'win':
            case 'lose':
            case 'kill':
            case 'leave':
            case 'hold-tongue':
              break;
            default: {
              const unhandled: never = stmt;
              throw new Error(`Unhandled statement kind: ${(unhandled as { kind: string }).kind}`);
            }
          }
        }
      };

      for (const row of e.topics) visit(row.body);
      visit(e.noAnswer?.body ?? []);
      for (const clause of [...e.onClauses, ...(e.timerClauses ?? []), ...(e.moveClauses ?? [])]) visit(clause.body);
      for (const row of e.greetings ?? []) visit(row.body);
      for (const x of e.exchanges ?? []) for (const row of x.rows) visit(row.body);
      for (const row of e.initiative ?? []) visit(row.body);
      for (const t of e.conversations ?? []) {
        for (const beat of t.beats) visit(beat.body);
        visit(t.onParting ?? []);
        visit(t.onResuming ?? []);
        visit(t.onRefusing ?? []);
        visit(t.conclusion);
      }
    }
  }

  /**
   * Single-valued axis table for the overlap prover. Mood (platform +
   * customs), band, and threat words are single-valued interior reads;
   * the owner's declared `states:` words are a single current value per
   * entity (`change it to <state>`). Words the evaluator can ALSO answer
   * through another mechanism are excluded — platform state adjectives
   * fall through `stateAdjectiveHolds`, and a state word that is also a
   * mood word is reachable through both reads — the builder drops any
   * cross-axis collision, and we pre-filter the platform adjectives.
   */
  private phraseAxesFor(owner: Pick<IREntity, 'stateGroups'>): SingleValuedAxes {
    const states = wordsOf(owner.stateGroups);
    const platformAdjectives = new Set<string>([...STATE_ADJECTIVES, 'dark']);
    const axes = buildSingleValuedAxes({
      mood: [...CHARACTER_MANIFEST.moods, ...this.customMoods.keys()],
      band: CHARACTER_MANIFEST.pressureBands,
      threat: CHARACTER_MANIFEST.threats,
      // One axis for each group: two words of one group never both hold, and
      // two words of two groups can (ADR-423 change 13).
      ...Object.fromEntries(
        owner.stateGroups.map((group, i) => [`entity-state-${i}`, group.states.filter((s) => !platformAdjectives.has(s))]),
      ),
    });
    // ADR-421 D4: whoever is asked for a held line is interrupted. A state
    // the person declares under either word is that state, and says nothing
    // about the other.
    const declaresEither = states.some((s) => HELD_LINE_WORDS.has(s));
    // Whoever else the line is about is in one state of each group too (issue 1085).
    const sameGroup = (entityId: string, a: string, b: string): boolean =>
      !platformAdjectives.has(a) && !platformAdjectives.has(b) &&
      (this.byId.get(entityId)?.groups.some((group) => group.states.includes(a) && group.states.includes(b)) ?? false);
    return { ...axes, sameGroup, ...(declaresEither ? {} : { implies: new Map([['asked', 'interrupted']]) }) };
  }

  /**
   * The only-match rule for a topic arm (D7 ruling, 2026-08-16): at most
   * one unconditional phrase line (the default, delivered only when no
   * conditional line matches), and every pair of conditional lines must
   * be PROVABLY exclusive — the compiler must hold a witness that no
   * state satisfies both. No witness is an error demanding the author
   * disambiguate (split on a state axis, or add a `not`). Deliberate
   * multiplicity belongs at the phrase level (`or`-separated variants),
   * never as two rows both in play.
   */
  private checkPhraseExclusivity(row: Pick<IRTopicRow, 'body'>, axes: SingleValuedAxes): void {
    const phrases = row.body.filter(
      (s): s is Extract<IRStatement, { kind: 'phrase' }> => s.kind === 'phrase',
    );
    const name = (choice: LineChoice): string => choice.name;
    this.reportChoiceOverlaps(
      phrases.map((p) => ({ name: `\`${p.phraseKey}\``, condition: p.stmtWhen ?? null, span: p.span })),
      axes,
      {
        // The default is "when no conditional line matches" — order-free
        // semantics, but the runtime resolves first-in-order, so the default
        // must sit last or it would shadow a matched conditional line.
        secondDefault: (first, second) =>
          `This row already has an unconditional response ${name(first)} (line ${first.span.line}) — one default per row; give ${name(second)} a \`when\`.`,
        defaultNotLast: (choice, next) =>
          `The unconditional response ${name(choice)} must be the row's last line — written here it would shadow ${name(next)} even when its \`when\` matches.`,
        bothHold: (first, second) =>
          `${name(first)} (line ${first.span.line}) and ${name(second)} can both match the same state — response conditions must be provably exclusive. Split them on a state axis (mood, band, threat, story phase, \`feels\`) or add a \`not\`; for deliberate variety, use \`or\`-separated variants inside one phrase.`,
      },
    );
  }

  /**
   * The same rule for a `say` list (ADR-421 D4), with its own messages: the
   * entry to say is never decided by the order the entries are written in.
   */
  private checkSayList(entries: readonly IRSayEntry[], speaker: EntitySymbol): void {
    this.reportChoiceOverlaps(
      entries.map((e) => ({ name: e.kind === 'phrase' ? `\`${e.phraseKey}\`` : '`hold their tongue`', condition: e.condition, span: e.span })),
      this.phraseAxesFor({ stateGroups: speaker.groups }),
      {
        secondDefault: (first, second) =>
          `This list already has an entry with no \`when\`: ${first.name}, at line ${first.span.line}. Give ${second.name} a \`when\`, or remove one of them.`,
        defaultNotLast: (choice, _next, last) => `${choice.name} has no \`when\`, so it must be the last entry. Move it below ${last.name}.`,
        bothHold: (first, second) =>
          `${first.name} (line ${first.span.line}) and ${second.name} can apply at the same time, but only one of them can be said. Change one \`when\` so that only one of them can be true, for example with \`not\`.`,
      },
    );
  }

  /** Report every way a set of choices leaves more than one open, as `analysis.phrase-overlap`. */
  private reportChoiceOverlaps(choices: readonly LineChoice[], axes: SingleValuedAxes, say: ChoiceOverlapMessages): void {
    const report = (message: string, span: Span): void => {
      this.diagnostics.error('analysis.phrase-overlap', message, span);
    };
    const defaults = choices.filter((c) => !c.condition);
    for (const extra of defaults.slice(1)) report(say.secondDefault(defaults[0], extra), extra.span);
    if (defaults.length === 1) {
      const after = choices.slice(choices.indexOf(defaults[0]) + 1);
      if (after.length > 0) report(say.defaultNotLast(defaults[0], after[0], after[after.length - 1]), defaults[0].span);
    }
    const conditional = choices.filter((c) => c.condition);
    for (let i = 0; i < conditional.length; i++) {
      for (let j = i + 1; j < conditional.length; j++) {
        if (!provablyDisjoint(conditional[i].condition!, conditional[j].condition!, axes)) {
          report(say.bothHold(conditional[i], conditional[j]), conditional[j].span);
        }
      }
    }
  }

  /** Machine names seen (duplicate gate). */
  private readonly machineNames = new Set<string>();

  /** Declared media assets (ADR-216): name → kind + path. */
  private readonly assets = new Map<string, { kind: 'sound' | 'image' | 'music'; path: string | null; span: Span }>();

  /**
   * Build one `define machine` (the ADR-119 depth; core vocabulary under
   * ADR-377, so no `use` line gates it): states/targets/roles validated,
   * single-word triggers resolved (declared condition or story state wins,
   * else an action gerund), bodies in STORY_SCOPE (`it` unbound — the
   * machine is story-owned).
   */
  private buildMachine(decl: DefineMachine): IRMachineDef {
    const name = decl.name.join(' ');
    this.registerUnique('machine', name, decl.span, 'analysis.duplicate-machine');
    this.machineNames.add(name);

    const stateNames = new Set(decl.states.map((s) => s.name));
    if (decl.states.length === 0) {
      this.diagnostics.error('analysis.machine-states', `Machine \`${name}\` declares no states.`, decl.span);
    }
    if (decl.initialState === null) {
      this.diagnostics.error('analysis.machine-starts', `Machine \`${name}\` needs a \`starts <state>\` line.`, decl.span);
    } else if (!stateNames.has(decl.initialState)) {
      this.diagnostics.error(
        'analysis.machine-starts',
        `\`starts ${decl.initialState}\` names no declared state of \`${name}\`${this.suggestText(decl.initialState, [...stateNames])}.`,
        decl.span,
      );
    }

    const roles = new Map<string, string>();
    for (const role of decl.roles) {
      if (roles.has(role.name)) {
        this.diagnostics.error('analysis.machine-role', `Role \`${role.name}\` is declared twice on \`${name}\`.`, role.span);
        continue;
      }
      const entity = this.resolveEntityId(role.entity);
      if (entity !== null) roles.set(role.name, entity);
    }

    const buildTransition = (t: MachineTransition): IRMachineTransition => {
      if (!stateNames.has(t.target)) {
        this.diagnostics.error(
          'analysis.machine-target',
          `\`${t.target}\` names no declared state of \`${name}\`${this.suggestText(t.target, [...stateNames])}.`,
          t.span,
        );
      }
      let trigger: IRMachineTransition['trigger'];
      switch (t.trigger.kind) {
        case 'event':
          trigger = { kind: 'event', event: t.trigger.event };
          break;
        case 'condition':
          trigger = { kind: 'condition', condition: this.resolveCondition(t.trigger.condition, STORY_SCOPE) };
          break;
        case 'word': {
          // Vocabulary-free parse: a declared condition or story state is a
          // condition trigger; anything else is an action gerund.
          if (this.conditionNames.has(t.trigger.word) || this.storyStates.includes(t.trigger.word)) {
            trigger = {
              kind: 'condition',
              condition: this.resolveCondition({ kind: 'condition-ref', name: t.trigger.word, span: t.trigger.span }, STORY_SCOPE),
            };
          } else {
            trigger = { kind: 'action', action: t.trigger.word, target: null };
          }
          break;
        }
        case 'action': {
          let target: string | null = null;
          if (t.trigger.target) {
            const words = t.trigger.target.words.map((w) => w.toLowerCase());
            if (words.length === 1 && roles.has(words[0])) {
              target = `$${words[0]}`; // the platform binding convention
            } else {
              target = this.resolveEntityId(t.trigger.target);
            }
          }
          trigger = { kind: 'action', action: t.trigger.action, target };
          break;
        }
      }
      return {
        trigger,
        condition: t.condition ? this.resolveCondition(t.condition, STORY_SCOPE) : null,
        target: t.target,
        span: t.span,
      };
    };

    return {
      name,
      roles: [...roles].map(([roleName, entity]) => ({ name: roleName, entity })),
      initialState: decl.initialState ?? decl.states[0]?.name ?? '',
      states: decl.states.map((s) => ({
        name: s.name,
        terminal: s.terminal,
        transitions: s.transitions.map(buildTransition),
        onEnter: s.onEnter.map((stmt, i) =>
          this.resolveStatement(stmt, STORY_SCOPE, `machine.${decl.name}.${s.name}.enter.${i}`),
        ),
        onExit: s.onExit.map((stmt, i) =>
          this.resolveStatement(stmt, STORY_SCOPE, `machine.${decl.name}.${s.name}.exit.${i}`),
        ),
        span: s.span,
      })),
      span: decl.span,
    };
  }

  /** Resolve a `when <owner> becomes <state>` step anchor (ratchet D10). */
  private resolveStepAnchor(step: { timing: string; owner: NameRef | null; state: string | null; span: Span }): { owner: string; state: string; group?: string } | null {
    if (step.timing !== 'becomes' || !step.owner || !step.state) return null;
    const split = this.splitGroupRef(step.owner);
    const owner = split?.owner ?? step.owner;
    const words = owner.words.map((w) => w.toLowerCase());
    if (words.length === 1 && words[0] === 'story') {
      const group = this.resolveGroup('the story', this.storyGroups, split?.group ?? null, step.state, step.span);
      return { owner: 'story', state: step.state, ...(group?.name ? { group: group.name } : {}) };
    }
    const id = this.resolveEntityId(owner);
    if (id === null) return null; // already reported
    const sym = this.byId.get(id);
    if (split && sym) {
      const group = this.resolveGroup(sym.nameLower, sym.groups, split.group, step.state, step.span);
      return { owner: id, state: step.state, ...(group?.name ? { group: group.name } : {}) };
    }
    if (step.state === 'in sight') {
      // ADR-376 D7: `when <thing> comes into sight` — the first step that
      // brings it within the looker's sight; any named entity may anchor it.
      // Its `use expanses` gate is validateIR's, over the lowered anchor.
      return { owner: id, state: 'in sight' };
    }
    if (step.state === 'under way') {
      // ADR-366 D5e: the vehicle's own transition, on a type that moves over turns.
      const vehicle = this.vehicles.get(id);
      if (!vehicle) {
        this.diagnostics.error('analysis.not-a-vehicle', `\`becomes under way\` anchors on a vehicle — \`${sym?.nameLower ?? id}\` is not \`a vehicle\`.`, step.span);
        return null;
      }
      if (!vehicle.movement || !MOVEMENT_TABLE[vehicle.movement].conditions.has('under-way')) {
        this.diagnostics.error(
          'analysis.vehicle-condition-not-for-movement',
          `\`becomes under way\` is not a transition of \`${vehicle.name}\`, ${vehicle.movement ? `\`movement: ${vehicle.movement}\`` : 'a vehicle with no movement type'} — it never gets under way.`,
          step.span,
        );
      }
      return { owner: id, state: 'under way' };
    }
    const group = sym ? this.resolveGroup(sym.nameLower, sym.groups, null, step.state, step.span) : undefined;
    return { owner: id, state: step.state, ...(group?.name ? { group: group.name } : {}) };
  }

  // ------------------------------------------------ Phase B declarations

  /** What a line, or a text, in a trait's body sees. */
  private traitScope(decl: DefineTrait): Scope {
    const fields = new Map(decl.data.map((f) => [f.name.join(' '), f]));
    // States visible on `it`: the trait's own set plus every composer's
    // full merged set (D8 cross-trait resolution — `restless` reads
    // feedable's `hungry`).
    const visible = this.traitVisibleGroups.get(decl.name) ?? this.traitGroups.get(decl.name) ?? [];
    return {
      owner: null,
      fields,
      slots: null,
      ownGroups: visible.length ? visible : null,
      traitName: decl.name,
      scoreOwner: `trait.${decl.name}`,
      inEach: false,
      carrierIt: true,
    };
  }

  private buildTrait(decl: DefineTrait): IRTraitDef {
    const scope = this.traitScope(decl);
    return {
      name: decl.name,
      data: decl.data.map((f) => ({
        name: f.name.join(' '),
        type: f.type,
        optional: f.optional,
        initial: f.initial,
        oneOf: f.oneOf,
      })),
      stateGroups: this.traitGroups.get(decl.name) ?? [],
      scores: decl.scores.map((s) => ({ name: `trait.${decl.name}.${s.name}`, worth: s.worth, span: s.span })),
      onClauses: assignClauseIds(
        this.checkClausesBeside(decl.onClauses.map((c) => this.buildOnClause(c, scope, `trait.${decl.name}`))),
        `trait.${decl.name}`,
      ),
      span: decl.span,
    };
  }

  /**
   * Clauses beside each other in one block (ADR-423 D2): when one command can
   * fit two of them, each has its `while`, and they stand at one place
   * before or behind the block's traits. Returns the clauses unchanged, for
   * use in an expression.
   * @param clauses the block's clauses, in source order
   */
  private checkClausesBeside(clauses: IROnClause[]): IROnClause[] {
    const orderOf = (clause: IROnClause) => (clause.ordering ? `, ${clause.ordering.relation} ${clause.ordering.trait}` : '');
    clauses.forEach((clause, index) => {
      const others = clauses.filter((other, at) => at !== index && clausesBeside(clause, other));
      if (others.length === 0) return;
      if (!clause.condition) {
        this.diagnostics.error(
          'analysis.clause-needs-while',
          `This clause and the one at line ${others[0].span.line} ${clause.seen ? `can both answer one act of \`${actInWords(clause.seen.act)}\`` : `both answer \`${clause.action}\``}, so each needs its own \`while\`. They are read from the top, and the first that holds answers. Write \`while <condition>\` on this line.`,
          clause.actionSpan ?? clause.span,
        );
      }
      const above = clausesAbove(clauses, index)[0];
      if (above && orderOf(above) !== orderOf(clause)) {
        this.diagnostics.error(
          'analysis.clause-order-differs',
          `This clause and the one at line ${above.span.line} both answer \`${clause.action}\`, so both stand at one place among the block's traits. End both heads the same way${orderOf(above) ? `: \`${orderOf(above)}\`` : ', or take the order off this one'}.`,
          clause.actionSpan ?? clause.span,
        );
      }
    });
    return clauses;
  }

  /**
   * The grammar-surface line checks shared by `define action` and
   * `extend action` (ADR-270 D2): greedy lines (ADR-267 D10), the
   * `directions` block (D12), typed slots (D11), and scope constraints
   * (ADR-271 D1) — each validated against the block's own pattern slots —
   * and the `→` cardinality refusal.
   */
  private checkGrammarSurfaceLines(
    name: string,
    decl: Pick<DefineAction, 'patterns' | 'constraints' | 'greedy' | 'slotTypes' | 'directions'>,
    slots: Set<string>,
  ): void {
    // ADR-267 D3: a construct lands whole or not at all. `→` parses, but
    // its expansion is engine-owned and was never built, so the loader
    // drops the pattern and the line can never match (parser review B2).
    // Refused here until the expansion exists.
    for (const p of decl.patterns) {
      if (p.cardinality) {
        this.diagnostics.error(
          'analysis.cardinality-unsupported',
          `\`→ ${p.cardinality.join(' ')}\` is not supported yet — the pattern would never match. Write the line without \`→ …\`.`,
          p.span,
        );
      }
    }
    // ADR-267 D10: a greedy line names a slot that must exist in at least
    // one of the block's patterns — the constraint-line treatment.
    for (const g of decl.greedy) {
      if (!slots.has(g.slot)) {
        this.diagnostics.error(
          'analysis.unknown-slot',
          `\`${g.slot}\` is not a grammar slot of \`${name}\` — slots: ${[...slots].join(', ') || '(none)'}${this.suggestText(g.slot, [...slots])}.`,
          g.span,
        );
      }
    }

    // ADR-267 D12: a `directions` block binds to the slot named
    // `direction` — a block with no pattern carrying that slot is the
    // constraint-line treatment (analysis.unknown-slot), never a silently
    // inert block. Duplicate words within one block are unanswerable
    // (which canonical would the alias mean?) — refused, never guessed.
    if (decl.directions.length > 0) {
      if (!slots.has('direction')) {
        this.diagnostics.error(
          'analysis.unknown-slot',
          `A \`directions\` block binds to the \`direction\` slot, but no pattern of \`${name}\` uses \`the direction\` — slots: ${[...slots].join(', ') || '(none)'}.`,
          decl.directions[0].span,
        );
      }
      const seen = new Set<string>();
      for (const entry of decl.directions) {
        for (const word of [entry.canonical, ...entry.aliases]) {
          if (seen.has(word)) {
            this.diagnostics.error(
              'analysis.duplicate-direction',
              `\`${word}\` appears twice in the \`directions\` block — each word maps to one canonical direction.`,
              entry.span,
            );
          }
          seen.add(word);
        }
      }
    }

    // ADR-267 D11: typed slots — the slot must exist (constraint-line
    // treatment) and the type word is a closed two-word set (the ADR-271
    // D11 precedent: an unknown word names the supported set, never
    // silence).
    for (const st of decl.slotTypes) {
      if (!slots.has(st.slot)) {
        this.diagnostics.error(
          'analysis.unknown-slot',
          `\`${st.slot}\` is not a grammar slot of \`${name}\` — slots: ${[...slots].join(', ') || '(none)'}${this.suggestText(st.slot, [...slots])}.`,
          st.span,
        );
      }
      if (st.type !== 'instrument' && st.type !== 'topic') {
        this.diagnostics.error(
          'analysis.unknown-slot-type',
          `\`${st.type}\` is not a slot type — supported: instrument, topic${this.suggestText(st.type, ['instrument', 'topic'])}.`,
          st.span,
        );
      }
    }

    for (const constraint of decl.constraints) {
      if (!slots.has(constraint.slot)) {
        this.diagnostics.error(
          'analysis.unknown-slot',
          `\`${constraint.slot}\` is not a grammar slot of \`${name}\` — slots: ${[...slots].join(', ') || '(none)'}${this.suggestText(constraint.slot, [...slots])}.`,
          constraint.span,
        );
      }
      // ADR-271 D1: the requirement word is validated against the closed
      // catalog set, not accepted as any word — a constraint that cannot
      // gate is a compile error, never a silent no-op (ADR-235 D2 class).
      if (!(constraint.requirement in SCOPE_REQUIREMENT_PREDICATES)) {
        const supported = Object.keys(SCOPE_REQUIREMENT_PREDICATES);
        this.diagnostics.error(
          'analysis.unknown-requirement',
          `\`must be ${constraint.requirement}\` is not a supported scope requirement — supported: ${supported.join(', ')}${this.suggestText(constraint.requirement, supported)}.`,
          constraint.span,
        );
      }
    }
  }

  /**
   * `extend action <name>` → IR (ADR-270 D2): the grammar-surface subset,
   * with behavior sections rejected by name — the grammar-file-mode
   * treatment (`analysis.alteration-behavior`, one per offending category).
   * Target-name resolution happens in validateIR (over the whole IR —
   * story actions may be declared after the alteration), gated against the
   * generated stdlib manifest (ADR-276 D1: chord is platform-free but no
   * longer stdlib-ignorant); the loader asks that one rule before it builds
   * (ADR-389 D4) and keeps the same story-first resolution when it registers.
   */
  private buildExtension(decl: ExtendAction): IRGrammarExtension {
    // The extension's own pattern lines are the slot universe for its
    // constraint-family lines; the target's base slots are not in view.
    const slots = new Set<string>();
    for (const pattern of decl.patterns) {
      for (const part of pattern.parts) {
        if (part.kind !== 'slot') continue;
        if (part.word.toLowerCase() === 'match') {
          this.diagnostics.error('analysis.reserved-name', RESERVED_MATCH_MESSAGE, part.span);
        }
        slots.add(part.word);
      }
    }

    const offend = (what: string, span: Span) =>
      this.diagnostics.error(
        'analysis.alteration-behavior',
        `\`extend action\` alters grammar only — ${what} belongs to the action's implementation, not an alteration block.`, // ADR-270
        span,
      );
    if (decl.onClauses.length > 0) offend('a clause', decl.onClauses[0].span);
    if (decl.defaultResponses.length > 0) offend('a `default responses` block', decl.defaultResponses[0].span);
    if (decl.topics.length > 0) offend('an `about` row', decl.topics[0].span);
    if (decl.scores.length > 0) offend('a `score` line', decl.scores[0].span);
    if (decl.phrases) offend('a `phrases` block', decl.phrases.span);
    if (decl.body.length > 0) offend('a body statement', decl.body[0].span);

    if (decl.patterns.length === 0) {
      this.diagnostics.error(
        'analysis.empty-extension',
        `\`extend action ${decl.name}\` adds nothing — a \`grammar\` section with at least one pattern line is required.`,
        decl.span,
      );
    }

    this.checkGrammarSurfaceLines(decl.name, decl, slots);

    return {
      action: decl.name,
      patterns: decl.patterns.map((p) => ({
        parts: p.parts.map(lowerPatternPart),
        cardinality: p.cardinality,
        ...(p.means.length > 0 ? { means: p.means.map((m) => ({ key: m.key, value: m.value })) } : {}),
      })),
      ...(decl.greedy.length > 0 ? { greedy: decl.greedy.map((g) => g.slot) } : {}),
      ...(decl.slotTypes.length > 0
        ? { slotTypes: decl.slotTypes.map((st) => ({ slot: st.slot, type: st.type as 'instrument' | 'topic' })) }
        : {}),
      ...(decl.directions.length > 0
        ? { directions: decl.directions.map((d) => ({ canonical: d.canonical, aliases: d.aliases })) }
        : {}),
      // The cast is sound: checkGrammarSurfaceLines errors on any word
      // outside the catalog set, and the IR is meaningful only when `ok`.
      constraints: decl.constraints.map((sc) => ({ slot: sc.slot, requirement: sc.requirement as ScopeRequirementWord })),
      span: decl.span,
    };
  }

  /**
   * `remove from action <name>` → IR (ADR-270 D3): pattern shapes only —
   * `means` defaults and `→` cardinality are not part of a pattern's
   * identity and are rejected by name (`analysis.removal-shape`).
   */
  private buildRemoval(decl: RemoveFromAction): IRGrammarRemoval {
    for (const p of decl.patterns) {
      if (p.means.length > 0) {
        this.diagnostics.error(
          'analysis.removal-shape',
          'A removal line names a pattern shape only — `means` defaults are not part of a pattern\'s identity; remove the line.',
          p.means[0].span,
        );
      }
      if (p.cardinality) {
        this.diagnostics.error(
          'analysis.removal-shape',
          '`→` cardinality is not part of a pattern\'s identity — state the pattern shape only.',
          p.span,
        );
      }
    }
    return {
      action: decl.name,
      patterns: decl.patterns.map((p) => ({ parts: p.parts.map(lowerPatternPart), cardinality: null })),
      span: decl.span,
    };
  }

  private buildAction(decl: DefineAction): IRActionDef {
    // ADR-423 D12: both are words of a clause, so an act by that name could not be written in one.
    if (decl.name === 'seeing' || decl.name === 'hearing') {
      this.diagnostics.error(
        'analysis.action-name-reserved',
        `\`${decl.name}\` cannot name an action: \`after ${decl.name} …\` is how a person answers what they ${decl.name === 'seeing' ? 'see' : 'hear'}. Choose another word for the action. The player's words for it can stay as they are.`,
        decl.span,
      );
    }
    const slots = this.actionSlots.get(decl.name) ?? new Set<string>();

    // ADR-275 D2/D5: semantic keys (`means` keys; `direction` under a
    // directions block) join the BODY scope exactly like slots — one
    // reference idiom. `slots` (pattern slots) stays the validation set
    // for constraints/greedy/slotTypes below. A `means` key duplicating an
    // ENTITY slot is refused — the word and the entity id would fight for
    // one binding (D5; the directions block's own `direction` identity is
    // exempt by construction).
    const hasDirections = decl.directions.length > 0;
    const entitySlots = new Set([...slots].filter((s) => !(hasDirections && s === 'direction')));
    const scopeSlots = new Set(slots);
    for (const p of decl.patterns) {
      for (const m of p.means) {
        if (entitySlots.has(m.key)) {
          this.diagnostics.error(
            'analysis.semantic-shadows-slot',
            `\`${m.key}\` is a \`means\` key and also an entity slot of \`${decl.name}\` — the word and the entity would fight for one binding. Rename the key.`,
            m.span,
          );
        } else if (hasDirections && m.key === 'direction') {
          this.diagnostics.error(
            'analysis.semantic-shadows-slot',
            `\`direction\` is bound by the \`directions\` block — a \`means direction …\` line would fight it for the same binding. Remove the line, or rename the block's slot usage.`,
            m.span,
          );
        }
        scopeSlots.add(m.key);
      }
    }
    // ADR-275 D4: the word set each semantic key can hold is statically
    // knowable — directions canonicals; the union of a means key's values.
    const semanticValues = new Map<string, string[]>();
    if (hasDirections) semanticValues.set('direction', decl.directions.map((d) => d.canonical));
    for (const p of decl.patterns) {
      for (const m of p.means) {
        if (entitySlots.has(m.key)) continue; // D5 error above; no value set
        const list = semanticValues.get(m.key) ?? [];
        if (!list.includes(m.value)) list.push(m.value);
        semanticValues.set(m.key, list);
      }
    }
    const scope: Scope = { owner: null, fields: null, slots: scopeSlots, ownGroups: null, scoreOwner: `action.${decl.name}`, inEach: false, semanticValues, firedBy: { kind: 'action', name: decl.name } };

    this.checkGrammarSurfaceLines(decl.name, decl, slots);

    const defaultResponses = decl.defaultResponses.map((response) => {
      if (response.phrase) this.requirePhrase(response.phrase.key, response.phrase.nameSpan, { firedBy: scope.firedBy });
      return { case: response.case, phraseKey: response.phrase?.key ?? defaultResponseKey(decl.name, response.case), span: response.span };
    });

    const onClauses = assignClauseIds(
      this.checkClausesBeside(this.ownActionClauses(decl).map((c) => this.buildOnClause(c, scope, `action.${decl.name}`))),
      `action.${decl.name}`,
    );

    // ADR-378 D5: the head's `while` is read by the grammar gate before any
    // slot binds, so it resolves in a scope with no slots — a slot named
    // there is the ordinary unknown reference.
    const headScope: Scope = { owner: null, fields: null, slots: new Set(), ownGroups: null, scoreOwner: `action.${decl.name}`, inEach: false, semanticValues: new Map() };

    const body = decl.body.map((s, i) => this.resolveStatement(s, scope, `action.${decl.name}.body.${i}`));
    // ADR-394 D5 (ADR-289 D3 reaching the action block): a bare refusal
    // below a statement never fires, so refusals lead the block.
    this.checkPhaseOrder(decl.body, { ended: null });
    // ADR-423 change 9: what an action does stands in one place.
    if (decl.onClauses.length > 0 && decl.body.length > 0) {
      this.diagnostics.error(
        'analysis.action-bare-lines',
        `\`${decl.name}\` has clauses, so what it does stands in them. Move this line into a clause, \`on the player ${decl.name} while …\`.`,
        decl.body[0].span,
      );
    }
    // ADR-383 D9: `about` rows answer the action's topic slot, resolved and
    // checked as a topic table's rows are.
    const topics = this.resolveTopicRows(decl.topics, scope, `action.${decl.name}.topic`);
    // A topic slot with no rows is legal: it accepts any words, and an
    // action may ignore them (Secret Letter's `following`, `dancing`).
    if (decl.topics.length > 0 && !decl.slotTypes.some((t) => t.type === 'topic')) {
      this.diagnostics.error(
        'analysis.about-without-topic',
        `\`${decl.name}\` has \`about\` rows but no topic slot for them to answer — declare one with \`the <slot> is a topic\`, or remove the rows.`,
        decl.topics[0].span,
      );
    }
    // A grammar file (ADR-269) is grammar surfaces for stdlib actions whose
    // TypeScript reads the seats, so nothing here can show a slot used:
    // the check would only report false warnings (parser review G2).
    if (!this.ast.grammarHeader) this.checkSlotsUsed(decl, entitySlots, [onClauses, defaultResponses, body, topics]);

    return {
      name: decl.name,
      ...(decl.condition ? { condition: this.resolveCondition(decl.condition, headScope) } : {}),
      patterns: decl.patterns.map((p) => ({
        parts: p.parts.map(lowerPatternPart),
        cardinality: p.cardinality,
        ...(p.means.length > 0 ? { means: p.means.map((m) => ({ key: m.key, value: m.value })) } : {}),
      })),
      ...(decl.greedy.length > 0 ? { greedy: decl.greedy.map((g) => g.slot) } : {}),
      ...(decl.slotTypes.length > 0
        ? { slotTypes: decl.slotTypes.map((st) => ({ slot: st.slot, type: st.type as 'instrument' | 'topic' })) }
        : {}),
      ...(decl.directions.length > 0
        ? { directions: decl.directions.map((d) => ({ canonical: d.canonical, aliases: d.aliases })) }
        : {}),
      // The cast is sound: the gate above errors on any word outside the
      // catalog set, and the IR is meaningful only when `ok` (atomic load).
      constraints: decl.constraints.map((sc) => ({ slot: sc.slot, requirement: sc.requirement as ScopeRequirementWord })),
      defaultResponses,
      onClauses,
      ...(topics.length > 0 ? { topics } : {}),
      scores: decl.scores.map((s) => ({ name: `action.${decl.name}.${s.name}`, worth: s.worth, span: s.span })),
      body,
      span: decl.span,
    };
  }

  /**
   * The clauses of a `define action` block that are about the action itself.
   * A head that names another act, or nobody, is reported and left out.
   */
  private ownActionClauses(decl: DefineAction): OnClause[] {
    return decl.onClauses.filter((clause) => {
      if (clause.action === decl.name && clause.binding === 'object') return true;
      this.diagnostics.error(
        'analysis.action-clause-head',
        `A clause in \`define action ${decl.name}\` is about that action and names who acts — write \`${clause.clauseKind} the player ${decl.name}\`.`,
        clause.actionSpan,
      );
      return false;
    });
  }

  /**
   * ADR-380 D2a: a `define action` slot no line uses is a warning naming
   * it, because `the <word>` written for a fixed noun silently becomes a
   * slot that binds anything. A slot is used when a line of its block
   * constrains it (a scope constraint), types it
   * (`is an instrument`, `takes the rest of the line`), when the action's
   * seat table seats it direct (its entity's clauses are what the action
   * consults, ADR-383 D6), or when a clause or the body reads it — read from the resolved IR, where every slot read is
   * a `slot` value.
   * @param decl the action
   * @param slots its entity slots (a directions block's `direction` excluded)
   * @param resolved the resolved clauses, default responses, body and rows
   */
  private checkSlotsUsed(decl: DefineAction, slots: ReadonlySet<string>, resolved: readonly unknown[]): void {
    const used = new Set<string>([
      ...decl.constraints.map((c) => c.slot),
      ...decl.slotTypes.map((t) => t.slot),
      ...decl.greedy.map((g) => g.slot),
    ]);
    for (const [name, seat] of Object.entries(seatTable(lowerableOf(decl)).table)) {
      if (seat === 'direct') used.add(name);
    }
    // A clause that names both things of the act asks for its second slot
    // (ADR-423 change 5), whoever's block it stands in.
    const blocks = this.ast.declarations.flatMap((one) => ('onClauses' in one ? [one.onClauses] : []));
    if (blocks.some((clauses) => clauses.some((clause) => clause.action === decl.name && (clause.things?.length ?? 0) > 0))) {
      for (const line of this.patternLinesOf(decl.name)) {
        const join = this.joinOf(line);
        if (join) used.add(join.first).add(join.second);
      }
    }
    const spokenKeys = new Set<string>();
    const visit = (node: unknown): void => {
      if (Array.isArray(node)) {
        for (const item of node) visit(item);
      } else if (node !== null && typeof node === 'object') {
        const record = node as Record<string, unknown>;
        if (record.kind === 'slot' && typeof record.name === 'string') used.add(record.name);
        if (typeof record.phraseKey === 'string') spokenKeys.add(record.phraseKey);
        for (const value of Object.values(record)) visit(value);
      }
    };
    visit(resolved);
    // ADR-380 D2a (amended 2026-10-22): a phrase the action speaks that reads
    // a slot (`{the hook}`, `{capitalize the hook}`, `{verb:is hook}`) uses
    // it. A marker names its param in its last token.
    const markParams = (markers: readonly string[]): void => {
      for (const marker of markers) {
        const last = marker.trim().split(/\s+/).pop() ?? '';
        used.add(last.slice(last.lastIndexOf(':') + 1));
      }
    };
    for (const entry of decl.phrases?.entries ?? []) markParams(entry.value.markers.map((m) => m.content));
    for (const key of spokenKeys) {
      for (const variant of this.phrases.get(DEFAULT_LOCALE)?.get(key)?.variants ?? []) markParams(variant.markers);
    }
    const reported = new Set<string>();
    for (const pattern of decl.patterns) {
      for (const part of pattern.parts) {
        if (part.kind !== 'slot' || !slots.has(part.word) || used.has(part.word) || reported.has(part.word)) continue;
        reported.add(part.word);
        this.diagnostics.warning(
          'analysis.slot-unused',
          `\`the ${part.word}\` is a slot of \`${decl.name}\` that nothing uses, so it accepts any noun the player types. For the word itself, write \`[the] ${part.word}\`.`,
          part.span,
        );
      }
    }
  }

  // -------------------------------------------------------------- pass 1

  /**
   * ADR-269 D8/D4 gates: in a grammar file every declaration must be a
   * `define action` carrying grammar surfaces only (patterns, scope
   * constraints, greedy/typed-slot lines, `directions`, `means`). Anything
   * that defines behavior — clauses, default responses, scores, `phrases` blocks, body statements — and any other
   * declaration kind is a compile error, one per offending category.
   * (Imports are legal: the compile host splices them before analysis;
   * an unresolved survivor already errors in collect().)
   */
  private checkGrammarFileMode(): void {
    for (const decl of this.ast.declarations) {
      if (decl.kind === 'define-action') {
        const offend = (what: string, span: Span) =>
          this.diagnostics.error(
            'analysis.grammar-file-behavior',
            `A grammar file carries grammar only — ${what} belongs to the action's implementation, not this file.`, // ADR-269
            span,
          );
        // ADR-378 D5: the gate is a story-tier instrument; the standard
        // grammar registers none.
        if (decl.condition) offend('a `while` condition on the head', decl.span);
        if (decl.onClauses.length > 0) offend('a clause', decl.onClauses[0].span);
        if (decl.defaultResponses.length > 0) offend('a `default responses` block', decl.defaultResponses[0].span);
        if (decl.topics.length > 0) offend('an `about` row', decl.topics[0].span);
        if (decl.scores.length > 0) offend('a `score` line', decl.scores[0].span);
        if (decl.phrases) offend('a `phrases` block', decl.phrases.span);
        if (decl.body.length > 0) offend('a body statement', decl.body[0].span);
      } else if (decl.kind !== 'import') {
        this.diagnostics.error(
          'analysis.grammar-file-declaration',
          `\`${decl.kind}\` is not legal in a grammar file — a grammar file carries only \`define action\` grammar.`, // ADR-269
          decl.span,
        );
      }
    }
  }

  private collect(): void {
    // Story header: declared phases + story-owned scores (ratchet D2/D12).
    if (this.ast.header) {
      this.storyGroups = this.collectStateGroups(this.ast.header.stateGroups, 'the story', false);
      this.storyStates = wordsOf(this.storyGroups);
      for (const s of this.ast.header.scores) this.collectScore(s.name, s.worth, s.span, null);
      // Header `on every turn` clause bodies host inline phrase prose like
      // every other body context (platform-issue-sweep Phase 8 #14): story-
      // owned, so ownerless/bare-key scope — the same registration the five
      // pre-existing contexts use.
      for (const clause of this.ast.header.onClauses) this.collectInlineTexts(clause.body);
      for (const clause of this.ast.header.timerClauses) this.collectInlineTexts(clause.body);
      // `use phrasebook` lines (ADR-250 D2/D3) — header position puts every
      // used book ahead of body-declared books in the arbitration order.
      for (const use of this.ast.header.usePhrasebooks) this.collectUsePhrasebook(use);
    }

    for (const decl of this.ast.declarations) {
      if (decl.kind === 'create') this.collectEntity(decl);
      else if (decl.kind === 'define-condition') {
        this.conditionNames.add(decl.name);
        this.openConditions.set(decl.name, conditionReferencesIt(decl.condition));
      }
      else if (decl.kind === 'define-counter') {
        // ADR-264: register the story-global counter name; duplicate is an error.
        if (this.registerUnique('counter', decl.name, decl.span, 'analysis.duplicate-counter')) {
          this.storyCounterNames.add(decl.name);
        }
      }
      else if (decl.kind === 'define-phrases') this.collectPhrasesBlock(decl);
      else if (decl.kind === 'define-phrase') this.collectPhraseDecl(decl);
      else if (decl.kind === 'define-phrasebook') this.collectPhrasebook(decl);
      else if (decl.kind === 'override-message') this.collectOverrideMessage(decl);
      else if (decl.kind === 'override-messages') this.collectOverrideMessages(decl);
      else if (decl.kind === 'import') {
        // The compile host resolves imports before analysis (splicing the
        // fragment's declarations at this position); one surviving here means
        // no resolver ran — direct parse/analyze callers included.
        this.diagnostics.error(
          'analysis.import-unresolved',
          `\`import "${decl.path}"\` was not resolved — compile with an \`importResolver\` host hook.`,
          decl.span,
        );
      }
      else if (decl.kind === 'define-asset') {
        // ADR-216: declared media assets — DATA references, one namespace.
        if (this.registerUnique('asset', decl.name, decl.span, 'analysis.duplicate-asset')) {
          this.assets.set(decl.name, { kind: decl.assetKind, path: decl.path, span: decl.span });
        }
      }
      else if (decl.kind === 'define-family-channel') {
        // ADR-241 D2: named family channels, per-family namespace — each
        // family is its own row in the table, so an ambient bed and an image
        // layer may share a name.
        const family = this.familyChannels[decl.family];
        const familyNs: UniqueNamespace = decl.family === 'ambient' ? 'ambient bed' : 'image layer';
        if (this.registerUnique(familyNs, decl.name, decl.span, 'analysis.duplicate-channel')) {
          family.set(decl.name, decl.span);
        }
      }
      else if (decl.kind === 'define-pronouns') {
        // ADR-242 D7: one namespace beside the standard four — shadowing a
        // standard word and redefining a set are each errors, never a merge.
        if (PRONOUN_WORDS.has(decl.name)) {
          this.diagnostics.error(
            'analysis.pronoun-set-shadows',
            `\`${decl.name}\` is a standard pronoun set — \`define pronouns\` names a new set; pick another name.`,
            decl.span,
          );
        } else if (this.registerUnique('pronoun set', decl.name, decl.span, 'analysis.duplicate-pronoun-set')) {
          this.pronounSetDecls.set(decl.name, decl);
        }
      }
      else if (decl.kind === 'define-fact') {
        // ADR-310 D14: fact names are unique; the value sets build after
        // symbol collection (values may name entities).
        this.registerUnique('fact', factIdOf(decl.name.words), decl.span, 'analysis.duplicate-fact');
        this.factDecls.push(decl);
      }
      else if (decl.kind === 'define-temperament') {
        // ADR-318 D3: temperament names are unique; force words resolve
        // here — the vocabulary is closed, no entity resolution needed.
        if (this.registerUnique('temperament', decl.name, decl.span, 'analysis.duplicate-temperament')) {
          const pairs = this.resolveForcePairs(decl.pairs, decl.name);
          this.temperamentDefs.set(decl.name, { name: decl.name, pairs, span: decl.span });
        }
      }
      else if (decl.kind === 'define-code') {
        // ADR-318 D4: code names are unique; the lines resolve after
        // symbol collection (scopes may name entities) — buildCodes.
        this.registerUnique('code', decl.name, decl.span, 'analysis.duplicate-code');
        this.codeDecls.push(decl);
      }
      else if (decl.kind === 'define-witnessed-topic') {
        // ADR-318 D12a: resolution needs the entity table — buildWitnessedTopics.
        this.witnessedTopicDecls.push(decl);
      }
      else if (decl.kind === 'define-mood') {
        // ADR-310 D5 (Option 2): a custom mood joins the same compile-time
        // vocabulary checks as platform words. The anchor must be a
        // PLATFORM mood — chained custom anchors would make placement a
        // scavenger hunt.
        if (CHARACTER_MANIFEST.moods.includes(decl.name)) {
          this.diagnostics.error(
            'analysis.mood-shadows-platform',
            `\`${decl.name}\` is a platform mood — \`define mood\` names a new word; pick another name.`,
            decl.span,
          );
        } else if (this.registerUnique('mood', decl.name, decl.span, 'analysis.duplicate-mood-word')) {
          if (!CHARACTER_MANIFEST.moods.includes(decl.like.word)) {
            this.diagnostics.error(
              'analysis.unknown-mood-word',
              `\`${decl.like.word}\` is not a platform mood — the anchor must be one of: ${CHARACTER_MANIFEST.moods.join(', ')}.`,
              decl.like.span,
            );
          } else if (decl.but && !CHARACTER_MANIFEST.moodModifiers.includes(decl.but.word)) {
            this.diagnostics.error(
              'analysis.unknown-mood-modifier',
              `\`${decl.but.word}\` is not a mood modifier — ${CHARACTER_MANIFEST.moodModifiers.join(', ')}.`,
              decl.but.span,
            );
          } else {
            this.customMoods.set(decl.name, decl);
          }
        }
      }
      else if (decl.kind === 'define-chapters') {
        // ADR-330 D1: one block per story; built in buildChapters after timers.
        if (this.chapterDecls.length > 0) {
          this.diagnostics.error('analysis.duplicate-chapters', 'This story already has a `define chapters` block — one block declares every chapter.', decl.span);
        } else {
          this.chapterDecls.push(decl);
        }
      }
      else if (decl.kind === 'define-browser-classes') {
        this.collectBrowserClasses(decl);
      }
      else if (decl.kind === 'define-personality') {
        // ADR-310 D5: a custom personality adjective. Platform personality
        // words, intensity words, and trait vocabulary all shadow it dead,
        // so each is refused by name.
        if (CHARACTER_MANIFEST.personality.includes(decl.name)) {
          this.diagnostics.error(
            'analysis.personality-shadows-platform',
            `\`${decl.name}\` is a platform personality word — \`define personality\` names a new word; pick another name.`,
            decl.span,
          );
        } else if (CHARACTER_MANIFEST.intensities.includes(decl.name)) {
          this.diagnostics.error(
            'analysis.personality-shadows-platform',
            `\`${decl.name}\` is an intensity word — it cannot also be a personality adjective.`,
            decl.span,
          );
        } else if (TRAIT_ADJECTIVES.has(decl.name) || manifestForAdjective(decl.name)) {
          this.diagnostics.error(
            'analysis.personality-shadows-trait',
            `\`${decl.name}\` is a trait adjective — it would compose as the trait, never as personality; pick another name.`,
            decl.span,
          );
        } else if (this.registerUnique('personality adjective', decl.name, decl.span, 'analysis.duplicate-personality-word')) {
          this.customPersonalities.set(decl.name, decl);
        }
      }
      else if (decl.kind === 'define-trait') {
        // ADR-289 D5: one of the two constructs the hand-rolled gates missed
        // — a second `define trait guard` used to compile, the later block
        // silently winning wherever the two disagreed.
        this.registerUnique('trait', decl.name, decl.span, 'analysis.duplicate-trait');
        this.traitNameFields.set(decl.name.toLowerCase(), decl.data.filter((f) => f.type === 'entity').map((f) => f.name));
        this.traitFieldNames.set(decl.name.toLowerCase(), new Set(decl.data.map((f) => f.name.join(' ').toLowerCase())));
        this.traitNames.add(decl.name);
        for (const field of decl.data) {
          // Trait data fields resolve in value positions — the reserved-
          // name gate covers them like entity names (E3/P3).
          if (field.name.join(' ').toLowerCase() === 'match') {
            this.diagnostics.error('analysis.reserved-name', RESERVED_MATCH_MESSAGE, field.span);
          }
        }
        if (decl.stateGroups.length) {
          this.traitGroups.set(decl.name, this.collectStateGroups(decl.stateGroups, `trait \`${decl.name}\``, true));
          for (const line of decl.stateGroups) {
            const field = line.name && decl.data.find((f) => f.name.join(' ').toLowerCase() === line.name!.name);
            if (field) this.reportGroupNameTaken(line.name!, `trait \`${decl.name}\``, 'a field');
          }
        }
        for (const s of decl.scores) this.collectScore(s.name, s.worth, s.span, `trait.${decl.name}`);
        this.withTextScope(() => this.traitScope(decl), () => {
          if (decl.phrases) this.collectPhrasesBlock(decl.phrases);
          for (const clause of decl.onClauses) this.collectInlineTexts(clause.body);
        });
      }
      else if (decl.kind === 'define-action') {
        // ADR-289 D5: the other missed construct — a second `define action
        // petting` used to overwrite the first's slots silently.
        this.registerUnique('action', decl.name, decl.span, 'analysis.duplicate-action');
        const slots = new Set<string>();
        for (const pattern of decl.patterns) {
          for (const part of pattern.parts) {
            if (part.kind !== 'slot') continue;
            // Grammar slots resolve in value positions — same reserved-
            // name gate as entity names (E3/P3).
            if (part.word.toLowerCase() === 'match') {
              this.diagnostics.error('analysis.reserved-name', RESERVED_MATCH_MESSAGE, part.span);
            }
            slots.add(part.word);
          }
        }
        this.actionSlots.set(decl.name, slots);
        for (const s of decl.scores) this.collectScore(s.name, s.worth, s.span, `action.${decl.name}`);
        if (decl.phrases) this.collectPhrasesBlock(decl.phrases);
        this.collectInlineTexts(decl.body);
        for (const clause of decl.onClauses) this.collectInlineTexts(clause.body);
        for (const response of decl.defaultResponses) {
          if (!response.inlineText) continue;
          this.registerPhrase(DEFAULT_LOCALE, defaultResponseKey(decl.name, response.case), {
            strategy: null,
            variants: [this.variantOf(response.inlineText, true)],
            span: response.inlineText.span,
          });
        }
      }
      else if (decl.kind === 'define-sequence') {
        for (const step of decl.steps) this.collectInlineTexts(step.body);
      }
      else if (decl.kind === 'define-machine') {
        // Machine state bodies (`on enter` / `on exit`) host inline phrase
        // prose like every other body context (platform-issue-sweep Phase 8
        // #14) — ownerless/bare-key scope, matching the header clauses.
        const machineName = decl.name.join(' ');
        this.machineStates.set(nameWithoutArticle(decl.name), { name: machineName, states: decl.states.map((s) => s.name) });
        for (const state of decl.states) {
          this.collectInlineTexts(state.onEnter);
          this.collectInlineTexts(state.onExit);
        }
      }
    }

    // Trait-declared states reach every composer (ratchet D8): each trait's
    // groups join the composing entity's own, in composition order. Each
    // stays a fact of its own (ADR-423 change 13), so two groups may share a
    // word, and may not share a name.
    for (const e of this.entities) {
      for (const comp of e.decl.compositions) {
        if (comp.article) continue; // kind noun, not a trait
        const traitName = comp.words.join(' ').toLowerCase();
        for (const group of this.traitGroups.get(traitName) ?? []) {
          const same = group.name === null ? undefined : groupNamed(e.groups, group.name);
          if (same?.trait === traitName) continue; // the trait is composed twice
          if (same) {
            const from = same.trait === undefined ? 'its own block' : `\`${same.trait}\``;
            this.diagnostics.error(
              'analysis.state-group-collision',
              `\`${group.name} states\` reaches ${e.nameLower} from both ${from} and \`${traitName}\`. Give one of them another name.`,
              comp.span,
            );
            continue;
          }
          e.groups.push({ ...group, trait: traitName });
        }
      }
      e.states = wordsOf(e.groups);
      const unnamed = e.groups.length > 1 ? e.decl.stateGroups.find((line) => line.name === null) : undefined;
      if (unnamed && e.decl.stateGroups.length === 1) {
        const trait = e.groups.find((group) => group.trait !== undefined)!.trait!;
        this.diagnostics.error(
          'analysis.states-unnamed',
          `${e.nameLower} composes \`${trait}\`, which has states of its own, so this line needs a name: \`<name> states: ${unnamed.states.map((s) => s.name).join(', ')}\`.`,
          unnamed.span,
        );
      }
      for (const group of e.groups) {
        if (group.name === null) continue;
        const name = group.name;
        const what = this.entityCounterNames.get(e.id)?.has(name)
          ? 'a counter'
          : [...this.traitFieldNames].some(([trait, fields]) => trait !== group.trait && fields.has(name) && hasAdjectiveDecl(e.decl, trait))
            ? 'a field of a trait'
            : null;
        if (what === null) continue;
        const line = e.decl.stateGroups.find((l) => l.name?.name === name);
        this.reportGroupNameTaken(line?.name ?? { name, span: e.decl.name.span }, e.nameLower, what);
      }
    }

    // A thing that composes a platform state trait may not also declare one
    // of that trait's words as a state, its own or a composed trait's: the
    // declared state would answer `is <word>` in place of the trait, and
    // `change` to the pair's other word would leave the two disagreeing
    // (GH #707; the one-word case of ratchet D9 ring 2).
    for (const e of this.entities) {
      for (const { pair, trait } of PLATFORM_STATE_PAIRS) {
        if (!this.carriesPlatformTrait(e, trait)) continue;
        const word = pair.find((w) => e.states.includes(w));
        if (word === undefined) continue;
        const at = e.decl.stateGroups.flatMap((line) => line.states).find((st) => st.name === word)?.span ?? e.decl.name.span;
        this.diagnostics.error(
          'analysis.shadow-state',
          `\`${word}\` is a word of \`${trait}\`, which ${e.nameLower} carries — a state of that name would answer \`is ${word}\` in place of the trait. Rename the state, or read and change the trait's own (\`is ${word}\`, \`change … to ${word}\`).`,
          at,
        );
      }
    }

    // Cross-trait visibility (D8): inside a trait's clauses, `it` may
    // reference any state on any composer's full merged set — `restless`
    // reads feedable's `hungry` without declaring it.
    for (const [t, own] of this.traitGroups) this.traitVisibleGroups.set(t, [...own]);
    for (const e of this.entities) {
      for (const comp of e.decl.compositions) {
        if (comp.article) continue;
        const t = comp.words.join(' ').toLowerCase();
        if (!this.traitNames.has(t)) continue;
        let vis = this.traitVisibleGroups.get(t);
        if (!vis) {
          vis = [];
          this.traitVisibleGroups.set(t, vis);
        }
        for (const g of e.groups) if (!vis.some((v) => v.name === g.name && wordsOf([v]).join() === wordsOf([g]).join())) vis.push(g);
      }
    }

    // Derived phrase keys: entity descriptions and per-entity overrides.
    for (const e of this.entities) {
      // What the thing's own texts name is read as a line in its block would be.
      this.textScope = () => entityScope(e);
      // ADR-360 D8: the rooms of a group share one description key, so the
      // group's text is registered once, by its first room.
      const keys = this.descriptionKeysOf(e);
      const registersProse = (this.groupOrigins.get(e.decl)?.index ?? 0) === 0;
      if (e.decl.description && registersProse) {
        this.descriptionKeys.add(keys.description);
        this.registerPhrase(DEFAULT_LOCALE, keys.description, {
          strategy: null,
          variants: [this.variantOf(e.decl.description)],
          span: e.decl.description.span,
        });
      }
      if (e.decl.initialDescription && registersProse) {
        // Z1: the `first time` prose — first-visit description, its own key.
        this.descriptionKeys.add(keys.initialDescription);
        this.registerPhrase(DEFAULT_LOCALE, keys.initialDescription, {
          strategy: null,
          variants: [this.variantOf(e.decl.initialDescription)],
          span: e.decl.initialDescription.span,
        });
      }
      this.checkOwnTexts(e);
      const written = new Map<string, number>();
      // ADR-349 D15: `room name` arms repeat under the same numbered-key
      // convention `detail` uses, and are gated as an ordered SET — at most one
      // unconditional arm, and nothing may follow it, because an arm after the
      // unconditional one can never be reached. Only the block kinds that
      // contribute to a heading may carry one: a room and an enterable
      // enclosure (ADR-360 D6 — a region contributes no heading). A group's
      // arms are copied under each created room's own keys (ADR-360 D8).
      let roomNameOwnerReported = false;
      const canCarryRoomName = isKindDecl(e.decl, 'room') || hasAdjectiveDecl(e.decl, 'enterable');
      for (const override of e.decl.phraseOverrides) {
        // Beside a plain description it is refused above, and would only be a second text under one key.
        if (override.key === 'description' && e.decl.description) continue;
        const isDetail = override.key === 'detail';
        const isRoomName = override.key === 'room-name';
        // A thing's text may be written once for each situation (ADR-423
        // change 18): later blocks get suffixed keys in the order written.
        const repeatIndex = (written.get(override.key) ?? 0) + 1;
        written.set(override.key, repeatIndex);
        const key =
          repeatIndex > 1 ? `${e.id}.${override.key}.${repeatIndex}` : `${e.id}.${override.key}`;

        if (isRoomName && !canCarryRoomName && !roomNameOwnerReported) {
          roomNameOwnerReported = true;
          this.diagnostics.error(
            'analysis.room-name-owner',
            '`room name` belongs on a room, in a `rooms` group, or on an `enterable` thing — nothing else contributes to a location heading. A region has no heading of its own: give the heading to its rooms.',
            override.span,
          );
        }
        if (isRoomName && (override.variants.length > 1 || override.strategy)) {
          // The projection takes one arm's prose per turn; variety across turns
          // is what the `while` arms are for.
          this.diagnostics.error(
            'analysis.room-name-variants',
            '`room name` is one text per arm — write another `room name while …:` arm instead of `or`-separated variants.',
            override.span,
          );
        }

        if (isDetail && !override.condition) {
          this.diagnostics.error(
            'analysis.detail-unconditional',
            '`phrase detail` needs a `while <condition>` — unconditional detail belongs in the description (Z3b).',
            override.span,
          );
        }
        if (override.key === 'description') {
          this.descriptionKeys.add(key);
          if (override.variants.length > 1 || override.strategy) {
            this.diagnostics.error(
              'analysis.description-variants',
              'A description is one text. Write another `phrase description while <condition>:`, or put the part that changes in a phrase and name it in the text, `{weather}`.',
              override.span,
            );
          }
        }
        if (isDetail && (override.variants.length > 1 || override.strategy)) {
          this.diagnostics.error(
            'analysis.detail-variants',
            '`phrase detail` is one gated text per block — write another `phrase detail while …:` block for variety (Z3b).',
            override.span,
          );
        }
        // A block named in Chord's own words (`detail`, `present`, `room
        // name`, …) is not a phrase the author named (ADR-415 D1).
        const authored = !isDetail && !isRoomName && !RESERVED_CHANNEL_KEYS.has(override.key);
        this.registerPhrase(DEFAULT_LOCALE, key, {
          strategy: (override.strategy as IRPhrase['strategy']) ?? null,
          variants: override.variants.map((v) => this.variantOf(v, authored)),
          ...(authored
            ? { name: override.key, nameSpan: override.nameSpan, thing: e.id, written: 'thing-block' as const }
            : {}),
          span: override.span,
        });
        // GH #359: the `while` gate resolves in pass 2 (`resolveOverrideGates`),
        // after `buildTimers` — a timer possessive (`the player's
        // pole-destruction has started`) is unknown in pass 1, exactly as a
        // `define phrase … while` gate already defers for late-declared
        // entities.
        if (override.condition) {
          this.deferredOverrideGates.push({ key, condition: override.condition, owner: e });
        }
      }
      // Entity-owned clauses register their inline phrases under the
      // owner-derived key (phrase-override mechanism) — four owners each
      // declaring `phrase confession` must not collide (Phase C P3).
      for (const clause of e.decl.onClauses) this.collectInlineTexts(clause.body, e.id);
      // Event clause bodies (ADR-325 D3e/D3h) are owner-scoped the same way.
      for (const clause of e.decl.timerClauses) this.collectInlineTexts(clause.body, e.id);
      for (const clause of e.decl.moveClauses) this.collectInlineTexts(clause.body, e.id);
      if (e.decl.noAnswer) this.collectInlineTexts(e.decl.noAnswer.body, e.id);
    }
    this.textScope = () => STORY_SCOPE;

    // Topic-table row bodies are entity-owned (ADR-239): their inline
    // phrases register owner-scoped like clause bodies. Owner resolution
    // here is silent — an unresolved owner is pass 2's error (applyTopics).
    for (const decl of this.ast.declarations) {
      if (decl.kind !== 'define-topics') continue;
      const owner = this.findEntitySilent(decl.owner);
      if (!owner) continue;
      for (const row of decl.rows) this.collectInlineTexts(row.body, owner.id);
    }

    // Greeting-row bodies are entity-owned the same way (ADR-320 D4), and
    // manner beats mint owner-scoped phrase keys deterministically from
    // declaration order (`manner-<row>-<beat>`) so compiles stay
    // byte-identical (ADR-320 D5); pass 2 (applyManner) re-derives the
    // same keys for the IR rows.
    for (const decl of this.ast.declarations) {
      if (decl.kind === 'define-greetings') {
        const owner = this.findEntitySilent(decl.owner);
        if (!owner) continue;
        for (const row of decl.rows) this.collectInlineTexts(row.body, owner.id);
      } else if (decl.kind === 'define-exchange' || decl.kind === 'define-initiative') {
        // Exchange and initiative row bodies are entity-owned the same
        // way (ADR-320 D4/D7): inline phrases register owner-scoped.
        const owner = this.findEntitySilent(decl.owner);
        if (!owner) continue;
        for (const row of decl.rows) this.collectInlineTexts(row.body, owner.id);
      } else if (decl.kind === 'define-conversation') {
        // Thread bodies are entity-owned the same way (ADR-320 D14):
        // beats, transition rows, and the conclusion alike.
        const owner = this.findEntitySilent(decl.owner);
        if (!owner) continue;
        for (const beat of decl.beats) this.collectInlineTexts(beat.body, owner.id);
        for (const body of [decl.onParting, decl.onResuming, decl.onRefusing, decl.conclusion]) {
          if (body) this.collectInlineTexts(body, owner.id);
        }
      } else if (decl.kind === 'define-manner') {
        const owner = this.findEntitySilent(decl.owner);
        if (!owner) continue;
        decl.rows.forEach((row, r) => {
          row.lines.forEach((mline, b) => {
            if (mline.kind !== 'beat') return;
            this.registerPhrase(DEFAULT_LOCALE, `${owner.id}.manner-${r}-${b}`, {
              strategy: null,
              variants: [{ text: mline.text, markers: [] }],
              span: mline.span,
            });
          });
        });
      }
    }
  }

  /**
   * Resolve a name to an entity symbol with resolveEntityId's exact
   * precedence (exact name → alias → unique in-order subset) but NO
   * diagnostics — for pass-1 uses where pass 2 will report the miss.
   */
  private findEntitySilent(ref: NameRef): EntitySymbol | null {
    const lower = ref.words.join(' ').toLowerCase();
    const exact = this.entities.filter((e) => e.nameLower === lower);
    if (exact.length === 1) return exact[0];
    const byAlias = this.entities.filter((e) => e.aka.includes(lower));
    if (byAlias.length === 1) return byAlias[0];
    const refWords = ref.words.map((w) => w.toLowerCase());
    const subset = this.entities.filter((e) => isInOrderSubset(refWords, e.nameWords));
    if (subset.length === 1) return subset[0];
    return null;
  }

  /**
   * Declare-and-emit sugar (§2.6): a `phrase <key>` statement carrying an
   * indented prose block registers the key at load — collected in pass 1 so
   * pass 2's phrase-coverage gate sees it. Inside an entity-owned clause the
   * key registers owner-scoped (`<entity-id>.<key>`, the phrase-override
   * mechanism) so per-owner keys don't collide; ownerless scopes (traits,
   * actions, sequences) keep the bare key.
   */
  private collectInlineTexts(body: Statement[], ownerId: string | null = null): void {
    for (const stmt of body) {
      switch (stmt.kind) {
        case 'phrase':
          if (stmt.inlineText) {
            this.registerPhrase(DEFAULT_LOCALE, ownerId ? `${ownerId}.${stmt.phraseKey}` : stmt.phraseKey, {
              strategy: null,
              variants: [this.variantOf(stmt.inlineText, true)],
              name: stmt.phraseKey,
              nameSpan: stmt.nameSpan,
              ...(ownerId ? { thing: ownerId } : {}),
              written: 'inline',
              span: stmt.inlineText.span,
            });
          }
          break;
        case 'kill':
          // ADR-325 D3i: the inline death text registers under a
          // synthesized key (bare — death text is one-shot, never
          // overridden per owner) that the lowering step also derives.
          if (stmt.inlineText) {
            this.registerPhrase(DEFAULT_LOCALE, inlineKillKey(stmt), {
              strategy: null,
              variants: [this.variantOf(stmt.inlineText)],
              span: stmt.inlineText.span,
            });
          }
          break;
        case 'select-on':
          for (const arm of stmt.arms) this.collectInlineTexts(arm.body, ownerId);
          break;
        case 'select-strategy':
          for (const alt of stmt.alternatives) this.collectInlineTexts(alt, ownerId);
          break;
        case 'ordinal':
          this.collectInlineTexts(stmt.body, ownerId);
          break;
        case 'each':
          this.collectInlineTexts(stmt.body, ownerId);
          break;
        // Every other kind carries no inline text and no nested body. Listed
        // so that a new kind is a compile error here until this collector has
        // decided whether it registers text.
        case 'refuse':
        case 'emit':
        case 'media':
        case 'set':
        case 'change':
        case 'change-player':
        case 'change-mood':
        case 'make-feeling':
        case 'lose-face':
        case 'move':
        case 'wear':
        case 'take-off':
        case 'know':
        case 'remember':
        case 'forget':
        case 'set-remembering':
        case 'act':
        case 'remove':
        case 'award':
        case 'raise':
        case 'lower':
        case 'timer-verb':
        case 'send':
        case 'win':
        case 'lose':
        case 'then-open':
        case 'deflect':
        case 'leave':
        case 'hold-tongue':
          break;
        default: {
          const unhandled: never = stmt;
          throw new Error(`Unhandled statement kind: ${(unhandled as { kind: string }).kind}`);
        }
      }
    }
  }

  // ------------------------------------------------- state-set gates (D9)

  /**
   * The three-ring boolean-state gate (decision 8, ratchet D9) — pattern
   * detection over every declared state set (story, trait, entity). Ring 1:
   * literal booleans. Ring 2: a set reproducing a platform-owned pair.
   * Ring 3: a state named as the negation of a sibling.
   */
  private checkStateSet(states: StateName[], ownerDesc: string): void {
    const names = states.map((s) => s.name);
    for (const s of states) {
      if (s.name.toLowerCase() === STATES_MODIFIER_WORD) {
        // `states: still, tolling, reversible` is the modifier written in
        // the list, where it would be a third state (GH #709).
        const others = names.filter((n) => n.toLowerCase() !== STATES_MODIFIER_WORD);
        const corrected = others.length ? others.join(', ') : '<first>, <second>';
        this.diagnostics.error(
          'analysis.reversible-state',
          `\`${STATES_MODIFIER_WORD}\` is the word that permits back-transitions, not a state of ${ownerDesc} — it goes before the colon: \`states, ${STATES_MODIFIER_WORD}: ${corrected}\`.`,
          s.span,
        );
      }
      if (BOOLEAN_STATE_WORDS.has(s.name)) {
        this.diagnostics.error(
          'analysis.boolean-state',
          `\`${s.name}\` is a boolean literal, not a state — booleans are not part of Chord at any scope. Name what ${ownerDesc} IS in that condition.`, // given 8
          s.span,
        );
      }
    }
    for (const { pair, trait } of PLATFORM_STATE_PAIRS) {
      if (names.includes(pair[0]) && names.includes(pair[1])) {
        const at = states.find((s) => s.name === pair[1]) ?? states[0];
        this.diagnostics.error(
          'analysis.shadow-state',
          `\`${pair[0]}\`/\`${pair[1]}\` reproduces a platform-owned pair — compose \`${trait}\` and read the state live (\`is ${pair[0]}\`) instead of storing it.`,
          at.span,
        );
      }
    }
  }

  /**
   * The groups one owner's `states` lines declare (ADR-423 change 13). One
   * line needs no name; two or more each need one, and a trait's always does.
   *
   * @param lines the owner's `states` lines
   * @param ownerDesc how a message names the owner
   * @param alwaysNamed true for a trait
   * @returns the groups, in order, those with a repeated name left out
   */
  private collectStateGroups(lines: readonly StatesLine[], ownerDesc: string, alwaysNamed: boolean): IRStateGroup[] {
    const groups: IRStateGroup[] = [];
    for (const line of lines) {
      const words = line.states.map((s) => s.name);
      this.checkStateSet(line.states, ownerDesc);
      if (line.name === null && (alwaysNamed || lines.length > 1)) {
        this.diagnostics.error(
          'analysis.states-unnamed',
          `${alwaysNamed ? `A trait's \`states\` line always has a name` : `Each \`states\` line of ${ownerDesc} is a fact of its own, and with two or more each needs a name`}: \`<name> states${line.reversible ? ', reversible' : ''}: ${words.join(', ')}\`.`,
          line.span,
        );
      }
      if (line.name !== null) {
        if (RESERVED_GROUP_NAMES.has(line.name.name)) this.reportGroupNameTaken(line.name, ownerDesc, 'a word of the platform');
        if (groupNamed(groups, line.name.name)) {
          this.diagnostics.error('analysis.state-group-collision', `${ownerDesc} already has \`${line.name.name} states\`. Give this line another name.`, line.name.span);
          continue;
        }
      }
      groups.push({ name: line.name?.name ?? null, states: [...new Set(words)], reversible: line.reversible });
    }
    return groups;
  }

  /** A group whose name already reads something else on its owner. */
  private reportGroupNameTaken(name: { name: string; span: Span }, ownerDesc: string, what: string): void {
    this.diagnostics.error('analysis.state-group-name', `\`${name.name}\` is already ${what} of ${ownerDesc}, so \`'s ${name.name}\` would not say which is meant. Give the \`states\` line another name.`, name.span);
  }

  /**
   * The group a state word belongs to on one owner. Reports
   * `analysis.undeclared-state` when no group has the word,
   * `analysis.unknown-state-group` when the named group does not exist, and
   * `analysis.ambiguous-state` when the bare word is in two groups.
   *
   * @param ownerDesc how a message names the owner
   * @param groups the owner's groups
   * @param named the group the author wrote, or null for the bare word
   * @param state the state word
   * @param span where it is written
   * @returns the group, or undefined after an error
   */
  private resolveGroup(ownerDesc: string, groups: readonly IRStateGroup[], named: string | null, state: string, span: Span): IRStateGroup | undefined {
    if (named !== null) {
      const group = groupNamed(groups, named);
      if (!group) {
        const names = groups.flatMap((g) => (g.name === null ? [] : [g.name]));
        this.diagnostics.error('analysis.unknown-state-group', `${ownerDesc} has no \`${named} states\` line${this.suggestText(named, names)}.`, span);
        return undefined;
      }
      if (group.states.includes(state)) return group;
      this.diagnostics.error('analysis.undeclared-state', `\`${state}\` is not a state of ${ownerDesc}'s ${named}${this.suggestText(state, group.states)}.`, span);
      return undefined;
    }
    const holding = groupsHolding(groups, state);
    if (holding.length === 1) return holding[0];
    if (holding.length === 0) {
      this.diagnostics.error('analysis.undeclared-state', `\`${state}\` is not a declared state of ${ownerDesc}${this.suggestText(state, wordsOf(groups))}.`, span);
      return undefined;
    }
    this.reportAmbiguousState(ownerDesc, holding, state, span);
    return undefined;
  }

  /** A bare state word that two groups of one owner have. */
  private reportAmbiguousState(ownerDesc: string, holding: readonly IRStateGroup[], state: string, span: Span): void {
    const forms = holding.map((g) => `\`${ownerDesc}'s ${g.name ?? '<name>'}\``).join(' or ');
    this.diagnostics.error('analysis.ambiguous-state', `\`${state}\` is a state in more than one group of ${ownerDesc}. Say which: ${forms}.`, span);
  }

  /**
   * A name written as `<owner>'s <group>` or `its <group>`, in the places
   * that take a name and not a value (`change …`, `… becomes`). A thing
   * whose own name has an `'s` in it is that thing.
   *
   * @param ref the name as written
   * @param scope the scope it stands in, whose fields are names and not groups
   * @returns the owner and the group, or null when it is a plain name
   */
  private splitGroupRef(ref: NameRef, scope?: Scope): { owner: NameRef; group: string } | null {
    if (ref.words.length < 2) return null;
    const lower = ref.words.join(' ').toLowerCase();
    if (this.entities.some((e) => e.nameLower === lower || e.aka.includes(lower))) return null;
    const group = ref.words[ref.words.length - 1].toLowerCase();
    const before = ref.words.slice(0, -1);
    // `its gate`, where the trait has a field that holds a thing, is that thing.
    if (scope?.fields?.has(ref.words[ref.words.length - 1])) return null;
    if (before.length === 1 && before[0].toLowerCase() === 'its') return { owner: { ...ref, article: null, words: ['it'] }, group };
    const possessive = /^(.*)'s$/.exec(before[before.length - 1]) ?? /^(.*s)'$/.exec(before[before.length - 1]);
    if (!possessive) return null;
    const owner = { ...ref, words: [...before.slice(0, -1), possessive[1]] };
    // `the clerk's hat`, short for the clerk's felt hat, is that thing, unless the clerk has a group of the name.
    const ownerSym = this.findEntitySilent(owner);
    if (!(ownerSym && groupNamed(ownerSym.groups, group)) && this.findEntitySilent(ref)) return null;
    return { owner, group };
  }

  /**
   * D4 forward-march, statically provable half: a `change` targeting the
   * INITIAL state of a non-reversible set can never be a forward move.
   * (The runtime enforces full ordering; this is the load-time gate.)
   * Reports `analysis.irreversible-state`, spelling the whole corrected
   * `states` line: "add `, reversible`" read literally declares a state
   * named `reversible` (GH #709).
   *
   * @param info the group the state belongs to
   * @param on the composer the set is on, when a trait body's `it` reached it
   * @returns whether the change was refused
   */
  private checkChangeLegality(
    info: IRStateGroup,
    state: string,
    span: Span,
    on?: { name: string; viaTrait: string | undefined },
  ): boolean {
    if (info.reversible || info.states.length === 0 || info.states[0] !== state) return false;
    const where = on ? ` on ${on.name}${on.viaTrait ? ` (it composes \`${on.viaTrait}\`)` : ''}` : '';
    this.diagnostics.error(
      'analysis.irreversible-state',
      `\`${state}\` is the initial state of a forward-only set${where} — \`change\` cannot go back. Declare the set as \`${info.name === null ? '' : `${info.name} `}states, reversible: ${info.states.join(', ')}\` to permit back-transitions.`,
      span,
    );
    return true;
  }

  /**
   * Whether a thing carries a platform state trait: composed by word, or
   * `openable` by being a door, which is openable by construction.
   */
  private carriesPlatformTrait(e: EntitySymbol, trait: string): boolean {
    return hasAdjectiveDecl(e.decl, trait) || (trait === 'openable' && isKindDecl(e.decl, 'door'));
  }

  /** Every thing that composes the story trait `traitName`. */
  private composersOf(traitName: string): EntitySymbol[] {
    return this.entities.filter((e) => hasAdjectiveDecl(e.decl, traitName));
  }

  /**
   * `change <thing> to <platform state word>` writes the paired trait's
   * field, so each thing it writes on must carry that trait.
   * Reports `analysis.change-state-pairing` for the first that does not.
   *
   * @param targets the things that do not declare the word as a state
   * @param viaTrait the story trait whose body says `it`, when that is how they are reached
   */
  private checkChangePairing(targets: EntitySymbol[], viaTrait: string | undefined, state: string, pairedTrait: string, span: Span): void {
    const missing = targets.find((e) => !this.carriesPlatformTrait(e, pairedTrait));
    if (!missing) return;
    const via = viaTrait ? ` (it composes \`${viaTrait}\`)` : '';
    this.diagnostics.error(
      'analysis.change-state-pairing',
      `\`change\` to \`${state}\` requires \`${pairedTrait}\` composed on ${missing.nameLower}${via}, or \`${state}\` on its \`states:\` line.`,
      span,
    );
  }

  private collectEntity(decl: CreateDecl): void {
    const nameWords = decl.name.words;
    const id = entityIdOf(nameWords);
    // `match` is a reserved value-position name (David, 2026-07-12 —
    // each package P3): it is the `each`-block binder (`the match`, E3),
    // resolved before entity lookup exactly as `it` is. Multi-word names
    // containing the word stay legal.
    if (id === 'match') {
      this.diagnostics.error('analysis.reserved-name', RESERVED_MATCH_MESSAGE, decl.name.span);
      return;
    }
    for (const alias of decl.aka) {
      if (alias.toLowerCase() === 'match') {
        this.diagnostics.error('analysis.reserved-name', RESERVED_MATCH_MESSAGE, decl.name.span);
      }
    }
    // Keyed on the LOWERCASED name, matching the `id` derivation this gate
    // used to test directly (`nameWords.join('-').toLowerCase()`) — `Hall`
    // and `hall` are one entity, and keying on the display form would have
    // quietly let the second one through.
    if (!this.registerUnique('entity', nameWords.join(' ').toLowerCase(), decl.name.span, 'analysis.duplicate-entity')) {
      return;
    }
    const groups = this.collectStateGroups(decl.stateGroups, nameWords.join(' ').toLowerCase(), false);
    // ADR-374 D8 (GH #537): `<thing> is dark` reads room darkness, so a
    // declared state named `dark` off a room could never be read.
    const isRoomDecl = isKindDecl(decl, 'room');
    const darkState = isRoomDecl ? undefined : decl.stateGroups.flatMap((line) => line.states).find((st) => st.name === 'dark');
    if (darkState) {
      this.diagnostics.error(
        'analysis.dark-state-reserved',
        `\`dark\` is the platform's word for a room without light — \`${nameWords.join(' ')} is dark\` would read that, never this state. A thing that gives light is not dark by declaration: compose \`light-source\` (with \`switchable\` for one that switches on and off) and test \`is lit\`. For anything else, name the state for what it is.`,
        darkState.span,
      );
    }
    const sym: EntitySymbol = {
      id,
      nameLower: nameWords.join(' ').toLowerCase(),
      nameWords: nameWords.map((w) => w.toLowerCase()),
      aka: decl.aka.map((a) => a.toLowerCase()),
      groups,
      states: wordsOf(groups),
      decl,
    };
    this.entities.push(sym);
    this.byId.set(id, sym);
    for (const s of decl.scores) this.collectScore(s.name, s.worth, s.span, id);
    // ADR-264: register per-entity counter names under this entity's id.
    if (decl.counters.length > 0) {
      const names = this.entityCounterNames.get(id) ?? new Set<string>();
      for (const c of decl.counters) {
        if (names.has(c.name)) {
          this.diagnostics.error('analysis.duplicate-counter', `Entity \`${nameWords.join(' ')}\` already has a counter named \`${c.name}\`.`, c.span);
        } else {
          names.add(c.name);
        }
      }
      this.entityCounterNames.set(id, names);
    }
  }

  /**
   * Build the `use scoring` rank ladder (ADR-261 D2/D5).
   *
   * Rungs may be written in any order and are sorted ascending here, so the
   * loader and the ledger both receive a sorted ladder. Three gates:
   *
   * - **duplicate threshold** — silently keeping one rung would make the
   *   resolved rank depend on array order (ADR-260 D2);
   * - **duplicate id** — two names that kebab-case alike collide in
   *   `if.event.band_crossed`'s payload, which is keyed on the id;
   * - **rung above max** — an unreachable rank. This check is sound for
   *   Chord *specifically* because Chord has no statement that changes
   *   maxScore at runtime, so the sum of declared `worth` is the whole
   *   ceiling. A TypeScript story calling `setMaxScore` mid-game (as dungeo
   *   does) has no compile step and is unaffected, by design.
   */
  private buildRanks(): IRRankDef[] {
    const declared = this.ast.header?.ranks ?? [];
    if (declared.length === 0) return [];

    // A trait's score is earned once by each thing that carries the trait.
    const earners = (name: string) => {
      const trait = name.match(/^trait\.(.+)\.[^.]+$/)?.[1];
      return trait === undefined ? 1 : this.entities.filter((entity) => entity.decl.compositions.some((one) => one.words.join(' ') === trait)).length;
    };
    const maxScore = this.scoreDecls.reduce((sum, s) => sum + s.worth * earners(s.name), 0);
    const byThreshold = new Map<number, string>();
    const byId = new Map<string, string>();
    const ranks: IRRankDef[] = [];

    for (const rung of declared) {
      const id = kebabId(rung.name);
      if (!id) {
        this.diagnostics.error(
          'analysis.rank-id-empty',
          `Rank name "${rung.name}" yields no id — a rank name needs at least one letter or digit.`,
          rung.span,
        );
        continue;
      }
      const clashingThreshold = byThreshold.get(rung.threshold);
      if (clashingThreshold !== undefined) {
        this.diagnostics.error(
          'analysis.duplicate-rank-threshold',
          `Two rungs share the threshold ${rung.threshold} ("${clashingThreshold}" and "${rung.name}") — which rank applies would depend on source order.`,
          rung.span,
        );
        continue;
      }
      const clashingId = byId.get(id);
      if (clashingId !== undefined) {
        this.diagnostics.error(
          'analysis.duplicate-rank-id',
          `Rank names "${clashingId}" and "${rung.name}" both reduce to the id \`${id}\` — a promotion event could not tell them apart.`,
          rung.span,
        );
        continue;
      }
      if (maxScore > 0 && rung.threshold > maxScore) {
        this.diagnostics.error(
          'analysis.rank-above-max',
          `Rank "${rung.name}" sits at ${rung.threshold}, above the ${maxScore} points this story declares — no player could reach it.`,
          rung.span,
        );
        continue;
      }
      if (rung.phraseKey !== undefined) this.requirePhrase(rung.phraseKey, rung.nameSpan!);
      byThreshold.set(rung.threshold, rung.name);
      byId.set(id, rung.name);
      ranks.push({
        id,
        name: rung.name,
        threshold: rung.threshold,
        ...(rung.phraseKey !== undefined ? { phraseKey: rung.phraseKey } : {}),
        span: rung.span,
      });
    }

    return ranks.sort((a, b) => a.threshold - b.threshold);
  }

  /**
   * Lower the `use hunger` body (ADR-263 D1): dedup band thresholds, sort
   * ascending. `grows`/`fatal` pass through for the loader's daemon and
   * death-trigger lowering.
   */
  private buildHunger(): IRHungerDef | undefined {
    const decl = this.ast.header?.hunger;
    if (!decl) return undefined;

    const seen = new Set<number>();
    const seenBands = new Set<string>();
    const rungs: IRMeterRung[] = [];
    for (const rung of decl.rungs) {
      if (!rung.band) {
        this.diagnostics.error('analysis.meter-band-empty', 'A hunger band needs a name.', rung.span);
        continue;
      }
      if (seen.has(rung.threshold)) {
        this.diagnostics.error(
          'analysis.duplicate-hunger-threshold',
          `Two hunger bands share threshold ${rung.threshold} — the resolved band would depend on order.`,
          rung.span,
        );
        continue;
      }
      // ADR-289 D8 L7: the band name is its IDENTITY downstream — it becomes
      // BandRung.id, which the crossing watcher and the narrator both key on.
      // Two rungs sharing a name make "which band am I in" unanswerable, and
      // the threshold gate above never saw it because the thresholds differ.
      if (seenBands.has(rung.band)) {
        this.diagnostics.error(
          'analysis.duplicate-hunger-band',
          `Two hunger bands are both named \`${rung.band}\` — the band id is what the narrator and the \`band_crossed\` event carry, so it must name one band.`,
          rung.span,
        );
        continue;
      }
      // ADR-289 D8 L7: `fatal at N` kills at severity N, and the daemon runs
      // ahead of the narrator — so a band ABOVE that threshold is a rung the
      // meter can never reach. A band exactly AT `fatal` is the dying band and
      // stays legal.
      if (decl.fatal !== undefined && rung.threshold > decl.fatal) {
        this.diagnostics.error(
          'analysis.hunger-band-above-fatal',
          `Band \`${rung.band}\` sits at ${rung.threshold}, above \`fatal at ${decl.fatal}\` — the player dies before the meter reaches it, so it can never narrate.`,
          rung.span,
        );
        continue;
      }
      if (rung.phraseKey !== undefined) this.requirePhrase(rung.phraseKey, rung.nameSpan!);
      seen.add(rung.threshold);
      seenBands.add(rung.band);
      rungs.push({
        id: rung.band,
        threshold: rung.threshold,
        ...(rung.phraseKey !== undefined ? { phraseKey: rung.phraseKey } : {}),
        span: rung.span,
      });
    }
    rungs.sort((a, b) => a.threshold - b.threshold);
    return {
      ...(decl.grows !== undefined ? { grows: decl.grows } : {}),
      ...(decl.fatal !== undefined ? { fatal: decl.fatal } : {}),
      rungs,
      span: decl.span,
    };
  }

  /**
   * Resolve a counter's `starts`/bounds (ADR-264 D1): default `starts` 0,
   * validate a non-empty range (lo ≤ hi), and clamp the initial value into the
   * declared bounds so the seeded value is always valid.
   */
  private resolveCounter(name: string, starts: number | null, lo: number | null, hi: number | null, span: Span): { starts: number; lo: number | null; hi: number | null } {
    if (lo !== null && hi !== null && lo > hi) {
      this.diagnostics.error(
        'analysis.counter-bounds',
        `Counter "${name}" has an empty range: lower bound ${lo} exceeds upper bound ${hi}.`,
        span,
      );
    }
    let s = starts ?? 0;
    if (lo !== null && s < lo) s = lo;
    if (hi !== null && s > hi) s = hi;
    return { starts: s, lo, hi };
  }

  /** Lower a story-global `define counter` (ADR-264 D1). */
  private buildCounterDef(decl: DefineCounter): IRCounterDef {
    const { starts, lo, hi } = this.resolveCounter(decl.name, decl.starts, decl.lo, decl.hi, decl.span);
    return { name: decl.name, starts, lo, hi, span: decl.span };
  }

  /** Lower a per-entity `counter` line (ADR-264 D1). */
  private buildCounterDecl(decl: CounterDecl): IRCounterDecl {
    const { starts, lo, hi } = this.resolveCounter(decl.name, decl.starts, decl.lo, decl.hi, decl.span);
    return { name: decl.name, starts, lo, hi, span: decl.span };
  }

  /** Register an owner-attached score (ratchet D12) under its qualified id. */
  private collectScore(name: string, worth: number, span: Span, ownerKey: string | null): void {
    const qualified = ownerKey ? `${ownerKey}.${name}` : name;
    if (this.scoreNames.has(qualified)) {
      this.diagnostics.error('analysis.duplicate-score', `Score \`${name}\` is declared twice on this owner.`, span);
      return;
    }
    this.scoreNames.set(qualified, worth);
    this.scoreDecls.push({ name: qualified, worth, span });
  }

  private collectPhrasesBlock(decl: DefinePhrases): void {
    for (const entry of decl.entries) {
      this.registerPhrase(decl.locale, entry.key, {
        strategy: null,
        variants: [this.variantOf(entry.value, true)],
        name: entry.key,
        nameSpan: entry.nameSpan,
        written: 'entry',
        span: entry.span,
      });
    }
  }

  private collectPhraseDecl(decl: DefinePhrase): void {
    const phrase: IRPhrase = {
      strategy: (decl.strategy as IRPhrase['strategy']) ?? null,
      ...(decl.verbatim ? { verbatim: true } : {}),
      variants: decl.variants.map((v) => this.variantOf(v, true)),
      name: decl.key,
      nameSpan: decl.nameSpan,
      written: 'block',
      span: decl.span,
    };
    this.registerPhrase(DEFAULT_LOCALE, decl.key, phrase);
    // ADR-318 D9: the claims tag resolves after the fact table builds
    // (values may name entities) — resolveClaims stamps the phrase.
    if (decl.claims) this.pendingClaims.push({ claims: decl.claims, phrase });
  }

  /** ADR-255: `override message <alias>` — full phrase body under an ACL alias. */
  private collectOverrideMessage(decl: OverrideMessage): void {
    this.registerMessageOverride(DEFAULT_LOCALE, decl.alias, decl.span, {
      strategy: (decl.strategy as IRPhrase['strategy']) ?? null,
      ...(decl.verbatim ? { verbatim: true } : {}),
      variants: decl.variants.map((v) => this.variantOf(v, true)),
      span: decl.span,
    });
    this.checkOverrideTexts(decl);
  }

  /**
   * ADR-422 D11: an override's text keeps its message's contract. Each problem
   * is reported on the marker at fault, or on the text when no marker is. A
   * name no message has and an unused locale are reported where they are read.
   */
  private checkOverrideTexts(decl: OverrideMessage | OverrideMessages): void {
    const found = checkOverrides(decl, DEFAULT_LOCALE, this.overrideCheck.contracts);
    this.overrideCheck.overrides?.push(...found);
    for (const { code, severity, message, span } of found.flatMap((override) => override.problems)) {
      if (code === 'unknown-message' || code === 'locale-unused') continue;
      if (severity === 'error') this.diagnostics.error(`analysis.message-${code}`, message, span);
      else this.diagnostics.warning(`analysis.message-${code}`, message, span);
    }
  }

  /** ADR-255: `override messages <locale>` — flat `alias: text` entries. */
  private collectOverrideMessages(decl: OverrideMessages): void {
    if (decl.locale !== DEFAULT_LOCALE) {
      this.diagnostics.warning(
        'analysis.message-locale-unused',
        unusedLocaleText(DEFAULT_LOCALE, decl.locale),
        decl.span,
      );
    }
    for (const entry of decl.entries) {
      this.registerMessageOverride(decl.locale, entry.key, entry.span, {
        strategy: null,
        variants: [this.variantOf(entry.value, true)],
        span: entry.span,
      });
    }
    this.checkOverrideTexts(decl);
  }

  /**
   * ADR-255 D4: register a message override, gating the alias against the
   * ACL catalog (`analysis.unknown-message-alias`, mirroring `unknown-channel`)
   * and rejecting a duplicate. The alias — never a dotted platform id — is
   * resolved to `if.action.*` loader-side (Interface Contract 3).
   */
  private registerMessageOverride(locale: string, alias: string, span: Span, phrase: IRPhrase): void {
    if (!alias) return; // header parse error already reported
    if (!MESSAGE_OVERRIDE_ALIASES.has(alias)) {
      this.diagnostics.error(
        'analysis.unknown-message-alias',
        unknownMessageText(alias),
        span,
      );
      return;
    }
    let table = this.messageOverrides.get(locale);
    if (!table) {
      table = new Map();
      this.messageOverrides.set(locale, table);
    }
    if (table.has(alias)) {
      this.diagnostics.error('analysis.duplicate-message-override', `Message override \`${alias}\` is declared twice in ${locale}.`, span);
      return;
    }
    table.set(alias, phrase);
  }

  /**
   * The parsed markers of each variant this analyzer built, with their
   * places. Kept beside the IR and not in it: a compiled variant carries each
   * marker's text only, and a check that reports a marker needs its line.
   */
  private readonly variantMarkers = new WeakMap<object, TextMarker[]>();

  /** @param named true for a text of a phrase the author named (ADR-415 D1) or of an override (ADR-422 D4), which carries its span */
  private variantOf(value: TextValue, named = false): { text: string; markers: string[]; span?: Span } {
    const variant = {
      text: value.text,
      markers: value.markers.map((m) => m.content),
      ...(named ? { span: value.span } : {}),
    };
    this.variantMarkers.set(variant, value.markers);
    this.variantScopes.set(variant, this.textScope);
    return variant;
  }

  /** Whose text is being collected, so that a value it names is resolved as a line there would be. Read late, once every table is built. */
  private textScope: () => Scope = () => STORY_SCOPE;
  private readonly variantScopes = new WeakMap<object, () => Scope>();

  /** Collect texts that belong to one block. */
  private withTextScope(scope: () => Scope, collect: () => void): void {
    const outer = this.textScope;
    this.textScope = scope;
    try {
      collect();
    } finally {
      this.textScope = outer;
    }
  }

  /** What each `phrase` and `refuse` line passes, by the phrase it says. */
  private readonly passedTo = new Map<string, PhrasePass[]>();

  /**
   * Find the values every text names (ADR-423 change 17). Runs once every
   * statement is lowered, because a name in braces may be one a line passes.
   */
  private resolveTextValues(): void {
    let count = 0;
    const read = (key: string, phrase: IRPhrase): void => {
      if (phrase.verbatim) return;
      const passes = this.passedTo.get(key) ?? [];
      const needed = new Set<string>();
      for (const variant of phrase.variants) {
        const scope = this.variantScopes.get(variant)?.() ?? STORY_SCOPE;
        const values: IRTextValue[] = [];
        for (const marker of this.variantMarkers.get(variant) ?? []) {
          if (values.some((value) => value.marker === marker.content)) continue;
          const found = this.valueOfMarker(marker, passes, scope);
          if (!found) continue;
          if (found.source.kind === 'passed') needed.add(found.source.name);
          values.push({ marker: marker.content, param: `value-${++count}`, ...found });
        }
        if (values.length > 0) variant.values = values;
      }
      this.checkTraitTextUse(key, phrase, passes);
      for (const pass of passes) {
        const missing = [...needed].filter((name) => !pass.names.has(name));
        if (missing.length === 0) continue;
        this.diagnostics.error(
          'analysis.value-not-passed',
          `The text of \`${phrase.name ?? key}\` needs ${missing.map((name) => `\`{${name}}\``).join(' and ')}, and this line does not pass ${missing.length > 1 ? 'them' : 'it'}. Add \`${missing.map((name) => `${name} = <value>`).join(' and ')}\` to its \`with\`.`,
          pass.span,
        );
      }
    };
    for (const [key, phrase] of this.phrases.get(DEFAULT_LOCALE) ?? []) read(key, phrase);
    // An override prints what its message is given, and nothing else.
    for (const [locale, table] of this.messageOverrides) {
      if (locale !== DEFAULT_LOCALE) continue;
      for (const [alias, phrase] of table) {
        const given = this.overrideCheck.contracts?.contracts[alias] ?? MESSAGE_CONTRACTS[alias] ?? {};
        for (const marker of phrase.variants.flatMap((variant) => this.variantMarkers.get(variant) ?? [])) {
          const word = marker.content.replace(/^number:/, '').split(' ')[0];
          if (word in given || !this.storyCounterNames.has(word)) continue;
          this.diagnostics.error(
            'analysis.override-value',
            `\`{${marker.content}}\` is a value of the story, and \`${alias}\` prints only what the platform gives it. Answer the act with a clause of your own, and name the value in its phrase.`,
            markerNameSpan(marker),
          );
        }
      }
    }
    this.checkWrittenNumbers();
    for (const book of this.phrasebookDecls) for (const [key, phrase] of Object.entries(book.entries ?? {})) read(key, phrase);
  }

  /**
   * A trait's text may name its carrier's own fields, so only a line about a
   * carrier can say it.
   */
  private checkTraitTextUse(key: string, phrase: IRPhrase, passes: readonly PhrasePass[]): void {
    const trait = phrase.variants.map((variant) => this.variantScopes.get(variant)?.().traitName).find((name) => name !== undefined);
    const asks = phrase.variants.some((variant) => variant.values?.some(({ source }) => source.kind === 'value' && JSON.stringify(source.value).includes('"kind":"it"')));
    if (!trait || !asks) return;
    for (const pass of passes) {
      if (pass.trait === trait) continue;
      const about = pass.trait ? this.composersOf(pass.trait) : pass.thing ? [pass.thing] : [];
      if (about.length > 0 && about.every((e) => hasAdjectiveDecl(e.decl, trait))) continue;
      this.diagnostics.error(
        'analysis.trait-text-elsewhere',
        `The text of \`${key}\` names something of whatever is \`${trait}\`, and this line is not about one. Say it in a clause of the trait, or of a thing that is \`${trait}\`.`,
        pass.span,
      );
    }
  }

  /** `{number:… words}` where the text goes out as plain characters, and nothing there can write a number in words. */
  private checkWrittenNumbers(): void {
    const table = this.phrases.get(DEFAULT_LOCALE);
    const plain = [
      ...this.entities.flatMap((e) => [...this.ownTextKeys(e.id, 'detail'), ...this.ownTextKeys(e.id, 'room-name')]),
      ...this.builtIR().entities.flatMap((e) => e.blockedExits.map((exit) => exit.phraseKey)),
    ];
    for (const key of new Set(plain)) {
      for (const variant of table?.get(key)?.variants ?? []) {
        for (const value of variant.values ?? []) {
          if (value.format !== 'words' && value.format !== 'ordinal') continue;
          const at = this.variantMarkers.get(variant)?.find((marker) => marker.content === value.marker);
          this.diagnostics.error(
            'analysis.number-words-here',
            `A number cannot be written in words in a \`detail\`, a \`room name\` or the line of a blocked way. Write \`{${value.marker.replace(/^number:/, '').replace(/ (words|ordinal)$/, '')}}\` for its digits.`,
            at ? markerNameSpan(at) : table!.get(key)!.span,
          );
        }
      }
    }
  }

  /** The value one marker names, or null when it is some other kind of marker. */
  private valueOfMarker(
    marker: TextMarker,
    passes: ReadonlyArray<{ names: ReadonlySet<string> }>,
    scope: Scope,
  ): Pick<IRTextValue, 'source' | 'format' | 'capitalize'> | null {
    const span = markerNameSpan(marker);
    let words = marker.content.trim().split(/\s+/);
    let format: IRTextValue['format'];
    if (words[0].startsWith('number:')) {
      words = [words[0].slice('number:'.length), ...words.slice(1)].filter((word) => word !== '');
      const last = words[words.length - 1];
      format = 'digits';
      if (words.length > 1 && (last === 'words' || last === 'ordinal' || last === 'digits')) {
        format = last;
        words = words.slice(0, -1);
      }
    }
    if (words.length === 0) return null;
    const shape = { ...(format ? { format } : {}), ...(/^[A-Z]/.test(words[0]) ? { capitalize: true } : {}) };
    const possessive = words.length > 1 && (words[0].toLowerCase() === 'its' || words.some((word) => /('s|s')$/.test(word)));
    if (possessive) {
      const value = this.possessiveOfMarker(words, span, scope);
      this.checkNumberValue(value, format, marker, span, scope);
      return { source: { kind: 'value', value }, ...shape };
    }
    if (words.length !== 1 || !PHRASE_NAME.test(words[0]) || words[0] === 'br') return null;
    const word = words[0];
    if (passes.some((pass) => pass.names.has(word))) return { source: { kind: 'passed', name: word }, ...shape };
    const value = this.bareValueOfMarker(word, span, scope);
    if (value === null) return null;
    if (this.phrases.get(DEFAULT_LOCALE)?.has(word)) {
      this.diagnostics.error('analysis.value-or-phrase', `\`{${word}}\` could be the value \`${word}\` or the phrase \`${word}\`. Give one of them another name.`, span);
    }
    this.checkNumberValue(value, format, marker, span, scope);
    return { source: { kind: 'value', value }, ...shape };
  }

  /** `the purse's pence`, `its stop`: the words of a marker read as a line would read them. */
  private possessiveOfMarker(words: string[], span: Span, scope: Scope): IRValue {
    let base: ValueExpr;
    let field: string[];
    if (words[0].toLowerCase() === 'its') {
      base = { kind: 'ref', ref: { kind: 'name', article: null, words: ['it'], span }, span };
      field = words.slice(1);
    } else {
      let at = -1;
      words.forEach((word, i) => { if (i < words.length - 1 && /('s|s')$/.test(word)) at = i; });
      const owner = words.slice(0, at + 1);
      owner[at] = owner[at].replace(/'s?$/, '');
      const article = /^(the|an?|some)$/i.test(owner[0]) && owner.length > 1 ? owner[0].toLowerCase() : null;
      base = { kind: 'ref', ref: { kind: 'name', article, words: article ? owner.slice(1) : owner, span }, span };
      field = words.slice(at + 1);
    }
    return this.resolveValue({ kind: 'possessive', base, field: field.map((word) => word.toLowerCase()), span }, scope);
  }

  /** One word in braces: in a trait, the carrier's own field or counter; anywhere, the story's counter. */
  private bareValueOfMarker(word: string, span: Span, scope: Scope): IRValue | null {
    if (scope.traitName && (scope.fields?.has(word) || this.carriersCounter(word, scope))) {
      return this.possessiveOfMarker(['its', word], span, scope);
    }
    return this.storyCounterNames.has(word) ? { kind: 'counter', name: word, owner: null } : null;
  }

  /** `{number:…}` of a word or a thing (fault 278), where the compiler can tell. */
  private checkNumberValue(value: IRValue, format: IRTextValue['format'], marker: TextMarker, span: Span, scope: Scope): void {
    if (!format) return;
    const field = value.kind === 'field' && value.base.kind === 'it' ? scope.fields?.get(value.field) : undefined;
    const word = value.kind === 'entity' || value.kind === 'state' || value.kind === 'machine' || value.kind === 'timer' || (field !== undefined && field.type !== 'number');
    if (!word) return;
    this.diagnostics.error('analysis.number-of-word', `\`{${marker.content}}\` is not a number. Leave out \`number:\` and it prints the word.`, span);
  }

  /** Whether the things that carry this trait have a counter of the name. */
  private carriersCounter(counter: string, scope: Scope): boolean {
    return scope.traitName !== undefined && this.composersOf(scope.traitName).some((e) => this.entityCounterNames.get(e.id)?.has(counter));
  }

  /** The markers of a text that name no value. */
  private otherMarkers(variant: IRPhraseVariant): string[] {
    const named = new Set(variant.values?.map((value) => value.marker));
    return variant.markers.filter((marker) => !named.has(marker));
  }

  /**
   * The one duplicate-declaration gate (ADR-289 D5): name → first span,
   * error on the second, citing where the first one is.
   *
   * @param namespace  which namespace the name lives in — namespaces are
   *                   independent, so an action and a trait may share a name
   * @param name       the declared name, already normalized by the caller
   * @param span       the span of THIS declaration, where the error lands
   * @param code       the diagnostic code, kept per-namespace so existing
   *                   codes (`analysis.duplicate-machine`, …) are unchanged
   * @returns true when the name is newly registered; false when it duplicates
   *          one already seen, so callers can skip building a second symbol
   */
  private registerUnique(namespace: UniqueNamespace, name: string, span: Span, code: string): boolean {
    const key = `${namespace}\u0000${name}`;
    const first = this.uniqueNames.get(key);
    if (first) {
      const article = /^[aeiou]/i.test(namespace) ? 'An' : 'A';
      this.diagnostics.error(code, `${article} ${namespace} named \`${name}\` is already declared at line ${first.line}.`, span);
      return false;
    }
    this.uniqueNames.set(key, span);
    return true;
  }

  /** Duplicate-name gate shared by `define phrasebook` and `use phrasebook`. */
  private registerPhrasebookName(name: string, span: Span): boolean {
    return this.registerUnique('phrasebook', name, span, 'analysis.duplicate-phrasebook');
  }

  /** Book coverage bookkeeping: key → covered by a default (always) book? */
  private recordBookKey(key: string, isAlways: boolean): void {
    this.bookKeys.set(key, (this.bookKeys.get(key) ?? false) || isAlways);
  }

  /** `use phrasebook <name> [while <cond>]` (ADR-250 D2/D3) — pass 1. */
  private collectUsePhrasebook(use: UsePhrasebookDecl): void {
    const manifest = PHRASEBOOK_REGISTRY.get(use.name);
    if (!manifest) {
      this.diagnostics.error(
        'analysis.unknown-phrasebook',
        `\`use phrasebook ${use.name}\` names no registered phrasebook${this.suggestText(use.name, [...PHRASEBOOK_REGISTRY.keys()])}.`,
        use.span,
      );
      return;
    }
    if (!this.registerPhrasebookName(use.name, use.span)) return;
    this.phrasebookDecls.push({ name: use.name, source: 'use', condition: use.condition, span: use.span });
    for (const key of manifest.keys) this.recordBookKey(key, use.condition === null);
  }

  /** `define phrasebook` (ADR-250 D1/D3) — pass 1: entry gates + coverage. */
  private collectPhrasebook(decl: DefinePhrasebook): void {
    if (!decl.name) return; // header parse error already reported
    if (!this.registerPhrasebookName(decl.name, decl.span)) return;
    const entries: Record<string, IRPhrase> = {};
    for (const entry of decl.entries) {
      if (entry.condition) {
        this.diagnostics.error(
          'analysis.phrasebook-entry-gate',
          `Entries carry no \`while\` — the book's own predicate is the gate. Move the condition to \`define phrasebook ${decl.name} while …\`, or split the entry into a second book.`,
          entry.span,
        );
      }
      if (entry.key.includes('.')) {
        this.diagnostics.error(
          'analysis.phrasebook-dotted-key',
          `\`${entry.key}\` is a platform message ID — phrasebooks voice the story's own keys. To override a platform message, use a story-level \`define phrase ${entry.key}\`.`,
          entry.span,
        );
        continue;
      }
      if (entry.key === 'br' || RESERVED_CHANNEL_KEYS.has(entry.key)) {
        this.diagnostics.error(
          'analysis.phrasebook-reserved-key',
          `\`${entry.key}\` is reserved — pick another entry key.`,
          entry.span,
        );
        continue;
      }
      if (entries[entry.key]) {
        this.diagnostics.error(
          'analysis.phrasebook-duplicate-key',
          `\`${entry.key}\` is declared twice in phrasebook \`${decl.name}\` — competing texts live in different books.`,
          entry.span,
        );
        continue;
      }
      entries[entry.key] = {
        strategy: (entry.strategy as IRPhrase['strategy']) ?? null,
        variants: entry.variants.map((v) => this.variantOf(v, true)),
        name: entry.key,
        nameSpan: entry.nameSpan,
        written: 'entry',
        span: entry.span,
      };
      this.recordBookKey(entry.key, decl.condition === null);
    }
    this.phrasebookDecls.push({ name: decl.name, source: 'define', condition: decl.condition, entries, span: decl.span });
  }

  /**
   * Pass 2 (GH #359): resolve every deferred entity override gate in its
   * owner's scope and attach it to the registered phrase entry. Runs after
   * `buildTimers`, so `<owner>'s <timer> has started` resolves as a timer
   * read here exactly as it does on a clause head.
   */
  /**
   * ADR-423 D2, change 18: a thing's texts of one name stand beside each
   * other, so each says when it applies. `detail` is not one of them: every
   * one that holds is printed, and its own check asks for the `while`.
   */
  private checkOwnTexts(e: EntitySymbol): void {
    const head = (key: string): string => (key === 'room-name' ? 'room name' : `phrase ${key}`);
    for (const override of e.decl.phraseOverrides) {
      if (override.key === 'detail' || override.condition) continue;
      if (!e.decl.phraseOverrides.some((other) => other !== override && other.key === override.key)) continue;
      this.diagnostics.error(
        'analysis.own-text-needs-while',
        `There is more than one \`${head(override.key)}\` here, so each says when it applies: \`${head(override.key)} while <condition>:\`. They are read from the top, and the first that holds is used.`,
        override.span,
      );
    }
    const described = e.decl.phraseOverrides.find((override) => override.key === 'description');
    if (described && e.decl.description) {
      this.diagnostics.error(
        'analysis.description-twice',
        'This has a description written as a plain paragraph, and that one stands alone. Put it in a `phrase description while <condition>:` of its own.',
        described.span,
      );
    }
  }

  private resolveOverrideGates(): void {
    const table = this.phrases.get(DEFAULT_LOCALE);
    for (const gate of this.deferredOverrideGates) {
      const entry = table?.get(gate.key);
      if (entry) entry.condition = this.resolveCondition(gate.condition, entityScope(gate.owner));
    }
  }

  private registerPhrase(locale: string, key: string, phrase: IRPhrase): void {
    if (key === 'br') {
      // `{br}` is the built-in hard-line-break marker (grammar log 2026-07-10).
      this.diagnostics.error('analysis.reserved-marker', '`br` is reserved for the built-in `{br}` line-break marker — pick another phrase name.', phrase.span);
      return;
    }
    if (RESERVED_CHANNEL_KEYS.has(key)) {
      // Z3/Z3b: channel keys are entity-owned surfaces — bare declarations
      // shadow the channel. (Owner-scoped `<id>.<key>` registrations are the
      // channels themselves and pass through here untouched.)
      this.diagnostics.error(
        'analysis.reserved-name',
        `\`${key}\` is a reserved channel key — author it as an entity \`phrase ${key}:\` block, never as a standalone phrase.`,
        phrase.span,
      );
      return;
    }
    let table = this.phrases.get(locale);
    if (!table) {
      table = new Map();
      this.phrases.set(locale, table);
    }
    if (table.has(key)) {
      this.diagnostics.error('analysis.duplicate-phrase', `Phrase \`${key}\` is declared twice in ${locale}.`, phrase.span);
      return;
    }
    table.set(key, phrase);
  }

  // ------------------------------------------------------------- entities

  /** See `EntityBuildContext.nameSettingsOf`. */
  private nameSettingsOf(word: string): readonly (readonly string[])[] {
    const declared = this.traitNameFields.get(word);
    if (declared) return declared;
    const takesOneThing = Object.values(STDLIB_MANIFEST.settingSchema[word] ?? {}).includes('entity-ref');
    return takesOneThing ? [[]] : [];
  }

  /**
   * ADR-310 D2: route a bare composition that reads as a personality
   * adjective into character data. Returns true when the composition was
   * consumed — as a personality entry or as its own diagnostic. Platform,
   * extension, and story-defined trait names keep their trait reading (an
   * author's `define trait honest` shadows the personality word); an
   * intensity-led pair (`very …`) is always a personality attempt, so its
   * unknown second word gets the D2 vocabulary diagnostic rather than the
   * generic unknown-trait error.
   */
  private routeCharacterComposition(
    comp: CompositionItem,
    isPerson: boolean,
    entityName: string,
    out: IRPersonalityEntry[],
  ): boolean {
    const words = comp.words.map((w) => w.toLowerCase());
    const name = words.join(' ');
    if (TRAIT_ADJECTIVES.has(name) || manifestForAdjective(name) || this.traitNames.has(name)) return false;

    let trait: string;
    let intensity: string | undefined;
    if (words.length === 1 && this.isPersonalityWord(words[0])) {
      trait = words[0];
    } else if (words.length === 2 && CHARACTER_MANIFEST.intensities.includes(words[0])) {
      if (!this.isPersonalityWord(words[1])) {
        this.diagnostics.error(
          'analysis.unknown-personality-word',
          `\`${words[1]}\` is not a personality word — the vocabulary: ${this.personalityVocabulary().join(', ')}.`,
          comp.span,
        );
        return true;
      }
      intensity = words[0];
      trait = words[1];
    } else {
      return false;
    }

    if (!isPerson) {
      this.diagnostics.error(
        'analysis.personality-person-only',
        `\`${name}\` is a personality adjective — it composes only on a person (\`a person, ${name}\`); \`${entityName}\` is not a person.`,
        comp.span,
      );
      return true;
    }
    if (comp.config.length > 0) {
      this.diagnostics.error(
        'analysis.personality-config',
        `A personality adjective takes no \`with\` fields — intensity is part of the word itself (\`very ${trait}\`).`,
        comp.span,
      );
      return true;
    }
    if (comp.condition) {
      this.diagnostics.error(
        'analysis.personality-conditional',
        `Personality is fixed at creation — \`${trait} while …\` is not supported (the transient thing is mood: \`change <person>'s mood to …\`).`,
        comp.span,
      );
      return true;
    }
    if (out.some((e) => e.trait === trait)) {
      this.diagnostics.error(
        'analysis.personality-duplicate',
        `\`${trait}\` is declared twice on this person.`,
        comp.span,
      );
      return true;
    }
    out.push({ trait, ...(intensity !== undefined ? { intensity } : {}), span: comp.span });
    return true;
  }

  /**
   * ADR-310 D16: stamp each phrasebook whose `while` gates on an entity's
   * interior state as character-scoped (the loader's specificity
   * arbitration reads the stamp — character-scoped beats story-scoped by
   * total override), and refuse the same-specificity tie: two
   * character-scoped books gating the same speaker can be active together,
   * which is exactly the silent wrong-voice pick D16 spends an error on.
   * Two `is`-predicates on the same subject with different mood (or
   * threat) words are provably exclusive — one mood at a time — and pass.
   */
  private stampPhrasebookSpecificity(books: IRPhrasebook[]): void {
    const subjectsOf = new Map<IRPhrasebook, Set<string>>();
    for (const book of books) {
      if (!book.condition) continue;
      const subjects = new Set<string>();
      this.collectInteriorSubjects(book.condition, subjects);
      if (subjects.size > 0) {
        book.specificity = 'character';
        subjectsOf.set(book, subjects);
      }
    }
    const stamped = books.filter((b) => subjectsOf.has(b));
    for (let i = 0; i < stamped.length; i++) {
      for (let j = i + 1; j < stamped.length; j++) {
        const shared = [...subjectsOf.get(stamped[i])!].filter((s) => subjectsOf.get(stamped[j])!.has(s));
        if (shared.length === 0) continue;
        if (this.exclusiveInteriorPair(stamped[i].condition!, stamped[j].condition!)) continue;
        this.diagnostics.error(
          'analysis.phrasebook-tie',
          `Phrasebooks \`${stamped[i].name}\` and \`${stamped[j].name}\` both gate on \`${shared[0]}\`'s interior state and could be active together — a same-specificity tie is ambiguous. Tighten one \`while\` so only one voice can hold.`,
          stamped[j].span,
        );
      }
    }
  }

  /** Collect the entity ids whose interior state a condition reads (D16 classification). */
  private collectInteriorSubjects(cond: IRCondition, out: Set<string>): void {
    const subjectId = (v: IRValue): string | null =>
      v.kind === 'entity' ? v.id : v.kind === 'player' ? 'player' : null;
    switch (cond.kind) {
      case 'and':
      case 'or':
        for (const o of cond.operands) this.collectInteriorSubjects(o, out);
        return;
      case 'not':
        this.collectInteriorSubjects(cond.operand, out);
        return;
      case 'feels':
      case 'knows-topic': {
        const id = subjectId(cond.subject);
        if (id !== null) out.add(id);
        return;
      }
      case 'predicate': {
        if (cond.pred !== 'is' || cond.object.kind !== 'symbol') return;
        const word = cond.object.name;
        if (!this.isMoodWord(word) && !CHARACTER_MANIFEST.threats.includes(word) && !CHARACTER_MANIFEST.pressureBands.includes(word)) return;
        const id = subjectId(cond.subject);
        if (id === null) return;
        // The entity's OWN declared state wins the word (resolveIsObject) —
        // a state test is not an interior-state gate.
        if (this.byId.get(id)?.states.includes(word)) return;
        out.add(id);
        return;
      }
      default:
        return;
    }
  }

  /**
   * True when two conditions are single bare `is`-predicates on the same
   * subject with different words of the SAME interior axis — one mood (or
   * threat) at a time, so both books can never be active together.
   */
  private exclusiveInteriorPair(a: IRCondition, b: IRCondition): boolean {
    const simple = (c: IRCondition) =>
      c.kind === 'predicate' && c.pred === 'is' && !c.negated && c.object.kind === 'symbol' ? c : null;
    const pa = simple(a);
    const pb = simple(b);
    if (!pa || !pb) return false;
    if (JSON.stringify(pa.subject) !== JSON.stringify(pb.subject)) return false;
    const axisOf = (w: string): string | null =>
      this.isMoodWord(w) ? 'mood' : CHARACTER_MANIFEST.threats.includes(w) ? 'threat' : CHARACTER_MANIFEST.pressureBands.includes(w) ? 'band' : null;
    const wa = (pa.object as { kind: 'symbol'; name: string }).name;
    const wb = (pb.object as { kind: 'symbol'; name: string }).name;
    const axisA = axisOf(wa);
    return axisA !== null && axisA === axisOf(wb) && wa !== wb;
  }

  /**
   * ADR-310 D9: a `resists` naming an influence nobody defines is a dead
   * line — refused, never a silent no-op. Runs after every entity is built
   * because the influencer may be declared after the resister.
   */
  private checkInfluenceReferences(ir: StoryIR): void {
    const names = new Set<string>();
    for (const e of ir.entities) for (const inf of e.character?.influences ?? []) names.add(inf.name);
    for (const e of ir.entities) {
      for (const r of e.character?.resists ?? []) {
        if (!names.has(r.influence)) {
          this.diagnostics.error(
            'analysis.unknown-influence',
            `No entity defines an influence named \`${r.influence}\`${this.suggestText(r.influence, [...names])}.`,
            r.span,
          );
        }
      }
    }
  }

  /** ADR-423 D12: feelings whose conditions ask about each other could not be worked out. */
  private checkFeelingCircles(ir: StoryIR): void {
    for (const { person, entry } of feelingsInCircles(ir, this.playableIds())) {
      const who = this.byId.get(person);
      this.diagnostics.error(
        'analysis.feeling-circle',
        `Whether ${who ? entityDisplayName(who) : person} has this feeling waits on a condition that asks, in the end, about this same feeling, so it could never be worked out. Ask about something else in its \`while\`.`,
        entry.span,
      );
    }
  }

  /**
   * ADR-318 D3: resolve `<force> over <force>` pairs against the closed
   * force vocabulary. A pair repeated in either order is refused — the
   * reverse would silently contradict the first, and D6 owns collisions
   * (principles resolve by `except` or paralysis, never by list order).
   */
  private resolveForcePairs(pairs: ForcePairDecl[], owner: string): Array<[string, string]> {
    const out: Array<[string, string]> = [];
    for (const p of pairs) {
      let ok = true;
      for (const side of [p.first, p.second]) {
        if (side.word === HONOR) {
          // The platform still has the force; Chord does not write it (ADR-423 change 36).
          this.diagnostics.error('analysis.removed-honor-force', removedFormMessage('analysis.removed-honor-force'), side.span);
          ok = false;
        } else if (!FORCE_WORDS.includes(side.word)) {
          this.diagnostics.error(
            'analysis.unknown-force',
            `\`${side.word}\` is not a force — ${FORCE_WORDS.join(', ')}${this.suggestText(side.word, [...FORCE_WORDS])}.`,
            side.span,
          );
          ok = false;
        }
      }
      if (!ok) continue;
      if (p.first.word === p.second.word) {
        this.diagnostics.error(
          'analysis.temperament-self-pair',
          `\`${p.first.word} over ${p.second.word}\` orders a force against itself.`,
          p.span,
        );
        continue;
      }
      const dup = out.find(([a, b]) => (a === p.first.word && b === p.second.word) || (a === p.second.word && b === p.first.word));
      if (dup) {
        this.diagnostics.error(
          'analysis.temperament-pair-duplicate',
          dup[0] === p.first.word
            ? `\`${owner}\` already orders \`${dup[0]} over ${dup[1]}\`.`
            : `\`${owner}\` already orders \`${dup[0]} over ${dup[1]}\` — the reverse contradicts it.`,
          p.span,
        );
        continue;
      }
      out.push([p.first.word, p.second.word]);
    }
    return out;
  }

  /** Third-person surface of an act-category verb (`lie` → `lies`, `trespass` → `trespasses`). */
  private inflect3sg(verb: string): string {
    return /(?:s|x|z|ch|sh)$/.test(verb) ? `${verb}es` : `${verb}s`;
  }

  /** The written surface of a manifest act category (`break a promise` → `breaks a promise`). */
  private categorySurface(category: string): string {
    const [verb, ...rest] = category.split(' ');
    return [this.inflect3sg(verb), ...rest].join(' ');
  }

  /**
   * ADR-318 D4: resolve one `never` line — longest-match the third-person
   * surface against the manifest's categories, the remainder is the scope
   * (legal only on `harms`/`abandons`), the comma slot the except clause.
   */
  private resolveNeverLine(n: NeverDecl): IRPrincipleEntry | null {
    let match: { category: string; length: number } | null = null;
    for (const category of CHARACTER_MANIFEST.actCategories) {
      const surface = this.categorySurface(category).split(' ');
      if (surface.length > n.words.length) continue;
      if (surface.every((w, i) => n.words[i].word === w)) {
        if (!match || surface.length > match.length) match = { category, length: surface.length };
      }
    }
    if (!match) {
      const vocab = CHARACTER_MANIFEST.actCategories.map((cat) => this.categorySurface(cat));
      this.diagnostics.error(
        'analysis.unknown-act-category',
        `\`${n.words.map((w) => w.word).join(' ')}\` is not an act category — the vocabulary: ${vocab.join(', ')}${this.suggestText(n.words[0].word, vocab)}.`,
        n.words[0].span,
      );
      return null;
    }
    const rest = n.words.slice(match.length);
    let scope: IRScopeRef | undefined;
    if (rest.length > 0) {
      if (match.category !== 'harm' && match.category !== 'abandon') {
        this.diagnostics.error(
          'analysis.principle-scope',
          `\`${this.categorySurface(match.category)}\` takes no scope — only \`harms\` and \`abandons\` are scoped.`, // ADR-318 D4
          rest[0].span,
        );
        return null;
      }
      const resolved = this.resolveRawScope(rest);
      if (resolved === null) return null;
      scope = resolved;
    }
    let except: IRPrincipleEntry['except'];
    if (n.except) {
      const s = this.resolveScopeRefDecl(n.except.scope);
      if (s === null) return null;
      except = { kind: 'object', scope: s };
    }
    return { category: match.category, ...(scope ? { scope } : {}), ...(except ? { except } : {}), span: n.span };
  }

  /** Resolve one obligation line (ADR-318 D4/D5). */
  private resolveObligationLine(o: ObligationLineDecl): IRObligationEntry {
    return { kind: 'answers honestly', span: o.span };
  }

  /** A parsed scope ref (ADR-310 D9/D10 grammar) — classifier by article, entity otherwise. */
  private resolveScopeRefDecl(s: ScopeRefDecl): IRScopeRef | null {
    if (s.kind === 'anyone') return { kind: 'anyone' };
    if (s.ref.article === 'a' || s.ref.article === 'an') {
      return { kind: 'classifier', value: s.ref.words.join(' ').toLowerCase() };
    }
    const id = this.resolveEntityId(s.ref);
    return id === null ? null : { kind: 'entity', value: id };
  }

  /** A scope from the raw tail words of a `never` line (same grammar as {@link resolveScopeRefDecl}). */
  private resolveRawScope(words: Array<{ word: string; span: Span }>): IRScopeRef | null {
    if (words.length === 1 && words[0].word === 'anyone') return { kind: 'anyone' };
    const first = words[0].word;
    if (first === 'a' || first === 'an') {
      if (words.length === 1) {
        this.diagnostics.error('analysis.principle-scope', 'Expected a kind after the article (e.g. `a servant`).', words[0].span);
        return null;
      }
      return { kind: 'classifier', value: words.slice(1).map((w) => w.word).join(' ') };
    }
    const article = first === 'the' ? 'the' : null;
    const nameWords = article ? words.slice(1) : words;
    if (nameWords.length === 0) {
      this.diagnostics.error('analysis.principle-scope', 'Expected a scope — `anyone`, a kind (`a servant`), or an entity (`the children`).', words[0].span);
      return null;
    }
    const ref: NameRef = { kind: 'name', article, words: nameWords.map((w) => w.word), span: words[0].span };
    const id = this.resolveEntityId(ref);
    return id === null ? null : { kind: 'entity', value: id };
  }

  /**
   * ADR-318 D4: resolve `define code` bundles after symbol collection
   * (scopes may name entities), once — the flatten into each `code <name>`
   * entity copies the resolved entries.
   */
  private buildCodes(): void {
    for (const decl of this.codeDecls) {
      const principles: IRPrincipleEntry[] = [];
      const obligations: IRObligationEntry[] = [];
      for (const n of decl.nevers) {
        const p = this.resolveNeverLine(n);
        if (p) principles.push(p);
      }
      for (const o of decl.obligations) {
        obligations.push(this.resolveObligationLine(o));
      }
      this.codes.set(decl.name, { principles, obligations });
    }
  }

  /**
   * ADR-318 D12a: resolve `define topic <actor> <act> as <alias>` lines.
   * The act is the longest word-suffix matching a detectable-act surface —
   * a face-act as spelled or an act category's third-person form; the
   * prefix must resolve to an entity. The namespace (actors × acts) is
   * closed, so total coverage is checkable here.
   */
  private buildWitnessedTopics(): void {
    const surfaces: Array<{ surface: string[]; act: string }> = [
      ...CHARACTER_MANIFEST.faceActs.map((f) => ({ surface: f.split(' '), act: f })),
      // `define topic Mr Sallow is caught lying as …`, as the line that makes it happen is written.
      ...CHARACTER_MANIFEST.faceActs.filter((f) => writtenFaceAct(f) !== f).map((f) => ({ surface: writtenFaceAct(f).split(' '), act: f })),
      ...CHARACTER_MANIFEST.actCategories.map((cat) => ({ surface: this.categorySurface(cat).split(' '), act: cat })),
    ];
    const seenAlias = new Set<string>();
    const seenPair = new Set<string>();
    for (const decl of this.witnessedTopicDecls) {
      let best: { surface: string[]; act: string } | null = null;
      for (const s of surfaces) {
        if (s.surface.length >= decl.words.length) continue; // the actor needs at least one word
        const tail = decl.words.slice(decl.words.length - s.surface.length);
        if (s.surface.every((w, i) => tail[i].word === w)) {
          if (!best || s.surface.length > best.surface.length) best = s;
        }
      }
      if (!best) {
        this.diagnostics.error(
          'analysis.unknown-witnessed-act',
          `\`${decl.words.map((w) => w.word).join(' ')}\` ends in no detectable act — the vocabulary: ${surfaces.map((s) => s.surface.join(' ')).join(', ')}.`,
          decl.span,
        );
        continue;
      }
      const actorWords = decl.words.slice(0, decl.words.length - best.surface.length);
      const first = actorWords[0].word;
      const article = first === 'the' || first === 'a' || first === 'an' ? first : null;
      const nameWords = article ? actorWords.slice(1) : actorWords;
      if (nameWords.length === 0) {
        this.diagnostics.error('analysis.unknown-witnessed-act', 'Expected an actor before the act (e.g. `define topic the Colonel backs down as …`).', decl.span);
        continue;
      }
      const ref: NameRef = { kind: 'name', article, words: nameWords.map((w) => w.word), span: actorWords[0].span };
      const actor = this.resolveEntityId(ref);
      if (actor === null) continue; // resolveEntityId already reported
      if (seenAlias.has(decl.alias)) {
        this.diagnostics.error('analysis.duplicate-witnessed-alias', `\`${decl.alias}\` already names a witnessed-act topic.`, decl.span);
        continue;
      }
      const pairKey = `${actor}\u0000${best.act}`;
      if (seenPair.has(pairKey)) {
        this.diagnostics.error('analysis.witnessed-duplicate', `\`${decl.words.map((w) => w.word).join(' ')}\` already has an alias — one per witnessed act.`, decl.span);
        continue;
      }
      seenAlias.add(decl.alias);
      seenPair.add(pairKey);
      this.witnessedTopics.push({ actor, act: best.act, alias: decl.alias, span: decl.span });
    }
  }

  /**
   * ADR-318 D9: resolve every `claims` tag against the built fact table —
   * a value outside the fact's declared set is the misspelled-assertion
   * error the tag exists to make impossible at runtime.
   */
  private resolveClaims(): void {
    for (const { claims, phrase } of this.pendingClaims) {
      const factId = factIdOf(claims.fact.words);
      const fact = this.factById.get(factId);
      if (!fact) {
        this.diagnostics.error(
          'analysis.unknown-fact',
          `No \`define fact\` named \`${claims.fact.words.join(' ')}\`${this.suggestText(factId, [...this.factById.keys()])}.`,
          claims.fact.span,
        );
        continue;
      }
      const value = this.canonicalFactValue(claims.value);
      if (value === null) continue; // canonicalFactValue already reported
      if (!fact.values.includes(value)) {
        this.diagnostics.error(
          'analysis.unknown-claim-value',
          `\`${claims.value.words.join(' ')}\` is not a declared value of \`${fact.name}\` — the set: ${fact.values.join(', ')}.`,
          claims.value.span,
        );
        continue;
      }
      phrase.claims = { factId, value };
    }
  }

  /**
   * ADR-310 D14: build the closed fact-value sets before entities compile.
   * Values canonicalize to entity IDs when they name an entity; a bare
   * unmatched word stays a literal (`nobody`); an article-led or
   * multi-word value naming no entity is the standard unknown-entity error.
   */
  private buildFacts(): void {
    for (const decl of this.factDecls) {
      const id = factIdOf(decl.name.words);
      const values: string[] = [];
      for (const v of decl.values) {
        const canonical = this.canonicalFactValue(v);
        if (canonical === null) continue;
        if (values.includes(canonical)) {
          this.diagnostics.error(
            'analysis.fact-value-duplicate',
            `\`${v.words.join(' ')}\` appears twice in \`${decl.name.words.join(' ')}\`'s value set.`,
            v.span,
          );
          continue;
        }
        values.push(canonical);
      }
      if (values.length === 0) {
        this.diagnostics.error(
          'analysis.fact-empty',
          `\`define fact ${decl.name.words.join(' ')}\` declares no values — the closed value set is what makes \`thinks\` checkable.`,
          decl.span,
        );
      }
      const def: IRFactDef = {
        id,
        name: decl.name.words.join(' '),
        article: decl.name.article,
        values,
        span: decl.span,
      };
      this.factDefs.push(def);
      this.factById.set(id, def);
    }
  }

  /** ADR-310 D5: platform mood words plus this story's `define mood` words. */
  private isMoodWord(word: string): boolean {
    return CHARACTER_MANIFEST.moods.includes(word) || this.customMoods.has(word);
  }

  /** The full mood vocabulary for messages and suggestions. */
  private moodVocabulary(): string[] {
    return [...CHARACTER_MANIFEST.moods, ...this.customMoods.keys()];
  }

  /** ADR-310 D5: platform personality words plus this story's `define personality` words. */
  private isPersonalityWord(word: string): boolean {
    return CHARACTER_MANIFEST.personality.includes(word) || this.customPersonalities.has(word);
  }

  /** The full personality vocabulary for messages and suggestions. */
  private personalityVocabulary(): string[] {
    return [...CHARACTER_MANIFEST.personality, ...this.customPersonalities.keys()];
  }

  /**
   * Canonicalize a fact value or `thinks` value (ADR-310 D14): the resolved
   * entity ID when the name matches an entity; a bare unmatched single word
   * stays the literal word; an article-led or multi-word miss reports the
   * standard unknown-entity error and returns null.
   */
  private canonicalFactValue(v: NameRef): string | null {
    const lower = v.words.join(' ').toLowerCase();
    const exact = this.entities.filter((e) => e.nameLower === lower);
    if (exact.length === 1) return exact[0].id;
    if (v.article === null && v.words.length === 1) return lower;
    return this.resolveEntityId(v);
  }

  /**
   * Classify the comma slots of a `knows` or `thinks` line or a `make … know`
   * statement (order-free): a source word, a
   * confidence word, at most one of each. Reports per-slot diagnostics;
   * `ok: false` means the line should not emit.
   */
  private classifyKnowledgeSlots(
    slots: Array<{ word: string; span: Span }>,
    construct: 'knows' | 'thinks' | 'know',
  ): { source?: string; confidence?: string; confided?: boolean; ok: boolean } {
    let source: string | undefined;
    let confidence: string | undefined;
    let confided: boolean | undefined;
    let ok = true;
    for (const slot of slots) {
      if (CHARACTER_MANIFEST.factSources.includes(slot.word)) {
        if (source !== undefined) {
          this.diagnostics.error(`analysis.${construct}-slot-duplicate`, `This \`${construct}\` line already has a source (\`${source}\`).`, slot.span);
          ok = false;
        } else {
          source = slot.word;
        }
      } else if (CHARACTER_MANIFEST.confidences.includes(slot.word)) {
        if (confidence !== undefined) {
          this.diagnostics.error(`analysis.${construct}-slot-duplicate`, `This \`${construct}\` line already has a confidence (\`${confidence}\`).`, slot.span);
          ok = false;
        } else {
          confidence = slot.word;
        }
      } else if (slot.word === 'confided' && construct === 'knows') {
        // ADR-318 D4: the received-in-confidence marker — what `never
        // betrays a confidence` binds on. `knows` lines only.
        if (confided !== undefined) {
          this.diagnostics.error(`analysis.${construct}-slot-duplicate`, `This \`${construct}\` line is already marked \`confided\`.`, slot.span);
          ok = false;
        } else {
          confided = true;
        }
      } else {
        this.diagnostics.error(
          `analysis.unknown-${construct}-slot`,
          `\`${slot.word}\` is not a \`${construct}\` slot — a source (${CHARACTER_MANIFEST.factSources.join(', ')}), a confidence (${CHARACTER_MANIFEST.confidences.join(', ')})${construct === 'knows' ? ', or `confided`' : ''}.`,
          slot.span,
        );
        ok = false;
      }
    }
    return { source, confidence, ...(confided !== undefined ? { confided } : {}), ok };
  }

  /**
   * ADR-310 D14's scope line: one level of belief, no theory of mind. A
   * topic or fact reference containing a mental verb is the attempt this
   * diagnostic exists to refuse — loudly, never an unimplemented feature
   * failing quietly.
   */
  private checkTheoryOfMind(ref: NameRef, construct: 'knows' | 'thinks'): boolean {
    const mental = ['thinks', 'believes', 'knows'];
    if (!ref.words.some((w) => mental.includes(w.toLowerCase()))) return false;
    this.diagnostics.error(
      'analysis.theory-of-mind',
      `One level of belief — a character cannot hold a model of another character's beliefs (\`${construct} ${ref.words.join(' ')} …\`).`,
      ref.span,
    );
    return true;
  }

  /**
   * Compile one `create` block: create its draft, run the entity line
   * builders in their declared order (each writes its slice and reports its
   * own gates), and assemble the wire entity from the draft.
   * @param decl the block
   * @returns the IR entity, `topics` left empty for `applyTopics`
   */
  private buildEntity(decl: CreateDecl): IREntity {
    const sym = this.byId.get(entityIdOf(decl.name.words));
    const draft = newEntityDraft(decl, sym ?? null, entityScope(sym ?? null));
    for (const builder of ENTITY_LINE_BUILDERS) builder.build(decl, draft, this.entityContext());
    return assembleEntity(draft);
  }

  /**
   * The surface the entity line builders resolve through — built once, every
   * member delegating to this analyzer (see `EntityBuildContext`).
   */
  private entityContext(): EntityBuildContext {
    if (this.entityBuildContext === null) {
      this.entityBuildContext = {
        diagnostics: this.diagnostics,
        usedExtensions: this.usedExtensions,
        pronounSetDecls: this.pronounSetDecls,
        byId: this.byId,
        factById: this.factById,
        temperamentDefs: this.temperamentDefs,
        codes: this.codes,
        groupOrigins: this.groupOrigins,
        singularPluralFacts: {
          formRules: STDLIB_MANIFEST.locales[DEFAULT_LOCALE].formRules,
          nameStopwords: STDLIB_MANIFEST.locales[DEFAULT_LOCALE].nameStopwords,
        },
        nameSettingsOf: (word) => this.nameSettingsOf(word),
        resolveEntityId: (ref) => this.resolveEntityId(ref),
        resolveEntityIdSilent: (ref) => this.findEntitySilent(ref)?.id ?? null,
        eventNamed: (ref) => this.eventNamed(ref),
        vehicles: this.vehicles,
        expanses: this.expanses,
        resolveCondition: (cond, scope) => this.resolveCondition(cond, scope),
        playableIds: () => this.playableIds(),
        checkSayList: (entries, speaker) => this.checkSayList(entries, speaker),
        suggestText: (input, candidates) => this.suggestText(input, candidates),
        requirePhrase: (key, nameSpan, thing) => this.requirePhrase(key, nameSpan, { thing }),
        routeCharacterComposition: (comp, isPerson, entityName, out) => this.routeCharacterComposition(comp, isPerson, entityName, out),
        isMoodWord: (word) => this.isMoodWord(word),
        moodVocabulary: () => this.moodVocabulary(),
        checkTheoryOfMind: (ref, construct) => this.checkTheoryOfMind(ref, construct),
        classifyKnowledgeSlots: (slots, construct) => this.classifyKnowledgeSlots(slots, construct),
        canonicalFactValue: (v) => this.canonicalFactValue(v),
        lowerPerformStep: (step) => this.lowerPerformStep(step),
        resolveGoalStatement: (stmt, scope, key) => this.resolveStatement(stmt, scope, key),
        resolveForcePairs: (pairs, owner) => this.resolveForcePairs(pairs, owner),
        categorySurface: (category) => this.categorySurface(category),
        resolveNeverLine: (n) => this.resolveNeverLine(n),
        resolveObligationLine: (o) => this.resolveObligationLine(o),
        resolveScopeRefDecl: (sr) => this.resolveScopeRefDecl(sr),
        buildLanding: (landing) => this.buildLanding(landing),
        descriptionKeysOf: (id, decl) => this.descriptionKeysOf({ id, decl }),
        buildCounterDecl: (counter) => this.buildCounterDecl(counter),
        checkClausesBeside: (clauses) => this.checkClausesBeside(clauses),
        buildOnClause: (clause, scope, ownerKey) => this.buildOnClause(clause, scope, ownerKey),
        buildTimerClause: (clause, scope, ownerKey, index) => this.buildTimerClause(clause, scope, ownerKey, index),
        buildMoveClause: (clause, scope, ownerKey, index) => this.buildMoveClause(clause, scope, ownerKey, index),
      };
    }
    return this.entityBuildContext;
  }

  /**
   * ADR-327 D1: resolve a clause head's actor and gate the head against its
   * block. An explicit head names the player (the role, fire-time) or a
   * character; one naming the block's own owner is the bare form written
   * long (`analysis.head-actor-is-owner`); anything else that is not an
   * actor is `analysis.head-actor`. A bare head is the owner's own action
   * and belongs only in the player's or a character's block — a trait body,
   * a room, or a thing has no acting owner (`analysis.head-bare-outside-actor`).
   * @returns the actor IRValue (`player` | `entity`), or null for a bare or
   *   every-turn head — and for an unresolvable actor, already reported.
   */
  /**
   * Which things a clause's head names (ADR-423 change 5): the block's owner
   * in its place, and the other thing. In a trait, `it` is the owner.
   *
   * One thing that is not the owner is the other thing (`giving the coin`, in
   * a person's block). `putting … in …` is the platform's act of inserting.
   *
   * @returns the clause, with its act settled, and the fields its IR gains
   */
  private resolveHeadThings(written: OnClause, scope: Scope, ownerKey: string): { clause: OnClause; things: Pick<IROnClause, 'counterpart' | 'anyCounterpart' | 'seats' | 'ownerPlace'> } {
    let clause = written;
    let words: readonly HeadWord[] = written.things ?? [];
    if (words.length > 0 && this.actionSlots.has(`${written.action}_${words[0].text}`)) {
      // A story act of two words that another file of the story defines.
      clause = { ...written, action: `${written.action}_${words[0].text}` };
      words = words.slice(1);
    }
    const none = { clause, things: {} };
    // ADR-423 change 29: a clause on asking or telling says what it is about.
    const aboutTalk = (clause.action === 'asking' || clause.action === 'telling') && clause.binding !== 'self' && (scope.owner !== null || scope.traitName !== undefined);
    if (aboutTalk && !words.some((word) => word.text === 'about' || word.text === 'for')) {
      const owner = scope.owner ? entityDisplayName(scope.owner) : 'it';
      const head = `${clause.clauseKind} ${clause.actor ? valueExprText(clause.actor) : 'anyone'} ${clause.action} ${owner} about anything`;
      this.diagnostics.error('analysis.removed-bare-asking', removedFormMessage('analysis.removed-bare-asking', clause.action, head), clause.actionSpan ?? clause.span);
      return none;
    }
    if (words.length === 0) return none;
    if (clause.action === 'talking' && words.some((word) => word.text === 'about')) {
      this.diagnostics.error('analysis.talking-names-subject', 'Talking names no subject, so it is not joined with `about anything`. Give it a clause of its own: `on the player talking`.', mergeSpans(words[0].span, words[words.length - 1].span));
      return none;
    }
    if (aboutTalk) {
      const about = words.findIndex((word) => word.text === 'about');
      const subject = about < 0 ? '' : words.slice(about + 1).map((word) => word.text).join(' ');
      if (about > 0 && subject !== 'anything') {
        this.diagnostics.error(
          'analysis.asking-names-subject',
          `A clause on ${clause.action} is about \`anything\`. One subject is a row of the person's topics: \`about ${subject || '"the lift"'}:\` in \`define topics\`.`,
          mergeSpans(words[0].span, words[words.length - 1].span),
        );
        return none;
      }
      if (about > 0) words = words.slice(0, about);
    }

    type Named = { what: 'owner' } | { what: 'anything' } | { what: 'other'; id: string };
    const named = (part: readonly HeadWord[]): Named | null => {
      if (part.length === 0) return null;
      const texts = part.map((word) => word.text);
      if (texts.length === 1 && texts[0] === 'anything') return { what: 'anything' };
      if (texts.length === 1 && texts[0] === 'it') return scope.traitName === undefined ? null : { what: 'owner' };
      const article = ['the', 'a', 'an', 'some'].includes(texts[0]) && texts.length > 1 ? texts[0] : null;
      const symbol = this.findEntitySilent({ kind: 'name', article, words: article ? texts.slice(1) : texts, span: part[0].span });
      if (!symbol) return null;
      return symbol.id === ownerKey ? { what: 'owner' } : { what: 'other', id: symbol.id };
    };
    const span = mergeSpans(words[0].span, words[words.length - 1].span);
    const text = words.map((word) => word.text).join(' ');
    const spoken = actInWords(clause.action);
    const slots = this.actionSlots.get(clause.action);
    const takesTwo = slots ? this.patternLinesOf(clause.action).some((line) => this.joinOf(line) !== null) : STDLIB_MANIFEST.counterpartActions.has(`if.action.${clause.action}`) || takesTool(clause.action);
    const refuse = (code: string, message: string) => {
      this.diagnostics.error(code, message, span);
      return none;
    };
    const oneNoun = () =>
      refuse('analysis.head-counterpart-one-noun', `\`${spoken}\` acts on one thing, so this head cannot name \`${text}\` beside the one whose block it stands in.`);

    if (clause.binding === 'self') {
      return refuse('analysis.head-self-names-thing', `\`${clause.clauseKind} ${spoken}\` is about what this person does, whatever they do it to. Put a clause about \`${text}\` in that thing's block.`);
    }
    const whole = named(words);
    if (whole?.what === 'owner') return none;
    if (whole?.what === 'anything') {
      return refuse('analysis.head-anything-alone', `\`${spoken} anything\` does not say what it has to do with the one whose block it stands in. Name both, as the player types them, or leave \`anything\` out.`);
    }
    if (whole) return takesTwo ? { clause, things: { counterpart: whole.id } } : oneNoun();

    if (JOINING_WORDS.has(words[0].text) && named(words.slice(1))) {
      const owner = scope.owner ? entityDisplayName(scope.owner) : 'it';
      const who = clause.actor ? `${valueExprText(clause.actor)} ` : '';
      this.diagnostics.error('analysis.removed-joining-head', removedFormMessage('analysis.removed-joining-head', `${spoken} ${text}`, `${clause.clauseKind} ${who}${spoken.replace(/ for$/, '')} ${owner} ${text}`), span);
      return none;
    }
    const literals = new Set([...this.joiningWordsOf(clause.action), ...(slots ? [] : platformJoiningWords(clause.action))]);
    for (let at = 1; at < words.length - 1; at++) {
      if (!literals.has(words[at].text)) continue;
      let after = at + 1;
      while (after < words.length - 1 && literals.has(words[after].text)) after++;
      const first = named(words.slice(0, at));
      const second = named(words.slice(after));
      if (!first || !second) continue;
      const other = first.what === 'owner' ? second : first;
      if ((first.what === 'owner') === (second.what === 'owner')) {
        return refuse('analysis.head-without-owner', `One of the two things in \`${spoken} ${text}\` is the one whose block this is. Name it, or move the clause to a block of one of them.`);
      }
      if (!takesTwo) return oneNoun();
      if (clause.action === 'putting' && ['in', 'into', 'inside'].includes(words[at].text)) clause = { ...clause, action: 'inserting' };
      const ownerFirst = first.what === 'owner';
      return {
        clause,
        things: { ...(other.what === 'other' ? { counterpart: other.id } : { anyCounterpart: true as const }), ...(slots ? { seats: this.seatsOf(clause.action, words[at].text, ownerFirst) } : { ownerPlace: ownerFirst ? 'first' as const : 'second' as const }) },
      };
    }
    if (!takesTwo) {
      return refuse('analysis.head-counterpart-unknown', `\`${text}\` is not a thing in this story. A head names what the player names, as in \`${clause.clauseKind} the player taking the brass key\`.`);
    }
    return refuse(
      'analysis.head-counterpart-unknown',
      `\`${text}\` does not name two things of this story joined by a word \`${spoken}\` takes (${[...literals].join(', ') || 'none'}). Write the command as the player types it: \`${clause.clauseKind} the player giving the coin to Hale\`.`,
    );
  }

  /** The pattern lines of a story's action, its extensions' included. */
  private patternLinesOf(action: string): ActionPattern[] {
    return this.ast.declarations.flatMap((decl) => ((decl.kind === 'define-action' || decl.kind === 'extend-action') && decl.name === action ? decl.patterns : []));
  }

  /** What stands between the first two slots of a pattern line, with the slots. */
  private joinOf(pattern: ActionPattern): { first: string; second: string; words: string[] } | null {
    const at = pattern.parts.flatMap((part, index) => (part.kind === 'slot' ? [index] : []));
    if (at.length < 2) return null;
    const slotAt = (index: number) => (pattern.parts[index] as { word: string }).word;
    const words = pattern.parts.slice(at[0] + 1, at[1]).flatMap((part) => (part.kind === 'alt' ? part.words : [part.word]));
    return { first: slotAt(at[0]), second: slotAt(at[1]), words };
  }

  /** The words a story's action has between its two things. */
  private joiningWordsOf(action: string): Set<string> {
    return new Set(this.patternLinesOf(action).flatMap((pattern) => this.joinOf(pattern)?.words ?? []).filter((word) => JOINING_WORDS.has(word)));
  }

  /** The slots the owner and the other thing fill, in each pattern line that joins two things with this word. */
  private seatsOf(action: string, joiningWord: string, ownerFirst: boolean): Array<{ owner: string; other: string }> {
    return this.patternLinesOf(action)
      .flatMap((pattern) => this.joinOf(pattern) ?? [])
      .filter((join) => join.words.includes(joiningWord))
      .map((join) => (ownerFirst ? { owner: join.first, other: join.second } : { owner: join.second, other: join.first }));
  }

  /**
   * ADR-372 D1: a proper-named counterpart written with no article or
   * preposition (`throwing Excalibur`) reads as the action word, leaving the
   * real gerund in the actor. Caught here, at compile time, with the fix.
   *
   * @returns true when reported (the actor is then not resolved again).
   */
  /**
   * ADR-374 D6: a listener's `after hearing the <sound>` — the hearer is the
   * block's owner, so the head names no actor; the tail names a declared
   * sound, the world sound's kind. Reports each breach once.
   *
   * @returns the sound's name, or undefined when the head is not usable
   */
  private resolveHeardSound(clause: OnClause): string | undefined {
    if (clause.clauseKind === 'on') {
      this.diagnostics.error(
        'analysis.hearing-after-only',
        '`on hearing` would refuse a sound that has already been made — react with `after hearing the <sound>`.',
        clause.actionSpan,
      );
      return undefined;
    }
    if (clause.actor) {
      this.diagnostics.error(
        'analysis.hearing-actor',
        `\`after ${valueExprText(clause.actor)} hearing …\` — the one who hears is this block's owner, a listener; write \`after hearing the <sound>\` in its block.`,
        clause.actionSpan,
      );
      return undefined;
    }
    const tail = clause.counterpart;
    if (!tail) {
      this.diagnostics.error(
        'analysis.hearing-needs-sound',
        '`after hearing` names the sound it reacts to — `after hearing the depot-klaxon`.',
        clause.actionSpan,
      );
      return undefined;
    }
    // The parsed name carries its article apart from its words.
    const name = tail.kind === 'ref' && tail.ref.kind === 'name' ? tail.ref.words.join(' ') : valueExprText(tail);
    const asset = this.assets.get(name);
    if (!asset || asset.kind !== 'sound') {
      const sounds = [...this.assets.entries()].filter(([, a]) => a.kind === 'sound').map(([n]) => n);
      this.diagnostics.error(
        'analysis.hearing-unknown-sound',
        `\`${name}\` is not a declared sound${this.suggestText(name, sounds)}. Declare it: \`define sound ${name}\` (with \`from "<file>"\` to play it on a speaker too).`,
        tail.span,
      );
      return undefined;
    }
    return name;
  }

  /**
   * ADR-400 D12: `after hearing <phrase-key>`, a character's reaction to a
   * line said in a conversation. The one who hears is the block's owner, who
   * needs no `listener`: any sense that brings the line will do. Reports each
   * breach once.
   *
   * @param clause the clause, whose head names a line
   * @param heard the key as written
   * @param scope the clause's scope
   */
  private checkHeardLine(clause: OnClause, heard: { key: string; span: Span }, scope: Scope): void {
    if (clause.clauseKind === 'on') {
      this.diagnostics.error(
        'analysis.hearing-after-only',
        `\`on hearing\` would refuse a line that has already been said — react with \`after hearing ${heard.key}\`.`,
        clause.actionSpan,
      );
      return;
    }
    if (clause.actor) {
      this.diagnostics.error(
        'analysis.hearing-actor',
        `\`after ${valueExprText(clause.actor)} hearing …\` — the one who hears is this block's owner; write \`after hearing ${heard.key}\` in that character's block.`,
        clause.actionSpan,
      );
      return;
    }
    if (this.assets.get(heard.key)?.kind === 'sound' && !this.phrases.get(DEFAULT_LOCALE)?.has(heard.key)) {
      this.diagnostics.error(
        'analysis.hearing-needs-article',
        `\`after hearing ${heard.key}\` — name the sound with its article: \`after hearing the ${heard.key}\`.`,
        clause.span,
      );
      return;
    }
    if (!scope.owner || !isActorSymbol(scope.owner)) {
      this.diagnostics.error(
        'analysis.hearing-line-not-person',
        `\`after hearing ${heard.key}\` — only a person takes in a line someone says. Put the clause in the player's or a character's block.`,
        clause.span,
      );
      return;
    }
    this.requirePhrase(heard.key, heard.span);
  }


  /**
   * Who is seen to act in `after seeing <person> <act>` (ADR-423 D12), and
   * whether the clause can stand where it does. Reports each breach once.
   *
   * @returns the player, a person, or the slot `actor` for `anyone`; null when reported
   */
  private resolveSeenActor(clause: OnClause, act: string, scope: Scope): IRValue | null {
    const example = `after seeing anyone ${actInWords(act)}`;
    const refuse = (code: string, message: string): null => {
      this.diagnostics.error(code, message, clause.span);
      return null;
    };
    if (clause.clauseKind === 'on') {
      return refuse('analysis.seeing-after-only', `\`on seeing\` would refuse an act that is already done. React with \`${example}\`, or refuse the act in a clause of its own.`);
    }
    const { owner } = scope;
    if (!owner || !isActorSymbol(owner)) {
      return refuse('analysis.seeing-not-person', `Only a person answers an act they see, so \`after seeing\` stands in a person's block. ${scope.traitName !== undefined ? 'A trait cannot hold it.' : 'Move the clause to the block of whoever sees it.'}`);
    }
    if (clause.ordering) {
      return refuse('analysis.seeing-order', `A clause on \`seeing\` is asked after the act is over, so it has no place among the block's traits. Take \`, ${clause.ordering.relation} ${clause.ordering.trait}\` off.`);
    }
    if (clause.actor === null) return refuse('analysis.seeing-needs-actor', `Say who is seen to act: \`${example}\`, or a person's name in place of \`anyone\`.`);

    const actorText = valueExprText(clause.actor);
    const ref = clause.actor.kind === 'ref' ? clause.actor.ref : null;
    const words = ref ? ref.words.map((word) => word.toLowerCase()) : [];
    const ownAct = (): null =>
      refuse('analysis.seeing-self', `A person does not see their own acts this way. What ${entityDisplayName(owner)} does is \`after ${actInWords(act)}\`, in this same block.`);
    if (words.length === 1 && PLAYER_WORDS.has(words[0])) {
      const playable = this.playableIds();
      return owner.id === 'player' || (playable.length === 1 && playable[0] === owner.id) ? ownAct() : { kind: 'player' };
    }
    if (words.length === 1 && words[0] === 'anyone') return { kind: 'slot', name: 'actor' };
    const who = ref ? this.findEntitySilent(ref) : null;
    if (who?.id === owner.id) return ownAct();
    if (who && isActorSymbol(who)) return { kind: 'entity', id: who.id };
    return refuse('analysis.head-actor', `\`${actorText}\` is not the player or a person, so nobody can see it act. The head is \`after seeing <who acts> <action>\`: \`${example}\`.`);
  }

  /**
   * The act of `after seeing <person> <act>` and the things it is done to
   * (ADR-423 D12), which are written as the player types them.
   */
  private resolveSeenAct(clause: OnClause, written: string, scope: Scope): IRSeenAct | undefined {
    let act = written;
    let words: readonly HeadWord[] = clause.things ?? [];
    if (words.length > 0 && this.actionSlots.has(`${act}_${words[0].text}`)) {
      // A story act of two words that another file of the story defines.
      act = `${act}_${words[0].text}`;
      words = words.slice(1);
    }
    const spoken = actInWords(act);
    const isStoryAct = this.actionSlots.has(act);
    if (!isStoryAct && !STDLIB_MANIFEST.actionIds.has(`if.action.${act}`)) {
      const names = [...this.actionSlots.keys(), ...[...STDLIB_MANIFEST.actionIds].map((id) => id.replace(/^if\.action\./, ''))];
      this.diagnostics.error('analysis.seeing-unknown-act', `\`${spoken}\` is not an action of this story or of the platform${this.suggestText(act, names)}.`, clause.actionSpan);
      return undefined;
    }
    if (clause.valueTail) {
      this.diagnostics.error('analysis.seeing-value', `What a thing is set to is not part of what is seen. Leave \`to ${clause.valueTail}\` out, and ask about it with \`while <thing> is ${clause.valueTail}\`.`, clause.actionSpan);
      return undefined;
    }
    if (words.length === 0) return { act, things: [] };

    const named = (part: readonly HeadWord[]): string | null | undefined => {
      const texts = part.map((word) => word.text);
      if (texts.length === 1 && texts[0] === 'anything') return null;
      const article = ['the', 'a', 'an', 'some'].includes(texts[0]) && texts.length > 1 ? texts[0] : null;
      const name = article ? texts.slice(1) : texts;
      if (name.length === 1 && PLAYER_WORDS.has(name[0].toLowerCase())) return 'player';
      return part.length === 0 ? undefined : this.findEntitySilent({ kind: 'name', article, words: name, span: part[0].span })?.id;
    };
    const span = mergeSpans(words[0].span, words[words.length - 1].span);
    const text = words.map((word) => word.text).join(' ');
    const whole = named(words);
    if (whole !== undefined) return { act, things: [whole] };

    const who = clause.actor ? valueExprText(clause.actor) : 'anyone';
    if ((act === 'asking' || act === 'telling') && words.some((word) => word.text === 'about')) {
      this.diagnostics.error('analysis.seeing-subject', `What is said is not part of what is seen. Leave the subject out: \`after seeing ${who} ${spoken} <person>\`.`, span);
      return undefined;
    }
    const joining = new Set([...this.joiningWordsOf(act), ...(isStoryAct ? [] : platformJoiningWords(act))]);
    for (let at = 1; at < words.length - 1; at++) {
      if (!joining.has(words[at].text)) continue;
      let after = at + 1;
      while (after < words.length - 1 && joining.has(words[after].text)) after++;
      const first = named(words.slice(0, at));
      const second = named(words.slice(after));
      if (first === undefined || second === undefined) continue;
      const settled = act === 'putting' && ['in', 'into', 'inside'].includes(words[at].text) ? 'inserting' : act;
      return {
        act: settled,
        things: [first, second],
        ...(isStoryAct ? { seats: this.seatsOf(act, words[at].text, true).map((seat) => ({ first: seat.owner, second: seat.other })) } : {}),
      };
    }
    this.diagnostics.error(
      'analysis.seeing-unknown-thing',
      `\`${text}\` is not a thing of this story, or two of them joined by a word \`${spoken}\` takes${joining.size > 0 ? ` (${[...joining].join(', ')})` : ''}. Name them as the player types them: \`after seeing ${who} giving the coin to Hale\`.`,
      span,
    );
    return undefined;
  }

  private resolveHeadActor(clause: OnClause, scope: Scope): IRValue | null {
    if (clause.binding === 'every-turn') return null;
    // ADR-374 D6: the hearer is the block's owner, whatever it is — a person
    // or a device; resolveHeardSound owns this head's rules.
    if (clause.action === 'hearing') return null;
    const owner = scope.owner;
    const explicit = `${clause.clauseKind} the player ${actInWords(clause.action)}`;

    if (clause.actor === null) {
      // Bare head — or the parser's marker for an already-reported `… it`.
      if (clause.binding !== 'self') return null;
      // In a trait it is the act of whoever carries it (ADR-423 change 10).
      if (scope.traitName === undefined && (!owner || !isActorSymbol(owner))) {
        this.diagnostics.error(
          'analysis.head-bare-outside-actor',
          `\`${clause.clauseKind} ${actInWords(clause.action)}\` names nobody, so it is the act of the one whose block it stands in. It belongs in a person's block or in a trait a person carries. Name who acts: \`${explicit}\`, or \`${clause.clauseKind} anyone ${actInWords(clause.action)}\`.`,
          clause.span,
        );
      }
      return null;
    }

    const actorText = valueExprText(clause.actor);
    const head = `${clause.clauseKind} ${actorText} ${actInWords(clause.action)}`;
    const ref = clause.actor.kind === 'ref' ? clause.actor.ref : null;
    const words = ref ? ref.words.map((w) => w.toLowerCase()) : [];
    if (ref && words.length === 1 && PLAYER_WORDS.has(words[0])) {
      if (owner?.id === 'player') {
        this.diagnostics.error(
          'analysis.head-actor-is-owner',
          `\`${head}\` in the player's own block — the subject of a block is its owner; write bare \`${clause.clauseKind} ${clause.action}\`.`,
          clause.span,
        );
        return null;
      }
      return { kind: 'player' };
    }
    if (ref && words.length === 1 && words[0] === 'anyone') return { kind: 'slot', name: 'actor' };
    const sym = ref && !(words.length === 1 && words[0] === 'it') ? this.findEntitySilent(ref) : null;
    if (sym && !isActorSymbol(sym)) {
      this.diagnostics.error(
        'analysis.head-actor',
        `\`${head}\` — \`${actorText}\` cannot act; a head names the player or a character (\`a person\`): \`${explicit}\`.`,
        clause.span,
      );
      return null;
    }
    if (sym && owner && sym.id === owner.id) {
      this.diagnostics.error(
        'analysis.head-actor-is-owner',
        `\`${head}\` in ${entityDisplayName(owner)}'s own block — the subject of a block is its owner; write bare \`${clause.clauseKind} ${clause.action}\`.`,
        clause.span,
      );
      return null;
    }
    if (sym) return { kind: 'entity', id: sym.id };
    this.diagnostics.error(
      'analysis.head-actor',
      `\`${head}\` — \`${actorText}\` is not the player or a character. A head is \`${clause.clauseKind} <who acts> <action>\`: the actor first, then the action word (here \`${clause.action}\`) — e.g. \`${explicit}\`.`,
      clause.span,
    );
    return null;
  }

  /**
   * Resolve one `on`/`after` clause. Its `id`, and the ids of the selects
   * in its body, are placeholders here: `assignClauseIds` (ADR-388 D2)
   * assigns both once the root's whole clause list is built, because a
   * head's ordinal among identical heads needs the list.
   *
   * @param ownerKey the compile-time owner — an entity IR id, `trait.<name>`, or `story`
   */
  private buildOnClause(written: OnClause, scope: Scope, ownerKey: string): IROnClause {
    const isSeeing = written.seenAct !== undefined;
    const { clause, things } = isSeeing ? { clause: written, things: {} } : this.resolveHeadThings(written, scope, ownerKey);
    const seen = isSeeing ? this.resolveSeenAct(clause, written.seenAct!, scope) : undefined;
    // §5.4 compiler rule, both halves: clauses on dispatch verbs (`define
    // action` names) compile to CapabilityBehaviors; clauses on standard-
    // semantics actions compile to ActionInterceptors (the Phase A path).
    // ADR-373 D3: breaking is a consequence another action fires once the
    // thing has broken — nothing is left to refuse, so only `after` reacts.
    if (clause.clauseKind === 'on' && clause.action === 'breaking' && clause.binding !== 'every-turn') {
      this.diagnostics.error(
        'analysis.breaking-after-only',
        '`on … breaking` would refuse a break that has already happened — react with `after the player breaking`, or refuse the cause with `on the player attacking` (or dropping, throwing).',
        clause.actionSpan,
      );
    }
    let routing: IROnClause['routing'] = null;
    if (clause.binding !== 'every-turn' && !isSeeing) {
      routing = this.actionSlots.has(clause.action) ? 'capability' : 'interceptor';
    }

    // Clauses bound to a dispatch verb may reference its grammar slots
    // (`the animal`).
    const extraSlots = new Set<string>(scope.slots ?? []);
    for (const slot of this.actionSlots.get(clause.action) ?? []) extraSlots.add(slot);
    const actor = isSeeing ? this.resolveSeenActor(clause, written.seenAct!, scope) : this.resolveHeadActor(clause, scope);
    const ownAct: IRValue = scope.owner ? { kind: 'entity', id: scope.owner.id } : { kind: 'it' };
    const acting: IRValue | null = clause.binding === 'self' && (scope.owner || scope.traitName !== undefined) ? ownAct : isSeeing ? { kind: 'slot', name: 'actor' } : actor;
    const clauseScope: Scope = {
      ...scope,
      slots: extraSlots.size ? extraSlots : scope.slots,
      // An action's own clause is part of the action, and is told of as it.
      firedBy: scope.firedBy?.kind === 'action' ? scope.firedBy : { kind: clause.clauseKind, action: clause.action },
      ...(acting ? { actor: acting } : {}),
    };

    // ADR-372 D1: the counterpart tail. One word after `to` on a two-noun
    // gerund names the other noun (`giving to Tobias`), not a value.
    // ADR-374 D6: a listener's `after hearing the <sound>` names a declared
    // sound in its tail, not an entity — resolved here, never as a counterpart.
    const isHearing = clause.action === 'hearing' && clause.binding !== 'every-turn';
    if (isHearing && clause.heardLine) this.checkHeardLine(clause, clause.heardLine, scope);
    const sound = isHearing && !clause.heardLine ? this.resolveHeardSound(clause) : undefined;
    const valueTail = clause.valueTail ?? undefined;

    // ADR-371 D4: the `to <value>` tail belongs to a `setting` head on a
    // thing's own block, and names one of that thing's states.
    if (valueTail && !isSeeing) {
      const ownerSym = this.entities.find((e) => e.id === ownerKey);
      if (clause.action !== 'setting' || !ownerSym) {
        this.diagnostics.error(
          'analysis.head-value-tail',
          `\`to ${valueTail}\` on a \`${clause.action}\` head — only \`setting\` takes a value, and only in the thing's own block. To fire on a state, write \`while <thing> is ${valueTail}\`.`,
          clause.actionSpan,
        );
      } else if (!(dialOf(ownerSym.groups)?.states ?? ownerSym.states).includes(valueTail)) {
        // A `settable` thing is set by its one reversible group (ADR-423 change 13).
        const settings = dialOf(ownerSym.groups)?.states ?? ownerSym.states;
        this.diagnostics.error(
          'analysis.setting-tail-unknown',
          `\`to ${valueTail}\` — ${entityDisplayName(ownerSym)} has no state \`${valueTail}\` to be set to; its settings are ${settings.join(', ') || '(none)'}.`,
          clause.actionSpan,
        );
      }
    }
    const condition = clause.condition ? this.resolveCondition(clause.condition, clauseScope) : null;
    // A placeholder path for the body's statement ids; `assignClauseIds`
    // overwrites every select id under the clause's final id.
    const clausePath = `${ownerKey}.${clause.clauseKind}-${clause.action}`;
    const body = clause.body.map((s, i) => this.resolveStatement(s, clauseScope, `${clausePath}.${i}`));
    this.checkPhaseOrder(clause.body, { ended: null });
    return {
      id: '',
      clauseKind: clause.clauseKind,
      once: clause.once,
      action: clause.action,
      actionSpan: clause.actionSpan,
      actor,
      binding: clause.binding,
      ...(valueTail ? { valueTail } : {}),
      ...things,
      ...(sound ? { sound } : {}),
      // Kept on a refused head too, so no later check takes it for a sound's.
      ...(clause.heardLine ? { line: clause.heardLine.key } : {}),
      ...(seen ? { seen } : {}),
      condition,
      ordering: clause.ordering,
      routing,
      // Decision 10: all on-clauses are entity/trait-owned (ownership
      // package) — their narration is presence-scoped.
      narration: 'presence',
      body,
      span: clause.span,
    };
  }

  /**
   * Phase-order rule (§5.3 gate 4), as ADR-289 D3 widened it: a clause body
   * opens with a leading validate partition of refusals only, and a refusal
   * outside it cannot fire.
   *
   * Two errors, one gate. A refusal after a mutation keeps
   * `analysis.refusal-after-mutation` — the oldest and most common shape,
   * with the remedy authors already know. Every other dead refusal is
   * `analysis.refusal-misplaced`: after a non-refusal statement that is not
   * a mutation, or nested inside a routing block, where no mutation is
   * being blamed and the remedy is to lift the refusal out.
   *
   * Arms and alternatives branch: they cannot co-execute, so arm one's
   * mutation must never accuse arm two's refusal (Acceptance 10). On exit
   * the block closes the partition for its parent, as a mutation when any
   * branch mutated — but never displacing an earlier ender, since the
   * message names the *first* statement that closed the partition.
   */
  private checkPhaseOrder(body: Statement[], state: PhaseOrderState, nestedIn: string | null = null): void {
    for (const stmt of body) {
      switch (stmt.kind) {
        case 'set':
        case 'change':
        case 'change-player':
        case 'change-mood':
        case 'make-feeling':
        case 'move':
        case 'wear':
        case 'take-off':
        case 'know':
        case 'remember':
        case 'forget':
        case 'set-remembering':
        case 'act':
        case 'remove':
        case 'award':
        case 'raise':
        case 'lower':
        case 'timer-verb':
        case 'send':
          // `raise`/`lower` are mutations (D3) — a counter change is world
          // state, and a refusal after one is as dead as after a `change`.
          // A timer verb (ADR-325 D3c) is the same kind of change, as is a
          // vehicle's `send` (ADR-366 D5d).
          state.ended ??= { kind: 'mutation', what: statementWord(stmt) };
          break;
        case 'refuse': {
          const refusal = `refuse ${stmt.phraseKey}`;
          if (nestedIn) {
            this.diagnostics.error(
              'analysis.refusal-misplaced',
              `Refusal inside ${nestedIn} — it never fires, because refusals are decided before any branch runs. Move \`${refusal}\` to the top of the clause, above the block.`,
              stmt.span,
            );
          } else if (state.ended?.kind === 'mutation') {
            this.diagnostics.error(
              'analysis.refusal-after-mutation',
              `Refusal after mutation — move the check above the first set/change/move (\`${refusal}\` must precede mutations).`,
              stmt.span,
            );
          } else if (state.ended) {
            this.diagnostics.error(
              'analysis.refusal-misplaced',
              `Refusal after \`${state.ended.what}\` — refusals must lead the clause. Move \`${refusal}\` above the first \`${state.ended.what}\`.`,
              stmt.span,
            );
          }
          break;
        }
        case 'select-on':
          this.checkRoutingBlock(
            stmt.arms.map((arm) => arm.body),
            state,
            'a `select` arm',
            'select',
          );
          break;
        case 'select-strategy':
          this.checkRoutingBlock(stmt.alternatives, state, 'a `select` alternative', 'select');
          break;
        case 'ordinal':
          this.checkRoutingBlock([stmt.body], state, `a \`${stmt.ordinalWord} time\` block`, `${stmt.ordinalWord} time`);
          break;
        case 'each':
          // The block's body runs per match, after the matching — a refusal
          // inside it is as dead as one inside a select arm, and a mutation
          // inside it closes the partition for what follows.
          this.checkRoutingBlock([stmt.body], state, 'an `each` block', 'each');
          break;
        // Report-only and conversation statements end the partition: the
        // first of them is what the message names. Listed so that a new kind
        // is a compile error here until this check has decided which side of
        // the partition it falls on.
        case 'phrase':
        case 'emit':
        case 'lose-face':
        case 'media':
        case 'win':
        case 'lose':
        case 'kill':
        case 'then-open':
        case 'deflect':
        case 'leave':
        case 'hold-tongue':
          state.ended ??= { kind: 'statement', what: statementWord(stmt) };
          break;
        default: {
          const unhandled: never = stmt;
          throw new Error(`Unhandled statement kind: ${(unhandled as { kind: string }).kind}`);
        }
      }
    }
  }

  /**
   * Walk each branch of a routing block under its own partition state, then
   * close the parent's partition on the block itself.
   *
   * @param branches   the arm/alternative bodies — each cannot see the others
   * @param state      the parent partition state, updated on exit
   * @param nestedIn   how the block is named when accusing a refusal inside it
   * @param word       the block keyword, for the parent's "after `<word>`" message
   */
  private checkRoutingBlock(
    branches: Statement[][],
    state: PhaseOrderState,
    nestedIn: string,
    word: string,
  ): void {
    let mutated = false;
    for (const branch of branches) {
      const branchState: PhaseOrderState = { ended: state.ended };
      this.checkPhaseOrder(branch, branchState, nestedIn);
      if (branchState.ended?.kind === 'mutation') mutated = true;
    }
    state.ended ??= { kind: mutated ? 'mutation' : 'statement', what: word };
  }

  // ----------------------------------------------------------- statements

  /**
   * Resolve the story's `before the game starts` block (ADR-327 D10).
   *
   * Runs after every entity is built, so the role assignment can name a
   * character declared anywhere in the story. Three gates live here:
   * exactly one block per story, effect statements only, and a role
   * assignment on some path. The last is a compile-time *reachability*
   * check, not a guarantee — the assignment may carry a `when` tail, so the
   * loader keeps a matching runtime backstop for the path that skips it.
   *
   * @returns the lowered block, or null when the story declares none (which
   *   is itself reported, except in a grammar file, which carries no story)
   */
  private buildStartBlock(): { body: IRStatement[]; span: Span } | null {
    const blocks = this.ast.declarations.filter((d): d is StartBlockDecl => d.kind === 'start-block');
    if (blocks.length === 0) {
      // Only a story is missing a start block. A grammar file carries no story
      // content, and a headerless fragment is not a story either — both are
      // compiled all over the test suites and neither has a role to fill.
      if (!this.ast.grammarHeader && this.ast.header) {
        this.diagnostics.error(
          'analysis.start-block-missing',
          'This story never says who the player is. Add a `before the game starts` block assigning the role: `change the player to <character>`.',
          this.ast.header?.span ?? this.ast.span,
        );
      }
      return null;
    }
    for (const extra of blocks.slice(1)) {
      this.diagnostics.error(
        'analysis.duplicate-start-block',
        'A story has one `before the game starts` block — merge these two.',
        extra.span,
      );
    }

    const decl = blocks[0];
    const body: IRStatement[] = [];
    let assignsRole = false;
    decl.body.forEach((stmt, index) => {
      // Q3 (ruled 2026-08-26): the block runs before any turn exists to carry
      // prose, so narration here has no sink. The story header's `prologue:`
      // is the seam that does.
      if (stmt.kind === 'phrase' || stmt.kind === 'emit') {
        this.diagnostics.error(
          'analysis.start-block-narration',
          `\`${stmt.kind}\` has no sink before the game starts — opening text belongs in the story header's \`prologue:\` field.`,
          stmt.span,
        );
        return;
      }
      if (stmt.kind === 'change-player') assignsRole = true;
      body.push(this.resolveStatement(stmt, STORY_SCOPE, `start-block.${index}`));
    });

    if (!assignsRole) {
      this.diagnostics.error(
        'analysis.start-block-no-role',
        'This `before the game starts` block never assigns the player role — add `change the player to <character>`.',
        decl.span,
      );
    }
    // Anywhere in the block, an `each` and a `select` included.
    for (const stmt of collectStatements(body, 'lose-face')) {
      this.diagnostics.error(
        'analysis.start-block-face',
        `Nobody sees \`${writtenFaceAct(stmt.act)}\` before the game starts, so nobody would know of it. To have somebody know of it when the story begins, name it with \`define topic\` and give them a \`knows\` line.`,
        stmt.span,
      );
    }
    return { body, span: decl.span };
  }

  /**
   * Resolve the story's `when the game starts` block to the IR's opening
   * list (ADR-404 decisions 5, 6 and 10).
   *
   * Three gates live here, each on the line or block it is about: a second
   * block, a routine named twice, and `show-prologue` in a story whose
   * header has no `prologue:`. A refused line is left out of the list, so
   * the IR this returns always satisfies `validateIR`'s opening rule and
   * the rule reports nothing a second time.
   *
   * @returns the routine names in the author's order, an empty list for an
   *   empty block, or null when the story has no block (the default routine)
   */
  private buildOpening(): IROpeningRoutine[] | null {
    const blocks = this.ast.declarations.filter((d): d is OpeningBlockDecl => d.kind === 'opening-block');
    if (blocks.length === 0) return null;
    for (const extra of blocks.slice(1)) {
      this.diagnostics.error(
        'analysis.duplicate-opening-block',
        'A story has one `when the game starts` block, and this is the second. Put every routine of the opening in the first.',
        extra.span,
      );
    }

    const hasPrologue = this.ast.header?.fields.prologue !== undefined;
    const opening: IROpeningRoutine[] = [];
    for (const routine of blocks[0].routines) {
      if (opening.includes(routine.name)) {
        this.diagnostics.error(
          'analysis.opening-routine-repeated',
          `\`${routine.name}\` is already in this block. An opening runs each routine once; take this line out.`,
          routine.span,
        );
        continue;
      }
      if (routine.name === 'show-prologue' && !hasPrologue) {
        this.diagnostics.error(
          'analysis.opening-no-prologue',
          '`show-prologue` has nothing to show: the story header has no `prologue:` field. Add the field, or take this line out.',
          routine.span,
        );
        continue;
      }
      opening.push(routine.name);
    }
    return opening;
  }

  /**
   * ADR-325 Amendment W1: `make <actor> wear <item>` / `make <actor> take off
   * <item>` — a put in the `move` family. Two compile-time gates (W1e): the
   * item composes `wearable` (`analysis.wear-not-wearable`, the check the
   * `wears` declaration runs) and the actor is `the player` or `a person`
   * (`analysis.wear-actor-not-person`). Both name the line. An unresolved
   * name is the ordinary entity miss.
   */
  private resolveWearStatement(stmt: WearStmt, scope: Scope): IRStatement {
    const spelled = stmt.kind === 'wear' ? 'wear' : 'take off';
    const line = `make ${[stmt.actor.article, ...stmt.actor.words].filter(Boolean).join(' ')} ${spelled} ${[stmt.item.article, ...stmt.item.words].filter(Boolean).join(' ')}`;
    const dead: IRStatement = { kind: stmt.kind, actor: { kind: 'symbol', name: '' }, item: { kind: 'symbol', name: '' }, stmtWhen: null, span: stmt.span };
    const actor = this.resolveEntityValue(stmt.actor, scope);
    const item = this.resolveEntityValue(stmt.item, scope);
    if (actor.kind === 'entity') {
      const sym = this.byId.get(actor.id);
      if (!sym || !isActorSymbol(sym)) {
        this.diagnostics.error(
          'analysis.wear-actor-not-person',
          `\`${line}\` — \`${sym ? entityDisplayName(sym) : actor.id}\` is not a person; a garment is worn by \`the player\` or an \`a person\` block.`,
          stmt.actor.span,
        );
        return dead;
      }
    } else if (actor.kind !== 'player') {
      this.diagnostics.error(
        'analysis.wear-actor-not-person',
        `\`${line}\` — the actor must be \`the player\` or a declared person.`,
        stmt.actor.span,
      );
      return dead;
    }
    if (item.kind !== 'entity') {
      this.diagnostics.error('analysis.wear-not-wearable', `\`${line}\` — the garment must name a declared entity.`, stmt.item.span);
      return dead;
    }
    const itemSym = this.byId.get(item.id);
    const wearable = itemSym ? hasAdjectiveDecl(itemSym.decl, 'wearable') : false;
    if (!wearable) {
      this.diagnostics.error(
        'analysis.wear-not-wearable',
        `\`${line}\` — \`${itemSym ? entityDisplayName(itemSym) : item.id}\` is not wearable; add \`wearable\` to its create block.`,
        stmt.item.span,
      );
      return dead;
    }
    return { kind: stmt.kind, actor, item, stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope), span: stmt.span };
  }

  /**
   * ADR-400 D12: `make <character> know <topic>`. The topic is keyed as the
   * `knows` line keys it, and the slots are that line's, minus `confided`. An
   * unwritten source is `told` and an unwritten confidence `believes`, what a
   * told topic carries. That the character has a model is `validateIR`'s.
   */
  private resolveKnowStatement(stmt: KnowStmt, scope: Scope): IRStatement {
    this.checkTheoryOfMind(stmt.topic, 'knows');
    const { source, confidence } = this.classifyKnowledgeSlots(stmt.slots, 'know');
    return {
      kind: 'know',
      character: this.resolveEntityValue(stmt.character, scope),
      topic: normalizeTopic(stmt.topic.words.join(' ')),
      source: source ?? 'told',
      confidence: confidence ?? 'believes',
      stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope),
      span: stmt.span,
    };
  }

  /** Reports `analysis.unknown-mood-word` for a word that is neither a platform mood nor one the story defines. */
  private checkMoodWord(word: string, span: Span): void {
    if (this.isMoodWord(word)) return;
    this.diagnostics.error(
      'analysis.unknown-mood-word',
      `\`${word}\` is not a mood word — the vocabulary: ${this.moodVocabulary().join(', ')}${this.suggestText(word, this.moodVocabulary())}.`,
      span,
    );
  }

  /**
   * Whose mood or feeling a statement changes. Reports
   * `analysis.feeling-not-person` for anything that can be told not to be a
   * person. That the person has a character model is `validateIR`'s.
   */
  private resolveFeeler(ref: NameRef, scope: Scope): IRValue {
    const person = this.resolveEntityValue(ref, scope);
    const sym = person.kind === 'entity' ? this.byId.get(person.id) : undefined;
    if (person.kind === 'story' || (sym && !isActorSymbol(sym))) {
      this.diagnostics.error('analysis.feeling-not-person', `\`${writtenName(ref)}\` is not a person. Only a person has a mood or a feeling.`, ref.span);
    }
    return person;
  }

  /** ADR-423 change 31: `make <person> <feeling> <target>` and `make <person> stop …`. */
  private resolveMakeFeeling(stmt: MakeFeelingStmt, scope: Scope): IRStatement {
    if (!stmt.person) {
      const person = scope.owner ? entityDisplayName(scope.owner) : scope.carrierIt ? 'it' : '<person>';
      const written = writtenMake(person, stmt.feeling, writtenName(stmt.target));
      this.diagnostics.error('analysis.removed-change-feeling', removedFormMessage('analysis.removed-change-feeling', written, person), stmt.span);
    }
    return {
      kind: 'make-feeling',
      person: stmt.person ? this.resolveFeeler(stmt.person, scope) : { kind: 'unresolved' },
      // `make Bram neutral toward Hale` ends every feeling he has toward him.
      act: stmt.feeling === NEUTRAL ? 'end' : stmt.act,
      feeling: stmt.feeling,
      ...irStrength(stmt.strength),
      target: this.resolveFeelingTarget(stmt.target, scope),
      stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope),
      span: stmt.span,
    };
  }

  /**
   * What a feeling is about: a person, a thing, or an event somebody in the
   * story knows of, by its `knows` name. A name that is both is the thing's.
   */
  private resolveFeelingTarget(ref: NameRef, scope: Scope): IRFeelingTarget {
    const topic = this.eventNamed(ref, scope);
    return topic === null ? { kind: 'thing', value: this.resolveEntityValue(ref, scope) } : { kind: 'event', topic };
  }

  /**
   * The topic a name means as a feeling's target, or null when the name means
   * a person, a thing or a word of its scope (`the player`, `the match`, a
   * slot), or nobody knows of it. A short name that could be several things is
   * theirs too, and is reported as ambiguous where it resolves.
   */
  private eventNamed(ref: NameRef, scope?: Scope): string | null {
    const words = ref.words.map((w) => w.toLowerCase());
    const joined = words.join(' ');
    if (words.length === 1 && (PLAYER_WORDS.has(joined) || joined === 'it' || joined === 'match')) return null;
    if (words[0] === 'its' || joined === 'one who acts' || (scope && this.resolveScopedWords(ref.words, scope))) return null;
    if (this.entities.some((e) => e.nameLower === joined || e.aka.includes(joined) || isInOrderSubset(words, e.nameWords))) return null;
    const topic = normalizeTopic(joined);
    this.knownTopicsMemo ??= knownTopicsOf(this.ast);
    return this.knownTopicsMemo.has(topic) ? topic : null;
  }

  /** Every topic a `knows` line or a `make … know` names, once a feeling has asked for them. */
  private knownTopicsMemo: ReadonlySet<string> | null = null;

  /**
   * ADR-418 A2: the five memory statements. A person is named, and a
   * subject that someone can have perceived.
   */
  private resolveMemoryStatement(stmt: RememberStmt | SetRememberingStmt, scope: Scope): IRStatement {
    const person = this.resolveRefValue(stmt.person, scope);
    this.checkRememberer(person, writtenName(stmt.person), stmt.person.span);
    const tail = { stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope), span: stmt.span };
    if (stmt.kind === 'set-remembering') return { kind: stmt.kind, person, to: stmt.to, ...tail };
    return { kind: stmt.kind, person, subject: stmt.subject && this.resolveMemorySubject(stmt.subject, scope), ...tail };
  }

  /**
   * ADR-418 D20: whoever remembers is a person. Reports
   * `analysis.memory-not-person` when the value can be told to be anything
   * else; a name that did not resolve was reported already.
   */
  private checkRememberer(value: IRValue, name: string, span: Span): void {
    if (value.kind === 'entity') {
      const sym = this.byId.get(value.id);
      if (sym && isActorSymbol(sym)) return;
    } else if (['player', 'it', 'match', 'slot', 'field', 'symbol', 'unresolved'].includes(value.kind)) return;
    this.diagnostics.error('analysis.memory-not-person', memoryNotPersonMessage(name), span);
  }

  /** The thing, person or room a memory form names. Reports `analysis.memory-subject` for a region, the story or a number. */
  private resolveMemorySubject(ref: NameRef, scope: Scope): IRValue {
    if (ref.words.length === 0) return { kind: 'unresolved' }; // the parser reported it
    const value = this.resolveRefValue(ref, scope);
    const region = value.kind === 'entity' && isKindDecl(this.byId.get(value.id)!.decl, 'region');
    if (region || ['story', 'counter', 'timer', 'literal'].includes(value.kind)) {
      this.diagnostics.error('analysis.memory-subject', memorySubjectMessage(writtenName(ref)), ref.span);
    }
    return value;
  }

  /** The questions checkAsker has reported, by where they stand, so that each has one error. */
  private readonly questionsReported = new Set<Span>();

  /** A question is asked by the person whose row or block it stands in (ADR-423 change 23). */
  private checkAsker(stmt: Extract<Statement, { kind: 'then-open' }>, scope: Scope): void {
    const speaker = scope.owner ? entityDisplayName(scope.owner) : null;
    if (!stmt.asker) {
      this.questionsReported.add(stmt.span);
      this.diagnostics.error('analysis.removed-then-asks', removedFormMessage('analysis.removed-then-asks', stmt.word, speaker ?? '<person>', stmt.exchange), stmt.span);
      return;
    }
    const asker = this.resolveEntityId(stmt.asker);
    if (asker === null) this.questionsReported.add(stmt.span);
    if (asker === null || (scope.owner && asker === scope.owner.id && isPersonDecl(scope.owner.decl))) return;
    this.questionsReported.add(stmt.span);
    this.diagnostics.error(
      'analysis.question-not-own',
      `A question is asked by the person whose block or row it stands in${speaker ? `, and this one is ${speaker}'s` : ''}. Move the line to a clause of \`${stmt.asker.words.join(' ')}\`.`,
      stmt.span,
    );
  }

  private resolveStatement(stmt: Statement, scope: Scope, path: string): IRStatement {
    switch (stmt.kind) {
      case 'refuse':
      case 'phrase': {
        if (RESERVED_CHANNEL_KEYS.has(stmt.phraseKey)) {
          // Z3: channels are platform-PULLED — emitting one via a `phrase`
          // (or `refuse`) statement is a load error, never a push.
          this.diagnostics.error(
            'analysis.channel-pushed',
            `\`${stmt.phraseKey}\` is a platform-pulled channel — it narrates when its platform condition fires, never via a \`${stmt.kind}\` statement.`,
            stmt.span,
          );
        }
        this.requirePhrase(stmt.phraseKey, stmt.nameSpan, { ...clauseSite(scope), passes: stmt.params.map((p) => p.param.join(' ')) });
        const params = stmt.params.map((p) => ({
          param: p.param.join(' '),
          value: this.resolveValue(p.value, scope),
          span: p.span,
        }));
        if (stmt.kind === 'refuse') {
          return { kind: 'refuse', phraseKey: stmt.phraseKey, params, span: stmt.span };
        }
        return {
          kind: 'phrase',
          phraseKey: stmt.phraseKey,
          params,
          stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope),
          span: stmt.span,
        };
      }
      case 'emit': {
        const payload = stmt.payload.map((f) => this.resolveEmitField(f, scope));
        // ADR-253 D1: record the event's top-level payload field names so a
        // channel `return`ing an unknown field is caught (checkChannelReturns).
        const eventId = stmt.event.join(' ');
        let fields = this.emitFields.get(eventId);
        if (!fields) {
          fields = new Set<string>();
          this.emitFields.set(eventId, fields);
        }
        for (const f of stmt.payload) fields.add(f.key.join(' '));
        return {
          kind: 'emit',
          event: eventId,
          ...(payload.length > 0 ? { payload } : {}),
          stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope),
          span: stmt.span,
        };
      }
      case 'set': {
        // ADR-325 D3: a timer never takes a value.
        if (this.timerRefOf(stmt.target, scope) !== null) {
          this.diagnostics.error(
            'analysis.tally-verb-on-timer',
            '`set` writes a value — a timer has none; it is `start`ed, `stop`ped, `restart`ed, `reset`, or `interrupt`ed.',
            stmt.span,
          );
        }
        // ADR-325 D4: `set <tally> to <n>` — the one absolute tally write,
        // same target forms as raise/lower; clamped by the loader.
        const tally = this.counterTargetOf(stmt.target, scope);
        if (tally) {
          const v = stmt.value;
          const literal = v.kind === 'literal' && v.literalKind === 'number' ? Number(v.value) : null;
          if (literal === null) {
            this.diagnostics.error(
              'analysis.set-counter-value',
              `\`set ${tally.counter} to …\` takes a number — tally arithmetic is later scope.`,
              stmt.span,
            );
          }
          return { kind: 'set-counter', counter: tally.counter, owner: tally.owner, value: literal ?? 0, stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope), span: stmt.span };
        }
        // ADR-375 D4: `set the <expanse>'s wind to …` — the parser read the wind.
        if (stmt.wind && stmt.target.kind === 'possessive' && stmt.target.base.kind === 'ref') {
          const expanseId = this.findEntitySilent(stmt.target.base.ref)?.id ?? null;
          // Its `use sailing` gate is validateIR's, over the lowered statement.
          if (expanseId === null || !this.expanses.has(expanseId)) {
            this.diagnostics.error('analysis.wind-set-target', `\`set … wind\` names an expanse — \`${stmt.target.base.ref.words.join(' ')}\` is not one.`, stmt.span);
          }
          return { kind: 'expanse-wind', expanse: { kind: 'entity', id: expanseId ?? '' }, wind: windToIR(stmt.wind), stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope), span: stmt.span };
        }
        // ADR-375 D7: `set the <vehicle>'s sails to <setting>`.
        if (stmt.target.kind === 'possessive' && stmt.target.field.length === 1 && stmt.target.field[0] === 'sails' && stmt.target.base.kind === 'ref') {
          const vehicleId = this.findEntitySilent(stmt.target.base.ref)?.id ?? null;
          const vehicle = vehicleId !== null ? this.vehicles.get(vehicleId) ?? null : null;
          if (vehicle) {
            this.requireSailing('`set … sails`', stmt.span, vehicle);
            const v = stmt.value;
            const setting = v.kind === 'bare' && v.words.length === 1 ? v.words[0] : v.kind === 'ref' && v.ref.words.length === 1 ? v.ref.words[0] : null;
            if (setting === null) {
              this.diagnostics.error('analysis.sails-setting-word', '`set … sails to` takes one setting word.', stmt.span);
            } else {
              this.checkSailSetting(vehicle, setting, stmt.span);
            }
            return { kind: 'vehicle-sails', vehicle: { kind: 'entity', id: vehicle.id }, setting: setting ?? '', stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope), span: stmt.span };
          }
        }
        // ADR-376 D6: `set the <expanse>'s visibility to <n>` — the base is an
        // expanse, the value a whole number; the loader caps every looker's sight.
        if (stmt.target.kind === 'possessive' && stmt.target.field.length === 1 && stmt.target.field[0] === 'visibility' && stmt.target.base.kind === 'ref') {
          const expanseId = this.findEntitySilent(stmt.target.base.ref)?.id ?? null;
          if (expanseId !== null && this.expanses.has(expanseId)) {
            // Its `use expanses` gate is validateIR's, over the lowered statement.
            const v = stmt.value;
            const literal = v.kind === 'literal' && v.literalKind === 'number' ? Number(v.value) : null;
            if (literal === null || !Number.isInteger(literal) || literal < 0) {
              this.diagnostics.error('analysis.visibility-value', '`set … visibility to` takes a whole number of expanse units.', stmt.span);
            }
            return { kind: 'expanse-visibility', expanse: { kind: 'entity', id: expanseId }, value: literal ?? 0, stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope), span: stmt.span };
          }
        }
        const target = this.resolveValue(stmt.target, scope);
        // ADR-325 D5: `set <region>'s landing to <room>` — the base must be
        // a region that declared a landing (a `set` replaces, never creates).
        if (target.kind === 'field' && target.field === 'landing' && target.base.kind === 'entity') {
          const sym = this.byId.get(target.base.id);
          const isRegion = sym ? isKindDecl(sym.decl, 'region') : false;
          if (sym && (!isRegion || !sym.decl.landing)) {
            this.diagnostics.error(
              'analysis.landing-set-target',
              `\`${sym.decl.name.words.join(' ')}\` has no landing to set — only a region with a \`landing\` line has one.`,
              stmt.span,
            );
          }
        }
        return {
          kind: 'set',
          target,
          value: this.resolveValue(stmt.value, scope),
          stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope),
          span: stmt.span,
        };
      }
      case 'change': {
        // `change the clerk's honesty to confessed` names the group (ADR-423 change 13).
        const split = this.splitGroupRef(stmt.entity, scope);
        const target = split?.owner ?? stmt.entity;
        const named = split?.group ?? null;
        const stmtWhen = this.resolveStmtWhen(stmt.stmtWhen, scope);
        // `change Merneb's mood to angry` (ADR-423 change 30). No group of states may be called `mood`.
        if (named === 'mood') {
          this.checkMoodWord(stmt.state, stmt.span);
          return { kind: 'change-mood', person: this.resolveFeeler(target, scope), mood: stmt.state, stmtWhen, span: stmt.span };
        }
        const changeOf = (entity: IRValue, group: IRStateGroup | undefined): IRStatement => {
          const name = named ?? group?.name ?? null;
          return { kind: 'change', entity, state: stmt.state, ...(name === null ? {} : { group: name }), stmtWhen, span: stmt.span };
        };
        // `change the story to <state>` targets the story object (D2).
        const targetWords = target.words.map((w) => w.toLowerCase());
        if (targetWords.length === 1 && targetWords[0] === 'story') {
          const group = this.resolveGroup('the story', this.storyGroups, named, stmt.state, stmt.span);
          if (group) this.checkChangeLegality(group, stmt.state, stmt.span);
          return changeOf({ kind: 'story' }, group);
        }
        const entity = this.resolveEntityValue(target, scope);
        const sym = entity.kind === 'entity' ? this.byId.get(entity.id) : entity.kind === 'it' ? scope.owner : null;
        const pairedTrait = named === null ? CHANGE_STATE_PAIRINGS.get(stmt.state) : undefined;
        // The things this statement can reach: the named one, or every
        // composer of the trait whose body says `it`. `the match` and a slot
        // name no thing here; the runtime checks those.
        const reached = sym ? [sym] : entity.kind === 'it' && scope.traitName ? this.composersOf(scope.traitName) : [];
        const undeclaredOn = reached.filter((e) => !e.states.includes(stmt.state));
        const visible = sym ? sym.groups : entity.kind === 'it' ? scope.ownGroups : null;
        const writesTrait =
          pairedTrait !== undefined && (reached.length ? undeclaredOn.length > 0 : !wordsOf(visible ?? []).includes(stmt.state));
        if (pairedTrait !== undefined && writesTrait) {
          // A platform state word a thing did not declare as a state writes
          // the paired trait, so that thing must carry it (GH #707).
          this.checkChangePairing(undeclaredOn, sym ? undefined : scope.traitName, stmt.state, pairedTrait, stmt.span);
          return changeOf(entity, undefined);
        }
        if (sym) {
          const group = this.resolveGroup(sym.nameLower, sym.groups, named, stmt.state, stmt.span);
          if (group) this.checkChangeLegality(group, stmt.state, stmt.span);
          return changeOf(entity, group);
        }
        if (reached.length) {
          // A trait body's `it` is each composer in turn, so the statement
          // must hold on every one of them: the state declared there, and
          // not the initial state of a forward-only group there (GH #709).
          const viaTrait = scope.traitName;
          for (const composer of reached) {
            const group = this.resolveGroup(`${composer.nameLower} (it composes \`${viaTrait}\`)`, composer.groups, named, stmt.state, stmt.span);
            if (!group || this.checkChangeLegality(group, stmt.state, stmt.span, { name: composer.nameLower, viaTrait })) break;
          }
        } else if (visible) {
          const group = this.resolveGroup('it', visible, named, stmt.state, stmt.span);
          if (group) this.checkChangeLegality(group, stmt.state, stmt.span);
        } else if (entity.kind !== 'unresolved' && pairedTrait === undefined) {
          // `the match`, a slot, or an `it` nothing composes: which thing it
          // is is known only in play, where the loader refuses one that
          // lacks the state. What is provable here is that the word is a
          // state of something; a word nothing declares is a misspelling.
          const declared = this.declaredStateUnion();
          const twice = named === null ? this.entities.find((e) => groupsHolding(e.groups, stmt.state).length > 1) : undefined;
          if (twice) {
            this.reportAmbiguousState(twice.nameLower, groupsHolding(twice.groups, stmt.state), stmt.state, stmt.span);
          } else if (!declared.includes(stmt.state)) {
            this.diagnostics.error(
              'analysis.undeclared-state',
              `\`${stmt.state}\` is not a state any thing or trait in the story declares${this.suggestText(stmt.state, declared)}.`,
              stmt.span,
            );
          }
        }
        return changeOf(entity, undefined);
      }
      case 'change-player': {
        // ADR-327 D9/D10: the role moves to a named character. Eligibility is
        // compile-time so the engine's `switchPlayer` isPlayable throw can
        // never reach a player. An unresolved name is left to the standard
        // unknown-entity gate `resolveEntityValue` already fires — a second
        // diagnostic for one miss reads as two problems.
        const entity = this.resolveEntityValue(stmt.target, scope);
        if (entity.kind === 'entity') {
          const sym = this.byId.get(entity.id);
          if (sym && !isPersonDecl(sym.decl)) {
            this.diagnostics.error(
              'analysis.player-target-not-person',
              `\`${sym.nameLower}\` cannot hold the player role — only \`a person\` can.`,
              stmt.span,
            );
          } else if (sym && !isPlayableDecl(sym.decl)) {
            this.diagnostics.error(
              'analysis.player-target-not-playable',
              `\`${sym.nameLower}\` is not \`playable\` — add \`playable\` to its create block to let the player role move to it.`,
              stmt.span,
            );
          }
        }
        return {
          kind: 'change-player',
          entity,
          stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope),
          span: stmt.span,
        };
      }
      case 'change-mood': {
        // ADR-423 change 30: `change mood to` names nobody, and was removed.
        const whose = scope.owner ? `${entityDisplayName(scope.owner)}'s` : scope.carrierIt ? 'its' : "<person>'s";
        this.diagnostics.error('analysis.removed-change-mood', removedFormMessage('analysis.removed-change-mood', whose, stmt.mood), stmt.span);
        return { kind: 'change-mood', person: { kind: 'unresolved' }, mood: stmt.mood, stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope), span: stmt.span };
      }
      case 'make-feeling':
        return this.resolveMakeFeeling(stmt, scope);
      case 'lose-face': {
        // ADR-423 change 34.
        const person = this.resolveEntityValue(stmt.person, scope);
        const sym = person.kind === 'entity' ? this.byId.get(person.id) : undefined;
        if (person.kind === 'story' || (sym && !isActorSymbol(sym))) {
          this.diagnostics.error(
            'analysis.face-not-person',
            `\`${writtenName(stmt.person)}\` is not a person. Only a person ${writtenFaceAct(stmt.act)}.`,
            stmt.person.span,
          );
        }
        return { kind: 'lose-face', person, act: stmt.act, stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope), span: stmt.span };
      }
      case 'remove': {
        // Z6 (ADR-213 Q3): entity references resolve as `move`'s do; the
        // player is never removable (`analysis.remove-player` — the platform
        // defines no post-removal player semantics).
        const entity = this.resolveEntityValue(stmt.entity, scope);
        if (
          entity.kind === 'player' ||
          (entity.kind === 'entity' && this.byId.get(entity.id)?.decl.name.words.join(' ').toLowerCase() === 'player')
        ) {
          this.diagnostics.error(
            'analysis.remove-player',
            '`remove the player` is not a thing — the platform defines no post-removal player semantics.', // ADR-213
            stmt.span,
          );
        }
        return {
          kind: 'remove',
          entity,
          stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope),
          span: stmt.span,
        };
      }
      case 'move': {
        // ADR-366 D5f: `move` of a vehicle is D4's shipped `move`, except a
        // `drive: state` line, whose `position` block owns its place; a
        // `drive: control` line is moved only to one of its stops.
        const vehicle = this.vehicleNamed(stmt.entity);
        if (vehicle && vehicle.movement === 'line') {
          if (vehicle.drive === 'state') {
            this.diagnostics.error(
              'analysis.move-state-driven-vehicle',
              `\`${vehicle.name}\` is where its \`position\` block says — a \`drive: state\` line is never moved by a statement. Change what the block reads instead.`,
              stmt.span,
            );
          } else if (vehicle.drive === 'control') {
            const stops = placeIdsOf(vehicle.stops, (ref) => this.findEntitySilent(ref)?.id ?? null);
            const target = stmt.place.kind === 'name' ? (this.findEntitySilent(stmt.place.ref)?.id ?? null) : null;
            if (target === null || !stops.includes(target)) {
              this.diagnostics.error(
                'analysis.not-a-stop',
                `\`${stmt.place.kind === 'name' ? stmt.place.ref.words.join(' ') : 'that place'}\` is not a stop of \`${vehicle.name}\` — a line is moved only to one of its stops.`,
                stmt.place.span,
              );
            }
          }
        }
        return {
          kind: 'move',
          entity: this.resolveEntityValue(stmt.entity, scope),
          place: this.resolvePlace(stmt.place, scope),
          stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope),
          span: stmt.span,
        };
      }
      case 'send': {
        // ADR-366 D5d: a flight vehicle under `drive: control`, to one of its destinations.
        const vehicle = this.vehicleNamed(stmt.vehicle);
        if (!vehicle) {
          if (this.findEntitySilent(stmt.vehicle)) {
            this.diagnostics.error(
              'analysis.not-a-vehicle',
              `\`send\` sends a vehicle on its way — \`${stmt.vehicle.words.join(' ')}\` is not \`a vehicle\`.`,
              stmt.vehicle.span,
            );
          } else {
            this.resolveEntityId(stmt.vehicle);
          }
          return { kind: 'vehicle-send', vehicle: { kind: 'unresolved' }, to: { kind: 'room', room: { kind: 'unresolved' } }, stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope), span: stmt.span };
        }
        const legal = vehicle.movement ? MOVEMENT_TABLE[vehicle.movement].statements.get('send') : undefined;
        if (!legal || !vehicle.drive || !legal.has(vehicle.drive)) {
          this.reportVehicleStatement('send', vehicle, stmt.span);
        }
        if (vehicle.movement === 'open') {
          // ADR-376 D3: a course to a landmark or to coordinates of the vehicle's expanse.
          const of = this.resolveExpanseTarget(vehicle, stmt.destination, '`send`');
          return {
            kind: 'vehicle-send',
            vehicle: { kind: 'entity', id: vehicle.id },
            to: 'kind' in of ? { kind: 'room', room: of } : { kind: 'cell', x: of.x, y: of.y },
            stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope),
            span: stmt.span,
          };
        }
        if (stmt.destination.kind === 'coordinates') {
          this.diagnostics.error(
            'analysis.vehicle-statement-not-for-movement',
            `\`send\` to coordinates is for a \`movement: open\` vehicle — \`${vehicle.name}\` is ${vehicle.movement ? `\`movement: ${vehicle.movement}\`` : 'not one'}.`,
            stmt.destination.span,
          );
          return { kind: 'vehicle-send', vehicle: { kind: 'entity', id: vehicle.id }, to: { kind: 'room', room: { kind: 'unresolved' } }, stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope), span: stmt.span };
        }
        const destinations = placeIdsOf(vehicle.destinations, (ref) => this.findEntitySilent(ref)?.id ?? null);
        const destination = this.resolveEntityId(stmt.destination);
        if (destination !== null && vehicle.movement === 'flight' && !destinations.includes(destination)) {
          this.diagnostics.error(
            'analysis.not-a-destination',
            `\`${stmt.destination.words.join(' ')}\` is not a destination of \`${vehicle.name}\` — \`send\` names one of its \`destinations:\`.`,
            stmt.destination.span,
          );
        }
        return {
          kind: 'vehicle-send',
          vehicle: { kind: 'entity', id: vehicle.id },
          to: { kind: 'room', room: destination === null ? { kind: 'unresolved' } : { kind: 'entity', id: destination } },
          stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope),
          span: stmt.span,
        };
      }
      case 'wear':
      case 'take-off':
        return this.resolveWearStatement(stmt, scope);
      case 'know':
        return this.resolveKnowStatement(stmt, scope);
      case 'remember':
      case 'forget':
      case 'set-remembering':
        return this.resolveMemoryStatement(stmt, scope);
      case 'act':
        return this.resolveActStatement(stmt, scope);
      case 'award': {
        // ADR-261 D4: `award` is gated with `score` and `ranks` behind `use
        // scoring` — validateIR refuses the lowered statement (ADR-389 D4).
        // `award <score-name>` resolves owner-first (ratchet D12): the
        // enclosing owner's qualified id, then the story-level bare name.
        let expression = stmt.expression;
        if (stmt.expression.length === 1 && !stmt.expression[0].includes("'")) {
          const name = stmt.expression[0];
          const qualified = scope.scoreOwner ? `${scope.scoreOwner}.${name}` : null;
          // ADR-423 change 35: then the one other owner that has it.
          const elsewhere = [...this.scoreNames.keys()].filter((known) => known.endsWith(`.${name}`) && !known.startsWith('trait.'));
          if (qualified && this.scoreNames.has(qualified)) {
            expression = [qualified];
          } else if (!this.scoreNames.has(name) && elsewhere.length === 1) {
            expression = [elsewhere[0]];
          } else if (!this.scoreNames.has(name) && elsewhere.length > 1) {
            this.diagnostics.error(
              'analysis.score-has-two-owners',
              `\`${name}\` is a score of ${elsewhere.length} owners: ${elsewhere.map((known) => `\`${known.slice(0, -name.length - 1)}\``).join(', ')}. Give each its own name, or award it in its owner's block.`,
              stmt.span,
            );
          } else if (!this.scoreNames.has(name) && this.scoreNames.size > 0) {
            this.diagnostics.error(
              'analysis.unknown-score',
              `\`${name}\` is not a declared score of this owner or the story${this.suggestText(name, [...this.scoreNames.keys()].map((k) => k.split('.').pop()!))}.`,
              stmt.span,
            );
          }
        }
        return { kind: 'award', expression, once: stmt.once, stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope), span: stmt.span };
      }
      case 'timer-verb': {
        // ADR-366 D5f: `start` and `stop` naming a vehicle are its driving
        // statements — the name decides, a timer first (ADR-325), then a
        // vehicle, else the timer's own unknown-target error.
        const vehicle = this.timerRefOf(stmt.target, scope) === null ? this.vehicleNamed(stmt.target) : null;
        if (vehicle) return this.resolveVehicleVerb(stmt, vehicle, scope);
        if (stmt.heading) {
          this.diagnostics.error(
            'analysis.not-a-vehicle',
            '`heading <direction>` sets a compass vehicle\'s heading — `start` here names no vehicle.',
            stmt.heading.span,
          );
        }
        // ADR-325 D3c: the five timer verbs. A tally is not a timer.
        const timer = this.resolveTimerRef(stmt.target, scope, stmt.span, stmt.verb);
        return {
          kind: 'timer',
          verb: stmt.verb,
          name: timer?.name ?? '',
          owner: timer ? timer.owner : { kind: 'unresolved' },
          stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope),
          span: stmt.span,
        };
      }
      case 'raise':
      case 'lower': {
        // ADR-264 D2: resolve the target — a bare name (story-global) or a
        // possessive (per-entity), validated against the counter registries.
        const target = stmt.target;
        // ADR-325 D3: a timer never takes a number.
        if (this.timerRefOf(target, scope) !== null) {
          this.diagnostics.error(
            'analysis.tally-verb-on-timer',
            `\`${stmt.kind}\` moves a tally, not a timer — a timer is \`start\`ed, \`stop\`ped, \`restart\`ed, \`reset\`, or \`interrupt\`ed, never counted.`,
            stmt.span,
          );
        }
        let counter = '';
        let owner: IRValue | null = null;
        let ownerId: string | null = null;
        if (target.kind === 'possessive') {
          counter = target.field.join(' ');
          owner = this.possessiveBase(target, scope);
          if (owner.kind === 'entity') ownerId = owner.id;
          else if (owner.kind === 'it') ownerId = scope.owner?.id ?? null;
        } else if (target.kind === 'ref') {
          counter = target.ref.words.join(' ');
        } else if (target.kind === 'bare') {
          counter = target.words.join(' ');
        }
        if (owner === null) {
          if (!this.storyCounterNames.has(counter)) {
            this.diagnostics.error(
              'analysis.unknown-counter',
              `\`${counter}\` is not a declared counter${this.suggestText(counter, [...this.storyCounterNames])}.`,
              stmt.span,
            );
          }
        } else if (owner.kind === 'player') {
          // GH #613: the role may move, so the counter must be on every playable.
          const lacking = this.playableLackingCounter(counter);
          if (lacking !== null) {
            this.diagnostics.error('analysis.unknown-counter', `\`${counter}\` is not a counter of \`${lacking}\`, which can hold the player role.`, stmt.span);
          }
        } else if (ownerId !== null) {
          const set = this.entityCounterNames.get(ownerId);
          if (!set || !set.has(counter)) {
            this.diagnostics.error('analysis.unknown-counter', `\`${counter}\` is not a counter of \`${ownerId}\`.`, stmt.span);
          }
        }
        return { kind: stmt.kind, counter, owner, amount: stmt.amount, stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope), span: stmt.span };
      }
      case 'win':
      case 'lose':
      case 'kill': {
        if (stmt.phraseKey) this.requirePhrase(stmt.phraseKey, stmt.nameSpan!, clauseSite(scope));
        const phraseKey = stmt.kind === 'kill' && stmt.inlineText ? inlineKillKey(stmt) : stmt.phraseKey;
        return { kind: stmt.kind, phraseKey, stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope), span: stmt.span };
      }
      case 'media':
        return this.lowerMediaStatement(stmt, scope);
      case 'then-open':
        // ADR-320 D4/D8: the word is data (a chat client may render an
        // invitation differently); same-owner existence is
        // checkConversationTargets' gate, after every exchange has folded.
        this.checkAsker(stmt, scope);
        return { kind: 'then-open', word: stmt.word, exchange: stmt.exchange, ...(stmt.stmtWhen ? { stmtWhen: this.resolveStmtWhen(stmt.stmtWhen, scope) } : {}), span: stmt.span };
      case 'deflect': {
        // ADR-320 D8: entity tier resolves here; membership in the
        // owner's own topic table is checkConversationTargets' gate. An
        // unresolved entity lowers to the empty-text marker — the miss is
        // already reported, and the target check skips it.
        if (stmt.target.kind === 'entity') {
          const id = this.resolveEntityId(stmt.target.ref);
          if (!id) return { kind: 'deflect', target: { kind: 'text', primary: '' }, span: stmt.span };
          return { kind: 'deflect', target: { kind: 'entity', id }, span: stmt.span };
        }
        return { kind: 'deflect', target: { kind: 'text', primary: stmt.target.text }, span: stmt.span };
      }
      case 'leave':
        return { kind: 'leave', span: stmt.span };
      case 'hold-tongue':
        return { kind: 'hold-tongue', span: stmt.span };
      case 'select-on': {
        const onStory = stmt.subject.kind === 'ref' && stmt.subject.ref.words.join(' ').toLowerCase() === 'story';
        let subject: IRValue = onStory ? { kind: 'story' } : this.resolveValue(stmt.subject, scope);
        // GH #370: `select on <entity>` / `select on it` selects on the
        // entity's declared state — the one thing an entity subject can
        // yield an arm word from. With two or more groups the author says
        // which (ADR-423 change 13). `the player` is a role, not a state owner.
        if ((subject.kind === 'entity' && subject.id !== 'player') || subject.kind === 'it' || subject.kind === 'story') {
          subject = this.onlyGroupOf(subject, scope, stmt.subject.span);
        }
        const states = this.statesOfValue(subject, scope);
        const fieldValues = this.fieldValueSet(subject, scope);
        for (const arm of stmt.arms) {
          if (states && !states.words.includes(arm.value)) {
            this.diagnostics.error(
              'analysis.undeclared-state',
              `\`${arm.value}\` is not a declared state of ${states.of}${this.suggestText(arm.value, states.words)}.`,
              arm.span,
            );
          } else if (fieldValues && !fieldValues.includes(arm.value)) {
            this.diagnostics.error(
              'analysis.unknown-value',
              `\`${arm.value}\` is not a value of this field${this.suggestText(arm.value, fieldValues)}.`,
              arm.span,
            );
          }
        }
        return {
          kind: 'select-on',
          subject,
          arms: stmt.arms.map((a, armIndex) => ({
            value: a.value,
            body: a.body.map((s, i) => this.resolveStatement(s, scope, `${path}.${armIndex}.${i}`)),
            span: a.span,
          })),
          span: stmt.span,
        };
      }
      case 'select-strategy':
        // ADR-289 D2: the compiler assigns the stable id that keys this
        // select's persisted occurrence counter. Line numbers are NOT
        // identity — `import` splices fragments that keep their own, and a
        // select in a trait clause is shared by every composing entity.
        return {
          kind: 'select-strategy',
          id: path,
          strategy: stmt.strategy,
          alternatives: stmt.alternatives.map((alt, altIndex) =>
            alt.map((s, i) => this.resolveStatement(s, scope, `${path}.${altIndex}.${i}`)),
          ),
          span: stmt.span,
        };
      case 'ordinal':
        return {
          kind: 'ordinal',
          ordinal: stmt.ordinal,
          body: stmt.body.map((s, i) => this.resolveStatement(s, scope, `${path}.${i}`)),
          span: stmt.span,
        };
      case 'each': {
        // E3 (ratchet 2026-07-12): body-position iteration over a named
        // OPEN condition — the same never-guess gate as `any`/`no`. The
        // body resolves with the binder in scope; `it` keeps meaning the
        // clause owner (no shadowing), so the scope is otherwise unchanged.
        this.requireOpenCondition(stmt.condition, stmt.span, 'each');
        const eachScope: Scope = { ...scope, inEach: true };
        return {
          kind: 'each',
          condition: stmt.condition,
          body: stmt.body.map((s, i) => this.resolveStatement(s, eachScope, `${path}.${i}`)),
          span: stmt.span,
        };
      }
      default: {
        // Unreachable at runtime; exists so the compiler proves every
        // statement kind resolves to IR.
        const unhandled: never = stmt;
        throw new Error(`Unhandled statement kind: ${(unhandled as { kind: string }).kind}`);
      }
    }
  }

  /**
   * `start <vehicle> [heading <direction>]` and `stop <vehicle>` (ADR-366
   * D5a, D5c, D5f): legal under the drives D5's table gives the vehicle's
   * type; `heading` only on `start` of a compass vehicle under `drive:
   * control`; the other timer verbs never act on a vehicle.
   */
  private resolveVehicleVerb(stmt: TimerVerbStmt, vehicle: VehicleDecl, scope: Scope): IRStatement {
    const stmtWhen = this.resolveStmtWhen(stmt.stmtWhen, scope);
    const value: IRValue = { kind: 'entity', id: vehicle.id };
    if (stmt.verb !== 'start' && stmt.verb !== 'stop') {
      this.diagnostics.error(
        'analysis.vehicle-statement-not-for-movement',
        `\`${stmt.verb}\` is a timer verb — a vehicle is \`start\`ed and \`stop\`ped.`,
        stmt.span,
      );
      return { kind: 'vehicle-stop', vehicle: value, stmtWhen, span: stmt.span };
    }
    const legal = vehicle.movement ? MOVEMENT_TABLE[vehicle.movement].statements.get(stmt.verb) : undefined;
    if (!legal || !vehicle.drive || !legal.has(vehicle.drive)) {
      this.reportVehicleStatement(stmt.verb, vehicle, stmt.span);
    }
    if (stmt.verb === 'stop') return { kind: 'vehicle-stop', vehicle: value, stmtWhen, span: stmt.span };
    // ADR-366 D5c and ADR-376 D3: a type the table marks `heading` is
    // started `heading <direction>` under `drive: control`; no other type takes one.
    const steersByHeading = vehicle.movement !== null && MOVEMENT_TABLE[vehicle.movement].heading;
    if (stmt.heading && (!steersByHeading || vehicle.drive !== 'control')) {
      const headed = MOVEMENT_TYPES.filter((m) => MOVEMENT_TABLE[m].heading).map((m) => `\`movement: ${m}\``).join(' or ');
      this.diagnostics.error(
        'analysis.vehicle-statement-not-for-movement',
        `\`heading <direction>\` sets the heading of a ${headed} vehicle under \`drive: control\` — \`${vehicle.name}\` is ${vehicle.movement ? `\`movement: ${vehicle.movement}\`` : 'not one'}${vehicle.drive ? ` under \`drive: ${vehicle.drive}\`` : ''}.`,
        stmt.heading.span,
      );
    } else if (!stmt.heading && steersByHeading) {
      this.diagnostics.error(
        'analysis.vehicle-statement-not-for-movement',
        `\`start ${vehicle.name}\` needs a heading — a \`movement: ${vehicle.movement}\` vehicle is started \`heading <direction>\`.`,
        stmt.span,
      );
    }
    if (stmt.heading?.bearing !== undefined) {
      // ADR-375 D2: a bearing in degrees is `use sailing` vocabulary, on an open vehicle.
      this.requireSailing('`heading <n> degrees`', stmt.heading.span, vehicle);
    }
    return {
      kind: 'vehicle-start',
      vehicle: value,
      ...(stmt.heading && steersByHeading && stmt.heading.direction !== undefined ? { heading: stmt.heading.direction } : {}),
      ...(stmt.heading && steersByHeading && stmt.heading.bearing !== undefined ? { bearing: stmt.heading.bearing } : {}),
      stmtWhen,
      span: stmt.span,
    };
  }

  /** Resolve a statement `when` suffix (ratchet D7), or null. */
  // ------------------------------------------------- acting statements (ADR-329)

  /** Bodies where a character may act (ADR-329 D3): reactions and the turn's own clock. */
  private static readonly ACT_BODIES = new Set(['after', 'when', 'every-turn', 'timer', 'topics', 'exchange', 'initiative', 'conversation']);

  /**
   * `<actor> <verb> …` (ADR-329 D1–D3). Split the actor from the verb by the
   * longest name prefix that names an entity, match the rest against the
   * story's and the manifest's grammar shapes on the verb's lemma, resolve
   * each slot as a name, and gate the body. Every failure is a named
   * diagnostic; nothing is guessed.
   */
  private resolveActStatement(stmt: ActStmt, scope: Scope): IRStatement {
    const line = stmt.words.map((w) => w.text).join(' ');
    const stmtWhen = this.resolveStmtWhen(stmt.stmtWhen, scope);
    const dead: IRStatement = { kind: 'phrase', phraseKey: '', params: [], stmtWhen, span: stmt.span };

    if (!Analyzer.ACT_BODIES.has(stmt.bodyKind)) {
      const where = stmt.bodyKind === 'on'
        ? 'an `on` clause is deciding whether the triggering action happens, and cannot perform another'
        : stmt.bodyKind === 'before'
          ? 'nothing acts before the game starts'
          : `a \`${stmt.bodyKind}\` body is not a place where a character acts`;
      this.diagnostics.error(
        'analysis.act-in-intercept',
        `\`${line}\` — ${where}. A character acts in a reaction: move this line to an \`after\` clause, a \`when\` clause, \`on every turn\`, or a conversation row.`,
        stmt.span,
      );
      return dead;
    }

    const words = stmt.words;
    const lowerOf = (w: { text: string }) => w.text.toLowerCase();
    const spanOfRange = (from: number, to: number): Span => actWordsSpan(words, from, to);
    const nameRefOf = (from: number, to: number): NameRef => actWordsNameRef(words, from, to);

    // The actor: the longest prefix naming an entity wins; `the player` is
    // remembered so the refusal can name the rule it hit.
    let actor: EntitySymbol | null = null;
    let actorEnd = 0;
    let playerPrefix = false;
    for (let k = words.length - 1; k >= 1; k--) {
      const ref = nameRefOf(0, k);
      const joined = ref.words.join(' ').toLowerCase();
      if (ref.words.length === 1 && PLAYER_WORDS.has(joined)) { playerPrefix = true; continue; }
      const sym = this.findEntitySilent(ref);
      if (sym) { actor = sym; actorEnd = k; break; }
    }
    if (!actor) {
      if (playerPrefix) {
        // ADR-329 D1 (Q-3): the player is never made to act — a forced player
        // action would be a second spelling for the `move` eject scene and
        // breaks one-command-one-action.
        this.diagnostics.error(
          'analysis.act-player-actor',
          `\`${line}\` — the player cannot be made to act; an acting statement names a character. Write the character's own name, or use \`move\` for an authorial change.`,
          stmt.span,
        );
        return dead;
      }
      const people = this.entities.filter((e) => isActorSymbol(e)).map((e) => e.nameLower);
      this.diagnostics.error(
        'analysis.act-actor',
        `\`${line}\` — no character named here acts; an acting statement begins with a character's name (\`a person\`)${this.suggestText(lowerOf(words[0]) === 'the' && words.length > 1 ? lowerOf(words[1]) : lowerOf(words[0]), people)}.`,
        stmt.span,
      );
      return dead;
    }
    if (!isActorSymbol(actor)) {
      this.diagnostics.error(
        'analysis.act-actor',
        `\`${line}\` — \`${entityDisplayName(actor)}\` cannot act; an acting statement names a character (\`a person\`).`,
        spanOfRange(0, actorEnd),
      );
      return dead;
    }

    // The verb and its slots, against every shape the story and the manifest know.
    const rest = words.slice(actorEnd);
    const match = this.matchActShape(rest.map((w) => w.text));
    if (!match) {
      const verb = lowerOf(rest[0]);
      const shapesOfVerb = this.shapesOpenedBy(verb);
      if (shapesOfVerb.length === 0) {
        const verbs = [...new Set([...this.allActShapes().values()].flat().flatMap((sh) => sh.readings.flatMap((reading) => (reading[0].kind === 'word' ? [reading[0].word] : []))))];
        this.diagnostics.error(
          'analysis.act-unknown-verb',
          `\`${line}\` — \`${rest[0].text}\` is not an action's word; an acting statement uses an action's own grammar (\`take the sword\`, \`give the necklace to the player\`)${this.suggestText(verb, verbs)}.`,
          spanOfRange(actorEnd, words.length),
        );
      } else {
        this.diagnostics.error(
          'analysis.act-slot-shape',
          `\`${line}\` — \`${rest.map((w) => w.text).join(' ')}\` matches none of the shapes \`${rest[0].text}\` opens: ${shapesOfVerb.map((sh) => `\`${sh}\``).join(', ')}.`,
          spanOfRange(actorEnd, words.length),
        );
      }
      return dead;
    }

    const slots: Array<{ slot: string; value: IRValue }> = [];
    for (const bound of match.slots) {
      const ref = nameRefOf(actorEnd + bound.from, actorEnd + bound.to);
      slots.push({ slot: bound.slot, value: this.resolveEntityValue(ref, scope) });
    }
    // ADR-383 D6: the loader seats each slot by the action's table; one it
    // cannot seat is refused here, where the author can see it.
    const seated = seatActBindings(slots, this.actRoles(match.action));
    if (!seated.ok) {
      this.diagnostics.error(
        'analysis.act-unseated-slot',
        `\`${line}\` — \`${seated.slot}\` ${seated.type ? `is a ${seated.type} slot of \`${match.action}\`, which an acting statement cannot carry` : `has no seat in \`${match.action}\``}.`,
        spanOfRange(actorEnd, words.length),
      );
      return dead;
    }
    if (match.direction) {
      slots.push({ slot: 'direction', value: { kind: 'literal', value: match.direction, valueType: 'string' } });
    }
    return {
      kind: 'act',
      actor: { kind: 'entity', id: actor.id },
      action: match.action,
      shape: match.shape,
      slots,
      stmtWhen,
      span: stmt.span,
    };
  }

  /**
   * ADR-329 D10: a goal line in an action's own words, the block's owner
   * implied as the actor. The words match the story's and the manifest's
   * shapes exactly as an acting statement's do (D2); each slot resolves as a
   * step ref (`the player` is the sentinel id, as `give … to the player`
   * already resolves it). A manifest `taking`, `giving`, or `dropping` match
   * folds onto the step kind that already carries its planning half —
   * `acquire`, `give`, `drop` — so the tick behaves exactly as it did for
   * those words; anything else is a `perform` step, its slots sorted into the
   * execution entry's roles: a story action's `is an instrument` slot is the
   * instrument, the rest fill direct then indirect object in shape order, and
   * a `going` shape's literal is the direction.
   *
   * @returns the lowered step, or null after a reported diagnostic
   */
  private lowerPerformStep(step: Extract<GoalStepAct, { kind: 'perform' }>): IRGoalStepAct | null {
    const words = step.words;
    const line = words.map((w) => w.text).join(' ');
    const match = this.matchActShape(words.map((w) => w.text));
    if (!match) {
      const verb = words[0].text.toLowerCase();
      const shapesOfVerb = this.shapesOpenedBy(verb);
      if (shapesOfVerb.length === 0) {
        // The parser admitted the first word by lemma against the same
        // lexicon, so this branch is unreachable in practice; the named
        // error stays so a drift between the two tests is loud, not silent.
        this.diagnostics.error(
          'analysis.act-unknown-verb',
          `\`${line}\` — \`${words[0].text}\` is not an action's word; a goal step in an action's own words uses its grammar (\`open the door\`, \`go east\`).`,
          step.span,
        );
      } else {
        this.diagnostics.error(
          'analysis.act-slot-shape',
          `\`${line}\` matches none of the shapes \`${words[0].text}\` opens: ${shapesOfVerb.map((sh) => `\`${sh}\``).join(', ')}.`,
          step.span,
        );
      }
      return null;
    }

    const bound: Array<{ slot: string; id: string }> = [];
    for (const b of match.slots) {
      const id = this.resolveEntityId(actWordsNameRef(words, b.from, b.to));
      if (id === null) return null;
      bound.push({ slot: b.slot, id });
    }

    // The fold: the standard verbs keep their planning half. A story action
    // of the same name shadows the standard one (matchActShape) and is
    // performed as itself.
    if (!this.storyActShapes().has(match.action)) {
      if (match.action === 'taking' && bound.length === 1) {
        return { kind: 'acquire', target: bound[0].id, span: step.span };
      }
      if (match.action === 'giving' && bound.length === 2) {
        const item = bound.find((b) => b.slot === 'item');
        const recipient = bound.find((b) => b.slot === 'recipient');
        if (item && recipient) return { kind: 'give', item: item.id, target: recipient.id, span: step.span };
      }
      if (match.action === 'dropping' && bound.length === 1) {
        return { kind: 'drop', item: bound[0].id, span: step.span };
      }
    }

    // ADR-383 D6: each slot takes the seat the action's table gives its
    // name, whatever order the step names them in.
    const seated = seatActBindings(bound.map((b) => ({ slot: b.slot, value: b.id })), this.actRoles(match.action));
    if (!seated.ok) {
      this.diagnostics.error(
        'analysis.act-unseated-slot',
        `\`${line}\` — \`${seated.slot}\` ${seated.type ? `is a ${seated.type} slot of \`${match.action}\`, which a goal step cannot carry` : `has no seat in \`${match.action}\``}.`,
        step.span,
      );
      return null;
    }
    const slots: IRPerformSlots = { ...seated.seating };
    if (match.direction !== null) slots.direction = match.direction;
    return { kind: 'perform', action: match.action, shape: match.shape, slots, span: step.span };
  }

  /**
   * The roles of the action an acting statement or goal step names: its
   * seat table and typed slots, from the story's own declarations, story-first
   * (ADR-383 D6).
   * @param name the action's bare name
   */
  private actRoles(name: string): ActionRoles {
    const actions: RoleSource['actions'][number][] = [];
    const extensions: RoleSource['extensions'][number][] = [];
    for (const decl of this.ast.declarations) {
      if (decl.kind === 'define-action') actions.push({ ...lowerableOf(decl), name: decl.name });
      else if (decl.kind === 'extend-action') extensions.push({ ...lowerableOf(decl), action: decl.name });
    }
    return actionRoles(name, { actions, extensions });
  }

  /**
   * The story's own shapes (`define action` patterns, `extend action`
   * additions) by action name, each with its readings (ADR-382 D5).
   */
  private storyActShapes(): Map<string, ActShape[]> {
    if (this.actShapes) return this.actShapes;
    const out = new Map<string, ActShape[]>();
    const add = (name: string, patterns: ActionPattern[]) => {
      const list = out.get(name) ?? [];
      for (const pattern of patterns) list.push(actShapeOf(lowerParts(pattern.parts)));
      out.set(name, list);
    };
    for (const decl of this.ast.declarations) {
      if (decl.kind === 'define-action') add(decl.name, decl.patterns);
      else if (decl.kind === 'extend-action') add(decl.name, decl.patterns);
    }
    this.actShapes = out;
    return out;
  }

  /** Story shapes first (a story action of a standard name shadows it), then the manifest's. */
  private allActShapes(): Map<string, ActShape[]> {
    const out = new Map<string, ActShape[]>(this.storyActShapes());
    for (const [name, shapes] of manifestActShapes()) {
      out.set(name, [...(out.get(name) ?? []), ...shapes]);
    }
    return out;
  }

  /** The shapes, as written, any of whose readings opens with a lemma of `verb`. */
  private shapesOpenedBy(verb: string): string[] {
    const lemmas = verbLemmas(verb);
    const out: string[] = [];
    for (const shapes of this.allActShapes().values()) {
      for (const sh of shapes) {
        const opens = sh.readings.some((reading) => reading[0].kind === 'word' && lemmas.has(reading[0].word.toLowerCase()));
        if (opens && !out.includes(sh.display)) out.push(sh.display);
      }
    }
    return out;
  }

  /**
   * Match the words after the actor against every known shape: the first
   * literal by lemma, later literals exactly, each slot consuming at least one
   * word up to the next literal. Story actions win over standard ones; among
   * the rest the shape with the most literal words wins (`take the cap off`
   * is `taking_off`, not `taking`). A `going` shape with no slot yields its
   * direction word.
   */
  private matchActShape(rest: string[]): { action: string; shape: string; slots: Array<{ slot: string; from: number; to: number }>; direction: string | null } | null {
    if (rest.length === 0) return null;
    const lower = rest.map((w) => w.toLowerCase());
    const story = this.storyActShapes();
    let best: { action: string; reading: PatternElement[]; slots: Array<{ slot: string; from: number; to: number }>; literals: number; isStory: boolean } | null = null;
    for (const [action, shapes] of this.allActShapes()) {
      const isStory = story.has(action);
      for (const shape of shapes) {
        for (const reading of shape.readings) {
          const slots = matchShapeWords(lower, reading);
          if (!slots) continue;
          const literals = reading.filter((part) => part.kind !== 'slot').length;
          if (!best || (isStory && !best.isStory) || (isStory === best.isStory && literals > best.literals)) {
            best = { action, reading, slots, literals, isStory };
          }
        }
      }
    }
    if (!best) return null;
    const last = best.reading[best.reading.length - 1];
    const written = best.action === 'going' && best.slots.length === 0 && last?.kind === 'word' ? last.word : null;
    const direction = written === null ? null : (ACT_DIRECTION_CANONICAL[written] ?? written);
    return { action: best.action, shape: renderPattern(best.reading), slots: best.slots, direction };
  }

  /**
   * GH #349: the partner-only predicates hold only where the runtime frames a
   * conversation partner — a dialogue-dispatch body. Anywhere else (an
   * entity or trait clause, an every-turn clause, an action body, a story
   * clause) they would throw at run time, so they are refused here, naming
   * what does hold outside dialogue.
   */
  private requireDialogueScope(form: string, scope: Scope, span: Span): void {
    if (scope.dialogue) return;
    this.diagnostics.error(
      'analysis.dialogue-only',
      `\`${form}\` holds only inside dialogue — a row of \`define topics\`, \`define greetings\`, \`define exchange\`, \`define initiative\`, or \`define conversation\`, where a partner is in the frame. Outside it, record the fact where the row can see it (\`change\` a state or \`raise\` a counter in the row — a thread's \`conclusion:\` for \`is concluded\`) and test that.`,
      span,
    );
  }

  private resolveStmtWhen(cond: ConditionNode | null, scope: Scope): IRCondition | null {
    return cond ? this.resolveCondition(cond, scope) : null;
  }

  /**
   * D6 polarity gate: `refuse when` states a hazard that is PRESENT — a
   * top-level `not` inverts a requirement, and requirements have one
   * canonical form (`must`).
   */
  /** The entity whose `states:` list governs a select-on subject, if determinable. */
  /**
   * Whether a condition subject names a state owner that declares `word` as
   * one of its own states (GH #366): a declared entity by exact name or
   * alias, `it` in entity scope, or `it` in trait scope against the trait's
   * visible states. Quiet — a miss returns false and the platform reading
   * of the word stands.
   *
   * @param subject the condition's subject, pre-resolution
   * @param word the colliding word
   * @param scope the resolution scope (`it` binding)
   */
  private subjectDeclaresState(subject: ValueExpr, word: string, scope: Scope): boolean {
    if (subject.kind !== 'ref' || subject.ref.kind !== 'name') return false;
    if (nameIsIt(subject.ref)) {
      if (scope.owner) return scope.owner.states.includes(word);
      return wordsOf(scope.ownGroups ?? []).includes(word);
    }
    const lower = subject.ref.words.join(' ').toLowerCase();
    const exact = this.entities.filter((e) => e.nameLower === lower);
    const owner = exact.length === 1 ? exact[0] : (() => { const byAlias = this.entities.filter((e) => e.aka.includes(lower)); return byAlias.length === 1 ? byAlias[0] : null; })();
    return owner?.states.includes(word) ?? false;
  }

  /** What a name in messages calls the base of a state read. */
  private describeBase(base: IRValue): string {
    if (base.kind === 'story') return 'the story';
    if (base.kind === 'entity') return this.byId.get(base.id)?.nameLower ?? base.id;
    return '`it`';
  }

  /** The groups a base may be asked about: a thing's, the story's, or those visible on a trait's `it`. Null when nothing is known of it here. */
  private groupsOfBase(base: IRValue, scope: Scope): readonly IRStateGroup[] | null {
    if (base.kind === 'story') return this.storyGroups;
    if (base.kind === 'entity') return this.byId.get(base.id)?.groups ?? null;
    if (base.kind === 'it' && (scope.owner || scope.ownGroups)) return scope.owner?.groups ?? scope.ownGroups;
    // A thing known only in play may be any of them.
    if (base.kind === 'it' || base.kind === 'match' || base.kind === 'slot') return this.entities.flatMap((e) => e.groups);
    return null;
  }

  /** A thing read as its state, which it has in one group only; two or more are refused, and the author names one. */
  private onlyGroupOf(base: IRValue, scope: Scope, span: Span): IRValue {
    const known = base.kind === 'story' || base.kind === 'entity' || (base.kind === 'it' && (scope.owner !== null || scope.ownGroups !== null));
    const groups = known ? (this.groupsOfBase(base, scope) ?? []) : [];
    if (groups.length > 1) {
      const owner = this.describeBase(base);
      this.diagnostics.error(
        'analysis.ambiguous-state',
        `${owner} has more than one group of states. Say which: ${groups.map((g) => (base.kind === 'it' ? `\`its ${g.name ?? '<name>'}\`` : `\`${owner}'s ${g.name ?? '<name>'}\``)).join(' or ')}.`,
        span,
      );
    }
    return { kind: 'state', base, group: groups.length === 1 ? groups[0].name : null };
  }

  /** The words a state or machine value can be, and whose they are; null for any other value, or an owner nothing is known of. */
  private statesOfValue(subject: IRValue, scope: Scope): { words: string[]; of: string } | null {
    if (subject.kind === 'machine') {
      return { words: this.machineStates.get(nameWithoutArticle(subject.name.split(' ')))?.states ?? [], of: `the machine \`${subject.name}\`` };
    }
    if (subject.kind === 'timer') return { words: this.stagesOf(subject), of: `the timer \`${subject.name}\`` };
    if (subject.kind !== 'state') return null;
    const groups = this.groupsOfBase(subject.base, scope);
    if (groups === null) return null;
    // On a trait's `it`, things that carry it may each have a group of the name with words of their own.
    const named = subject.group === null ? groups : groups.filter((g) => g.name === subject.group);
    const owner = this.describeBase(subject.base);
    return { words: wordsOf(named), of: subject.group === null ? owner : `${owner}'s ${subject.group}` };
  }

  /** `its <group>` in a trait: each thing that carries the trait needs the group, since the line is asked of every one. */
  private checkCarriersHave(group: string, scope: Scope, span: Span): void {
    if (scope.owner || !scope.traitName) return;
    const lacking = this.composersOf(scope.traitName).find((e) => !groupNamed(e.groups, group));
    if (!lacking) return;
    this.diagnostics.error(
      'analysis.unknown-state-group',
      `${lacking.nameLower} composes \`${scope.traitName}\` and has no \`${group} states\` line, so \`its ${group}\` would be nothing there.`,
      span,
    );
  }

  /** The named group a bare state word belongs to on the thing asked about, or null when there is none, or not one only. */
  private groupOfWord(subject: IRValue, word: string, scope: Scope): string | null {
    if (subject.kind !== 'entity' && subject.kind !== 'it') return null;
    const holding = groupsHolding(this.groupsOfBase(subject, scope) ?? [], word);
    return holding.length === 1 ? holding[0].name : null;
  }

  /** The story in a state, by the bare word: the group that has it, or an error when two do. */
  private storyStateOf(state: string, span: Span): IRCondition {
    const group = this.resolveGroup('the story', this.storyGroups, null, state, span)?.name ?? null;
    return { kind: 'story-state', state, ...(group === null ? {} : { group }) };
  }

  /** The machine a value names, when no thing has the name (ADR-423 change 16). */
  private machineOf(expr: ValueExpr): IRValue | null {
    const words = expr.kind === 'ref' && expr.ref.kind === 'name' ? expr.ref.words : expr.kind === 'bare' ? expr.words : null;
    if (words === null || words.length === 0) return null;
    const name = nameWithoutArticle(words);
    const machine = this.machineStates.get(name);
    if (!machine || this.entities.some((e) => e.nameLower === name || e.aka.includes(name))) return null;
    return { kind: 'machine', name: machine.name };
  }

  // ------------------------------------------------------------- values

  private resolveValue(expr: ValueExpr, scope: Scope): IRValue {
    switch (expr.kind) {
      case 'literal':
        return { kind: 'literal', value: expr.value, valueType: expr.literalKind };
      case 'possessive': {
        // GH #336: a declared name may itself carry a possessive (`the
        // Weaponsmith's Stall`, `Teisha's Tent`). The parser split it at the
        // `'s`; when the whole phrase names an entity, that entity wins over
        // a field read — resolved quietly, by exact name or alias only.
        const whole = this.resolvePossessiveAsName(expr);
        if (whole !== null) return { kind: 'entity', id: whole };
        // ADR-264 D3: `<owner>'s <counter>` / `its <counter>` reads a per-entity
        // counter when the field names one; otherwise it is a trait field.
        // ADR-325 D3d: `<owner>'s <timer>` reads the timer's state word.
        const field = expr.field.join(' ');
        // ADR-423 change 13: `the story's tone`, `the clerk's honesty`, `its spring`.
        if (expr.base.kind === 'ref' && expr.base.ref.words.join(' ').toLowerCase() === 'story' && groupNamed(this.storyGroups, field.toLowerCase())) {
          return { kind: 'state', base: { kind: 'story' }, group: field.toLowerCase() };
        }
        const base = this.possessiveBase(expr, scope);
        if (field === 'state') return this.onlyGroupOf(base, scope, expr.span);
        if (groupNamed(this.groupsOfBase(base, scope) ?? [], field.toLowerCase())) return { kind: 'state', base, group: field.toLowerCase() };
        const ownerId = base.kind === 'entity' ? base.id : base.kind === 'it' ? scope.owner?.id ?? null : null;
        if (this.ownsCounter(base, ownerId, field)) {
          return { kind: 'counter', name: field, owner: base };
        }
        // `its chill` in a trait: a counter each carrier declares (issue 1069).
        if (base.kind === 'it' && !scope.fields?.has(field) && this.carriersCounter(field, scope)) {
          const lacking = this.composersOf(scope.traitName!).find((e) => !this.entityCounterNames.get(e.id)?.has(field));
          if (lacking) {
            this.diagnostics.error(
              'analysis.carrier-lacks-counter',
              `${entityDisplayName(lacking)} is \`${scope.traitName}\` and has no counter \`${field}\`, which this line reads on everything that is. Give it \`counter ${field}\`.`,
              expr.span,
            );
          }
          return { kind: 'counter', name: field, owner: base };
        }
        const timer = this.timerRefOf(expr, scope);
        if (timer !== null) return { kind: 'timer', name: timer.name, owner: timer.owner };
        // A field that no `data` block declares fails in play (issue 1069).
        if (!PLATFORM_FIELDS.has(field.toLowerCase()) && base.kind !== 'unresolved' && ![...this.traitFieldNames.values()].some((names) => names.has(field.toLowerCase()))) {
          const known = [...this.traitFieldNames.values()].flatMap((names) => [...names]);
          this.diagnostics.error(
            'analysis.unknown-field',
            `Nothing in the story has \`${field}\`${this.suggestText(field, known)}. Declare it in the \`data\` of a trait, or as a \`counter\`.`,
            expr.span,
          );
          return { kind: 'unresolved' };
        }
        return { kind: 'field', base, field };
      }
      case 'ref': {
        // ADR-264 D3: a bare name that is a story-global counter reads it.
        if (expr.ref.kind === 'name' && expr.ref.words.length === 1 && this.storyCounterNames.has(expr.ref.words[0])) {
          return { kind: 'counter', name: expr.ref.words[0], owner: null };
        }
        // ADR-325 D3d: a bare timer name, owner-first then story.
        const timer = this.timerRefOf(expr, scope);
        if (timer !== null) return { kind: 'timer', name: timer.name, owner: timer.owner };
        return this.machineOf(expr) ?? this.resolveRefValue(expr.ref, scope);
      }
      case 'bare': {
        const machine = this.machineOf(expr);
        if (machine !== null) return machine;
        const scoped = this.resolveScopedWords(expr.words, scope, expr.span);
        return scoped ?? { kind: 'symbol', name: expr.words.join(' ') };
      }
      case 'match':
        return this.resolveMatch(expr.span, scope);
    }
  }

  /**
   * Lower one media sugar statement (ADR-216) onto a payloaded `media-*`
   * emit — pure compile-time sugar, no runtime surface of its own. The IR
   * event id is the dotless Chord form (ADR-254/256); `@sharpee/story-loader`
   * translates it to the platform's dotted `media.*` id at the emit seam.
   * Asset references are typo-checked with a nearest-match suggestion; kind
   * mismatches gate (`play ambient` plays SOUND assets — an ambient loop
   * is a sound file).
   */
  private lowerMediaStatement(stmt: MediaStmt, scope: Scope): IRStatement {
    const stmtWhen = this.resolveStmtWhen(stmt.stmtWhen, scope);
    const fields: IREmitField[] = [];
    let event = '';
    const findAsset = (expected: 'sound' | 'image' | 'music') => {
      if (!stmt.asset) return undefined; // the parser already reported
      const found = this.assets.get(stmt.asset);
      if (!found) {
        this.diagnostics.error(
          'analysis.unknown-asset',
          `\`${stmt.asset}\` names no declared asset${this.suggestText(stmt.asset, [...this.assets.keys()])}. Declare it: \`define ${expected} ${stmt.asset} from "<file>"\`.`,
          stmt.span,
        );
        return undefined;
      }
      if (found.kind !== expected) {
        this.diagnostics.error(
          'analysis.asset-kind',
          `\`${stmt.asset}\` is a ${found.kind} asset — this statement needs a ${expected} asset.`,
          stmt.span,
        );
        return undefined;
      }
      return found;
    };
    const requireAsset = (expected: 'sound' | 'image' | 'music'): void => {
      const found = findAsset(expected);
      if (!found) return;
      if (found.path === null) {
        // Only a sound may go without a file, and only `play sound` plays one
        // (ADR-374 D6): an ambient bed is a file looping on a speaker.
        this.diagnostics.error(
          'analysis.asset-no-file',
          `\`${stmt.asset}\` is a sound in the world with no file — an ambient bed needs one: \`define sound ${stmt.asset} from "<file>"\`.`,
          stmt.span,
        );
        return;
      }
      fields.push({ key: 'src', value: { kind: 'literal', value: found.path, valueType: 'string' } });
    };
    switch (stmt.form) {
      case 'play-sound': {
        // ADR-374 D6: one sound, two sides — its own IR statement. Its
        // world side always sounds, so game state never differs by client:
        // a client-capability condition cannot gate it (Q9).
        const gated = stmt.stmtWhen ? clientHasIn(stmt.stmtWhen) : undefined;
        if (gated) {
          this.diagnostics.error(
            'analysis.play-sound-client-has',
            `\`play sound\` cannot depend on \`client has ${gated.capability}\` — leave the condition off; a client without audio does not play the cue, and the sound still happens in the world.`,
            gated.span,
          );
        }
        const found = findAsset('sound');
        return {
          kind: 'play-sound',
          sound: stmt.asset ?? '',
          ...(found?.path ? { src: found.path } : {}),
          stmtWhen,
          span: stmt.span,
        };
      }
      case 'play-music':
        event = 'media-music-play';
        requireAsset('music');
        if (stmt.looping) fields.push({ key: 'loop', value: { kind: 'value', value: { kind: 'symbol', name: 'true' } } });
        break;
      case 'stop-music':
        event = 'media-music-stop';
        break;
      case 'play-ambient':
        event = 'media-ambient-play';
        requireAsset('sound');
        this.stampAmbientChannel(stmt, fields);
        break;
      case 'stop-ambient':
        event = 'media-ambient-stop';
        this.stampAmbientChannel(stmt, fields);
        break;
      case 'show-image':
        event = 'media-image-show';
        requireAsset('image');
        if (stmt.layer) {
          // ADR-241 D3: layers beyond the platform's pre-registered three
          // must be declared (`define layer <word>`) — never-guess.
          if (!IMPLIED_IMAGE_LAYERS.has(stmt.layer) && !this.familyChannels.layer.has(stmt.layer)) {
            this.diagnostics.error(
              'analysis.unknown-channel',
              `\`${stmt.layer}\` names no declared image layer${this.suggestText(stmt.layer, [...IMPLIED_IMAGE_LAYERS, ...this.familyChannels.layer.keys()])}. Declare it: \`define layer ${stmt.layer}\`.`,
              stmt.span,
            );
          }
          fields.push({ key: 'layer', value: { kind: 'literal', value: stmt.layer, valueType: 'string' } });
        }
        break;
      case 'hide-image':
        event = 'media-image-hide';
        break;
      case 'transition':
        event = 'media-transition';
        fields.push({ key: 'kind', value: { kind: 'literal', value: stmt.transitionKind ?? '', valueType: 'string' } });
        break;
      case 'clear':
        event = 'media-clear';
        break;
    }
    return { kind: 'emit', event, ...(fields.length > 0 ? { payload: fields } : {}), stmtWhen, span: stmt.span };
  }

  /**
   * ADR-241 D3: resolve an ambient statement's channel word (the default
   * bed is `main` — Q-1), gate undeclared words (never-guess — Q-3), and
   * stamp `channel` onto the payload — the field stdlib's ambient
   * channels filter on. A bare use of the implied `main` bed records its
   * first use-site so the bed joins the channel manifest (D4).
   */
  private stampAmbientChannel(stmt: MediaStmt, fields: IREmitField[]): void {
    const word = stmt.channel ?? 'main';
    if (word === 'main') {
      if (!this.familyChannels.ambient.has('main')) this.impliedMainBedSpan ??= stmt.span;
    } else if (!this.familyChannels.ambient.has(word)) {
      this.diagnostics.error(
        'analysis.unknown-channel',
        `\`${word}\` names no declared ambient bed${this.suggestText(word, ['main', ...this.familyChannels.ambient.keys()])}. Declare it: \`define ambient ${word}\`.`,
        stmt.span,
      );
    }
    fields.push({ key: 'channel', value: { kind: 'literal', value: word, valueType: 'string' } });
  }

  /** Channel names seen (duplicate gate). */
  private readonly channelNames = new Set<string>();

  /** Declared family channels (ADR-241 D2) by family: word → first declaration span. */
  private readonly familyChannels = {
    ambient: new Map<string, Span>(),
    layer: new Map<string, Span>(),
  };

  /** First use-site of the implied `main` ambient bed (ADR-241 D3), if any. */
  private impliedMainBedSpan: Span | null = null;

  /**
   * Build one `define channel` (ADR-216; spelling A): mode/from/take are
   * required, `gated by` must name a client capability flag (Chord
   * spelling, lowered to the platform's camelCase key). Re-declaring a
   * STANDARD channel id is legal platform behavior (story override);
   * duplicating a story channel is not.
   */
  private buildChannel(decl: DefineChannel): IRDataChannelDef {
    this.registerUnique('channel', decl.name, decl.span, 'analysis.duplicate-channel');
    this.channelNames.add(decl.name);
    if (decl.mode === null || !['replace', 'append', 'event'].includes(decl.mode)) {
      this.diagnostics.error(
        'analysis.channel-mode',
        `Channel \`${decl.name}\` needs \`mode replace\`, \`mode append\`, or \`mode event\`${decl.mode ? ` — got \`${decl.mode}\`` : ''}.`,
        decl.span,
      );
    }
    if (decl.returns === null || decl.fromEvent === null) {
      this.diagnostics.error(
        'analysis.channel-return',
        `Channel \`${decl.name}\` needs a \`return <field | "text" | phrase <key> | record> from <event>\` line.`,
        decl.span,
      );
    }
    let gatedBy: string | null = null;
    if (decl.gatedBy !== null) {
      if (!CLIENT_CAPABILITY_FLAGS.has(decl.gatedBy)) {
        this.diagnostics.error(
          'analysis.unknown-capability',
          `\`${decl.gatedBy}\` is not a client capability flag${this.suggestText(decl.gatedBy, [...CLIENT_CAPABILITY_FLAGS])}.`,
          decl.span,
        );
      } else {
        gatedBy = capabilityKeyOf(decl.gatedBy);
      }
    }
    return {
      name: decl.name,
      family: 'data',
      mode: (decl.mode ?? 'event') as IRDataChannelDef['mode'],
      gatedBy,
      fromEvent: decl.fromEvent ?? '',
      returns: this.lowerChannelReturn(decl.returns, decl),
      span: decl.span,
    };
  }

  /**
   * Lower a parsed channel return to IR (ADR-253 D1; ADR-300 D10 for
   * records).
   *
   * A record's members are validated here rather than in the parser: an
   * empty record, a duplicate member name, and a member whose construct
   * failed to parse are all analysis gates. Members that did not parse are
   * dropped after being reported, so the IR never carries a null construct
   * and the loader needs no defensive branch.
   */
  private lowerChannelReturn(
    returns: ChannelReturn | null,
    decl: DefineChannel,
  ): IRChannelReturn {
    if (returns === null) return { kind: 'field', field: '' };
    if (returns.kind !== 'record') return this.lowerReturnedPhrase(returns);

    const members: IRChannelRecordMember[] = [];
    const seen = new Set<string>();
    for (const member of returns.members) {
      if (seen.has(member.name)) {
        this.diagnostics.error(
          'analysis.channel-record-duplicate',
          `Channel \`${decl.name}\` already has a \`${member.name}\` member.`,
          member.span,
        );
        continue;
      }
      seen.add(member.name);
      // A null construct was already reported by the parser; dropping it here
      // keeps one error per bad line instead of two.
      if (member.value === null || member.value.kind === 'record') continue;
      members.push({ name: member.name, list: member.list, value: this.lowerReturnedPhrase(member.value) });
    }
    if (members.length === 0) {
      this.diagnostics.error(
        'analysis.channel-record-empty',
        `Channel \`${decl.name}\` returns a \`record\` with no members — give it at least one \`<name> <construct>\` line, or return the construct directly.`,
        decl.span,
      );
    }
    return { kind: 'record', members };
  }

  /** A returned construct as the IR carries it; a phrase name is checked and recorded as a use (ADR-415 D10). */
  private lowerReturnedPhrase<T extends Exclude<ChannelReturn, { kind: 'record' }>>(value: T) {
    if (value.kind !== 'phrase') return value;
    this.requirePhrase(value.phrase, value.nameSpan);
    return { kind: 'phrase' as const, phrase: value.phrase };
  }

  /**
   * ADR-253 D1 field check: a channel returning a `field` (or a `text` template
   * with `(slot)` names) references event payload fields; error when the named
   * event emits a payload that lacks one. Runs as a post-pass so every `emit`
   * is collected first, regardless of declaration order. An event with no
   * collected payload (platform events, or one never emitted here) is skipped —
   * its field set is unknown, not empty. `phrase` returns own their slots
   * (the phrase system), so they are not cross-checked here.
   */
  private checkChannelReturns(channels: IRChannelDef[]): void {
    for (const ch of channels) {
      if (ch.family !== 'data') continue;
      const emitted = this.emitFields.get(ch.fromEvent);
      if (!emitted) continue; // unknown field set — cannot check
      const required: string[] = channelReturnFields(ch.returns);
      for (const field of required) {
        if (!emitted.has(field)) {
          this.diagnostics.error(
            'analysis.channel-return-field',
            `Channel \`${ch.name}\` returns \`${field}\`, but the \`${ch.fromEvent}\` event carries no such field (it emits: ${[...emitted].join(', ') || '(none)'}).`,
            ch.span,
          );
        }
      }
    }
  }

  /**
   * `define pronouns` (ADR-242 D7): exactly the five case rows the
   * assembler's pronoun table keys — a missing or duplicate row is an
   * error (order is free; named rows, ruled Q-1). Forms pass through as
   * data; the language provider owns rendering them.
   */
  private buildPronounSet(decl: DefinePronouns): IRPronounSetDef {
    const byCase = new Map<string, string>();
    for (const row of decl.rows) {
      if (byCase.has(row.case)) {
        this.diagnostics.error('analysis.pronoun-set-duplicate-row', `\`define pronouns ${decl.name}\` already has a \`${row.case}\` row.`, row.span);
        continue;
      }
      byCase.set(row.case, row.form);
    }
    for (const c of PRONOUN_CASES) {
      if (!byCase.has(c)) {
        this.diagnostics.error('analysis.pronoun-set-rows', `\`define pronouns ${decl.name}\` is missing its \`${c}\` row — all five case rows are required.`, decl.span);
      }
    }
    return {
      name: decl.name,
      forms: {
        subject: byCase.get('subject') ?? '',
        object: byCase.get('object') ?? '',
        possessive: byCase.get('possessive') ?? '',
        possessivePronoun: byCase.get('possessive-pronoun') ?? '',
        reflexive: byCase.get('reflexive') ?? '',
      },
      span: decl.span,
    };
  }

  /** Resolve one emit-payload field (ADR-216) — key words join with a space, passed verbatim. */
  private resolveEmitField(field: EmitField, scope: Scope): IREmitField {
    return { key: field.key.join(' '), value: this.resolveEmitValue(field.value, scope) };
  }

  /** Resolve one emit-payload value (ADR-216) — recursive over arrays/objects. */
  private resolveEmitValue(value: EmitValue, scope: Scope): IREmitValue {
    switch (value.kind) {
      case 'literal':
        return { kind: 'literal', value: value.value, valueType: value.literalKind };
      case 'expr':
        return { kind: 'value', value: this.resolveValue(value.expr, scope) };
      case 'array':
        return { kind: 'array', items: value.items.map((i) => this.resolveEmitValue(i, scope)) };
      case 'object':
        return { kind: 'object', fields: value.fields.map((f) => this.resolveEmitField(f, scope)) };
    }
  }

  /**
   * `it` in a story-owned clause (ADR-236 D7): the story is the owner and
   * has no entity referent — the unbound-referent case no other clause
   * home can produce. A load error, never a silent undefined.
   */
  private reportStoryClauseIt(span: Span): void {
    this.diagnostics.error(
      'analysis.story-clause-it',
      '`it` is not bound in a story-owned clause — the story has no entity referent. Name the entity, or use `the player`.',
      span,
    );
  }

  /**
   * `the match` — the `each`-block binder (ratchet E3). Legal only inside
   * an `each` body, at any nesting depth (the runtime binds innermost).
   * Outside one there is no match to reference — a load error, never a
   * guess (`analysis.match-outside-each`).
   */
  private resolveMatch(span: Span, scope: Scope): IRValue {
    if (!scope.inEach) {
      this.diagnostics.error(
        'analysis.match-outside-each',
        '`the match` is the `each`-block binder — outside an `each` body there is no match to reference. Name the entity (or, in a `define trait` body, use `it` for the carrier).',
        span,
      );
    }
    return { kind: 'match' };
  }

  /**
   * Scope-aware resolution of a bare/`the`-led word sequence (Phase B):
   * trait data fields read as `its <field>`; grammar slots and role words
   * are context values; declared flags are flag reads. Null = not scoped.
   */
  private resolveScopedWords(rawWords: string[], scope: Scope, span?: Span): IRValue | null {
    const joined = rawWords.join(' ').toLowerCase();
    if (scope.fields?.has(joined)) {
      return { kind: 'field', base: { kind: 'it' }, field: joined };
    }
    if (rawWords.length === 1) {
      const word = rawWords[0].toLowerCase();
      if (scope.slots?.has(word)) {
        // ADR-267 D2: slot-first resolution is correct and does not change —
        // the silence does. When the slot name also names an entity, the
        // author may have meant the entity; warn, naming both.
        if (span) {
          const shadowed = this.findEntitySilent({ kind: 'name', article: null, words: [word], span });
          if (shadowed) {
            this.diagnostics.warning(
              'analysis.slot-shadows-entity',
              `\`${word}\` is a grammar slot here and also names the entity \`${shadowed.nameLower}\` — the slot wins. Rename the slot, or refer to the entity by its full name.`,
              span,
            );
          }
        }
        return { kind: 'slot', name: word };
      }
      // `the actor` — the acting entity, always bound inside trait/action
      // clauses (design.md §2.2 role vocabulary).
      if (word === 'actor' && (scope.fields !== null || scope.slots !== null)) {
        return { kind: 'slot', name: 'actor' };
      }
    }
    return null;
  }

  /**
   * ADR-327 D2: `it`/`its` outside a carrier scope (trait body, open
   * condition — D8) is the removed spelling. The owner is known statically,
   * so the fix-it names it: `it` → `the gate`, `its lunge` → `the gate's lunge`.
   * Story-owned scope keeps its own unbound-referent gate.
   */
  private reportItRemoved(ref: NameRef, scope: Scope, field: string | null): void {
    // Statement lowering probes some values twice (`counterTargetOf` before
    // the verb resolves its target); one span reports once.
    const key = `${ref.span.line}:${ref.span.column}`;
    if (this.itRemovedSpans.has(key)) return;
    this.itRemovedSpans.add(key);
    const owner = scope.owner ? entityDisplayName(scope.owner) : null;
    const spelled = field ? `its ${field}` : 'it';
    const fix = owner ? `name the owner: \`${field ? `${owner}'s ${field}` : owner}\`` : 'name the entity you mean';
    this.diagnostics.error(
      'analysis.it-removed',
      removedFormMessage('analysis.it-removed', spelled, fix),
      ref.span,
    );
  }

  /**
   * The base of a possessive (`<owner>'s <field>` / `its <field>`), resolved.
   * `its` is the parser's possessive over a base `it`: ADR-327 D2 reports the
   * possessive spelling once, here (`its lunge` → `Jack's lunge`), and lowers
   * the base to the carrier without re-reporting the bare `it` beneath it.
   * Every site that reads a possessive's owner goes through here.
   */
  /**
   * The entity a possessive expression names AS A WHOLE, when one does (GH
   * #336): the parser stripped the `'s` (or a plural `'`) from the base's
   * last word, so both spellings are re-joined with the field and matched
   * exactly against declared names and aliases. No subset guessing — a miss
   * returns null and the ordinary field read stands.
   */
  private resolvePossessiveAsName(expr: Extract<ValueExpr, { kind: 'possessive' }>): string | null {
    if (expr.base.kind !== 'ref' || expr.base.ref.kind !== 'name' || nameIsIt(expr.base.ref)) return null;
    const baseWords = expr.base.ref.words.map((w) => w.toLowerCase());
    if (baseWords.length === 0 || expr.field.length === 0) return null;
    const field = expr.field.map((w) => w.toLowerCase()).join(' ');
    const head = baseWords.slice(0, -1).join(' ');
    const last = baseWords[baseWords.length - 1];
    for (const spelling of [`${last}'s`, `${last}'`]) {
      const lower = `${head ? `${head} ` : ''}${spelling} ${field}`;
      const exact = this.entities.filter((e) => e.nameLower === lower);
      if (exact.length === 1) return exact[0].id;
      const byAlias = this.entities.filter((e) => e.aka.includes(lower));
      if (byAlias.length === 1) return byAlias[0].id;
    }
    return null;
  }

  private possessiveBase(expr: Extract<ValueExpr, { kind: 'possessive' }>, scope: Scope): IRValue {
    if (expr.base.kind === 'ref' && nameIsIt(expr.base.ref)) {
      if (scope.storyOwned) this.reportStoryClauseIt(expr.base.ref.span);
      else if (!scope.carrierIt) this.reportItRemoved(expr.base.ref, scope, expr.field.join(' '));
      return { kind: 'it' };
    }
    return this.resolveValue(expr.base, scope);
  }

  private resolveRefValue(ref: NameRef, scope: Scope): IRValue {
    const words = ref.words.map((w) => w.toLowerCase());
    if (words.length === 1 && words[0] === 'it') {
      if (scope.storyOwned) this.reportStoryClauseIt(ref.span);
      else if (!scope.carrierIt) this.reportItRemoved(ref, scope, null);
      return { kind: 'it' };
    }
    // `the match` in NameRef positions (`change`/`move` targets, predicate
    // things) resolves to the binder exactly as `it` does — before entity
    // lookup; the name itself is reserved at declaration (E3/P3).
    if (words.length === 1 && words[0] === 'match') return this.resolveMatch(ref.span, scope);
    if (words.length === 1 && PLAYER_WORDS.has(words[0])) return { kind: 'player' };
    // ADR-423 change 7a: whoever acts, where the head says `anyone`.
    if (words.join(' ') === 'one who acts') {
      if (scope.actor?.kind === 'slot') return scope.actor;
      this.diagnostics.error(
        'analysis.one-who-acts',
        '`the one who acts` is a name only in a clause about `anyone`, or one on `seeing`. This one says who acts, so use that name.',
        ref.span,
      );
      return { kind: 'unresolved' };
    }
    // Boolean words are symbols, not entity lookups (`set fed to true`).
    if (words.length === 1 && (words[0] === 'true' || words[0] === 'false')) {
      return { kind: 'symbol', name: words[0] };
    }
    // `its <field>` in name position (`the actor has its food`).
    if (words.length > 1 && words[0] === 'its') {
      if (scope.storyOwned) this.reportStoryClauseIt(ref.span);
      else if (!scope.carrierIt) this.reportItRemoved(ref, scope, words.slice(1).join(' '));
      return { kind: 'field', base: { kind: 'it' }, field: words.slice(1).join(' ') };
    }
    const scoped = this.resolveScopedWords(ref.words, scope, ref.span);
    if (scoped) return scoped;
    const id = this.resolveEntityId(ref);
    if (id !== null) return id === 'player' ? { kind: 'player' } : { kind: 'entity', id };
    return { kind: 'symbol', name: ref.words.join(' ') };
  }

  // ---------------------------------------------------------------- timers

  /**
   * ADR-325 D3a: resolve every `define timer` — owner to an entity id (or
   * `player`, or null for the story), state names unique, state prose into
   * the phrase table under `<qualified>.<state>`, and the `meanwhile` body
   * lowered in the owner's scope (`it` = the owner).
   */
  private buildTimers(): void {
    const decls = this.ast.declarations.filter((d): d is DefineTimer => d.kind === 'define-timer');
    // Register names first so `meanwhile` bodies may name any timer.
    for (const decl of decls) {
      // `for the player` is one timer per playable character, keyed on the
      // character (a role holds no state of its own); with none playable,
      // the role's key stands in — such a story never loads.
      let owners: (string | null)[] = [null];
      if (decl.owner) {
        const lower = decl.owner.words.join(' ').toLowerCase();
        if (PLAYER_WORDS.has(lower)) {
          const playable = this.playableIds();
          owners = playable.length > 0 ? playable : ['player'];
        } else {
          const owner = this.resolveEntityId(decl.owner);
          if (owner === null) continue; // unknown owner already reported
          owners = [owner];
        }
      }
      const states: string[] = [];
      const turns: typeof decl.states = [];
      for (const st of decl.states) {
        if (states.includes(st.name)) {
          this.diagnostics.error('analysis.duplicate-timer-state', `The timer \`${decl.name}\` already has a stage named \`${st.name}\`.`, st.span);
          continue;
        }
        states.push(st.name);
        turns.push(st);
      }
      for (const owner of owners) {
        const qualified = qualifiedTimerKey(decl.name, owner);
        if (this.timers.has(qualified)) {
          this.diagnostics.error('analysis.duplicate-timer', `A timer named \`${decl.name}\` is already declared${owner ? ` for \`${owner}\`` : ''}.`, decl.span);
          continue;
        }
        for (const st of turns) {
          if (st.text) {
            // The phrase's span is its prose (GH #840), as every other prose
            // registration's is; `st.span` is the turn's name line, which the
            // duplicate-turn diagnostic above points at.
            this.registerPhrase(DEFAULT_LOCALE, `${qualified}.${st.name}`, { strategy: null, variants: [this.variantOf(st.text)], span: st.text.span });
          }
        }
        this.timers.set(qualified, { name: decl.name, owner, states, stages: turns.map((st) => ({ name: st.name, turns: st.turns })), decl });
      }
    }
    for (const [qualified, t] of this.timers) {
      const scope = t.owner === null ? STORY_SCOPE : entityScope(this.byId.get(t.owner) ?? null);
      const meanwhile = t.decl.meanwhile
        ? { chance: t.decl.meanwhile.chance, body: t.decl.meanwhile.body.map((st, i) => this.resolveStatement(st, scope, `timer.${qualified}.meanwhile.${i}`)) }
        : null;
      this.timerDefs.push({ name: t.name, qualified, owner: t.owner, stages: t.stages, meanwhile, interrupted: t.decl.interrupted, span: t.decl.span });
    }
  }

  /**
   * Build the chapter table (ADR-330 D1–D3): the `use chapters` gate, name
   * uniqueness, the opening row (exactly one on `the game starts`, and it is
   * the first row), and each trigger resolved — a room for a first visit, a
   * timer's qualified key, an entity or the story with a declared state.
   */
  private buildChapters(): void {
    const decl = this.chapterDecls[0];
    if (!decl) return;
    // The `use chapters` gate is validateIR's, over the lowered rows
    // (ADR-389 D4) — the block builds either way, so the rule has one home.
    const seen = new Set<string>();
    const openers: number[] = [];
    decl.rows.forEach((row, ordinal) => {
      if (seen.has(row.name)) {
        this.diagnostics.error('analysis.duplicate-chapter', `A chapter named \`${row.name}\` is already declared — names are what conditions say, one each.`, row.span);
        return;
      }
      seen.add(row.name);
      if (!row.trigger) return; // parse.chapter-no-trigger already reported
      const trigger = this.resolveChapterTrigger(row.trigger);
      if (!trigger) return;
      if (trigger.kind === 'game-starts') openers.push(ordinal);
      this.chapterDefs.push({ name: row.name, title: row.title, description: row.description ?? '', ordinal, trigger, span: row.span });
    });
    if (openers.length === 0) {
      this.diagnostics.error(
        'analysis.chapter-no-opening',
        'A story with `use chapters` opens a chapter when the game starts — give the first row `begins when the game starts`.', // ADR-330 D2
        decl.span,
      );
    } else if (openers.length > 1) {
      this.diagnostics.error(
        'analysis.chapter-two-openings',
        'Only one chapter begins when the game starts — this is the second row on that moment.',
        decl.rows[openers[1]].span,
      );
    } else if (openers[0] !== 0) {
      this.diagnostics.error(
        'analysis.chapter-opening-not-first',
        'The chapter that begins when the game starts must be the first row — chapters are in declaration order, and nothing can begin before the opening.', // ADR-330 D1/D3
        decl.rows[openers[0]].span,
      );
    }
  }

  /** Resolve one chapter trigger (ADR-330 D2), or null after reporting. */
  private resolveChapterTrigger(t: ChapterTrigger): IRChapterTrigger | null {
    switch (t.kind) {
      case 'game-starts':
        return { kind: 'game-starts' };
      case 'first-visit': {
        const id = this.resolveEntityId(t.room);
        if (id === null) return null; // already reported
        const sym = this.byId.get(id);
        if (!sym || !isKindDecl(sym.decl, 'room')) {
          this.diagnostics.error('analysis.chapter-visit-not-room', `\`${t.room.words.join(' ')}\` is not a room — a chapter begins on the first visit to a ROOM.`, t.room.span);
          return null;
        }
        return { kind: 'first-visit', room: id };
      }
      case 'timer-expires': {
        const ref = this.timerRefOf(t.timer, STORY_SCOPE);
        if (ref === null) {
          const candidates = [...this.timers.values()].map((x) => (x.owner === null ? x.name : `the ${x.owner}'s ${x.name}`));
          const written = t.timer.kind === 'ref' ? t.timer.ref.words.join(' ') : t.timer.kind === 'bare' ? t.timer.words.join(' ') : t.timer.kind === 'possessive' ? t.timer.field.join(' ') : '<value>';
          this.diagnostics.error('analysis.unknown-timer', `\`${written}\` is not a declared timer of the story${this.suggestText(written, candidates)} — from the chapter table, name an owner's timer by its possessive.`, t.span);
          return null;
        }
        const key = this.timerEventKeyOf(ref, t.span, 'begins when … expires');
        return key === null ? null : { kind: 'timer-expires', timer: key };
      }
      case 'becomes': {
        const anchor = this.resolveStepAnchor({ timing: 'becomes', owner: t.owner, state: t.state, span: t.span });
        if (!anchor) return null;
        return { kind: 'becomes', owner: anchor.owner, state: anchor.state, ...(anchor.group === undefined ? {} : { group: anchor.group }) };
      }
    }
  }

  /**
   * The timer a value names, or null: a bare name resolves owner-first
   * (the scope's owner, the player inside the player's block) then the
   * story's; a possessive names its owner outright (ADR-325 D3c).
   */
  private timerRefOf(expr: ValueExpr, scope: Scope): TimerRef | null {
    if (expr.kind === 'ref' && expr.ref.words.length === 1) {
      const name = expr.ref.words[0];
      const ownerId = scope.owner?.id ?? null;
      if (ownerId !== null && this.timers.has(qualifiedTimerKey(name, ownerId))) return { name, owner: { kind: 'entity', id: ownerId } };
      if (this.timers.has(name)) return { name, owner: null };
      return null;
    }
    if (expr.kind === 'bare' && expr.words.length === 1) {
      return this.timerRefOf({ kind: 'ref', ref: { kind: 'name', article: null, words: expr.words, span: expr.span }, span: expr.span }, scope);
    }
    if (expr.kind === 'possessive' && expr.field.length === 1) {
      const name = expr.field[0];
      const base = this.possessiveBase(expr, scope);
      if (base.kind === 'player') return this.playerOwnsTimer(name) ? { name, owner: { kind: 'player' } } : null;
      const ownerId = base.kind === 'entity' ? base.id : base.kind === 'it' ? scope.owner?.id ?? null : null;
      if (ownerId === null) return null;
      return this.timers.has(qualifiedTimerKey(name, ownerId)) ? { name, owner: { kind: 'entity', id: ownerId } } : null;
    }
    return null;
  }

  /**
   * The fixed key of the timer an event names (`when … expires`, a chapter
   * trigger). An event is wired at load, so it names one timer: `the
   * player's` stands for the one playable character, and with two or more
   * it names nobody in particular and is refused — the author names the person.
   */
  private timerEventKeyOf(ref: TimerRef, span: Span, construct: string): string | null {
    if (ref.owner === null) return qualifiedTimerKey(ref.name, null);
    if (ref.owner.kind === 'entity') return qualifiedTimerKey(ref.name, ref.owner.id);
    const playable = this.playableIds();
    if (playable.length >= 2) {
      const names = playable.map((id) => this.byId.get(id)?.decl.name.words.join(' ') ?? id);
      this.diagnostics.error(
        'analysis.timer-event-names-the-player',
        `\`${construct}\` on \`the player's ${ref.name}\` cannot say whose — ${names.length} characters are playable (${names.join(', ')}), and each has their own. Name the person: \`when ${names[0]}'s ${ref.name} expires\`.`,
        span,
      );
      return null;
    }
    return qualifiedTimerKey(ref.name, playable[0] ?? 'player');
  }

  /** Resolve a timer reference for a verb or clause head; errors name the verb. */
  private resolveTimerRef(expr: ValueExpr, scope: Scope, span: Span, verb: string): TimerRef | null {
    const ref = this.timerRefOf(expr, scope);
    if (ref !== null) return ref;
    const written =
      expr.kind === 'ref' ? expr.ref.words.join(' ')
      : expr.kind === 'bare' ? expr.words.join(' ')
      : expr.kind === 'possessive' ? expr.field.join(' ')
      : '<value>';
    // A tally named where a timer is wanted is its own error (D3).
    const ownerCounters = scope.owner ? this.entityCounterNames.get(scope.owner.id) : undefined;
    const isTally =
      ((expr.kind === 'ref' || expr.kind === 'bare') && (this.storyCounterNames.has(written) || ownerCounters?.has(written) === true)) ||
      (expr.kind === 'possessive' && [...this.entityCounterNames.values()].some((set) => set.has(written)));
    if (isTally) {
      this.diagnostics.error(
        'analysis.timer-verb-on-tally',
        `\`${verb}\` acts on a timer, not a tally — \`${written}\` is a counter; it is \`raise\`d, \`lower\`ed, or \`set\`.`,
        span,
      );
      return null;
    }
    // Suggest the reachable spellings: a same-named timer elsewhere is
    // offered by its possessive, never by the bare name that just failed.
    const candidates = [...this.timers.values()].map((t) => (t.owner === null ? t.name : `the ${t.owner}'s ${t.name}`));
    this.diagnostics.error(
      'analysis.unknown-timer',
      `\`${written}\` is not a declared timer${scope.owner ? ` of \`${scope.owner.id}\` or the story` : ''}${this.suggestText(written, candidates)}.`,
      span,
    );
    return null;
  }

  /** `when <timer> expires [, while <cond>]` (ADR-325 D3e) on an owner. */
  private buildTimerClause(clause: TimerClause, scope: Scope, ownerKey: string, index: number): IRTimerClause {
    const ref = this.resolveTimerRef(clause.timer, scope, clause.span, 'when … expires');
    const timer = (ref && this.timerEventKeyOf(ref, clause.span, 'when … expires')) ?? '';
    const condition = clause.condition ? this.resolveCondition(clause.condition, scope) : null;
    const body = clause.body.map((st, i) => this.resolveStatement(st, scope, `${ownerKey}.expires-${index}.${i}`));
    this.checkPhaseOrder(clause.body, { ended: null });
    return { timer, condition, body, span: clause.span };
  }

  /**
   * `when <entity> moves [, while <cond>]` (ADR-325 D3h): the mover must be
   * an entity or the player — a value of any other shape has no actor.
   * @param ownerKey the owner's IR id (statement-path prefix, ADR-289 D2)
   * @param index position among the owner's move clauses
   */
  private buildMoveClause(clause: MoveClause, scope: Scope, ownerKey: string, index: number): IRMoveClause {
    const mover = this.resolveValue(clause.mover, scope);
    if (mover.kind !== 'entity' && mover.kind !== 'player') {
      this.diagnostics.error(
        'analysis.move-clause-mover',
        '`when <entity> moves` names who moves — an entity or the player.',
        clause.mover.span,
      );
    }
    const condition = clause.condition ? this.resolveCondition(clause.condition, scope) : null;
    const body = clause.body.map((st, i) => this.resolveStatement(st, scope, `${ownerKey}.moves-${index}.${i}`));
    this.checkPhaseOrder(clause.body, { ended: null });
    const place = clause.place && clause.place.words.length > 0 ? this.resolveEntityId(clause.place) : null;
    return { mover, ...(clause.place ? { place: place ?? '' } : {}), condition, body, span: clause.span };
  }

  /**
   * Lower a place (ADR-325 D1–D2) onto the existing IR value shapes — no new
   * IR kind: `<owner>'s location` is the `location` field read, `here` is
   * that read on the player, `offstage` is the `offstage` symbol the loader
   * treats as "no location".
   */
  /**
   * Does this owner value carry the named counter (ADR-264 D3)? An entity
   * or `it` owner by its registry; the player role (GH #613) when every
   * `playable` character declares it, since the role may move to any of them.
   */
  private ownsCounter(owner: IRValue, ownerId: string | null, counter: string): boolean {
    if (owner.kind === 'player') return this.playableLackingCounter(counter) === null;
    return ownerId !== null && (this.entityCounterNames.get(ownerId)?.has(counter) ?? false);
  }

  /**
   * The first `playable` character that lacks the named counter, or null
   * when every one declares it. With no playable character at all the role
   * has no holder, reported as `player`.
   */
  private playableLackingCounter(counter: string): string | null {
    const playable = this.playableIds();
    if (playable.length === 0) return 'player';
    for (const id of playable) {
      if (!this.entityCounterNames.get(id)?.has(counter)) return id;
    }
    return null;
  }

  /** The `playable` characters' ids, in declaration order. */
  private playableIds(): string[] {
    return [...this.byId.values()].filter((sym) => isPlayableDecl(sym.decl)).map((sym) => sym.id);
  }

  /**
   * The timer defs a reference may name: one for an entity's or the story's,
   * one per playable character for the player's (the role may move to any of
   * them), or `player`'s own when nobody is playable.
   */
  /** The stages every timer a value may name has: the player's may be any playable character's. */
  private stagesOf(timer: Extract<IRValue, { kind: 'timer' }>): string[] {
    const defs = timer.owner?.kind === 'unresolved' ? [] : this.timerDefsOf({ name: timer.name, owner: timer.owner as TimerRef['owner'] });
    return defs.length > 0 ? defs[0].states.filter((s) => defs.every((d) => d.states.includes(s))) : [];
  }

  private timerDefsOf(ref: TimerRef): TimerDecl[] {
    const owners = ref.owner === null ? [null]
      : ref.owner.kind === 'entity' ? [ref.owner.id]
      : this.playableIds().length > 0 ? this.playableIds() : ['player'];
    return owners.map((owner) => this.timers.get(qualifiedTimerKey(ref.name, owner))).filter((t): t is TimerDecl => t !== undefined);
  }

  /** Does the player role carry this timer — every playable character holds one by that name? */
  private playerOwnsTimer(name: string): boolean {
    const playable = this.playableIds();
    if (playable.length === 0) return this.timers.has(qualifiedTimerKey(name, 'player'));
    return playable.every((id) => this.timers.has(qualifiedTimerKey(name, id)));
  }

  /**
   * Is this value a declared counter (ADR-264) — a bare name in the story
   * registry, or `<entity>'s <name>` / `its <name>` in the owner's? Returns
   * the counter name and owner value, or null when it names no counter.
   * Diagnostics-free: a probe for verbs (`set`) that accept other targets.
   */
  private counterTargetOf(target: ValueExpr, scope: Scope): { counter: string; owner: IRValue | null } | null {
    if (target.kind === 'possessive') {
      const counter = target.field.join(' ');
      const owner = this.possessiveBase(target, scope);
      const ownerId = owner.kind === 'entity' ? owner.id : owner.kind === 'it' ? scope.owner?.id ?? null : null;
      if (this.ownsCounter(owner, ownerId, counter)) return { counter, owner };
      return null;
    }
    const counter = target.kind === 'ref' ? target.ref.words.join(' ') : target.kind === 'bare' ? target.words.join(' ') : null;
    if (counter !== null && this.storyCounterNames.has(counter)) return { counter, owner: null };
    return null;
  }

  /** Lower a `landing` line (ADR-325 D5); unresolved rooms are dropped (already reported). */
  private buildLanding(landing: LandingDecl): IRLanding {
    const rooms = landing.rooms.map((r) => this.resolveEntityId(r)).filter((id): id is string => id !== null);
    return { rooms, strategy: landing.strategy, span: landing.span };
  }

  /**
   * ADR-325 D5: a region is a place only once it names a landing. Fires on
   * a region used as a destination or as the owner of `'s location`.
   * A MEMBERSHIP test (`is in <region>`, GH #339) is exempt: asking where
   * someone is needs no put-destination, so `resolvePlace` skips this gate
   * for the bare-name arm in membership mode.
   */
  private checkRegionPlace(value: IRValue, span: Span): void {
    if (value.kind !== 'entity') return;
    const sym = this.byId.get(value.id);
    if (!sym) return;
    const isRegion = isKindDecl(sym.decl, 'region');
    if (isRegion && !sym.decl.landing) {
      this.diagnostics.error(
        'analysis.region-not-a-place',
        `\`${sym.decl.name.words.join(' ')}\` is a region with no \`landing\` line — a region is a place only once it says where things put in it land.`,
        span,
      );
    }
  }

  private resolvePlace(place: PlaceExpr, scope: Scope, purpose: 'destination' | 'membership' = 'destination'): IRValue {
    switch (place.kind) {
      case 'name': {
        const value = this.resolveEntityValue(place.ref, scope);
        // GH #339: a membership test may name a landing-less region — the
        // landing gate is a destination concern (ADR-325 D5). `'s location`
        // stays gated in both modes: a region's location IS its landing.
        if (purpose === 'destination') this.checkRegionPlace(value, place.ref.span);
        return value;
      }
      case 'location': {
        const owner = this.resolveValue(place.owner, scope);
        this.checkRegionPlace(owner, place.owner.span);
        return { kind: 'field', base: owner, field: 'location' };
      }
      case 'here':
        return { kind: 'field', base: { kind: 'player' }, field: 'location' };
      case 'offstage':
        return { kind: 'symbol', name: 'offstage' };
      case 'adjacent-room':
        // ADR-326 D1: a computed place — the loader draws it at effect time.
        return { kind: 'symbol', name: 'adjacent-room' };
    }
  }

  private resolveEntityValue(ref: NameRef, scope: Scope): IRValue {
    // `holds nothing` — the empty-contents idiom, not an entity lookup.
    if (ref.words.length === 1 && ref.words[0].toLowerCase() === 'nothing') {
      return { kind: 'symbol', name: 'nothing' };
    }
    const value = this.resolveRefValue(ref, scope);
    return value;
  }

  /**
   * Resolve a name to an entity ID: exact name → exact alias → unique
   * in-order word-subset match. Ambiguity and misses are errors (with
   * rename/nearest suggestions) — never a guess.
   */
  private resolveEntityId(ref: NameRef): string | null {
    const lower = ref.words.join(' ').toLowerCase();
    // ADR-327 D10: `the player` names the ROLE, not an entity — there is no
    // player block any more. `player` is the sentinel id the loader resolves
    // against the world's player character at run time, exactly as `define timer … for
    // the player` already did.
    if (PLAYER_WORDS.has(lower)) return 'player';

    const exact = this.entities.filter((e) => e.nameLower === lower);
    if (exact.length === 1) return exact[0].id;

    const byAlias = this.entities.filter((e) => e.aka.includes(lower));
    if (byAlias.length === 1) return byAlias[0].id;
    if (byAlias.length > 1) {
      this.diagnostics.error(
        'analysis.ambiguous-reference',
        `\`${ref.words.join(' ')}\` is ambiguous — it could be ${byAlias.map((e) => `\`${e.nameLower}\``).join(' or ')}. Use the full name, or rename an alias.`,
        ref.span,
      );
      return null;
    }

    const refWords = ref.words.map((w) => w.toLowerCase());
    const subset = this.entities.filter((e) => isInOrderSubset(refWords, e.nameWords));
    if (subset.length === 1) return subset[0].id;
    if (subset.length > 1) {
      this.diagnostics.error(
        'analysis.ambiguous-reference',
        `\`${ref.words.join(' ')}\` is ambiguous — it could be ${subset.map((e) => `\`${e.nameLower}\``).join(' or ')}. Use the full name, or rename an alias.`,
        ref.span,
      );
      return null;
    }

    const candidates = [
      ...this.entities.map((e) => e.nameLower),
      ...this.entities.flatMap((e) => e.aka),
    ];
    this.diagnostics.error(
      'analysis.unknown-entity',
      `No entity named \`${ref.words.join(' ')}\`${this.suggestText(lower, candidates)}.`,
      ref.span,
    );
    return null;
  }

  // ---------------------------------------------------------- conditions

  private resolveCondition(cond: ConditionNode, scope: Scope): IRCondition {
    switch (cond.kind) {
      case 'or':
      case 'and':
        return { kind: cond.kind, operands: cond.operands.map((o) => this.resolveCondition(o, scope)) };
      case 'not':
        return { kind: 'not', operand: this.resolveCondition(cond.operand, scope) };
      case 'chance':
        return { kind: 'chance', n: cond.n };
      case 'chapter': {
        // ADR-330 D5: the row's name → its ordinal, under the `use` gate.
        // Read off the AST, not the built tables: a `phrase detail` gate
        // resolves in pass 1, before `use` lines and chapter rows are built.
        const block = this.ast.declarations.find((d): d is DefineChapters => d.kind === 'define-chapters');
        if (!block && !(this.ast.header?.uses ?? []).some((u) => u.name === 'chapters')) {
          // No block and no use line: the name resolves nowhere, and the fix
          // is the use line — validateIR names it over the lowered condition
          // (ADR-389 D4). With the use line, the empty row set below is the
          // unknown-chapter report.
          return { kind: 'chapter', relation: cond.relation, ordinal: -1 };
        }
        const rows = block?.rows ?? [];
        const ordinal = rows.findIndex((r) => r.name === cond.name);
        if (ordinal < 0) {
          const names = rows.map((r) => r.name);
          this.diagnostics.error('analysis.unknown-chapter', `\`${cond.name}\` is not a declared chapter${this.suggestText(cond.name, names)} — the names are the \`define chapters\` rows: ${names.join(', ') || '(none)'}.`, cond.span);
          return { kind: 'chapter', relation: cond.relation, ordinal: -1 };
        }
        return { kind: 'chapter', relation: cond.relation, ordinal };
      }
      case 'client-has': {
        // ADR-216: capability words are the closed platform flag set —
        // validated here, lowered to the camelCase platform key.
        if (!CLIENT_CAPABILITY_FLAGS.has(cond.capability)) {
          this.diagnostics.error(
            'analysis.unknown-capability',
            `\`${cond.capability}\` is not a client capability flag${this.suggestText(cond.capability, [...CLIENT_CAPABILITY_FLAGS])}.`,
            cond.span,
          );
        }
        return { kind: 'client-has', capability: capabilityKeyOf(cond.capability) };
      }
      case 'condition-ref': {
        if (this.conditionNames.has(cond.name)) {
          // Never-guess gate (grammar log 2026-07-11): an OPEN condition is a
          // selection over `it` — as a bare truth test it needs `it` in scope.
          if (this.openConditions.get(cond.name) && !scopeHasIt(scope)) {
            this.diagnostics.error(
              'analysis.open-condition-truth',
              `\`${cond.name}\` is an open condition (it references \`it\`) — here there is no \`it\` to test. Use \`any ${cond.name}\` to test for a matching entity, \`no ${cond.name}\` to test for none, or a closed condition.`,
              cond.span,
            );
          }
          return { kind: 'condition', name: cond.name };
        }
        // A story state reads as a phase test (`while after-hours`, D2).
        if (this.storyStates.includes(cond.name)) return this.storyStateOf(cond.name, cond.span);
        this.diagnostics.error(
          'analysis.unknown-condition',
          `\`${cond.name}\` is not a declared condition or story state${this.suggestText(cond.name, [...this.conditionNames, ...this.storyStates])}.`,
          cond.span,
        );
        return { kind: 'condition', name: cond.name };
      }
      case 'actor-has': {
        if (!scope.actor) {
          this.diagnostics.error(
            'analysis.holding-without-actor',
            `\`${cond.word}\` is asked of whoever a clause's head says is acting, and nobody is acting here — name them: \`the player ${cond.word === 'holding' ? 'holds' : 'wears'} …\`.`,
            cond.span,
          );
          return { kind: 'condition', name: '' };
        }
        return {
          kind: 'predicate',
          pred: cond.word === 'holding' ? 'holds' : 'wears',
          negated: false,
          subject: scope.actor,
          object: this.resolveEntityValue(cond.thing, scope),
        };
      }
      case 'any-of':
      case 'none-of':
        // E1/E2 (ratchet 2026-07-12): existential / negated existential
        // over a named OPEN condition. Closed, story-state, and unknown
        // names are load errors — never a guess.
        this.requireOpenCondition(cond.condition, cond.span, cond.kind === 'any-of' ? 'any' : 'no');
        return { kind: cond.kind, condition: cond.condition };
      case 'subject-changes':
        // ADR-320 D9: the scene's thread-abandonment notice — no operands;
        // evaluation is the scene runtime's.
        this.requireDialogueScope('subject changes', scope, cond.span);
        return { kind: 'subject-changes' };
      case 'asked':
        // ADR-320 D4: repetition word over the enclosing row's topic —
        // words are the parser's closed set; the runtime owns the counting.
        this.requireDialogueScope(`asked ${cond.word}`, scope, cond.span);
        return { kind: 'asked', word: cond.word };
      case 'predicate': {
        // GH #705: `the story is [not] <state>` reads the story object's
        // state — the read that matches `change the story to <state>`. The
        // story is not an entity, so it is taken here, before resolution.
        if (isStorySubject(cond.subject)) {
          const storyRead = this.resolveStoryPredicate(cond.predicate);
          if (storyRead !== null) return storyRead;
        }
        // GH #366: an entity's OWN declared state wins a colliding platform
        // word — the rule resolveIsObject already applies to mood words. A
        // recency word (`fresh`) or `concluded` read against a subject that
        // declares it as a state is that state test, not a topic or thread
        // read, so it re-enters here as an ordinary `is <state>` predicate.
        if (cond.predicate.kind === 'recency' || cond.predicate.kind === 'concluded') {
          const word = cond.predicate.kind === 'recency' ? cond.predicate.word : 'concluded';
          if (this.subjectDeclaresState(cond.subject, word, scope)) {
            return this.resolveCondition(
              {
                ...cond,
                predicate: { kind: 'is', negated: cond.predicate.negated, value: { kind: 'bare', words: [word], span: cond.predicate.span }, span: cond.predicate.span },
              },
              scope,
            );
          }
        }
        // ADR-320 D6/D9: recency and discussed-ness take the SUBJECT as a
        // topic, not an entity — intercept before entity resolution, and
        // normalize exactly as `knows` topics do.
        if (cond.predicate.kind === 'recency' || cond.predicate.kind === 'was-discussed') {
          const topicWords =
            cond.subject.kind === 'ref' ? cond.subject.ref.words
            : cond.subject.kind === 'bare' ? cond.subject.words
            : null;
          if (!topicWords || topicWords.length === 0) {
            this.diagnostics.error(
              cond.predicate.kind === 'recency' ? 'analysis.recency-topic' : 'analysis.discussed-topic',
              `Expected a topic name before \`${cond.predicate.kind === 'recency' ? `is ${cond.predicate.word}` : 'was discussed'}\` — the subject is the topic being tested.`,
              cond.predicate.span,
            );
            return { kind: 'condition', name: '' };
          }
          const topic = normalizeTopic(topicWords.join(' '));
          if (cond.predicate.kind === 'recency') {
            const node: IRCondition = { kind: 'recency', topic, word: cond.predicate.word };
            return cond.predicate.negated ? { kind: 'not', operand: node } : node;
          }
          this.requireDialogueScope('was discussed', scope, cond.predicate.span);
          return { kind: 'discussed', topic };
        }
        // ADR-320 D14: `<thread> is concluded` takes the SUBJECT as a
        // thread key — intercept before entity resolution, and validate
        // the key against the story's declared `define conversation`
        // blocks (a typo here would otherwise be silently false forever).
        if (cond.predicate.kind === 'concluded') {
          this.requireDialogueScope('is concluded', scope, cond.predicate.span);
          const threadWords =
            cond.subject.kind === 'ref' ? cond.subject.ref.words
            : cond.subject.kind === 'bare' ? cond.subject.words
            : null;
          if (!threadWords || threadWords.length === 0) {
            this.diagnostics.error(
              'analysis.concluded-thread',
              'Expected a thread key before `is concluded` — the subject is the `define conversation` key being tested.',
              cond.predicate.span,
            );
            return { kind: 'condition', name: '' };
          }
          const thread = normalizeTopic(threadWords.join(' '));
          if (!this.conversationKeys.has(thread)) {
            this.diagnostics.error(
              'analysis.unknown-conversation',
              `\`${thread}\` is not a declared conversation — \`is concluded\` tests a \`define conversation\` key${this.suggestText(thread, [...this.conversationKeys])}.`,
              cond.predicate.span,
            );
            return { kind: 'condition', name: '' };
          }
          const node: IRCondition = { kind: 'concluded', thread };
          return cond.predicate.negated ? { kind: 'not', operand: node } : node;
        }
        const subject = this.resolveValue(cond.subject, scope);
        if (cond.plural) this.checkPluralWord(cond.plural, subject, cond.predicate);
        switch (cond.predicate.kind) {
          case 'is': {
            const object = this.resolveIsObject(cond.predicate.value, subject, scope, cond.predicate.span);
            // The bare word of a named group is that group, so that two ways of
            // writing one test are one test.
            const group = object.kind === 'symbol' ? this.groupOfWord(subject, object.name, scope) : null;
            if (group !== null) return { kind: 'predicate', pred: 'is', negated: cond.predicate.negated, subject: { kind: 'state', base: subject, group }, object };
            if (subject.kind === 'state' && subject.base.kind === 'story' && object.kind === 'symbol') {
              const node: IRCondition = { kind: 'story-state', state: object.name, ...(subject.group === null ? {} : { group: subject.group }) };
              return cond.predicate.negated ? { kind: 'not', operand: node } : node;
            }
            return { kind: 'predicate', pred: 'is', negated: cond.predicate.negated, subject, object };
          }
          case 'compare': {
            // ADR-264 D3: numeric comparison — the left operand must be a
            // counter (the only numeric value a condition reads); a bare/
            // possessive name that isn't one is a typo, not a silent symbol.
            if (subject.kind !== 'counter') {
              const name =
                cond.subject.kind === 'ref' ? cond.subject.ref.words.join(' ')
                : cond.subject.kind === 'possessive' ? cond.subject.field.join(' ')
                : '<value>';
              this.diagnostics.error('analysis.unknown-counter', `\`${name}\` is not a declared counter — a comparison reads a counter.`, cond.predicate.span);
            }
            return { kind: 'compare', op: cond.predicate.op, left: subject, right: this.resolveValue(cond.predicate.value, scope) };
          }
          case 'is-a':
            return {
              kind: 'predicate',
              pred: 'is-a',
              negated: cond.predicate.negated,
              subject,
              object: { kind: 'symbol', name: cond.predicate.classifier.join(' ') },
            };
          case 'is-in':
          case 'is-on': {
            const object = this.resolvePlace(cond.predicate.place, scope, 'membership');
            this.checkPlaceWord(cond.predicate.kind === 'is-in' ? 'in' : 'on', object, cond.predicate.span);
            return { kind: 'predicate', pred: cond.predicate.kind, negated: cond.predicate.negated, subject, object };
          }
          case 'timer-has': {
            // ADR-325 D3d: `has started` / `has expired` read a timer's lifecycle.
            if (subject.kind !== 'timer') {
              this.diagnostics.error('analysis.unknown-timer', `\`has ${cond.predicate.what}\` reads a timer — the subject is not a declared timer.`, cond.predicate.span);
              return { kind: 'condition', name: '' };
            }
            const node: IRCondition = { kind: 'timer-has', name: subject.name, owner: subject.owner, what: cond.predicate.what };
            return cond.predicate.negated ? { kind: 'not', operand: node } : node;
          }
          case 'is-here': {
            // Z4 deictic: entity-valued subjects only — a literal can
            // never be "here", so reject at load rather than evaluating
            // to a silent false. (A no-LOCATION entity evaluating false
            // is a runtime semantic, not a load-time check.)
            if (subject.kind === 'literal' || subject.kind === 'symbol' || subject.kind === 'story') {
              this.diagnostics.error(
                'analysis.here-subject',
                '`is here` needs an entity subject — the deictic tests whether the subject shares the player\'s location.',
                cond.predicate.span,
              );
            }
            return {
              kind: 'predicate',
              pred: 'is-here',
              negated: cond.predicate.negated,
              subject,
              object: { kind: 'symbol', name: 'here' },
            };
          }
          case 'has':
          case 'holds':
          case 'wears':
            return {
              kind: 'predicate',
              pred: cond.predicate.kind,
              negated: false,
              subject,
              object: this.resolveEntityValue(cond.predicate.thing, scope),
            };
          case 'can':
            // Phase B (§2.7): resolution matches has/holds; evaluation lands
            // with the loader phases.
            return {
              kind: 'predicate',
              pred: `can-${cond.predicate.ability}`,
              negated: false,
              subject,
              object: this.resolveEntityValue(cond.predicate.thing, scope),
            };
          case 'remembers':
          case 'has-seen':
          case 'has-examined': {
            const name = cond.subject.kind === 'ref' ? writtenName(cond.subject.ref) : cond.subject.kind === 'bare' ? cond.subject.words.join(' ') : cond.subject.kind === 'literal' ? cond.subject.value : 'this';
            this.checkRememberer(subject, name, cond.subject.span);
            return { kind: 'predicate', pred: cond.predicate.kind, negated: false, subject, object: this.resolveMemorySubject(cond.predicate.thing, scope) };
          }
          case 'feels':
            return { kind: 'feels', subject, feeling: cond.predicate.feeling, target: this.resolveFeelingTarget(cond.predicate.target, scope) };
          case 'knows':
            // ADR-310 D13: held-topic predicate; topics normalize exactly
            // as the `knows` declaration line's do.
            return { kind: 'knows-topic', subject, topic: normalizeTopic(cond.predicate.topic.words.join(' ')) };
          case 'under-way':
          case 'at':
          case 'heading':
          case 'within':
          case 'in-irons':
            return this.resolveVehiclePredicate(cond, cond.predicate, subject, scope);
          case 'sails':
            return this.resolveSailsPredicate(cond, cond.predicate, scope);
          case 'in-sight':
          case 'sight-band':
            return this.resolveSightPredicate(cond.predicate, subject);
        }
      }
    }
  }

  /**
   * ADR-375 D1: a sailing word sits on an open vehicle — a vehicle of
   * another type is `sailing-not-open`, reported at the word. The word's
   * `use sailing` gate (`sailing-needs-use`) is validateIR's.
   * @param form the word as the author reads it, for the message
   * @param vehicle the vehicle the word names, when it names one
   */
  private requireSailing(form: string, span: Span, vehicle: VehicleDecl | null): void {
    // The words' `use sailing` gate is validateIR's, over the lowered
    // statements and conditions (ADR-389 D4); the vehicle's type is read here.
    if (vehicle && vehicle.movement !== 'open') {
      this.diagnostics.error(
        'analysis.sailing-not-open',
        `${form} is a sailing vehicle's, and sailing is \`movement: open\` — \`${vehicle.name}\` is ${vehicle.movement ? `\`movement: ${vehicle.movement}\`` : 'not one'}.`,
        span,
      );
    }
  }

  /**
   * `<vehicle>'s sails are <setting>` (ADR-375 D7): the subject is a sailing
   * vehicle that declares `sails:`, and the setting one of its own.
   */
  private resolveSailsPredicate(
    cond: Extract<ConditionNode, { kind: 'predicate' }>,
    predicate: Extract<Predicate, { kind: 'sails' }>,
    scope: Scope,
  ): IRCondition {
    const base = cond.subject.kind === 'possessive' ? this.possessiveBase(cond.subject, scope) : null;
    const vehicle = base?.kind === 'entity' ? this.vehicles.get(base.id) ?? null : null;
    this.requireSailing('`sails are <setting>`', predicate.span, vehicle);
    if (!vehicle) {
      this.diagnostics.error('analysis.not-a-vehicle', '`sails are <setting>` reads a vehicle\'s sails — name a vehicle as the owner.', predicate.span);
      return { kind: 'condition', name: '' };
    }
    this.checkSailSetting(vehicle, predicate.setting, predicate.span);
    const node: IRCondition = { kind: 'vehicle-sails', vehicle: { kind: 'entity', id: vehicle.id }, setting: predicate.setting };
    return predicate.negated ? { kind: 'not', operand: node } : node;
  }

  /** ADR-375 D7: a setting read or written is one the vehicle's `sails:` line names. */
  private checkSailSetting(vehicle: VehicleDecl, setting: string, span: Span): void {
    const sails = vehicleLineOf(vehicle.decl, 'sails');
    if (!sails) {
      this.diagnostics.error('analysis.sails-undeclared', `\`${vehicle.name}\` declares no \`sails:\` — nothing to set or read.`, span);
    } else if (!sails.settings.some((s) => s.word === setting)) {
      this.diagnostics.error('analysis.sails-unknown-setting', `\`${setting}\` is not a setting of \`${vehicle.name}\` — one of ${sails.settings.map((s) => `\`${s.word}\``).join(', ')}.`, span);
    }
  }

  /**
   * The sight reads (ADR-376 D7): `<thing> is in sight` and the three band
   * forms, seen from where the player looks. Any named entity may be the
   * subject; the words need `use expanses`.
   */
  private resolveSightPredicate(
    predicate: Extract<Predicate, { kind: 'in-sight' | 'sight-band' }>,
    subject: IRValue,
  ): IRCondition {
    // The words' `use expanses` gate is validateIR's, over the lowered condition.
    if (subject.kind !== 'entity') {
      this.diagnostics.error(
        'analysis.sight-subject',
        `\`is ${predicate.kind === 'in-sight' ? 'in sight' : predicate.band.replace(/-/g, ' ')}\` reads a thing's distance — name one as the subject.`,
        predicate.span,
      );
    }
    const node: IRCondition =
      predicate.kind === 'in-sight' ? { kind: 'in-sight', thing: subject } : { kind: 'sight-band', thing: subject, band: predicate.band };
    return predicate.negated ? { kind: 'not', operand: node } : node;
  }

  /**
   * The vehicle reads (ADR-366 D5, D5c, D5e): the subject names a vehicle
   * (`analysis.not-a-vehicle`) whose movement type takes the read
   * (`analysis.vehicle-condition-not-for-movement`). Negation wraps in `not`.
   */
  private resolveVehiclePredicate(
    cond: Extract<ConditionNode, { kind: 'predicate' }>,
    predicate: Extract<Predicate, { kind: 'under-way' | 'at' | 'heading' | 'within' | 'in-irons' }>,
    subject: IRValue,
    scope: Scope,
  ): IRCondition {
    const form =
      predicate.kind === 'under-way' ? 'is under way'
      : predicate.kind === 'at' ? 'is at <place>'
      : predicate.kind === 'in-irons' ? 'is in irons'
      : predicate.kind === 'within' ? 'is within <n> of …'
      : predicate.bearing !== undefined ? 'is heading <n> degrees'
      : 'is heading <direction>';
    // ADR-375 D1, D2, D5: `is in irons` and a bearing are `use sailing` vocabulary, on an open vehicle.
    if (predicate.kind === 'in-irons' || (predicate.kind === 'heading' && predicate.bearing !== undefined)) {
      this.requireSailing(`\`${form}\``, predicate.span, subject.kind === 'entity' ? this.vehicles.get(subject.id) ?? null : null);
    }
    const vehicle = subject.kind === 'entity' ? (this.vehicles.get(subject.id) ?? null) : null;
    if (!vehicle) {
      if (subject.kind === 'entity' && subject.id !== '') {
        this.diagnostics.error(
          'analysis.not-a-vehicle',
          `\`${form}\` reads a vehicle — \`${subject.id}\` is not \`a vehicle\`.`,
          predicate.span,
        );
      } else if (subject.kind !== 'entity') {
        this.diagnostics.error('analysis.not-a-vehicle', `\`${form}\` reads a vehicle — name one as the subject.`, predicate.span);
      }
      return { kind: 'condition', name: '' };
    }
    const row = vehicle.movement ? MOVEMENT_TABLE[vehicle.movement] : null;
    if (!row || !row.conditions.has(predicate.kind)) {
      this.diagnostics.error(
        'analysis.vehicle-condition-not-for-movement',
        `\`${form}\` is not a read of \`${vehicle.name}\`, ${vehicle.movement ? `\`movement: ${vehicle.movement}\`` : 'a vehicle with no movement type'}.`,
        predicate.span,
      );
    }
    const value: IRValue = { kind: 'entity', id: vehicle.id };
    let node: IRCondition;
    switch (predicate.kind) {
      case 'under-way':
        node = { kind: 'vehicle-under-way', vehicle: value };
        break;
      case 'at':
        node = { kind: 'vehicle-at', vehicle: value, place: this.resolveEntityValue(predicate.place, scope) };
        break;
      case 'heading':
        node = predicate.bearing !== undefined
          ? { kind: 'vehicle-heading', vehicle: value, bearing: predicate.bearing }
          : { kind: 'vehicle-heading', vehicle: value, direction: predicate.direction ?? 'north' };
        break;
      case 'in-irons':
        node = { kind: 'in-irons', vehicle: value };
        break;
      case 'within': {
        // ADR-376 D7: the point is a landmark of the vehicle's expanse, or coordinates inside it.
        const of = this.resolveExpanseTarget(vehicle, predicate.of, `\`${form}\``);
        node = { kind: 'vehicle-within', vehicle: value, distance: predicate.distance, of };
        break;
      }
    }
    return predicate.negated ? { kind: 'not', operand: node } : node;
  }

  /**
   * A point in an open vehicle's expanse (ADR-376 D3, D7): a landmark room
   * of the expanse the vehicle starts in (`analysis.not-a-destination`), or
   * literal coordinates inside its size (`analysis.coordinates-outside-expanse`).
   * @param vehicle the open vehicle whose expanse is read
   * @param target the written point
   * @param form the construct, for the message
   */
  private resolveExpanseTarget(vehicle: VehicleDecl, target: NameRef | CoordinatesExpr, form: string): IRValue | IRCoordinates {
    const placeId = vehicle.decl.placement ? this.findEntitySilent(vehicle.decl.placement.place)?.id ?? null : null;
    const expanse = placeId !== null ? this.expanses.get(placeId) : undefined;
    if (target.kind === 'coordinates') {
      if (expanse?.size && (target.x >= expanse.size.width || target.y >= expanse.size.height)) {
        this.diagnostics.error(
          'analysis.coordinates-outside-expanse',
          `${target.x}, ${target.y} lies outside \`${expanse.name}\`, which is ${expanse.size.width} by ${expanse.size.height}.`,
          target.span,
        );
      }
      return { x: target.x, y: target.y };
    }
    const id = this.resolveEntityId(target);
    if (id !== null && expanse && !expanse.landmarks.some((row) => this.findEntitySilent(row.room)?.id === id)) {
      this.diagnostics.error(
        'analysis.not-a-destination',
        `\`${target.words.join(' ')}\` is not a landmark of \`${expanse.name}\` — ${form} names one of its \`landmarks\`, or \`<x>, <y>\`.`,
        target.span,
      );
    }
    return id === null ? { kind: 'unresolved' } : { kind: 'entity', id };
  }

  /**
   * E1/E2/E3 never-guess gate: `any`/`no`/`each` (and `must be any`)
   * reference a declared OPEN condition. A closed condition revives the
   * pre-ownership gate verbatim (`analysis.closed-condition-selection`);
   * story states and unknown names get their own errors.
   */
  private requireOpenCondition(name: string, span: Span, form: 'any' | 'no' | 'each'): void {
    if (this.openConditions.get(name)) return;
    if (this.conditionNames.has(name)) {
      this.diagnostics.error(
        'analysis.closed-condition-selection',
        `\`${name}\` is a closed condition — it never mentions \`it\`, so it doesn't describe a thing. Reference \`it\` in the condition to make it a selection.`,
        span,
      );
      return;
    }
    if (this.storyStates.includes(name)) {
      this.diagnostics.error(
        'analysis.closed-condition-selection',
        `\`${name}\` is a story state (a truth test), not an open condition — \`${form}\` selects entities via a condition that references \`it\`.`,
        span,
      );
      return;
    }
    this.diagnostics.error(
      'analysis.unknown-condition',
      `\`${name}\` is not a declared condition${this.suggestText(name, [...this.conditionNames])}.`,
      span,
    );
  }

  /**
   * A predicate whose subject is `the story` (GH #705). The story object has
   * one readable thing, its state, so `is [not] <state>` lowers to the same
   * `story-state` node the bare state word does, and every other predicate
   * is refused by name instead of failing entity resolution.
   *
   * A recency word, `concluded` or `was discussed` keeps its topic or thread
   * reading (a topic may be called `story`) unless the story declares the
   * word as a state; those return null and the caller carries on.
   *
   * @param predicate the predicate after the subject `the story`
   * @returns the lowered condition, an empty condition after an error, or
   *   null when the predicate is not a read of the story object
   */
  private resolveStoryPredicate(predicate: Predicate): IRCondition | null {
    const read = (state: string, negated: boolean): IRCondition => {
      const node = this.storyStateOf(state, predicate.span);
      return negated ? { kind: 'not', operand: node } : node;
    };
    if (predicate.kind === 'recency') {
      return this.storyStates.includes(predicate.word) ? read(predicate.word, predicate.negated) : null;
    }
    if (predicate.kind === 'concluded') {
      return this.storyStates.includes('concluded') ? read('concluded', predicate.negated) : null;
    }
    if (predicate.kind === 'was-discussed') return null;
    if (predicate.kind === 'is') {
      const value = predicate.value;
      const words = value.kind === 'ref' ? value.ref.words : value.kind === 'bare' ? value.words : null;
      if (words && words.length === 1) {
        const word = words[0];
        if (this.storyStates.includes(word)) return read(word, predicate.negated);
        this.diagnostics.error(
          'analysis.undeclared-state',
          this.storyStates.length === 0
            ? `\`${word}\` is not a state of the story — the story declares no states. Add a \`states:\` line to the story header.`
            : `\`${word}\` is not a declared state of the story${this.suggestText(word, this.storyStates)}.`,
          predicate.span,
        );
        return { kind: 'condition', name: '' };
      }
    }
    this.diagnostics.error(
      'analysis.story-predicate',
      'The story has only a state to read — write `the story is <state>` or `the story is not <state>`.',
      predicate.span,
    );
    return { kind: 'condition', name: '' };
  }

  /**
   * `are` and `do` are for a plural thing (ADR-423 change 11). A subject
   * known only in play may be plural, so it passes.
   */
  private checkPluralWord(plural: { word: 'are' | 'do'; span: Span }, subject: IRValue, predicate: Predicate): void {
    const base = subject.kind === 'state' ? null : subject;
    const sym = base?.kind === 'entity' ? this.byId.get(base.id) : undefined;
    const singular = sym ? !hasAdjectiveDecl(sym.decl, 'plural') : subject.kind === 'state' || subject.kind === 'machine' || subject.kind === 'player' || subject.kind === 'story';
    if (!singular) return;
    const instead = plural.word === 'are' ? 'is' : 'does';
    this.diagnostics.error(
      'analysis.plural-word',
      `\`${plural.word}\` is for a thing marked \`plural\`${sym ? `, and ${sym.nameLower} is not` : ''}. Write \`${instead}\`.`,
      plural.span.line === predicate.span.line ? plural.span : predicate.span,
    );
  }

  /**
   * A thing is asked about with the word it was placed with (ADR-423 change
   * 39): `on` for a surface, `in` for a room, a region or a container, and
   * a vehicle's own word. A place known only in play takes either.
   */
  private checkPlaceWord(word: 'in' | 'on', place: IRValue, span: Span): void {
    const sym = place.kind === 'entity' ? this.byId.get(place.id) : undefined;
    if (!sym) return;
    const is = (kind: string) => isKindDecl(sym.decl, kind) || hasAdjectiveDecl(sym.decl, kind);
    const carriesLine = sym.decl.vehicleLines.find((line) => line.key === 'carries');
    const carries = carriesLine?.key === 'carries' ? carriesLine.value : undefined;
    const surface = carries === 'on' || is('supporter');
    const inside = carries === 'in' || is('room') || is('region') || is('container');
    // A thing that is neither keeps `is in`, which asks who or what holds something.
    if (word === 'on' ? surface : inside || !surface) return;
    const name = sym.nameLower;
    const other = word === 'in' ? 'on' : 'in';
    this.diagnostics.error(
      'analysis.place-word',
      word === 'in'
        ? `Things are put on ${name}, not in it. Write \`is ${other} ${name}\`.`
        : `${name} is not a surface. Write \`is ${other} ${name}\`.`,
      span,
    );
  }

  /**
   * The object of `is` may be a state of the subject entity, a trait
   * adjective, a literal, or an entity. A bare word that is none of these
   * is the unknown-value gate (with nearest-valid suggestions).
   */
  private resolveIsObject(expr: ValueExpr, subject: IRValue, scope: Scope, span: Span): IRValue {
    if (expr.kind === 'literal') return this.resolveValue(expr, scope);

    const words =
      expr.kind === 'ref' ? expr.ref.words : expr.kind === 'bare' ? expr.words : null;
    if (words && words.length === 1) {
      const word = words[0];
      // ADR-325 D3d: a timer subject reads its own named turns; `expired`
      // is the lifecycle's word (`has expired`), never `is expired`.
      if (subject.kind === 'timer') {
        if (word === 'expired') {
          this.diagnostics.error('analysis.timer-is-expired', '`is expired` is not a read — write `has expired` (the lifecycle), or name one of the timer\'s stages.', span);
          return { kind: 'symbol', name: word };
        }
        // The player's timer may be any playable character's: the turn must be one of every one's.
        const turns = this.stagesOf(subject);
        if (turns.includes(word)) return { kind: 'symbol', name: word };
        this.diagnostics.error(
          'analysis.unknown-timer-state',
          `\`${word}\` is not a stage of the timer \`${subject.name}\`${this.suggestText(word, turns)}.`,
          span,
        );
        return { kind: 'symbol', name: word };
      }
      // ADR-423 changes 13 and 16: a named group, or a machine, reads only its own states.
      const states = this.statesOfValue(subject, scope);
      if (states !== null) {
        if (subject.kind === 'state' && subject.base.kind === 'it' && subject.group !== null) this.checkCarriersHave(subject.group, scope, span);
        if (!states.words.includes(word)) {
          this.diagnostics.error('analysis.undeclared-state', `\`${word}\` is not a state of ${states.of}${this.suggestText(word, states.words)}.`, span);
        }
        return { kind: 'symbol', name: word };
      }
      // Trait-field subjects validate against the field's own value set
      // (`if kind is snake` — one-of members; flags — true/false).
      const fieldValues = this.fieldValueSet(subject, scope);
      if (fieldValues) {
        if (fieldValues.includes(word)) return { kind: 'symbol', name: word };
        this.diagnostics.error(
          'analysis.unknown-value',
          `\`${word}\` is not a value of this field${this.suggestText(word, fieldValues)}.`,
          span,
        );
        return { kind: 'symbol', name: word };
      }
      // ADR-275 D4: a semantic-word subject (`the direction`, a `means`
      // key) compares by word equality; its legal word set is the
      // construct's own — validated here, never guessed.
      if (subject.kind === 'slot' && scope.semanticValues?.has(subject.name)) {
        const legal = scope.semanticValues.get(subject.name)!;
        if (legal.includes(word)) return { kind: 'symbol', name: word };
        this.diagnostics.error(
          'analysis.unknown-value',
          `\`${word}\` is not a value \`${subject.name}\` can hold${this.suggestText(word, legal)}.`,
          span,
        );
        return { kind: 'symbol', name: word };
      }
      const subjectEntity =
        subject.kind === 'entity' ? this.byId.get(subject.id) : subject.kind === 'it' ? scope.owner : null;
      // Which closure `it` validates against depends on how it is bound.
      // Owner entity → its own states. Trait scope → the trait's declared
      // states (ratchet D8). Unbound — a top-level `define condition`, whose
      // whole purpose is quantifying over unknown subjects — the union of
      // every state some trait or entity declares (ADR-289 D10). The
      // vocabulary stays closed and validated; only the closure changes.
      // The `each`-block binder (any world entity may match) validates
      // against the same union an unbound `it` does, plus the platform
      // words below, so a misspelt state is an error and not a silent false
      // (ADR-394 D3).
      const validStates =
        subject.kind === 'match'
          ? this.declaredStateUnion()
          : subjectEntity?.states ?? (subject.kind === 'it' ? (scope.ownGroups ? wordsOf(scope.ownGroups) : this.declaredStateUnion()) : []);
      if (validStates.includes(word)) {
        // ADR-423 change 13: the bare word works where one group has it. In a
        // trait, that is asked of each thing that carries the trait.
        // A thing known only in play may be any thing, so none may have it twice.
        const asked = subjectEntity ? [subjectEntity] : subject.kind === 'it' && scope.traitName ? this.composersOf(scope.traitName) : this.entities;
        for (const owner of asked) {
          const holding = groupsHolding(owner.groups, word);
          if (holding.length < 2) continue;
          this.reportAmbiguousState(owner.nameLower, holding, word, span);
          break;
        }
        return { kind: 'symbol', name: word };
      }
      // ADR-421 D4/D6: whether a person's line is held, and whether the
      // player has just asked for it.
      if (HELD_LINE_WORDS.has(word)) {
        this.checkHeldLineWord(word, subject, scope, span);
        return { kind: 'symbol', name: word };
      }
      if (TRAIT_ADJECTIVES.has(word)) return { kind: 'symbol', name: word };
      // State adjectives (ratchet D1): read live from world trait state.
      if (STATE_ADJECTIVES.has(word)) return { kind: 'symbol', name: word };
      // ADR-310 D13 / ADR-318 D8: mood, threat, and pressure-band words
      // gate on interior state (`while the Colonel is panicked`, `active
      // when it is breaking`). An entity's OWN declared state wins the
      // word on collision — checked above.
      if (this.isMoodWord(word) || CHARACTER_MANIFEST.threats.includes(word) || CHARACTER_MANIFEST.pressureBands.includes(word)) {
        return { kind: 'symbol', name: word };
      }
      const exactEntity = this.entities.find((e) => e.nameLower === word.toLowerCase() || e.aka.includes(word.toLowerCase()));
      if (exactEntity) return { kind: 'entity', id: exactEntity.id };
      const valid = [...validStates, ...TRAIT_ADJECTIVES, ...STATE_ADJECTIVES, ...this.moodVocabulary(), ...CHARACTER_MANIFEST.threats, ...CHARACTER_MANIFEST.pressureBands];
      this.diagnostics.error(
        'analysis.unknown-value',
        `\`${word}\` is not a state${subjectEntity ? ` of ${subjectEntity.nameLower}` : ''} or a known trait${this.suggestText(word, valid)}.`,
        span,
      );
      return { kind: 'symbol', name: word };
    }
    return this.resolveValue(expr, scope);
  }

  /**
   * The gates of `is interrupted` and `is asked` (ADR-421 D4, D6). A subject
   * known only when the story runs (a trait's `it`, `the match`) is let
   * through for `interrupted`, which is false of anything with no lines.
   */
  private checkHeldLineWord(word: string, subject: IRValue, scope: Scope, span: Span): void {
    const sym = subject.kind === 'entity' ? this.byId.get(subject.id) ?? null : subject.kind === 'it' ? scope.owner : null;
    if (word === 'asked') {
      const speaker = scope.heldLineSpeaker;
      if (!speaker) {
        this.diagnostics.error(
          'analysis.asked-outside-line',
          '`is asked` can be used only where a character\'s line is chosen: in a list under `say`, or on a `phrase` line of a `define initiative` row or of a conversation\'s `beat:` or `conclusion:`.',
          span,
        );
      } else if (sym?.id !== speaker.id) {
        this.diagnostics.error(
          'analysis.asked-not-speaker',
          `\`is asked\` can be used only about the character who is speaking, and here that is \`${entityDisplayName(speaker)}\`.`,
          span,
        );
      }
      return;
    }
    const playable = this.playableIds();
    if (subject.kind === 'player' || (sym !== null && playable.length === 1 && playable[0] === sym.id)) {
      this.diagnostics.error('analysis.interrupted-player', 'The player is never interrupted, so this is never true.', span);
    } else if (sym !== null && !isPersonDecl(sym.decl)) {
      this.diagnostics.error('analysis.interrupted-not-person', `\`${entityDisplayName(sym)}\` is not a person, so it is never interrupted.`, span);
    }
  }

  /**
   * Every state declared by some trait or entity (ADR-289 D10) — the closure
   * an unbound `it` validates against, and the pool its nearest-match
   * suggestion draws from.
   */
  private declaredStateUnion(): string[] {
    const union = new Set<string>();
    for (const entity of this.entities) for (const state of entity.states) union.add(state);
    for (const groups of this.traitGroups.values()) for (const state of wordsOf(groups)) union.add(state);
    return [...union];
  }

  /** Valid comparison values for a trait-field subject, or null. */
  private fieldValueSet(subject: IRValue, scope: Scope): string[] | null {
    if (subject.kind !== 'field' || subject.base.kind !== 'it' || !scope.fields) return null;
    const field = scope.fields.get(subject.field);
    if (!field) return null;
    if (field.type === 'one-of') return field.oneOf ?? [];
    return null;
  }

  // ------------------------------------------------------------- phrases

  /**
   * Gate: a phrase name on a line must resolve in the default locale. Every
   * name checked is recorded as a use (ADR-415 D1), and the error sits on the
   * name (D2).
   *
   * @param key the name as written
   * @param nameSpan the span of the name itself
   * @param at where the line stands
   */
  private requirePhrase(key: string, nameSpan: Span, at: PhraseSite = {}): void {
    const table = this.phrases.get(DEFAULT_LOCALE);
    this.notePassed(key, nameSpan, at);
    const own = at.ownTextWins && at.thing ? `${at.thing.id}.${key}` : null;
    const phrase = own !== null && table?.has(own) ? own : table?.has(key) ? key : undefined;
    this.recordUse({
      name: key,
      ...(phrase !== undefined ? { phrase } : {}),
      span: nameSpan,
      place: 'line',
      ...(at.thing ? { owner: at.thing.id } : {}),
      ...(at.firedBy ? { firedBy: at.firedBy } : {}),
    });
    if (phrase !== undefined) return;
    // ADR-250 D4.6: book coverage counts as declaration. Covered only by
    // predicated books → warn once (off-book it renders nothing).
    if (this.bookKeys.has(key)) {
      if (!this.bookKeys.get(key) && !this.partialCoverageWarned.has(key)) {
        this.partialCoverageWarned.add(key);
        this.diagnostics.warning(
          'analysis.phrasebook-partial-coverage',
          `\`${key}\` is only defined in conditional phrasebooks — when no book is active it renders nothing.`,
          nameSpan,
        );
      }
      return;
    }
    const known = table ? [...table.keys()] : [];
    this.diagnostics.error(
      'analysis.missing-phrase',
      `Phrase \`${key}\` is not declared in ${DEFAULT_LOCALE}${this.suggestText(key, known)}.`,
      nameSpan,
    );
  }

  /** Note what a line passes, for every text it may say: the story's of that name, the thing's own, and those of whatever carries the trait. */
  private notePassed(key: string, span: Span, at: PhraseSite): void {
    const pass: PhrasePass = { names: new Set(at.passes ?? []), span, thing: at.thing ?? null, ...(at.trait ? { trait: at.trait } : {}) };
    const owners = at.trait ? this.composersOf(at.trait) : at.thing ? [at.thing] : [];
    const keys = [key, ...owners.flatMap((owner) => this.ownTextKeys(owner.id, key))];
    for (const one of keys) this.passedTo.set(one, [...(this.passedTo.get(one) ?? []), pass]);
  }

  /** The keys of a thing's texts of one name, in the order written. */
  private ownTextKeys(owner: string, name: string): string[] {
    const table = this.phrases.get(DEFAULT_LOCALE);
    const keys: string[] = [];
    for (let i = 1, key = `${owner}.${name}`; table?.has(key); key = `${owner}.${name}.${++i}`) keys.push(key);
    return keys;
  }

  /** The keys of every description and first-visit text of a thing. */
  private descriptionTextKeys(e: EntitySymbol): string[] {
    const { description, initialDescription } = this.descriptionKeysOf(e);
    return [...new Set([description, ...this.ownTextKeys(e.id, 'description'), initialDescription])];
  }

  /** One record per place in the source: a block shared by a group of rooms is read once per room. */
  private recordUse(use: IRPhraseUse): void {
    const at = `${use.span.file ?? ''}:${use.span.line}:${use.span.column}`;
    if (!this.phraseUses.has(at)) this.phraseUses.set(at, use);
  }

  /**
   * The one rule for which `{name}` markers in a description or a first-visit
   * text are phrases (ADR-415 D11): a lowercase name, not `br`, that the
   * default locale's table holds.
   */
  private isPhraseMarker(marker: string): boolean {
    return PHRASE_NAME.test(marker) && marker !== 'br' && (this.phrases.get(DEFAULT_LOCALE)?.has(marker) ?? false);
  }

  /** Record a use for every phrase marker in every description and first-visit text. */
  private recordMarkerUses(): void {
    const table = this.phrases.get(DEFAULT_LOCALE);
    if (!table) return;
    for (const e of this.entities) {
      // A group's shared keys are read once, by its first room.
      if ((this.groupOrigins.get(e.decl)?.index ?? 0) > 0) continue;
      for (const key of this.descriptionTextKeys(e)) {
        const variant = table.get(key)?.variants[0];
        if (!variant) continue;
        for (const marker of this.variantMarkers.get(variant) ?? []) {
          if (!this.isPhraseMarker(marker.content)) continue;
          this.recordUse({
            name: marker.content,
            phrase: marker.content,
            span: markerNameSpan(marker),
            place: 'marker',
            within: key,
            owner: e.id,
          });
        }
      }
    }
  }

  /**
   * Gate: bare single-word `{…}` markers must name a declared phrase key. Formatter-chain forms (uppercase start, spaces, `:`) are
   * outside the Phase A validation slice.
   */
  private checkMarkers(): void {
    for (const [, table] of this.phrases) {
      for (const [key, phrase] of table) {
        this.checkPhraseMarkers(key, phrase);
      }
    }
    // Phrasebook entries carry the same marker contract (ADR-250 D1 —
    // entries are ordinary phrase definitions).
    for (const book of this.phrasebookDecls) {
      if (!book.entries) continue;
      for (const [key, phrase] of Object.entries(book.entries)) {
        this.checkPhraseMarkers(`${book.name}.${key}`, phrase);
      }
    }
  }

  /**
   * Take the story's `define browser classes` block (ADR-414 D3, D5): one
   * block per story, and every name in it keeps the rules a registered name
   * must keep. The rules are `checkBrowserClassNames`'s, the one check the
   * engine also holds a TypeScript story's list to.
   *
   * @param decl the block as parsed
   */
  private collectBrowserClasses(decl: DefineBrowserClasses): void {
    if (this.browserClassesDecl) {
      this.diagnostics.error(
        'analysis.browser-classes-second',
        `This story already has a \`define browser classes\` block, at line ${this.browserClassesDecl.span.line} — one block lists every name. Add these names to it.`,
        decl.span,
      );
      return;
    }
    this.browserClassesDecl = decl;
    const listed = decl.names.map((entry) => entry.name);
    const problems = checkBrowserClassNames(listed);
    const refused = new Set(problems.map((problem) => problem.index));
    for (const problem of problems) {
      const at = decl.names[problem.index].span;
      switch (problem.rule) {
        case 'spelling':
          this.diagnostics.error(
            'analysis.browser-class-spelling',
            `\`${problem.name}\` is not a class name — use lowercase letters, digits and hyphens, starting with a letter, one name to a line (\`chalk-hand\`).`,
            at,
          );
          break;
        case 'prefix':
          this.diagnostics.error(
            'analysis.browser-class-prefix',
            `\`${problem.name}\` begins \`sharpee-\`, which belongs to the platform — a story's own class takes another name.`,
            at,
          );
          break;
        case 'platform':
          this.diagnostics.error(
            'analysis.browser-class-platform',
            `\`${problem.name}\` is already a platform name and needs no listing — to change how it looks, style \`.sharpee-${problem.name}\` in the story's stylesheet.`,
            at,
          );
          break;
        case 'repeat':
          this.diagnostics.error(
            'analysis.browser-class-repeat',
            `\`${problem.name}\` is already listed, at line ${decl.names[problem.firstIndex ?? 0].span.line} — list each name once.`,
            at,
          );
          break;
      }
    }
    this.browserClasses = listed.filter((_name, index) => !refused.has(index));
  }

  /**
   * Read every paragraph of the story's prose for brackets (ADR-414 D1, D2):
   * a bracket with a colon carries a platform name or one the story
   * registered, or the story does not compile. The reader is the engine's
   * own, so what compiles is what a running game styles.
   *
   * Not read: a `verbatim` phrase's text and names, which the parser never
   * records as prose.
   */
  private checkProseBrackets(): void {
    // A name the block listed but a rule refused is treated as registered
    // here: its one error is at the block, not at every bracket using it.
    const registered = new Set(this.browserClassesDecl?.names.map((entry) => entry.name) ?? []);
    const listed = this.browserClasses;
    for (const run of proseRunsOf(this.ast)) {
      for (const bracket of unregisteredBrackets(run, registered)) {
        const fix = bracket.name.startsWith('sharpee-')
          ? `\`${bracket.name}\` spells out a platform class, and a bracket takes a name, not a class — write the platform's name without \`sharpee-\`, or escape the bracket as \`\\[…\\]\` to print it`
          : `\`${bracket.name}\` is neither a platform name nor one of the story's own${this.suggestText(bracket.name, [...PLATFORM_VOCABULARY_NAMES, ...listed])} — add it to the \`define browser classes\` block to style it, or write \`\\[…\\]\` to print the bracket as typed`;
        this.diagnostics.error('analysis.bracket-unregistered', `\`${bracket.source}\`: ${fix}.`, bracket.span);
      }
    }
  }

  private checkPhraseMarkers(label: string, phrase: IRPhrase): void {
    for (const variant of phrase.variants) {
      // A variant carrying formatter-chain forms ({You}, {the item},
      // {verb:…}) is a TEMPLATE — its bare lowercase markers are chain
      // verbs ({open}), not producer references (Phase B: §3.2 trait
      // phrases). Full chain validation lands with the AC-9 contract.
      if (hasChainMarker(this.otherMarkers(variant))) continue;
      const named = new Set(variant.values?.map((value) => value.marker));
      const written = this.variantMarkers.get(variant);
      for (const [index, marker] of variant.markers.entries()) {
        const at = written?.[index] ? markerNameSpan(written[index]) : phrase.span;
        if (!PHRASE_NAME.test(marker) || named.has(marker)) continue;
        if (marker === 'br') continue; // built-in line break (grammar log 2026-07-10)
        if (this.phrases.get(DEFAULT_LOCALE)?.has(marker)) {
          // Description-derived entries are not phrase BODIES: room
          // descriptions resolve markers via Z2 snippets, non-room ones
          // keep them unrewritten by pinned contract. Silent, as before.
          if (this.descriptionKeys.has(label)) continue;
          // GH #286 floor: nothing resolves a phrase reference inside
          // another phrase's body — snippet rewriting is room-description
          // prose only (Z2, checkDescriptionMarkers) — so the marker would
          // reach the player as literal braces. Reject it instead. Whether
          // phrase-in-phrase should RESOLVE is held open (GH #303 item 2);
          // if it lands, this gate relaxes into cycle detection.
          this.diagnostics.error(
            'analysis.phrase-in-phrase',
            `\`{${marker}}\` in phrase \`${label}\` names another phrase, but a phrase body cannot invoke a phrase — the marker would print literally. Carry the text inline, or emit \`phrase ${marker}\` beside this one at the call site.`,
            at,
          );
          continue;
        }
        if (this.bookKeys.has(marker)) continue; // book coverage counts (ADR-250 D4.6)
        this.diagnostics.error(
          'analysis.unbound-marker',
          `\`{${marker}}\` in phrase \`${label}\` is not a value or a declared phrase${this.suggestText(marker, [...this.storyCounterNames, ...(this.phrases.get(DEFAULT_LOCALE)?.keys() ?? [])])}.`,
          at,
        );
      }
    }
  }

  /**
   * Z2 (ADR-211): validate `{key}` phrase markers in ROOM description prose
   * — the sites the loader compiles to `{snippet:key}` + `RoomTrait.snippets`.
   * Never-guess diagnostics live here: a separator-led variant is a load
   * error with the bare-fragment fix-it (AC-3), a clause-site fragment ending
   * in a sentence terminator is a lint warning, and a `verbatim` phrase at a
   * description marker is a load error. `nothing` is the explicit empty
   * variant and is exempt. The rewrite itself is the loader's, atomically
   * with the snippet-map population.
   */
  /**
   * The phrase keys an entity's description and `first time` prose are
   * registered under: its own, or its group's shared pair (ADR-360 D8).
   * The prose builder writes the same keys onto the IR entity.
   * @param e the entity's id and block
   */
  private descriptionKeysOf(e: { id: string; decl: CreateDecl }): { description: string; initialDescription: string } {
    const origin = this.groupOrigins.get(e.decl);
    return origin
      ? { description: origin.descriptionKey, initialDescription: origin.initialDescriptionKey }
      : { description: `${e.id}.description`, initialDescription: `${e.id}.initial-description` };
  }

  private checkDescriptionMarkers(): void {
    const table = this.phrases.get(DEFAULT_LOCALE);
    if (!table) return;
    const reportedBare = new Set<string>();
    for (const e of this.entities) {
      if (!isKindDecl(e.decl, 'room')) continue;
      // A group's shared keys are checked once, by its first room.
      if ((this.groupOrigins.get(e.decl)?.index ?? 0) > 0) continue;
      for (const key of this.descriptionTextKeys(e)) {
        const desc = table.get(key);
        if (!desc) continue;
        const written = desc.variants[0] ? this.variantMarkers.get(desc.variants[0]) ?? [] : [];
        const seen = new Map<string, number>();
        for (const site of descriptionMarkerSites(desc.variants[0]?.text ?? '', (name) => this.isPhraseMarker(name))) {
          const target = table.get(site.marker);
          if (!target) continue; // unbound → checkMarkers' analysis.unbound-marker
          const nth = seen.get(site.marker) ?? 0;
          seen.set(site.marker, nth + 1);
          if (target.verbatim) {
            const marker = written.filter((m) => m.content === site.marker)[nth];
            this.diagnostics.error(
              'analysis.verbatim-marker',
              `\`{${site.marker}}\` in \`${key}\` names a \`verbatim\` phrase — verbatim text cannot splice at a description marker.`,
              marker ? markerNameSpan(marker) : desc.span,
            );
            continue;
          }
          for (const variant of target.variants) {
            if (variant.text === 'nothing') continue; // explicit empty variant (Z2)
            if (SEPARATOR_LED.test(variant.text)) {
              if (!reportedBare.has(site.marker)) {
                reportedBare.add(site.marker);
                this.diagnostics.error(
                  'analysis.fragment-not-bare',
                  `A variant of \`${site.marker}\` begins with punctuation/whitespace — write the fragment bare; the separator is platform-owned.`, // ADR-211
                  target.span,
                );
              }
            } else if (site.mode === 'clause' && /[.?!]$/.test(variant.text.trimEnd())) {
              this.diagnostics.warning(
                'analysis.fragment-terminator',
                `\`{${site.marker}}\` sits mid-sentence in \`${key}\`, but a variant ends with a sentence terminator — the clause join (\`, \`) will read oddly.`,
                target.span,
              );
            }
          }
        }
      }
    }
  }

  /**
   * Refuse a marker where nothing can fill it in (issue 943; David,
   * 2026-12-16): a `present` phrase, and a phrase set into a room's
   * description by a `{key}` marker. Both are prose bound as a value, with no
   * `with` binding, action slot or message param behind them, so a marker
   * there would reach the player as its braces. `{br}` is the one marker
   * those paths read.
   *
   * A phrase is refused wherever it is set into a description, even if a
   * `phrase` statement elsewhere names it with a binding: one text cannot be
   * a template on one path and plain prose on the other.
   */
  private checkUnbindableMarkers(): void {
    const table = this.phrases.get(DEFAULT_LOCALE);
    if (!table) return;
    for (const e of this.entities) {
      for (const key of this.ownTextKeys(e.id, 'present')) this.refuseUnbindableMarkers(table.get(key)!, 'a `present` phrase');
    }
    const checked = new Set<string>();
    for (const e of this.entities) {
      if (!isKindDecl(e.decl, 'room')) continue;
      // A group's shared keys are checked once, by its first room.
      if ((this.groupOrigins.get(e.decl)?.index ?? 0) > 0) continue;
      for (const key of this.descriptionTextKeys(e)) {
        const text = table.get(key)?.variants[0]?.text ?? '';
        for (const site of descriptionMarkerSites(text, (name) => this.isPhraseMarker(name))) {
          if (checked.has(site.marker)) continue;
          checked.add(site.marker);
          const target = table.get(site.marker);
          // An undeclared key and a `verbatim` phrase have their own errors.
          if (target && !target.verbatim) {
            this.refuseUnbindableMarkers(target, `a phrase set into a description, as \`${site.marker}\` is`);
          }
        }
      }
    }
  }

  /**
   * Report each text of `phrase` that is a template (it holds `{You}`, a
   * hinted marker such as `{the thing}`, or a `kind:` head): one error per
   * text, at its first marker, naming every marker in it but `{br}`.
   *
   * A text whose markers are all bare lowercase words is left to
   * `checkPhraseMarkers`, which already refuses each of those.
   *
   * @param phrase the phrase whose texts nothing can bind
   * @param where the place, worded to follow "nothing binds a marker in"
   */
  private refuseUnbindableMarkers(phrase: IRPhrase, where: string): void {
    for (const variant of phrase.variants) {
      const passed = variant.values?.filter((value) => value.source.kind === 'passed').map((value) => value.marker) ?? [];
      const others = [...this.otherMarkers(variant), ...passed];
      if (passed.length === 0 && !hasChainMarker(others)) continue;
      const named = others.filter((marker) => marker !== 'br').map((marker) => `\`{${marker}}\``);
      const first = this.variantMarkers.get(variant)?.find((marker) => marker.content !== 'br' && others.includes(marker.content));
      this.diagnostics.error(
        'analysis.marker-unbindable',
        `${named.join(', ')} cannot be filled in: nothing binds a marker in ${where}. Write the words out.`,
        first?.span ?? phrase.span,
      );
    }
  }

  // ---------------------------------------------------------- suggestions

  /** `— did you mean \`x\`?` when a near match exists, else empty. */
  private suggestText(input: string, candidates: string[]): string {
    const best = nearest(input, candidates);
    return best ? ` — did you mean \`${best}\`?` : '';
  }
}

/**
 * The analysis passes in execution order — `Analyzer.PASSES`, exported under
 * the name the order test and ADR-336 D3 use. Each entry's `requires` names
 * the passes it reads from; `analysisPassOrderViolations` checks the order.
 */
export const ANALYSIS_PASSES: ReadonlyArray<AnalysisPass> = Analyzer.PASSES;

/** One of the things a character may say, for the check that only one can apply. */
interface LineChoice {
  /** The phrase name, or the statement's words, in backticks. */
  name: string;
  /** Null for the one that covers every other case. */
  condition: IRCondition | null;
  span: Span;
}

/** What each kind of overlap is called where the choices stand. */
interface ChoiceOverlapMessages {
  secondDefault(first: LineChoice, second: LineChoice): string;
  /** `next` follows the default directly; `last` is the end of the list. */
  defaultNotLast(choice: LineChoice, next: LineChoice, last: LineChoice): string;
  bothHold(first: LineChoice, second: LineChoice): string;
}

/** Whether a body has a `phrase` line anywhere in it, a `select`'s arms and the other blocks included. */
function holdsPhraseLine(body: readonly Statement[]): boolean {
  return body.some((stmt) => {
    switch (stmt.kind) {
      case 'phrase':
      case 'deflect': // the topic row it names says its line (GH #1039)
        return true;
      case 'select-on':
        return stmt.arms.some((arm) => holdsPhraseLine(arm.body));
      case 'select-strategy':
        return stmt.alternatives.some((alternative) => holdsPhraseLine(alternative));
      case 'ordinal':
      case 'each':
        return holdsPhraseLine(stmt.body);
      default:
        return false;
    }
  });
}

/** The scope of a statement in a row or beat: a `phrase` line there can be held, so its `when` may read `is asked`. */
function heldLineScope(stmt: Statement, scope: Scope, speaker: EntitySymbol | null): Scope {
  return stmt.kind === 'phrase' ? { ...scope, heldLineSpeaker: speaker } : scope;
}

/** Where a phrase name's line stands: what `requirePhrase` needs beyond the name. */
interface PhraseSite {
  /** The thing whose block the line is in. */
  thing?: EntitySymbol | null;
  /** True on a line of a clause's body, where the thing's own text under the name wins. */
  ownTextWins?: boolean;
  firedBy?: IRPhraseFiredBy;
  /** The trait whose clause the line is in. */
  trait?: string;
  /** The names the line's `with` gives. */
  passes?: string[];
}

/** One line that says a phrase: what it passes, and whose it is. */
interface PhrasePass {
  names: ReadonlySet<string>;
  span: Span;
  thing: EntitySymbol | null;
  trait?: string;
}

/** The site of a statement in a clause body. */
function clauseSite(scope: Scope): PhraseSite {
  return { thing: scope.owner, ownTextWins: true, firedBy: scope.firedBy, ...(scope.traitName ? { trait: scope.traitName } : {}) };
}

/** A phrase name as written: lowercase letters, digits and hyphens, starting with a letter. */
const PHRASE_NAME = /^[a-z][a-z0-9-]*$/;

/** The name inside a marker's braces, without the braces. */
function markerNameSpan(marker: TextMarker): Span {
  return { ...marker.span, column: marker.span.column + 1, endColumn: marker.span.endColumn - 1 };
}

/** Source order: the story file first, then each imported file by path; line and column within one. */
function compareBySource(a: IRPhraseUse, b: IRPhraseUse): number {
  const fileA = a.span.file ?? '';
  const fileB = b.span.file ?? '';
  if (fileA !== fileB) return fileA < fileB ? -1 : 1;
  return a.span.line - b.span.line || a.span.column - b.span.column;
}

/** Separator-shaped leading characters a bare fragment must not carry (mirrors the engine's ADR-211 gate). */
/**
 * Whether any marker is a formatter-chain form (`{You}`, `{the item}`,
 * `{verb:…}`): an uppercase start, a space or a colon. Such a text is a
 * template, and its bare lowercase markers are verbs, not phrase names.
 *
 * @param markers the markers of one text, as written between the braces
 */
function hasChainMarker(markers: readonly string[]): boolean {
  return markers.some((marker) => /[A-Z]/.test(marker[0] ?? '') || marker.includes(' ') || marker.includes(':'));
}

const SEPARATOR_LED = /^[\s,.;:?!]/;

/** One `{key}` occurrence in description prose with its ADR-211 site mode. */
interface DescriptionMarkerSite {
  marker: string;
  /** 'clause' (mid-sentence), 'sentence' (after a terminator), 'boundary' (text start / paragraph edge). */
  mode: 'clause' | 'sentence' | 'boundary';
}

/**
 * Scan description prose for `{key}` marker sites and classify each per the
 * ADR-211 join rule: mode comes from the nearest preceding non-marker,
 * non-whitespace character (adjacent markers are transparent); `.?!;:` ⇒
 * sentence, start-of-text / paragraph edge ⇒ boundary, else clause.
 */
function descriptionMarkerSites(text: string, isPhrase: (name: string) => boolean): DescriptionMarkerSite[] {
  const sites: DescriptionMarkerSite[] = [];
  for (const match of text.matchAll(/\{([a-z][a-z0-9-]*)\}/g)) {
    let i = (match.index ?? 0) - 1;
    let mode: DescriptionMarkerSite['mode'] | null = null;
    while (i >= 0) {
      const ch = text[i];
      if (ch === '}') {
        const open = text.lastIndexOf('{', i);
        if (open >= 0 && /^\{[a-z][a-z0-9-]*\}$/.test(text.slice(open, i + 1))) {
          i = open - 1; // adjacent marker: transparent — keep scanning left
          continue;
        }
        mode = 'clause';
        break;
      }
      if (ch === '\n' && text[i - 1] === '\n') {
        mode = 'boundary';
        break;
      }
      if (/\s/.test(ch)) {
        i--;
        continue;
      }
      mode = '.?!;:'.includes(ch) ? 'sentence' : 'clause';
      break;
    }
    if (isPhrase(match[1])) sites.push({ marker: match[1], mode: mode ?? 'boundary' });
  }
  return sites;
}

/** True when `needle` appears in `haystack` in order (not necessarily adjacent). */
function isInOrderSubset(needle: string[], haystack: string[]): boolean {
  if (needle.length === 0) return false;
  let i = 0;
  for (const word of haystack) {
    if (word === needle[i]) i++;
    if (i === needle.length) return true;
  }
  return false;
}


/**
 * Every event-payload field a channel return references (ADR-253 D1;
 * ADR-300 D10 for records).
 *
 * A `field` names one directly; a `text` template names each `(slot)`; a
 * `record` names the union of its members'. `phrase` returns own their slots
 * through the phrase system, so they contribute nothing here.
 */
function channelReturnFields(returns: IRChannelReturn): string[] {
  switch (returns.kind) {
    case 'field':
      return [returns.field];
    case 'text':
      return [...returns.text.matchAll(/\(\s*([^)]+?)\s*\)/g)].map((m) => m[1]);
    case 'phrase':
      return [];
    case 'record':
      return returns.members.flatMap((m) => channelReturnFields(m.value));
  }
}
