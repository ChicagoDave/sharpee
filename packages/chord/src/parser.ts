/**
 * parser.ts — the Chord recursive-descent parser (Phase A grammar subset).
 *
 * Purpose: turn lexed lines into a StoryFile AST. Line-driven: block
 * structure comes from indentation (create blocks, `define phrases`,
 * ordinal blocks are dedent-terminated) and explicit `end <keyword>`
 * terminators (`when`, `on`, `if`, `select`, `define phrase`). After an
 * error the parser resynchronizes at the next `end` or top-level keyword
 * so one mistake yields one diagnostic (design.md §5.2).
 *
 * Public interface: parseStory().
 * Owner context: @sharpee/chord (language frontend; browser-safe).
 *
 * Invariants:
 * - The parser is vocabulary-free: entity names, event verbs, and phrase
 *   keys are collected as raw words; the analyzer resolves them (Phase 3).
 *   (The catalog import below is hint-text only — requirement words are
 *   still collected raw here and validated by the analyzer, ADR-271 D1.)
 * - Prose is opaque except `{…}` markers, extracted with precise spans.
 * - Every AST node carries a Span.
 */
import { SCOPE_REQUIREMENT_PREDICATES } from './catalog.js';
import { MOVEMENT_TYPES, passageKeyOfForm } from './ir.js';
import { CHARACTER_MANIFEST } from './character-manifest.js';
import { writtenFaceAct } from './face-acts.js';
import { STDLIB_MANIFEST } from './stdlib-manifest.js';
import { expandCommands, lowerParts } from './patterns.js';
import {
  ActStmt,
  ActionPattern,
  DefaultResponse,
  DefaultResponseCase,
  AwardStmt,
  BlockedExitDecl,
  DeadlyExitDecl,
  KillStmt,
  ChangeStmt,
  ChangePlayerStmt,
  ChangeMoodStmt,
  MakeFeelingStmt,
  LoseFaceStmt,
  GoalStepAct,
  ClaimDecl,
  ClaimNeedsLine,
  ClaimPredicateNode,
  ClaimsDecl,
  CompositionItem,
  ConditionNode,
  ConfigSetting,
  CreateDecl,
  StartBlockDecl,
  OpeningBlockDecl,
  Declaration,
  DefineAction,
  ExtendAction,
  RemoveFromAction,
  DefineCondition,
  DefinePhrase,
  DefinePhrasebook,
  DefinePhrases,
  OverrideMessage,
  OverrideMessages,
  DefineAsset,
  DefineFamilyChannel,
  DefineChannel,
  ChannelReturn,
  ChannelRecordMember,
  DefinePronouns,
  DefineMachine,
  DefineSequence,
  DefineTimer,
  DefineChapters,
  DefineBrowserClasses,
  ChapterRowDecl,
  ChapterTrigger,
  TimerStateDecl,
  EmitField,
  EmitValue,
  MediaStmt,
  MachineState,
  MachineTransition,
  DefineTopics,
  DefineManner,
  MannerRow,
  MannerLine,
  DefineGreetings,
  GreetingRow,
  GreetingHead,
  AbsenceWord,
  RepetitionWord,
  DefineExchange,
  ExchangeRow,
  ExchangeHead,
  StrengthWord,
  DefineInitiative,
  InitiativeRow,
  InitiativeHead,
  DefineConversation,
  ConversationBeat,
  ThenOpenStmt,
  DeflectStmt,
  LeaveStmt,
  HoldTongueStmt,
  DefineTrait,
  DirectionEntry,
  EachStmt,
  EmitStmt,
  ExitDecl,
  ExitRowDecl,
  ExitTableDecl,
  GreedySlotDecl,
  MoveStmt,
  WearStmt,
  KnowStmt,
  RememberStmt,
  SetRememberingStmt,
  SlotTypeDecl,
  RemoveStmt,
  NameRef,
  PlaceExpr,
  OnClause,
  OrdinalBlock,
  ParamBinding,
  PatternPart,
  PhraseEntry,
  PhraseOverride,
  PhraseStmt,
  DefineFact,
  DefineTemperament,
  DefineCode,
  DefineWitnessedTopic,
  ClaimsTagDecl,
  TemperamentDecl,
  ForcePairDecl,
  NeverDecl,
  ObligationLineDecl,
  ExceptClauseDecl,
  ScopeRefDecl,
  DefineMood,
  DefinePersonality,
  FeelingDecl,
  GoalDecl,
  InfluenceDecl,
  KnowsDecl,
  ResistsDecl,
  InterruptsDecl,
  PriorityWord,
  SayEntryDecl,
  SpreadsDecl,
  ThinksDecl,
  Placement,
  Predicate,
  RefuseStmt,
  RoomGroupBound,
  RoomGroupDecl,
  ScopeConstraint,
  ScoreDecl,
  CounterDecl,
  HoldsDecl,
  ServingsDecl,
  OpenableActDecl,
  VehicleLine,
  PositionBlockDecl,
  PushingBlockDecl,
  PushingRowDecl,
  LandmarksBlockDecl,
  RoomListSection,
  SailingBlockDecl,
  SailingPace,
  SailingRowDecl,
  WindValue,
  LandmarkRowDecl,
  CoordinatesExpr,
  PositionRowDecl,
  SendStmt,
  DefineCounter,
  CounterMutateStmt,
  TimerVerbStmt,
  TimerClause,
  MoveClause,
  LandingDecl,
  SelectArm,
  SelectOnStmt,
  SelectStrategyStmt,
  SequenceStep,
  SetStmt,
  Statement,
  StateName,
  StatesLine,
  StartsStateDecl,
  TraitField,
  ImportDecl,
  StoryFile,
  StoryFields,
  StoryHeader,
  GrammarHeader,
  TopicRow,
  RankDecl,
  HungerDecl,
  MeterRung,
  UseDecl,
  UsePhrasebookDecl,
  TextMarker,
  TextValue,
  ValueExpr,
} from './ast.js';
import { OPENING_ROUTINE_NAMES, isOpeningRoutineName } from './ast.js';
import { type HeadWord, actInWords, matchAct, readClauseHead } from './clause-head.js';
import { splitCounterpartTail } from './head-tail.js';
import { PRONOUN_CASES, STARTS_STATE_PAIRINGS, TAILED_EVENT_VERBS } from './catalog.js';
import { DiagnosticBag } from './diagnostics.js';
import { removedFormMessage } from './removed-forms.js';
import type { Remembering } from './memory-words.js';
import { PRIORITIES_SENTENCE, interruptsOnePersonMessage, isEveryoneWord, isPriorityWord } from './who-speaks-words.js';
import { levenshtein } from './edit-distance.js';
import { lex, Line, Token } from './lexer.js';
import {
  ATTITUDES, feelingOfVerb, feelingVerbs, NEUTRAL, STRENGTH_WORDS, writtenFeeling, type FeelingForm,
} from './feelings.js';
import { proseLine, recordProseRuns, type ProseLine, type ProseRun } from './prose-brackets.js';
import { mergeSpans, Span, spanOf } from './span.js';

/** A clause's head, read as the player types the command. */
interface SpokenHead {
  actor: ValueExpr | null;
  binding: OnClause['binding'];
  valueTail: string | null;
  acts: Array<{ text: string; span: Span }>;
  things: HeadWord[];
  /** The head opens with `seeing`: the acts are the ones seen (ADR-423 D12). */
  isSeeing: boolean;
}

/** The headings of `default responses`, as the cases they become. */
const DEFAULT_RESPONSE_CASES: readonly DefaultResponseCase[] = ['nothing-named', 'out-of-reach', 'no-answer'];
const DEFAULT_RESPONSE_HEADINGS = DEFAULT_RESPONSE_CASES.map((one) => `\`${one.replace(/-/g, ' ')}:\``).join(', ');

const ARTICLES = new Set(['the', 'a', 'an', 'some']);
/** ADR-423 change 4: the lines that open a section naming one room to a line. */
const ROOM_LIST_WORDS = new Set(['route', 'allowed-rooms', 'forbidden-rooms']);
/** Words that make a machine's trigger a condition and not an act on a thing. */
const CONDITION_VERBS = new Set(['is', 'are', 'has', 'have', 'does', 'do', 'can', 'cannot', 'knows', 'remembers', ...feelingVerbs('says'), 'chance', 'not', 'and', 'or', 'in', 'on']);

/**
 * The inflections a written verb may stand for (ADR-329 D1/Q-1: the author
 * writes whichever form reads right; matching is on the lemma). `takes` →
 * `take`, `goes` → `go`, `carries` → `carry`; the word itself always counts.
 */
function verbLemmas(word: string): Set<string> {
  const w = word.toLowerCase();
  const out = new Set([w]);
  if (w.endsWith('ies') && w.length > 4) out.add(`${w.slice(0, -3)}y`);
  if (w.endsWith('es') && w.length > 3) out.add(w.slice(0, -2));
  if (w.endsWith('s') && w.length > 2) out.add(w.slice(0, -1));
  return out;
}

/**
 * The verbs that open a standard grammar shape (`take :item`, `give :item to
 * :recipient`, `go north`) — the parser's admission test for a name-led acting
 * statement. Built once from the manifest; bare-direction shapes (`north`) and
 * every other one-word shape are excluded, because `the guards north` is not a
 * sentence. Story-defined verbs join per file (see `storyVerbLexicon`).
 */
let actVerbLexicon: Set<string> | null = null;
function stdlibActVerbs(): Set<string> {
  if (actVerbLexicon) return actVerbLexicon;
  const out = new Set<string>();
  for (const shapes of Object.values(STDLIB_MANIFEST.locales['en-US'].grammarShapes)) {
    for (const shape of shapes) {
      const first = shape[0];
      if (shape.length < 2 || !first || first.kind === 'slot') continue;
      if (first.kind === 'word') out.add(first.word);
      else for (const word of first.words) out.add(word);
    }
  }
  actVerbLexicon = out;
  return out;
}
/** The landing-list strategy words (ADR-325 D5) — rejected after `a random adjacent room` (ADR-326 D1). */
const STRATEGY_WORDS = new Set(['randomly', 'cycling', 'stopping']);
// ADR-298 D4: the structural test for a header prose value being a phrase
// reference — a single kebab atom, nothing else on the value.
const KEBAB_ATOM = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const DIRECTIONS = new Set([
  'north', 'south', 'east', 'west',
  'northeast', 'northwest', 'southeast', 'southwest',
  'up', 'down',
  'in', 'out', // ADR-369 D3: `in to <room>` is an exit; `in the <room>` stays placement (the article decides)
]);
/** The words that end an exit's destination name: the door tail, and ADR-378's `admits` and `while` tails. */
const EXIT_TAIL_WORDS: ReadonlySet<string> = new Set(['through', 'admits', 'while', 'during']);
/** The kind-noun settings the loader once read (ADR-369 D2a) — each a parse error naming `holds <n>`. */
const REMOVED_CAPACITY_SETTINGS = new Set(['max items', 'max weight', 'capacity']);
/** The vehicle colon-line keys (ADR-366) and the room's `admits:` key; `boarded through:` is matched by its two words. */
const VEHICLE_COLON_KEYS = new Set([
  'movement', 'carries', 'drive', 'commands', 'stops', 'direction', 'pace', 'destinations', 'passage', 'aboard', 'admits',
  // ADR-376: the expanse's and the open vehicle's lines.
  'stride', 'sight', 'size', 'visibility', 'drift',
  // ADR-375: the expanse's wind and the sailing vehicle's sails; `sails start:` is matched by its two words.
  'wind', 'sails',
]);
/** The eight compass words a bearing names (ADR-375 D2), each with its bearing. */
const COMPASS_BEARINGS: ReadonlyMap<string, number> = new Map([
  ['north', 0], ['northeast', 45], ['east', 90], ['southeast', 135], ['south', 180], ['southwest', 225], ['west', 270], ['northwest', 315],
]);
/** Z5 strategy adverbs (ADR-211 Decision 4). `ordered`/`once` are retired — load errors naming their replacement. */
const STRATEGIES = new Set(['randomly', 'cycling', 'stopping', 'sticky', 'first-time']);
/** Retired strategy adverb → its replacement, for the AC-13 fix-it diagnostic. */
const RETIRED_STRATEGIES: Record<string, string> = { ordered: 'stopping', once: 'first-time' };
const ORDINALS: Record<string, number> = {
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5,
  sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10,
};
/** The verbs of `does not <verb>` (ADR-423 change 12), each with the predicate it negates. */
const DOES_NOT_VERBS: ReadonlyMap<string, 'has' | 'holds' | 'wears' | 'knows' | 'remembers'> = new Map([
  ['have', 'has'],
  ['hold', 'holds'],
  ['wear', 'wears'],
  ['know', 'knows'],
  ['remember', 'remembers'],
]);

/** Words that terminate a noun phrase in condition/statement positions. */
// `feels`/`knows` joined for the ADR-310 D13 interior-state predicates;
// `was` joined for the ADR-320 D9 `was discussed` predicate (frozen 2026-08-17).
// `remembers` joined for ADR-418's memory condition.
// `are` joins the stops for ADR-375 D7's `<vehicle>'s sails are <setting>`: a name read as a condition's subject ends at it.
const PHRASE_STOPS = new Set(['is', 'are', 'has', 'holds', 'wears', 'does', 'do', 'can', 'cannot', 'feels', ...feelingVerbs('says'), 'knows', 'remembers', 'was', 'and', 'or', 'then', 'to', 'while', 'with']);
/** Stop words ending an emit-payload value expression (ADR-216). */
const EMIT_VALUE_STOPS = new Set(['and', 'when']);
/**
 * Words that open a top-level block — the resynchronization set for error
 * recovery, and the "this block ended" signal for unterminated-block
 * detection. `extend`/`remove` are the ADR-270 alteration openers; without
 * them (ADR-289 D8 L1) recovery ran straight past a whole `extend action`
 * block after any earlier parse error, dropping its grammar lines silently.
 */
const TOP_KEYWORDS = new Set([
  'story', 'grammar', 'create', 'define', 'when', 'once', 'every', 'import', 'override',
  'extend', 'remove',
  // ADR-327 D10: `before the game starts …`.
  'before',
  // ADR-365 D7: `claims …`, the claims fragment's one block.
  'claims',
]);

/** The three opening routine names as a diagnostic lists them. */
const OPENING_ROUTINE_LIST = OPENING_ROUTINE_NAMES.map((name) => `\`${name}\``).join(', ');

/**
 * Whether a top-level line reads exactly `when the game starts` — the head
 * of the story's opening block (ADR-404 decision 5).
 * @param line a top-level line whose first word is `when`
 * @returns true for the opening block's head, false for any other `when`
 */
function isOpeningHead(line: Line): boolean {
  const words = line.tokens.map((t) => (t.kind === 'word' ? t.text.toLowerCase() : null));
  return words.length === 4 && words[0] === 'when' && words[1] === 'the' && words[2] === 'game' && words[3] === 'starts';
}

/**
 * Parse `.story` source into an AST.
 * @param source full `.story` text
 * @param diagnostics receives lex + parse diagnostics; parse always returns
 *   a (possibly partial) StoryFile — callers gate on diagnostics.hasErrors()
 */
export function parseStory(source: string, diagnostics: DiagnosticBag): StoryFile {
  return new Parser(linesOfBlocks(lex(source, diagnostics), diagnostics), diagnostics).parseFile();
}

/** Cursor over one line's tokens. */
class Cursor {
  i = 0;
  constructor(readonly tokens: Token[], readonly line: Line) {}

  peek(offset = 0): Token | null {
    return this.tokens[this.i + offset] ?? null;
  }
  next(): Token | null {
    return this.tokens[this.i++] ?? null;
  }
  atEnd(): boolean {
    return this.i >= this.tokens.length;
  }
  /** Consume the next token iff it is the given word (case-sensitive). */
  matchWord(word: string): Token | null {
    const t = this.peek();
    if (t && t.kind === 'word' && t.text === word) return this.next();
    return null;
  }
  isWord(word: string, offset = 0): boolean {
    const t = this.peek(offset);
    return !!t && t.kind === 'word' && t.text === word;
  }
  /** Span from the current position to end of line (or whole line when spent). */
  restSpan(): Span {
    const t = this.peek();
    if (t) return mergeSpans(t.span, this.tokens[this.tokens.length - 1].span);
    return lineSpan(this.line);
  }
}

/**
 * The source text from the cursor's position to the end of its line, as the
 * author wrote it, with one leading comma dropped — what a trailing-words
 * error quotes back.
 * @param c cursor positioned on the first leftover token
 * @returns the leftover text, or '' when the cursor is spent
 */
function restText(c: Cursor): string {
  let i = c.i;
  if (c.tokens[i]?.kind === 'comma') i++;
  const first = c.tokens[i];
  if (!first) return '';
  const last = c.tokens[c.tokens.length - 1];
  return c.line.raw.slice(first.span.column - 1, last.span.endColumn - 1).trim();
}

/** True when `text` reads as a misspelling of `one-way` (`one way`, `oneway`, `one-wya`). */
function nearOneWay(text: string): boolean {
  const letters = text.toLowerCase().replace(/[^a-z]/g, '');
  return levenshtein(letters, 'oneway') <= 2;
}

/** A name as the author wrote it, article first (`the Grocery Stall`). */
function nameText(ref: NameRef): string {
  return ref.article === null ? ref.words.join(' ') : [ref.article, ...ref.words].join(' ');
}

/** The source text of a run of tokens on one line, as written; '' for no tokens. */
function tokensText(tokens: readonly Token[], line: Line): string {
  if (tokens.length === 0) return '';
  return line.raw.slice(tokens[0].span.column - 1, tokens[tokens.length - 1].span.endColumn - 1).trim();
}

/** The token as a priority word, or null when it is not one. */
function priorityOf(token: Token | null): PriorityWord | null {
  return token && token.kind === 'word' && isPriorityWord(token.text) ? { word: token.text.toLowerCase(), span: token.span } : null;
}

/** The token as a strength word, or null when it is not one. */
function strengthOf(token: Token | null): StrengthWord | null {
  if (!token || token.kind !== 'word') return null;
  return token.text === 'passive' || token.text === 'assertive' || token.text === 'blocking' ? token.text : null;
}

function lineSpan(line: Line): Span {
  if (line.tokens.length === 0) return spanOf(line.lineNo, line.indent + 1, Math.max(1, line.raw.trim().length));
  return mergeSpans(line.tokens[0].span, line.tokens[line.tokens.length - 1].span);
}

/**
 * Blocks that react to something already done — `after` clauses and the
 * `when … expires` / `when … moves` event clauses (ADR-325 D3e/D3h) — can
 * never refuse: there is nothing left to refuse.
 */
/** Landing strategy words (ADR-325 D5) — the phrase vocabulary's choosing words. */
const LANDING_STRATEGIES = new Set(['randomly', 'cycling', 'stopping']);

function isReactionBlock(blockKeyword: string): boolean {
  return blockKeyword === 'after' || blockKeyword === 'when';
}

function firstWord(line: Line): string | null {
  const t = line.tokens[0];
  return t && t.kind === 'word' ? t.text : null;
}

/**
 * Whether a line declares states: `states:`, `states, reversible:`, or
 * either after a group's name (`temper states:`, ADR-423 change 13). The
 * name is one word in lower case, so that a sentence of prose such as
 * `Two states: war and peace.` stays prose.
 */
function isStatesLine(line: Line): boolean {
  const named = line.tokens[0]?.kind === 'word' && line.tokens[1]?.kind === 'word' && line.tokens[1].text === 'states';
  if (named ? !/^[a-z]/.test(line.tokens[0].text) : firstWord(line) !== 'states') return false;
  const next = line.tokens[named ? 2 : 1]?.kind;
  return next === 'colon' || next === 'comma';
}

/** The word after `end` in every line that closed a block before blocks ended where their indent does. */
const END_LINE_WORDS = new Set([
  'action', 'after', 'before', 'channel', 'chapters', 'claims', 'classes', 'code', 'conversation', 'each', 'every',
  'exchange', 'fact', 'goal', 'greetings', 'honor', 'if', 'influence', 'initiative', 'landmarks', 'machine', 'manner',
  'on', 'once', 'override', 'passage', 'phrase', 'phrasebook', 'position', 'profile', 'pronouns', 'pushing', 'record',
  'sailing', 'select', 'sequence', 'sound', 'temperament', 'timer', 'topics', 'trait', 'when',
]);

/** True for a line that is `end` and the name of a block, and nothing else. */
function isEndLine(line: Line): boolean {
  const [first, second] = line.tokens;
  return line.tokens.length === 2 && first.kind === 'word' && first.text === 'end' && second.kind === 'word' && END_LINE_WORDS.has(second.text);
}

/** True for the head of a text that is kept as typed: `define phrase sign, verbatim`, `sign, verbatim:`. */
function opensVerbatim(line: Line): boolean {
  return line.tokens.some((t, i) => t.kind === 'word' && t.text === 'verbatim' && line.tokens[i - 1]?.kind === 'comma');
}

/**
 * The lines the parser reads. Two kinds are taken out first, so that every
 * block can be read by its indent alone:
 *   - a line that closed a block (`end on`), which is refused here and nowhere
 *     else. In a verbatim text it is text. A line of prose that only begins
 *     with the word is prose;
 *   - a comment between two top-level blocks. One with more of a block after
 *     it stays, and the block that holds it reports it.
 * @param lines the lexed lines
 * @param diagnostics receives one error for each line that closed a block
 * @returns the lines that are left, in order
 */
function linesOfBlocks(lines: Line[], diagnostics: DiagnosticBag): Line[] {
  let verbatimHead: number | null = null;
  return lines.filter((line, index) => {
    if (verbatimHead !== null && line.indent <= verbatimHead) verbatimHead = null;
    if (line.comment) {
      const next = lines.slice(index + 1).find((one) => !one.comment);
      return next !== undefined && (next.indent > 0 || (firstWord(next) === 'or' && next.tokens.length === 1));
    }
    if (verbatimHead === null && opensVerbatim(line)) verbatimHead = line.indent;
    else if (verbatimHead === null && isEndLine(line)) {
      diagnostics.error('parse.removed-end-line', removedFormMessage('parse.removed-end-line', line.raw.trim()), lineSpan(line));
      return false;
    }
    return true;
  });
}

/**
 * True when the line has the `rooms <stem> <number> to <number>` shape
 * (ADR-360 D1). The shape, not the word alone, decides, so a composition or
 * prose line that merely begins with `rooms` is not taken for a group.
 */
function isRoomGroupHead(line: Line): boolean {
  const t = beforeAka(line.tokens);
  const n = t.length;
  return (
    n >= 5 &&
    t[0].kind === 'word' && t[0].text === 'rooms' &&
    t[n - 3].kind === 'number' &&
    t[n - 2].kind === 'word' && t[n - 2].text === 'to' &&
    t[n - 1].kind === 'number' &&
    t.slice(1, n - 3).every((tok) => tok.kind === 'word' || tok.kind === 'number')
  );
}

/** True for the word `aka`, which ends a `create` or `rooms` line's name. */
function isAkaWord(t: Token): boolean {
  return t.kind === 'word' && t.text === 'aka';
}

/** The tokens of a head line before its first `aka`: the whole line when it has none. */
function beforeAka(tokens: Token[]): Token[] {
  const at = tokens.findIndex(isAkaWord);
  return at < 0 ? tokens : tokens.slice(0, at);
}

/**
 * True for an `exits:` line's head (ADR-362 D2): `exits:` or `exits,
 * one-way:` — the colon is what tells the line from ADR-360's table.
 */
function isExitsLineHead(line: Line): boolean {
  return line.tokens[readExitMarks(line.tokens, 1).next]?.kind === 'colon';
}

/**
 * True for an exit table's head (ADR-360 D3): `exits` alone, or `exits,
 * one-way`. `exits:` with a colon is ADR-362's line form, not a table.
 */
function isExitTableHead(line: Line): boolean {
  return readExitMarks(line.tokens, 1).next === line.tokens.length;
}

/** What an exit form says after a comma: `, one-way` (ADR-234 D4) and `, audible` (ADR-401 D1). */
interface ExitMarks {
  oneWay: boolean;
  audible: boolean;
}

/**
 * Read an exit form's marks, `, one-way` and `, audible`, in either order
 * and each at most once. A single exit line, an `exits:` line and an exit
 * table's head all read them here.
 * @param tokens the line's tokens
 * @param at where the first mark's comma would be
 * @returns the marks, and the index of the first token after them
 */
function readExitMarks(tokens: readonly Token[], at: number): ExitMarks & { next: number } {
  const marks = { oneWay: false, audible: false, next: at };
  while (tokens[marks.next]?.kind === 'comma') {
    const word = tokens[marks.next + 1];
    if (word?.kind !== 'word') break;
    if (word.text === 'one-way' && !marks.oneWay) marks.oneWay = true;
    else if (word.text === 'audible' && !marks.audible) marks.audible = true;
    else break;
    marks.next += 2;
  }
  return marks;
}

/** An `exits` head as the author wrote its marks, for a message: `exits, one-way, audible`. */
function exitsHeadText(marks: ExitMarks): string {
  return `exits${marks.oneWay ? ', one-way' : ''}${marks.audible ? ', audible' : ''}`;
}

/**
 * An empty create declaration — the block's lines are appended to it by
 * `parseCreateBody`.
 * @param name the block's name (a group body's name is its stem)
 * @param span the head line's span; the body extends it
 */
function newCreateDecl(name: NameRef, span: Span): CreateDecl {
  return {
    kind: 'create',
    name,
    aka: [],
    pronouns: [],
    compositions: [],
    startsStates: [],
    placement: null,
    placementLines: [],
    wears: [],
    carries: [],
    roomGroups: [],
    landing: null,
    exits: [],
    exitTables: [],
    blockedExits: [],
    deadlyExits: [],
    deadly: null,
    stateGroups: [],
    scores: [],
    counters: [],
    holds: [],
    servings: [],
    openableActs: [],
    vehicleLines: [],
    positionBlock: null,
    pushingBlock: null,
    roomLists: [],
    landmarksBlock: null,
    sailingBlock: null,
    description: null,
    initialDescription: null,
    phraseOverrides: [],
    onClauses: [],
    noAnswer: null,
    timerClauses: [],
    moveClauses: [],
    moods: [],
    feels: [],
    knows: [],
    thinks: [],
    spreads: [],
    goals: [],
    influences: [],
    resists: [],
    remembersFor: [],
    remembers: [],
    interrupts: [],
    temperaments: [],
    nevers: [],
    obligations: [],
    codes: [],
    burdens: [],
    span,
  };
}

/**
 * True for any `##`-prefixed line at any indent (ADR-249). In code
 * positions this is always an error — comments are only legal flagged
 * (indent 0) and between top-level constructs. Prose positions never
 * call this: an indented `##` in prose renders verbatim (§5.2 opacity).
 */
function looksLikeComment(line: Line): boolean {
  return line.raw.trimStart().startsWith('##');
}

/** Words that open a statement or block boundary inside behavior bodies. */
const STATEMENT_OPENERS = new Set([
  'refuse', 'phrase', 'emit', 'set', 'change', 'move', 'make', 'remove', 'award', 'win', 'lose', 'kill',
  'raise', 'lower',
  'start', 'restart', 'reset', 'interrupt', 'send',
  'if', 'select', 'each', 'else', 'or', 'when', 'at',
  // ADR-320 conversation-row statements (frozen 2026-08-17):
  'then', 'deflect', 'leave', 'hold',
]);

/**
 * Whether a feeling starts where the cursor stands, or `offset` words on: an
 * optional strength, then a verb in the form asked for or an attitude.
 * @param form the verb's form; `attitude` reads `wary of` and its fellows only
 */
function feelingAhead(c: Cursor, form: FeelingForm | 'attitude', offset = 0): boolean {
  const at = offset + (STRENGTH_WORDS.has(c.peek(offset)?.text ?? '') ? 1 : 0);
  // In a block an attitude follows `is` and a verb does not.
  const verb = form !== 'attitude' && offset === 0 ? feelingOfVerb(c.peek(at)?.text ?? '', form) : null;
  const attitude = form === 'says' && offset === 0 ? undefined : ATTITUDES.find((one) => c.isWord(one.words[0], at) && c.isWord(one.words[1], at + 1));
  return verb !== null || attitude !== undefined;
}

/** Whether a feeling statement starts where the cursor stands, after `make <person>`. */
function makesFeeling(c: Cursor): boolean {
  if (!c.isWord('stop')) return feelingAhead(c, 'make');
  return feelingOfVerb(c.peek(1)?.text ?? '', 'stop') !== null || (c.isWord('being', 1) && ATTITUDES.some((one) => c.isWord(one.words[0], 2) && c.isWord(one.words[1], 3)));
}

/** The name a person's own text under `no answer:` is kept by. */
const NO_ANSWER_TEXT = 'no-answer-text';

/**
 * Host block keywords whose statement bodies are conversation rows — the
 * only positions where the ADR-320 agency statements `deflect to` and
 * `leave` are legal. Greeting rows share the
 * `topics` keyword; `initiative` additionally hosts `hold their tongue`.
 */
const CONVERSATION_BLOCKS = new Set(['topics', 'exchange', 'initiative', 'conversation']);

/**
 * True when a line reads as a statement/boundary rather than bare prose —
 * used to decide whether a deeper-indented line after `phrase <key>` is the
 * declare-and-emit inline text. Case-sensitive on purpose: prose sentences
 * start capitalized, statement keywords are lowercase.
 */
function isStatementLine(line: Line): boolean {
  const word = firstWord(line);
  if (word && STATEMENT_OPENERS.has(word)) return true;
  if (word && ORDINALS[word] !== undefined) return true;
  if (lineHasMust(line)) return true;
  // `<n> turns later` sequence-step headers open with a number.
  return line.tokens[0]?.kind === 'number' && line.tokens[1]?.text === 'turns';
}

/**
 * True for `must`-requirement lines (ratchet D6): a lowercase subject
 * opener plus a `must` token. Case-sensitive so capitalized prose
 * ("The goats must be fed.") stays prose.
 */
function lineHasMust(line: Line): boolean {
  const word = firstWord(line);
  return (word === 'the' || word === 'it' || word === 'its')
    && line.tokens.some((t) => t.kind === 'word' && t.text === 'must');
}

/** Where the verb of a `<person> asks <question>` line stands, or -1 when the line is not one. */
function questionVerbAt(line: Line): number {
  const at = line.tokens.findIndex((t) => t.kind === 'word' && (t.text === 'asks' || t.text === 'invites'));
  const question = line.tokens[at + 1];
  const after = line.tokens[at + 2];
  if (at < 1 || firstWord(line) === 'then' || question?.kind !== 'word' || !/^[a-z]/.test(question.text)) return -1;
  return !after || (after.kind === 'word' && after.text === 'when') ? at : -1;
}

class Parser {
  private pos = 0;

  /**
   * The line that sat in prose position after `phrase <key>` but opened with a
   * lowercase statement keyword (ADR-289 D8 §3.1). A parse failure on this
   * exact line gets the misparse hint; every other line's message is unchanged,
   * so a genuine `set the flag` error is not told to capitalize itself.
   */
  private proseCandidate: Line | null = null;

  /** The names after `define action` in this source, filled when first asked for. */
  private definedActs: ReadonlySet<string> | null = null;

  /**
   * Every paragraph of prose met so far, with the place of each line
   * (ADR-414 D1, D2). The analyzer reads these for brackets once it knows
   * the story's registered names; the parser only records where prose is.
   */
  private readonly proseRuns: ProseRun[] = [];

  /** Record one paragraph of prose. An empty one is nothing to record. */
  private noteProse(lines: ProseLine[]): void {
    if (lines.length > 0) this.proseRuns.push({ lines });
  }

  constructor(
    private readonly lines: Line[],
    private readonly diagnostics: DiagnosticBag,
  ) {}

  // ------------------------------------------------------------------ file

  parseFile(): StoryFile {
    let header: StoryHeader | null = null;
    let grammarHeader: GrammarHeader | null = null;
    const declarations: Declaration[] = [];
    const start = this.lines[0] ? lineSpan(this.lines[0]) : spanOf(1, 1);

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.comment) {
        // ADR-249: comments are legal exactly between top-level
        // constructs. A following indented line means this comment sits
        // between a construct's header and its body — inside the block.
        const next = this.lines[this.pos + 1];
        if (next && next.indent > 0) {
          this.reportCommentInsideBlock(line);
          this.pos++;
          this.recoverToTopLevel();
        } else {
          this.pos++;
        }
        continue;
      }
      if (line.indent !== 0) {
        this.diagnostics.error('parse.unexpected-indent', 'Unexpected indentation — expected a top-level declaration.', lineSpan(line));
        this.recoverToTopLevel();
        continue;
      }
      const word = firstWord(line);
      switch (word) {
        case 'story':
          if (grammarHeader) {
            this.diagnostics.error('parse.mixed-headers', 'A file carries either a `story` header or a `grammar` header, never both — this file is a grammar file.' /* ADR-269 */, lineSpan(line));
            this.recoverToTopLevel(true);
          } else if (header) {
            this.diagnostics.error('parse.duplicate-story-header', 'Duplicate story header — only one `story` line is allowed.', lineSpan(line));
            this.recoverToTopLevel(true);
          } else {
            header = this.parseStoryHeader();
          }
          break;
        case 'grammar':
          // ADR-269 D8: `grammar "<name>"` declares a grammar file — define
          // action grammar surfaces only (analyzer-gated).
          if (header) {
            this.diagnostics.error('parse.mixed-headers', 'A file carries either a `story` header or a `grammar` header, never both — this file is a story.', lineSpan(line));
            this.recoverToTopLevel(true);
          } else if (grammarHeader) {
            this.diagnostics.error('parse.duplicate-grammar-header', 'Duplicate grammar header — only one `grammar` line is allowed.', lineSpan(line));
            this.recoverToTopLevel(true);
          } else {
            grammarHeader = this.parseGrammarHeader();
          }
          break;
        case 'create':
          declarations.push(this.parseCreate());
          break;
        case 'before': {
          // ADR-327 D10: `before the game starts` — the story's one pre-play
          // block, where the player role is assigned.
          const d = this.parseStartBlock();
          if (d) declarations.push(d);
          break;
        }
        case 'define': {
          const d = this.parseDefine();
          if (d) declarations.push(d);
          break;
        }
        case 'import': {
          // ADR-251: `import "<file>"` — the single generalized form.
          // Position IS the spliced content's arbitration position (D4).
          const d = this.parseImport();
          if (d) declarations.push(d);
          break;
        }
        case 'claims':
          // ADR-365 D7: the claims block. Parsed wherever it appears; the
          // compile entry decides whether this file may carry one.
          declarations.push(this.parseClaims());
          break;
        case 'override': {
          // ADR-255: `override message <alias>` / `override messages <locale>`.
          const d = this.parseOverride();
          if (d) declarations.push(d);
          break;
        }
        case 'extend': {
          // ADR-270 D6: `extend action <name>` — story-level grammar
          // alteration of an existing action.
          const next = line.tokens[1];
          if (!next || next.kind !== 'word' || next.text !== 'action') {
            this.diagnostics.error('parse.extend-action', 'Expected `extend action <name>`.', lineSpan(line));
            this.recoverToTopLevel(true);
          } else {
            const d = this.parseExtendAction();
            if (d) declarations.push(d);
          }
          break;
        }
        case 'remove': {
          // ADR-270 D6: `remove from action <name>` — story-level removal
          // of standard-grammar shapes. (The entity-removal `remove` is a
          // body statement; top level is unambiguous.)
          const d = this.parseRemoveFromAction();
          if (d) declarations.push(d);
          break;
        }
        case 'show-prologue':
        case 'show-banner':
        case 'do-first-look':
          this.reportOpeningRoutineOutside(line, word);
          this.recoverToTopLevel(true);
          break;
        // Ownership-package removals (ratchet 2026-07-11): floating rules
        // are gone — each gets a fix-it naming its owner-attached form.
        case 'when':
          // ADR-404 decision 5: `when the game starts` is the one `when`
          // the top level has — the story's opening block.
          if (isOpeningHead(line)) {
            declarations.push(this.parseOpeningBlock());
            break;
          }
          this.diagnostics.error(
            'parse.removed-when',
            removedFormMessage('parse.removed-when'),
            lineSpan(line),
          );
          this.recoverToTopLevel(true);
          break;
        case 'once':
          this.diagnostics.error(
            'parse.removed-once',
            removedFormMessage('parse.removed-once'),
            lineSpan(line),
          );
          this.recoverToTopLevel(true);
          break;
        case 'every':
          this.diagnostics.error(
            'parse.removed-every',
            removedFormMessage('parse.removed-every'),
            lineSpan(line),
          );
          this.recoverToTopLevel(true);
          break;
        case 'use':
          // ADR-215: `use` lives in the story header's indented body, not
          // at the top level — a pointed fix-it, never a generic error.
          this.diagnostics.error(
            'parse.use-top-level',
            '`use <extension>` goes inside the story header\'s indented body (with `states:`, scores, …), not at the top level.',
            lineSpan(line),
          );
          this.recoverToTopLevel(true);
          break;
        case 'rank':
          // ADR-261 D2: a rung lives in the `use scoring` body, so that the
          // ladder cannot drift away from the line that enables it.
          this.diagnostics.error(
            'parse.rank-outside-scoring',
            '`rank "<name>" at <n>` goes in the indented body of the story header\'s `use scoring` line, not at the top level.',
            lineSpan(line),
          );
          this.recoverToTopLevel(true);
          break;
        case 'each':
          // Never top-level (given 9: all behavior is owned) — ratchet E3.
          this.diagnostics.error(
            'parse.each-top-level',
            '`each` blocks run inside an owner\'s behavior — place the block in an `on`/`after` clause body, an action body, a trait clause body, or a sequence step (never top-level).',
            lineSpan(line),
          );
          this.recoverToTopLevel(true);
          break;
        default:
          this.diagnostics.error(
            'parse.unknown-declaration',
            `Unknown declaration \`${word ?? line.raw.trim()}\` — expected story, create, or define.`,
            lineSpan(line),
          );
          this.recoverToTopLevel(true);
      }
    }

    const last = this.lines[this.lines.length - 1];
    const file: StoryFile = {
      kind: 'story-file',
      header,
      grammarHeader,
      declarations,
      span: last ? mergeSpans(start, lineSpan(last)) : start,
    };
    // The prose record rides beside the AST, for the analyzer's bracket check.
    recordProseRuns(file, this.proseRuns);
    return file;
  }

  /** ADR-249: the one inside-block comment diagnostic, with its fix-it. */
  private reportCommentInsideBlock(line: Line): void {
    this.diagnostics.error(
      'parse.comment-inside-block',
      'Comments are only legal outside blocks, at the top level of the story file.',
      lineSpan(line),
    );
  }

  /** Report an inside-block comment and consume the line (block parsing continues). */
  private skipCommentInsideBlock(line: Line): void {
    this.reportCommentInsideBlock(line);
    this.pos++;
  }

  /** Skip lines until the next top-level keyword at indent 0. */
  private recoverToTopLevel(consumeCurrent = false): void {
    if (consumeCurrent) this.pos++;
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent === 0 && TOP_KEYWORDS.has(firstWord(line) ?? '')) return;
      this.pos++;
    }
  }

  // ---------------------------------------------------------------- header

  /**
   * `grammar "<name>"` (ADR-269 D8). One line, no `by`, no indented body —
   * a grammar file's content is its `define action` blocks, nothing else.
   */
  private parseGrammarHeader(): GrammarHeader {
    const line = this.lines[this.pos++];
    const c = new Cursor(line.tokens, line);
    c.matchWord('grammar');
    const nameTok = c.peek();
    let name = '';
    if (nameTok && nameTok.kind === 'string') {
      name = nameTok.text;
      c.next();
    } else {
      this.diagnostics.error('parse.grammar-name', 'Expected a quoted grammar name after `grammar`.', c.restSpan());
    }
    while (this.pos < this.lines.length && this.lines[this.pos].indent > 0) {
      this.diagnostics.error(
        'parse.grammar-header-body',
        'The `grammar` header takes no indented body — a grammar file carries only `define action` blocks.',
        lineSpan(this.lines[this.pos]),
      );
      this.pos++;
    }
    return { kind: 'grammar-header', name, span: lineSpan(line) };
  }

  private parseStoryHeader(): StoryHeader {
    const line = this.lines[this.pos++];
    const c = new Cursor(line.tokens, line);
    c.matchWord('story');
    let title = '';
    // ADR-298 D1: the positional `story "Title" by "Author"` form is removed —
    // anything after the bare `story` word is the removed form.
    if (!c.atEnd()) {
      this.diagnostics.error(
        'parse.removed-story-header',
        removedFormMessage('parse.removed-story-header'),
        c.restSpan(),
      );
      while (!c.atEnd()) c.next();
    }

    const fields: StoryFields = { authors: [], testers: [], themes: [] };
    // Requiredness tracking (ADR-298 amendment 2026-08-15): distinguishes a
    // missing `authors:` field from one whose form was rejected above, so a
    // single mistake never earns two diagnostics.
    let sawAuthors = false;
    const stateGroups: StatesLine[] = [];
    const scores: ScoreDecl[] = [];
    const onClauses: OnClause[] = [];
    const timerClauses: TimerClause[] = [];
    const uses: UseDecl[] = [];
    const usePhrasebooks: UsePhrasebookDecl[] = [];
    const ranks: RankDecl[] = [];
    let hunger: HungerDecl | undefined;
    let span = lineSpan(line);
    while (this.pos < this.lines.length && this.lines[this.pos].indent > 0) {
      const peeked = this.lines[this.pos];
      const peekedWord = firstWord(peeked);
      // `use <extension>` — a trusted platform extension (ADR-215): static,
      // one name per line; the analyzer gates the name against the manifest
      // registry.
      if (peekedWord === 'use') {
        const useLine = this.lines[this.pos++];
        span = mergeSpans(span, lineSpan(useLine));
        const uc = new Cursor(useLine.tokens, useLine);
        uc.matchWord('use');
        // ADR-250 D2: exactly the word `phrasebook` selects the two-word
        // form — `use phrasebook <name> [while <condition>]`, stackable.
        // Plain `use <extension>` keeps its strict one-word grammar.
        if (uc.isWord('phrasebook')) {
          uc.next();
          const bookTok = uc.next();
          if (!bookTok || bookTok.kind !== 'word') {
            this.diagnostics.error('parse.use-phrasebook', 'Expected `use phrasebook <name> [while <condition>]` — a single kebab-case book name.', uc.restSpan());
            continue;
          }
          let bookCondition: ConditionNode | null = null;
          if (uc.isWord('while') || uc.isWord('during')) {
            if (uc.isWord('while')) uc.next();
            const condTokens: Token[] = [];
            while (!uc.atEnd()) condTokens.push(uc.next()!);
            bookCondition = this.parseCondition(new Cursor(condTokens, useLine), useLine);
          } else if (!uc.atEnd()) {
            this.diagnostics.error('parse.use-phrasebook', 'Unexpected text after the book name — only `while <condition>` may follow.', uc.restSpan());
            continue;
          }
          usePhrasebooks.push({ name: bookTok.text, condition: bookCondition, span: lineSpan(useLine) });
          continue;
        }
        const nameTok = uc.next();
        if (!nameTok || nameTok.kind !== 'word') {
          this.diagnostics.error('parse.use', 'Expected `use <extension>` — one extension name per line.', lineSpan(useLine));
          continue;
        }
        // Optional `, announce <mode>` (ADR-262 D3): how a metering extension's
        // band crossings narrate. The analyzer validates the mode word.
        let announce: string | undefined;
        if (uc.peek()?.kind === 'comma') {
          uc.next(); // consume the comma
          if (!uc.isWord('announce')) {
            this.diagnostics.error('parse.use-announce', 'Expected `announce <mode>` after the comma in a `use` line.', uc.restSpan());
            continue;
          }
          uc.next(); // consume `announce`
          const modeTok = uc.next();
          if (!modeTok || modeTok.kind !== 'word') {
            this.diagnostics.error('parse.use-announce', 'Expected an announce mode (all, collapsed, combined, silent) after `announce`.', uc.restSpan());
            continue;
          }
          announce = modeTok.text;
        }
        if (!uc.atEnd()) {
          this.diagnostics.error('parse.use', 'Expected `use <extension>[, announce <mode>]` — one extension name per line.', lineSpan(useLine));
          continue;
        }
        uses.push(
          announce !== undefined
            ? { name: nameTok.text, announce, span: lineSpan(useLine) }
            : { name: nameTok.text, span: lineSpan(useLine) },
        );
        // ADR-261 D2 / ADR-263 D1: `use scoring` (rank ladder) and `use hunger`
        // (satiety meter) are the `use` lines that take an indented body.
        // `use combat` and `use chapters` take none.
        const body: Line[] = [];
        while (this.pos < this.lines.length && this.lines[this.pos].indent > useLine.indent) {
          body.push(this.lines[this.pos++]);
        }
        if (body.length === 0) continue;
        if (nameTok.text === 'scoring') {
          for (const bodyLine of body) {
            span = mergeSpans(span, lineSpan(bodyLine));
            const rung = this.parseRankLine(bodyLine);
            if (rung) ranks.push(rung);
          }
        } else if (nameTok.text === 'hunger') {
          span = mergeSpans(span, lineSpan(body[body.length - 1]));
          hunger = this.parseHungerBody(body);
        } else {
          this.diagnostics.error(
            'parse.use-body',
            `\`use ${nameTok.text}\` takes no indented body — only \`use scoring\` and \`use hunger\` declare one.`,
            lineSpan(body[0]),
          );
        }
        continue;
      }
      // `on every turn [while <cond>][, once]` — the story-owned daemon
      // (ADR-236 D7, ratchet R4). The only clause form the header hosts;
      // anything else keeps its owner-attached home.
      if (this.isTimerClauseHead(peeked)) {
        const clause = this.parseTimerClause();
        span = mergeSpans(span, clause.span);
        timerClauses.push(clause);
        continue;
      }
      if (peekedWord === 'on' || peekedWord === 'after') {
        const clauses = this.parseOnClauses(peeked.indent, peekedWord);
        span = mergeSpans(span, clauses[0].span);
        // A listed head expands to several clauses sharing one span; the
        // story-clause error is about the head, so report it once.
        const clause = clauses[0];
        if (clause.clauseKind === 'on' && clause.binding === 'every-turn') {
          onClauses.push(clause);
        } else if (!(clause.clauseKind === 'after' && clause.binding === 'every-turn')) {
          // (`after every turn` already got its own parse error inside
          // parseOnClauses — don't stack a second diagnostic on it.)
          this.diagnostics.error(
            'parse.story-clause',
            'The story header hosts only `on every turn` clauses — action and event clauses belong to the entity they are about.', // ADR-236 D7
            clause.span,
          );
        }
        continue;
      }
      const fieldLine = this.lines[this.pos++];
      span = mergeSpans(span, lineSpan(fieldLine));
      const key = firstWord(fieldLine);
      // `[<name>] states[, reversible]: a, b` — story phases (ratchet D2/D4).
      if (key === 'states' || isStatesLine(fieldLine)) {
        const parsed = this.parseStatesLine(fieldLine);
        if (parsed) stateGroups.push(parsed);
        continue;
      }
      // `score <name> worth N` — story-owned score identity (ratchet D12).
      if (key === 'score') {
        const s = this.parseScoreLine(fieldLine);
        if (s) scores.push(s);
        continue;
      }
      // A rung outside a `use scoring` body (ADR-261 D2). Placing the ladder
      // under the line that enables it is what stops a ladder silently doing
      // nothing, so a stray rung is an error rather than a floating field.
      if (key === 'rank') {
        this.diagnostics.error(
          'parse.rank-outside-scoring',
          '`rank "<name>" at <n>` belongs in the indented body of a `use scoring` line.',
          lineSpan(fieldLine),
        );
        continue;
      }
      const colon = fieldLine.tokens[1];
      if (!key || !colon || colon.kind !== 'colon') {
        this.diagnostics.error('parse.header-field', 'Expected `key: value` in the story header.', lineSpan(fieldLine));
        continue;
      }
      const colonAt = fieldLine.raw.indexOf(':');
      const rest = fieldLine.raw.slice(colonAt + 1).trim();
      // ADR-298 D4: closed per-field schema — the parser knows every key;
      // an unknown key is a parse error, never a silent passthrough.
      switch (key) {
        case 'title':
          title = rest;
          // The title block reads brackets (ADR-174), so the title is prose.
          if (rest.length > 0) this.noteProse([proseLine(fieldLine.raw, fieldLine.lineNo, rest)]);
          break;
        case 'id':
          fields.id = rest;
          break;
        case 'ifid':
          fields.ifid = rest;
          break;
        case 'story-version':
          fields.storyVersion = rest;
          break;
        // ADR-252 D3 client-config keys, folded into the closed set by the
        // ADR-298 amendment (GH #221): scalars, except `themes:` (comma list).
        case 'client':
          fields.client = rest;
          break;
        case 'theme':
          fields.theme = rest;
          break;
        case 'template':
          fields.template = rest;
          break;
        case 'default-theme':
          fields.defaultTheme = rest;
          break;
        case 'storage-prefix':
          fields.storagePrefix = rest;
          break;
        // The first boolean header field. `true`/`false`/`yes`/`no` are all
        // accepted, matching the vocabulary boolean STATES already take
        // (analyzer's BOOLEAN_STATE_WORDS) — this is an author-facing switch,
        // so it reads the way the rest of the header reads. Anything else is a
        // parse error rather than a silent falsey coercion: `publish-source:
        // maybe` must not quietly mean "no".
        case 'publish-source': {
          const word = rest.toLowerCase();
          if (word === 'true' || word === 'yes') fields.publishSource = true;
          else if (word === 'false' || word === 'no') fields.publishSource = false;
          else {
            this.diagnostics.error(
              'parse.header-field-not-boolean',
              `\`publish-source:\` takes \`yes\` or \`no\` (\`true\`/\`false\` also accepted), got \`${rest}\`.`,
              lineSpan(fieldLine),
            );
          }
          break;
        }
        // Phase 6e (issue #253): closed value set, mirroring `publish-source`'s
        // reject-don't-coerce rule — `auto-assertion: everything` must not
        // quietly mean "let me decide".
        case 'auto-assertion': {
          const value = rest.toLowerCase();
          if (
            value === 'all-emitted-text' ||
            value === 'room-description' ||
            value === 'room-name-and-description'
          ) {
            fields.autoAssertion = value;
          } else {
            this.diagnostics.error(
              'parse.header-field-bad-value',
              `\`auto-assertion:\` takes \`all-emitted-text\`, \`room-description\` or \`room-name-and-description\`, got \`${rest}\`. Omit the field for "let me decide".`,
              lineSpan(fieldLine),
            );
          }
          break;
        }
        case 'themes':
          fields.themes = rest
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s.length > 0);
          break;
        case 'authors':
        case 'testers': {
          const entries: string[] = [];
          if (key === 'authors') sawAuthors = true;
          // `authors:` takes no inline value (ADR-298 amendment 2026-08-15):
          // names live one per indented line. `testers:` keeps both forms.
          const inlineRejected = key === 'authors' && rest.length > 0;
          if (inlineRejected) {
            this.diagnostics.error(
              'parse.header-inline-list',
              '`authors:` takes no inline name — list one name per line, indented under `authors:`.',
              lineSpan(fieldLine),
            );
          } else if (rest.length > 0) {
            entries.push(rest);
          }
          while (this.pos < this.lines.length && this.lines[this.pos].indent > fieldLine.indent) {
            const entryLine = this.lines[this.pos++];
            span = mergeSpans(span, lineSpan(entryLine));
            const name = entryLine.raw.trim();
            if (name.length > 0) entries.push(name);
          }
          if (entries.length === 0 && !inlineRejected) {
            this.diagnostics.error(
              'parse.header-list-empty',
              key === 'authors'
                ? '`authors:` declares no names — list one name per indented line.'
                : `\`${key}:\` declares no names — list one name per indented line (or one name inline).`,
              lineSpan(fieldLine),
            );
          }
          if (key === 'authors') fields.authors = entries;
          else fields.testers = entries;
          break;
        }
        case 'prologue':
        case 'description': {
          let valueSpan = lineSpan(fieldLine);
          // Same shape as `parseProseParagraph`'s strictlyAbove mode: lines
          // within a paragraph REFLOW (joined with a space) and a blank line
          // starts a new paragraph (`\n\n`). Joining every line with `\n`
          // instead — as this did — baked the author's editor wrap width into
          // the value, which rides the wire as `info.description` and
          // double-wraps in every client; and because blank lines were
          // dropped, a header description could not have paragraphs at all.
          const paragraphs: string[][] = [];
          let current: string[] = rest.length > 0 ? [rest] : [];
          // The line a one-word value stands on, for the name's own span.
          let valueLine = fieldLine;
          // The same paragraphs with each line's place, for the bracket check.
          let currentRun: ProseLine[] = rest.length > 0 ? [proseLine(fieldLine.raw, fieldLine.lineNo, rest)] : [];
          while (this.pos < this.lines.length && this.lines[this.pos].indent > fieldLine.indent) {
            const bodyLine = this.lines[this.pos++];
            span = mergeSpans(span, lineSpan(bodyLine));
            valueSpan = mergeSpans(valueSpan, lineSpan(bodyLine));
            const text = bodyLine.raw.trim();
            if (text.length === 0) continue;
            if (bodyLine.afterBlank && (current.length > 0 || paragraphs.length > 0)) {
              if (current.length > 0) paragraphs.push(current);
              current = [];
              this.noteProse(currentRun);
              currentRun = [];
            }
            current.push(text);
            valueLine = bodyLine;
            currentRun.push(proseLine(bodyLine.raw, bodyLine.lineNo, text));
          }
          if (current.length > 0) paragraphs.push(current);
          this.noteProse(currentRun);
          const value = paragraphs.map((p) => p.join(' ')).join('\n\n');
          if (value.length === 0) {
            this.diagnostics.error(
              'parse.header-field',
              `\`${key}:\` has no value — give literal text or a phrase name.`,
              lineSpan(fieldLine),
            );
            break;
          }
          // Structural classification (ADR-298 D4): a lone kebab atom is
          // ALWAYS a phrase reference (the analyzer errors if it doesn't
          // resolve); anything else is literal prose. Never resolve-if-exists.
          // A reference also carries the span of the name itself (ADR-415 D2):
          // `span` covers the whole field.
          const isReference = KEBAB_ATOM.test(value);
          const nameToken = isReference ? [...valueLine.tokens].reverse().find((t) => t.text === value) : undefined;
          const prose = {
            kind: isReference ? ('phrase-ref' as const) : ('literal' as const),
            value,
            span: valueSpan,
            ...(nameToken ? { nameSpan: nameToken.span } : {}),
          };
          if (key === 'prologue') fields.prologue = prose;
          else fields.description = prose;
          break;
        }
        case 'version':
        case 'blurb':
        case 'by': {
          const replacement = key === 'version' ? 'story-version' : key === 'blurb' ? 'description' : 'authors';
          this.diagnostics.error(
            'parse.header-unknown-field',
            removedFormMessage('parse.header-unknown-field', key, replacement),
            lineSpan(fieldLine),
          );
          break;
        }
        default:
          this.diagnostics.error(
            'parse.header-unknown-field',
            `Unknown story-header field \`${key}:\` — the header takes exactly: title, authors, testers, ifid, id, story-version, prologue, description, client, theme, template, themes, default-theme, storage-prefix, publish-source, auto-assertion (plus states/score/use/on lines).`,
            lineSpan(fieldLine),
          );
      }
    }

    if (title.length === 0) {
      this.diagnostics.error('parse.story-title', 'The story block requires a `title:` field.', lineSpan(line));
    }
    if (!sawAuthors) {
      this.diagnostics.error(
        'parse.story-authors',
        'The story block requires an `authors:` list — one name per line, indented under `authors:`.',
        lineSpan(line),
      );
    }

    return { kind: 'story-header', title, fields, stateGroups, scores, onClauses, timerClauses, uses, usePhrasebooks, ranks, ...(hunger !== undefined ? { hunger } : {}), span };
  }

  /**
   * The indented `use hunger` body (ADR-263 D1): `grows N each turn`,
   * `<band> at <n> [says <key>]` rungs, and `fatal at N`.
   */
  private parseHungerBody(body: Line[]): HungerDecl {
    let grows: number | undefined;
    let fatal: number | undefined;
    const rungs: MeterRung[] = [];
    for (const line of body) {
      const first = firstWord(line);
      if (first === 'grows') {
        const c = new Cursor(line.tokens, line);
        c.matchWord('grows');
        const nTok = c.next();
        if (!nTok || nTok.kind !== 'number' || !c.matchWord('each') || !c.matchWord('turn') || !c.atEnd()) {
          this.diagnostics.error('parse.hunger-grows', 'Expected `grows <number> each turn`.', lineSpan(line));
          continue;
        }
        grows = Number(nTok.text);
      } else if (first === 'fatal') {
        const c = new Cursor(line.tokens, line);
        c.matchWord('fatal');
        if (!c.matchWord('at')) {
          this.diagnostics.error('parse.hunger-fatal', 'Expected `fatal at <number>`.', lineSpan(line));
          continue;
        }
        const nTok = c.next();
        if (!nTok || nTok.kind !== 'number' || !c.atEnd()) {
          this.diagnostics.error('parse.hunger-fatal', 'Expected `fatal at <number>`.', lineSpan(line));
          continue;
        }
        fatal = Number(nTok.text);
      } else {
        const rung = this.parseMeterRungLine(line);
        if (rung) rungs.push(rung);
      }
    }
    return { grows, fatal, rungs, span: lineSpan(body[0]) };
  }

  /**
   * `<band> at <n> [says <key>]` — one rung of a metering body (ADR-263 D1).
   * The band is a bareword and doubles as the band id.
   */
  private parseMeterRungLine(line: Line): MeterRung | null {
    const c = new Cursor(line.tokens, line);
    const bandTok = c.next();
    if (!bandTok || bandTok.kind !== 'word') {
      this.diagnostics.error(
        'parse.hunger-body',
        'The `use hunger` body holds `grows N each turn`, `<band> at <n> [says <key>]` rungs, and `fatal at N`.',
        lineSpan(line),
      );
      return null;
    }
    if (!c.matchWord('at')) {
      this.diagnostics.error('parse.meter-threshold', 'Expected `at <number>` after the band name.', c.restSpan());
      return null;
    }
    const thresholdTok = c.next();
    if (!thresholdTok || thresholdTok.kind !== 'number') {
      this.diagnostics.error('parse.meter-threshold', 'Expected a number after `at`.', c.restSpan());
      return null;
    }
    let phraseKey: string | undefined;
    let nameSpan: Span | undefined;
    if (c.isWord('says')) {
      c.next();
      const keyTok = c.next();
      if (!keyTok || keyTok.kind !== 'word') {
        this.diagnostics.error('parse.meter-says', 'Expected a phrase key after `says`.', c.restSpan());
        return null;
      }
      phraseKey = keyTok.text;
      nameSpan = keyTok.span;
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.meter-extra', 'Unexpected text after the rung — the line is `<band> at <n> [says <key>]`.', c.restSpan());
      return null;
    }
    return { kind: 'meter-rung', band: bandTok.text, threshold: Number(thresholdTok.text), phraseKey, nameSpan, span: lineSpan(line) };
  }

  /**
   * `rank "<name>" at <n> [says <key>]` — one rung of the ladder, from the
   * indented `use scoring` body (ADR-261 D2/D7).
   */
  private parseRankLine(line: Line): RankDecl | null {
    const c = new Cursor(line.tokens, line);
    if (!c.matchWord('rank')) {
      this.diagnostics.error(
        'parse.use-scoring-body',
        'The `use scoring` body holds only `rank "<name>" at <n> [says <key>]` lines.',
        lineSpan(line),
      );
      return null;
    }
    const nameTok = c.peek();
    if (!nameTok || nameTok.kind !== 'string') {
      this.diagnostics.error(
        'parse.rank-name',
        'Expected a quoted rank name after `rank` — rank prose is author content, written the way entity names are.',
        c.restSpan(),
      );
      return null;
    }
    c.next();
    if (!c.matchWord('at')) {
      this.diagnostics.error(
        'parse.rank-threshold',
        'Expected `at <number>` after the rank name — a threshold is absolute points, never a percentage of max.',
        c.restSpan(),
      );
      return null;
    }
    const thresholdTok = c.next();
    if (!thresholdTok || thresholdTok.kind !== 'number') {
      this.diagnostics.error('parse.rank-threshold', 'Expected a number after `at`.', c.restSpan());
      return null;
    }
    let phraseKey: string | undefined;
    let nameSpan: Span | undefined;
    if (c.isWord('says')) {
      c.next();
      const keyTok = c.next();
      if (!keyTok || keyTok.kind !== 'word') {
        this.diagnostics.error(
          'parse.rank-says',
          'Expected a phrase key after `says` — a kebab-case key in the story\'s own phrase namespace.',
          c.restSpan(),
        );
        return null;
      }
      phraseKey = keyTok.text;
      nameSpan = keyTok.span;
    }
    if (!c.atEnd()) {
      this.diagnostics.error(
        'parse.rank-extra',
        'Unexpected text after the rung — the line is `rank "<name>" at <n> [says <key>]`.',
        c.restSpan(),
      );
      return null;
    }
    return { kind: 'rank', name: nameTok.text, threshold: Number(thresholdTok.text), phraseKey, nameSpan, span: lineSpan(line) };
  }

  /**
   * Parse a `states` line, `[<name>] states[, reversible]: <state>, <state>…`
   * (ratchet D2/D4/D8; the name is ADR-423 change 13). Shared by the story
   * header, create blocks, and trait blocks. Whether the name is needed is
   * the analyzer's question, since it depends on the other lines.
   *
   * @param line a line `isStatesLine` accepted
   * @returns the group, or null after an error
   */
  private parseStatesLine(line: Line): StatesLine | null {
    const c = new Cursor(line.tokens, line);
    const first = c.next()!;
    const name = first.text === 'states' ? null : { name: first.text.toLowerCase(), span: first.span };
    if (name !== null) c.next(); // states
    let reversible = false;
    if (c.peek()?.kind === 'comma') {
      c.next();
      if (c.matchWord('reversible')) {
        reversible = true;
      } else {
        this.diagnostics.error('parse.states-modifier', 'Expected `reversible` after the comma in the `states` declaration.', c.restSpan());
        return null;
      }
    }
    const colon = c.next();
    if (!colon || colon.kind !== 'colon') {
      this.diagnostics.error('parse.states', 'Expected `:` after `states`.', c.restSpan());
      return null;
    }
    return { name, states: this.parseStateList(c), reversible, span: lineSpan(line) };
  }

  /** `score <name> worth <n>` — owner-attached score line (ratchet D12). */
  private parseScoreLine(line: Line): ScoreDecl | null {
    const c = new Cursor(line.tokens, line);
    c.matchWord('score');
    const name = c.next();
    if (!name || name.kind !== 'word') {
      this.diagnostics.error('parse.score-name', 'Expected a score name after `score`.', c.restSpan());
      return null;
    }
    if (!c.matchWord('worth')) {
      this.diagnostics.error('parse.score-worth', 'Expected `worth <number>` in the score line.', c.restSpan());
      return null;
    }
    const worth = c.next();
    if (!worth || worth.kind !== 'number') {
      this.diagnostics.error('parse.score-worth', 'Expected a number after `worth`.', c.restSpan());
      return null;
    }
    return { kind: 'score', name: name.text, worth: Number(worth.text), span: lineSpan(line) };
  }

  /**
   * `[starts <n>] [between <lo> and <hi>]` — the optional suffix shared by
   * `define counter` and a per-entity `counter` line (ADR-264 D1). The cursor
   * is positioned just past the counter name.
   */
  private parseCounterSuffix(c: Cursor, line: Line): { starts: number | null; lo: number | null; hi: number | null } {
    let starts: number | null = null;
    let lo: number | null = null;
    let hi: number | null = null;
    if (c.isWord('starts')) {
      c.next();
      const n = c.next();
      if (!n || n.kind !== 'number') this.diagnostics.error('parse.counter-starts', 'Expected a number after `starts`.', c.restSpan());
      else starts = Number(n.text);
    }
    if (c.isWord('between')) {
      c.next();
      const loTok = c.next();
      if (!loTok || loTok.kind !== 'number') {
        this.diagnostics.error('parse.counter-between', 'Expected `between <lo> and <hi>`.', c.restSpan());
      } else {
        lo = Number(loTok.text);
        if (!c.matchWord('and')) {
          this.diagnostics.error('parse.counter-between', 'Expected `and` in `between <lo> and <hi>`.', c.restSpan());
        } else {
          const hiTok = c.next();
          if (!hiTok || hiTok.kind !== 'number') this.diagnostics.error('parse.counter-between', 'Expected a number after `and`.', c.restSpan());
          else hi = Number(hiTok.text);
        }
      }
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.counter-extra', 'Unexpected text — the line is `counter <name> [starts <n>] [between <lo> and <hi>]`.', c.restSpan());
    }
    return { starts, lo, hi };
  }

  /** `define counter <name> [starts <n>] [between <lo> and <hi>]` (ADR-264 D1). */
  private parseDefineCounter(): DefineCounter | null {
    const line = this.lines[this.pos++];
    const c = new Cursor(line.tokens, line);
    c.next();
    c.next(); // define counter
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error('parse.counter-name', 'Expected a counter name after `define counter`.', c.restSpan());
      return null;
    }
    const { starts, lo, hi } = this.parseCounterSuffix(c, line);
    return { kind: 'define-counter', name: nameTok.text, starts, lo, hi, span: lineSpan(line) };
  }

  /**
   * `define chapters …` (ADR-330 D1). One row per chapter:
   * `<name> - <title>` on the row line — the name is the first word, the
   * title is everything after the dash, taken raw so a colon or a numeral in
   * it means nothing — then, deeper, an optional description paragraph and
   * the `begins when <event>` line. The `use chapters` gate, name
   * uniqueness, and the opening-row rules are the analyzer's.
   */
  private parseDefineChapters(): DefineChapters | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define chapters
    if (!c.atEnd()) {
      this.diagnostics.error('parse.chapters-head', '`define chapters` takes nothing else on the line — the rows follow, indented.', c.restSpan());
    }
    const decl: DefineChapters = { kind: 'define-chapters', rows: [], span: lineSpan(headLine) };

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      this.pos++;
      const row = this.parseChapterRow(line);
      if (row) decl.rows.push(row);
    }
    if (decl.rows.length === 0) {
      this.diagnostics.error('parse.chapters-empty', 'This `define chapters` block declares no chapters — add `<name> - <title>` rows, or remove the block.', decl.span);
    }
    return decl;
  }

  /**
   * `define browser classes …` (ADR-414 D3): the story's own
   * bracket names, one to a line. Each line is taken whole and unlexed, so a
   * name the rules refuse (a capital, a space, two names on a line) reaches
   * the analyzer exactly as written. The rules for a name, and one block per
   * story, are the analyzer's.
   */
  private parseDefineBrowserClasses(): DefineBrowserClasses | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define browser
    if (!c.isWord('classes')) {
      this.diagnostics.error(
        'parse.browser-classes-head',
        'Expected `define browser classes` — the block that lists the story\'s own bracket names.',
        lineSpan(headLine),
      );
      this.recoverToTopLevel(true);
      return null;
    }
    c.next(); // classes
    if (!c.atEnd()) {
      this.diagnostics.error('parse.browser-classes-head', '`define browser classes` takes nothing else on the line — the names follow, one to a line, indented.', c.restSpan());
    }
    const decl: DefineBrowserClasses = { kind: 'define-browser-classes', names: [], span: lineSpan(headLine) };

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      this.pos++;
      const name = line.raw.trim();
      decl.names.push({ name, span: spanOf(line.lineNo, line.indent + 1, Math.max(1, name.length)) });
    }
    return decl;
  }

  /** One chapter row and its deeper lines (ADR-330 D1). */
  private parseChapterRow(line: Line): ChapterRowDecl | null {
    const c = new Cursor(line.tokens, line);
    const nameTok = c.next();
    const dash = c.next();
    if (!nameTok || nameTok.kind !== 'word' || !dash || dash.kind !== 'punct' || dash.text !== '-' || c.atEnd()) {
      this.diagnostics.error(
        'parse.chapter-row',
        "Expected `<name> - <title>` (e.g. `market - Chapter I: Grubber's Market`).",
        lineSpan(line),
      );
      this.skipDeeperLines(line.indent);
      return null;
    }
    const raw = line.raw.trim();
    const title = raw.slice(raw.indexOf(' - ') + 3).trim();
    const row: ChapterRowDecl = { name: nameTok.text.toLowerCase(), title, description: null, trigger: null, span: lineSpan(line) };
    // A chapter's title and description are prose (ADR-414 D1).
    this.noteProse([proseLine(line.raw, line.lineNo, title)]);
    const descriptionRun: ProseLine[] = [];

    const prose: string[] = [];
    while (this.pos < this.lines.length) {
      const next = this.lines[this.pos];
      if (next.indent <= line.indent) break;
      if (looksLikeComment(next)) {
        this.skipCommentInsideBlock(next);
        continue;
      }
      this.pos++;
      row.span = mergeSpans(row.span, lineSpan(next));
      const nc = new Cursor(next.tokens, next);
      if (firstWord(next) === 'begins' && nc.isWord('when', 1)) {
        nc.next();
        nc.next();
        if (row.trigger) {
          this.diagnostics.error('parse.chapter-trigger', 'A chapter begins once — this row already has a `begins when` line.', lineSpan(next));
          continue;
        }
        row.trigger = this.parseChapterTrigger(nc, next);
        continue;
      }
      prose.push(next.raw.trim());
      descriptionRun.push(proseLine(next.raw, next.lineNo, next.raw.trim()));
    }
    if (prose.length > 0) row.description = prose.join(' ');
    this.noteProse(descriptionRun);
    if (!row.trigger) {
      this.diagnostics.error('parse.chapter-no-trigger', `Chapter \`${row.name}\` has no \`begins when <event>\` line — every chapter says when it begins.` /* ADR-330 D2 */, row.span);
    }
    return row;
  }

  /**
   * The four trigger spellings (ADR-330 D2): `the game starts`, `the player
   * visits <room> for the first time`, `<timer> expires`, `<entity|the story>
   * becomes <state>`. `<entity> moves` is named in a fix-it and refused.
   */
  private parseChapterTrigger(c: Cursor, line: Line): ChapterTrigger | null {
    const span = lineSpan(line);
    if (c.isWord('the') && c.isWord('game', 1) && c.isWord('starts', 2)) {
      c.next();
      c.next();
      c.next();
      if (!c.atEnd()) this.diagnostics.error('parse.chapter-trigger', 'Nothing follows `the game starts`.', c.restSpan());
      return { kind: 'game-starts', span };
    }
    if (c.isWord('the') && c.isWord('player', 1) && c.isWord('visits', 2)) {
      c.next();
      c.next();
      c.next();
      const room = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'for');
      const tail = c.matchWord('for') && c.matchWord('the') && c.matchWord('first') && c.matchWord('time');
      if (room.words.length === 0 || !tail || !c.atEnd()) {
        this.diagnostics.error('parse.chapter-trigger', 'Expected `the player visits <room> for the first time`.', c.restSpan());
        return null;
      }
      return { kind: 'first-visit', room, span };
    }
    const words = line.tokens.filter((t) => t.kind === 'word').map((t) => t.text);
    if (words.includes('moves')) {
      this.diagnostics.error(
        'parse.chapter-trigger',
        // ADR-330 D2
        '`<entity> moves` is not a chapter trigger — a chapter begins when the game starts, when the player visits a room for the first time, when a timer expires, or when something becomes a state.',
        c.restSpan(),
      );
      return null;
    }
    if (words.includes('expires')) {
      const timer = this.parseValueExpr(c, line, new Set(['expires']));
      if (!c.matchWord('expires') || !c.atEnd()) {
        this.diagnostics.error('parse.chapter-trigger', 'Expected `<timer> expires`.', c.restSpan());
        return null;
      }
      return { kind: 'timer-expires', timer, span };
    }
    if (words.includes('becomes')) {
      const owner = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'becomes');
      const state = c.matchWord('becomes') ? c.next() : undefined;
      if (owner.words.length === 0 || !state || state.kind !== 'word' || !c.atEnd()) {
        this.diagnostics.error('parse.chapter-trigger', 'Expected `<entity> becomes <state>` or `the story becomes <state>`.', c.restSpan());
        return null;
      }
      return { kind: 'becomes', owner, state: state.text.toLowerCase(), span };
    }
    this.diagnostics.error(
      'parse.chapter-trigger',
      'Expected a moment after `begins when` — `the game starts`, `the player visits <room> for the first time`, `<timer> expires`, or `<entity> becomes <state>`.',
      c.restSpan(),
    );
    return null;
  }

  /** Error recovery inside a chapters block: skip the lines deeper than a bad row. */
  private skipDeeperLines(indent: number): void {
    while (this.pos < this.lines.length && this.lines[this.pos].indent > indent) this.pos++;
  }

  /**
   * `define timer <name> [for <owner>] …` (ADR-325 D3a). Body
   * lines: a stage's name (`for <n> turns`, or one turn; optional indented
   * prose), `meanwhile[,
   * one chance in n]` + statements, `interrupted one chance in n`.
   */
  private parseDefineTimer(): DefineTimer | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define timer
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error('parse.timer-name', 'Expected a timer name after `define timer`.', c.restSpan());
      this.recoverToTopLevel(true);
      return null;
    }
    let owner: NameRef | null = null;
    if (c.matchWord('for')) {
      owner = this.parseNameRef(c, () => false);
      if (owner.words.length === 0) {
        this.diagnostics.error('parse.timer-owner', 'Expected an owner after `for` (`for the player`, `for the guards`).', c.restSpan());
      }
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.timer-head', 'Expected `define timer <name> [for <owner>]` and nothing more on the line.', c.restSpan());
    }

    const states: TimerStateDecl[] = [];
    let meanwhile: DefineTimer['meanwhile'] = null;
    let interrupted: number | null = null;
    const parseChance = (lc: Cursor, line: Line): number | null => {
      if (!(lc.matchWord('one') && lc.matchWord('chance') && lc.matchWord('in'))) {
        this.diagnostics.error('parse.timer-chance', 'Expected `one chance in <n>`.', lc.restSpan());
        return null;
      }
      const n = lc.next();
      if (!n || n.kind !== 'number' || Number(n.text) < 1) {
        this.diagnostics.error('parse.timer-chance', 'Expected a positive number after `one chance in`.', lc.restSpan());
        return null;
      }
      return Number(n.text);
    };

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent <= headLine.indent) break;
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (word === 'meanwhile') {
        this.pos++;
        lc.next();
        let chance: number | null = null;
        if (lc.peek()?.kind === 'comma') {
          lc.next();
          chance = parseChance(lc, line);
        }
        if (meanwhile) {
          this.diagnostics.error('parse.timer-meanwhile', 'A timer has one `meanwhile` block.', lineSpan(line));
        }
        const body = this.parseStatements(line.indent, 'timer', 'meanwhile');
        meanwhile = { chance, body, span: lineSpan(line) };
        continue;
      }
      if (word === 'interrupted') {
        this.pos++;
        lc.next();
        const n = parseChance(lc, line);
        if (interrupted !== null) {
          this.diagnostics.error('parse.timer-interrupted', 'A timer has one `interrupted` line.', lineSpan(line));
        }
        interrupted = n;
        continue;
      }
      // A stage: one word, how long it lasts, and optionally an indented prose body.
      this.pos++;
      const stateTok = lc.next();
      let turns = 1;
      if (stateTok?.kind === 'word' && lc.matchWord('for')) {
        const count = lc.next();
        const unit = lc.next();
        if (count?.kind !== 'number' || !/^[1-9][0-9]*$/.test(count.text) || unit?.kind !== 'word' || (unit.text !== 'turn' && unit.text !== 'turns') || !lc.atEnd()) {
          this.diagnostics.error(
            'parse.timer-length',
            `A stage lasts a whole number of turns, one or more: \`${stateTok.text} for 5 turns\`.`,
            lineSpan(line),
          );
          while (!lc.atEnd()) lc.next();
        } else {
          turns = Number(count.text);
        }
      }
      if (!stateTok || stateTok.kind !== 'word' || !lc.atEnd()) {
        this.diagnostics.error(
          'parse.timer-state',
          'Expected a stage (`waiting`, or `waiting for 5 turns`), `meanwhile`, or `interrupted one chance in <n>` inside `define timer`.',
          lineSpan(line),
        );
        while (this.pos < this.lines.length && this.lines[this.pos].indent > line.indent) this.pos++;
        continue;
      }
      if (stateTok.text === 'expired') {
        this.diagnostics.error('parse.timer-expired', '`expired` is every timer\'s built-in final state — it is never written.', stateTok.span);
      }
      let text: TextValue | null = null;
      const next = this.lines[this.pos];
      if (next && next.indent > line.indent) {
        text = this.parseProseParagraph(next.indent, line.indent);
        // Read as prose, these would be printed as words (ADR-423 change 15).
        if (/^(phrase [a-z][a-z0-9-]*|nothing)$/.test(text.text.trim())) {
          this.diagnostics.error(
            'parse.timer-stage-text',
            `The line under a stage is its text, and \`${text.text.trim()}\` would be printed as it stands. Write the words themselves, or leave the line out when the stage says nothing.`,
            text.span,
          );
          text = null;
        }
      }
      states.push({ name: stateTok.text, turns, text, span: lineSpan(line) });
    }
    const endSpan = this.endOfBlock(headLine);
    return { kind: 'define-timer', name: nameTok.text, owner, states, meanwhile, interrupted, span: mergeSpans(lineSpan(headLine), endSpan) };
  }

  /** At `has`: is the read `has [not] started|expired` standing alone (ADR-325 D3d)? */
  private isTimerHasRead(c: Cursor): boolean {
    let i = 1;
    if (c.isWord('not', i)) i++;
    const w = c.peek(i);
    if (!w || w.kind !== 'word' || (w.text !== 'started' && w.text !== 'expired')) return false;
    const after = c.peek(i + 1);
    return !after || (after.kind === 'word' && PHRASE_STOPS.has(after.text)) || after.kind === 'comma';
  }

  /** Is this line a `when <timer> expires[, while …]` clause head (ADR-325 D3e)? */
  private isTimerClauseHead(line: Line): boolean {
    if (firstWord(line) !== 'when') return false;
    return line.tokens.some((t, i) => i > 1 && t.kind === 'word' && t.text === 'expires');
  }

  /** `when <timer> expires [, while <cond>] …` (ADR-325 D3e). */
  private parseTimerClause(): TimerClause {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.matchWord('when');
    const timer = this.parseValueExpr(c, headLine, new Set(['expires']));
    if (!c.matchWord('expires')) {
      this.diagnostics.error('parse.timer-clause', 'Expected `when <timer> expires`.', c.restSpan());
    }
    let condition: ConditionNode | null = null;
    if (c.peek()?.kind === 'comma') {
      c.next();
      if (c.isWord('during')) {
        condition = this.parseCondition(c, headLine);
      } else if (!c.matchWord('while')) {
        this.diagnostics.error('parse.timer-clause', 'Expected `, while <condition>` after `expires`.', c.restSpan());
      } else {
        condition = this.parseCondition(c, headLine);
      }
    } else if (c.matchWord('while') || c.isWord('during')) {
      condition = this.parseCondition(c, headLine);
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.timer-clause', 'Unexpected words after the `when … expires` head.', c.restSpan());
    }
    const body = this.parseStatements(headLine.indent, 'when');
    const endSpan = this.endOfBlock(headLine);
    return { kind: 'timer-clause', timer, condition, body, span: mergeSpans(lineSpan(headLine), endSpan) };
  }

  /**
   * `landing <room>` | `landing, randomly|cycling|stopping: <room list>`
   * (ADR-325 D5). A list with no strategy word and a strategy with a single
   * room are both errors here — the line says how to choose, or names one.
   */
  private parseLandingLine(line: Line): LandingDecl | null {
    const c = new Cursor(line.tokens, line);
    c.matchWord('landing');
    let strategy: LandingDecl['strategy'] = null;
    if (c.peek()?.kind === 'comma') {
      c.next();
      const word = c.next();
      if (!word || word.kind !== 'word' || !LANDING_STRATEGIES.has(word.text)) {
        this.diagnostics.error('parse.landing-strategy', 'Expected `randomly`, `cycling`, or `stopping` after the comma.', word?.span ?? c.restSpan());
        return null;
      }
      strategy = word.text as Exclude<LandingDecl['strategy'], null>;
      if (c.peek()?.kind !== 'colon') {
        this.diagnostics.error('parse.landing-strategy', `Expected \`:\` and the room list after \`${word.text}\`.`, c.restSpan());
        return null;
      }
      c.next();
    }
    const rooms = this.parseNameRefList(c, line);
    if (rooms.length === 0) return null;
    if (rooms.length > 1 && strategy === null) {
      this.diagnostics.error('parse.landing-strategy', 'Say how to choose — `landing, randomly: …`, `landing, cycling: …`, or `landing, stopping: …`.', lineSpan(line));
      return null;
    }
    if (rooms.length === 1 && strategy !== null) {
      this.diagnostics.error('parse.landing-strategy', 'A single landing takes no strategy word — write `landing <room>`.', lineSpan(line));
      return null;
    }
    return { rooms, strategy, span: lineSpan(line) };
  }

  /**
   * Is this `on` line a clause head rather than a placement? In a create
   * block `on` opens both: `on the table` (placement, one line) and `on the
   * player taking` (ADR-327 D1 head, a block). Since heads carry an actor the
   * article no longer separates them; block structure does — a head is
   * followed by a deeper-indented body line, a
   * placement never is (comment lines are indent-0 only, ADR-249).
   */
  private isOnClauseHead(line: Line): boolean {
    const next = this.lines[this.pos + 1];
    return next !== undefined && next.indent > line.indent;
  }

  /** Is this line a `when <entity> moves[, while …]` clause head (ADR-325 D3h)? */
  private isMoveClauseHead(line: Line): boolean {
    if (firstWord(line) !== 'when') return false;
    return line.tokens.some(
      (t, i) => i > 1 && t.kind === 'word' && (t.text === 'moves' || (t.text === 'arrives' && line.tokens[i + 1]?.text === 'at')),
    );
  }

  /** `when <entity> moves [, while <cond>] …` (ADR-325 D3h), and `when <vehicle> arrives at <place> …` (ADR-423 change 22). */
  private parseMoveClause(): MoveClause {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.matchWord('when');
    const mover = this.parseValueExpr(c, headLine, new Set(['moves', 'arrives']));
    let place: NameRef | null = null;
    if (c.isWord('arrives') && c.isWord('at', 1)) {
      c.next();
      c.next();
      place = this.parseNameRef(c, (t) => t.kind === 'word' && (t.text === 'while' || t.text === 'during'));
      if (place.words.length === 0) {
        this.diagnostics.error('parse.move-clause', 'Expected a room after `arrives at`.', lineSpan(headLine));
      }
    } else if (!c.matchWord('moves')) {
      this.diagnostics.error('parse.move-clause', 'Expected `when <entity> moves`.', c.restSpan());
    }
    let condition: ConditionNode | null = null;
    if (c.peek()?.kind === 'comma') {
      c.next();
      if (c.isWord('during')) {
        condition = this.parseCondition(c, headLine);
      } else if (!c.matchWord('while')) {
        this.diagnostics.error('parse.move-clause', 'Expected `while <condition>` after the comma.', c.restSpan());
      } else {
        condition = this.parseCondition(c, headLine);
      }
    } else if (c.matchWord('while') || c.isWord('during')) {
      condition = this.parseCondition(c, headLine);
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.move-clause', 'Unexpected words at the end of this `when` line.', c.restSpan());
    }
    const body = this.parseStatements(headLine.indent, 'when');
    const endSpan = this.endOfBlock(headLine);
    return { kind: 'move-clause', mover, place, condition, body, span: mergeSpans(lineSpan(headLine), endSpan) };
  }

  /**
   * One vehicle colon line or an `admits:` line (ADR-366): the key word, the
   * colon, then the shape the key takes — a closed word (`movement:`,
   * `carries:`, `drive:`, `direction:`), a turn count (`pace:`, `passage:`),
   * a list of one-word sets (`commands:`), a list of names (`stops:`,
   * `destinations:`, `aboard:`, `admits:`) or one name (`boarded through:`).
   * A shape that does not fit is `parse.vehicle-line`, naming the form. Which
   * block may carry the line, and under which movement type, is the
   * analyzer's gate.
   * @param line the line, at its key word
   * @returns the parsed line, or null when reported
   */
  private parseVehicleLine(line: Line): VehicleLine | null {
    const c = new Cursor(line.tokens, line);
    const keyTok = c.next()!;
    let key = keyTok.text;
    if (key === 'boarded') {
      c.next(); // through
      key = 'boarded-through';
    } else if (key === 'seen') {
      c.next(); // from
      c.next(); // afar
      key = 'seen-from-afar';
    } else if (key === 'sails' && c.isWord('start')) {
      c.next(); // start
      key = 'sails-start';
    }
    c.next(); // colon
    const span = lineSpan(line);
    const fail = (form: string): null => {
      this.diagnostics.error('parse.vehicle-line', `Expected \`${form}\`.`, c.atEnd() ? span : c.restSpan());
      return null;
    };
    const closedWord = <T extends string>(choices: readonly T[], form: string): T | null => {
      const t = c.next();
      if (!t || t.kind !== 'word' || !(choices as readonly string[]).includes(t.text) || !c.atEnd()) return fail(form);
      return t.text as T;
    };
    const turnCount = (form: string): number | null => {
      const n = c.next();
      const unit = c.next();
      if (!n || n.kind !== 'number' || !unit || unit.kind !== 'word' || (unit.text !== 'turn' && unit.text !== 'turns') || !c.atEnd()) {
        return fail(form);
      }
      const turns = Number(n.text);
      if (!Number.isInteger(turns) || turns < 1) return fail(form);
      return turns;
    };
    const nameList = (form: string): NameRef[] | null => {
      const names: NameRef[] = [];
      for (;;) {
        const name = this.parseNameRef(c, (t) => t.kind === 'comma');
        if (name.words.length === 0) return fail(form);
        names.push(name);
        if (c.atEnd()) return names;
        if (c.peek()?.kind !== 'comma') return fail(form);
        c.next();
      }
    };
    // A whole number of one or more, then the unit words, then the end of the line.
    const countThen = (form: string, units: readonly string[]): number | null => {
      const n = c.next();
      if (!n || n.kind !== 'number') return fail(form);
      for (const unit of units) {
        const u = c.next();
        if (!u || u.kind !== 'word' || u.text !== unit) return fail(form);
      }
      if (!c.atEnd()) return fail(form);
      const value = Number(n.text);
      if (!Number.isInteger(value) || value < 1) return fail(form);
      return value;
    };
    switch (key) {
      case 'movement': {
        // `open` is `use expanses`' type (ADR-376 D3); the analyzer gates the use line.
        const value = closedWord(MOVEMENT_TYPES, `movement: ${MOVEMENT_TYPES.join(' | ')}`);
        return value === null ? null : { key: 'movement', value, span };
      }
      case 'stride': {
        const unitTok = c.peek(1);
        const units = countThen('stride: <n> unit | units', [unitTok?.kind === 'word' && unitTok.text === 'units' ? 'units' : 'unit']);
        return units === null ? null : { key: 'stride', units, span };
      }
      case 'sight':
      case 'visibility': {
        const value = countThen(`${key}: <n>`, []);
        return value === null ? null : { key, value, span };
      }
      case 'size': {
        const w = c.next();
        const by = c.next();
        const h = c.next();
        const form = 'size: <width> by <height>';
        if (!w || w.kind !== 'number' || !by || by.kind !== 'word' || by.text !== 'by' || !h || h.kind !== 'number' || !c.atEnd()) return fail(form);
        const width = Number(w.text);
        const height = Number(h.text);
        if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) return fail(form);
        return { key: 'size', width, height, span };
      }
      case 'drift': {
        // `drift: 1 unit every <n> turn[s]` — the one unit is fixed by ADR-376 D10.
        const form = 'drift: 1 unit every <n> turn | turns';
        const one = c.next();
        const unit = c.next();
        const every = c.next();
        if (!one || one.kind !== 'number' || Number(one.text) !== 1 || !unit || unit.kind !== 'word' || unit.text !== 'unit' || !every || every.kind !== 'word' || every.text !== 'every') {
          return fail(form);
        }
        const turns = turnCount(form);
        return turns === null ? null : { key: 'drift', turns, span };
      }
      case 'seen-from-afar': {
        const text = restText(c);
        if (text === '') return fail('seen from afar: <text>');
        return { key: 'seen-from-afar', text, span };
      }
      case 'wind': {
        // ADR-375 D4: `wind: from <direction | n degrees>` or `wind: calm`.
        const form = 'wind: from <direction> | from <n> degrees | calm';
        if (c.isWord('calm')) {
          c.next();
          return c.atEnd() ? { key: 'wind', wind: { kind: 'calm' }, span } : fail(form);
        }
        if (!c.matchWord('from')) return fail(form);
        const wind = this.parseWindValue(c);
        return wind === null || !c.atEnd() ? fail(form) : { key: 'wind', wind, span };
      }
      case 'sails': {
        // ADR-375 D7: `sails: <setting>, <setting>, …` — one word each, least to most canvas.
        const settings: Array<{ word: string; span: Span }> = [];
        for (;;) {
          const t = c.next();
          if (!t || t.kind !== 'word') return fail('sails: <setting>, <setting>, …');
          settings.push({ word: t.text, span: t.span });
          if (c.atEnd()) return { key: 'sails', settings, span };
          if (c.peek()?.kind !== 'comma') return fail('sails: <setting>, <setting>, …');
          c.next();
        }
      }
      case 'sails-start': {
        const t = c.next();
        if (!t || t.kind !== 'word' || !c.atEnd()) return fail('sails start: <setting>');
        return { key: 'sails-start', setting: { word: t.text, span: t.span }, span };
      }
      case 'carries': {
        const value = closedWord(['in', 'on'] as const, 'carries: in | on');
        return value === null ? null : { key: 'carries', value, span };
      }
      case 'drive': {
        const value = closedWord(['state', 'control', 'player'] as const, 'drive: state | control | player');
        return value === null ? null : { key: 'drive', value, span };
      }
      case 'direction': {
        const value = closedWord(['both', 'one-way'] as const, 'direction: both | one-way');
        return value === null ? null : { key: 'direction', value, span };
      }
      case 'pace': {
        const turns = turnCount('pace: <n> turn | turns');
        return turns === null ? null : { key: 'pace', turns, span };
      }
      case 'passage':
        // ADR-380 D3: a flight's trip time is its pace; `passage` names only the passage block.
        this.diagnostics.error(
          'parse.passage-is-pace',
          removedFormMessage('parse.passage-is-pace'),
          span,
        );
        return null;
      case 'commands': {
        const sets: Array<{ word: string; span: Span }> = [];
        for (;;) {
          const t = c.next();
          if (!t || t.kind !== 'word') return fail('commands: <set>, <set>, …');
          sets.push({ word: t.text, span: t.span });
          if (c.atEnd()) return { key: 'commands', sets, span };
          if (c.peek()?.kind !== 'comma') return fail('commands: <set>, <set>, …');
          c.next();
        }
      }
      case 'stops':
      case 'destinations':
      case 'aboard':
      case 'admits': {
        const names = nameList(`${key}: <name>, <name>, …`);
        return names === null ? null : { key, names, span };
      }
      case 'boarded-through': {
        const name = this.parseNameRef(c, () => false);
        if (name.words.length === 0 || !c.atEnd()) return fail('boarded through: <room>');
        return { key: 'boarded-through', name, span };
      }
      default:
        return fail(`${key}: …`);
    }
  }

  /**
   * `position …` (ADR-366 D5a): `when <condition>: <stop>` rows, each
   * stating its situation in full (ADR-423 change 19). A row of any other
   * shape is `parse.position-row`, and an `otherwise` row is
   * `parse.removed-position-otherwise`. The stops are the analyzer's gate.
   * @param headLine the `position` line, already consumed
   */
  private parsePositionBlock(headLine: Line): PositionBlockDecl {
    const rows: PositionRowDecl[] = [];
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent <= headLine.indent) break;
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      this.pos++;
      const colonIndex = line.tokens.map((t) => t.kind === 'colon').lastIndexOf(true);
      const first = line.tokens[0];
      if (!first || first.kind !== 'word' || colonIndex === -1 || colonIndex >= line.tokens.length - 1) {
        this.diagnostics.error('parse.position-row', 'Expected `when <condition>: <stop>` in the `position` block.', lineSpan(line));
        continue;
      }
      const stopCursor = new Cursor(line.tokens.slice(colonIndex + 1), line);
      const stop = this.parseNameRef(stopCursor, () => false);
      if (stop.words.length === 0 || !stopCursor.atEnd()) {
        this.diagnostics.error('parse.position-row', 'Expected one stop name after the colon in this `position` row.', stopCursor.restSpan());
        continue;
      }
      if (first.text === 'otherwise' && colonIndex === 1) {
        this.diagnostics.error(
          'parse.removed-position-otherwise',
          removedFormMessage('parse.removed-position-otherwise', line.raw.slice(line.raw.indexOf(':') + 1).trim()),
          lineSpan(line),
        );
      } else if (first.text === 'when' && colonIndex > 1) {
        const condition = this.parseCondition(new Cursor(line.tokens.slice(1, colonIndex), line), line);
        rows.push({ condition, stop, span: lineSpan(line) });
      } else {
        this.diagnostics.error('parse.position-row', 'Expected `when <condition>: <stop>` in the `position` block.', lineSpan(line));
      }
    }
    const endSpan = this.endOfBlock(headLine);
    return { kind: 'position-block', rows, span: mergeSpans(lineSpan(headLine), endSpan) };
  }

  /**
   * `pushing …` (ADR-378 D6b): the ways a pushable thing may be
   * pushed along, one row per way — `between <room> and <room>` for both
   * ways, `from <room> to <room>` for one. A row of any other shape is
   * `parse.pushing-row`. Whether the rooms are rooms, and connected, is the
   * analyzer's gate.
   * @param headLine the `pushing` line, already consumed
   */
  private parsePushingBlock(headLine: Line): PushingBlockDecl {
    const rows: PushingRowDecl[] = [];
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent <= headLine.indent) break;
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      this.pos++;
      const c = new Cursor(line.tokens, line);
      const bothWays = c.isWord('between');
      if (!bothWays && !c.isWord('from')) {
        this.diagnostics.error('parse.pushing-row', 'A `pushing` row is `between <room> and <room>` or `from <room> to <room>`.', lineSpan(line));
        continue;
      }
      c.next();
      const joiner = bothWays ? 'and' : 'to';
      const from = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === joiner);
      if (from.words.length === 0 || !c.matchWord(joiner)) {
        this.diagnostics.error('parse.pushing-row', `Expected \`${bothWays ? 'between' : 'from'} <room> ${joiner} <room>\` in this \`pushing\` row.`, lineSpan(line));
        continue;
      }
      const to = this.parseNameRef(c, () => false);
      if (to.words.length === 0 || !c.atEnd()) {
        this.diagnostics.error('parse.pushing-row', `Expected one room name after \`${joiner}\` in this \`pushing\` row.`, c.atEnd() ? lineSpan(line) : c.restSpan());
        continue;
      }
      rows.push({ from, to, bothWays, span: lineSpan(line) });
    }
    const endSpan = this.endOfBlock(headLine);
    return { kind: 'pushing-block', rows, span: mergeSpans(lineSpan(headLine), endSpan) };
  }

  /**
   * `landmarks …` (ADR-376 D2): `<Room>: <x>, <y>` rows. A row
   * of any other shape is `parse.landmark-row`. That each room exists, lies
   * inside the size and is named once is the analyzer's gate.
   * @param headLine the `landmarks` line, already consumed
   */
  private parseLandmarksBlock(headLine: Line): LandmarksBlockDecl {
    const rows: LandmarkRowDecl[] = [];
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent <= headLine.indent) break;
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      this.pos++;
      const c = new Cursor(line.tokens, line);
      const room = this.parseNameRef(c, (t) => t.kind === 'colon');
      const colon = c.next();
      const x = c.next();
      const comma = c.next();
      const y = c.next();
      if (
        room.words.length === 0 || !colon || colon.kind !== 'colon' || !x || x.kind !== 'number' || !comma || comma.kind !== 'comma' ||
        !y || y.kind !== 'number' || !c.atEnd() || !Number.isInteger(Number(x.text)) || !Number.isInteger(Number(y.text))
      ) {
        this.diagnostics.error('parse.landmark-row', 'Expected `<room>: <x>, <y>` in the `landmarks` block.', lineSpan(line));
        continue;
      }
      rows.push({ room, x: Number(x.text), y: Number(y.text), span: lineSpan(line) });
    }
    const endSpan = this.endOfBlock(headLine);
    return { kind: 'landmarks-block', rows, span: mergeSpans(lineSpan(headLine), endSpan) };
  }

  /**
   * `route`, `allowed-rooms` or `forbidden-rooms` (ADR-423 change 4): the
   * rooms under it, one to a line, in the order written.
   * @param headLine the section's own line, already consumed
   * @param field the word it opens with
   */
  private parseRoomListSection(headLine: Line, field: string): RoomListSection {
    const rooms: NameRef[] = [];
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent <= headLine.indent) break;
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      this.pos++;
      const c = new Cursor(line.tokens, line);
      const room = this.parseNameRef(c, () => false);
      if (room.words.length === 0 || !c.atEnd()) {
        this.diagnostics.error('parse.room-list-row', `Expected one room's name on each line under \`${field}\`.`, lineSpan(line));
        continue;
      }
      rooms.push(room);
    }
    if (rooms.length === 0) {
      this.diagnostics.error('parse.room-list-empty', `\`${field}\` names no room — write each room on a line of its own, indented under it.`, lineSpan(headLine));
    }
    return { kind: 'room-list', field, rooms, span: mergeSpans(lineSpan(headLine), this.endOfBlock(headLine)) };
  }

  /**
   * `sailing …` (ADR-375 D5, D7): rows `<a> to <b> degrees: <pace>`
   * — one pace cell, or with sails one `<setting> <pace>` cell per setting,
   * comma-separated — and one `calm: <pace>` row, where a pace is `<n>
   * turn[s]` or `stopped`. A row of any other shape is `parse.sailing-row`.
   * That the bands cover 0 to 180 once, every setting is named, and the
   * calm row is present is the analyzer's gate.
   * @param headLine the `sailing` line, already consumed
   */
  private parseSailingBlock(headLine: Line): SailingBlockDecl {
    const rows: SailingRowDecl[] = [];
    let calm: SailingPace | null = null;
    const paceCell = (c: Cursor): SailingPace | null => {
      if (c.isWord('stopped')) {
        c.next();
        return 'stopped';
      }
      const n = c.next();
      const unit = c.next();
      if (!n || n.kind !== 'number' || !unit || unit.kind !== 'word' || (unit.text !== 'turn' && unit.text !== 'turns')) return null;
      const turns = Number(n.text);
      return Number.isInteger(turns) && turns >= 1 ? turns : null;
    };
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent <= headLine.indent) break;
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      this.pos++;
      const c = new Cursor(line.tokens, line);
      const bad = (): void => {
        this.diagnostics.error('parse.sailing-row', 'Expected `<a> to <b> degrees: <n> turns | stopped` (with sails, `<setting> <n> turns, …`) or `calm: <n> turns | stopped` in the `sailing` block.', lineSpan(line));
      };
      if (c.isWord('calm') && c.peek(1)?.kind === 'colon') {
        c.next();
        c.next();
        const pace = paceCell(c);
        if (pace === null || !c.atEnd()) {
          bad();
          continue;
        }
        if (calm !== null) this.diagnostics.error('parse.sailing-row', 'A `sailing` block has one `calm:` row — this is the second.', lineSpan(line));
        calm = pace;
        continue;
      }
      const a = c.next();
      const to = c.next();
      const b = c.next();
      const degrees = c.next();
      const colon = c.next();
      if (!a || a.kind !== 'number' || !to || to.kind !== 'word' || to.text !== 'to' || !b || b.kind !== 'number' || !degrees || degrees.kind !== 'word' || degrees.text !== 'degrees' || !colon || colon.kind !== 'colon') {
        bad();
        continue;
      }
      const from = Number(a.text);
      const upTo = Number(b.text);
      if (!Number.isInteger(from) || !Number.isInteger(upTo) || from < 0 || upTo > 180 || from > upTo) {
        bad();
        continue;
      }
      const paces: SailingRowDecl['paces'] = [];
      let ok = true;
      for (;;) {
        const start = c.peek();
        if (!start) {
          ok = false;
          break;
        }
        // A named setting precedes its pace: a word that is neither `stopped` nor a number.
        let setting: string | null = null;
        if (start.kind === 'word' && start.text !== 'stopped') {
          setting = start.text;
          c.next();
        }
        const pace = paceCell(c);
        if (pace === null) {
          ok = false;
          break;
        }
        paces.push({ setting, pace, span: mergeSpans(start.span, c.peek(-1)?.span ?? start.span) });
        if (c.atEnd()) break;
        if (c.peek()?.kind !== 'comma') {
          ok = false;
          break;
        }
        c.next();
      }
      if (!ok) {
        bad();
        continue;
      }
      rows.push({ from, to: upTo, paces, span: lineSpan(line) });
    }
    const endSpan = this.endOfBlock(headLine);
    return { kind: 'sailing-block', rows, calm, span: mergeSpans(lineSpan(headLine), endSpan) };
  }

  /**
   * A wind or a heading's direction form (ADR-375 D2, D4): a compass word, or
   * `<n> degrees` with n in 0..359. Null, with the cursor moved past what
   * was read, when the tokens are neither.
   */
  private parseWindValue(c: Cursor): WindValue | null {
    const t = c.next();
    if (!t) return null;
    if (t.kind === 'word' && COMPASS_BEARINGS.has(t.text)) return { kind: 'direction', direction: t.text };
    if (t.kind === 'number') {
      const bearing = Number(t.text);
      if (!Number.isInteger(bearing) || bearing < 0 || bearing > 359 || !c.matchWord('degrees')) return null;
      return { kind: 'bearing', bearing };
    }
    return null;
  }

  /**
   * `holds <n>` (ADR-369 D2): one whole number of one or more. Anything
   * else — a word, zero, a negative, a fraction, trailing words — is
   * `parse.holds-number`. Which kinds may carry the line is the analyzer's
   * gate (`analysis.holds-owner`).
   */
  private parseHoldsLine(line: Line): HoldsDecl | null {
    const c = new Cursor(line.tokens, line);
    c.matchWord('holds');
    const tok = c.next();
    const count = tok && tok.kind === 'number' ? Number(tok.text) : NaN;
    if (!Number.isInteger(count) || count < 1 || !c.atEnd()) {
      this.diagnostics.error('parse.holds-number', '`holds` takes a whole number of one or more: `holds 2`.', tok ? mergeSpans(tok.span, c.restSpan()) : c.restSpan());
      return null;
    }
    return { kind: 'holds', count, span: lineSpan(line) };
  }

  /**
   * `servings <n>`: one whole number of one or more. Anything else — a
   * word, zero, a negative, a fraction, trailing words, no number at all —
   * is `parse.servings-number`. Which blocks may carry the line is an IR
   * invariant (`analysis.servings-owner`).
   * @param line the `servings` line
   * @returns the declaration, or null when the line was refused
   */
  private parseServingsLine(line: Line): ServingsDecl | null {
    const c = new Cursor(line.tokens, line);
    c.matchWord('servings');
    const tok = c.next();
    const count = tok && tok.kind === 'number' ? Number(tok.text) : NaN;
    if (!Number.isInteger(count) || count < 1 || !c.atEnd()) {
      this.diagnostics.error('parse.servings-number', '`servings` takes a whole number of one or more: `servings 3`.', tok ? mergeSpans(tok.span, c.restSpan()) : c.restSpan());
      return null;
    }
    return { kind: 'servings', count, span: lineSpan(line) };
  }

  /**
   * `opens when unlocked` / `closes when switched off`: the one spelling
   * each, nothing after it. Anything else — a different trigger word, a
   * trailing word — is `parse.opens-when` or `parse.closes-when` with the
   * form named. Which blocks may carry the line is an IR invariant
   * (`analysis.opens-when-*`, `analysis.closes-when-*`, validateIR's).
   * @param line the line, whose first word is `opens` or `closes`
   * @param verb that first word
   * @returns the declaration, or null when the line was refused
   */
  private parseOpenableActLine(line: Line, verb: 'opens' | 'closes'): OpenableActDecl | null {
    const c = new Cursor(line.tokens, line);
    c.matchWord(verb);
    const wellFormed =
      verb === 'opens'
        ? c.matchWord('when') && c.matchWord('unlocked') && c.atEnd()
        : c.matchWord('when') && c.matchWord('switched') && c.matchWord('off') && c.atEnd();
    if (!wellFormed) {
      const form = verb === 'opens' ? 'opens when unlocked' : 'closes when switched off';
      const does = verb === 'opens' ? 'opens itself when the player unlocks it' : 'closes itself when the player switches it off';
      this.diagnostics.error(`parse.${verb}-when`, `Expected \`${form}\` — the thing ${does}; the line takes nothing else.`, lineSpan(line));
      return null;
    }
    return { kind: verb === 'opens' ? 'opens-when-unlocked' : 'closes-when-switched-off', span: lineSpan(line) };
  }

  private parseCounterLine(line: Line): CounterDecl | null {
    const c = new Cursor(line.tokens, line);
    c.matchWord('counter');
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error('parse.counter-name', 'Expected a counter name after `counter`.', c.restSpan());
      return null;
    }
    const { starts, lo, hi } = this.parseCounterSuffix(c, line);
    return { kind: 'counter', name: nameTok.text, starts, lo, hi, span: lineSpan(line) };
  }

  // ----------------------------------------------------------- start block

  /**
   * `before the game starts` … statements (ADR-327 D10).
   *
   * The head must read exactly those four words; anything else is
   * `parse.start-block` rather than a generic error, because `before` opens
   * nothing else at the top level. The body is an ordinary statement body —
   * the effect-statements-only rule (D10 Q3) is an analyzer gate, not a parse
   * one, so a `phrase` here still parses and reports against its own span.
   *
   * @param  none — reads from the parser's line cursor
   * @returns the declaration, or null when the head did not parse (the parser
   *   has already resynchronized to the next top-level line)
   */
  private parseStartBlock(): StartBlockDecl | null {
    const headLine = this.lines[this.pos];
    const words = headLine.tokens.map((t) => (t.kind === 'word' ? t.text.toLowerCase() : null));
    const isHead =
      words.length === 4 && words[0] === 'before' && words[1] === 'the' && words[2] === 'game' && words[3] === 'starts';
    if (!isHead) {
      this.diagnostics.error(
        'parse.start-block',
        'Expected `before the game starts` — the story\'s pre-play block.',
        lineSpan(headLine),
      );
      this.recoverToTopLevel(true);
      return null;
    }
    this.pos++;
    const body = this.parseStatements(headLine.indent, 'before');
    const endSpan = this.endOfBlock(headLine);
    return { kind: 'start-block', body, span: mergeSpans(lineSpan(headLine), endSpan) };
  }

  // --------------------------------------------------------- opening block

  /**
   * `when the game starts` … routine lines (ADR-404 decisions
   * 5 and 6). The caller has checked the head with `isOpeningHead`.
   *
   * The body is not a statement body. Each line at the body's indent is one
   * of the three routine names alone on its line, or it is
   * `parse.opening-statement`; lines indented under a refused line belong
   * to it and report nothing more, while a line indented under a routine
   * is refused itself, routine name or not. A routine named twice and a second block
   * are the analyzer's to refuse, so both still parse here. An empty body
   * is a complete block.
   *
   * @param  none — reads from the parser's line cursor, at the head line
   * @returns the declaration, with the routine lines that parsed
   */
  private parseOpeningBlock(): OpeningBlockDecl {
    const headLine = this.lines[this.pos++];
    const routines: OpeningBlockDecl['routines'] = [];
    let bodyIndent: number | null = null;
    // Whether the last line at the body's indent was refused.
    let underRefused = false;
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent <= headLine.indent) break;
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (bodyIndent === null) bodyIndent = line.indent;
      this.pos++;
      // A line under a refused statement is part of it: one report per
      // statement. A line under a routine is its own refusal, because a
      // routine has no body to belong to.
      if (line.indent > bodyIndent && underRefused) continue;
      const word = firstWord(line);
      if (line.indent === bodyIndent && line.tokens.length === 1 && isOpeningRoutineName(word)) {
        routines.push({ name: word, span: lineSpan(line) });
        underRefused = false;
        continue;
      }
      if (line.indent === bodyIndent) underRefused = true;
      this.diagnostics.error(
        'parse.opening-statement',
        `\`${line.raw.trim()}\` cannot go in a \`when the game starts\` block. The block holds only the opening's routines, each alone on its line: ${OPENING_ROUTINE_LIST}.`,
        lineSpan(line),
      );
    }
    const endSpan = this.endOfBlock(headLine);
    return { kind: 'opening-block', routines, span: mergeSpans(lineSpan(headLine), endSpan) };
  }

  /**
   * `parse.opening-routine-outside`: one of the three routine names written
   * anywhere but the opening block. Reports only; the caller consumes the line.
   * @param line the line the name leads
   * @param name the routine name as written
   */
  private reportOpeningRoutineOutside(line: Line, name: string): void {
    this.diagnostics.error(
      'parse.opening-routine-outside',
      `\`${name}\` is a routine of the story's opening. It goes in the \`when the game starts\` block, alone on its line, and nowhere else.`,
      lineSpan(line),
    );
  }

  // ---------------------------------------------------------------- create

  private parseCreate(): CreateDecl {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.matchWord('create');
    const name = this.parseNameRef(c, isAkaWord);
    const decl = newCreateDecl(name, lineSpan(headLine));
    if (name.words.length === 0) {
      this.diagnostics.error('parse.create-name', 'Expected an entity name after `create`.', lineSpan(headLine));
    } else if (c.isWord('aka')) {
      // A block's aka words are part of its `create` line (David,
      // 2026-11-28): `create the jars aka crocks, pots`. Every word to the
      // end of the line is an aka word, so the kind leads the block's lines.
      this.parseHeadAka(c, headLine, decl);
    } else if (c.peek()?.kind === 'comma') {
      // The `create` line holds the name and its aka words only (David,
      // 2026-11-28), so ADR-362 D1's folded kind is a removed form. What
      // follows the comma is still read — aka words, or the composition line
      // — so the block reports only the removal, not a missing kind too.
      c.next();
      this.diagnostics.error('parse.removed-folded-kind', removedFormMessage('parse.removed-folded-kind'), lineSpan(headLine));
      if (c.isWord('aka')) {
        this.parseHeadAka(c, headLine, decl);
      } else if (!c.atEnd()) {
        decl.compositions.push(...this.parseCompositionLine(c, headLine, decl.startsStates, 'folded-head'));
      }
    } else if (!c.atEnd()) {
      // ADR-362 D5 (GH #573): the head ends where the name ends. Words left
      // over used to be dropped without a word.
      this.createTrailing(c);
    }
    // ADR-327 D10: the player is no longer a block you create — it is a role
    // a named character holds. The block named `player` is gone with it.
    if (name.words.length === 1 && name.words[0].toLowerCase() === 'player') {
      this.diagnostics.error(
        'parse.removed-create-player',
        removedFormMessage('parse.removed-create-player'),
        lineSpan(headLine),
      );
    }

    this.parseCreateBody(decl, headLine.indent, 'create');
    return decl;
  }

  /**
   * The aka words of a `create` or `rooms` line, the cursor at `aka`: every
   * comma-separated word group to the end of the line, appended to `decl`.
   * `parse.aka-words` when `aka` ends the line.
   * @param c the cursor, at the `aka` word
   * @param headLine the head line, for the diagnostic's span
   * @param decl the declaration the words are written into
   */
  private parseHeadAka(c: Cursor, headLine: Line, decl: CreateDecl): void {
    c.matchWord('aka');
    const words = this.parseCommaWords(c);
    if (words.length === 0) {
      this.diagnostics.error('parse.aka-words', 'Expected at least one word after `aka` (`create the jars aka crocks`).', lineSpan(headLine));
    }
    decl.aka.push(...words);
  }

  /**
   * `parse.removed-aka-line`: an `aka` line in a block's body. The aka words
   * are part of the head line (David, 2026-11-28). Reports only; the caller
   * still collects the words, so the analyzer does not report the same names
   * again as unknown.
   * @param line the `aka` line
   * @param head the word that opens the block: `create`, or `rooms` for a group
   */
  private reportAkaLine(line: Line, head: 'create' | 'rooms'): void {
    const example = head === 'create' ? 'create the jars aka crocks, pots' : 'rooms Cell 1 to 3 aka cell';
    this.diagnostics.error('parse.removed-aka-line', removedFormMessage('parse.removed-aka-line', head, example), lineSpan(line));
  }

  /**
   * `parse.create-trailing` (ADR-362 D5): the words the cursor has left on a
   * `create` head, after the name.
   * @param c the cursor, at the first leftover token
   */
  private createTrailing(c: Cursor): void {
    this.diagnostics.error(
      'parse.create-trailing',
      `Unexpected words at the end of this \`create\` line: \`${restText(c)}\`. A \`create\` line holds the name and, after \`aka\`, its aka words (\`create the jars aka crocks\`); every other line goes on its own line in the block.`,
      c.restSpan(),
    );
  }

  /**
   * The lines of a create block, appended to `decl`: every following line
   * indented deeper than `baseIndent`. A `create` block's base is its head
   * line's indent; a `rooms` group's body (ADR-360 D2) is parsed with the
   * group line's indent, so a group body is an ordinary create body.
   * The block's aka words are part of its head line (David, 2026-11-28), so
   * an `aka` line in the body is `parse.removed-aka-line`.
   * @param decl the declaration the lines are written into
   * @param baseIndent the indent of the line that opened the block
   * @param head the word that opened the block, named by the aka refusal
   */
  private parseCreateBody(decl: CreateDecl, baseIndent: number, head: 'create' | 'rooms'): void {
    let sawBlank = false;
    while (this.pos < this.lines.length && this.lines[this.pos].indent > baseIndent) {
      const line = this.lines[this.pos];
      sawBlank = sawBlank || line.afterBlank;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      const word = firstWord(line);
      const cur = new Cursor(line.tokens, line);

      if (isStatesLine(line)) {
        this.pos++;
        const parsed = this.parseStatesLine(line);
        if (parsed) decl.stateGroups.push(parsed);
      } else if (isOpeningRoutineName(word) && !sawBlank) {
        // ADR-404 decision 6: a routine name is not a line of a create
        // block either. After the first blank line the block is prose, and
        // prose may say anything.
        this.reportOpeningRoutineOutside(line, word);
        this.pos++;
      } else if (word === 'aka') {
        this.pos++;
        this.reportAkaLine(line, head);
        cur.matchWord('aka');
        decl.aka.push(...this.parseCommaWords(cur));
      } else if (word === 'rooms' && isRoomGroupHead(line)) {
        // ADR-360 D1: `rooms <stem> <first> to <last>`, its body indented
        // beneath. Owner, range and body-line gates are the analyzer's.
        decl.roomGroups.push(this.parseRoomGroup(line));
      } else if (word === 'pronouns') {
        // ADR-242 D5: `pronouns <word>` — one word (a standard set or a
        // `define pronouns` name). Person-only legality, word resolution,
        // and duplicate-line rejection are the analyzer's gates.
        this.pos++;
        cur.matchWord('pronouns');
        const wordTok = cur.next();
        if (!wordTok || wordTok.kind !== 'word' || !cur.atEnd()) {
          this.diagnostics.error('parse.pronouns-word', 'Expected one pronoun-set word after `pronouns` (e.g. `pronouns she`).', lineSpan(line));
        } else {
          decl.pronouns.push({ word: wordTok.text.toLowerCase(), span: lineSpan(line) });
        }
      } else if (word === 'mood') {
        // ADR-310 D3: `mood <word>` — one word; resolution and the
        // person-only gate are the analyzer's (the pronouns idiom).
        this.pos++;
        cur.matchWord('mood');
        const moodTok = cur.next();
        if (!moodTok || moodTok.kind !== 'word' || !cur.atEnd()) {
          this.diagnostics.error('parse.mood-word', 'Expected one mood word after `mood` (e.g. `mood nervous`).', lineSpan(line));
        } else {
          decl.moods.push({ word: moodTok.text.toLowerCase(), span: lineSpan(line) });
        }
      } else if (word === 'feels') {
        // `feels <feeling> [toward] <entity>` was removed (ADR-423 change 31).
        this.pos++;
        cur.matchWord('feels');
        const f = this.parseRemovedFeels(cur, () => false);
        if (f) decl.feels.push({ ...f, strength: null, span: lineSpan(line) });
      } else if (feelingAhead(cur, 'says', word === 'is' ? 1 : 0)) {
        // ADR-423 change 31: `dislikes the rower`, `is very wary of Hale`.
        this.pos++;
        const f = this.parseFeelingLine(cur, line);
        if (f) decl.feels.push(f);
      } else if (word === 'knows') {
        // ADR-310 D3: `knows <topic>, <source>[, <slot>]…`.
        this.pos++;
        cur.matchWord('knows');
        const k = this.parseKnowsTail(cur, line);
        if (k) decl.knows.push(k);
      } else if (word === 'remembers') {
        // ADR-418 A2: `remembers for <n> turns`, or `remembers <subject>`.
        // `for` is read before a name.
        this.pos++;
        cur.matchWord('remembers');
        this.parseRemembersTail(cur, line, decl);
      } else if (word === 'thinks') {
        // ADR-310 D14: `thinks <fact> is <value>[, <slot>]…`.
        this.pos++;
        cur.matchWord('thinks');
        const t = this.parseThinksTail(cur, line);
        if (t) decl.thinks.push(t);
      } else if (word === 'spreads') {
        // ADR-310 D10: `spreads nothing` / `spreads [<topics>] [chatty] to
        // <audience>[, except <entities>]`.
        this.pos++;
        cur.matchWord('spreads');
        const s = this.parseSpreadsTail(cur, line);
        if (s) decl.spreads.push(s);
      } else if (word === 'goal') {
        // ADR-310 D8: a named, prioritized step block.
        const g = this.parseGoalBlock();
        if (g) decl.goals.push(g);
      } else if (word === 'influence') {
        // ADR-310 D9: an author-invented influence with effect lines.
        const inf = this.parseInfluenceBlock();
        if (inf) decl.influences.push(inf);
      } else if (word === 'resists') {
        // ADR-310 D9: resistance is one line on the target.
        this.pos++;
        cur.matchWord('resists');
        const r = this.parseResistsTail(cur, line);
        if (r) decl.resists.push(r);
      } else if (word === 'interrupts') {
        // ADR-421 D3: `interrupts <person> [while <condition>][:]`, with the
        // cut-in phrase on the line under the colon.
        this.pos++;
        const i = this.parseInterruptsLine(line, nameText(decl.name));
        if (i) decl.interrupts.push(i);
      } else if (word === 'temperament') {
        // ADR-318 D3/D7: `temperament <name> [with <pairs>] [while <state>]`
        // or an inline anonymous ordering `temperament <force> over <force>`.
        this.pos++;
        cur.matchWord('temperament');
        const t = this.parseTemperamentTail(cur, line);
        if (t) decl.temperaments.push(t);
      } else if (word === 'never') {
        // ADR-318 D4: a principle line — raw words to the comma; the
        // category longest-match and trailing scope are the analyzer's.
        this.pos++;
        cur.matchWord('never');
        const n = this.parseNeverTail(cur, line);
        if (n) decl.nevers.push(n);
      } else if (word === 'protects') {
        this.pos++;
        cur.matchWord('protects');
        const protectedPerson = restText(cur);
        this.diagnostics.error('parse.removed-protects', removedFormMessage('parse.removed-protects', protectedPerson || '<person>', nameText(decl.name)), lineSpan(line));
      } else if (word === 'answers') {
        // ADR-318 D4: `answers honestly` — the obligation dual of `lie`.
        this.pos++;
        cur.matchWord('answers');
        if (!cur.matchWord('honestly') || !cur.atEnd()) {
          this.diagnostics.error('parse.answers-honestly', 'Expected `answers honestly` — the one `answers` obligation.', cur.restSpan());
        } else {
          decl.obligations.push({ kind: 'answers-honestly', span: lineSpan(line) });
        }
      } else if (word === 'honor') {
        this.pos++;
        this.diagnostics.error('parse.removed-honor', removedFormMessage('parse.removed-honor', nameText(decl.name)), lineSpan(line));
      } else if (word === 'burdened') {
        // ADR-318 D8: `burdened by <topic>` — pre-story guilt is initial
        // state; the held-topic check is the analyzer's.
        this.pos++;
        cur.matchWord('burdened');
        if (!cur.matchWord('by')) {
          this.diagnostics.error('parse.burdened-by', 'Expected `burdened by <topic>` (e.g. `burdened by the accident`).', cur.restSpan());
        } else {
          const topic = this.parseNameRef(cur, () => false);
          if (topic.words.length === 0 || !cur.atEnd()) {
            this.diagnostics.error('parse.burdened-by', 'Expected one topic after `burdened by` — the topic runs to the end of the line.', cur.restSpan());
          } else {
            decl.burdens.push({ topic, span: lineSpan(line) });
          }
        }
      } else if (word === 'code' && line.tokens[1]?.kind === 'word') {
        // ADR-318 D4: a named principle bundle reference — unions with the
        // block's bare `never`/obligation lines.
        this.pos++;
        cur.matchWord('code');
        const nameTok = cur.next();
        if (!nameTok || nameTok.kind !== 'word' || !cur.atEnd()) {
          this.diagnostics.error('parse.code-ref', 'Expected one code name after `code` (e.g. `code servants-code`).', cur.restSpan());
        } else {
          decl.codes.push({ name: nameTok.text.toLowerCase(), span: lineSpan(line) });
        }
      } else if (word === 'score') {
        this.pos++;
        const s = this.parseScoreLine(line);
        if (s) decl.scores.push(s);
      } else if (word === 'counter') {
        // ADR-264 D1: a per-entity numeric counter.
        this.pos++;
        const cc = this.parseCounterLine(line);
        if (cc) decl.counters.push(cc);
      } else if (word && VEHICLE_COLON_KEYS.has(word) && line.tokens[1]?.kind === 'colon') {
        // ADR-366: a vehicle colon line, or a room's `admits:` line. The
        // colon is what tells `carries: in` from the start-inventory
        // `carries <name>` below.
        this.pos++;
        const v = this.parseVehicleLine(line);
        if (v) decl.vehicleLines.push(v);
      } else if (word === 'boarded' && cur.isWord('through', 1) && line.tokens[2]?.kind === 'colon') {
        // ADR-366 D7: `boarded through: <room>` — the room `to outside` lands in.
        this.pos++;
        const v = this.parseVehicleLine(line);
        if (v) decl.vehicleLines.push(v);
      } else if (word === 'seen' && cur.isWord('from', 1) && cur.isWord('afar', 2) && line.tokens[3]?.kind === 'colon') {
        // ADR-376 D6: `seen from afar: <text>` — distant prose of a landmark room or an open vehicle.
        this.pos++;
        const v = this.parseVehicleLine(line);
        if (v) decl.vehicleLines.push(v);
      } else if (word === 'sails' && cur.isWord('start', 1) && line.tokens[2]?.kind === 'colon') {
        // ADR-375 D7: `sails start: <setting>` — the setting a sailing vehicle starts in.
        this.pos++;
        const v = this.parseVehicleLine(line);
        if (v) decl.vehicleLines.push(v);
      } else if (word === 'sailing' && line.tokens.length === 1) {
        // ADR-375 D5: the `sailing …` block of a sailing vehicle.
        this.pos++;
        const block = this.parseSailingBlock(line);
        if (decl.sailingBlock) {
          this.diagnostics.error('parse.sailing-duplicate', 'A vehicle has one `sailing` block — this is the second.', block.span);
        } else {
          decl.sailingBlock = block;
        }
      } else if (word === 'landmarks' && line.tokens.length === 1) {
        // ADR-376 D2: the `landmarks …` block of an expanse.
        this.pos++;
        const block = this.parseLandmarksBlock(line);
        if (decl.landmarksBlock) {
          this.diagnostics.error('parse.landmarks-duplicate', 'An expanse has one `landmarks` block — this is the second.', block.span);
        } else {
          decl.landmarksBlock = block;
        }
      } else if (word === 'position' && line.tokens.length === 1) {
        // ADR-366 D5a: the `position …` block of a `drive: state` line.
        this.pos++;
        const block = this.parsePositionBlock(line);
        if (decl.positionBlock) {
          this.diagnostics.error('parse.position-duplicate', 'A vehicle has one `position` block — this is the second.', block.span);
        } else {
          decl.positionBlock = block;
        }
      } else if (word && ROOM_LIST_WORDS.has(word) && line.tokens.length === 1) {
        // ADR-423 change 4: `route` and its fellows, one room to a line.
        this.pos++;
        const section = this.parseRoomListSection(line, word);
        if (decl.roomLists.some((s) => s.field === word)) {
          this.diagnostics.error('parse.room-list-duplicate', `This block has a \`${word}\` section already — put its rooms in one.`, section.span);
        } else {
          decl.roomLists.push(section);
        }
      } else if (word === 'pushing' && line.tokens.length === 1) {
        // ADR-378 D6b: the `pushing …` block of a pushable thing.
        this.pos++;
        const block = this.parsePushingBlock(line);
        if (decl.pushingBlock) {
          this.diagnostics.error('parse.pushing-duplicate', 'A thing has one `pushing` block — this is the second.', block.span);
        } else {
          decl.pushingBlock = block;
        }
      } else if (word === 'holds') {
        // ADR-369 D2: the item capacity of a container or supporter.
        this.pos++;
        const h = this.parseHoldsLine(line);
        if (h) decl.holds.push(h);
      } else if (word === 'servings') {
        // How many bites or sips an edible or drinkable thing has.
        this.pos++;
        const s = this.parseServingsLine(line);
        if (s) decl.servings.push(s);
      } else if (word === 'opens' || word === 'closes') {
        // ADR-392 D4: what an openable thing does on its own — `opens when
        // unlocked`, `closes when switched off`. Which blocks may carry a
        // line is validateIR's gate.
        this.pos++;
        const act = this.parseOpenableActLine(line, word);
        if (act) decl.openableActs.push(act);
      } else if (word === 'wears') {
        this.pos++;
        cur.matchWord('wears');
        decl.wears.push(this.parseNameRef(cur, () => false));
      } else if (word === 'carries') {
        // ADR-230 Phase 6 (sketch ruling 7): start inventory, the missing
        // half of `wears` — previously accepted silently and dropped.
        this.pos++;
        cur.matchWord('carries');
        decl.carries.push(this.parseNameRef(cur, () => false));
      } else if (word === 'containing') {
        // ADR-360 D5: membership is written where the room is, so the
        // region's member list is gone. The line is consumed whole.
        this.pos++;
        this.diagnostics.error(
          'parse.removed-containing',
          removedFormMessage('parse.removed-containing'),
          lineSpan(line),
        );
      } else if (word === 'default' && cur.isWord('responses', 1)) {
        this.pos++;
        this.parseNoAnswer(line, decl);
      } else if (word === 'landing') {
        // ADR-325 D5: `landing <room>` or `landing, <strategy>: <rooms>`.
        this.pos++;
        const landing = this.parseLandingLine(line);
        if (landing) {
          if (decl.landing) {
            this.diagnostics.error('parse.landing-duplicate', 'A region has one `landing` line — this is the second.', landing.span);
          } else {
            decl.landing = landing;
          }
        }
      } else if (word === 'starts' && cur.isWord('in', 1)) {
        // The `starts` dispatch is one-token lookahead (ADR-231 D5a):
        // `starts in <place>` is placement (here); `starts <known-state>` is
        // an initializer clause, handled by the composition-line fallthrough
        // below (parseCompositionLine's `starts` branch — same branch that
        // rejects unknown words after `starts`).
        this.pos++;
        cur.next();
        cur.next();
        decl.placement = this.finishPlacement('starts-in', cur, line);
        decl.placementLines.push(decl.placement);
      } else if (word === 'on' && this.isOnClauseHead(line)) {
        // Before the placement branch: `on the player taking` (ADR-327 D1)
        // and `on the table` both open with an article — block structure
        // tells them apart, not the article.
        decl.onClauses.push(...this.parseOnClauses(line.indent, 'on'));
      } else if ((word === 'in' && !cur.isWord('to', 1) && !cur.isWord('is', 1)) || word === 'on') {
        // ADR-423 change 3: a place is named with or without its article. An
        // `on` line with a body under it was read above as a clause; `in to`
        // and `in is blocked` are exits.
        this.pos++;
        cur.next();
        decl.placement = this.finishPlacement(word as 'in' | 'on', cur, line);
        decl.placementLines.push(decl.placement);
      } else if (word === 'after') {
        decl.onClauses.push(...this.parseOnClauses(line.indent, 'after'));
      } else if (this.isTimerClauseHead(line)) {
        decl.timerClauses.push(this.parseTimerClause());
      } else if (this.isMoveClauseHead(line)) {
        decl.moveClauses.push(this.parseMoveClause());
      } else if (
        word === 'room' &&
        cur.isWord('name', 1) &&
        line.tokens.some((t) => t.kind === 'colon')
      ) {
        // ADR-349 D1/D15: the authored location heading. An arm rides the
        // phrase-override mechanism under the reserved key `room-name`, so the
        // analyzer numbers repeats exactly as it numbers `detail` (D15) and the
        // IR gains no new shape. The colon requirement keeps this off a bare
        // `room` composition line.
        this.pos++;
        decl.phraseOverrides.push(
          this.parsePhraseOverride(line, { words: ['room', 'name'], key: 'room-name' }),
        );
      } else if (
        word === 'phrase' &&
        line.tokens[1]?.kind === 'word' &&
        line.tokens.some((t) => t.kind === 'colon')
      ) {
        // Colon anywhere on the line: the header may carry `, <strategy>`
        // and/or `while <condition>` before it (CP3/Z3b).
        this.pos++;
        decl.phraseOverrides.push(this.parsePhraseOverride(line));
      } else if (word && ORDINALS[word] !== undefined && cur.isWord('time', 1)) {
        // Z1: a `first time` block whose body is bare prose is the
        // first-VISIT description (RoomTrait.initialDescription). Other
        // ordinals have no platform field at create scope — load errors,
        // never a guess.
        this.pos++;
        if (word !== 'first') {
          this.diagnostics.error(
            'parse.create-ordinal-time',
            `\`${word} time\` is not allowed in a \`create\` block — only \`first time\` exists (RoomTrait.initialDescription has no later-visit siblings).`,
            lineSpan(line),
          );
          while (this.pos < this.lines.length && this.lines[this.pos].indent > line.indent) {
            this.pos++;
          }
        } else if (decl.initialDescription) {
          this.diagnostics.error(
            'parse.first-time-duplicate',
            'This `create` block already has a `first time` description.',
            lineSpan(line),
          );
          while (this.pos < this.lines.length && this.lines[this.pos].indent > line.indent) {
            this.pos++;
          }
        } else {
          const next = this.lines[this.pos];
          if (!next || next.indent <= line.indent) {
            this.diagnostics.error(
              'parse.first-time-empty',
              '`first time` needs an indented prose block beneath it.',
              lineSpan(line),
            );
          } else {
            decl.initialDescription = this.parseProseParagraph(next.indent, line.indent);
          }
        }
      } else if (word && DIRECTIONS.has(word) && cur.isWord('to', 1)) {
        this.pos++;
        const { to, via, toOutside } = this.parseExitCore(cur, line);
        // `, one-way` (ADR-234 D4's reservation, wired 2026-09-03 for GH
        // #327): the exit is traversable in the written direction only —
        // the loader infers no reverse exit, and a door on the line is
        // one-way too. The comma-modifier slot is the `, once` pattern.
        // `, audible` (ADR-401 D1) sits beside it, in either order.
        const { oneWay, audible } = this.takeExitMarks(cur);
        // ADR-378 D6/D3: the `admits <list>` and `while <condition>` tails.
        // ADR-362 D5 (GH #573): the exit line ends there. Words left over
        // used to be dropped, so `, one way` compiled as a two-way exit.
        const tails = this.parseExitLineTails(
          cur,
          line,
          true,
          'An exit line is `<direction> to <room>`, optionally followed by `through <door>`, `, one-way`, `, audible`, `admits <list>` and `while <condition>`.',
        );
        decl.exits.push({
          kind: 'exit',
          direction: word,
          to,
          via,
          ...(oneWay ? { oneWay: true as const } : {}),
          ...(audible ? { audible: true as const } : {}),
          ...(toOutside ? { toOutside: true as const } : {}),
          ...(tails.admits ? { admits: tails.admits } : {}),
          ...(tails.condition ? { condition: tails.condition } : {}),
          span: lineSpan(line),
        } as ExitDecl);
      } else if (word === 'passage' && line.tokens[1]?.kind !== 'colon') {
        // ADR-380 D1: the `passage to <room> …` block; the
        // colon tells it from the retired vehicle line `passage:`.
        this.pos++;
        this.parsePassageBlock(line, decl);
      } else if (word === 'exits' && isExitsLineHead(line)) {
        // ADR-362 D2: a room's exits on one line; room-only is the analyzer's gate.
        this.pos++;
        this.parseExitsLine(line, decl);
      } else if (word === 'exits' && isExitTableHead(line)) {
        // ADR-360 D3: a region's exit table; region-only is the analyzer's gate.
        decl.exitTables.push(this.parseExitTable(line));
      } else if (word && DIRECTIONS.has(word) && cur.isWord('is', 1) && cur.isWord('blocked', 2)) {
        this.pos++;
        const blocked = this.parseBlockedExit(word, line);
        if (blocked) decl.blockedExits.push(blocked);
      } else if (word && DIRECTIONS.has(word) && cur.isWord('is', 1) && cur.isWord('deadly', 2)) {
        this.pos++;
        const deadly = this.parseDeadlyExit(word, line);
        if (deadly) decl.deadlyExits.push(deadly);
      } else if (word === 'deadly' && line.tokens[1]?.kind === 'colon') {
        // `deadly: <phrase>` — the no-escape room marker (ADR-227).
        this.pos++;
        const dc = new Cursor(line.tokens, line);
        dc.next(); // deadly
        dc.next(); // colon
        const key = dc.next();
        if (!key || key.kind !== 'word') {
          this.diagnostics.error('parse.deadly-room', 'Expected a phrase key after `deadly:`.', lineSpan(line));
        } else if (decl.deadly) {
          this.diagnostics.error('parse.deadly-room', 'Duplicate `deadly:` marker in this `create` block.', lineSpan(line));
        } else {
          decl.deadly = { kind: 'deadly-room', phraseKey: key.text, nameSpan: key.span, span: lineSpan(line) };
        }
      } else if (!sawBlank || !line.afterBlank) {
        if (sawBlank) {
          this.diagnostics.error('parse.create-property', `Unrecognized line in \`create\` block: \`${line.raw.trim()}\`.`, lineSpan(line));
          this.pos++;
        } else {
          this.pos++;
          decl.compositions.push(...this.parseCompositionLine(cur, line, decl.startsStates));
        }
      } else {
        const prose = this.parseProseParagraph(line.indent);
        if (decl.description) {
          // All consecutive bare paragraphs form the description — a later
          // bare paragraph appends as a new paragraph (grammar log 2026-07-10).
          decl.description = {
            ...decl.description,
            text: `${decl.description.text}\n\n${prose.text}`,
            markers: [...decl.description.markers, ...prose.markers],
            span: mergeSpans(decl.description.span, prose.span),
          };
        } else {
          decl.description = prose;
        }
      }
    }
  }

  /**
   * The shared `exit` production (ADR-360 D3): `<direction> to <room>
   * [through <door>]`, the cursor at the direction. A room's exit line, a
   * table row and (ADR-362) an `exits:` line all read exits through here, so
   * the forms cannot drift. `through` is reserved as the door tail (ADR-234
   * D1, ratchet R2) and stops the destination name; so does any punctuation.
   * @param c the cursor, at the direction word
   * @param line the line, for spans
   * @returns the destination, the door if any, and the span the exit covers
   */
  private parseExitCore(c: Cursor, line: Line): { direction: string; to: NameRef; via: NameRef | null; toOutside?: true; span: Span } {
    const dirTok = c.next()!;
    c.next(); // to
    const tail = this.parseExitDestination(c, line, dirTok.span);
    return { direction: dirTok.text, ...tail };
  }

  /**
   * Take an exit form's `, one-way` and `, audible` at the cursor, in either
   * order and each at most once.
   * @param c positioned where the first mark's comma would be; moved past the marks
   */
  private takeExitMarks(c: Cursor): ExitMarks {
    const ahead: Token[] = [];
    for (let token = c.peek(); token && ahead.length < 4; token = c.peek(ahead.length)) ahead.push(token);
    const { oneWay, audible, next } = readExitMarks(ahead, 0);
    for (let taken = 0; taken < next; taken++) c.next();
    return { oneWay, audible };
  }

  /**
   * The destination half of the shared `exit` production, after `to`:
   * `( <room> | outside ) [ through <door> ]`. A compass exit and a passage
   * line (ADR-378 D1) both end this way, so the door tail is parsed once.
   * @param c positioned just after `to`
   * @param line the line, for spans and diagnostics
   * @param headSpan the span of what came before `to` (the direction, or the passage's words)
   */
  private parseExitDestination(c: Cursor, line: Line, headSpan: Span): { to: NameRef; via: NameRef | null; toOutside?: true; span: Span } {
    // ADR-366 D7: `to outside` — the containing vehicle's current room. The
    // word stands alone before `through`, a comma or the end of the line.
    let toOutside: true | undefined;
    let to: NameRef;
    // The words that end a destination name: the door tail, and (ADR-378)
    // the `admits` and `while` tails of a single exit line.
    const endsName = (t: Token): boolean => t.kind === 'word' && EXIT_TAIL_WORDS.has(t.text);
    const after = c.peek(1);
    if (c.isWord('outside') && (after === null || after.kind === 'comma' || endsName(after))) {
      const outsideTok = c.next()!;
      to = { kind: 'name', article: null, words: ['outside'], span: outsideTok.span };
      toOutside = true;
    } else {
      to = this.parseNameRef(c, endsName);
    }
    let span = mergeSpans(headSpan, to.span);
    let via: NameRef | null = null;
    if (c.matchWord('through')) {
      const doorRef = this.parseNameRef(c, endsName);
      if (doorRef.words.length === 0) {
        this.diagnostics.error(
          'parse.exit-through',
          'Expected a door name after `through` (e.g. `north to the Hall through the oak door`).',
          lineSpan(line),
        );
      } else {
        via = doorRef;
        span = mergeSpans(span, doorRef.span);
      }
    }
    return { to, via, ...(toOutside ? { toOutside } : {}), span };
  }

  /**
   * The tails a single exit line takes after its destination, door,
   * `, one-way` and `, audible` (ADR-378): `admits <name>, …` (D6; a compass exit only — a
   * passage is not a direction, so nothing is pushed through it) and
   * `while <condition>` (D3), in that order, the condition running to the
   * end of the line. Leftover words are `parse.exit-trailing`, as on any
   * exit line.
   * @param c positioned after the exit's destination (and `, one-way`, `, audible`)
   * @param line the exit line
   * @param admitsAllowed false on a passage line
   * @param shape the line's shape, for the trailing-words hint
   */
  private parseExitLineTails(
    c: Cursor,
    line: Line,
    admitsAllowed: boolean,
    shape: string,
  ): { admits?: NameRef[]; condition?: ConditionNode } {
    const out: { admits?: NameRef[]; condition?: ConditionNode } = {};
    if (c.isWord('admits') && admitsAllowed) {
      c.next(); // admits
      const admits: NameRef[] = [];
      for (;;) {
        const ref = this.parseNameRef(c, (t) => t.kind === 'word' && (t.text === 'while' || t.text === 'during'));
        if (ref.words.length === 0) {
          this.diagnostics.error(
            'parse.exit-admits',
            '`admits` on an exit line names who may take this way: a steered vehicle, or `pushing` for a pushed thing (`east to the Dock admits the car, pushing`).',
            c.atEnd() ? lineSpan(line) : c.restSpan(),
          );
          return out;
        }
        admits.push(ref);
        if (c.peek()?.kind !== 'comma') break;
        c.next(); // comma
      }
      out.admits = admits;
    }
    if (c.matchWord('while') || c.isWord('during')) {
      const condTokens: Token[] = [];
      while (!c.atEnd()) condTokens.push(c.next()!);
      out.condition = this.parseCondition(new Cursor(condTokens, line), line);
    }
    if (!c.atEnd()) {
      const leftover = restText(c);
      const hint = nearOneWay(leftover)
        ? ' Did you mean `, one-way`?'
        : c.isWord('admits')
          ? ' A passage is not a direction, so nothing is pushed through it and it takes no `admits`.'
          : ` ${shape}`;
      this.diagnostics.error(
        'parse.exit-trailing',
        `Unexpected words at the end of this exit line: \`${leftover}\`.${hint}`,
        c.restSpan(),
      );
    }
    return out;
  }

  /**
   * The `passage to <room> …` block (ADR-380 D1), lowered here
   * to the exit, blocked-exit and deadly-exit declarations a room's other
   * exits use, so every reader downstream sees one shape. The head names
   * where it leads (`through <door>` as on any exit; a `, one-way` is
   * carried for the analyzer to refuse, and anything else on the head is
   * `parse.exit-trailing`). `grammar` is the first inner line, its patterns
   * indented under it and written in the `define action` pattern language,
   * except that `the` is a word here, not a slot (D2); each pattern expands
   * to the commands it admits. After it, in any order, at most one `while
   * <condition>`, one `audible` (ADR-401 D1), one `blocked [while
   * <condition>]: <phrase>` and one `deadly: <phrase>`; a second of any is `parse.passage-line-duplicate`,
   * anything else is `parse.passage-line`. The exit key is
   * `passage:<first command, hyphenated>`. The retired one-line form
   * `passage <words> to …` is `parse.passage-line-form`, with the block as
   * its fix-it (D4).
   * @param head the `passage` line, already consumed
   * @param decl the room block the passage belongs to
   */
  private parsePassageBlock(head: Line, decl: CreateDecl): void {
    const c = new Cursor(head.tokens, head);
    const headTok = c.next()!; // passage
    if (!c.isWord('to')) {
      this.diagnostics.error(
        'parse.passage-line-form',
        removedFormMessage('parse.passage-line-form'),
        lineSpan(head),
      );
      return;
    }
    const toTok = c.next()!; // to
    const { to, via, toOutside, span } = this.parseExitDestination(c, head, mergeSpans(headTok.span, toTok.span));
    let oneWay = false;
    if (c.peek()?.kind === 'comma' && c.isWord('one-way', 1)) {
      c.next();
      c.next();
      oneWay = true;
    }
    if (!c.atEnd()) {
      const hint = c.isWord('admits')
        ? ' A passage is not a direction, so nothing is pushed through it and it takes no `admits`.'
        : c.isWord('while') || c.isWord('during')
          ? ' A passage\'s `while` is a line inside the block.'
          : c.peek()?.kind === 'comma' && c.isWord('audible', 1)
            ? ' A passage\'s `audible` is a line of its own inside the block, after `grammar`.'
          : ' The head is `passage to <room>`, optionally followed by `through <door>`.';
      this.diagnostics.error('parse.exit-trailing', `Unexpected words at the end of this passage's head: \`${restText(c)}\`.${hint}`, c.restSpan());
    }

    let forms: string[] | null = null;
    let condition: ConditionNode | undefined;
    let audible = false;
    let blocked: BlockedExitDecl | null = null;
    let deadly: DeadlyExitDecl | null = null;
    const seen = new Map<string, Span>();
    const duplicate = (what: string, at: Span): boolean => {
      const first = seen.get(what);
      if (first) {
        this.diagnostics.error('parse.passage-line-duplicate', `This passage already has a \`${what}\` line (line ${first.line}) — one of each.`, at);
        return true;
      }
      seen.set(what, at);
      return false;
    };
    let first = true;
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent <= head.indent) break;
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      this.pos++;
      const lc = new Cursor(line.tokens, line);
      const word = line.tokens[0]?.kind === 'word' ? line.tokens[0].text : '';
      if (word === 'grammar' && line.tokens.length === 1) {
        if (!first) {
          this.diagnostics.error('parse.passage-line', '`grammar` is the first line of a passage block.', lineSpan(line));
        }
        if (!duplicate('grammar', lineSpan(line))) forms = this.parsePassagePatterns(line);
        else this.parsePassagePatterns(line);
      } else if (first) {
        this.diagnostics.error('parse.passage-line', 'A passage block begins with `grammar`, the commands the player types, one per line under it.', lineSpan(line));
      } else if (word === 'while' || word === 'during') {
        const at = lineSpan(line);
        if (word === 'while') lc.next();
        const cond = this.parseCondition(lc, line);
        if (!duplicate('while', at)) condition = cond;
      } else if (word === 'audible' && line.tokens.length === 1) {
        if (!duplicate('audible', lineSpan(line))) audible = true;
      } else if (word === 'blocked' || word === 'deadly') {
        // `blocked [while <condition>]: <phrase>` / `deadly: <phrase>` read as
        // the exit lines they lower to, with the passage's key as their way.
        const parsed = word === 'blocked' ? this.parseBlockedExit('', line, true) : this.parseDeadlyExit('', line, true);
        if (!duplicate(word, lineSpan(line)) && parsed) {
          if (parsed.kind === 'blocked-exit') blocked = parsed;
          else deadly = parsed;
        }
      } else {
        this.diagnostics.error(
          'parse.passage-line',
          'A passage block holds `grammar` and its commands, then at most one each of `while <condition>`, `audible`, `blocked: <phrase>` and `deadly: <phrase>`.',
          lineSpan(line),
        );
      }
      first = false;
    }
    const endSpan = this.endOfBlock(head);
    if (forms === null) {
      if (!seen.has('grammar')) {
        this.diagnostics.error('parse.passage-line', 'A passage names the commands that take it — add `grammar` with one command per line under it.', lineSpan(head));
      }
      return;
    }
    if (forms.length === 0) return; // each empty pattern is already reported
    // A room's second passage of one first form is a way of its own, with its
    // own words (ADR-423 change 20), so its key carries a number.
    const named = passageKeyOfForm(forms[0]);
    const earlier = decl.exits.filter((e) => e.direction === named || e.direction.startsWith(`${named}~`)).length;
    const key = earlier === 0 ? named : `${named}~${earlier + 1}`;
    decl.exits.push({
      kind: 'exit',
      direction: key,
      passage: forms,
      to,
      via,
      ...(oneWay ? { oneWay: true as const } : {}),
      ...(audible ? { audible: true as const } : {}),
      ...(toOutside ? { toOutside: true as const } : {}),
      ...(condition ? { condition } : {}),
      span: mergeSpans(span, endSpan),
    } as ExitDecl);
    if (blocked) decl.blockedExits.push({ ...blocked, direction: key });
    if (deadly) decl.deadlyExits.push({ ...deadly, direction: key });
  }

  /**
   * The pattern lines under a passage's `grammar` line, each expanded to
   * the commands it admits (ADR-380 D1, D2): `or` joins words into one
   * alternation, `[…]` marks an optional element, and `the` is a word, so
   * no pattern holds a slot. An optional element yields the command with it
   * first, so the first expansion of the first line is the line as written,
   * the canonical command. A line holding a `→` cardinality or a `means`
   * default is an action's, and is `parse.passage-line`.
   * @param grammarLine the `grammar` line
   * @returns the commands, in order, each once
   */
  private parsePassagePatterns(grammarLine: Line): string[] {
    const commands: string[] = [];
    let any = false;
    while (this.pos < this.lines.length && this.lines[this.pos].indent > grammarLine.indent) {
      const line = this.lines[this.pos++];
      any = true;
      const c = new Cursor(line.tokens, line);
      if (c.isWord('means') || line.tokens.some((t) => t.kind === 'punct' && t.text === '→')) {
        this.diagnostics.error('parse.passage-line', 'A passage\'s commands take no `means` line and no `→` — those belong to an action\'s grammar.', lineSpan(line));
        continue;
      }
      const parts: PatternPart[] = [];
      let ok = true;
      while (!c.atEnd()) {
        const part = this.parsePatternElem(c, true);
        if (part) parts.push(part);
        else ok = false;
      }
      if (!ok) continue;
      if (parts.length === 0 || parts.every((p) => p.optional)) {
        this.diagnostics.error('parse.action-pattern', 'A passage\'s command needs at least one word the player must type.', lineSpan(line));
        continue;
      }
      for (const command of expandCommands(lowerParts(parts))) if (!commands.includes(command)) commands.push(command);
    }
    if (!any) {
      this.diagnostics.error('parse.passage-line', 'A `grammar` line holds the passage\'s commands, one per line, indented under it.', lineSpan(grammarLine));
    }
    return commands;
  }

  /**
   * An `exits:` or `exits, one-way:` line (ADR-362 D2): the room's exits,
   * comma-separated, each the shared `exit` production, appended to the
   * block's exits exactly as single lines would be. Each exit's span is its
   * own stretch of the line (D4); every exit on an `exits, one-way:` line is
   * one-way, and every exit on an `exits, audible:` line carries sound
   * (ADR-401 D1). A per-exit `, one-way` or `, audible`, a blocked or deadly
   * exit, and leftover words are each refused at the spot. The caller has checked the head with
   * `isExitsLineHead` and advanced past the line.
   * @param line the `exits:` line
   * @param decl the block the exits belong to
   */
  private parseExitsLine(line: Line, decl: CreateDecl): void {
    const c = new Cursor(line.tokens, line);
    c.next(); // exits
    const marks = this.takeExitMarks(c);
    const { oneWay, audible } = marks;
    const colon = c.next()!;
    const exitsLine = mergeSpans(line.tokens[0].span, colon.span);
    const form = `${exitsHeadText(marks)}:`;
    if (c.atEnd()) {
      this.diagnostics.error(
        'parse.exits-line-empty',
        `An \`${form}\` line needs at least one exit after the colon: \`${form} north to the Hall, east to the Den\`.`,
        exitsLine,
      );
      return;
    }
    for (;;) {
      const dir = c.peek();
      const isDirection = dir?.kind === 'word' && DIRECTIONS.has(dir.text);
      if (isDirection && c.isWord('is', 1) && (c.isWord('blocked', 2) || c.isWord('deadly', 2))) {
        this.diagnostics.error(
          'parse.exits-line-blocked',
          `An \`exits:\` line holds only exits that lead somewhere. \`${dir!.text} is ${c.peek(2)!.text}\` carries a condition and a phrase, so it stays on a line of its own, beside the \`exits:\` line.`,
          c.restSpan(),
        );
        return;
      }
      if (!isDirection || !c.isWord('to', 1)) {
        this.diagnostics.error(
          'parse.exits-line',
          `Expected an exit (\`<direction> to <room>\`) here, not \`${restText(c) || 'the end of the line'}\`.`,
          c.atEnd() ? exitsLine : c.restSpan(),
        );
        return;
      }
      const core = this.parseExitCore(c, line);
      decl.exits.push({
        kind: 'exit',
        direction: core.direction,
        to: core.to,
        via: core.via,
        ...(oneWay ? { oneWay: true as const } : {}),
        ...(audible ? { audible: true as const } : {}),
        ...(core.toOutside ? { toOutside: true as const } : {}),
        exitsLine,
        span: core.span,
      } as ExitDecl);
      if (c.atEnd()) return;
      if (c.peek()?.kind === 'comma' && c.isWord('one-way', 1)) {
        this.diagnostics.error(
          'parse.exits-line-one-way',
          'An exit on an `exits:` line takes no `, one-way` of its own — a comma there separates exits. Put the one-way exits on an `exits, one-way:` line instead.',
          c.restSpan(),
        );
        return;
      }
      if (c.peek()?.kind === 'comma' && c.isWord('audible', 1)) {
        this.diagnostics.error(
          'parse.exits-line-audible',
          'An exit on an `exits:` line takes no `, audible` of its own, because a comma there separates exits. Put the exits that carry sound on an `exits, audible:` line instead.',
          c.restSpan(),
        );
        return;
      }
      // ADR-378 D3/D6: the `while` and `admits` tails belong to a single
      // exit line, where the condition and the list have a line to run to.
      if (c.isWord('while') || c.isWord('during')) {
        this.diagnostics.error(
          'parse.exits-line-while',
          `An exit on an \`exits:\` line takes no \`while\` of its own — the condition would run into the next exit. Give \`${core.direction} to ${core.to.words.join(' ')}\` a line of its own and write \`while\` there.`,
          c.restSpan(),
        );
        return;
      }
      if (c.isWord('admits')) {
        this.diagnostics.error(
          'parse.exits-line-admits',
          `An exit on an \`exits:\` line takes no \`admits\` of its own — the list would run into the next exit. Give \`${core.direction} to ${core.to.words.join(' ')}\` a line of its own and write \`admits\` there.`,
          c.restSpan(),
        );
        return;
      }
      if (c.peek()?.kind !== 'comma') {
        this.diagnostics.error(
          'parse.exit-trailing',
          `Unexpected words after this exit: \`${restText(c)}\`. Separate the exits on an \`${form}\` line with commas.`,
          c.restSpan(),
        );
        return;
      }
      c.next(); // comma
    }
  }

  /**
   * An `exits` table and its indented rows (ADR-360 D3), with `, one-way`
   * and `, audible` (ADR-401 D1) on its head as written.
   * The caller has checked the head with `isExitTableHead`.
   * @param line the `exits` line, at `this.pos`
   */
  private parseExitTable(line: Line): ExitTableDecl {
    this.pos++;
    const { oneWay, audible } = readExitMarks(line.tokens, 1);
    const table: ExitTableDecl = {
      kind: 'exit-table',
      oneWay,
      ...(audible ? { audible: true as const } : {}),
      rows: [],
      headSpan: lineSpan(line),
      span: lineSpan(line),
    };
    let rowLines = 0;
    while (this.pos < this.lines.length && this.lines[this.pos].indent > line.indent) {
      const rowLine = this.lines[this.pos++];
      rowLines++;
      table.span = mergeSpans(table.span, lineSpan(rowLine));
      const row = this.parseExitRow(rowLine, { oneWay, audible });
      if (row) table.rows.push(row);
    }
    // A row refused above has its own error; empty means no row was written.
    if (rowLines === 0) {
      this.diagnostics.error(
        'parse.exit-table-empty',
        'An `exits` table needs its rows indented beneath it: `<room>: <direction> to <room>, …`.',
        table.headSpan,
      );
    }
    return table;
  }

  /**
   * One table row: `<room>: <exit>, <exit>, …`. A row holds only exits that
   * lead somewhere, so a blocked or deadly exit is an error at the row; and
   * a row's exits take no `, one-way` or `, audible` of their own, because
   * the table says it.
   * @param line the row line
   * @param marks what the table's head says of every exit in it
   * @returns the row, or null when it could not be read
   */
  private parseExitRow(line: Line, { oneWay, audible }: ExitMarks): ExitRowDecl | null {
    const c = new Cursor(line.tokens, line);
    const room = this.parseNameRef(c, () => false);
    if (room.words.length === 0 || c.peek()?.kind !== 'colon') {
      this.diagnostics.error(
        'parse.exit-row',
        'An exit table row is `<room>: <direction> to <room>, …` — the room, a colon, then its exits.',
        lineSpan(line),
      );
      return null;
    }
    c.next(); // colon
    const exits: ExitDecl[] = [];
    for (;;) {
      const dir = c.peek();
      const isDirection = dir?.kind === 'word' && DIRECTIONS.has(dir.text);
      if (isDirection && (c.isWord('is', 1) && (c.isWord('blocked', 2) || c.isWord('deadly', 2)))) {
        this.diagnostics.error(
          'parse.exit-row-blocked',
          `A table row holds only exits that lead somewhere. \`${dir!.text} is ${c.peek(2)!.text}\` belongs in the room's own block: give the room a block with \`in the <region>\` and write the line there.`,
          lineSpan(line),
        );
        return null;
      }
      if (!isDirection || !c.isWord('to', 1)) {
        this.diagnostics.error(
          'parse.exit-row',
          `Expected an exit (\`<direction> to <room>\`) here, not \`${restText(c) || 'the end of the line'}\`.`,
          c.atEnd() ? lineSpan(line) : c.restSpan(),
        );
        return null;
      }
      const core = this.parseExitCore(c, line);
      exits.push({
        kind: 'exit',
        direction: core.direction,
        to: core.to,
        via: core.via,
        ...(oneWay ? { oneWay: true as const } : {}),
        ...(audible ? { audible: true as const } : {}),
        ...(core.toOutside ? { toOutside: true as const } : {}),
        span: core.span,
      } as ExitDecl);
      if (c.atEnd()) break;
      if (c.peek()?.kind === 'comma' && c.isWord('audible', 1)) {
        this.diagnostics.error(
          'parse.exit-row-audible',
          'An exit in a table row takes no `, audible` of its own. Put the row in an `exits, audible` table instead.',
          c.restSpan(),
        );
        return null;
      }
      if (c.peek()?.kind === 'comma' && c.isWord('one-way', 1)) {
        this.diagnostics.error(
          'parse.exit-row-one-way',
          'An exit in a table row takes no `, one-way` of its own — put the row in an `exits, one-way` table instead.',
          c.restSpan(),
        );
        return null;
      }
      // ADR-378 D3/D6: as on an `exits:` line, the tails need a line of their own.
      if (c.isWord('while') || c.isWord('during') || c.isWord('admits')) {
        const tail = c.isWord('admits') ? 'admits' : 'while';
        this.diagnostics.error(
          tail === 'admits' ? 'parse.exit-row-admits' : 'parse.exit-row-while',
          `An exit in a table row takes no \`${tail}\` of its own. Give the room a block with \`in the <region>\` and write \`${core.direction} to ${core.to.words.join(' ')} ${tail} …\` there.`,
          c.restSpan(),
        );
        return null;
      }
      if (c.peek()?.kind !== 'comma') {
        this.diagnostics.error(
          'parse.exit-trailing',
          `Unexpected words after this exit: \`${restText(c)}\`. Separate a row's exits with commas.`,
          c.restSpan(),
        );
        return null;
      }
      c.next(); // comma
    }
    return { kind: 'exit-row', room, exits, span: lineSpan(line) };
  }

  /**
   * A `rooms <stem> <first> to <last>` line and its indented body (ADR-360
   * D1/D2). The caller has checked the line's shape with `isRoomGroupHead`;
   * the stem is every word between `rooms` and the last three tokens, so a
   * stem may itself hold `to` (`rooms Road to Ruin 1 to 3`).
   * @param line the `rooms` line, at `this.pos`
   */
  private parseRoomGroup(line: Line): RoomGroupDecl {
    this.pos++;
    const tokens = beforeAka(line.tokens);
    const firstTok = tokens[tokens.length - 3];
    const lastTok = tokens[tokens.length - 1];
    const stemTokens = tokens.slice(1, tokens.length - 3);
    const stemSpan = mergeSpans(stemTokens[0].span, stemTokens[stemTokens.length - 1].span);
    const stem = stemTokens.map((t) => t.text);
    const headSpan = lineSpan(line);
    const body = newCreateDecl({ kind: 'name', article: null, words: stem, span: stemSpan }, headSpan);
    if (tokens.length < line.tokens.length) {
      // `rooms Cell 1 to 3 aka cell`: the group's aka words are part of its
      // line, as a create block's are (David, 2026-11-28).
      const c = new Cursor(line.tokens.slice(tokens.length), line);
      this.parseHeadAka(c, line, body);
    }
    this.parseCreateBody(body, line.indent, 'rooms');
    const bound = (t: Token): RoomGroupBound => ({ text: t.text, value: Number(t.text), span: t.span });
    return {
      kind: 'room-group',
      stem,
      first: bound(firstTok),
      last: bound(lastTok),
      body,
      headSpan,
      span: body.span,
    };
  }

  /**
   * The words after the removed `feels` (ADR-423 change 31), still read so that
   * the error can write the new form out: `<feeling> [toward] <target>`.
   * @param c the cursor, after `feels`
   * @param stop where the target's name ends
   * @returns the feeling and its target; null when the words make neither
   */
  private parseRemovedFeels(c: Cursor, stop: (t: Token) => boolean): { feeling: string; target: NameRef } | null {
    const from = c.restSpan();
    const attitude = ATTITUDES.find((one) => c.isWord(one.words[0]));
    const feeling = attitude?.feeling ?? feelingOfVerb(c.peek()?.text ?? '', 'says');
    if (feeling !== null) c.next();
    if (attitude) c.matchWord(attitude.words[1]);
    c.matchWord('toward');
    const target = this.parseNameRef(c, stop);
    const isWhole = feeling !== null && target.words.length > 0;
    this.diagnostics.error(
      'parse.removed-feels',
      removedFormMessage('parse.removed-feels', isWhole ? writtenFeeling(feeling, nameText(target)) : 'dislikes <target>'),
      from,
    );
    return isWhole ? { feeling, target } : null;
  }

  /**
   * One feeling where the cursor stands: an optional strength, then a verb in
   * the form asked for or an attitude. `feelingAhead` has said there is one.
   * A strength before the wrong kind of word is `parse.feeling-strength`.
   */
  private parseFeeling(c: Cursor, form: FeelingForm): { feeling: string; strength: string | null } {
    const strength = STRENGTH_WORDS.has(c.peek()?.text ?? '') ? c.next()! : null;
    const word = c.next()!;
    const verb = feelingOfVerb(word.text, form);
    const attitude = verb === null ? ATTITUDES.find((one) => one.words[0] === word.text)! : null;
    if (attitude) c.next();
    const report = (text: string): void => this.diagnostics.error('parse.feeling-strength', text, strength!.span);
    if (attitude?.feeling === NEUTRAL && strength) report('`neutral toward` is no feeling at all, so it takes no strength. Leave the word out.');
    else if (attitude && strength?.text === 'strongly') report(`Write \`very ${attitude.words.join(' ')}\`. \`strongly\` goes before a verb, as in \`strongly dislikes\`.`);
    else if (verb !== null && strength?.text === 'very') report(`Write \`strongly ${word.text}\`. \`very\` goes before \`wary of\` and \`devoted to\`.`);
    return { feeling: verb ?? attitude!.feeling, strength: strength?.text ?? null };
  }

  /** What a feeling is about, to where `stop` says. Reports `parse.feeling-target` and returns null when nothing is named. */
  private parseFeelingTarget(c: Cursor, feeling: string, stop: (t: Token) => boolean): NameRef | null {
    const target = this.parseNameRef(c, stop);
    if (target.words.length > 0) return target;
    this.diagnostics.error('parse.feeling-target', `Say what the feeling is about: \`${writtenFeeling(feeling, '<person, thing or event>')}\`.`, c.restSpan());
    return null;
  }

  /** A feeling line of a person's block (ADR-423 change 31). */
  private parseFeelingLine(c: Cursor, line: Line): FeelingDecl | null {
    c.matchWord('is');
    const { feeling, strength } = this.parseFeeling(c, 'says');
    const target = this.parseFeelingTarget(c, feeling, (t) => t.kind === 'word' && t.text === 'while');
    if (!target) return null;
    const whileCondition = c.matchWord('while') ? this.parseCondition(c, line) : null;
    if (!c.atEnd()) {
      this.diagnostics.error('parse.feeling-trailing', `Unexpected words at the end of this feeling: \`${restText(c)}\`. Write each feeling on a line of its own.`, c.restSpan());
    }
    return { feeling, strength, target, ...(whileCondition ? { whileCondition } : {}), span: lineSpan(line) };
  }

  /** The feeling statement after `make <person>` (ADR-423 change 31): one begins, or `stop` ends one. */
  private parseMakeFeeling(c: Cursor, line: Line, person: NameRef): MakeFeelingStmt | null {
    const isEnd = c.matchWord('stop') !== null;
    if (isEnd) c.matchWord('being');
    const { feeling, strength } = this.parseFeeling(c, isEnd ? 'stop' : 'make');
    if (isEnd && feeling === NEUTRAL) {
      this.diagnostics.error('parse.stop-neutral', 'Being neutral is having no feeling, so there is none to stop. Write the feeling that begins: `make <person> like <target>`.', lineSpan(line));
      return null;
    }
    const target = this.parseFeelingTarget(c, feeling, (t) => t.kind === 'word' && t.text === 'when');
    if (!target) return null;
    const stmtWhen = this.parseStatementWhen(c, line);
    return { kind: 'make-feeling', person, act: isEnd ? 'end' : 'begin', feeling, strength, target, stmtWhen, span: lineSpan(line) };
  }

  /**
   * Tail of a `knows` line (ADR-310 D3): the topic name, then raw one-word
   * comma slots. Slot classification (source / confidence) is the
   * analyzer's gate, so slot order stays free.
   */
  private parseKnowsTail(c: Cursor, line: Line): KnowsDecl | null {
    const topic = this.parseNameRef(c, () => false);
    if (topic.words.length === 0) {
      this.diagnostics.error(
        'parse.knows-topic',
        'Expected a topic after `knows` (e.g. `knows the murder, witnessed`).',
        c.restSpan(),
      );
      return null;
    }
    const slots = this.parseWordSlots(c, 'knows', ', witnessed');
    if (slots === null) return null;
    if (!c.atEnd()) {
      this.diagnostics.error('parse.knows-trailing', `Unexpected trailing text in the \`knows\` line: \`${c.peek()!.text}\`.`, c.restSpan());
    }
    return { topic, slots, span: lineSpan(line) };
  }

  /**
   * Tail of a `remembers` line (ADR-418 A2), written into `decl`: the length
   * a person's memories last, or one memory from before the story. Whether
   * the block is a person's, and what the name means, are the analyzer's.
   */
  private parseRemembersTail(c: Cursor, line: Line, decl: CreateDecl): void {
    if (c.isWord('for')) {
      const turns = this.parseMemoryLength(c, 'remembers');
      if (turns === null) return;
      decl.remembersFor.push({ turns, span: lineSpan(line) });
    } else {
      const subject = this.parseNameRef(c, () => false);
      if (subject.words.length === 0) {
        this.reportMemorySubject('remembers', c);
        return;
      }
      decl.remembers.push({ subject, span: lineSpan(line) });
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.remembers-trailing', `Unexpected words at the end of the \`remembers\` line: \`${restText(c)}\`.`, c.restSpan());
    }
  }

  /**
   * `for <n> turns` (ADR-418 A2), with the cursor on `for`.
   * @param c the cursor, moved past the length when there is one
   * @param verb the word before `for`, for the message
   * @returns the number of turns, or null after reporting
   */
  private parseMemoryLength(c: Cursor, verb: 'remembers' | 'remember'): number | null {
    c.next();
    const count = c.peek();
    const turns = count?.kind === 'number' ? Number(count.text) : NaN;
    if (!Number.isInteger(turns) || turns < 1 || !(c.isWord('turns', 1) || c.isWord('turn', 1))) {
      this.diagnostics.error(
        'parse.memory-length',
        `Expected a whole number of turns, 1 or more, after \`${verb} for\`, as in \`${verb} for 12 turns\`.`,
        c.restSpan(),
      );
      return null;
    }
    c.next();
    c.next();
    return turns;
  }

  /** Reports a memory form that names nothing to remember. */
  private reportMemorySubject(after: string, c: Cursor): void {
    this.diagnostics.error('parse.memory-subject', `Expected a thing, a person or a room after \`${after}\`.`, c.restSpan());
  }

  /**
   * Tail of a `thinks` line (ADR-310 D14): `<fact> is <value>[, <slot>]…`.
   * Fact and value are raw name refs — resolution against `define fact`
   * declarations and the closed value set is the analyzer's gate.
   */
  private parseThinksTail(c: Cursor, line: Line): ThinksDecl | null {
    const fact = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'is');
    if (fact.words.length === 0 || !c.matchWord('is')) {
      this.diagnostics.error(
        'parse.thinks-fact',
        'Expected `thinks <fact> is <value>` (e.g. `thinks the killer is the Butler`).',
        c.restSpan(),
      );
      return null;
    }
    const value = this.parseNameRef(c, () => false);
    if (value.words.length === 0) {
      this.diagnostics.error('parse.thinks-value', 'Expected a value after `is` (one of the fact\'s declared values).', c.restSpan());
      return null;
    }
    const slots = this.parseWordSlots(c, 'thinks', ', suspects, told');
    if (slots === null) return null;
    if (!c.atEnd()) {
      this.diagnostics.error('parse.thinks-trailing', `Unexpected trailing text in the \`thinks\` line: \`${c.peek()!.text}\`.`, c.restSpan());
    }
    return { fact, value, slots, span: lineSpan(line) };
  }

  /**
   * Tail of a `spreads` line (ADR-310 D10). Topic refs collect until the
   * `chatty` keyword or `to`; `chatty` is optional flavor (the form implies
   * it); the audience word is raw (analyzer-resolved); `, except` closes
   * with an entity list.
   */
  private parseSpreadsTail(c: Cursor, line: Line): SpreadsDecl | null {
    if (c.isWord('nothing')) {
      c.next();
      if (!c.atEnd()) {
        this.diagnostics.error('parse.spreads-trailing', `\`spreads nothing\` takes no tail — got \`${c.peek()!.text}\`.`, c.restSpan());
        return null;
      }
      return { mode: 'nothing', span: lineSpan(line) };
    }
    const topics: NameRef[] = [];
    // `mute` stops topic collection too — it is never a topic, only the
    // retired spelling the tendency check below turns into a fix-it.
    const stop = (t: Token) => t.kind === 'word' && (t.text === 'chatty' || t.text === 'mute' || t.text === 'to' || t.text === 'and');
    for (;;) {
      const ref = this.parseNameRef(c, stop);
      if (ref.words.length > 0) topics.push(ref);
      if (c.peek()?.kind === 'comma') {
        c.next();
        continue;
      }
      if (c.isWord('and')) {
        c.next();
        continue;
      }
      break;
    }
    if (!c.matchWord('chatty') && c.isWord('mute')) {
      this.diagnostics.error('parse.spreads-tendency', '`mute` is spelled `spreads nothing`.', c.restSpan());
      return null;
    }
    if (!c.matchWord('to')) {
      this.diagnostics.error('parse.spreads-to', 'Expected `to <audience>` in the `spreads` line (e.g. `spreads the murder to anyone`).', c.restSpan());
      return null;
    }
    const audienceTok = c.next();
    if (!audienceTok || audienceTok.kind !== 'word') {
      this.diagnostics.error('parse.spreads-audience', 'Expected an audience word after `to` (trusted, anyone, allied).', c.restSpan());
      return null;
    }
    const except: NameRef[] = [];
    if (c.peek()?.kind === 'comma') {
      c.next();
      if (!c.matchWord('except')) {
        this.diagnostics.error('parse.spreads-except', 'Expected `except <entities>` after the comma.', c.restSpan());
        return null;
      }
      except.push(...this.parseNameRefList(c, line));
      if (except.length === 0) {
        this.diagnostics.error('parse.spreads-except', 'Expected at least one entity after `except`.', c.restSpan());
        return null;
      }
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.spreads-trailing', `Unexpected trailing text in the \`spreads\` line: \`${c.peek()!.text}\`.`, c.restSpan());
    }
    return {
      mode: 'spreads',
      topics,
      audience: { word: audienceTok.text.toLowerCase(), span: audienceTok.span },
      except,
      span: lineSpan(line),
    };
  }

  /**
   * A `goal` block (ADR-310 D8): `goal <name>, <priority>`, an optional
   * `active when` line, and ordered step lines — one verb per line, the
   * same reading order as the sequence it compiles to.
   */
  private parseGoalBlock(): GoalDecl | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.matchWord('goal');
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error(
        'parse.goal-name',
        'Expected a goal name after `goal` (e.g. `goal eliminate-player, critical`).',
        lineSpan(headLine),
      );
      this.skipBody(headLine.indent);
      return null;
    }
    let priority: { word: string; span: Span } | null = null;
    if (c.peek()?.kind === 'comma') {
      c.next();
      const p = c.next();
      if (p && p.kind === 'word') priority = { word: p.text.toLowerCase(), span: p.span };
    }
    if (!priority) {
      this.diagnostics.error(
        'parse.goal-priority',
        'Expected `, <priority>` on the goal header (critical, high, medium, low).',
        lineSpan(headLine),
      );
    }
    // ADR-423 change 32: `, repeating` or `, once`, then `while <condition>`.
    let repeat: GoalDecl['repeat'] = null;
    if (priority && c.peek()?.kind === 'comma' && (c.isWord('repeating', 1) || c.isWord('once', 1))) {
      c.next();
      repeat = c.next()!.text as 'repeating' | 'once';
    }
    const whileCondition = priority && c.matchWord('while') ? this.parseCondition(c, headLine) : null;
    if (priority && !c.atEnd()) {
      this.diagnostics.error(
        'parse.goal-header',
        `Expected \`goal ${nameTok.text}, ${priority.word}\`, then \`, repeating\` or \`, once\` if it is one of those, then \`while <condition>\` if it lasts only while that is true. This is none of them: \`${restText(c)}\`.`,
        c.restSpan(),
      );
    }
    const decl: GoalDecl = {
      kind: 'goal',
      name: nameTok.text.toLowerCase(),
      priority,
      repeat,
      whileCondition,
      activeWhen: null,
      steps: [],
      span: lineSpan(headLine),
    };

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent <= headLine.indent) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      this.pos++;
      this.parseGoalBodyLine(lc, line, decl);
    }
    return decl;
  }

  /** One goal body line — `active when`, or one of the eight step verbs. */
  private parseGoalBodyLine(lc: Cursor, line: Line, decl: GoalDecl): void {
    const word = firstWord(line);
    const stepError = (message: string): void => {
      this.diagnostics.error('parse.goal-step', message, lineSpan(line));
    };
    const isWhen = (t: Token): boolean => t.kind === 'word' && t.text === 'when';
    /** Add a step with the `when` after it (ADR-423 change 32), which ends the line. */
    const addStep = (step: GoalStepAct): void => {
      const when = this.parseStatementWhen(lc, line);
      if (lc.atEnd()) decl.steps.push({ ...step, when });
      else stepError(`Unexpected words after the goal step: \`${restText(lc)}\`.`);
    };
    if (word === 'active' && lc.isWord('when', 1)) {
      lc.next();
      lc.next();
      if (decl.activeWhen) {
        this.diagnostics.error('parse.goal-active-duplicate', 'This goal already has an `active when` line.', lineSpan(line));
        return;
      }
      decl.activeWhen = this.parseCondition(lc, line);
      return;
    }
    if (word === 'seek') {
      lc.next();
      const target = this.parseNameRef(lc, (t) => t.kind === 'word' && (t.text === 'in' || t.text === 'when'));
      if (target.words.length === 0) return stepError('Expected a target after `seek` (e.g. `seek the knife in the Kitchen`).');
      let inRef: NameRef | null = null;
      if (lc.matchWord('in')) {
        inRef = this.parseNameRef(lc, isWhen);
        if (inRef.words.length === 0) return stepError('Expected a place after `in`.');
      }
      addStep({ kind: 'seek', target, in: inRef, span: lineSpan(line) });
      return;
    }
    if (word === 'acquire') {
      lc.next();
      const target = this.parseNameRef(lc, isWhen);
      if (target.words.length === 0) return stepError('Expected a target after `acquire`.');
      addStep({ kind: 'acquire', target, span: lineSpan(line) });
      return;
    }
    if (word === 'wait' && lc.isWord('for', 1)) {
      lc.next();
      lc.next();
      // A condition has no `when` in it, so the first one is the step's.
      const whenAt = line.tokens.findIndex((t, i) => i > 1 && isWhen(t));
      const awaited = new Cursor(whenAt === -1 ? line.tokens : line.tokens.slice(0, whenAt), line);
      awaited.i = lc.i;
      const condition = this.parseCondition(awaited, line);
      lc.i = awaited.i;
      addStep({ kind: 'wait-for', condition, span: lineSpan(line) });
      return;
    }
    if (word === 'move' && lc.isWord('to', 1)) {
      lc.next();
      lc.next();
      const target = this.parseNameRef(lc, isWhen);
      if (target.words.length === 0) return stepError('Expected a place after `move to`.');
      addStep({ kind: 'move-to', target, span: lineSpan(line) });
      return;
    }
    if (word === 'act') {
      lc.next();
      const key = lc.next();
      if (!key || key.kind !== 'word') return stepError('Expected one phrase key after `act` (e.g. `act mustard-attacks-player`).');
      addStep({ kind: 'act', phraseKey: key.text, nameSpan: key.span, span: lineSpan(line) });
      return;
    }
    if (word === 'say') {
      lc.next();
      // ADR-421 D4: with no phrase on the line it is the head of a list.
      if (lc.isWord('to') || lc.peek()?.kind === 'colon') {
        this.parseSayList(lc, line, decl);
        return;
      }
      const key = lc.next();
      if (!key || key.kind !== 'word') return stepError('Expected a phrase key after `say`.');
      let target: NameRef | null = null;
      if (lc.matchWord('to')) {
        target = this.parseNameRef(lc, isWhen);
        if (target.words.length === 0) return stepError('Expected an entity after `to`.');
      }
      if (!lc.atEnd() && !lc.isWord('when')) {
        this.skipIndentedUnder(line);
        return stepError(`Unexpected trailing text in the \`say\` step: \`${lc.peek()!.text}\`.`);
      }
      const span = lineSpan(line);
      addStep({ kind: 'say', target, entries: [{ kind: 'phrase', phraseKey: key.text, nameSpan: key.span, condition: null, span }], span });
      return;
    }
    if (word === 'give') {
      lc.next();
      const item = this.parseNameRef(lc, (t) => t.kind === 'word' && (t.text === 'to' || t.text === 'when'));
      if (item.words.length === 0 || !lc.matchWord('to')) return stepError('Expected `give <item> to <entity>`.');
      const target = this.parseNameRef(lc, isWhen);
      if (target.words.length === 0) return stepError('Expected an entity after `to`.');
      addStep({ kind: 'give', item, target, span: lineSpan(line) });
      return;
    }
    if (word === 'drop') {
      lc.next();
      const item = this.parseNameRef(lc, (t) => t.kind === 'word' && (t.text === 'in' || t.text === 'when'));
      if (item.words.length === 0) return stepError('Expected an item after `drop`.');
      let inRef: NameRef | null = null;
      if (lc.matchWord('in')) {
        inRef = this.parseNameRef(lc, isWhen);
        if (inRef.words.length === 0) return stepError('Expected a place after `in`.');
      }
      addStep({ kind: 'drop', item, in: inRef, span: lineSpan(line) });
      return;
    }
    if (this.isStatementStep(line)) {
      this.pos--; // the statement parser takes the line itself
      const statement = this.parseStatement(line, 'goal');
      if (!statement) return; // reported
      switch (statement.kind) {
        case 'change':
        case 'change-player':
        case 'change-mood':
        case 'make-feeling':
        case 'lose-face':
          break;
        case 'move':
          if (statement.place.kind !== 'here' && statement.place.kind !== 'offstage') break;
          return stepError('In a goal, `move` takes `to <place>`: `move <person> to <place>`.');
        default:
          return stepError(`\`${line.raw.trim()}\` is not a step of a goal.`);
      }
      // The goal asks the `when`, as it does for every step.
      const { stmtWhen } = statement;
      statement.stmtWhen = null;
      decl.steps.push({ kind: 'statement', statement, when: stmtWhen, span: lineSpan(line) });
      return;
    }
    const perform = this.tryParsePerformStep(line);
    if (perform) {
      lc.i = perform.words.length;
      addStep(perform);
      return;
    }
    stepError(
      `Unrecognized goal line: \`${line.raw.trim()}\` — expected \`active when\`, seek, acquire, wait for, move to, move <person> to, act, say, give, drop, change, make <person> with a feeling, a line such as \`Ansgar admits fault\`, or an action's own words (\`open the door\`, \`go east\`).`,
    );
  }

  /**
   * Whether a goal's line is one a clause could hold (ADR-423 changes 32 and
   * 34): `change … to …`, `make` with a feeling, `move <something> to …`, or
   * an act of losing face. The same first words may open an action of the
   * person's own, such as `move the lever`.
   */
  private isStatementStep(line: Line): boolean {
    const words = line.tokens.map((t) => (t.kind === 'word' ? t.text : ''));
    const to = words.indexOf('to');
    switch (words[0]) {
      case 'change':
        return to > 1;
      case 'move': {
        const last = words.indexOf('when') === -1 ? words.length - 1 : words.indexOf('when') - 1;
        return to > 1 || (last > 1 && ['here', 'offstage'].includes(words[last]));
      }
      case 'make': {
        const c = new Cursor(line.tokens, line);
        // What else `make` does in a clause is read too, so that it is refused by name.
        const does = ['know', 'wear', 'remember', 'forget', 'remembering'];
        for (c.i = 1; !c.atEnd() && !c.isWord('when'); c.i++) if (makesFeeling(c) || does.some((verb) => c.isWord(verb))) return true;
        return false;
      }
      default:
        return this.faceActOf(line) !== null;
    }
  }

  /**
   * `say [to <person>]:` and the list under it (ADR-421 D4): `phrase <key>`
   * and `hold their tongue` entries, each with an optional `when`. The lines
   * under the head are read whatever is wrong with the head, so one mistake
   * is one error.
   *
   * @param c the cursor, after `say`
   * @param line the head line, already consumed
   * @param decl the goal the step joins
   */
  private parseSayList(c: Cursor, line: Line, decl: GoalDecl): void {
    let target: NameRef | null = null;
    if (c.matchWord('to')) {
      target = this.parseNameRef(c, () => false);
      if (target.words.length === 0) {
        this.diagnostics.error('parse.goal-step', 'Expected an entity after `to`.', lineSpan(line));
        this.skipIndentedUnder(line);
        return;
      }
    }
    const to = target ? ` to ${nameText(target)}` : '';
    const wellFormed = c.peek()?.kind === 'colon' && c.peek(1) === null;
    if (!wellFormed) {
      this.diagnostics.error(
        'parse.say-list-head',
        `Expected \`say <phrase>${to}\`, or \`say${to}:\` with a list of phrases under it.`,
        lineSpan(line),
      );
    }
    const entries: SayEntryDecl[] = [];
    let span = lineSpan(line);
    let lines = 0;
    while (this.pos < this.lines.length && this.lines[this.pos].indent > line.indent) {
      const entryLine = this.lines[this.pos];
      if (looksLikeComment(entryLine)) {
        this.skipCommentInsideBlock(entryLine);
        continue;
      }
      this.pos++;
      lines++;
      span = mergeSpans(span, lineSpan(entryLine));
      const entry = this.parseSayEntry(entryLine);
      if (entry) entries.push(entry);
    }
    if (wellFormed && lines === 0) {
      this.diagnostics.error(
        'parse.say-list-empty',
        'This `say` has no phrases. Add at least one line under it: `phrase <key>`, with `when <condition>` after it if it is for one case.',
        lineSpan(line),
      );
    }
    if (entries.length > 0) decl.steps.push({ kind: 'say', target, entries, when: null, span });
  }

  /** One line of a `say` list, or null when it is not one (reported). */
  private parseSayEntry(line: Line): SayEntryDecl | null {
    const c = new Cursor(line.tokens, line);
    let entry: SayEntryDecl | null = null;
    if (c.matchWord('phrase')) {
      const name = this.readLabelName(c);
      if (name) entry = { kind: 'phrase', phraseKey: name.key, nameSpan: name.span, condition: null, span: lineSpan(line) };
    } else if (c.matchWord('hold') && c.matchWord('their') && c.matchWord('tongue')) {
      entry = { kind: 'hold-tongue', condition: null, span: lineSpan(line) };
    }
    if (entry && (c.atEnd() || c.isWord('when'))) {
      entry.condition = this.parseStatementWhen(c, line);
      if (c.atEnd()) return entry;
    }
    this.diagnostics.error(
      'parse.say-list-entry',
      `A \`say\` list holds \`phrase <key>\` and \`hold their tongue\` lines, each with \`when <condition>\` after it if it is for one case. This line is neither: \`${line.raw.trim()}\`.`,
      lineSpan(line),
    );
    return null;
  }

  /** Pass over every line indented under a line whose own mistake is reported. */
  private skipIndentedUnder(line: Line): void {
    while (this.pos < this.lines.length && this.lines[this.pos].indent > line.indent) this.pos++;
  }

  /**
   * One `interrupts <person> [while <condition>][:]` line of a person's
   * block (ADR-421 D3), and the one `phrase <key>` line under its colon.
   * Who may be named is the analyzer's.
   *
   * @param line the line, already consumed
   * @param owner the block's name as written, for the messages
   * @returns the declaration, or null when the line names nobody it can use (reported)
   */
  private parseInterruptsLine(line: Line, owner: string): InterruptsDecl | null {
    const colonAt = line.tokens.findIndex((t) => t.kind === 'colon');
    const c = new Cursor(colonAt < 0 ? line.tokens : line.tokens.slice(0, colonAt), line);
    c.matchWord('interrupts');
    const nameStart = c.i;
    const target = this.parseNameRef(c, (t) => t.kind === 'word' && (t.text === 'while' || t.text === 'when'));
    const person = target.words.length > 0 ? nameText(target) : '<person>';
    const cutIn = this.parseCutInPhrase(line, colonAt, person, owner);

    if (c.peek()?.kind === 'comma' && target.words.length > 0) {
      let end = c.i;
      while (c.tokens[end] && !(c.tokens[end].kind === 'word' && (c.tokens[end].text === 'while' || c.tokens[end].text === 'when'))) end++;
      this.diagnostics.error('parse.interrupts-one-person', interruptsOnePersonMessage(this.splitNames(c.tokens.slice(nameStart, end), line)), target.span);
      return null;
    }
    if (target.article === null && target.words.length === 1 && isEveryoneWord(target.words[0])) {
      this.diagnostics.error(
        'parse.interrupts-everyone',
        `\`interrupts\` takes the name of one person, not \`${target.words[0]}\`. Write a line for each person \`${owner}\` interrupts.`,
        target.span,
      );
      return null;
    }
    let condition: ConditionNode | null = null;
    if (target.words.length > 0 && (c.isWord('while') || c.isWord('when'))) {
      const word = c.next()!;
      if (word.text === 'when') {
        this.diagnostics.error('parse.interrupts-when', `\`interrupts\` takes \`while\`, not \`when\`: \`interrupts ${person} while ${restText(c)}\`.`, word.span);
      }
      condition = this.parseCondition(c, line);
    }
    if (target.words.length === 0 || !c.atEnd()) {
      this.diagnostics.error(
        'parse.interrupts',
        'Expected `interrupts <person>`, with `while <condition>` after it if it applies only some of the time.',
        c.atEnd() ? lineSpan(line) : c.restSpan(),
      );
      return null;
    }
    return { target, condition, cutIn, span: lineSpan(line) };
  }

  /**
   * The `phrase <key>` line under an `interrupts …:` line. Every line under
   * it is consumed, right or wrong.
   *
   * @param line the `interrupts` line
   * @param colonAt the index of its colon, or -1
   * @param person the person interrupted, as written
   * @param owner the interrupter, as written
   * @returns the phrase, or null when there is none or it is not one line (reported)
   */
  private parseCutInPhrase(line: Line, colonAt: number, person: string, owner: string): InterruptsDecl['cutIn'] {
    const body: Line[] = [];
    while (this.pos < this.lines.length && this.lines[this.pos].indent > line.indent) {
      const under = this.lines[this.pos];
      // After a blank line prose may begin, but a `phrase` line there is
      // still this line's, and read as prose it would be printed.
      if (under.afterBlank && firstWord(under) !== 'phrase') break;
      if (looksLikeComment(under)) {
        this.skipCommentInsideBlock(under);
        continue;
      }
      this.pos++;
      body.push(under);
    }
    if (colonAt < 0) {
      if (body.length > 0) {
        this.diagnostics.error('parse.interrupts-cut-in', `Expected \`:\` at the end of this line, because there is a line under it: \`${line.raw.trim()}:\`.`, lineSpan(line));
      }
      return null;
    }
    if (body.length === 1 && colonAt === line.tokens.length - 1) {
      const c = new Cursor(body[0].tokens, body[0]);
      const name = c.matchWord('phrase') ? this.readLabelName(c) : null;
      if (name && c.atEnd()) return { phraseKey: name.key, nameSpan: name.span };
    }
    this.diagnostics.error(
      'parse.interrupts-cut-in',
      `Expected one line under \`interrupts ${person}:\`, \`phrase <key>\`, which is what \`${owner}\` says to cut in. To cut in with no words, leave off the \`:\`.`,
      body.length > 0 ? lineSpan(body[0]) : lineSpan(line),
    );
    return null;
  }

  /** The names in a run of tokens, split at commas and `and`, each as written. */
  private splitNames(tokens: readonly Token[], line: Line): string[] {
    const names: string[] = [];
    let current: Token[] = [];
    const close = (): void => {
      if (current.length > 0) names.push(tokensText(current, line));
      current = [];
    };
    for (const t of tokens) {
      if (t.kind === 'comma' || (t.kind === 'word' && t.text === 'and')) close();
      else current.push(t);
    }
    close();
    return names;
  }

  /**
   * ADR-329 D10: a goal line that is none of the step verbs is a `perform`
   * step when its first word lemma-matches a verb that opens a standard shape
   * or one of this file's own action grammar lines — the acting statement's
   * admission (`tryParseActStatement`), with the actor implied. The words are
   * carried raw for the analyzer to match, up to the step's `when`.
   *
   * @returns the step; null when the line is not a candidate
   */
  private tryParsePerformStep(line: Line): Extract<GoalStepAct, { kind: 'perform' }> | null {
    const first = line.tokens[0];
    const whenAt = line.tokens.findIndex((t, i) => i > 0 && t.kind === 'word' && t.text === 'when');
    const tokens = whenAt === -1 ? line.tokens : line.tokens.slice(0, whenAt);
    if (!first || first.kind !== 'word') return null;
    if (!tokens.every((t) => t.kind === 'word' || t.kind === 'number')) return null;
    const lexicon = stdlibActVerbs();
    const story = this.storyVerbLexicon();
    let opens = false;
    for (const lemma of verbLemmas(first.text)) {
      if (lexicon.has(lemma) || story.has(lemma)) { opens = true; break; }
    }
    if (!opens) return null;
    return { kind: 'perform', words: tokens.map((t) => ({ text: t.text, span: t.span })), span: lineSpan(line) };
  }

  /**
   * An `influence` block (ADR-310 D9): `influence <name>, <mode>, <range>`
   * with effect lines — `clouds focus`, `makes <axis> <word>`, and
   * `phrase <key> on witnessed|resisted|expired`. Slot classification is
   * the analyzer's gate.
   */
  private parseInfluenceBlock(): InfluenceDecl | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.matchWord('influence');
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error(
        'parse.influence-name',
        'Expected an influence name after `influence` (e.g. `influence seduction, passive, proximity`).',
        lineSpan(headLine),
      );
      this.skipBody(headLine.indent);
      return null;
    }
    const slots = this.parseWordSlots(c, 'influence', ', passive, proximity') ?? [];
    const whileCondition = c.matchWord('while') ? this.parseCondition(c, headLine) : null;
    if (!c.atEnd()) {
      this.diagnostics.error('parse.influence-header', `Unexpected trailing text in the \`influence\` header: \`${c.peek()!.text}\`.`, c.restSpan());
    }
    const decl: InfluenceDecl = {
      kind: 'influence',
      name: nameTok.text.toLowerCase(),
      slots,
      whileCondition,
      effects: [],
      span: lineSpan(headLine),
    };

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent <= headLine.indent) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      this.pos++;
      if (word === 'clouds' && lc.isWord('focus', 1)) {
        decl.effects.push({ kind: 'clouds-focus', span: lineSpan(line) });
        continue;
      }
      if (word === 'makes' && lc.isWord('them', 1)) {
        // ADR-423 D12: `makes them dislike Hale`.
        lc.next();
        lc.next();
        if (!feelingAhead(lc, 'make')) {
          this.diagnostics.error('parse.influence-feeling', `Expected a feeling after \`makes them\`: \`makes them dislike Hale\`, \`makes them very wary of Hale\`. The verbs are ${feelingVerbs('make').join(', ')}.`, lc.restSpan());
          continue;
        }
        const { feeling, strength } = this.parseFeeling(lc, 'make');
        const target = this.parseFeelingTarget(lc, feeling, (t) => t.kind === 'word' && (t.text === 'while' || t.text === 'when'));
        if (!target) continue;
        if (!lc.atEnd()) {
          this.diagnostics.error('parse.influence-feeling-trailing', `Unexpected words at the end of this feeling: \`${restText(lc)}\`. An influence says when it holds on its own line: \`influence ${decl.name}, passive, room while <condition>\`.`, lc.restSpan());
          continue;
        }
        decl.effects.push({ kind: 'makes-feeling', feeling: { feeling, strength, target, span: lineSpan(line) }, span: lineSpan(line) });
        continue;
      }
      if (word === 'makes') {
        lc.next();
        const axis = lc.next();
        const value = lc.next();
        if (!axis || axis.kind !== 'word' || !value || value.kind !== 'word' || !lc.atEnd()) {
          this.diagnostics.error('parse.influence-effect', 'Expected `makes <axis> <word>` (e.g. `makes mood distracted`).', lineSpan(line));
          continue;
        }
        decl.effects.push({ kind: 'makes', axis: axis.text.toLowerCase(), value: value.text.toLowerCase(), span: lineSpan(line) });
        continue;
      }
      if (word === 'phrase') {
        lc.next();
        const key = lc.next();
        if (!key || key.kind !== 'word' || !lc.matchWord('on')) {
          this.diagnostics.error('parse.influence-phrase', 'Expected `phrase <key> on witnessed|resisted|expired`.', lineSpan(line));
          continue;
        }
        const on = lc.next();
        if (!on || on.kind !== 'word' || (on.text !== 'witnessed' && on.text !== 'resisted' && on.text !== 'expired') || !lc.atEnd()) {
          this.diagnostics.error('parse.influence-phrase', 'Expected `on witnessed`, `on resisted`, or `on expired` after the phrase key.', lineSpan(line));
          continue;
        }
        decl.effects.push({ kind: 'phrase', key: key.text, nameSpan: key.span, on: on.text as 'witnessed' | 'resisted' | 'expired', span: lineSpan(line) });
        continue;
      }
      this.diagnostics.error(
        'parse.influence-line',
        `Unrecognized influence line: \`${line.raw.trim()}\` — expected \`clouds focus\`, \`makes <axis> <word>\`, \`makes them <feeling> <target>\`, or \`phrase <key> on witnessed|resisted|expired\`.`,
        lineSpan(line),
      );
    }
    return decl;
  }

  /** Tail of a `resists` line (ADR-310 D9): `<influence>[, except from <ref>]`. */
  private parseResistsTail(c: Cursor, line: Line): ResistsDecl | null {
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error('parse.resists-name', 'Expected an influence name after `resists` (e.g. `resists seduction`).', c.restSpan());
      return null;
    }
    let exceptFrom: NameRef | null = null;
    if (c.peek()?.kind === 'comma') {
      c.next();
      if (!c.matchWord('except') || !c.matchWord('from')) {
        this.diagnostics.error(
          'parse.resists-except',
          'Expected `except from <someone>` after the comma (e.g. `resists seduction, except from a woman`).',
          c.restSpan(),
        );
        return null;
      }
      exceptFrom = this.parseNameRef(c, () => false);
      if (exceptFrom.words.length === 0) {
        this.diagnostics.error('parse.resists-except', 'Expected a name or classifier after `except from`.', c.restSpan());
        return null;
      }
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.resists-trailing', `Unexpected trailing text in the \`resists\` line: \`${c.peek()!.text}\`.`, c.restSpan());
    }
    return { influence: nameTok.text.toLowerCase(), exceptFrom, span: lineSpan(line) };
  }

  /**
   * The tail of a `temperament` create-line (ADR-318 D3/D7). Structural
   * dispatch (one-token lookahead, the `starts` precedent): `temperament X
   * over …` is an inline anonymous ordering; anything else is a name, with
   * optional `with <pair> [and <pair>]…` overrides. Both forms take an
   * optional trailing `while <state>` binding.
   */
  private parseTemperamentTail(c: Cursor, line: Line): TemperamentDecl | null {
    let name: string | null = null;
    const pairs: ForcePairDecl[] = [];
    if (c.isWord('over', 1)) {
      const p = this.parseForcePair(c, line);
      if (!p) return null;
      pairs.push(p);
      while (c.matchWord('and')) {
        const q = this.parseForcePair(c, line);
        if (!q) return null;
        pairs.push(q);
      }
    } else {
      const nameTok = c.next();
      if (!nameTok || nameTok.kind !== 'word') {
        this.diagnostics.error(
          'parse.temperament-line',
          'Expected a temperament name or `<force> over <force>` after `temperament` (e.g. `temperament steadfast`, `temperament duty over fear`).',
          c.restSpan(),
        );
        return null;
      }
      name = nameTok.text.toLowerCase();
      if (c.matchWord('with')) {
        do {
          const q = this.parseForcePair(c, line);
          if (!q) return null;
          pairs.push(q);
        } while (c.matchWord('and'));
      }
    }
    let whileState: { word: string; span: Span } | null = null;
    if (c.matchWord('while')) {
      const st = c.next();
      if (!st || st.kind !== 'word') {
        this.diagnostics.error(
          'parse.temperament-while',
          'Expected one state word after `while` (e.g. `temperament steadfast while resolute`).',
          c.restSpan(),
        );
        return null;
      }
      whileState = { word: st.text.toLowerCase(), span: st.span };
    }
    if (!c.atEnd()) {
      this.diagnostics.error(
        'parse.temperament-line',
        `Unexpected \`${c.peek()!.text}\` in the \`temperament\` line — expected \`and <force> over <force>\`, \`while <state>\`, or end of line.`,
        c.restSpan(),
      );
      return null;
    }
    return { name, pairs, while: whileState, span: lineSpan(line) };
  }

  /** One `<force> over <force>` pair — structure only; force words resolve in the analyzer. */
  private parseForcePair(c: Cursor, line: Line): ForcePairDecl | null {
    const first = c.next();
    const over = c.next();
    const second = c.next();
    if (
      !first || first.kind !== 'word' ||
      !over || over.kind !== 'word' || over.text !== 'over' ||
      !second || second.kind !== 'word'
    ) {
      this.diagnostics.error(
        'parse.temperament-pair',
        'Expected `<force> over <force>` (e.g. `duty over fear`).',
        (first ?? over ?? second)?.span ?? lineSpan(line),
      );
      return null;
    }
    return {
      first: { word: first.text.toLowerCase(), span: first.span },
      second: { word: second.text.toLowerCase(), span: second.span },
      span: mergeSpans(first.span, second.span),
    };
  }

  /**
   * The tail of a `never` principle line (ADR-318 D4). Pre-comma words are
   * collected raw (the parser stays vocabulary-free — category and scope
   * split in the analyzer); the comma slot is `except <scope>`.
   */
  private parseNeverTail(c: Cursor, line: Line): NeverDecl | null {
    const words: Array<{ word: string; span: Span }> = [];
    while (c.peek()?.kind === 'word') {
      const t = c.next()!;
      words.push({ word: t.text.toLowerCase(), span: t.span });
    }
    if (words.length === 0) {
      this.diagnostics.error('parse.never-category', 'Expected an act category after `never` (e.g. `never lies`).', c.restSpan());
      return null;
    }
    let except: ExceptClauseDecl | null = null;
    if (c.peek()?.kind === 'comma') {
      c.next();
      const exceptTok = c.matchWord('except');
      if (!exceptTok) {
        this.diagnostics.error(
          'parse.never-except',
          'Expected `except <person>` after the comma (e.g. `never harms, except the Duke`).',
          c.restSpan(),
        );
        return null;
      }
      if (c.isWord('to') && c.isWord('protect', 1)) {
        const never = `never ${words.map((w) => w.word).join(' ')}`;
        this.diagnostics.error('parse.removed-except-to-protect', removedFormMessage('parse.removed-except-to-protect', never), c.restSpan());
        return null;
      }
      const scope = this.parseScopeRef(c, 'never-except');
      if (!scope) return null;
      const scopeSpan = scope.kind === 'anyone' ? scope.span : scope.ref.span;
      except = { scope, span: mergeSpans(exceptTok.span, scopeSpan) };
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.never-trailing', `Unexpected trailing text in the \`never\` line: \`${c.peek()!.text}\`.`, c.restSpan());
      return null;
    }
    return { words, except, span: lineSpan(line) };
  }

  /** One scope reference (ADR-310 D9/D10 grammar): `anyone`, a kind, or an entity. */
  private parseScopeRef(c: Cursor, context: string): ScopeRefDecl | null {
    if (c.isWord('anyone')) {
      const t = c.next()!;
      return { kind: 'anyone', span: t.span };
    }
    const ref = this.parseNameRef(c, () => false);
    if (ref.words.length === 0) {
      this.diagnostics.error(
        `parse.${context}-scope`,
        'Expected a scope — `anyone`, a kind (`a servant`), or an entity (`the children`).',
        c.restSpan(),
      );
      return null;
    }
    return { kind: 'ref', ref };
  }

  /** Raw one-word comma slots shared by `knows` and `thinks` lines. */
  private parseWordSlots(c: Cursor, construct: string, example: string): Array<{ word: string; span: Span }> | null {
    const slots: Array<{ word: string; span: Span }> = [];
    while (c.peek()?.kind === 'comma') {
      c.next();
      const slot = c.next();
      if (!slot || slot.kind !== 'word') {
        this.diagnostics.error(
          `parse.${construct}-slot`,
          `Expected a word after the comma in a \`${construct}\` line (e.g. \`${example}\`).`,
          c.restSpan(),
        );
        return null;
      }
      slots.push({ word: slot.text.toLowerCase(), span: slot.span });
    }
    return slots;
  }

  private finishPlacement(relation: Placement['relation'], c: Cursor, line: Line): Placement {
    // ADR-374 D2: a placement may list places — `, ` between them and a
    // final `and`. Which relation and which thing may take a list is the
    // analyzer's question; a one-place line is unchanged.
    const isAnd = (t: Token) => t.kind === 'word' && t.text === 'and';
    // ADR-376 D3: `at` followed by a number opens the coordinates tail, so
    // a place name stops there; `at` elsewhere stays part of the name.
    const isAt = (t: Token) => t.kind === 'word' && t.text === 'at' && c.peek(1)?.kind === 'number';
    const places: NameRef[] = [];
    for (;;) {
      const place = this.parseNameRef(c, (t) => isAnd(t) || isAt(t));
      places.push(place);
      if (c.peek()?.kind === 'comma') {
        c.next();
        c.matchWord('and'); // Oxford `and` after the comma
      } else if (!c.matchWord('and')) {
        break;
      }
    }
    if (places.some((p) => p.words.length === 0)) {
      this.diagnostics.error('parse.placement', 'Expected a place name.', lineSpan(line));
    }
    const [place, ...more] = places;
    const placement: Placement =
      more.length > 0 ? { kind: 'placement', relation, place, more, span: lineSpan(line) } : { kind: 'placement', relation, place, span: lineSpan(line) };
    // ADR-376 D3, D10: `in <expanse> at <x>, <y>` — a position in an expanse.
    // `parseNameRef` stops at `at`, so the tail is read here.
    if (c.isWord('at')) {
      const atTok = c.next()!;
      const x = c.next();
      const comma = c.next();
      const y = c.next();
      if (!x || x.kind !== 'number' || !comma || comma.kind !== 'comma' || !y || y.kind !== 'number' || !c.atEnd() || !Number.isInteger(Number(x.text)) || !Number.isInteger(Number(y.text))) {
        this.diagnostics.error('parse.placement-at', 'Expected `at <x>, <y>` after the place — two whole numbers.', c.atEnd() ? atTok.span : c.restSpan());
      } else {
        placement.at = { x: Number(x.text), y: Number(y.text), span: mergeSpans(atTok.span, y.span) };
      }
    }
    return placement;
  }

  /**
   * `<direction> is blocked [while <condition>]: <phrase-key>` (conditional
   * form: grammar log 2026-07-10, Phase B). A passage block's `blocked
   * [while <condition>]: <phrase>` line (ADR-380 D1) reads the same tail.
   * @param direction the compass word, or a passage key
   * @param line the line
   * @param inPassage true for a passage block's line, which begins at `blocked`
   */
  private parseBlockedExit(direction: string, line: Line, inPassage = false): BlockedExitDecl | null {
    const c = new Cursor(line.tokens, line);
    if (!inPassage) {
      c.next(); // direction
      c.next(); // is
    }
    c.next(); // blocked
    let condition: ConditionNode | null = null;
    if (c.matchWord('while') || c.isWord('during')) {
      const condTokens: Token[] = [];
      while (!c.atEnd() && c.peek()!.kind !== 'colon') condTokens.push(c.next()!);
      condition = this.parseCondition(new Cursor(condTokens, line), line);
    }
    const colon = c.next();
    if (!colon || colon.kind !== 'colon') {
      this.diagnostics.error('parse.blocked-exit', 'Expected `: <phrase-key>` after `is blocked`.', lineSpan(line));
      return null;
    }
    const name = this.readLabelName(c); // label-key = single WORD (ADR-254; readLabelKey rejects dots)
    if (!name) {
      this.diagnostics.error('parse.blocked-exit', 'Expected a phrase key after `is blocked:`.', lineSpan(line));
      return null;
    }
    return { kind: 'blocked-exit', direction, phraseKey: name.key, nameSpan: name.span, condition, span: lineSpan(line) };
  }

  /**
   * `<direction> is deadly [while <condition>]: <phrase-key>` (ADR-227) —
   * mirrors the blocked-exit grammar exactly; a passage block's `deadly:
   * <phrase>` line (ADR-380 D1) reads the same tail.
   * @param direction the compass word, or a passage key
   * @param line the line
   * @param inPassage true for a passage block's line, which begins at `deadly`
   */
  private parseDeadlyExit(direction: string, line: Line, inPassage = false): DeadlyExitDecl | null {
    const c = new Cursor(line.tokens, line);
    if (!inPassage) {
      c.next(); // direction
      c.next(); // is
    }
    c.next(); // deadly
    let condition: ConditionNode | null = null;
    if (c.matchWord('while') || c.isWord('during')) {
      const condTokens: Token[] = [];
      while (!c.atEnd() && c.peek()!.kind !== 'colon') condTokens.push(c.next()!);
      condition = this.parseCondition(new Cursor(condTokens, line), line);
    }
    const colon = c.next();
    if (!colon || colon.kind !== 'colon') {
      this.diagnostics.error('parse.deadly-exit', 'Expected `: <phrase-key>` after `is deadly`.', lineSpan(line));
      return null;
    }
    const name = this.readLabelName(c); // label-key = single WORD (ADR-254; readLabelKey rejects dots)
    if (!name) {
      this.diagnostics.error('parse.deadly-exit', 'Expected a phrase key after `is deadly:`.', lineSpan(line));
      return null;
    }
    return { kind: 'deadly-exit', direction, phraseKey: name.key, nameSpan: name.span, condition, span: lineSpan(line) };
  }

  /**
   * A composition line: comma-separated kind and trait terms, each with an
   * optional `with` configuration and `while` condition, plus `starts
   * <state>` initializers. On a folded `create` head (ADR-362 D1) the kind
   * term ends at its noun, so the words after it are `parse.create-trailing`
   * (D5: `create the Den, a room by the sea` quotes `by the sea`); trait
   * terms read as they do on any line, several words included. An unfolded
   * kind line keeps reading words as it always has, and reports the whole
   * run as an unknown kind noun.
   * @param c the cursor, at the first term
   * @param line the line, for spans
   * @param startsStates where `starts <state>` initializers are collected
   * @param mode `'line'` for a line of the block, `'folded-head'` after the
   *   comma on a `create` line
   */
  private parseCompositionLine(
    c: Cursor,
    line: Line,
    startsStates: StartsStateDecl[],
    mode: 'line' | 'folded-head' = 'line',
  ): CompositionItem[] {
    const items: CompositionItem[] = [];
    while (!c.atEnd()) {
      const startTok = c.peek()!;

      // `starts <state>` initializer clause (ADR-231 D5a) — one-token
      // lookahead on the `starts` word Chord already owns: a known state
      // word (`locked`, `open`, …) initializes the paired trait's initial
      // value; `in` is the placement line's spelling and can't ride a
      // composition list; anything else is its own parse error, never a
      // silent pass into trait-name resolution.
      if (c.isWord('starts')) {
        const startsTok = c.next()!;
        const stateTok = c.peek();
        if (stateTok && stateTok.kind === 'word' && STARTS_STATE_PAIRINGS.has(stateTok.text)) {
          c.next();
          startsStates.push({
            kind: 'starts-state',
            state: stateTok.text,
            span: mergeSpans(startsTok.span, stateTok.span),
          });
          if (c.peek()?.kind === 'comma') {
            c.next();
            continue;
          }
          break;
        }
        if (stateTok && stateTok.kind === 'word' && stateTok.text === 'in') {
          this.diagnostics.error(
            'parse.starts-state',
            '`starts in <place>` is a placement line of its own — it cannot ride a composition list.',
            mergeSpans(startsTok.span, stateTok.span),
          );
        } else {
          const known = [...STARTS_STATE_PAIRINGS.keys()].join(', ');
          this.diagnostics.error(
            'parse.starts-state',
            stateTok
              ? `\`${stateTok.text}\` is not a state \`starts\` can initialize — known states: ${known} (placement is \`starts in <place>\`).`
              : `Expected a state after \`starts\` — known states: ${known} (placement is \`starts in <place>\`).`,
            stateTok ? stateTok.span : startsTok.span,
          );
        }
        while (!c.atEnd()) c.next(); // resynchronize: one mistake, one diagnostic
        break;
      }

      // ADR-372 D5: `costs <amount> <currency>` — a price, spent from the
      // buyer's own counter named by the currency word. Lowered to the
      // `costs` adjective with `price` and `currency` settings.
      if (c.isWord('costs')) {
        const costsTok = c.next()!;
        const amountTok = c.peek();
        const currencyTok = c.peek(1);
        if (amountTok?.kind === 'number' && currencyTok?.kind === 'word') {
          c.next();
          c.next();
          items.push({
            kind: 'composition',
            article: null,
            words: ['costs'],
            config: [
              { key: ['price'], value: amountTok.text, valueKind: 'number', span: amountTok.span },
              { key: ['currency'], value: currencyTok.text, valueKind: 'word', span: currencyTok.span },
            ],
            condition: null,
            span: mergeSpans(costsTok.span, currencyTok.span),
          });
          if (c.peek()?.kind === 'comma') {
            c.next();
            continue;
          }
          break;
        }
        this.diagnostics.error(
          'parse.costs',
          'Expected `costs <amount> <currency>` — a whole number and the counter it spends, e.g. `costs 3 credits`.',
          amountTok ? amountTok.span : costsTok.span,
        );
        while (!c.atEnd()) c.next(); // resynchronize: one mistake, one diagnostic
        break;
      }

      // ADR-409 D3: `plural of <singular>` / `singular of <plural>` — the
      // author writes the name's other form, one name of one or more words.
      // Lowered to the `plural` or `singular` adjective with that form under
      // the key `of`. A bare `plural`/`singular` takes the ordinary path.
      if ((c.isWord('plural') || c.isWord('singular')) && c.isWord('of', 1)) {
        const declaredTok = c.next()!;
        const ofTok = c.next()!;
        const formWords: string[] = [];
        let firstTok: Token | null = null;
        let lastTok = ofTok;
        while (!c.atEnd() && c.peek()!.kind === 'word' && !c.isWord('with') && !c.isWord('while')) {
          lastTok = c.next()!;
          firstTok ??= lastTok;
          formWords.push(lastTok.text);
        }
        if (firstTok && (c.atEnd() || c.peek()?.kind === 'comma')) {
          items.push({
            kind: 'composition',
            article: null,
            words: [declaredTok.text],
            config: [{ key: ['of'], value: formWords.join(' '), valueKind: 'word', span: mergeSpans(firstTok.span, lastTok.span) }],
            condition: null,
            span: mergeSpans(declaredTok.span, lastTok.span),
          });
          if (c.peek()?.kind === 'comma') {
            c.next();
            continue;
          }
          break;
        }
        const badSpan = firstTok ? mergeSpans(firstTok.span, lastTok.span) : mergeSpans(declaredTok.span, ofTok.span);
        this.diagnostics.error(
          'parse.singular-plural-of',
          `Expected \`${declaredTok.text} of <form>\` — the name's other form, e.g. \`plural of cactus\` or \`singular of mice\`.`,
          badSpan,
        );
        // The declaration stands with no form, so the analyzer does not also
        // report the block as declaring neither singular nor plural: one mistake, one diagnostic.
        items.push({
          kind: 'composition',
          article: null,
          words: [declaredTok.text],
          config: [{ key: ['of'], value: '', valueKind: 'word', span: badSpan }],
          condition: null,
          span: mergeSpans(declaredTok.span, lastTok.span),
        });
        while (!c.atEnd()) c.next(); // resynchronize
        break;
      }

      // ADR-373 D1: `attached to <the thing>` — the anchor is the adjective's
      // single-entity value (the keyless `with` form, spelled `to`). Lowered
      // to the `attached` adjective with that value under the empty key.
      if (c.isWord('attached')) {
        const attachedTok = c.next()!;
        const toTok = c.peek();
        const nameTok = c.peek(1);
        if (toTok?.kind === 'word' && toTok.text === 'to' && nameTok?.kind === 'word') {
          c.next(); // to
          if (ARTICLES.has(nameTok.text)) c.next();
          const nameWords: string[] = [];
          let lastTok = nameTok;
          while (!c.atEnd() && c.peek()!.kind === 'word') {
            lastTok = c.next()!;
            nameWords.push(lastTok.text);
          }
          if (nameWords.length > 0) {
            items.push({
              kind: 'composition',
              article: null,
              words: ['attached'],
              config: [{ key: [], value: nameWords.join(' '), valueKind: 'name', span: mergeSpans(nameTok.span, lastTok.span) }],
              condition: null,
              span: mergeSpans(attachedTok.span, lastTok.span),
            });
            if (c.peek()?.kind === 'comma') {
              c.next();
              continue;
            }
            break;
          }
        }
        this.diagnostics.error(
          'parse.attached-to',
          'Expected `attached to <the thing>` — the thing it is fixed to, e.g. `attached to the sorting machine`.',
          toTok ? toTok.span : attachedTok.span,
        );
        while (!c.atEnd()) c.next(); // resynchronize: one mistake, one diagnostic
        break;
      }

      // ADR-374 D10: `powered by <the thing> [and <the thing>]` — the device
      // has power while every named thing is inside it. Lowered to the
      // `powered` adjective, one keyless entity value per power source.
      if (c.isWord('powered')) {
        const poweredTok = c.next()!;
        const byTok = c.peek();
        const sources: ConfigSetting[] = [];
        let lastTok = poweredTok;
        if (byTok?.kind === 'word' && byTok.text === 'by') {
          c.next(); // by
          for (;;) {
            const nameTok = c.peek();
            if (nameTok?.kind !== 'word') break;
            if (ARTICLES.has(nameTok.text)) c.next();
            const nameWords: string[] = [];
            let nameEnd = nameTok;
            while (!c.atEnd() && c.peek()!.kind === 'word' && !c.isWord('and')) {
              nameEnd = c.next()!;
              nameWords.push(nameEnd.text);
            }
            if (nameWords.length === 0) break;
            sources.push({ key: [], value: nameWords.join(' '), valueKind: 'name', span: mergeSpans(nameTok.span, nameEnd.span) });
            lastTok = nameEnd;
            if (!c.matchWord('and')) break;
          }
        }
        if (sources.length > 0 && (c.atEnd() || c.peek()?.kind === 'comma')) {
          items.push({
            kind: 'composition',
            article: null,
            words: ['powered'],
            config: sources,
            condition: null,
            span: mergeSpans(poweredTok.span, lastTok.span),
          });
          if (c.peek()?.kind === 'comma') {
            c.next();
            continue;
          }
          break;
        }
        this.diagnostics.error(
          'parse.powered-by',
          'Expected `powered by <the thing>` — what it needs inside it to run, e.g. `powered by the battery` or `powered by the cell and the spare cell`.',
          byTok ? byTok.span : poweredTok.span,
        );
        while (!c.atEnd()) c.next(); // resynchronize: one mistake, one diagnostic
        break;
      }

      // ADR-392 D2: `wearable on the <part>` — where a placed wearable sits.
      // The keyless-setting shape with the preposition `on` and a bare-word
      // value (one or more words, the author's), stored under the key `on`
      // so a later `over` can sit beside it. A bare `wearable` takes the
      // ordinary adjective path below.
      if (c.isWord('wearable') && c.isWord('on', 1)) {
        const wearableTok = c.next()!;
        const onTok = c.next()!;
        const articleTok = c.peek();
        if (articleTok?.kind === 'word' && ARTICLES.has(articleTok.text)) {
          c.next(); // article
          const partWords: string[] = [];
          let lastTok = articleTok;
          while (!c.atEnd() && c.peek()!.kind === 'word' && !c.isWord('with') && !c.isWord('while')) {
            lastTok = c.next()!;
            partWords.push(lastTok.text);
          }
          if (partWords.length > 0) {
            items.push({
              kind: 'composition',
              article: null,
              words: ['wearable'],
              config: [{ key: ['on'], value: partWords.join(' '), valueKind: 'word', span: mergeSpans(articleTok.span, lastTok.span) }],
              condition: null,
              span: mergeSpans(wearableTok.span, lastTok.span),
            });
            if (c.peek()?.kind === 'comma') {
              c.next();
              continue;
            }
            break;
          }
        }
        this.diagnostics.error(
          'parse.wearable-on',
          'Expected `wearable on the <part>` — the body part it is worn on, e.g. `wearable on the head`.',
          articleTok ? articleTok.span : onTok.span,
        );
        while (!c.atEnd()) c.next(); // resynchronize: one mistake, one diagnostic
        break;
      }

      let article: string | null = null;
      const first = c.peek();
      if (first && first.kind === 'word' && ARTICLES.has(first.text)) {
        article = first.text;
        c.next();
      }
      const words: string[] = [];
      // A kind noun is one word; a trait term may be several (`very
      // impulsive`, ADR-310). On a folded head the kind term therefore ends
      // at its noun, and words after it are trailing (D5).
      const oneWord = mode === 'folded-head' && article !== null;
      while (!c.atEnd() && c.peek()!.kind === 'word' && !c.isWord('with') && !c.isWord('while')) {
        if (c.peek()!.kind !== 'word') break;
        words.push(c.next()!.text);
        if (c.peek()?.kind === 'comma' || oneWord) break;
      }
      if (oneWord && c.peek()?.kind === 'word' && !c.isWord('with') && !c.isWord('while')) {
        this.createTrailing(c);
        while (!c.atEnd()) c.next();
      }
      const config: ConfigSetting[] = [];
      let condition: ConditionNode | null = null;
      if (c.matchWord('with')) {
        const settings = this.parseConfigSettings(c, line);
        if (article !== null) {
          // ADR-369 D2a: a kind noun takes no `with` settings. The three the
          // loader once read get a fix-it naming the `holds <n>` line; any
          // other names the mistake.
          this.reportKindSetting(words.join(' '), settings, line);
        } else {
          config.push(...settings);
        }
      }
      if (c.matchWord('while') || c.isWord('during')) {
        condition = this.parseCondition(c, line);
      }
      const endTok = c.tokens[c.i - 1] ?? startTok;
      if (words.length === 0) {
        this.diagnostics.error('parse.composition', 'Expected a kind or trait name.', lineSpan(line));
        break;
      }
      items.push({
        kind: 'composition',
        article,
        words,
        config,
        condition,
        span: mergeSpans(startTok.span, endTok.span),
      });
      if (c.peek()?.kind === 'comma') c.next();
      else break;
    }
    if (!c.atEnd()) {
      if (mode === 'folded-head') this.createTrailing(c);
      else this.diagnostics.error('parse.composition-trailing', `Unexpected trailing text in composition line: \`${c.peek()!.text}\`.`, c.restSpan());
    }
    return items;
  }

  /**
   * ADR-369 D2a: `a <kind> with …` is an error. `max items`, `max weight`
   * and `capacity` were the settings the loader read and are
   * `parse.removed-capacity-setting`, whose fix-it is the `holds <n>` line;
   * any other setting on a kind noun is `parse.kind-setting`.
   */
  private reportKindSetting(kindWord: string, settings: ConfigSetting[], line: Line): void {
    const first = settings[0];
    const span = first ? mergeSpans(first.span, settings[settings.length - 1].span) : lineSpan(line);
    const key = first ? first.key.join(' ') : '';
    if (REMOVED_CAPACITY_SETTINGS.has(key)) {
      const count = /^\d+$/.test(first.value) ? first.value : '<n>';
      this.diagnostics.error(
        'parse.removed-capacity-setting',
        removedFormMessage('parse.removed-capacity-setting', key, count),
        span,
      );
      return;
    }
    this.diagnostics.error(
      'parse.kind-setting',
      `A kind takes no \`with\` settings — \`${kindWord}\` is a kind. A setting belongs to an adjective (\`lockable with the iron key\`); a capacity is its own line (\`holds <n>\`).`,
      span,
    );
  }

  private parseConfigSettings(c: Cursor, line: Line): ConfigSetting[] {
    const settings: ConfigSetting[] = [];
    for (;;) {
      const startTok = c.peek();
      // Ratchet R3 (ADR-234 D6): an article directly after `with`/`and`
      // starts the adjective's single-entity config value — no keyword
      // (`lockable with the iron key`). Keyed named fields (`with food the
      // handful of feed` on authored traits) still parse below: their key
      // words come first, so the article is not in first position.
      if (startTok && startTok.kind === 'word' && ARTICLES.has(startTok.text)) {
        c.next(); // article
        const nameWords: string[] = [];
        let lastTok = startTok;
        while (!c.atEnd() && c.peek()!.kind === 'word' && !c.isWord('and') && !c.isWord('while')) {
          lastTok = c.next()!;
          nameWords.push(lastTok.text);
        }
        if (nameWords.length === 0) {
          this.diagnostics.error('parse.config-value', 'Expected an entity name after the article.', c.restSpan());
          break;
        }
        settings.push({
          key: [],
          value: nameWords.join(' '),
          valueKind: 'name',
          span: mergeSpans(startTok.span, lastTok.span),
        });
        if (!c.matchWord('and')) break;
        continue;
      }
      const key: string[] = [];
      while (!c.atEnd() && c.peek()!.kind === 'word' && !c.isWord('and') && !c.isWord('while')) {
        const t = c.peek()!;
        // An article starts an entity-name value (`with food the handful of
        // feed`, Phase B) — everything after it is the value.
        if (ARTICLES.has(t.text) && key.length > 0) break;
        // Otherwise the last token of a setting is its value; words before
        // it are the key.
        const after = c.peek(1);
        const isValuePosition = !after || after.kind === 'comma' || (after.kind === 'word' && (after.text === 'and' || after.text === 'while'));
        if (isValuePosition && key.length > 0) break;
        key.push(t.text);
        c.next();
      }
      const articleTok = c.peek();
      if (articleTok && articleTok.kind === 'word' && ARTICLES.has(articleTok.text) && key.length > 0) {
        c.next(); // article
        const nameWords: string[] = [];
        let lastTok = articleTok;
        while (!c.atEnd() && c.peek()!.kind === 'word' && !c.isWord('and') && !c.isWord('while')) {
          lastTok = c.next()!;
          nameWords.push(lastTok.text);
        }
        if (nameWords.length === 0) {
          this.diagnostics.error('parse.config-value', 'Expected an entity name after the article.', c.restSpan());
          break;
        }
        // Ratchet R3 (ADR-234 D6): the `key`/`tool` config keywords are
        // removed — the entity is written directly after `with`. One form
        // per concept (Given 7); the fix-it names the replacement.
        if (key.length === 1 && (key[0] === 'key' || key[0] === 'tool')) {
          this.diagnostics.error(
            'parse.removed-config-keyword',
            removedFormMessage('parse.removed-config-keyword', key[0], nameWords.join(' ')),
            startTok ? mergeSpans(startTok.span, lastTok.span) : lastTok.span,
          );
          if (!c.matchWord('and')) break;
          continue;
        }
        settings.push({
          key,
          value: nameWords.join(' '),
          valueKind: 'name',
          span: startTok ? mergeSpans(startTok.span, lastTok.span) : lastTok.span,
        });
        if (!c.matchWord('and')) break;
        continue;
      }
      // ADR-423 change 4: a list of rooms is a section of its own.
      const bracketTok = c.peek();
      if (bracketTok && bracketTok.kind === 'lbracket' && key.length > 0) {
        let lastTok: Token = bracketTok;
        while (!c.atEnd() && lastTok.kind !== 'rbracket') lastTok = c.next()!;
        this.diagnostics.error(
          'parse.removed-bracketed-list',
          removedFormMessage('parse.removed-bracketed-list', key.join(' ')),
          startTok ? mergeSpans(startTok.span, lastTok.span) : lastTok.span,
        );
        if (!c.matchWord('and')) break;
        continue;
      }
      const valueTok = c.peek();
      // ADR-423 change 3: one word alone (`lockable with Excalibur`) may be a
      // name with no article. The analyzer knows which words take one.
      if (key.length > 0 && startTok && (!valueTok || valueTok.kind === 'comma' || c.isWord('and') || c.isWord('while'))) {
        settings.push({ key: [], value: key.join(' '), valueKind: 'word', span: startTok.span });
        if (!c.matchWord('and')) break;
        continue;
      }
      if (!valueTok || (valueTok.kind !== 'number' && valueTok.kind !== 'string' && valueTok.kind !== 'word')) {
        this.diagnostics.error('parse.config-value', 'Expected a value to end this `with` setting.', c.restSpan());
        break;
      }
      c.next();
      settings.push({
        key,
        value: valueTok.text,
        valueKind: valueTok.kind as ConfigSetting['valueKind'],
        span: startTok ? mergeSpans(startTok.span, valueTok.span) : valueTok.span,
      });
      if (!c.matchWord('and')) break;
    }
    return settings;
  }

  /**
   * Parse a phrase-override header and its indented body.
   *
   * @param line the header line, already validated by the caller
   * @param head an alternate header spelling whose words are consumed in place
   *   of `phrase <key>`, binding a reserved key — `room name` (ADR-349 D15).
   *   Omitted for the ordinary `phrase <key>` form.
   * @returns the override; diagnostics are reported, never thrown
   */
  private parsePhraseOverride(line: Line, head?: { words: string[]; key: string }): PhraseOverride {
    const c = new Cursor(line.tokens, line);
    let key: string;
    let nameSpan: Span;
    if (head) {
      const words = head.words.map((w) => c.matchWord(w)).filter((t): t is Token => t !== null);
      key = head.key;
      // A head spelled in Chord's own words (`room name`); the span covers them.
      nameSpan = words.length ? mergeSpans(words[0].span, words[words.length - 1].span) : lineSpan(line);
    } else {
      c.matchWord('phrase');
      // Key word validated by the caller; phrase-key = WORD { "." WORD } (ADR-231 D1b).
      const name = this.readLabelName(c)!;
      key = name.key;
      nameSpan = name.span;
    }

    // CP3: optional `, <strategy>` (the Z5 adverb set, retired fix-its
    // included) — `phrase present, cycling:`.
    let strategy: string | null = null;
    if (c.peek()?.kind === 'comma') {
      c.next();
      const s = c.next();
      if (s && s.kind === 'word' && STRATEGIES.has(s.text)) {
        strategy = s.text;
      } else if (s && s.kind === 'word' && RETIRED_STRATEGIES[s.text]) {
        this.diagnostics.error(
          'parse.phrase-strategy-retired',
          removedFormMessage('parse.phrase-strategy-retired', s.text, RETIRED_STRATEGIES[s.text]),
          s.span,
        );
      } else {
        this.diagnostics.error('parse.phrase-strategy', 'Expected a strategy (randomly, cycling, stopping, sticky, first-time) after the comma.', s?.span ?? c.restSpan());
      }
    }

    // Z3b: optional `while <condition>` up to the colon — `phrase detail
    // while it is on:` (`it` = the owner; the analyzer resolves).
    let condition: ConditionNode | null = null;
    if (c.isWord('while') || c.isWord('during')) {
      if (c.isWord('while')) c.next();
      const condTokens: Token[] = [];
      while (!c.atEnd() && c.peek()!.kind !== 'colon') condTokens.push(c.next()!);
      condition = this.parseCondition(new Cursor(condTokens, line), line);
    }
    if (c.peek()?.kind === 'colon') {
      c.next();
    } else {
      this.diagnostics.error(
        'parse.phrase-override-colon',
        `Expected \`:\` to end the \`${head ? head.words.join(' ') : 'phrase'}\` header.`,
        c.restSpan(),
      );
    }

    const variants: TextValue[] = [];
    const str = c.peek();
    if (str && str.kind === 'string') {
      c.next();
      this.reportSameLineText(str.span);
      variants.push(this.textFromString(str)); // recovery: keep the text so analysis continues
    } else {
      // First variant, then `or`-separated further variants (CP3): `or`
      // stands alone at the SAME indent as the `phrase` header line.
      variants.push(this.parseProseParagraph(line.indent + 1, line.indent));
      for (;;) {
        const next = this.lines[this.pos];
        if (!next || next.indent !== line.indent || firstWord(next) !== 'or' || next.tokens.length !== 1) break;
        this.pos++;
        variants.push(this.parseProseParagraph(line.indent + 1, line.indent));
      }
    }
    const last = variants[variants.length - 1];
    return {
      kind: 'phrase-override',
      key,
      nameSpan,
      strategy,
      condition,
      variants,
      span: mergeSpans(lineSpan(line), last?.span ?? lineSpan(line)),
    };
  }

  /** Same-line phrase text (quoted or bare) was removed — grammar log 2026-07-10. */
  private reportSameLineText(span: Span): void {
    this.diagnostics.error(
      'parse.phrase-text-form',
      removedFormMessage('parse.phrase-text-form'),
      span,
    );
  }

  private parseCommaWords(c: Cursor): string[] {
    const out: string[] = [];
    let current: string[] = [];
    while (!c.atEnd()) {
      const t = c.next()!;
      if (t.kind === 'comma') {
        if (current.length) out.push(current.join(' '));
        current = [];
      } else {
        current.push(t.text);
      }
    }
    if (current.length) out.push(current.join(' '));
    return out;
  }

  /**
   * A comma-separated list of entity name references, Oxford-`and` welcome
   * (`the Clearing, the Forest Path, and the Canyon View`). Each reference
   * keeps its own article and span; an empty list is a parse error.
   */
  private parseNameRefList(c: Cursor, line: Line): NameRef[] {
    const refs: NameRef[] = [];
    for (;;) {
      const ref = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'and');
      if (ref.words.length === 0) {
        this.diagnostics.error('parse.name-list', 'Expected an entity name.', c.atEnd() ? lineSpan(line) : c.restSpan());
        break;
      }
      refs.push(ref);
      if (c.peek()?.kind === 'comma') {
        c.next();
        c.matchWord('and'); // Oxford `and` after the comma
      } else if (!c.matchWord('and')) {
        break;
      }
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.name-list', `Unexpected trailing text in name list: \`${c.peek()!.text}\`.`, c.restSpan());
    }
    return refs;
  }

  private parseStateList(c: Cursor): StateName[] {
    const out: StateName[] = [];
    while (!c.atEnd()) {
      const t = c.next()!;
      if (t.kind === 'word') out.push({ name: t.text, span: t.span });
      else if (t.kind !== 'comma') {
        this.diagnostics.error('parse.states', 'Expected a comma-separated list of state names.', t.span);
      }
    }
    return out;
  }

  // ------------------------------------------------------------------ prose

  /**
   * Collect a prose block: consecutive lines at indent >= minIndent. When
   * `strictlyAbove` is given, lines must be indented strictly deeper than it
   * (phrase-entry values, variants, overrides) — and in that mode a blank
   * line starts a new PARAGRAPH (`\n\n` in the text) instead of ending the
   * block (grammar log 2026-07-10), since the block is already delimited by
   * shallower-indented lines. In minIndent mode (create-block descriptions)
   * a blank line still ends the block — the create loop merges consecutive
   * bare paragraphs itself, keeping keyword lines out of prose.
   */
  private parseProseParagraph(minIndent: number, strictlyAbove?: number): TextValue {
    const paragraphs: string[][] = [];
    let current: string[] = [];
    // The same paragraph with each line's place, for the bracket check.
    let currentRun: ProseLine[] = [];
    const markers: TextMarker[] = [];
    let span: Span | null = null;
    let first = true;

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const deepEnough = strictlyAbove !== undefined ? line.indent > strictlyAbove : line.indent >= minIndent;
      if (!deepEnough) break;
      if (!first && line.afterBlank) {
        if (strictlyAbove === undefined) break;
        paragraphs.push(current);
        current = [];
        this.noteProse(currentRun);
        currentRun = [];
      }
      this.pos++;
      const text = line.raw.trim();
      this.extractMarkers(line, markers);
      current.push(text);
      currentRun.push(proseLine(line.raw, line.lineNo, text));
      span = span ? mergeSpans(span, lineSpan(line)) : lineSpan(line);
      first = false;
    }
    if (current.length) paragraphs.push(current);
    this.noteProse(currentRun);

    return {
      kind: 'text',
      form: 'prose',
      text: paragraphs.map((p) => p.join(' ')).join('\n\n'),
      markers,
      span: span ?? spanOf(this.lines[this.pos - 1]?.lineNo ?? 1, 1),
    };
  }

  /**
   * Collect a verbatim block (`define phrase X, verbatim`): every line
   * deeper than the head line, with line structure, interior blank lines,
   * and relative indentation preserved exactly. The common leading indent
   * is stripped; lines join with `\n`.
   */
  private parseVerbatimBlock(): TextValue {
    const collected: Array<{ raw: string; blankBefore: boolean }> = [];
    const markers: TextMarker[] = [];
    let span: Span | null = null;
    let first = true;

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      // Only a column-1 line (`or`, the next top-level block) ends the
      // block — verbatim content may contain any words, including `end`.
      if (line.indent === 0) break;
      collected.push({ raw: line.raw, blankBefore: !first && line.afterBlank });
      this.extractMarkers(line, markers);
      span = span ? mergeSpans(span, lineSpan(line)) : lineSpan(line);
      this.pos++;
      first = false;
    }

    const common = Math.min(...collected.map((l) => l.raw.length - l.raw.trimStart().length));
    const lines: string[] = [];
    for (const l of collected) {
      if (l.blankBefore) lines.push('');
      lines.push(l.raw.slice(common).trimEnd());
    }

    return {
      kind: 'text',
      form: 'verbatim',
      text: lines.join('\n'),
      markers,
      span: span ?? spanOf(this.lines[this.pos - 1]?.lineNo ?? 1, 1),
    };
  }

  private extractMarkers(line: Line, into: TextMarker[]): void {
    const re = /\{([^}]*)\}/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(line.raw)) !== null) {
      into.push({ content: m[1], span: spanOf(line.lineNo, m.index + 1, m[0].length) });
    }
  }

  /** Error-recovery only: a removed same-line quoted value, kept as prose text. */
  private textFromString(tok: Token): TextValue {
    const markers: TextMarker[] = [];
    const re = /\{([^}]*)\}/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(tok.text)) !== null) {
      markers.push({ content: m[1], span: spanOf(tok.span.line, tok.span.column + 1 + m.index, m[0].length) });
    }
    return { kind: 'text', form: 'prose', text: tok.text, markers, span: tok.span };
  }

  // ---------------------------------------------------------------- define

  private parseDefine(): Declaration | null {
    const line = this.lines[this.pos];
    const sub = line.tokens[1];
    const subWord = sub && sub.kind === 'word' ? sub.text : null;
    switch (subWord) {
      case 'condition':
        return this.parseDefineCondition();
      case 'phrase':
        return this.parseDefinePhrase();
      case 'phrasebook':
        // ADR-245/250 D1 (David 2026-07-21) — named, predicated phrase
        // collections; entries reuse the phrase-override grammar.
        return this.parseDefinePhrasebook();
      case 'phrases':
        return this.parseDefinePhrases();
      case 'verb':
        // ADR-270 D7 (2026-07-26): `define verb` is removed — the alteration
        // model subsumes it generally (Chord 3.0.0).
        this.diagnostics.error(
          'parse.removed-define-verb',
          removedFormMessage('parse.removed-define-verb'),
          lineSpan(line),
        );
        this.recoverToTopLevel(true);
        return null;
      case 'text':
        // ADR-361 D1: the text hatch is removed — Chord's syntax is closed,
        // so varying text is a phrase with a strategy, written in Chord.
        this.diagnostics.error(
          'parse.removed-text-hatch',
          removedFormMessage('parse.removed-text-hatch'),
          lineSpan(line),
        );
        this.pos++;
        return null;
      case 'flag':
        // Removed — given 8 (ratchet 2026-07-11).
        this.diagnostics.error(
          'parse.removed-flag',
          removedFormMessage('parse.removed-flag'),
          lineSpan(line),
        );
        this.recoverToTopLevel(true);
        return null;
      case 'trait':
        return this.parseDefineTrait();
      case 'action':
        return this.parseDefineAction();
      case 'chain':
        // ADR-361 D1: the chain hatch is removed with the other hatches. Chord
        // has no way to replace a stdlib event chain, so the message says the
        // behavior needs support in the language rather than offering a form.
        this.diagnostics.error(
          'parse.removed-chain-hatch',
          removedFormMessage('parse.removed-chain-hatch'),
          lineSpan(line),
        );
        this.pos++;
        return null;
      case 'behavior':
        // ADR-235 D2 (removal, 2026-07-18): the behavior hatch carried no
        // trait/action binding key, so it structurally could never fire —
        // removed rather than repaired. ADR-361 D1 dropped its pointer to the
        // action hatch, which went too.
        this.diagnostics.error(
          'parse.removed-behavior-hatch',
          removedFormMessage('parse.removed-behavior-hatch'),
          lineSpan(this.lines[this.pos]),
        );
        this.pos++;
        return null;
      case 'score':
        // Removed — ratchet D12/CP5 (2026-07-11).
        this.diagnostics.error(
          'parse.removed-score',
          removedFormMessage('parse.removed-score'),
          lineSpan(line),
        );
        this.recoverToTopLevel(true);
        return null;
      case 'sequence':
        return this.parseDefineSequence();
      case 'timer':
        // ADR-325 D3a: a named-turn timer.
        return this.parseDefineTimer();
      case 'counter':
        // ADR-264: a story-global numeric counter.
        return this.parseDefineCounter();
      case 'machine':
        // ADR-215 `use state-machines` depth (spelling A, 2026-07-18) —
        // the `use` requirement is the analyzer's gate.
        return this.parseDefineMachine();
      case 'sound':
      case 'image':
      case 'music':
        // ADR-216 declared assets — DATA references, never hatches.
        return this.parseDefineAsset(subWord as 'sound' | 'image' | 'music');
      case 'ambient':
      case 'layer':
        // ADR-241 D2 — named family channels (an ambient bed / an image
        // layer), one-liners beside the asset declarations.
        return this.parseDefineFamilyChannel(subWord as 'ambient' | 'layer');
      case 'channel':
        // ADR-216 custom channels (spelling A, 2026-07-18) — data projections.
        return this.parseDefineChannel();
      case 'chapters':
        // ADR-330 D1 — the chapter table; `use chapters` is the analyzer's gate.
        return this.parseDefineChapters();
      case 'browser':
        // ADR-414 D3 — the story's own bracket names.
        return this.parseDefineBrowserClasses();
      case 'fact':
        // ADR-310 D14 — a closed value set for valued beliefs.
        return this.parseDefineFact();
      case 'temperament':
        // ADR-318 D3 — a named force ordering.
        return this.parseDefineTemperament();
      case 'code':
        // ADR-318 D4 — a named principle bundle.
        return this.parseDefineCode();
      case 'honor':
        this.pos++;
        this.diagnostics.error('parse.removed-define-honor', removedFormMessage('parse.removed-define-honor'), lineSpan(line));
        this.skipBody(line.indent);
        return null;
      case 'profile':
        this.pos++;
        this.diagnostics.error('parse.removed-define-profile', removedFormMessage('parse.removed-define-profile'), lineSpan(line));
        this.skipBody(line.indent);
        return null;
      case 'mood':
        // ADR-310 D5 (Option 2) — a custom mood anchored at a platform mood.
        return this.parseDefineMood();
      case 'personality':
        // ADR-310 D5 — a custom personality adjective.
        return this.parseDefinePersonality();
      case 'topics':
        // ADR-239 D3 (as amended) — the ask/tell topic table block.
        return this.parseDefineTopics();
      case 'manner':
        // ADR-320 D5 (frozen 2026-08-17) — the delivery layer block.
        return this.parseDefineManner();
      case 'greetings':
        // ADR-320 D4 (spelling frozen 2026-08-17) — the scene boundary block.
        return this.parseDefineGreetings();
      case 'exchange':
        // ADR-320 D4 (frozen 2026-08-17) — a named exchange point.
        return this.parseDefineExchange();
      case 'initiative':
        // ADR-320 D7 (frozen 2026-08-17) — authored occasion rows.
        return this.parseDefineInitiative();
      case 'conversation':
        // ADR-320 D14 (frozen 2026-08-17) — a conversation thread.
        return this.parseDefineConversation();
      case 'topic':
        // ADR-318 D12a — a witnessed-act topic alias, one line.
        return this.parseDefineWitnessedTopic();
      case 'pronouns':
        // ADR-242 D7 (ruled Q-1) — named pronoun set, five named rows.
        return this.parseDefinePronouns();
      default:
        this.diagnostics.error('parse.unknown-define', `Unknown declaration \`define ${subWord ?? ''}\`.`, lineSpan(line));
        this.recoverToTopLevel(true);
        return null;
    }
  }

  private parseDefineCondition(): DefineCondition | null {
    const line = this.lines[this.pos++];
    const c = new Cursor(line.tokens, line);
    c.next();
    c.next(); // define condition
    const name = c.next();
    if (!name || name.kind !== 'word') {
      this.diagnostics.error('parse.condition-name', 'Expected a condition name after `define condition`.', c.restSpan());
      return null;
    }
    const colon = c.next();
    if (!colon || colon.kind !== 'colon') {
      this.diagnostics.error('parse.condition-colon', 'Expected `:` after the condition name.', c.restSpan());
      return null;
    }
    const condition = this.parseCondition(c, line);
    return { kind: 'define-condition', name: name.text, condition, span: lineSpan(line) };
  }

  private parseDefinePhrase(): DefinePhrase {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define phrase
    // EBNF: phrase-key = WORD { "." WORD } (ADR-230 D5). Previously the
    // parser silently registered only the first segment (`if.action.taking`
    // became `if`), which made story-wide overrides of platform message ids
    // impossible.
    const name = this.readLabelName(c);
    const key = name?.key ?? '';
    const nameSpan = name?.span ?? lineSpan(headLine);
    if (!key) {
      this.diagnostics.error('parse.phrase-key', 'Expected a phrase key after `define phrase`.', lineSpan(headLine));
      c.next(); // skip the offending token so header options still parse
    }
    const body = this.readPhraseBody(c, headLine, 'phrase');
    return { kind: 'define-phrase', key, nameSpan, ...body };
  }

  /**
   * Read a phrase body from a header cursor positioned after the key/alias:
   * the optional `, <strategy>|verbatim` header modifier, an optional trailing
   * `while <condition>` gate, then the indented variant lines, with `or`
   * between them at the head's indent. `kind` names the construct for its
   * messages. Shared by `define phrase` and ADR-255's `override message`
   * so the two constructs never drift (ADR-255 D1). Returns the body fields
   * (the caller supplies the `kind` and key/alias).
   */
  private readPhraseBody(
    c: Cursor,
    headLine: Line,
    kind: 'phrase' | 'override',
  ): { strategy: string | null; verbatim: boolean; claims: ClaimsTagDecl | null; condition: ConditionNode | null; variants: TextValue[]; span: Span } {
    let strategy: string | null = null;
    let verbatim = false;
    let claims: ClaimsTagDecl | null = null;
    while (c.peek()?.kind === 'comma') {
      c.next();
      const s = c.next();
      if (s && s.kind === 'word' && STRATEGIES.has(s.text)) {
        strategy = s.text;
      } else if (s && s.kind === 'word' && RETIRED_STRATEGIES[s.text]) {
        // Z5 / AC-13: retired adverbs are load errors that name their replacement.
        this.diagnostics.error(
          'parse.phrase-strategy-retired',
          removedFormMessage('parse.phrase-strategy-retired', s.text, RETIRED_STRATEGIES[s.text]),
          s.span,
        );
      } else if (s && s.kind === 'word' && s.text === 'verbatim') {
        verbatim = true; // grammar log 2026-07-10: whitespace-preserving text
      } else if (s && s.kind === 'word' && s.text === 'claims' && kind === 'phrase') {
        // ADR-318 D9: `claims <fact> is <value>` — the lie-ledger tag on a
        // story phrase (never on an ACL override). Fact and value resolve
        // against `define fact` in the analyzer.
        if (claims !== null) {
          this.diagnostics.error('parse.phrase-claims', 'This phrase already carries a `claims` tag — one assertion per line.', s.span);
        }
        const fact = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'is');
        if (fact.words.length === 0 || !c.matchWord('is')) {
          this.diagnostics.error('parse.phrase-claims', 'Expected `claims <fact> is <value>` (e.g. `claims the killer is nobody`).', c.restSpan());
        } else {
          const value = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'while');
          if (value.words.length === 0) {
            this.diagnostics.error('parse.phrase-claims', 'Expected a value after `is` (e.g. `claims the killer is nobody`).', c.restSpan());
          } else {
            claims = { fact, value, span: mergeSpans(s.span, value.span) };
          }
        }
      } else {
        this.diagnostics.error(
          'parse.phrase-strategy',
          `Expected a strategy (randomly, cycling, stopping, sticky, first-time)${kind === 'phrase' ? ', `verbatim`, or `claims <fact> is <value>`' : ' or `verbatim`'} after the comma.`,
          s?.span ?? c.restSpan(),
        );
      }
    }

    // Z2/CP1': optional trailing `while <condition>` gates the fragment —
    // presence conditions compile to `mentions`, anything else registers on
    // the ADR-211 gate seam (resolution is the analyzer's/loader's job).
    let condition: ConditionNode | null = null;
    if (c.isWord('while')) {
      c.next();
      condition = this.parseCondition(c, headLine);
      if (c.isWord('during')) {
        this.diagnostics.error('parse.head-while-during', 'A phrase line takes `while <condition>` or `during <chapter>`, not both — write one `while`: `while during <chapter> and …`.', c.restSpan());
        c.next();
        if (c.peek()?.kind === 'word') c.next();
      }
    } else if (c.isWord('during') && c.peek(1)?.kind === 'word') {
      condition = this.parseCondition(c, headLine);
    }

    const variants: TextValue[] = [];
    let span = lineSpan(headLine);
    let flaggedFlushLeft = false;
    for (;;) {
      const line = this.lines[this.pos];
      if (!line) break;
      if (line.comment) {
        // ADR-249 — indented `##` stays prose here; only a flagged
        // (indent-0) comment line is an inside-block error.
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (firstWord(line) === 'or' && line.tokens.length === 1) {
        if (verbatim) {
          this.diagnostics.error('parse.verbatim-variants', 'A verbatim phrase has a single text — `or` variants need a strategy instead.', lineSpan(line));
        }
        this.pos++;
        continue;
      }
      if (line.indent === 0 && TOP_KEYWORDS.has(firstWord(line) ?? '')) break;
      if (line.indent === 0) {
        // A flush-left non-keyword line makes zero progress in either
        // variant parser below (both require depth > 0) — without this
        // guard the loop appended empty variants until OOM. One diagnostic
        // for the first offending line; the rest of the flush-left run is
        // consumed, up to the next top-level block.
        if (!flaggedFlushLeft) {
          flaggedFlushLeft = true;
          this.diagnostics.error(
            'parse.phrase-text-indent',
            `Text must be indented under \`${kind === 'override' ? 'override message' : 'define phrase'}\`.`,
            lineSpan(line),
          );
        }
        this.pos++;
        continue;
      }
      const variant = verbatim ? this.parseVerbatimBlock() : this.parseProseParagraph(1, 0);
      variants.push(variant);
      span = mergeSpans(span, variant.span);
    }

    return { strategy, verbatim, claims, condition, variants, span };
  }

  /**
   * `define phrasebook <name> [while <condition>] …`
   * (ADR-250 D1). Entries are phrase-override-shaped lines
   * (`<key>[, strategy]:` + `or` variants) at one indent level; the
   * body carries the ADR-249 comment guard like every end-terminated
   * block. Entry-level `while` parses here (override grammar) and is
   * gated in the analyzer (`analysis.phrasebook-entry-gate`).
   */
  private parseDefinePhrasebook(): DefinePhrasebook {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.matchWord('define');
    c.matchWord('phrasebook');
    let name = '';
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error('parse.phrasebook-header', 'Expected `define phrasebook <name> [while <condition>]` — a single kebab-case book name.', c.restSpan());
    } else {
      name = nameTok.text;
    }
    let condition: ConditionNode | null = null;
    if (c.isWord('while') || c.isWord('during')) {
      if (c.isWord('while')) c.next();
      const condTokens: Token[] = [];
      while (!c.atEnd()) condTokens.push(c.next()!);
      condition = this.parseCondition(new Cursor(condTokens, headLine), headLine);
    } else if (!c.atEnd()) {
      this.diagnostics.error('parse.phrasebook-header', 'Unexpected text after the book name — only `while <condition>` may follow.', c.restSpan());
    }

    const entries: PhraseOverride[] = [];
    let span = lineSpan(headLine);
    for (;;) {
      const line = this.lines[this.pos];
      if (!line) break;
      if (line.comment) {
        // ADR-249: `##` inside a block is never a comment.
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      if (line.tokens[0]?.kind !== 'word' || !line.tokens.some((t) => t.kind === 'colon')) {
        this.diagnostics.error('parse.phrasebook-entry', 'Expected `<key>[, strategy]:` to open a phrasebook entry.', lineSpan(line));
        this.pos++;
        continue;
      }
      this.pos++;
      const entry = this.parsePhraseOverride(line);
      entries.push(entry);
      span = mergeSpans(span, entry.span);
    }

    return { kind: 'define-phrasebook', name, condition, entries, span };
  }

  /**
   * `import "<file>"` (ADR-251 D1) — the single generalized import form.
   * The path is extension-free (the compiler appends `.chord` at resolve
   * time — D2); any string is accepted at parse time. A bare word after
   * `import` (the removed `phrasebook` sub-word, or anything else) or a
   * missing string is `parse.import-form`.
   */
  // ---------------------------------------------------------------- claims

  /**
   * `claims …` (ADR-365 D7): `needs` lines for the shared
   * necessary set at the block's indent, and `claim <name>` heads each
   * followed by a deeper-indented body — one predicate line and any `needs`
   * lines of its own. A head written `never` is refused once, on its own
   * line, and the lines under it are consumed without a second diagnostic:
   * a claim states something the story can reach (ADR-397 D1).
   */
  private parseClaims(): ClaimsDecl {
    const headLine = this.lines[this.pos++];
    const hc = new Cursor(headLine.tokens, headLine);
    hc.next(); // claims
    if (!hc.atEnd()) {
      this.diagnostics.error('parse.claims-head', `A claims block opens with \`claims\` alone — \`${restText(hc)}\` does not belong on this line.`, hc.restSpan());
    }
    const decl: ClaimsDecl = { kind: 'claims', needs: [], claims: [], span: lineSpan(headLine) };
    // A refused `never` head is its own error; an otherwise empty block does
    // not report `parse.claims-empty` on top of it.
    let refusedNeverHead = false;
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      if (word === 'needs') {
        const needs = this.parseClaimNeeds(line);
        if (needs) decl.needs.push(needs);
        this.pos++;
        continue;
      }
      if (word === 'claim') {
        decl.claims.push(this.parseClaim(line));
        continue;
      }
      if (word === 'never') {
        this.diagnostics.error(
          'parse.claims-never',
          `\`never\` is not part of the claims language: a claim states something the story can reach. Remove \`${line.raw.trim()}\` and the lines under it.`,
          lineSpan(line),
        );
        refusedNeverHead = true;
        this.pos++;
        // The refused head's body: every deeper-indented line, consumed unread.
        while (this.pos < this.lines.length && this.lines[this.pos].indent > line.indent) {
          decl.span = mergeSpans(decl.span, lineSpan(this.lines[this.pos]));
          this.pos++;
        }
        continue;
      }
      this.diagnostics.error(
        'parse.claims-line',
        `Unrecognized line in \`claims\`: \`${line.raw.trim()}\` — expected \`needs rooms|things|verbs: …\` or \`claim <name>\`.`,
        lineSpan(line),
      );
      this.pos++;
    }
    if (decl.claims.length === 0 && !refusedNeverHead) {
      this.diagnostics.error('parse.claims-empty', 'This `claims` block declares no claims — add `claim <name>` heads, or remove the block.', decl.span);
    }
    return decl;
  }

  /**
   * `needs rooms: <name>, <name>, …` / `needs things: …` / `needs verbs: <verb>,
   * <verb>, …`. Rooms and things are entity names; a verb is the words between
   * commas (`turn on`). An empty list is an error.
   */
  private parseClaimNeeds(line: Line): ClaimNeedsLine | null {
    const c = new Cursor(line.tokens, line);
    c.next(); // needs
    const keyTok = c.next();
    const key = keyTok?.kind === 'word' ? keyTok.text : '';
    if ((key !== 'rooms' && key !== 'things' && key !== 'verbs') || c.peek()?.kind !== 'colon') {
      this.diagnostics.error('parse.claim-needs', 'Expected `needs rooms:`, `needs things:` or `needs verbs:` followed by a comma-separated list.', lineSpan(line));
      return null;
    }
    c.next(); // colon
    if (c.atEnd()) {
      this.diagnostics.error('parse.claim-needs', `\`needs ${key}:\` lists nothing — name at least one ${key === 'verbs' ? 'verb' : key === 'rooms' ? 'room' : 'thing'}, or drop the line.`, lineSpan(line));
      return null;
    }
    const needs: ClaimNeedsLine = { kind: 'claim-needs', key, names: [], verbs: [], span: lineSpan(line) };
    if (key === 'verbs') {
      let words: string[] = [];
      const flush = (at: Span) => {
        if (words.length === 0) this.diagnostics.error('parse.claim-needs', 'Expected a verb between the commas.', at);
        else needs.verbs.push(words.join(' '));
        words = [];
      };
      while (!c.atEnd()) {
        const t = c.next()!;
        if (t.kind === 'comma') flush(t.span);
        else if (t.kind === 'word') words.push(t.text);
        else this.diagnostics.error('parse.claim-needs', `Unexpected \`${t.text}\` in a verb list — verbs are plain words separated by commas.`, t.span);
      }
      flush(c.restSpan());
      return needs;
    }
    needs.names = this.parseNameRefList(c, line);
    return needs;
  }

  /**
   * `claim <name>` and its body: exactly one predicate line, plus `needs`
   * lines that replace the keys they name in the shared set.
   */
  private parseClaim(headLine: Line): ClaimDecl {
    this.pos++;
    const hc = new Cursor(headLine.tokens, headLine);
    const keyword = hc.next()!; // claim
    const nameWords: string[] = [];
    while (!hc.atEnd()) nameWords.push(hc.next()!.text);
    if (nameWords.length === 0) {
      this.diagnostics.error('parse.claim-name', `A claim needs a name after \`${keyword.text}\` — the sentence the report prints, such as \`claim the story can be won\`.`, lineSpan(headLine));
    }
    const decl: ClaimDecl = { kind: 'claim', name: nameWords.join(' '), predicate: null, needs: [], span: lineSpan(headLine) };
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent <= headLine.indent) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      if (firstWord(line) === 'needs') {
        const needs = this.parseClaimNeeds(line);
        if (needs) decl.needs.push(needs);
      } else if (decl.predicate) {
        this.diagnostics.error('parse.claim-two-predicates', `\`${decl.name}\` already says what holds — a claim has one predicate line; make a second claim for \`${line.raw.trim()}\`.`, lineSpan(line));
      } else {
        decl.predicate = this.parseClaimPredicate(line);
      }
      this.pos++;
    }
    if (!decl.predicate) {
      this.diagnostics.error('parse.claim-no-predicate', `\`${decl.name || keyword.text}\` says nothing — add one indented line stating what holds, such as \`the player has the deed\`.`, decl.span);
    }
    return decl;
  }

  /**
   * The predicate line: the three claim-only forms first, then an ordinary
   * condition. `the story ends in <kind>` / `the story has ended`;
   * `<person> was asked about "<topic>"`; `<thing> has been <participle>`.
   */
  private parseClaimPredicate(line: Line): ClaimPredicateNode {
    const tokens = line.tokens;
    const span = lineSpan(line);
    const word = (i: number) => (tokens[i]?.kind === 'word' ? tokens[i].text : null);
    const c = new Cursor(tokens, line);

    if ((word(0) === 'the' && word(1) === 'story') && (word(2) === 'ends' || (word(2) === 'has' && word(3) === 'ended'))) {
      const afterVerb = word(2) === 'ends' ? 3 : 4;
      if (tokens.length === afterVerb) {
        if (word(2) === 'ends') {
          this.diagnostics.error('parse.claim-ending', 'Expected `the story ends in victory` or `the story ends in defeat`; `the story has ended` claims any ending.', span);
        }
        return { kind: 'ends', ending: null, span };
      }
      const ending = word(afterVerb + 1);
      if (word(afterVerb) !== 'in' || ending === null || tokens.length !== afterVerb + 2) {
        this.diagnostics.error('parse.claim-ending', 'Expected `the story ends in victory` or `the story ends in defeat`; `the story has ended` claims any ending.', span);
        return { kind: 'ends', ending: null, span };
      }
      return { kind: 'ends', ending, span };
    }

    const asked = tokens.findIndex((t, i) => t.kind === 'word' && t.text === 'was' && word(i + 1) === 'asked' && word(i + 2) === 'about');
    if (asked > 0) {
      const who = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'was');
      const topic = tokens[asked + 3];
      if (!topic || topic.kind !== 'string' || topic.text.trim() === '' || tokens.length !== asked + 4) {
        this.diagnostics.error('parse.claim-asked', 'Expected `<person> was asked about "<topic>"` — the topic is quoted, as in the topic table.', span);
        return { kind: 'asked', who, topic: topic?.kind === 'string' ? topic.text : '', span };
      }
      return { kind: 'asked', who, topic: topic.text, span };
    }

    const n = tokens.length;
    if (n >= 4 && word(n - 3) === 'has' && word(n - 2) === 'been' && word(n - 1) !== null) {
      const thing = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'has' && c.peek(1)?.text === 'been');
      return { kind: 'has-been', thing, participle: word(n - 1)!, span };
    }

    const condition = this.parseCondition(c, line);
    if (!c.atEnd()) {
      this.diagnostics.error('parse.claim-predicate', `Unexpected \`${restText(c)}\` after the condition.`, c.restSpan());
    }
    return { kind: 'condition', condition, span };
  }

  private parseImport(): ImportDecl | null {
    const line = this.lines[this.pos++];
    const c = new Cursor(line.tokens, line);
    c.matchWord('import');
    const pathTok = c.next();
    if (!pathTok || pathTok.kind !== 'string' || !c.atEnd()) {
      this.diagnostics.error('parse.import-form', 'Expected a quoted file name: `import "<file>"` (no extension — `.chord` is assumed).', c.restSpan());
      return null;
    }
    return { kind: 'import', path: pathTok.text, span: lineSpan(line) };
  }

  private parseDefinePhrases(): DefinePhrases {
    const headLine = this.lines[this.pos++];
    return this.parsePhrasesBlock(headLine, 2);
  }

  /**
   * ADR-255: dispatch the two override forms off the word after `override`.
   * `override message <alias> …` (full phrase body) vs.
   * `override messages <locale>` (locale block of `alias: text` entries).
   */
  private parseOverride(): OverrideMessage | OverrideMessages | null {
    const headLine = this.lines[this.pos];
    const kindTok = headLine.tokens[1];
    if (kindTok?.kind === 'word' && kindTok.text === 'messages') {
      return this.parseOverrideMessages();
    }
    if (kindTok?.kind === 'word' && kindTok.text === 'message') {
      return this.parseOverrideMessage();
    }
    this.diagnostics.error(
      'parse.override',
      'Expected `override message <alias>` or `override messages <locale>`.',
      lineSpan(headLine),
    );
    this.pos++;
    return null;
  }

  /** `override message <alias> [, strategy] [while <cond>] …` (ADR-255 D1). */
  private parseOverrideMessage(): OverrideMessage {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next(); // override
    c.next(); // message
    const alias = this.readLabelKey(c) ?? '';
    if (!alias) {
      this.diagnostics.error('parse.override-alias', 'Expected an override alias after `override message`.', lineSpan(headLine));
      c.next(); // skip the offending token so header options still parse
    }
    const body = this.readPhraseBody(c, headLine, 'override');
    return { kind: 'override-message', alias, ...body };
  }

  /** `override messages <locale>` — a locale block of `alias: text` entries (ADR-255 D1). */
  private parseOverrideMessages(): OverrideMessages {
    const headLine = this.lines[this.pos++];
    const phrases = this.parsePhrasesBlock(headLine, 2);
    return { kind: 'override-messages', locale: phrases.locale, entries: phrases.entries, span: phrases.span };
  }

  /**
   * Parse a phrases block from its header line (`define phrases <locale>` at
   * top level, or `phrases <locale>` inside a trait/action, Phase B). The
   * locale token index distinguishes the two; entries are lines indented
   * deeper than the header.
   */
  private parsePhrasesBlock(headLine: Line, localeTokenIndex: number): DefinePhrases {
    const locTok = headLine.tokens[localeTokenIndex];
    let locale = '';
    if (locTok && locTok.kind === 'word') {
      locale = locTok.text;
    } else {
      this.diagnostics.error('parse.phrases-locale', 'Expected a locale after `phrases` (e.g. en-US).', lineSpan(headLine));
    }

    const entries: PhraseEntry[] = [];
    let span = lineSpan(headLine);
    while (this.pos < this.lines.length && this.lines[this.pos].indent > headLine.indent) {
      const line = this.lines[this.pos];
      const ec = new Cursor(line.tokens, line);
      const name = this.readLabelName(ec); // label-key = single WORD (ADR-254; readLabelKey rejects dots)
      const key = name?.key;
      const colon = ec.peek();
      if (!name || !key || !colon || colon.kind !== 'colon') {
        this.diagnostics.error('parse.phrase-entry', 'Expected `key: <text>` in the phrases block.', lineSpan(line));
        this.pos++;
        continue;
      }
      ec.next(); // colon
      this.pos++;
      let value: TextValue;
      const inline = ec.peek();
      if (inline && inline.kind === 'string') {
        this.reportSameLineText(inline.span);
        value = this.textFromString(inline); // recovery: keep the text so analysis continues
      } else if (inline) {
        // Same-line bare text after the colon — removed with the quoted form.
        this.reportSameLineText(inline.span);
        const colonAt = line.raw.indexOf(':');
        const text = line.raw.slice(colonAt + 1).trim();
        const markers: TextMarker[] = [];
        this.extractMarkers(line, markers);
        value = { kind: 'text', form: 'prose', text, markers, span: lineSpan(line) };
      } else {
        value = this.parseProseParagraph(line.indent + 1, line.indent);
        if (value.text === '') {
          this.diagnostics.error('parse.phrase-entry-empty', `Phrase \`${key}\` has no text.`, lineSpan(line));
        }
      }
      entries.push({ key, nameSpan: name.span, value, span: mergeSpans(lineSpan(line), value.span) });
      span = mergeSpans(span, entries[entries.length - 1].span);
    }

    return { kind: 'define-phrases', locale, entries, span };
  }

  // -------------------------------------------- Phase B declarations (§2.2/§2.3/§2.5)

  /** `define trait <name>` … — data, phrases, on-clauses. */
  private parseDefineTrait(): DefineTrait | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define trait
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error('parse.trait-name', 'Expected a trait name after `define trait`.', c.restSpan());
      return null;
    }

    const data: TraitField[] = [];
    const stateGroups: StatesLine[] = [];
    const scores: ScoreDecl[] = [];
    let phrases: DefinePhrases | null = null;
    const onClauses: OnClause[] = [];

    const build = (span: Span): DefineTrait => ({
      kind: 'define-trait', name: nameTok.text, data, stateGroups, scores, phrases, onClauses, span,
    });

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      const word = firstWord(line);
      if (word === 'data' && line.tokens.length === 1) {
        this.pos++;
        data.push(...this.parseTraitFields(line));
      } else if (word === 'states' || isStatesLine(line)) {
        // Trait-declared states (ratchet D8) — every composer gets the group.
        this.pos++;
        const parsed = this.parseStatesLine(line);
        if (parsed) stateGroups.push(parsed);
      } else if (word === 'score') {
        this.pos++;
        const s = this.parseScoreLine(line);
        if (s) scores.push(s);
      } else if (word === 'phrases') {
        this.pos++;
        phrases = this.parsePhrasesBlock(line, 1);
      } else if (word === 'on') {
        onClauses.push(...this.parseOnClauses(line.indent, 'on'));
      } else if (word === 'after') {
        onClauses.push(...this.parseOnClauses(line.indent, 'after'));
      } else {
        this.diagnostics.error('parse.trait-section', `Unrecognized line in \`define trait\`: \`${line.raw.trim()}\` — expected data, states, score, phrases, or an \`on\`/\`after\` clause.`, lineSpan(line));
        this.pos++;
      }
    }
    const endSpan = this.endOfBlock(headLine);
    return build(mergeSpans(lineSpan(headLine), endSpan));
  }

  /** `data` block fields: `locked: flag`, `body part: optional name`, `kind: one of a, b`. */
  private parseTraitFields(dataLine: Line): TraitField[] {
    const fields: TraitField[] = [];
    while (this.pos < this.lines.length && this.lines[this.pos].indent > dataLine.indent) {
      const line = this.lines[this.pos++];
      if (looksLikeComment(line)) {
        this.reportCommentInsideBlock(line);
        continue;
      }
      const c = new Cursor(line.tokens, line);
      const name: string[] = [];
      while (!c.atEnd() && c.peek()!.kind === 'word') name.push(c.next()!.text);
      const colon = c.next();
      if (name.length === 0 || !colon || colon.kind !== 'colon') {
        this.diagnostics.error('parse.trait-field', 'Expected `<field>: <type>` in the data block.', lineSpan(line));
        continue;
      }
      const optional = !!c.matchWord('optional');
      let type: TraitField['type'] | null = null;
      let oneOf: string[] | null = null;
      if (c.isWord('one') && c.isWord('of', 1)) {
        c.next();
        c.next();
        type = 'one-of';
        oneOf = [];
        while (!c.atEnd()) {
          const t = c.next()!;
          if (t.kind === 'word') oneOf.push(t.text);
          else if (t.kind !== 'comma') break;
        }
        if (oneOf.length === 0) {
          this.diagnostics.error('parse.trait-field-oneof', 'Expected members after `one of`.', c.restSpan());
        }
      } else {
        const typeTok = c.next();
        if (typeTok && typeTok.kind === 'word' && ['entity', 'number', 'name'].includes(typeTok.text)) {
          type = typeTok.text as TraitField['type'];
        } else if (typeTok && typeTok.kind === 'word' && typeTok.text === 'flag') {
          // Removed — given 8 / ratchet D8 (2026-07-11).
          this.diagnostics.error(
            'parse.removed-flag-field',
            removedFormMessage('parse.removed-flag-field'),
            typeTok.span,
          );
          continue;
        } else {
          this.diagnostics.error('parse.trait-field-type', 'Expected a field type: entity, number, name, or `one of …`.', typeTok?.span ?? c.restSpan());
          continue;
        }
      }
      let initial: string | null = null;
      if (c.peek()?.kind === 'comma') {
        c.next();
        if (c.matchWord('starts')) {
          const v = c.next();
          if (v) initial = v.text;
          else this.diagnostics.error('parse.trait-field-starts', 'Expected a value after `starts`.', c.restSpan());
        } else {
          this.diagnostics.error('parse.trait-field-starts', 'Expected `starts <value>` after the comma.', c.restSpan());
        }
      }
      // Trailing tokens were previously dropped silently — `shine: number
      // starts 1` (missing comma) parsed as a plain field with NO initial
      // (found 2026-07-12 building the zoo chain). Never a guess.
      if (!c.atEnd()) {
        this.diagnostics.error(
          'parse.trait-field-trailing',
          'Unexpected words after the field type — an initial value is written `, starts <value>` (the comma is required).',
          c.restSpan(),
        );
      }
      fields.push({ name, type: type!, optional, initial, oneOf, span: lineSpan(line) });
    }
    return fields;
  }

  /** `define action <name>` — a dispatch declaration, dedent-terminated. */
  private parseDefineAction(): DefineAction | null {
    const headLine = this.lines[this.pos];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define action
    const nameTok = this.readActName(c);
    if (!nameTok) {
      this.diagnostics.error('parse.action-name', 'Expected an action name after `define action`.', c.restSpan());
      this.pos++;
      return null;
    }
    if (c.isWord('from')) {
      // ADR-361 D1: only the `from "<module>"` form is removed; the block
      // form below is untouched, and `from` after the name tells them apart.
      this.diagnostics.error(
        'parse.removed-action-hatch',
        removedFormMessage('parse.removed-action-hatch', nameTok.text),
        lineSpan(headLine),
      );
      this.pos++;
      return null;
    }
    // ADR-378 D5 (ADR-370 D7): `define action <name> while <condition>` —
    // the action's grammar is a rule only while the condition holds.
    let condition: ConditionNode | undefined;
    if (c.isWord('while') || c.isWord('during')) {
      if (c.isWord('while')) c.next();
      const condTokens: Token[] = [];
      while (!c.atEnd()) condTokens.push(c.next()!);
      condition = this.parseCondition(new Cursor(condTokens, headLine), headLine);
    }
    this.pos++;

    const parts = this.parseActionBlockParts(headLine);
    return { kind: 'define-action', name: nameTok.text, ...(condition ? { condition } : {}), ...parts };
  }

  /**
   * The indented body shared by `define action` and `extend action`
   * (ADR-270 D6 parses the full surface; the analyzer owns the
   * alteration-block gates). Caller has consumed the head line.
   */
  private parseActionBlockParts(headLine: Line): Omit<DefineAction, 'kind' | 'name'> {
    const patterns: ActionPattern[] = [];
    const constraints: ScopeConstraint[] = [];
    const greedy: GreedySlotDecl[] = [];
    const slotTypes: SlotTypeDecl[] = [];
    const directions: DirectionEntry[] = [];
    const onClauses: OnClause[] = [];
    const defaultResponses: DefaultResponse[] = [];
    const topics: TopicRow[] = [];
    const scores: ScoreDecl[] = [];
    let phrases: DefinePhrases | null = null;
    const body: Statement[] = [];
    let span = lineSpan(headLine);

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent === 0) break; // the block ends at its dedent
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      const word = firstWord(line);
      if (word === 'grammar' && line.tokens.length === 1) {
        this.pos++;
        patterns.push(...this.parseActionPatterns(line));
      } else if (lineHasMust(line)) {
        // With a `: <key>` tail it is the removed requirement; without one
        // it is the scope-constraint kit (`must be reachable`).
        this.pos++;
        if (line.tokens.some((t) => t.kind === 'colon')) {
          this.reportRemovedMust(line);
        } else {
          const sc = this.parseScopeConstraint(line);
          if (sc) constraints.push(sc);
        }
      } else if (word === 'the' && line.tokens.some((t) => t.kind === 'word' && t.text === 'takes')) {
        // `the <slot> takes the rest of the line` — greedy slot (ADR-267
        // D10), same declarative line family as the scope constraints.
        this.pos++;
        const g = this.parseGreedyLine(line);
        if (g) greedy.push(g);
      } else if (word === 'the' && line.tokens.some((t) => t.kind === 'word' && t.text === 'is')) {
        // `the <slot> is an instrument` / `is a topic` — typed slot
        // (ADR-267 D11), the same declarative line family. The type word's
        // closed-set check is the analyzer's.
        this.pos++;
        const ts = this.parseSlotTypeLine(line);
        if (ts) slotTypes.push(ts);
      } else if (word === 'directions' && line.tokens.length === 1) {
        // `directions` block (ADR-267 D12) — bound to the `direction` slot;
        // one block per action, `or`-joined aliases per line.
        this.pos++;
        if (directions.length > 0) {
          this.diagnostics.error('parse.action-directions', 'Only one `directions` block per action.', lineSpan(line));
          while (this.pos < this.lines.length && this.lines[this.pos].indent > line.indent) this.pos++;
        } else {
          directions.push(...this.parseDirectionsBlock(line));
        }
      } else if (word === 'score') {
        this.pos++;
        const s = this.parseScoreLine(line);
        if (s) scores.push(s);
      } else if (word === 'on' || word === 'after') {
        // The action's own clauses (ADR-423 D2). The block's lines are read
        // by parseOnClauses, which leaves the cursor after them.
        const clauses = this.parseOnClauses(line.indent, word);
        onClauses.push(...clauses);
        if (clauses.length > 0) span = mergeSpans(span, clauses[0].span);
        continue;
      } else if (word === 'refuse' && line.tokens[1]?.text === 'without') {
        this.pos++;
        this.diagnostics.error('parse.removed-refuse-without', removedFormMessage('parse.removed-refuse-without'), lineSpan(line));
      } else if (word === 'otherwise') {
        this.pos++;
        this.diagnostics.error('parse.removed-otherwise-refuse', removedFormMessage('parse.removed-otherwise-refuse'), lineSpan(line));
      } else if (word === 'default' && line.tokens[1]?.text === 'responses') {
        this.pos++;
        for (const response of this.parseDefaultResponses(line)) {
          if (defaultResponses.some((one) => one.case === response.case)) {
            this.diagnostics.error(
              'parse.default-response-twice',
              `\`${response.case.replace(/-/g, ' ')}:\` is written twice. An action says one line for each case.`,
              response.span,
            );
            continue;
          }
          defaultResponses.push(response);
          span = mergeSpans(span, response.span);
        }
        continue;
      } else if (word === 'phrases') {
        this.pos++;
        phrases = this.parsePhrasesBlock(line, 1);
      } else if (word === 'about') {
        // `about …:` rows answer the action's topic slot (ADR-383 D9) — the
        // topic table's row form; parseTopicRow consumes the row's lines.
        const row = this.parseTopicRow(line, 'action');
        if (row) {
          topics.push(row);
          span = mergeSpans(span, row.span);
        }
        continue;
      } else {
        const stmt = this.parseStatement(line, 'action');
        if (stmt) body.push(stmt);
      }
      span = mergeSpans(span, lineSpan(line));
    }

    return { patterns, constraints, greedy, slotTypes, directions, defaultResponses, onClauses, topics, scores, phrases, body, span };
  }

  /**
   * `extend action <name>` (ADR-270 D2/D6) — grammar lines added to an
   * existing action. Parses the full define-action surface; the analyzer
   * rejects behavior sections by name (`analysis.alteration-behavior`).
   */
  private parseExtendAction(): ExtendAction | null {
    const headLine = this.lines[this.pos];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // extend action
    const nameTok = this.readActName(c);
    if (!nameTok) {
      this.diagnostics.error('parse.extend-action', 'Expected an action name after `extend action`.', c.restSpan());
      this.recoverToTopLevel(true);
      return null;
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.extend-action', 'Nothing may follow the action name — `extend action <name>` then the indented block.', c.restSpan());
      this.recoverToTopLevel(true);
      return null;
    }
    this.pos++;
    const parts = this.parseActionBlockParts(headLine);
    return { kind: 'extend-action', name: nameTok.text, ...parts };
  }

  /**
   * `remove from action <name>` (ADR-270 D3/D6) — indented pattern lines
   * naming shapes to remove from a standard action. Shapes only: `means`
   * lines and `→` cardinality are analyzer-rejected
   * (`analysis.removal-shape`).
   */
  private parseRemoveFromAction(): RemoveFromAction | null {
    const headLine = this.lines[this.pos];
    const c = new Cursor(headLine.tokens, headLine);
    c.next(); // remove
    if (!c.matchWord('from') || !c.matchWord('action')) {
      this.diagnostics.error('parse.remove-from-action', 'Expected `remove from action <name>`. (To remove an ENTITY from the world, `remove <name>` is a behavior statement inside an owner\'s block.)', c.restSpan());
      this.recoverToTopLevel(true);
      return null;
    }
    const nameTok = this.readActName(c);
    if (!nameTok) {
      this.diagnostics.error('parse.remove-from-action', 'Expected an action name after `remove from action`.', c.restSpan());
      this.recoverToTopLevel(true);
      return null;
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.remove-from-action', 'Nothing may follow the action name — `remove from action <name>` then the indented pattern lines.', c.restSpan());
      this.recoverToTopLevel(true);
      return null;
    }
    this.pos++;
    const patterns = this.parseActionPatterns(headLine);
    if (patterns.length === 0) {
      this.diagnostics.error('parse.remove-from-action', 'A `remove from action` block needs at least one pattern line to remove.', lineSpan(headLine));
      return null;
    }
    const last = patterns[patterns.length - 1];
    return { kind: 'remove-from-action', name: nameTok.text, patterns, span: mergeSpans(lineSpan(headLine), last.span) };
  }

  /** A `<subject> must …: <phrase>` line, removed by ADR-423 change 8 and, for `must be any`, D11. */
  private reportRemovedMust(line: Line): void {
    const must = line.tokens.findIndex((t) => t.kind === 'word' && t.text === 'must');
    if (line.tokens[must + 1]?.text === 'be' && line.tokens[must + 2]?.text === 'any') {
      this.diagnostics.error('parse.removed-must-be-any', removedFormMessage('parse.removed-must-be-any'), lineSpan(line));
    } else {
      this.diagnostics.error('parse.removed-must', removedFormMessage('parse.removed-must'), lineSpan(line));
    }
  }

  /** A `refuse when <condition>: <phrase>` line, removed by ADR-423 change 8. */
  private reportRemovedRefuseWhen(line: Line): void {
    this.diagnostics.error('parse.removed-refuse-when', removedFormMessage('parse.removed-refuse-when'), lineSpan(line));
  }

  /**
   * One pattern element (ADR-267): `the <slot>` (D15), a plain word, an
   * `or`-alternation of words (D8), or any of these wrapped in `[ ]` (D9).
   * Removed slot spellings (`(word)`, `:word`) and stray `or`/brackets are
   * named parse errors. Returns null after reporting — always having
   * consumed at least one token, so callers cannot loop in place.
   *
   * `the` is a word, not a slot, as the whole of a bracket (ADR-380 D2a:
   * `[the] arrow` is an optional article and the word `arrow`; `[the
   * target]` stays an optional slot) and everywhere in a passage's
   * patterns, which take no nouns (D2).
   * @param c the cursor, at the element
   * @param theIsWord true where `the` is a word rather than a slot's head
   */
  private parsePatternElem(c: Cursor, theIsWord = false): PatternPart | null {
    const t = c.next()!;
    if (t.kind === 'lbracket') {
      if (c.atEnd() || c.peek()!.kind === 'rbracket') {
        this.diagnostics.error('parse.pattern-bracket', 'Empty `[]` in the pattern — brackets wrap the optional element (`[carefully]`).', t.span);
        if (!c.atEnd()) c.next();
        return null;
      }
      if (c.peek()!.kind === 'lbracket') {
        this.diagnostics.error('parse.pattern-bracket', 'Brackets do not nest in a pattern — one `[ ]` per optional element.', c.peek()!.span);
        return null;
      }
      // `[the]` is the optional article (ADR-380 D2a); `[the target]` is an
      // optional slot (ADR-267 D9). A bracket holds one element, so `the`
      // with the bracket closing right after it can only be the word.
      const articleOnly = c.isWord('the') && c.peek(1)?.kind === 'rbracket';
      const inner = this.parsePatternElem(c, theIsWord || articleOnly);
      if (!inner) return null;
      const close = c.next();
      if (!close || close.kind !== 'rbracket') {
        this.diagnostics.error('parse.pattern-bracket', 'Missing `]` after the optional element.', inner.span);
        return null;
      }
      return { ...inner, optional: true, span: mergeSpans(t.span, close.span) };
    }
    if (t.kind === 'word' && t.text === 'the' && !theIsWord) {
      const slot = c.next();
      if (!slot || slot.kind !== 'word') {
        this.diagnostics.error('parse.action-slot', 'Expected a slot name after `the` in the grammar pattern.', t.span);
        return null;
      }
      return { kind: 'slot', word: slot.text, span: mergeSpans(t.span, slot.span) };
    }
    if (t.kind === 'word' && t.text === 'or') {
      this.diagnostics.error('parse.pattern-or', '`or` joins two pattern words (`in or inside`) — it cannot start an element.', t.span);
      return null;
    }
    if (t.kind === 'word') {
      if (!c.isWord('or')) return { kind: 'word', word: t.text, span: t.span };
      // D8: adjacent literals joined by `or` — one alternation element,
      // emitted as ONE rule (never N split rules; rule identity, ADR-268).
      const words = [t.text];
      let end = t.span;
      while (c.isWord('or')) {
        const orTok = c.next()!;
        const w = c.next();
        if (!w || w.kind !== 'word' || w.text === 'the' || w.text === 'or') {
          this.diagnostics.error('parse.pattern-or', '`or` joins single pattern words (`in or inside`) — it cannot join slots or bracketed elements.', orTok.span);
          return null;
        }
        words.push(w.text);
        end = w.span;
      }
      return { kind: 'alt', words, span: mergeSpans(t.span, end) };
    }
    if (t.kind === 'lparen') {
      const slot = c.peek();
      const name = slot && slot.kind === 'word' ? slot.text : 'name';
      this.diagnostics.error(
        'parse.removed-slot-spelling',
        removedFormMessage('parse.removed-slot-spelling', `(${name})`, name),
        t.span,
      );
      return null;
    }
    if (t.kind === 'colon') {
      const slot = c.peek();
      const name = slot && slot.kind === 'word' ? slot.text : 'name';
      this.diagnostics.error(
        'parse.removed-slot-spelling',
        removedFormMessage('parse.removed-slot-spelling', `:${name}`, name),
        t.span,
      );
      if (slot && slot.kind === 'word') c.next();
      return null;
    }
    this.diagnostics.error('parse.action-pattern', `Unexpected \`${t.text}\` in a grammar pattern.`, t.span);
    return null;
  }

  /** grammar-block pattern lines: pattern elements (ADR-267 — `the <slot>`,
   *  `or`-alternation, `[optional]`), optional `→ each …` cardinality, and
   *  `means <key> <value>` static-default lines under their pattern (D12). */
  private parseActionPatterns(grammarLine: Line): ActionPattern[] {
    const patterns: ActionPattern[] = [];
    while (this.pos < this.lines.length && this.lines[this.pos].indent > grammarLine.indent) {
      const line = this.lines[this.pos++];
      // ADR-267 D12: a line beginning `means` is a static default for the
      // pattern above it — never a pattern (the reserved-surface audit
      // holds the word; a leading `means` pattern is unwriteable).
      if (line.tokens[0]?.kind === 'word' && line.tokens[0].text === 'means') {
        const mc = new Cursor(line.tokens, line);
        mc.next(); // means
        const key = mc.next();
        const value = mc.next();
        if (!key || key.kind !== 'word' || !value || value.kind !== 'word' || !mc.atEnd()) {
          this.diagnostics.error('parse.action-means', 'Expected `means <key> <value>` (two single words).', lineSpan(line));
        } else if (patterns.length === 0) {
          this.diagnostics.error('parse.action-means', 'A `means` line sits under the pattern it serves — there is no pattern line above.', lineSpan(line));
        } else {
          patterns[patterns.length - 1].means.push({ key: key.text, value: value.text, span: lineSpan(line) });
        }
        continue;
      }
      const parts: PatternPart[] = [];
      let cardinality: string[] | null = null;
      const c = new Cursor(line.tokens, line);
      while (!c.atEnd()) {
        const t = c.peek()!;
        if (t.kind === 'punct' && t.text === '→') {
          c.next();
          cardinality = [];
          while (!c.atEnd()) cardinality.push(c.next()!.text);
          break;
        }
        const part = this.parsePatternElem(c);
        if (part) parts.push(part);
      }
      if (parts.length === 0) {
        this.diagnostics.error('parse.action-pattern', 'Empty grammar pattern.', lineSpan(line));
        continue;
      }
      patterns.push({ parts, means: [], cardinality, span: lineSpan(line) });
    }
    return patterns;
  }

  /** `the <slot> takes the rest of the line` — greedy slot (ADR-267 D10):
   *  greediness is a slot property (Sharpee `TEXT_GREEDY`), stated where
   *  slot properties are stated, never in the pattern line. */
  private parseGreedyLine(line: Line): GreedySlotDecl | null {
    const c = new Cursor(line.tokens, line);
    c.next(); // the
    const slot = c.next();
    if (!slot || slot.kind !== 'word') {
      this.diagnostics.error('parse.action-greedy', 'Expected `the <slot> takes the rest of the line`.', c.restSpan());
      return null;
    }
    for (const w of ['takes', 'the', 'rest', 'of', 'the', 'line']) {
      if (!c.matchWord(w)) {
        this.diagnostics.error('parse.action-greedy', 'Expected `the <slot> takes the rest of the line`.', c.restSpan());
        return null;
      }
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.action-greedy', 'Nothing may follow `takes the rest of the line`.', c.restSpan());
      return null;
    }
    return { slot: slot.text, span: lineSpan(line) };
  }

  /** `directions` block lines (ADR-267 D12): each is `WORD { or WORD }` —
   *  the canonical direction first, aliases after each `or`. The block is
   *  dedent-terminated like the grammar block. */
  private parseDirectionsBlock(headerLine: Line): DirectionEntry[] {
    const entries: DirectionEntry[] = [];
    while (this.pos < this.lines.length && this.lines[this.pos].indent > headerLine.indent) {
      const line = this.lines[this.pos++];
      const c = new Cursor(line.tokens, line);
      const canonical = c.next();
      if (!canonical || canonical.kind !== 'word' || canonical.text === 'or') {
        this.diagnostics.error('parse.action-directions', 'Expected a direction word, optionally followed by `or <alias>` pairs.', lineSpan(line));
        continue;
      }
      const aliases: string[] = [];
      let bad = false;
      while (!c.atEnd()) {
        if (!c.matchWord('or')) {
          this.diagnostics.error('parse.action-directions', 'Aliases join with `or` (`north or n`).', c.restSpan());
          bad = true;
          break;
        }
        const alias = c.next();
        if (!alias || alias.kind !== 'word' || alias.text === 'or') {
          this.diagnostics.error('parse.action-directions', 'Expected an alias word after `or`.', c.restSpan());
          bad = true;
          break;
        }
        aliases.push(alias.text);
      }
      if (!bad) entries.push({ canonical: canonical.text, aliases, span: lineSpan(line) });
    }
    if (entries.length === 0) {
      this.diagnostics.error('parse.action-directions', 'A `directions` block needs at least one direction line.', lineSpan(headerLine));
    }
    return entries;
  }

  /** `the <slot> is an instrument` / `the <slot> is a topic` — typed slot
   *  (ADR-267 D11). Article `a`/`an` accepted either way; the type word is
   *  carried raw — the analyzer owns the closed-set check (ADR-271 D11
   *  precedent), so a new type word is one analyzer-table change. */
  private parseSlotTypeLine(line: Line): SlotTypeDecl | null {
    const c = new Cursor(line.tokens, line);
    c.next(); // the
    const slot = c.next();
    if (!slot || slot.kind !== 'word' || !c.matchWord('is')) {
      this.diagnostics.error('parse.action-slot-type', 'Expected `the <slot> is an instrument` or `the <slot> is a topic`.', c.restSpan());
      return null;
    }
    if (!c.matchWord('an') && !c.matchWord('a')) {
      this.diagnostics.error('parse.action-slot-type', 'Expected `an instrument` or `a topic` after `is`.', c.restSpan());
      return null;
    }
    const type = c.next();
    if (!type || type.kind !== 'word' || !c.atEnd()) {
      this.diagnostics.error('parse.action-slot-type', 'Expected a single type word (`instrument` or `topic`) ending the line.', c.restSpan());
      return null;
    }
    return { slot: slot.text, type: type.text, span: lineSpan(line) };
  }

  /** `the <slot> must be <requirement>` */
  private parseScopeConstraint(line: Line): ScopeConstraint | null {
    const c = new Cursor(line.tokens, line);
    c.next(); // the
    const slot = c.next();
    if (!slot || slot.kind !== 'word') {
      this.diagnostics.error('parse.action-constraint', 'Expected a slot name after `the`.', c.restSpan());
      return null;
    }
    if (!c.matchWord('must') || !c.matchWord('be')) {
      this.diagnostics.error('parse.action-constraint', 'Expected `must be <requirement>`.', c.restSpan());
      return null;
    }
    const req = c.next();
    if (!req || req.kind !== 'word') {
      this.diagnostics.error('parse.action-constraint', `Expected a requirement word (${Object.keys(SCOPE_REQUIREMENT_PREDICATES).join(', ')}).`, c.restSpan());
      return null;
    }
    return { slot: slot.text, requirement: req.text, span: lineSpan(line) };
  }

  /**
   * A `default responses` block (ADR-423 change 9): the headings `nothing
   * named:`, `out of reach:` and `no answer:`, each with `phrase <name>` or
   * plain text under it. The caller has consumed the head line.
   */
  private parseDefaultResponses(headLine: Line): DefaultResponse[] {
    const responses: DefaultResponse[] = [];
    let headings = 0;
    if (headLine.tokens.length > 2) {
      this.diagnostics.error('parse.default-responses', 'Nothing follows `default responses` on its line.', lineSpan(headLine));
    }
    while (this.pos < this.lines.length && this.lines[this.pos].indent > headLine.indent) {
      const line = this.lines[this.pos];
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      this.pos++;
      headings++;
      const response = this.parseDefaultResponse(line);
      if (response) responses.push(response);
      // What the heading did not take is reported on its first line, once.
      const extra = this.lines[this.pos];
      if (extra && extra.indent > line.indent) {
        if (response) {
          this.diagnostics.error('parse.default-response-text', 'One phrase or one text stands under a heading of `default responses`.', lineSpan(extra));
        }
        while (this.pos < this.lines.length && this.lines[this.pos].indent > line.indent) this.pos++;
      }
    }
    // A heading that was wrong has been reported already.
    if (headings === 0) {
      this.diagnostics.error('parse.default-responses', `\`default responses\` holds the headings ${DEFAULT_RESPONSE_HEADINGS}, each with a phrase or a text under it.`, lineSpan(headLine));
    }
    return responses;
  }

  /**
   * A person's `default responses` (ADR-423 change 27). `no answer:` is its one
   * heading, and holds the lines a topic row holds, or the text itself.
   */
  private parseNoAnswer(headLine: Line, decl: CreateDecl): void {
    const report = (line: Line) =>
      this.diagnostics.error('parse.person-default-responses', "A person's `default responses` has one heading, `no answer:`, alone on its line. What they say or do when no topic covers it stands under it.", lineSpan(line));
    if (headLine.tokens.length > 2) report(headLine);
    let found = false;
    while (this.pos < this.lines.length && this.lines[this.pos].indent > headLine.indent) {
      const line = this.lines[this.pos];
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      this.pos++;
      const heads = line.tokens.length === 3 && line.tokens[0].text === 'no' && line.tokens[1].text === 'answer' && line.tokens[2].kind === 'colon';
      const under = this.lines[this.pos];
      if (!heads || found || decl.noAnswer || !under || under.indent <= line.indent) {
        report(line);
        while (this.pos < this.lines.length && this.lines[this.pos].indent > line.indent) this.pos++;
        found = true;
        continue;
      }
      found = true;
      if (isStatementLine(under) || questionVerbAt(under) >= 1) {
        decl.noAnswer = { body: this.parseStatements(line.indent, 'topics'), span: lineSpan(line) };
      } else {
        const inlineText = this.parseProseParagraph(line.indent + 1, line.indent);
        decl.noAnswer = {
          body: [{ kind: 'phrase', phraseKey: NO_ANSWER_TEXT, nameSpan: inlineText.span, params: [], inlineText, stmtWhen: null, span: inlineText.span }],
          span: lineSpan(line),
        };
      }
    }
    if (!found) report(headLine);
  }

  /** One heading and what stands under it. Null after reporting. */
  private parseDefaultResponse(line: Line): DefaultResponse | null {
    const words = line.tokens.filter((t) => t.kind === 'word').map((t) => t.text).join('-');
    const heading = DEFAULT_RESPONSE_CASES.find((one) => one === words);
    const colonLast = line.tokens.at(-1)?.kind === 'colon' && line.tokens.length === line.tokens.filter((t) => t.kind === 'word').length + 1;
    if (!heading || !colonLast) {
      this.diagnostics.error('parse.default-response-heading', `Expected one of the headings ${DEFAULT_RESPONSE_HEADINGS}, alone on its line.`, lineSpan(line));
      return null;
    }
    const under = this.lines[this.pos];
    if (!under || under.indent <= line.indent) {
      this.diagnostics.error('parse.default-response-text', `Nothing stands under \`${heading.replace(/-/g, ' ')}:\`. Write \`phrase <name>\` or the text itself.`, lineSpan(line));
      return null;
    }
    // A line that opens with `phrase` names one, as it does in a clause;
    // anything else is the text itself.
    if (firstWord(under) === 'phrase') {
      this.pos++;
      const c = new Cursor(under.tokens, under);
      c.next(); // phrase
      const name = this.readLabelName(c);
      if (name && c.atEnd()) {
        return { case: heading, phrase: { key: name.key, nameSpan: name.span }, inlineText: null, span: mergeSpans(lineSpan(line), lineSpan(under)) };
      }
      this.diagnostics.error('parse.default-response-text', 'A default response is a phrase by its name alone. A reply that holds only sometimes is a clause with a `while`.', lineSpan(under));
      return null;
    }
    const inlineText = this.parseProseParagraph(line.indent + 1, line.indent);
    return { case: heading, phrase: null, inlineText, span: mergeSpans(lineSpan(line), inlineText.span) };
  }

  /** `define sequence <name>` … steps — timeline (§2.5/§3.3). */
  private parseDefineSequence(): DefineSequence | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define sequence
    const name: string[] = [];
    while (!c.atEnd() && c.peek()!.kind === 'word') name.push(c.next()!.text);
    if (name.length === 0) {
      this.diagnostics.error('parse.sequence-name', 'Expected a sequence name after `define sequence`.', c.restSpan());
    }

    const steps: SequenceStep[] = [];
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent === 0) break;
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      const sc = new Cursor(line.tokens, line);
      let timing: SequenceStep['timing'] | null = null;
      let turns = 0;
      let owner: NameRef | null = null;
      let state: string | null = null;
      if (sc.isWord('at') && sc.isWord('turn', 1)) {
        sc.next();
        sc.next();
        const n = sc.next();
        if (n && n.kind === 'number') {
          timing = 'at-turn';
          turns = Number(n.text);
        }
      } else if (line.tokens[0]?.kind === 'number' && line.tokens[1]?.text === 'turns' && line.tokens[2]?.text === 'later') {
        timing = 'later';
        turns = Number(line.tokens[0].text);
      } else if (sc.isWord('when')) {
        // `when <owner> becomes <state>` — state anchor (ratchet D10).
        sc.next();
        owner = this.parseNameRef(sc, (t) => t.kind === 'word' && (t.text === 'becomes' || t.text === 'comes'));
        if (sc.isWord('comes')) {
          // ADR-376 D7: `when <thing> comes into sight` — one fixed phrase,
          // carried as the state `in sight` beside `under way`.
          sc.next();
          if (sc.matchWord('into') && sc.matchWord('sight')) {
            timing = 'becomes';
            state = 'in sight';
          } else {
            this.diagnostics.error('parse.sequence-anchor', 'Expected `when <thing> comes into sight` in the step anchor.', sc.restSpan());
          }
        } else if (sc.matchWord('becomes')) {
          const st = sc.next();
          if (st && st.kind === 'word' && st.text === 'under' && sc.isWord('way')) {
            // ADR-366 D5e: `when <vehicle> becomes under way` — one fixed phrase.
            sc.next();
            timing = 'becomes';
            state = 'under way';
          } else if (st && st.kind === 'word') {
            timing = 'becomes';
            state = st.text;
          } else {
            this.diagnostics.error('parse.sequence-anchor', 'Expected a state name after `becomes`.', sc.restSpan());
          }
        } else {
          this.diagnostics.error('parse.sequence-anchor', 'Expected `when <owner> becomes <state>` in the step anchor.', sc.restSpan());
        }
      }
      if (!timing) {
        this.diagnostics.error('parse.sequence-step', 'Expected `at turn <n>`, `<n> turns later`, or `when <owner> becomes <state>` to open a sequence step.', lineSpan(line));
        this.pos++;
        continue;
      }
      this.pos++;
      const body = this.parseStatements(line.indent, 'sequence');
      steps.push({ kind: 'sequence-step', timing, turns, owner, state, body, span: lineSpan(line) });
    }
    const endSpan = this.endOfBlock(headLine);
    return { kind: 'define-sequence', name, steps, span: mergeSpans(lineSpan(headLine), endSpan) };
  }

  /**
   * `define topics for <entity> …` (ADR-239 D3 as amended) —
   * the ask/tell topic table: `about` rows in two tiers (entity /
   * quoted free-text with comma-separated aliases), each answering with
   * a one-line statement or an indented statement body.
   */
  private parseDefineTopics(): DefineTopics {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define topics
    let owner: NameRef;
    if (!c.matchWord('for')) {
      this.diagnostics.error('parse.topics-for', 'Expected `for <entity>` after `define topics`.', c.restSpan());
      owner = { kind: 'name', article: null, words: [], span: lineSpan(headLine) };
    } else {
      owner = this.parseNameRef(c, () => false);
      if (owner.words.length === 0 || !c.atEnd()) {
        this.diagnostics.error('parse.topics-for', 'Expected `define topics for <entity>` — the owner name runs to the end of the line.', c.restSpan());
      }
    }

    const decl: DefineTopics = { kind: 'define-topics', owner, rows: [], span: lineSpan(headLine) };
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      if (word === 'about' || ((word === 'told' || word === 'asked') && lc.isWord('about', 1))) {
        const row = this.parseTopicRow(line);
        if (row) {
          decl.rows.push(row);
          decl.span = mergeSpans(decl.span, row.span);
        }
        continue;
      }
      this.diagnostics.error(
        'parse.topics-row',
        `Unrecognized line in \`define topics\`: \`${line.raw.trim()}\` — expected an \`about …: <response>\` row, or one that begins \`told about\` or \`asked about\`.`,
        lineSpan(line),
      );
      this.pos++;
    }
    if (decl.rows.length === 0) {
      this.diagnostics.error('parse.topics-empty', 'This `define topics` block declares no rows — add `about …: <response>` rows, or remove the block.', decl.span);
    }
    return decl;
  }

  /**
   * One `about …: <response>` row. Entity tier: `about the <entity>:`.
   * Free-text tier: `about "<text>"[, "<text>" …]:` — comma-separated
   * quoted aliases (spelling ruled 2026-07-18). The response is either the
   * rest of the line (one statement) or an indented statement body.
   *
   * @param headLine the `about …:` line
   * @param blockKeyword the statement context of the row body — `topics`
   *   for a topic table; `action` for a `define action`'s rows (ADR-383 D9),
   *   where the conversation-only statements stay refused
   */
  private parseTopicRow(headLine: Line, blockKeyword: 'topics' | 'action' = 'topics'): TopicRow | null {
    const c = new Cursor(headLine.tokens, headLine);
    const by: TopicRow['by'] = c.matchWord('told') ? 'told' : c.matchWord('asked') ? 'asked' : null;
    c.next(); // about
    let filter: TopicRow['filter'];
    const first = c.peek();
    if (first && first.kind === 'string') {
      c.next();
      if (first.text.trim() === '') {
        this.diagnostics.error('parse.topics-row', 'A quoted topic cannot be empty.', first.span);
        this.pos++;
        return null;
      }
      const aliases: string[] = [];
      let span = first.span;
      while (c.peek()?.kind === 'comma') {
        c.next();
        const alias = c.next();
        if (!alias || alias.kind !== 'string' || alias.text.trim() === '') {
          this.diagnostics.error(
            'parse.topics-alias',
            'Expected a quoted alias after the comma — aliases are declared quoted spellings: `about "treasure", "the hoard": …`.',
            alias?.span ?? c.restSpan(),
          );
          this.pos++;
          return null;
        }
        aliases.push(alias.text);
        span = mergeSpans(span, alias.span);
      }
      filter = { kind: 'text', primary: first.text, aliases, span };
    } else {
      const ref = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'while');
      if (ref.words.length === 0) {
        this.diagnostics.error('parse.topics-row', 'Expected an entity name or a quoted topic after `about`.', c.restSpan());
        this.pos++;
        return null;
      }
      filter = { kind: 'entity', ref };
    }

    // The row's `while` runs to the colon, and is read on its own so that its
    // last word ends the condition.
    const condition = this.parseRowWhile(c, headLine);
    const colon = c.next();
    if (!colon || colon.kind !== 'colon') {
      this.diagnostics.error('parse.topics-colon', 'Expected `:` after the topic key.', colon?.span ?? c.restSpan());
      this.pos++;
      return null;
    }

    let body: Statement[];
    let span = lineSpan(headLine);
    if (!c.atEnd()) {
      // One-line response: the rest of the line is a single statement.
      // parseStatement consumes this.lines[this.pos] (the row line itself).
      const rest: Line = { ...headLine, tokens: headLine.tokens.slice(c.i) };
      const stmt = this.parseStatement(rest, blockKeyword);
      if (!stmt) return null; // the statement error is already reported
      body = [stmt];
    } else {
      // Indented statement body on the following lines.
      this.pos++;
      body = this.parseStatements(headLine.indent, blockKeyword);
      if (body.length > 0) span = mergeSpans(span, body[body.length - 1].span);
    }
    if (body.length === 0) {
      this.diagnostics.error('parse.topics-response', 'Expected a response — a one-line statement after the `:`, or an indented statement body.', lineSpan(headLine));
      return null;
    }
    return { kind: 'topic-row', by, filter, condition, body, span };
  }

  /** The `while <condition>` before the colon of a topic row, an answer or a greeting; null when there is none. */
  private parseRowWhile(c: Cursor, headLine: Line): ConditionNode | null {
    if (!c.matchWord('while')) return null;
    const end = headLine.tokens.findIndex((t, at) => at >= c.i && t.kind === 'colon');
    const condition = this.parseCondition(new Cursor(headLine.tokens.slice(c.i, end < 0 ? undefined : end), headLine), headLine);
    c.i = end < 0 ? headLine.tokens.length : end;
    return condition;
  }

  /**
   * `define manner for <entity> …` (ADR-320 D5). Rows are
   * `when <condition>:` heads over indented `beat "<prose>"` / `voice
   * <word>` lines — no statements, no prose paragraphs: manner is delivery
   * texture, not response content.
   */
  private parseDefineManner(): DefineManner {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define manner
    let owner: NameRef;
    if (!c.matchWord('for')) {
      this.diagnostics.error('parse.manner-for', 'Expected `for <entity>` after `define manner`.', c.restSpan());
      owner = { kind: 'name', article: null, words: [], span: lineSpan(headLine) };
    } else {
      owner = this.parseNameRef(c, () => false);
      if (owner.words.length === 0 || !c.atEnd()) {
        this.diagnostics.error('parse.manner-for', 'Expected `define manner for <entity>` — the owner name runs to the end of the line.', c.restSpan());
      }
    }

    const decl: DefineManner = { kind: 'define-manner', owner, rows: [], span: lineSpan(headLine) };
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      if (word === 'when') {
        const row = this.parseMannerRow(line);
        if (row) {
          decl.rows.push(row);
          decl.span = mergeSpans(decl.span, row.span);
        }
        continue;
      }
      this.diagnostics.error(
        'parse.manner-row',
        `Unrecognized line in \`define manner\`: \`${line.raw.trim()}\` — expected a \`when <condition>:\` row.`,
        lineSpan(line),
      );
      this.pos++;
    }
    if (decl.rows.length === 0) {
      this.diagnostics.error('parse.manner-empty', 'This `define manner` block declares no rows — add `when <condition>:` rows with `beat`/`voice` lines, or remove the block.', decl.span);
    }
    return decl;
  }

  /**
   * One `when <condition>:` manner row over an indented body of
   * `beat "<prose>"` and `voice <word>` lines.
   */
  private parseMannerRow(headLine: Line): MannerRow | null {
    // The condition runs `when` … `:` — slice at the colon before parsing,
    // the standing idiom for condition-before-colon sites (the bare-word
    // and standalone-word checks must see end-of-tokens, not the colon).
    const colonIdx = headLine.tokens.findIndex((tk) => tk.kind === 'colon');
    if (colonIdx < 0 || colonIdx !== headLine.tokens.length - 1) {
      this.diagnostics.error('parse.manner-row', 'Expected `when <condition>:` with the row body on indented `beat`/`voice` lines.', lineSpan(headLine));
      this.pos++;
      return null;
    }
    const condTokens = headLine.tokens.slice(1, colonIdx); // drop the leading `when`
    const cc = new Cursor(condTokens, headLine);
    const condition = this.parseCondition(cc, headLine);
    if (!cc.atEnd()) {
      this.diagnostics.error('parse.manner-row', 'Expected `when <condition>:` — the condition runs to the `:`.', cc.restSpan());
      this.pos++;
      return null;
    }
    this.pos++;

    const lines: MannerLine[] = [];
    let span = lineSpan(headLine);
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent <= headLine.indent) break;
      const lc = new Cursor(line.tokens, line);
      const word = firstWord(line);
      if (word === 'beat') {
        lc.next();
        const text = lc.next();
        if (!text || text.kind !== 'string' || !lc.atEnd() || text.text.trim() === '') {
          this.diagnostics.error('parse.manner-beat', 'Expected one quoted prose line after `beat` (e.g. `beat "She glances at the door."`).', lineSpan(line));
        } else {
          lines.push({ kind: 'beat', text: text.text, span: lineSpan(line) });
          // A beat's line becomes a phrase, so it is prose (ADR-414 D1).
          this.noteProse([proseLine(line.raw, line.lineNo, text.text)]);
        }
      } else if (word === 'voice') {
        lc.next();
        const w = lc.next();
        if (!w || w.kind !== 'word' || !lc.atEnd()) {
          this.diagnostics.error('parse.manner-voice', 'Expected one word after `voice` (e.g. `voice flat`).', lineSpan(line));
        } else {
          lines.push({ kind: 'voice', word: w.text.toLowerCase(), span: lineSpan(line) });
        }
      } else {
        this.diagnostics.error('parse.manner-line', `Unrecognized manner line: \`${line.raw.trim()}\` — a manner row body holds \`beat "<prose>"\` and \`voice <word>\` lines only.`, lineSpan(line));
      }
      span = mergeSpans(span, lineSpan(line));
      this.pos++;
    }
    if (lines.length === 0) {
      this.diagnostics.error('parse.manner-row-empty', 'This manner row has no body — add at least one `beat "<prose>"` or `voice <word>` line.', span);
      return null;
    }
    return { kind: 'manner-row', condition, lines, span };
  }

  /**
   * `define greetings for <entity> …` (ADR-320 D4). Row
   * heads are the frozen boundary spellings; bodies are statements, the
   * topic-row idiom (`it` = the owner).
   */
  private parseDefineGreetings(): DefineGreetings {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define greetings
    let owner: NameRef;
    if (!c.matchWord('for')) {
      this.diagnostics.error('parse.greetings-for', 'Expected `for <entity>` after `define greetings`.', c.restSpan());
      owner = { kind: 'name', article: null, words: [], span: lineSpan(headLine) };
    } else {
      owner = this.parseNameRef(c, () => false);
      if (owner.words.length === 0 || !c.atEnd()) {
        this.diagnostics.error('parse.greetings-for', 'Expected `define greetings for <entity>` — the owner name runs to the end of the line.', c.restSpan());
      }
    }

    const decl: DefineGreetings = { kind: 'define-greetings', owner, rows: [], span: lineSpan(headLine) };
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      const row = this.parseGreetingRow(line);
      if (row) {
        decl.rows.push(row);
        decl.span = mergeSpans(decl.span, row.span);
      }
    }
    if (decl.rows.length === 0) {
      this.diagnostics.error('parse.greetings-empty', 'This `define greetings` block declares no rows — add boundary rows (`first time:`, `on return:`, …), or remove the block.', decl.span);
    }
    return decl;
  }

  /**
   * One boundary row. Frozen heads: `first time:`, `on return[, <absence
   * words>]:`, `asked once|again|many times:`, `on leaving:`. The body is
   * a one-line statement after the colon or an indented statement body.
   */
  private parseGreetingRow(headLine: Line): GreetingRow | null {
    const c = new Cursor(headLine.tokens, headLine);
    let head: GreetingHead | null = null;
    const headStart = c.peek()?.span ?? lineSpan(headLine);

    if (c.isWord('first') && c.isWord('time', 1)) {
      c.next();
      c.next();
      head = { kind: 'first-time', span: headStart };
    } else if (c.isWord('on') && c.isWord('return', 1)) {
      c.next();
      c.next();
      let absence: AbsenceWord | null = null;
      if (c.peek()?.kind === 'comma') {
        c.next();
        if (c.isWord('again') && c.isWord('so', 1) && c.isWord('soon', 2)) {
          c.next(); c.next(); c.next();
          absence = 'again-so-soon';
        } else if (c.isWord('after') && c.isWord('a', 1) && c.isWord('while', 2)) {
          c.next(); c.next(); c.next();
          absence = 'after-a-while';
        } else if (c.isWord('after') && c.isWord('days', 1)) {
          c.next(); c.next();
          absence = 'after-days';
        } else {
          this.diagnostics.error('parse.greetings-absence', 'Expected an absence word after `on return,` — the vocabulary: `again so soon`, `after a while`, `after days`.', c.restSpan());
          this.pos++;
          return null;
        }
      }
      head = { kind: 'return', absence, span: headStart };
    } else if (c.isWord('asked')) {
      c.next();
      let word: RepetitionWord | null = null;
      if (c.isWord('once')) { c.next(); word = 'once'; }
      else if (c.isWord('again')) { c.next(); word = 'again'; }
      else if (c.isWord('many') && c.isWord('times', 1)) { c.next(); c.next(); word = 'many-times'; }
      if (!word) {
        this.diagnostics.error('parse.greetings-asked', 'Expected a repetition word after `asked` — the vocabulary: `once`, `again`, `many times`.', c.restSpan());
        this.pos++;
        return null;
      }
      head = { kind: 'asked', word, span: headStart };
    } else if (c.isWord('on') && c.isWord('leaving', 1)) {
      c.next();
      c.next();
      head = { kind: 'leaving', span: headStart };
    } else {
      this.diagnostics.error(
        'parse.greetings-row',
        `Unrecognized line in \`define greetings\`: \`${headLine.raw.trim()}\` — expected \`first time:\`, \`on return[, <absence word>]:\`, \`asked <once|again|many times>:\`, or \`on leaving:\`.`,
        lineSpan(headLine),
      );
      this.pos++;
      return null;
    }

    const condition = this.parseRowWhile(c, headLine);
    const colon = c.next();
    if (!colon || colon.kind !== 'colon') {
      this.diagnostics.error('parse.greetings-colon', 'Expected `:` after the boundary head.', colon?.span ?? c.restSpan());
      this.pos++;
      return null;
    }

    let body: Statement[];
    let span = lineSpan(headLine);
    if (!c.atEnd()) {
      const rest: Line = { ...headLine, tokens: headLine.tokens.slice(c.i) };
      const stmt = this.parseStatement(rest, 'topics');
      if (!stmt) return null; // the statement error is already reported
      body = [stmt];
    } else {
      this.pos++;
      body = this.parseStatements(headLine.indent, 'topics');
      if (body.length > 0) span = mergeSpans(span, body[body.length - 1].span);
    }
    if (body.length === 0) {
      this.diagnostics.error('parse.greetings-response', 'Expected a response — a one-line statement after the `:`, or an indented statement body.', lineSpan(headLine));
      return null;
    }
    return { kind: 'greeting-row', head, condition, body, span };
  }

  /**
   * `define exchange <key> for <entity>[, <strength>] …`
   * (ADR-320 D4). The block holds response rows only — the opening line
   * lives in the calling row's `<person> asks` statement.
   */
  private parseDefineExchange(): DefineExchange {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define exchange
    const name = this.readLabelKey(c);
    if (!name) {
      this.diagnostics.error('parse.exchange-name', 'Expected an exchange key after `define exchange` — a single kebab-case word, the phrase-key form.', c.restSpan());
    }
    let owner: NameRef;
    if (!c.matchWord('for')) {
      this.diagnostics.error('parse.exchange-for', 'Expected `for <entity>` after the exchange key.', c.restSpan());
      owner = { kind: 'name', article: null, words: [], span: lineSpan(headLine) };
    } else {
      owner = this.parseNameRef(c, (t) => t.kind === 'comma');
      if (owner.words.length === 0) {
        this.diagnostics.error('parse.exchange-for', 'Expected `define exchange <key> for <entity>` — the owner name runs to the strength comma or the end of the line.', c.restSpan());
      }
    }
    // ADR-320 D10: the header strength comma-modifier (the
    // `define phrase <key>, <strategy>` idiom). Unset = intent derives it.
    let strength: StrengthWord | null = null;
    if (c.peek()?.kind === 'comma') {
      c.next();
      const w = c.next();
      if (w && w.kind === 'word' && (w.text === 'passive' || w.text === 'assertive' || w.text === 'blocking')) {
        strength = w.text as StrengthWord;
      } else {
        this.diagnostics.error('parse.exchange-strength', 'Expected a strength word after the comma — the vocabulary: `passive`, `assertive`, `blocking`.', w?.span ?? c.restSpan());
      }
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.exchange-header', 'Unexpected words after the exchange header — the form is `define exchange <key> for <entity>[, <strength>]`.', c.restSpan());
    }

    const decl: DefineExchange = { kind: 'define-exchange', name: name ?? '', owner, strength, rows: [], span: lineSpan(headLine) };
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      const row = this.parseExchangeRow(line);
      if (row) {
        decl.rows.push(row);
        decl.span = mergeSpans(decl.span, row.span);
      }
    }
    if (decl.rows.length === 0) {
      this.diagnostics.error('parse.exchange-empty', 'This `define exchange` block declares no rows — add `answer …:`, `on <act/event>:`, or `on silence:` rows, or remove the block.', decl.span);
    }
    return decl;
  }

  /**
   * One exchange response row. Heads: `answer <topic-key>:` (the topic-key
   * grammar reused whole — quoted free-text with comma aliases, or the
   * entity tier), `on <act/event>:` (one word, the event-verb register),
   * `on silence:`. The body is the topic-row idiom.
   */
  private parseExchangeRow(headLine: Line): ExchangeRow | null {
    const c = new Cursor(headLine.tokens, headLine);
    let head: ExchangeHead | null = null;
    const headStart = c.peek()?.span ?? lineSpan(headLine);

    if (c.isWord('answer')) {
      c.next();
      const first = c.peek();
      if (first && first.kind === 'string') {
        c.next();
        if (first.text.trim() === '') {
          this.diagnostics.error('parse.exchange-answer', 'A quoted answer cannot be empty.', first.span);
          this.pos++;
          return null;
        }
        const aliases: string[] = [];
        let span = first.span;
        while (c.peek()?.kind === 'comma') {
          c.next();
          const alias = c.next();
          if (!alias || alias.kind !== 'string' || alias.text.trim() === '') {
            this.diagnostics.error(
              'parse.exchange-alias',
              'Expected a quoted alias after the comma — aliases are declared quoted spellings: `answer "yes", "aye": …`.',
              alias?.span ?? c.restSpan(),
            );
            this.pos++;
            return null;
          }
          aliases.push(alias.text);
          span = mergeSpans(span, alias.span);
        }
        head = { kind: 'answer', filter: { kind: 'text', primary: first.text, aliases, span }, span: headStart };
      } else {
        const ref = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'while');
        if (ref.words.length === 0) {
          this.diagnostics.error('parse.exchange-answer', 'Expected an entity name or a quoted answer after `answer`.', c.restSpan());
          this.pos++;
          return null;
        }
        head = { kind: 'answer', filter: { kind: 'entity', ref }, span: headStart };
      }
    } else if (c.isWord('on')) {
      c.next();
      if (c.isWord('silence')) {
        c.next();
        head = { kind: 'silence', span: headStart };
      } else {
        const act = c.next();
        if (!act || act.kind !== 'word') {
          this.diagnostics.error('parse.exchange-act', 'Expected an act/event word after `on` (e.g. `on leaving:`), or `on silence:`.', c.restSpan());
          this.pos++;
          return null;
        }
        head = { kind: 'act', action: act.text, span: headStart };
      }
    } else {
      this.diagnostics.error(
        'parse.exchange-row',
        `Unrecognized line in \`define exchange\`: \`${headLine.raw.trim()}\` — expected an \`answer …:\` row, an \`on <act/event>:\` row, or \`on silence:\`.`,
        lineSpan(headLine),
      );
      this.pos++;
      return null;
    }

    const condition = this.parseRowWhile(c, headLine);
    const colon = c.next();
    if (!colon || colon.kind !== 'colon') {
      this.diagnostics.error('parse.exchange-colon', 'Expected `:` after the response head.', colon?.span ?? c.restSpan());
      this.pos++;
      return null;
    }

    let body: Statement[];
    let span = lineSpan(headLine);
    if (!c.atEnd()) {
      const rest: Line = { ...headLine, tokens: headLine.tokens.slice(c.i) };
      const stmt = this.parseStatement(rest, 'exchange');
      if (!stmt) return null; // the statement error is already reported
      body = [stmt];
    } else {
      this.pos++;
      body = this.parseStatements(headLine.indent, 'exchange');
      if (body.length > 0) span = mergeSpans(span, body[body.length - 1].span);
    }
    if (body.length === 0) {
      this.diagnostics.error('parse.exchange-response', 'Expected a response — a one-line statement after the `:`, or an indented statement body.', lineSpan(headLine));
      return null;
    }
    return { kind: 'exchange-row', head, condition, body, span };
  }

  /**
   * `define initiative for <entity> …` (ADR-320 D7) —
   * authored occasion rows that force or suppress a seizure.
   */
  private parseDefineInitiative(): DefineInitiative {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define initiative
    let owner: NameRef;
    if (!c.matchWord('for')) {
      this.diagnostics.error('parse.initiative-for', 'Expected `for <entity>` after `define initiative`.', c.restSpan());
      owner = { kind: 'name', article: null, words: [], span: lineSpan(headLine) };
    } else {
      owner = this.parseNameRef(c, () => false);
      if (owner.words.length === 0 || !c.atEnd()) {
        this.diagnostics.error('parse.initiative-for', 'Expected `define initiative for <entity>` — the owner name runs to the end of the line.', c.restSpan());
      }
    }

    const decl: DefineInitiative = { kind: 'define-initiative', owner, rows: [], span: lineSpan(headLine) };
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      const row = this.parseInitiativeRow(line);
      if (row) {
        decl.rows.push(row);
        decl.span = mergeSpans(decl.span, row.span);
      }
    }
    if (decl.rows.length === 0) {
      this.diagnostics.error('parse.initiative-empty', 'This `define initiative` block declares no rows — add occasion rows (`on an open floor:`, `on silence:`, …), or remove the block.', decl.span);
    }
    return decl;
  }

  /**
   * One initiative row. Frozen occasion heads: `on an open floor`,
   * `on silence`, `when the subject changes`, `on <act/event>` — each
   * optionally followed by `, <priority>` (ADR-421 D2) and refined by
   * `, when <condition>` before the colon (the greetings-row composition
   * shape).
   */
  private parseInitiativeRow(headLine: Line): InitiativeRow | null {
    // The optional `, when <condition>` runs to the `:` — slice at the
    // first colon before parsing, the condition-before-colon idiom.
    const colonIdx = headLine.tokens.findIndex((tk) => tk.kind === 'colon');
    if (colonIdx < 0) {
      this.diagnostics.error(
        'parse.initiative-row',
        `Unrecognized line in \`define initiative\`: \`${headLine.raw.trim()}\` — expected an occasion row (\`on an open floor[, when <condition>]:\`, \`on silence:\`, \`when the subject changes:\`, \`on <act/event>:\`).`,
        lineSpan(headLine),
      );
      this.pos++;
      return null;
    }
    const c = new Cursor(headLine.tokens.slice(0, colonIdx), headLine);
    let head: InitiativeHead | null = null;
    const headStart = c.peek()?.span ?? lineSpan(headLine);

    if (c.isWord('on') && c.isWord('an', 1) && c.isWord('open', 2) && c.isWord('floor', 3)) {
      c.next(); c.next(); c.next(); c.next();
      head = { kind: 'open-floor', span: headStart };
    } else if (c.isWord('on') && c.isWord('silence', 1)) {
      c.next();
      c.next();
      head = { kind: 'silence', span: headStart };
    } else if (c.isWord('when') && c.isWord('the', 1) && c.isWord('subject', 2) && c.isWord('changes', 3)) {
      c.next(); c.next(); c.next(); c.next();
      head = { kind: 'subject-change', span: headStart };
    } else if (c.isWord('on')) {
      c.next();
      const act = c.next();
      if (!act || act.kind !== 'word') {
        this.diagnostics.error('parse.initiative-row', 'Expected an occasion after `on` — `an open floor`, `silence`, or an act/event word.', c.restSpan());
        this.pos++;
        return null;
      }
      head = { kind: 'act', action: act.text, span: headStart };
    } else {
      this.diagnostics.error(
        'parse.initiative-row',
        `Unrecognized occasion head: \`${headLine.raw.trim()}\` — the vocabulary: \`on an open floor\`, \`on silence\`, \`when the subject changes\`, \`on <act/event>\`.`,
        lineSpan(headLine),
      );
      this.pos++;
      return null;
    }

    const occasionTokens = c.tokens.slice(0, c.i);
    let whenTokens: Token[] = [];
    let priority: PriorityWord | null = null;
    let afterComma = c.peek()?.kind === 'comma';
    if (afterComma) {
      c.next();
      const word = c.peek();
      if (word?.kind === 'word' && word.text !== 'when') {
        // ADR-421 D2: the priority word, before any `when`.
        c.next();
        priority = priorityOf(word);
        if (!priority) {
          this.diagnostics.error('parse.initiative-priority', `\`${word.text}\` is not a priority. ${PRIORITIES_SENTENCE} A condition here starts with \`when\`.`, word.span);
          while (!c.atEnd() && c.peek()!.kind !== 'comma') c.next();
        }
        afterComma = c.peek()?.kind === 'comma';
        if (afterComma) c.next();
      }
    }

    // A mistake from here on leaves the occasion known, so the body is still
    // read as this row's and one mistake is one error.
    // `, when <condition>` refinement (composes like `on return, after days`).
    let condition: ConditionNode | null = null;
    if (afterComma) {
      const whenAt = c.i;
      if (!c.matchWord('when')) {
        this.diagnostics.error('parse.initiative-when', 'Expected `when <condition>` after the comma — the refinement composes like `on an open floor, when morale is low:`.', c.restSpan());
        c.i = c.tokens.length;
      } else {
        condition = this.parseCondition(c, headLine);
      }
      whenTokens = c.tokens.slice(whenAt, c.i);
      const lateToken = priority === null && c.peek()?.kind === 'comma' && c.peek(2) === null ? c.peek(1) : null;
      const late = priorityOf(lateToken);
      if (lateToken?.kind === 'word' && !late) {
        this.diagnostics.error('parse.initiative-priority', `\`${lateToken.text}\` is not a priority. ${PRIORITIES_SENTENCE}`, lateToken.span);
        c.i = c.tokens.length;
      } else if (late) {
        this.diagnostics.error(
          'parse.initiative-priority',
          `The priority goes before \`when\`: \`${tokensText(occasionTokens, headLine)}, ${late.word}, ${tokensText(whenTokens, headLine)}:\`.`,
          late.span,
        );
        priority = late;
        c.next();
        c.next();
      }
      if (!c.atEnd()) {
        this.diagnostics.error('parse.initiative-when', 'Expected the condition to run to the `:`.', c.restSpan());
      }
    } else if (!c.atEnd()) {
      this.diagnostics.error('parse.initiative-row', 'Unexpected words after the occasion head — refine with `, when <condition>` or end the head at the `:`.', c.restSpan());
    }

    let body: Statement[];
    let span = lineSpan(headLine);
    if (colonIdx < headLine.tokens.length - 1) {
      const rest: Line = { ...headLine, tokens: headLine.tokens.slice(colonIdx + 1) };
      const stmt = this.parseStatement(rest, 'initiative');
      if (!stmt) return null; // the statement error is already reported
      body = [stmt];
    } else {
      this.pos++;
      body = this.parseStatements(headLine.indent, 'initiative');
      if (body.length > 0) span = mergeSpans(span, body[body.length - 1].span);
    }
    if (body.length === 0) {
      this.diagnostics.error('parse.initiative-response', 'Expected a row body — a one-line statement after the `:`, or an indented statement body.', lineSpan(headLine));
      return null;
    }
    const headWords = [...occasionTokens, ...whenTokens].map((t) => t.text);
    return { kind: 'initiative-row', head, headWords, priority, condition, body, span };
  }

  /**
   * The `[, <strength>][, <priority>]` of a conversation header. A word that
   * is neither, or the two in the wrong order, is reported once.
   *
   * @param c the cursor, after the owner's name
   * @returns the two words, null for one not written
   */
  private parseConversationMarks(c: Cursor): { strength: StrengthWord | null; priority: PriorityWord | null } {
    if (c.peek()?.kind !== 'comma') return { strength: null, priority: null };
    c.next();
    const first = c.next();
    const strength = strengthOf(first);
    if (strength) {
      if (c.peek()?.kind !== 'comma') return { strength, priority: null };
      c.next();
      const second = c.next();
      const priority = priorityOf(second);
      if (!priority) {
        const lead = second ? `\`${second.text}\` is not a priority.` : 'Expected a priority after the comma.';
        this.diagnostics.error('parse.conversation-priority', `${lead} ${PRIORITIES_SENTENCE}`, second?.span ?? c.restSpan());
      }
      return { strength, priority };
    }
    const priority = priorityOf(first);
    if (priority) {
      const late = c.peek()?.kind === 'comma' ? strengthOf(c.peek(1)) : null;
      if (!late) return { strength: null, priority };
      c.next();
      const lateToken = c.next()!;
      this.diagnostics.error('parse.conversation-order', `The strength goes before the priority: \`${late}, ${priority.word}\`.`, mergeSpans(priority.span, lateToken.span));
      return { strength: late, priority };
    }
    const lead = first ? `\`${first.text}\` is not a strength or a priority.` : 'Expected a strength or a priority after the comma.';
    this.diagnostics.error('parse.conversation-strength', `${lead} The strengths are \`passive\`, \`assertive\` and \`blocking\`. ${PRIORITIES_SENTENCE}`, first?.span ?? c.restSpan());
    while (!c.atEnd()) c.next();
    return { strength: null, priority: null };
  }

  /**
   * `define conversation <key> for <entity>[, <strength>][, <priority>] … end
   * conversation` (ADR-320 D14; the priority is ADR-421 D2) — a conversation thread: `about` filter, optional
   * `opens when`, ordered `beat:` rows, the transition rows (`on parting:`,
   * `on resuming:`, `on refusing:`), and exactly one `conclusion:`.
   */
  private parseDefineConversation(): DefineConversation {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define conversation
    const name = this.readLabelKey(c);
    if (!name) {
      this.diagnostics.error('parse.conversation-name', 'Expected a thread key after `define conversation` — a single kebab-case word, the phrase-key form.', c.restSpan());
    }
    let owner: NameRef;
    if (!c.matchWord('for')) {
      this.diagnostics.error('parse.conversation-for', 'Expected `for <entity>` after the thread key.', c.restSpan());
      owner = { kind: 'name', article: null, words: [], span: lineSpan(headLine) };
    } else {
      owner = this.parseNameRef(c, (t) => t.kind === 'comma');
      if (owner.words.length === 0) {
        this.diagnostics.error('parse.conversation-for', 'Expected `define conversation <key> for <entity>` — the owner name runs to the strength comma or the end of the line.', c.restSpan());
      }
    }
    // The header strength comma-modifier (the exchange idiom, D10/D14) —
    // governs off-thread transitions. Unset = intent derives it.
    const { strength, priority } = this.parseConversationMarks(c);
    if (!c.atEnd()) {
      this.diagnostics.error('parse.conversation-header', 'Unexpected words after the conversation header — the form is `define conversation <key> for <entity>[, <strength>][, <priority>]`.', c.restSpan());
    }

    const decl: DefineConversation = {
      kind: 'define-conversation',
      name: name ?? '',
      owner,
      strength,
      priority,
      about: null,
      opensWhen: null,
      beats: [],
      onParting: null,
      onResuming: null,
      onRefusing: null,
      conclusion: null,
      span: lineSpan(headLine),
    };
    /** first-seen spans for the one-per-block rows (duplicate gates). */
    const seenOnce = new Map<string, Span>();

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      this.parseConversationRow(line, decl, seenOnce);
    }
    this.checkConversationShape(decl);
    return decl;
  }

  /** The block-shape gates: at least one beat, exactly one conclusion. */
  private checkConversationShape(decl: DefineConversation): void {
    if (decl.beats.length === 0) {
      this.diagnostics.error('parse.conversation-no-beat', 'This `define conversation` block declares no beats — a thread is 1..n `beat:` rows carried to a `conclusion:`; add at least one beat, or remove the block.', decl.span);
    }
    if (decl.conclusion === null) {
      this.diagnostics.error('parse.conversation-no-conclusion', 'This `define conversation` block has no `conclusion:` row — every thread ends somewhere; the conclusion is the beat that settles the subject.', decl.span);
    }
  }

  /**
   * One `define conversation` body row: `about <topic-keys>` (no colon),
   * `opens when <condition>` (no colon), `beat[, when <condition>]:`,
   * `on parting:` / `on resuming:` / `on refusing:`, or `conclusion:`.
   * Mutates the decl in place; row-level errors skip the row.
   */
  private parseConversationRow(headLine: Line, decl: DefineConversation, seenOnce: Map<string, Span>): void {
    const word = firstWord(headLine);
    const dupGate = (key: string, label: string): boolean => {
      const first = seenOnce.get(key);
      if (first) {
        this.diagnostics.error('parse.conversation-duplicate-row', `This block already has ${label} at line ${first.line} — one per thread; merge them.`, lineSpan(headLine));
        return true;
      }
      seenOnce.set(key, lineSpan(headLine));
      return false;
    };

    if (word === 'about') {
      this.pos++;
      if (dupGate('about', 'an `about` filter')) return;
      const c = new Cursor(headLine.tokens, headLine);
      c.next(); // about
      const first = c.peek();
      if (first && first.kind === 'string') {
        c.next();
        if (first.text.trim() === '') {
          this.diagnostics.error('parse.conversation-about', 'A quoted topic key cannot be empty.', first.span);
          return;
        }
        const aliases: string[] = [];
        let span = first.span;
        while (c.peek()?.kind === 'comma') {
          c.next();
          const alias = c.next();
          if (!alias || alias.kind !== 'string' || alias.text.trim() === '') {
            this.diagnostics.error('parse.conversation-about', 'Expected a quoted alias after the comma — aliases are declared quoted spellings: `about "the rose", "henslowe"`.', alias?.span ?? c.restSpan());
            return;
          }
          aliases.push(alias.text);
          span = mergeSpans(span, alias.span);
        }
        if (!c.atEnd()) {
          this.diagnostics.error('parse.conversation-about', 'Unexpected trailing text in the `about` filter.', c.restSpan());
          return;
        }
        decl.about = { kind: 'text', primary: first.text, aliases, span };
      } else {
        const ref = this.parseNameRef(c, () => false);
        if (ref.words.length === 0 || !c.atEnd()) {
          this.diagnostics.error('parse.conversation-about', 'Expected a quoted topic key (with optional quoted aliases) or an entity name after `about`.', c.restSpan());
          return;
        }
        decl.about = { kind: 'entity', ref };
      }
      return;
    }

    if (word === 'opens') {
      this.pos++;
      if (dupGate('opens', 'an `opens when` entry')) return;
      const c = new Cursor(headLine.tokens, headLine);
      c.next(); // opens
      if (!c.matchWord('when')) {
        this.diagnostics.error('parse.conversation-opens', 'Expected `opens when <condition>` — the NPC-opened entry gate.', c.restSpan());
        return;
      }
      decl.opensWhen = this.parseCondition(c, headLine);
      if (!c.atEnd()) {
        this.diagnostics.error('parse.conversation-opens', 'Expected the `opens when` condition to run to the end of the line.', c.restSpan());
        decl.opensWhen = null;
      }
      return;
    }

    // Every remaining row form carries a colon: beat / transitions / conclusion.
    const colonIdx = headLine.tokens.findIndex((tk) => tk.kind === 'colon');
    if (colonIdx < 0) {
      this.diagnostics.error(
        'parse.conversation-row',
        `Unrecognized line in \`define conversation\`: \`${headLine.raw.trim()}\` — expected \`about <topic-keys>\`, \`opens when <condition>\`, \`beat[, when <condition>]:\`, \`on parting:\`, \`on resuming:\`, \`on refusing:\`, \`conclusion:\`.`,
        lineSpan(headLine),
      );
      this.pos++;
      return;
    }
    const c = new Cursor(headLine.tokens.slice(0, colonIdx), headLine);

    /** Parse the row body: one-line statement after the colon, or an indented body. */
    const parseBody = (label: string): Statement[] | null => {
      let body: Statement[];
      if (colonIdx < headLine.tokens.length - 1) {
        const rest: Line = { ...headLine, tokens: headLine.tokens.slice(colonIdx + 1) };
        const stmt = this.parseStatement(rest, 'conversation');
        if (!stmt) return null; // the statement error is already reported
        body = [stmt];
      } else {
        this.pos++;
        body = this.parseStatements(headLine.indent, 'conversation');
      }
      if (body.length === 0) {
        this.diagnostics.error('parse.conversation-body', `Expected a body for ${label} — a one-line statement after the \`:\`, or an indented statement body.`, lineSpan(headLine));
        return null;
      }
      return body;
    };

    if (word === 'beat') {
      c.next();
      let condition: ConditionNode | null = null;
      let asked = false;
      if (c.peek()?.kind === 'comma') {
        c.next();
        if (c.isWord('when') && c.isWord('asked', 1) && c.peek(2) === null) {
          // ADR-423 change 24: it waits until the player asks for it.
          c.next();
          c.next();
          asked = true;
        } else if (!c.matchWord('when')) {
          this.diagnostics.error('parse.conversation-beat', 'Expected `when <condition>` after the comma — the hold-gate composes like `beat, when Will Kemp is sworn:`.', c.restSpan());
          this.pos++;
          return;
        }
        if (!asked) condition = this.parseCondition(c, headLine);
        if (!c.atEnd()) {
          this.diagnostics.error('parse.conversation-beat', 'Expected the hold-gate condition to run to the `:`.', c.restSpan());
          this.pos++;
          return;
        }
      } else if (!c.atEnd()) {
        this.diagnostics.error('parse.conversation-beat', 'Unexpected words after `beat` — gate with `, when <condition>` or end the head at the `:`.', c.restSpan());
        this.pos++;
        return;
      }
      const body = parseBody('the beat');
      if (!body) return;
      const span = body.length > 0 ? mergeSpans(lineSpan(headLine), body[body.length - 1].span) : lineSpan(headLine);
      decl.beats.push({ kind: 'conversation-beat', condition, asked, body, span });
      return;
    }

    if (word === 'on') {
      c.next();
      const t = c.next();
      const transition = t && t.kind === 'word' && (t.text === 'parting' || t.text === 'resuming' || t.text === 'refusing') ? t.text : null;
      if (!transition || !c.atEnd()) {
        this.diagnostics.error('parse.conversation-row', 'Expected a transition row — `on parting:`, `on resuming:`, or `on refusing:` (the frozen spellings).', lineSpan(headLine));
        this.pos++;
        return;
      }
      if (dupGate(transition, `an \`on ${transition}\` row`)) {
        this.pos++;
        return;
      }
      const body = parseBody(`the \`on ${transition}\` row`);
      if (!body) return;
      if (transition === 'parting') decl.onParting = body;
      else if (transition === 'resuming') decl.onResuming = body;
      else decl.onRefusing = body;
      return;
    }

    if (word === 'conclusion') {
      c.next();
      if (!c.atEnd()) {
        this.diagnostics.error('parse.conversation-row', 'Unexpected words after `conclusion` — the row is `conclusion:` alone; conditions belong on beats.', c.restSpan());
        this.pos++;
        return;
      }
      if (dupGate('conclusion', 'a `conclusion:` row')) {
        this.pos++;
        return;
      }
      const body = parseBody('the conclusion');
      if (!body) return;
      decl.conclusion = body;
      return;
    }

    this.diagnostics.error(
      'parse.conversation-row',
      `Unrecognized line in \`define conversation\`: \`${headLine.raw.trim()}\` — expected \`about <topic-keys>\`, \`opens when <condition>\`, \`beat[, when <condition>]:\`, \`on parting:\`, \`on resuming:\`, \`on refusing:\`, \`conclusion:\`.`,
      lineSpan(headLine),
    );
    this.pos++;
  }

  // ------------------------------------------------------------- on clause

  /**
   * `on|after <actor> <gerund>` (intercept / react, ADR-327 D1) — the words
   * before the gerund name who acts (`the player`, or a character); a bare
   * `on <gerund>` is the block owner's own action (the own-block exception,
   * legal only in an actor's block — the analyzer's gate). `anything as the
   * <role>` may follow the gerund; `on every turn` is unchanged. `while
   * <cond>` on any binding and the `, once` clause modifier (D5).
   *
   * The head is split syntactically — D3's effect (the gerund is matched,
   * never guessed) without the gerund set, which lives in other files: the
   * LAST head word is the gerund, everything before it is the actor. A
   * trailing `it` is the removed pre-ADR-327 spelling (`parse.removed-head-it`);
   * the rest of the clause still parses so one migration line yields one
   * diagnostic.
   *
   * A head may list gerunds after the first, comma-separated (ADR-368 D1):
   * `on the player taking, touching, pushing`. The list ends at a modifier
   * comma (`, once`, `, before <trait>`, `, after <trait>`), `anything`,
   * `while`, `during` or the end of the line. The head expands to one
   * clause per gerund, in the order written, sharing actor, tail, modifiers,
   * body and `span`; each carries its own `actionSpan`. A repeated gerund is
   * `parse.head-gerund-repeated`; a comma item that is neither one word nor
   * a modifier is `parse.head-gerund`. `on every turn` takes no list.
   *
   * Returns at least one clause.
   */
  private parseOnClauses(indent: number, clauseKind: 'on' | 'after'): OnClause[] {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.matchWord(clauseKind);

    let actionWord = '';
    let actionSpan: Span = lineSpan(headLine);
    /** ADR-368 D1: the gerunds after the first, each with its own span. */
    const moreGerunds: Array<{ text: string; span: Span }> = [];
    let actor: ValueExpr | null = null;
    let binding: OnClause['binding'] = 'object';
    let valueTail: string | null = null;
    let counterpart: ValueExpr | null = null;
    /** The words after the act that name things (ADR-423 change 5). */
    let things: HeadWord[] = [];
    let heardLine: OnClause['heardLine'] = null;
    let isSeeing = false;
    let condition: ConditionNode | null = null;
    let once = false;
    let ordering: OnClause['ordering'] = null;

    if (c.isWord('every') && c.isWord('turn', 1)) {
      // `on every turn [while <condition>] [, once]` (§3.3 + D5).
      c.next();
      c.next();
      binding = 'every-turn';
      actionWord = 'every-turn';
      if (clauseKind === 'after') {
        this.diagnostics.error('parse.after-every-turn', '`after every turn` is not a form — every-turn clauses are `on every turn` (they are not reactions to an action).', lineSpan(headLine));
      }
    } else {
      const spoken = this.readSpokenHead(c, headLine, clauseKind);
      if (spoken) {
        ({ actor, binding, valueTail, isSeeing } = spoken);
        actionWord = spoken.acts[0].text;
        actionSpan = spoken.acts[0].span;
        moreGerunds.push(...spoken.acts.slice(1));
        things = spoken.things;
      } else {
      // `hearing`: what is heard is read from the head's end.
      const headWords: Token[] = [];
      while (!c.atEnd()) {
        const t = c.peek()!;
        if (t.kind !== 'word' || t.text === 'while' || t.text === 'during' || t.text === 'anything' || t.text === 'to') break;
        headWords.push(t);
        c.next();
      }
      // ADR-372 D1: a counterpart tail, read from the end of the head.
      const tail = headWords.length > 0 ? splitCounterpartTail(headWords) : null;
      if (tail) {
        counterpart = this.headActorExpr(headWords.slice(tail.nameStart));
        headWords.length = tail.start;
      } else {
        heardLine = heardLineTail(headWords);
        if (heardLine) headWords.length -= 1;
      }
      if (headWords.length === 0) {
        this.diagnostics.error('parse.on-head', `Expected \`${clauseKind} <who acts> <action>\` — e.g. \`${clauseKind} the player taking\`.`, c.restSpan());
      } else {
        let gerundTok = headWords[headWords.length - 1];
        let actorToks = headWords.slice(0, -1);
        if (gerundTok.text === 'it' && actorToks.length > 0) {
          // The removed spelling: `on taking it`. Drop the `it`, keep parsing.
          const spelled = `${clauseKind} ${headWords.map((t) => t.text).join(' ')}`;
          const gerund = actorToks[actorToks.length - 1].text;
          this.diagnostics.error(
            'parse.removed-head-it',
            removedFormMessage('parse.removed-head-it', spelled, clauseKind, gerund),
            mergeSpans(headWords[0].span, gerundTok.span),
          );
          gerundTok = actorToks[actorToks.length - 1];
          actorToks = [];
          // actor stays null with binding 'object': the AST's marker that the
          // head was already reported (OnClause.actor invariant).
        } else if (actorToks.length > 0) {
          actor = this.headActorExpr(actorToks);
        } else {
          // Bare head — the block owner's own action; the analyzer gates the owner.
          binding = 'self';
        }
        actionWord = gerundTok.text;
        actionSpan = gerundTok.span;
      }
      }
    }

    // `while <condition>` — legal on every binding (ownership package) — or
    // ADR-330 D5's `during <chapter>`, sugar for `while during <chapter>`.
    if (c.matchWord('while')) {
      condition = this.parseCondition(c, headLine);
      if (c.isWord('during')) {
        this.diagnostics.error('parse.head-while-during', 'A head takes `while <condition>` or `during <chapter>`, not both — write one `while`: `while during <chapter> and …`.', c.restSpan());
        c.next();
        if (c.peek()?.kind === 'word') c.next();
      }
    } else if (c.isWord('during') && c.peek(1)?.kind === 'word') {
      condition = this.parseCondition(c, headLine);
    }

    // Comma modifiers: `, once` (D5) and `, before/after <trait>` ordering (§2.2).
    while (c.peek()?.kind === 'comma') {
      c.next();
      const mod = c.next();
      if (mod && mod.kind === 'word' && mod.text === 'once') {
        once = true;
      } else if (mod && (mod.text === 'before' || mod.text === 'after')) {
        const traitTok = c.next();
        if (traitTok && traitTok.kind === 'word') {
          ordering = { relation: mod.text as 'before' | 'after', trait: traitTok.text };
        } else {
          this.diagnostics.error('parse.on-ordering', `Expected a trait name after \`${mod.text}\`.`, c.restSpan());
        }
      } else {
        this.diagnostics.error('parse.on-modifier', 'Expected `once`, `before <trait>`, or `after <trait>` after the comma.', mod?.span ?? c.restSpan());
      }
    }

    // ADR-329 D3: an every-turn body is a turn-phase site where a character
    // may act; an intercept body is not. The statement parser sees the
    // difference through the body kind it is handed.
    const body = binding === 'every-turn'
      ? this.parseStatements(headLine.indent, 'every-turn', 'on every turn')
      : this.parseStatements(headLine.indent, clauseKind);
    const endSpan = this.endOfBlock(headLine);
    const span = mergeSpans(lineSpan(headLine), endSpan);

    // ADR-368 D3: one node per listed gerund, sharing everything but the
    // action and its span. The body is shared, not cloned — the analyzer
    // reads statements and never writes into them.
    const gerunds = [{ text: actionWord, span: actionSpan }, ...moreGerunds];
    return gerunds.map((g) => ({
      kind: 'on-clause' as const,
      clauseKind,
      // ADR-423 D12: what an `after seeing` clause is about is the act seen.
      action: isSeeing ? 'seeing' : g.text,
      ...(isSeeing ? { seenAct: g.text } : {}),
      actionSpan: g.span,
      actor,
      binding,
      ...(valueTail !== null ? { valueTail } : {}),
      ...(counterpart !== null ? { counterpart } : {}),
      ...(things.length > 0 ? { things } : {}),
      ...(heardLine ? { heardLine } : {}),
      condition,
      once,
      ordering,
      body,
      span,
    }));
  }

  /** The acts the platform has and the ones this source defines, by name. */
  private isAct(name: string): boolean {
    this.definedActs ??= new Set(
      this.lines.flatMap((line) => {
        const [define, action, ...rest] = line.tokens;
        if (line.indent !== 0 || define?.text !== 'define' || action?.text !== 'action') return [];
        const end = rest.findIndex((token) => token.kind !== 'word' || token.text === 'while' || token.text === 'during' || token.text === 'from');
        return [(end < 0 ? rest : rest.slice(0, end)).map((token) => token.text).join('_')];
      }),
    );
    return this.definedActs.has(name) || STDLIB_MANIFEST.actionIds.has(`if.action.${name}`);
  }

  /** An act written with an underscore, which ADR-423 change 6 removed. */
  private reportActUnderscore(word: HeadWord): void {
    this.diagnostics.error('parse.removed-act-underscore', removedFormMessage('parse.removed-act-underscore', word.text, actInWords(word.text)), word.span);
  }

  /**
   * The name of an act after `define action`, `extend action` or `remove from
   * action`, up to the end of the line or a word that closes it. Two words
   * are one name.
   */
  private readActName(c: Cursor): { text: string; span: Span } | null {
    const words: Token[] = [];
    while (!c.atEnd() && c.peek()!.kind === 'word' && !['while', 'during', 'from'].includes(c.peek()!.text)) words.push(c.next()!);
    if (words.length === 0) return null;
    for (const word of words) if (word.text.includes('_')) this.reportActUnderscore(word);
    return { text: words.map((word) => word.text).join('_'), span: mergeSpans(words[0].span, words[words.length - 1].span) };
  }

  /**
   * A clause's head as the player types the command: who acts, the acts, and
   * the words that name things (ADR-423 changes 5 and 6). Consumes the head.
   *
   * @returns the head, or null for a head on `hearing`, which is read from its
   *   end and of which nothing is consumed
   */
  private readSpokenHead(c: Cursor, headLine: Line, clauseKind: 'on' | 'after'): SpokenHead | null {
    const opensModifier = (at: number): boolean => {
      const word = c.peek(at);
      return word?.kind === 'word' && (word.text === 'once' || ((word.text === 'before' || word.text === 'after') && c.peek(at + 1)?.kind === 'word'));
    };
    const tokens: Token[] = [];
    for (let at = 0; ; at++) {
      const token = c.peek(at);
      if (!token || (token.kind !== 'word' && token.kind !== 'comma')) break;
      if (token.text === 'while' || token.text === 'during') break;
      if (token.kind === 'comma' && opensModifier(at + 1)) break;
      tokens.push(token);
    }
    if (tokens.some((token, at) => TAILED_EVENT_VERBS.has(token.text) && at < 3)) return null;
    for (let n = 0; n < tokens.length; n++) c.next();

    // ADR-423 D12: `seeing` opens the head, and the act seen follows it.
    const isSeeing = tokens[0]?.text === 'seeing';
    const empty = { actor: null, binding: 'object' as const, valueTail: null, things: [], isSeeing };
    const head = readClauseHead(isSeeing ? tokens.slice(1) : tokens);
    if (!head || head.acts[0].length === 0) {
      this.diagnostics.error('parse.on-head', `Expected \`${clauseKind} <who acts> <action>\` — e.g. \`${clauseKind} the player taking\`.`, c.restSpan());
      return { ...empty, acts: [{ text: '', span: lineSpan(headLine) }] };
    }
    const words = head.acts.filter((act) => act.length > 0);
    if (words.length < head.acts.length) {
      const at = tokens[tokens.length - 1];
      this.diagnostics.error('parse.head-gerund', `Expected an action after \`${at.text}\`: \`touching, pushing or pulling the stove\`.`, at.span);
    }
    for (const act of words) if (act[0].text.includes('_')) this.reportActUnderscore(act[0]);

    const matched = words.map((act) => ({ ...matchAct(act, (name) => this.isAct(name)), first: act[0] }));
    const last = matched[matched.length - 1];
    let things = last.things;
    const acts: Array<{ text: string; span: Span }> = [];
    for (const [at, one] of matched.entries()) {
      if (at < matched.length - 1 && one.things.length > 0) {
        this.diagnostics.error(
          'parse.head-gerund',
          `Expected one action between the commas, not \`${words[at].map((word) => word.text).join(' ')}\`. The things come after the last action: \`touching, pushing or pulling the stove\`.`,
          mergeSpans(one.things[0].span, one.things[one.things.length - 1].span),
        );
      }
      if (acts.some((act) => act.text === one.action)) {
        this.diagnostics.error('parse.head-gerund-repeated', `\`${actInWords(one.action)}\` is listed twice on this head.`, one.first.span);
        continue;
      }
      acts.push({ text: one.action, span: one.first.span });
    }

    // `anything as the taker`, which ADR-423 change 10 removed.
    const role = things.findIndex((word, at) => word.text === 'anything' && things[at + 1]?.text === 'as');
    if (role >= 0) {
      this.diagnostics.error('parse.removed-role-head', removedFormMessage('parse.removed-role-head', actInWords(last.action)), mergeSpans(things[role].span, things[things.length - 1].span));
      things = [];
    }
    let actor: ValueExpr | null = head.actor.length > 0 ? this.headActorExpr(head.actor) : null;
    let binding: OnClause['binding'] = actor || isSeeing ? 'object' : 'self';
    if (things.length === 1 && things[0].text === 'it') {
      // The removed spelling: `on taking it`.
      const spelled = `${clauseKind} ${tokens.map((token) => token.text).join(' ')}`;
      this.diagnostics.error('parse.removed-head-it', removedFormMessage('parse.removed-head-it', spelled, clauseKind, actInWords(last.action)), mergeSpans(tokens[0].span, things[0].span));
      actor = null;
      binding = 'object';
      things = [];
    }
    // ADR-371 D4: `setting to noon`, with the thing set named or not.
    let valueTail: string | null = null;
    const to = things.length - 2;
    if (last.action === 'setting' && to >= 0 && things[to].text === 'to' && !ARTICLES.has(things[to + 1].text)) {
      valueTail = things[to + 1].text;
      things = things.slice(0, to);
    } else if (last.action === 'setting' && things[things.length - 1]?.text === 'to') {
      this.diagnostics.error('parse.head-value-tail', `Expected a value after \`to\` — e.g. \`${clauseKind} the player setting to high\`.`, things[things.length - 1].span);
      things = [];
    }
    return { actor, binding, valueTail, acts, things, isSeeing };
  }


  /**
   * ADR-216 media sugar statements: `play sound|music|ambient <asset>
   * [looping]`, `stop music|ambient`, `show image <asset> [in <layer>]`,
   * `hide image`, `transition <kind>`, `clear` — each with the standard
   * `when` suffix. Asset resolution/kind-checking is the analyzer's.
   */
  private parseMediaStatement(first: string, c: Cursor, line: Line): MediaStmt | null {
    c.next(); // the keyword
    const fail = (message: string): null => {
      this.diagnostics.error('parse.media', message, lineSpan(line));
      return null;
    };
    let form: MediaStmt['form'];
    let asset: string | null = null;
    let layer: string | null = null;
    let channel: string | null = null;
    let looping = false;
    let transitionKind: string | null = null;

    /** ADR-241 D3: optional `in <channel-word>` tail on the ambient forms. */
    const parseChannelTail = (): boolean => {
      if (!c.matchWord('in')) return true;
      const channelTok = c.next();
      if (!channelTok || channelTok.kind !== 'word') {
        fail('Expected a channel word after `in`.');
        return false;
      }
      channel = channelTok.text;
      return true;
    };

    if (first === 'play') {
      const what = c.next();
      if (!what || what.kind !== 'word' || !['sound', 'music', 'ambient'].includes(what.text)) {
        return fail('Expected `play sound|music|ambient <asset>`.');
      }
      const assetTok = c.next();
      if (!assetTok || assetTok.kind !== 'word') return fail(`Expected a declared asset name after \`play ${what.text}\`.`);
      asset = assetTok.text;
      if (what.text === 'music' && c.isWord('looping')) {
        c.next();
        looping = true;
      }
      if (what.text === 'ambient' && !parseChannelTail()) return null;
      form = `play-${what.text}` as MediaStmt['form'];
    } else if (first === 'stop') {
      const what = c.next();
      if (!what || what.kind !== 'word' || !['music', 'ambient'].includes(what.text)) {
        return fail('Expected `stop music` or `stop ambient`.');
      }
      if (what.text === 'ambient' && !parseChannelTail()) return null;
      form = `stop-${what.text}` as MediaStmt['form'];
    } else if (first === 'show') {
      if (!c.matchWord('image')) return fail('Expected `show image <asset> [in <layer>]`.');
      const assetTok = c.next();
      if (!assetTok || assetTok.kind !== 'word') return fail('Expected a declared asset name after `show image`.');
      asset = assetTok.text;
      if (c.matchWord('in')) {
        const layerTok = c.next();
        if (!layerTok || layerTok.kind !== 'word') return fail('Expected a layer word after `in`.');
        layer = layerTok.text;
      }
      form = 'show-image';
    } else if (first === 'hide') {
      if (!c.matchWord('image')) return fail('Expected `hide image`.');
      form = 'hide-image';
    } else if (first === 'transition') {
      const kindTok = c.next();
      if (!kindTok || kindTok.kind !== 'word') return fail('Expected a transition kind after `transition` (e.g. `transition fade`).');
      transitionKind = kindTok.text;
      form = 'transition';
    } else {
      form = 'clear';
    }

    const stmtWhen = this.parseStatementWhen(c, line);
    if (!c.atEnd()) return fail(`Unexpected trailing text: \`${c.peek()!.text}\`.`);
    return { kind: 'media', form, asset, layer, channel, looping, transitionKind, stmtWhen, span: lineSpan(line) };
  }

  /**
   * `define channel <name> …` (ADR-216; spelling A): keyword
   * body lines `mode <word>`, `gated by <capability>`, `from event
   * <dotted.key>`, `take <field>, …`. Value validation (mode set,
   * capability flags, required lines) is the analyzer's.
   */
  private parseDefineChannel(): DefineChannel | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define channel
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error('parse.channel-name', 'Expected a channel name after `define channel`.', lineSpan(headLine));
      return null;
    }
    const decl: DefineChannel = {
      kind: 'define-channel',
      name: nameTok.text,
      mode: null,
      gatedBy: null,
      fromEvent: null,
      returns: null,
      span: lineSpan(headLine),
    };

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      this.pos++;
      if (word === 'mode') {
        lc.next();
        const modeTok = lc.next();
        if (!modeTok || modeTok.kind !== 'word' || !lc.atEnd()) {
          this.diagnostics.error('parse.channel-mode', 'Expected `mode replace|append|event`.', lineSpan(line));
        } else {
          decl.mode = modeTok.text;
        }
        continue;
      }
      if (word === 'gated' && lc.isWord('by', 1)) {
        lc.next();
        lc.next();
        const capTok = lc.next();
        if (!capTok || capTok.kind !== 'word' || !lc.atEnd()) {
          this.diagnostics.error('parse.channel-gate', 'Expected `gated by <capability>`.', lineSpan(line));
        } else {
          decl.gatedBy = capTok.text;
        }
        continue;
      }
      if (word === 'return') {
        // ADR-253 D1: `return <field | "text" | phrase <key>> from <event>` —
        // the event rides this clause (the standalone `from event`/`take` lines
        // are removed below).
        lc.next(); // return
        const returns = this.parseChannelReturn(lc, line);
        if (!returns) continue; // error already reported
        if (!lc.matchWord('from')) {
          this.diagnostics.error(
            'parse.channel-return',
            'Expected `from <event>` after the returned construct — `return <construct> from <event>`.',
            lineSpan(line),
          );
          continue;
        }
        const key = this.readLabelKey(lc); // ADR-256: dotless Chord event id; the loader translates to the platform id
        if (!key || !lc.atEnd()) {
          this.diagnostics.error('parse.channel-return', 'Expected a single event id after `from`.', lineSpan(line));
          continue;
        }
        decl.returns = returns;
        decl.fromEvent = key;
        // ADR-300 D10: a record's members are the indented lines that follow.
        if (returns.kind === 'record') {
          returns.members = this.parseChannelRecordMembers(line);
          if (this.pos > 0) decl.span = mergeSpans(decl.span, lineSpan(this.lines[this.pos - 1]));
        }
        continue;
      }
      if (word === 'from' && lc.isWord('event', 1)) {
        this.diagnostics.error(
          'parse.channel-from-removed',
          removedFormMessage('parse.channel-from-removed'),
          lineSpan(line),
        );
        continue;
      }
      if (word === 'take') {
        this.diagnostics.error(
          'parse.channel-take-removed',
          removedFormMessage('parse.channel-take-removed'),
          lineSpan(line),
        );
        continue;
      }
      this.diagnostics.error(
        'parse.channel-body',
        `Unrecognized line in \`define channel\`: \`${line.raw.trim()}\` — expected \`mode\`, \`gated by\`, or \`return … from <event>\`.`,
        lineSpan(line),
      );
    }
    return decl;
  }

  /**
   * Parse the construct after `return` (ADR-253 D1), stopping before `from`:
   * a `"quoted"` text template, a `phrase <key>`, `record` (ADR-300 D10), or
   * a bare field word. On a malformed construct reports
   * `parse.channel-return` and returns null.
   *
   * `record` returns an empty-membered node; the caller fills its members
   * from the indented block that follows the `from <event>` tail, since the
   * members are lines and this parses within one line.
   *
   * @param allowRecord false inside a record's own members — records do not
   *   nest, and the attempt is reported by name rather than mis-parsed.
   */
  private parseChannelReturn(lc: Cursor, line: Line, allowRecord = true): ChannelReturn | null {
    const tok = lc.peek();
    if (!tok) {
      this.diagnostics.error('parse.channel-return', 'Expected a field, a "text" template, `phrase <key>`, or `record` after `return`.', lineSpan(line));
      return null;
    }
    if (tok.kind === 'word' && tok.text === 'record') {
      if (!allowRecord) {
        this.diagnostics.error(
          'parse.channel-record-nested',
          'A `record` member cannot itself be a `record` — records do not nest. Use a `list of <field>` member, or a second channel.',
          lineSpan(line),
        );
        return null;
      }
      lc.next();
      return { kind: 'record', members: [] };
    }
    if (tok.kind === 'string') {
      lc.next();
      return { kind: 'text', text: tok.text };
    }
    if (tok.kind === 'word' && tok.text === 'phrase') {
      lc.next(); // phrase
      const name = this.readLabelName(lc);
      if (!name) {
        this.diagnostics.error('parse.channel-return', 'Expected a phrase key after `return phrase`.', lineSpan(line));
        return null;
      }
      return { kind: 'phrase', phrase: name.key, nameSpan: name.span };
    }
    if (tok.kind === 'word') {
      const field = this.readLabelKey(lc);
      if (!field) {
        this.diagnostics.error('parse.channel-return', 'Expected a field name after `return`.', lineSpan(line));
        return null;
      }
      return { kind: 'field', field };
    }
    this.diagnostics.error('parse.channel-return', 'Expected a field, a "text" template, `phrase <key>`, or `record` after `return`.', lineSpan(line));
    return null;
  }

  /**
   * Read the indented member lines of a `return record from <event>` block
   * (ADR-300 D10).
   *
   * Each line is `<member-name> <construct>` or
   * `<member-name> list of <construct>`, where a construct is the same set
   * `return` accepts minus `record` itself. Members project from the same
   * event payload the record's `from <event>` names — a record is one event
   * read as structure, not several events joined.
   *
   * The block is the lines deeper than its `return` line. Reports and returns whatever it
   * collected on a malformed member, so one bad line does not cascade.
   */
  private parseChannelRecordMembers(returnLine: Line): ChannelRecordMember[] {
    const members: ChannelRecordMember[] = [];
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const mc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent <= returnLine.indent) break;
      this.pos++;

      const nameTok = mc.next();
      if (!nameTok || nameTok.kind !== 'word') {
        this.diagnostics.error(
          'parse.channel-record-member',
          'Expected a member name — `<name> <construct>` or `<name> list of <construct>`.',
          lineSpan(line),
        );
        continue;
      }
      let list = false;
      if (mc.isWord('list') && mc.isWord('of', 1)) {
        mc.next();
        mc.next();
        list = true;
      }
      const value = this.parseChannelReturn(mc, line, false);
      if (value !== null && !mc.atEnd()) {
        this.diagnostics.error(
          'parse.channel-record-member',
          `Unexpected trailing text in record member \`${nameTok.text}\`: \`${mc.peek()!.text}\`.`,
          lineSpan(line),
        );
      }
      members.push({ name: nameTok.text, list, value, span: lineSpan(line) });
    }
    return members;
  }

  /**
   * `define pronouns <name> …` (ADR-242 D7, ruled Q-1):
   * five named rows, each `<case> <form>` — `subject`, `object`,
   * `possessive`, `possessive-pronoun`, `reflexive`. Row completeness,
   * duplicates, and standard-word shadowing are the analyzer's gates
   * (the parseDefineChannel split: parser collects, analyzer validates).
   */
  /**
   * `define fact <name> …` (ADR-310 D14). Body lines list the
   * closed value set — comma-separated entity names or bare words
   * (`the Colonel, the Butler, nobody`), additive across lines. Value
   * resolution (entity vs literal word) is the analyzer's gate.
   */
  private parseDefineFact(): DefineFact | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define fact
    const name = this.parseNameRef(c, () => false);
    if (name.words.length === 0 || !c.atEnd()) {
      this.diagnostics.error(
        'parse.fact-name',
        'Expected a fact name after `define fact` (e.g. `define fact the killer`).',
        lineSpan(headLine),
      );
      return null;
    }
    const decl: DefineFact = { kind: 'define-fact', name, values: [], span: lineSpan(headLine) };

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      this.pos++;
      const values = this.parseNameRefList(lc, line);
      if (values.length === 0) {
        this.diagnostics.error(
          'parse.fact-values',
          `Expected fact values on this line (e.g. \`the Colonel, the Butler, nobody\`).`,
          lineSpan(line),
        );
      }
      decl.values.push(...values);
    }
    return decl;
  }

  /**
   * `define temperament <name> …` (ADR-318 D3). Body lines
   * are `<force> over <force>` pairs, one per line; force resolution and
   * pair-conflict checks are the analyzer's.
   */
  private parseDefineTemperament(): DefineTemperament | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define temperament
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word' || !c.atEnd()) {
      this.diagnostics.error(
        'parse.temperament-name',
        'Expected one temperament name after `define temperament` (e.g. `define temperament steadfast`).',
        lineSpan(headLine),
      );
      return null;
    }
    const decl: DefineTemperament = { kind: 'define-temperament', name: nameTok.text.toLowerCase(), pairs: [], span: lineSpan(headLine) };

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      this.pos++;
      const pair = this.parseForcePair(lc, line);
      if (pair) {
        if (!lc.atEnd()) {
          this.diagnostics.error(
            'parse.temperament-pair',
            `Unexpected \`${lc.peek()!.text}\` — one \`<force> over <force>\` ordering per line.`,
            lc.restSpan(),
          );
        } else {
          decl.pairs.push(pair);
        }
      }
    }
    if (decl.pairs.length === 0) {
      this.diagnostics.error(
        'parse.temperament-empty',
        'This `define temperament` block declares no orderings — add `<force> over <force>` lines, or remove the block.',
        decl.span,
      );
    }
    return decl;
  }

  /**
   * `define code <name> …` (ADR-318 D4). Body lines are `never …`
   * and obligation lines; anything else is refused by name.
   */
  private parseDefineCode(): DefineCode | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define code
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word' || !c.atEnd()) {
      this.diagnostics.error(
        'parse.code-name',
        'Expected one code name after `define code` (e.g. `define code servants-code`).',
        lineSpan(headLine),
      );
      return null;
    }
    const decl: DefineCode = { kind: 'define-code', name: nameTok.text.toLowerCase(), nevers: [], obligations: [], span: lineSpan(headLine) };
    /** A line of a removed form was reported, so the block is not also empty. */
    let hasRemoved = false;

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      this.pos++;
      if (word === 'never') {
        lc.next();
        const n = this.parseNeverTail(lc, line);
        if (n) decl.nevers.push(n);
      } else if (word === 'protects') {
        lc.next();
        hasRemoved = true;
        this.diagnostics.error('parse.removed-protects', removedFormMessage('parse.removed-protects', restText(lc) || '<person>', '<protector>'), lineSpan(line));
      } else if (word === 'answers') {
        lc.next();
        if (!lc.matchWord('honestly') || !lc.atEnd()) {
          this.diagnostics.error('parse.answers-honestly', 'Expected `answers honestly` — the one `answers` obligation.', lc.restSpan());
        } else {
          decl.obligations.push({ kind: 'answers-honestly', span: lineSpan(line) });
        }
      } else {
        this.diagnostics.error(
          'parse.code-line',
          `Unrecognized line in \`define code\`: \`${line.raw.trim()}\` — expected \`never …\` or \`answers honestly\`.`,
          lineSpan(line),
        );
      }
    }
    if (decl.nevers.length === 0 && decl.obligations.length === 0 && !hasRemoved) {
      this.diagnostics.error(
        'parse.code-empty',
        'This `define code` block declares no lines — add `never …` or `answers honestly` lines, or remove the block.',
        decl.span,
      );
    }
    return decl;
  }

  /**
   * `define topic <actor> <act> as <alias>` (ADR-318 D12a) — one line, no
   * body. Words before `as` are raw; the actor/act split is the analyzer's.
   */
  private parseDefineWitnessedTopic(): DefineWitnessedTopic | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define topic
    const words: Array<{ word: string; span: Span }> = [];
    while (c.peek()?.kind === 'word' && !(c.isWord('as') && words.length > 0)) {
      const t = c.next()!;
      words.push({ word: t.text.toLowerCase(), span: t.span });
    }
    const asTok = c.matchWord('as');
    const aliasTok = c.next();
    if (words.length < 2 || !asTok || !aliasTok || aliasTok.kind !== 'word' || !c.atEnd()) {
      this.diagnostics.error(
        'parse.topic-alias',
        'Expected `define topic <actor> <act> as <alias>` (e.g. `define topic the Colonel backs down as the-colonels-shame`).',
        lineSpan(headLine),
      );
      return null;
    }
    return { kind: 'define-witnessed-topic', words, alias: aliasTok.text.toLowerCase(), span: lineSpan(headLine) };
  }

  /**
   * `define mood <name> like <mood>[, but <modifier>]` (ADR-310 D5,
   * Option 2). One line, no body. Word resolution (platform anchor, closed
   * modifier set) is the analyzer's gate.
   */
  private parseDefineMood(): DefineMood | null {
    const line = this.lines[this.pos++];
    const c = new Cursor(line.tokens, line);
    c.next();
    c.next(); // define mood
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error(
        'parse.define-mood-name',
        'Expected a mood name after `define mood` (e.g. `define mood haunted like grieving`).',
        lineSpan(line),
      );
      return null;
    }
    if (!c.matchWord('like')) {
      this.diagnostics.error(
        'parse.define-mood-like',
        'Expected `like <mood>` — a custom mood anchors at a platform mood (e.g. `define mood haunted like grieving, but restless`).',
        c.restSpan(),
      );
      return null;
    }
    const likeTok = c.next();
    if (!likeTok || likeTok.kind !== 'word') {
      this.diagnostics.error('parse.define-mood-like', 'Expected a platform mood word after `like`.', c.restSpan());
      return null;
    }
    let but: { word: string; span: Span } | null = null;
    if (c.peek()?.kind === 'comma') {
      c.next();
      const butTok = c.matchWord('but') ? c.next() : null;
      if (!butTok || butTok.kind !== 'word') {
        this.diagnostics.error(
          'parse.define-mood-but',
          'Expected `but <modifier>` after the comma (restless, stiller, darker, brighter).',
          c.restSpan(),
        );
        return null;
      }
      but = { word: butTok.text.toLowerCase(), span: butTok.span };
    }
    if (!c.atEnd()) {
      this.diagnostics.error('parse.define-mood-trailing', `Unexpected trailing text in the \`define mood\` line: \`${c.peek()!.text}\`.`, c.restSpan());
    }
    return {
      kind: 'define-mood',
      name: nameTok.text.toLowerCase(),
      like: { word: likeTok.text.toLowerCase(), span: likeTok.span },
      but,
      span: lineSpan(line),
    };
  }

  /** `define personality <name>` (ADR-310 D5) — one line, no body. */
  private parseDefinePersonality(): DefinePersonality | null {
    const line = this.lines[this.pos++];
    const c = new Cursor(line.tokens, line);
    c.next();
    c.next(); // define personality
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word' || !c.atEnd()) {
      this.diagnostics.error(
        'parse.define-personality',
        'Expected one adjective after `define personality` (e.g. `define personality watchful`).',
        lineSpan(line),
      );
      return null;
    }
    return { kind: 'define-personality', name: nameTok.text.toLowerCase(), span: lineSpan(line) };
  }

  private parseDefinePronouns(): DefinePronouns | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define pronouns
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word' || !c.atEnd()) {
      this.diagnostics.error('parse.pronouns-name', 'Expected a set name after `define pronouns` (e.g. `define pronouns ze`).', lineSpan(headLine));
      return null;
    }
    const decl: DefinePronouns = {
      kind: 'define-pronouns',
      name: nameTok.text.toLowerCase(),
      rows: [],
      span: lineSpan(headLine),
    };

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      this.pos++;
      if (word && PRONOUN_CASES.includes(word)) {
        lc.next();
        const formTok = lc.next();
        if (!formTok || formTok.kind !== 'word' || !lc.atEnd()) {
          this.diagnostics.error('parse.pronouns-row', `Expected one form word after \`${word}\` (e.g. \`${word} zir\`).`, lineSpan(line));
        } else {
          decl.rows.push({ case: word, form: formTok.text, span: lineSpan(line) });
        }
        continue;
      }
      this.diagnostics.error(
        'parse.pronouns-body',
        `Unrecognized line in \`define pronouns\`: \`${line.raw.trim()}\` — expected one of \`${PRONOUN_CASES.join('`, `')}\`.`,
        lineSpan(line),
      );
    }
    return decl;
  }

  /** `define sound|image|music <name> from "<file>"` (ADR-216) — data asset. */
  private parseDefineAsset(assetKind: 'sound' | 'image' | 'music'): DefineAsset | null {
    const line = this.lines[this.pos++];
    const c = new Cursor(line.tokens, line);
    c.next();
    c.next(); // define <kind>
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error('parse.asset-name', `Expected an asset name after \`define ${assetKind}\`.`, c.restSpan());
      return null;
    }
    if (!c.matchWord('from')) {
      // ADR-374 D6: a sound may be a sound in the world only, with no file.
      if (assetKind === 'sound' && c.atEnd()) {
        return this.parseSoundBody({ kind: 'define-asset', assetKind, name: nameTok.text, path: null, span: lineSpan(line) });
      }
      this.diagnostics.error('parse.asset-from', `Expected \`from "<file>"\` in the ${assetKind} declaration.`, c.restSpan());
      return null;
    }
    const pathTok = c.next();
    if (!pathTok || pathTok.kind !== 'string') {
      this.diagnostics.error('parse.asset-path', 'Expected a quoted file path after `from`.', c.restSpan());
      return null;
    }
    const decl: DefineAsset = { kind: 'define-asset', assetKind, name: nameTok.text, path: pathTok.text, span: lineSpan(line) };
    return assetKind === 'sound' ? this.parseSoundBody(decl) : decl;
  }

  /**
   * The optional body of a `define sound`: `heard: <text>` and `heard from
   * afar: <text>`. A sound with no indented line
   * after its head is the one-line form and is returned as it came.
   *
   * @param decl the sound, parsed from its head line; `this.pos` is the line after it
   * @returns the same declaration, with the heard lines its body states
   */
  private parseSoundBody(decl: DefineAsset): DefineAsset {
    const first = this.lines[this.pos];
    if (!first || first.indent === 0) return decl;

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      this.pos++;
      if (word === 'heard') {
        lc.next(); // heard
        const afar = lc.isWord('from') && lc.isWord('afar', 1);
        if (afar) {
          lc.next(); // from
          lc.next(); // afar
        }
        const form = afar ? 'heard from afar: <text>' : 'heard: <text>';
        const colon = lc.next();
        const text = colon?.kind === 'colon' ? restText(lc) : '';
        if (text === '') {
          this.diagnostics.error('parse.sound-heard', `Expected \`${form}\` in the sound block.`, lineSpan(line));
          continue;
        }
        const slot = afar ? 'heardFromAfar' : 'heard';
        if (decl[slot] !== undefined) {
          this.diagnostics.error('parse.sound-heard-repeated', `\`${decl.name}\` already has a \`${afar ? 'heard from afar' : 'heard'}:\` line. A sound has one of each.`, lineSpan(line));
          continue;
        }
        decl[slot] = { text, span: lineSpan(line) };
        this.noteProse([proseLine(line.raw, line.lineNo, text)]);
        continue;
      }
      this.diagnostics.error(
        'parse.sound-body',
        `Unrecognized line in \`define sound\`: \`${line.raw.trim()}\`. Expected \`heard: <text>\` or \`heard from afar: <text>\`.`,
        lineSpan(line),
      );
    }
    return decl;
  }

  /**
   * `define ambient <word>` / `define layer <word>` (ADR-241 D2): a
   * one-line named family channel declaration. Exactly one word — the
   * bed/layer name; the registered id is the loader's business.
   */
  private parseDefineFamilyChannel(family: 'ambient' | 'layer'): DefineFamilyChannel | null {
    const line = this.lines[this.pos++];
    const c = new Cursor(line.tokens, line);
    c.next();
    c.next(); // define ambient|layer
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error(
        'parse.channel-name',
        `Expected a ${family === 'ambient' ? 'bed' : 'layer'} name after \`define ${family}\`.`,
        c.restSpan(),
      );
      return null;
    }
    if (!c.atEnd()) {
      this.diagnostics.error(
        'parse.channel-name',
        `Unexpected trailing text after \`define ${family} ${nameTok.text}\` — the declaration is one word.`,
        c.restSpan(),
      );
      return null;
    }
    return { kind: 'define-family-channel', family, name: nameTok.text, span: lineSpan(line) };
  }

  // ---------------------------------------------------------- emit payload

  /**
   * ADR-216 payload fields: `<field> <value>` separated by `and` at the
   * flat (statement) level, by commas inside `{ … }` objects. Values:
   * literals, `[ … ]` arrays, `{ … }` objects, or value expressions
   * (world-state reads).
   */
  private parseEmitFields(c: Cursor, line: Line, mode: 'flat' | 'braced'): EmitField[] {
    const fields: EmitField[] = [];
    for (;;) {
      if (mode === 'braced' && c.peek()?.kind === 'rbrace') break;
      if (mode === 'flat' && (c.atEnd() || c.isWord('when'))) break;
      const startTok = c.peek();
      const key: string[] = [];
      while (!c.atEnd() && c.peek()!.kind === 'word' && !c.isWord('and') && !c.isWord('when')) {
        const t = c.peek()!;
        if (ARTICLES.has(t.text) && key.length > 0) break;
        const after = c.peek(1);
        const atValuePosition =
          !after ||
          after.kind === 'comma' ||
          after.kind === 'rbrace' ||
          (after.kind === 'word' && (after.text === 'and' || after.text === 'when'));
        if (atValuePosition && key.length > 0) break;
        key.push(t.text);
        c.next();
      }
      if (key.length === 0) {
        this.diagnostics.error('parse.emit-payload', 'Expected a payload field name.', c.restSpan());
        break;
      }
      const value = this.parseEmitValue(c, line);
      if (!value) break;
      fields.push({ key, value, span: startTok ? mergeSpans(startTok.span, value.span) : value.span });
      if (mode === 'flat') {
        if (!c.matchWord('and')) break;
      } else if (c.peek()?.kind === 'comma') {
        c.next();
      } else {
        break;
      }
    }
    return fields;
  }

  /** One ADR-216 payload value (recursive: literals, arrays, objects, value exprs). */
  private parseEmitValue(c: Cursor, line: Line): EmitValue | null {
    const t = c.peek();
    if (!t) {
      this.diagnostics.error('parse.emit-payload', 'Expected a payload value.', c.restSpan());
      return null;
    }
    if (t.kind === 'number' || t.kind === 'string') {
      c.next();
      return { kind: 'literal', value: t.text, literalKind: t.kind, span: t.span };
    }
    if (t.kind === 'lbracket') {
      c.next();
      const items: EmitValue[] = [];
      while (c.peek() && c.peek()!.kind !== 'rbracket') {
        const item = this.parseEmitValue(c, line);
        if (!item) break;
        items.push(item);
        if (c.peek()?.kind === 'comma') c.next();
        else break;
      }
      const close = c.next();
      let endSpan = t.span;
      if (!close || close.kind !== 'rbracket') {
        this.diagnostics.error('parse.emit-payload', 'Expected `]` to close the array.', c.restSpan());
      } else {
        endSpan = close.span;
      }
      return { kind: 'array', items, span: mergeSpans(t.span, endSpan) };
    }
    if (t.kind === 'lbrace') {
      c.next();
      const fields = this.parseEmitFields(c, line, 'braced');
      const close = c.next();
      let endSpan = t.span;
      if (!close || close.kind !== 'rbrace') {
        this.diagnostics.error('parse.emit-payload', 'Expected `}` to close the object.', c.restSpan());
      } else {
        endSpan = close.span;
      }
      return { kind: 'object', fields, span: mergeSpans(t.span, endSpan) };
    }
    const expr = this.parseValueExpr(c, line, EMIT_VALUE_STOPS);
    return { kind: 'expr', expr, span: expr.span };
  }

  // -------------------------------------------------------------- machines

  /**
   * `define machine <name> …` (ADR-215 `use state-machines`
   * depth; spelling A ratified 2026-07-18): `role <name> is <entity>`
   * bindings, `starts <state>`, and `state <name>[, terminal]` blocks. The
   * `use` requirement is the analyzer's gate.
   */
  private parseDefineMachine(): DefineMachine | null {
    const headLine = this.lines[this.pos++];
    const c = new Cursor(headLine.tokens, headLine);
    c.next();
    c.next(); // define machine
    const name: string[] = [];
    while (!c.atEnd() && c.peek()!.kind === 'word') name.push(c.next()!.text);
    if (name.length === 0) {
      this.diagnostics.error('parse.machine-name', 'Expected a machine name after `define machine`.', lineSpan(headLine));
    }
    const decl: DefineMachine = { kind: 'define-machine', name, roles: [], initialState: null, states: [], span: lineSpan(headLine) };

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const word = firstWord(line);
      const lc = new Cursor(line.tokens, line);
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      if (line.indent === 0) break;
      decl.span = mergeSpans(decl.span, lineSpan(line));
      if (word === 'role') {
        this.pos++;
        lc.next();
        const roleTok = lc.next();
        if (!roleTok || roleTok.kind !== 'word' || !lc.matchWord('is')) {
          this.diagnostics.error('parse.machine-role', 'Expected `role <name> is <entity>`.', lineSpan(line));
          continue;
        }
        const entity = this.parseNameRef(lc, () => false);
        if (entity.words.length === 0 || !lc.atEnd()) {
          this.diagnostics.error('parse.machine-role', 'Expected `role <name> is <entity>`.', lineSpan(line));
          continue;
        }
        decl.roles.push({ name: roleTok.text, entity, span: lineSpan(line) });
        continue;
      }
      if (word === 'starts') {
        this.pos++;
        lc.next();
        const stateTok = lc.next();
        if (!stateTok || stateTok.kind !== 'word' || !lc.atEnd()) {
          this.diagnostics.error('parse.machine-starts', 'Expected `starts <state>`.', lineSpan(line));
          continue;
        }
        if (decl.initialState !== null) {
          this.diagnostics.error('parse.machine-starts', 'This machine already declared its `starts` state.', lineSpan(line));
          continue;
        }
        decl.initialState = stateTok.text;
        continue;
      }
      if (word === 'state') {
        const state = this.parseMachineState(line);
        if (state) {
          decl.states.push(state);
          decl.span = mergeSpans(decl.span, state.span);
        }
        continue;
      }
      this.diagnostics.error('parse.machine-body', `Unrecognized line in \`define machine\`: \`${line.raw.trim()}\` — expected \`role\`, \`starts\`, or \`state\`.`, lineSpan(line));
      this.pos++;
    }
    return decl;
  }

  /** One `state <name>[, terminal]` block: transition lines + `on enter`/`on exit` bodies. */
  private parseMachineState(headLine: Line): MachineState | null {
    this.pos++;
    const c = new Cursor(headLine.tokens, headLine);
    c.next(); // state
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error('parse.machine-state', 'Expected a state name after `state`.', lineSpan(headLine));
      return null;
    }
    let terminal = false;
    if (c.peek()?.kind === 'comma') {
      c.next();
      if (c.matchWord('terminal')) terminal = true;
      else this.diagnostics.error('parse.machine-state', 'Only `, terminal` may follow the state name.', c.restSpan());
    }
    const state: MachineState = { name: nameTok.text, terminal, transitions: [], onEnter: [], onExit: [], span: lineSpan(headLine) };

    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent <= headLine.indent) break; // next state / end machine
      state.span = mergeSpans(state.span, lineSpan(line));
      const word = firstWord(line);
      if (word === 'when') {
        const transition = this.parseMachineTransition(line);
        if (transition) state.transitions.push(transition);
        continue;
      }
      if (word === 'on') {
        const lc = new Cursor(line.tokens, line);
        lc.next();
        const which = lc.next();
        if (which && which.kind === 'word' && (which.text === 'enter' || which.text === 'exit') && lc.atEnd()) {
          this.pos++;
          const body = this.parseStatements(line.indent, 'on');
          const endSpan = this.endOfBlock(line);
          state.span = mergeSpans(state.span, endSpan);
          if (which.text === 'enter') state.onEnter.push(...body);
          else state.onExit.push(...body);
          continue;
        }
        this.diagnostics.error('parse.machine-on', 'Only `on enter` and `on exit` blocks live in a machine `state`.', lineSpan(line));
        this.pos++;
        continue;
      }
      this.diagnostics.error('parse.machine-state-body', `Unrecognized line in a machine \`state\` block: \`${line.raw.trim()}\` — expected \`when …: <state>\`, \`on enter\`, or \`on exit\`.`, lineSpan(line));
      this.pos++;
    }
    return state;
  }

  /**
   * Whether a machine trigger is an act and a name with no article, `taking
   * Slate` (ADR-423 change 3), and not a condition: it opens with an `-ing`
   * word and holds no word that makes a condition of it, as `the string is
   * cut` does.
   */
  private isActThenName(head: readonly Token[]): boolean {
    return head[0].text.endsWith('ing') && head.every((t) => t.kind === 'word' && !CONDITION_VERBS.has(t.text));
  }

  /**
   * `when <trigger>[ while <condition>]: <target-state>`. Triggers:
   * `event <dotted.key>`, `<gerund> <entity name>` (action on a target),
   * a single bare word (analyzer resolves condition-vs-gerund), or a
   * condition.
   */
  private parseMachineTransition(line: Line): MachineTransition | null {
    this.pos++;
    const tokens = line.tokens;
    const colonIndex = tokens.map((t) => t.kind === 'colon').lastIndexOf(true);
    if (colonIndex === -1 || colonIndex !== tokens.length - 2 || tokens[tokens.length - 1].kind !== 'word') {
      this.diagnostics.error('parse.machine-when', 'Expected `when <trigger>[ while <condition>]: <target-state>`.', lineSpan(line));
      return null;
    }
    const target = tokens[tokens.length - 1].text;
    let head = tokens.slice(1, colonIndex);
    let condition: ConditionNode | null = null;
    const whileIndex = head.findIndex((t) => t.kind === 'word' && t.text === 'while');
    if (whileIndex !== -1) {
      condition = this.parseCondition(new Cursor(head.slice(whileIndex + 1), line), line);
      head = head.slice(0, whileIndex);
    }
    const hc = new Cursor(head, line);
    const first = hc.peek();
    if (!first) {
      this.diagnostics.error('parse.machine-when', 'Expected a trigger after `when`.', lineSpan(line));
      return null;
    }
    // An act of two words: `when switching on the lamp`.
    const wordsOnly = head.every((token) => token.kind === 'word') ? matchAct(head, (name) => this.isAct(name)) : null;
    const spokenAct = wordsOnly?.action.includes('_') ? wordsOnly : null;
    let trigger: MachineTransition['trigger'];
    if (first.kind === 'word' && first.text === 'event') {
      hc.next();
      const key = this.readLabelKey(hc); // ADR-256: dotless Chord event id; story-loader translates to the platform id
      if (!key || !hc.atEnd()) {
        this.diagnostics.error('parse.machine-when', 'Expected `event <event.key>`.', lineSpan(line));
        return null;
      }
      trigger = { kind: 'event', event: key };
    } else if (first.kind === 'word' && first.text.includes('_')) {
      this.reportActUnderscore(first);
      return null;
    } else if (spokenAct && spokenAct.things.length === 0) {
      trigger = { kind: 'word', word: spokenAct.action, span: first.span };
    } else if (spokenAct) {
      const words = spokenAct.things.map((word) => word.text);
      const article = ARTICLES.has(words[0]) ? words[0] : null;
      const span = mergeSpans(spokenAct.things[0].span, spokenAct.things[spokenAct.things.length - 1].span);
      trigger = { kind: 'action', action: spokenAct.action, target: { kind: 'name', article, words: article ? words.slice(1) : words, span } };
    } else if (first.kind === 'word' && !ARTICLES.has(first.text) && head.length === 1) {
      trigger = { kind: 'word', word: first.text, span: first.span };
    } else if (first.kind === 'word' && !ARTICLES.has(first.text) && head[1]?.kind === 'word' && (ARTICLES.has(head[1].text) || head[1].text === 'it' || this.isActThenName(head))) {
      const action = hc.next()!.text;
      if (hc.isWord('it')) {
        // Machines are story-owned — there is no `it` (mirror of the
        // story-clause rule); name the entity or role.
        this.diagnostics.error('parse.machine-when', '`it` is not bound in a machine — name the entity or a declared role.', lineSpan(line));
        return null;
      }
      const targetRef = this.parseNameRef(hc, () => false);
      if (targetRef.words.length === 0 || !hc.atEnd()) {
        this.diagnostics.error('parse.machine-when', `Expected an entity or role name after \`${action}\`.`, lineSpan(line));
        return null;
      }
      trigger = { kind: 'action', action, target: targetRef };
    } else {
      trigger = { kind: 'condition', condition: this.parseCondition(hc, line) };
    }
    return { trigger, condition, target, span: lineSpan(line) };
  }

  // ------------------------------------------------------------ statements

  /**
   * Parse statement lines until an `end`/`else`/`or`/`when`-arm boundary at
   * or below `openIndent` is reached. The terminator line is NOT consumed.
   */
  /**
   * Parse an indented statement body.
   *
   * @param openIndent     indent of the line that opened the body
   * @param clauseKeyword  the HOST CLAUSE's keyword (`on`, `after`, …), which
   *                       governs refusal legality and descends unchanged into
   *                       nested routing blocks (ADR-289 D3)
   * @param blockName      the innermost enclosing block, for diagnostics only;
   *                       defaults to the clause when the body is the clause's own
   */
  private parseStatements(openIndent: number, clauseKeyword: string, blockName = clauseKeyword): Statement[] {
    const body: Statement[] = [];
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent <= openIndent) break;
      if ((firstWord(line) === 'else' || firstWord(line) === 'or') && line.tokens.length === 1) break;
      if (looksLikeComment(line)) {
        this.skipCommentInsideBlock(line);
        continue;
      }
      const stmt = this.parseStatement(line, clauseKeyword, blockName);
      if (stmt) body.push(stmt);
    }
    return body;
  }

  /**
   * `<person> asks <question> [when <condition>]`, or `invites` (ADR-423 change
   * 23): one word after the verb, which names a `define exchange`. Any other
   * line with those words is a person's act or a mistake, and is not taken.
   */
  private parseQuestionLine(line: Line): ThenOpenStmt | null {
    const at = questionVerbAt(line);
    if (at < 1) return null;
    const question = line.tokens[at + 1];
    const c = new Cursor(line.tokens, line);
    const asker = this.parseNameRef(c, (t) => t === line.tokens[at]);
    if (asker.words.length === 0 || c.i !== at) return null;
    this.pos++;
    c.i = at + 2;
    const stmtWhen = this.parseStatementWhen(c, line);
    return { kind: 'then-open', word: line.tokens[at].text as 'asks' | 'invites', asker, exchange: question.text, stmtWhen, span: lineSpan(line) };
  }

  private parseStatement(line: Line, blockKeyword: string, blockName: string = blockKeyword): Statement | null {
    const word = firstWord(line);
    const c = new Cursor(line.tokens, line);

    // ADR-404 decision 6: the opening's routines are not statements.
    if (isOpeningRoutineName(word)) {
      this.reportOpeningRoutineOutside(line, word);
      this.pos++;
      return null;
    }

    if (word && ORDINALS[word] !== undefined && c.isWord('time', 1)) {
      return this.parseOrdinalBlock(line, blockKeyword);
    }

    if (lineHasMust(line)) {
      this.pos++;
      this.reportRemovedMust(line);
      return null;
    }

    const question = this.parseQuestionLine(line);
    if (question) return question;

    switch (word) {
      case 'refuse':
      case 'phrase': {
        this.pos++;
        c.next();
        if (word === 'refuse' && c.isWord('when')) {
          this.reportRemovedRefuseWhen(line);
          return null;
        }
        const name = this.readLabelName(c);
        if (!name) {
          this.diagnostics.error('parse.phrase-ref', `Expected a phrase key after \`${word}\`.`, c.restSpan());
          return null;
        }
        const key = name.key;
        const params = this.parseParams(c, line);
        if (word === 'refuse') {
          if (isReactionBlock(blockKeyword)) {
            this.reportRefusalInAfter(line, blockKeyword);
            return null;
          }
          // Misordered prohibition (platform-issue-sweep Phase 8 #15c):
          // `refuse <key> when <condition>` used to leave the `when …`
          // tokens unconsumed and silently compile as an UNCONDITIONAL
          // refuse. Error with a fix-it instead.
          if (c.isWord('when')) {
            this.diagnostics.error(
              'parse.refuse-order',
              `\`refuse\` takes no \`when\` — put the condition in the \`while\` of a clause of its own, with \`refuse ${key}\` under it.`,
              c.restSpan(),
            );
            return null;
          }
          return { kind: 'refuse', phraseKey: key, nameSpan: name.span, params, span: lineSpan(line) } as RefuseStmt;
        }
        const stmtWhen = this.parseStatementWhen(c, line);
        // GH #335: the other order — `phrase <key> when <cond> with <p> = <v>`.
        // The condition stops at `with` (a PHRASE_STOP), so any bindings that
        // follow it are read now rather than left unconsumed.
        if (c.isWord('with')) params.push(...this.parseParams(c, line));
        // Declare-and-emit sugar (§2.6/§3.3): a deeper-indented bare prose
        // block after `phrase <key>` registers the text under the key.
        let inlineText: TextValue | null = null;
        const next = this.lines[this.pos];
        if (next && next.indent > line.indent && !isStatementLine(next)) {
          inlineText = this.parseProseParagraph(line.indent + 1, line.indent);
        } else if (next && next.indent > line.indent) {
          // The fork D8 §3.1 is about: this line sits where prose is legal but
          // opens with a lowercase statement keyword, so it is read as a
          // statement. The heuristic is unchanged — we only remember that
          // prose was possible here, so a parse failure on this exact line can
          // name the author's remedy instead of only the parser's confusion.
          this.proseCandidate = next;
        }
        const span = inlineText ? mergeSpans(lineSpan(line), inlineText.span) : lineSpan(line);
        return { kind: 'phrase', phraseKey: key, nameSpan: name.span, params, inlineText, stmtWhen, span } as PhraseStmt;
      }
      case 'emit': {
        this.pos++;
        c.next();
        // ADR-256: an event id is a single dotless Chord token (`media-sound-play`);
        // story-loader translates it to the platform's dotted id at the emit seam.
        // A `.` now raises `parse.dotted-key` (ADR-254 uniform).
        const event: string[] = [];
        while (!c.atEnd() && !c.isWord('when') && !c.isWord('with')) {
          const segment = this.readLabelKey(c);
          if (!segment) break;
          event.push(segment);
        }
        if (event.length === 0) {
          this.diagnostics.error('parse.emit', 'Expected an event name after `emit`.', lineSpan(line));
          return null;
        }
        // An event name is one word. Several words would name an event with
        // spaces in it, which nothing in the platform is called.
        if (event.length > 1) {
          const joined = event.join('-');
          this.diagnostics.error(
            'parse.emit-name',
            `An event name is one word; "${event.join(' ')}" is ${event.length}. Join them with hyphens: \`emit ${joined}\`.`,
            lineSpan(line),
          );
          event.splice(0, event.length, joined);
        }
        // ADR-216 payload: `with <field> <value> [and …]` — the create-data
        // grammar; bracketed/braced structures inside separate with commas.
        const payload: EmitField[] = [];
        if (c.matchWord('with')) {
          payload.push(...this.parseEmitFields(c, line, 'flat'));
        }
        const stmtWhen = this.parseStatementWhen(c, line);
        return { kind: 'emit', event, payload, stmtWhen, span: lineSpan(line) } as EmitStmt;
      }
      case 'stop': {
        // `stop music` / `stop ambient` are media (ADR-216); any other
        // object is a timer (ADR-325 D3c).
        if (c.isWord('music', 1) || c.isWord('ambient', 1)) {
          this.pos++;
          return this.parseMediaStatement(word, c, line);
        }
        this.pos++;
        c.next();
        const target = this.parseValueExpr(c, line, new Set(['when']));
        const stmtWhen = this.parseStatementWhen(c, line);
        return { kind: 'timer-verb', verb: 'stop', target, stmtWhen, span: lineSpan(line) } as TimerVerbStmt;
      }
      case 'play':
      case 'show':
      case 'hide':
      case 'transition':
      case 'clear': {
        this.pos++;
        return this.parseMediaStatement(word, c, line);
      }
      case 'set': {
        this.pos++;
        c.next();
        const target = this.parseValueExpr(c, line, new Set(['to']));
        if (!c.matchWord('to')) {
          this.diagnostics.error('parse.set-to', `Expected \`to <value>\` in the \`set\` statement.${this.misparseHint(line)}`, c.restSpan());
          return null;
        }
        if (target.kind === 'possessive' && target.field.length === 1 && target.field[0] === 'wind') {
          // ADR-375 D4: `set the <expanse>'s wind to <direction | n degrees | calm>`.
          const first = c.peek();
          const wind: WindValue | null = c.isWord('calm') ? (c.next(), { kind: 'calm' }) : this.parseWindValue(c);
          if (!wind || !first) {
            this.diagnostics.error('parse.set-wind', 'Expected `to <direction>`, `to <n> degrees` or `to calm` after `wind`.', first?.span ?? c.restSpan());
            return null;
          }
          const valueSpan = mergeSpans(first.span, c.peek(-1)?.span ?? first.span);
          const stmtWhen = this.parseStatementWhen(c, line);
          if (!c.atEnd()) {
            this.diagnostics.error('parse.set-trailing', `Unexpected words after the \`set\` value: \`${c.peek()!.text}\`.`, c.restSpan());
            return null;
          }
          const value: ValueExpr = { kind: 'bare', words: [wind.kind === 'calm' ? 'calm' : wind.kind === 'direction' ? wind.direction : `${wind.bearing} degrees`], span: valueSpan };
          return { kind: 'set', target, value, wind, stmtWhen, span: lineSpan(line) } as SetStmt;
        }
        const value = this.parseValueExpr(c, line, new Set(['when']));
        const stmtWhen = this.parseStatementWhen(c, line);
        if (!c.atEnd()) {
          this.diagnostics.error('parse.set-trailing', `Unexpected words after the \`set\` value: \`${c.peek()!.text}\`.`, c.restSpan());
          return null;
        }
        return { kind: 'set', target, value, stmtWhen, span: lineSpan(line) } as SetStmt;
      }
      case 'start':
      case 'restart':
      case 'reset':
      case 'interrupt': {
        // ADR-325 D3c: `<verb> <timer> [when <cond>]`. ADR-366 D5c: `start
        // <vehicle> heading <direction>` — the analyzer resolves the name.
        this.pos++;
        c.next();
        const target = this.parseValueExpr(c, line, new Set(['when', 'heading']));
        if (target.kind === 'bare' && target.words.length === 0) return null;
        let heading: TimerVerbStmt['heading'];
        if (c.isWord('heading')) {
          const headingTok = c.next()!;
          const dirTok = c.peek();
          if (dirTok?.kind === 'number' && c.isWord('degrees', 1)) {
            // ADR-375 D2: a bearing in whole degrees, 0..359.
            c.next();
            const degTok = c.next()!;
            const bearing = Number(dirTok.text);
            if (!Number.isInteger(bearing) || bearing < 0 || bearing > 359) {
              this.diagnostics.error('parse.heading-direction', 'Expected a bearing of 0 to 359 degrees after `heading`.', dirTok.span);
              return null;
            }
            heading = { bearing, span: mergeSpans(headingTok.span, degTok.span) };
          } else {
            c.next();
            if (!dirTok || dirTok.kind !== 'word' || !DIRECTIONS.has(dirTok.text)) {
              this.diagnostics.error('parse.heading-direction', 'Expected a direction after `heading` (`start the Marigold heading north`, or `heading 135 degrees`).', dirTok?.span ?? c.restSpan());
              return null;
            }
            heading = { direction: dirTok.text, span: mergeSpans(headingTok.span, dirTok.span) };
          }
        }
        const stmtWhen = this.parseStatementWhen(c, line);
        return { kind: 'timer-verb', verb: word, target, ...(heading ? { heading } : {}), stmtWhen, span: lineSpan(line) } as TimerVerbStmt;
      }
      case 'send': {
        // ADR-366 D5d: `send <vehicle> to <destination> [when <cond>]`.
        this.pos++;
        c.next();
        const vehicle = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'to');
        if (vehicle.words.length === 0 || !c.matchWord('to')) {
          this.diagnostics.error('parse.send', 'Expected `send <vehicle> to <destination>`.', c.restSpan());
          return null;
        }
        let destination: SendStmt['destination'];
        if (c.peek()?.kind === 'number') {
          // ADR-376 D3: `send <vehicle> to <x>, <y>` — a course to a cell.
          const x = c.next()!;
          const comma = c.next();
          const y = c.next();
          if (!comma || comma.kind !== 'comma' || !y || y.kind !== 'number' || !Number.isInteger(Number(x.text)) || !Number.isInteger(Number(y.text))) {
            this.diagnostics.error('parse.send', 'Expected `send <vehicle> to <x>, <y>` — two whole numbers.', c.atEnd() ? x.span : c.restSpan());
            return null;
          }
          destination = { kind: 'coordinates', x: Number(x.text), y: Number(y.text), span: mergeSpans(x.span, y.span) };
        } else {
          destination = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'when');
          if (destination.words.length === 0) {
            this.diagnostics.error('parse.send', 'Expected a destination after `to` in the `send` statement.', c.restSpan());
            return null;
          }
        }
        const stmtWhen = this.parseStatementWhen(c, line);
        if (!c.atEnd()) {
          this.diagnostics.error('parse.send', `Unexpected words after the destination: \`${restText(c)}\`.`, c.restSpan());
          return null;
        }
        return { kind: 'send', vehicle, destination, stmtWhen, span: lineSpan(line) } as SendStmt;
      }
      case 'raise':
      case 'lower': {
        // ADR-264 D2: `raise`/`lower <target> by <n> [when <cond>]`.
        this.pos++;
        c.next();
        const target = this.parseValueExpr(c, line, new Set(['by']));
        if (!c.matchWord('by')) {
          this.diagnostics.error('parse.counter-by', `Expected \`by <number>\` in the \`${word}\` statement.`, c.restSpan());
          return null;
        }
        const amtTok = c.next();
        if (!amtTok || amtTok.kind !== 'number') {
          this.diagnostics.error('parse.counter-amount', 'Expected a non-negative number after `by`.', c.restSpan());
          return null;
        }
        const stmtWhen = this.parseStatementWhen(c, line);
        return { kind: word, target, amount: Number(amtTok.text), stmtWhen, span: lineSpan(line) } as CounterMutateStmt;
      }
      case 'change': {
        this.pos++;
        c.next();
        // `change mood to <word>` and `change feeling toward <entity> to
        // <feeling>` name nobody, and were removed (ADR-423 changes 30 and
        // 31). Both are read so that the analyzer can write the line out
        // with the name of whoever's block it stands in.
        if (c.isWord('mood') && c.isWord('to', 1)) {
          c.next();
          c.next();
          const moodTok = c.next();
          if (!moodTok || moodTok.kind !== 'word') {
            this.diagnostics.error('parse.change-mood', 'Expected a mood word after `change mood to`.', c.restSpan());
            return null;
          }
          const stmtWhen = this.parseStatementWhen(c, line);
          return { kind: 'change-mood', mood: moodTok.text.toLowerCase(), stmtWhen, span: lineSpan(line) } as ChangeMoodStmt;
        }
        if (c.isWord('feeling')) {
          c.next();
          if (!c.matchWord('toward')) {
            this.diagnostics.error('parse.change-feeling', 'Expected `toward <entity>` in the `change feeling` statement.', c.restSpan());
            return null;
          }
          const target = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'to');
          const word = c.matchWord('to') ? c.next() : null;
          const attitude = ATTITUDES.find((one) => one.words[0] === word?.text);
          const feeling = attitude?.feeling ?? feelingOfVerb(word?.text ?? '', 'says');
          if (target.words.length === 0 || feeling === null) {
            this.diagnostics.error('parse.change-feeling', 'A feeling is changed with `make`: `make <person> trust <target>`.', lineSpan(line));
            return null;
          }
          if (attitude) c.matchWord(attitude.words[1]);
          const stmtWhen = this.parseStatementWhen(c, line);
          const removed: MakeFeelingStmt = {
            kind: 'make-feeling', person: null, act: 'begin', feeling, strength: null, target, stmtWhen, span: lineSpan(line),
          };
          return removed;
        }
        // ADR-327 D9/D10: `change the player to <entity>` — the role moves to
        // a named character. The tail is a name ref, not the single state word
        // the generic `change` takes, so this is its own statement kind and
        // has to be recognized before the generic target parse consumes `to`.
        const playerAt = c.isWord('the') && c.isWord('player', 1) ? 2 : c.isWord('player') ? 1 : -1;
        if (playerAt > 0 && c.isWord('to', playerAt)) {
          for (let i = 0; i <= playerAt; i++) c.next();
          const target = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'when');
          if (target.words.length === 0) {
            this.diagnostics.error(
              'parse.change-player',
              'Expected a character name after `change the player to`.',
              c.restSpan(),
            );
            return null;
          }
          const stmtWhen = this.parseStatementWhen(c, line);
          return { kind: 'change-player', target, stmtWhen, span: lineSpan(line) } as ChangePlayerStmt;
        }
        const entity = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'to');
        if (!c.matchWord('to')) {
          this.diagnostics.error('parse.change-to', 'Expected `to <state>` in the `change` statement.', c.restSpan());
          return null;
        }
        const state = c.next();
        if (!state || state.kind !== 'word') {
          this.diagnostics.error('parse.change-state', 'Expected a state name after `to`.', c.restSpan());
          return null;
        }
        const stmtWhen = this.parseStatementWhen(c, line);
        return { kind: 'change', entity, state: state.text, stmtWhen, span: lineSpan(line) } as ChangeStmt;
      }
      case 'move': {
        // ADR-325 D1–D2: `move X to <place>` | `move X here` | `move X offstage`.
        // A trailing `here`/`offstage` (end of line or before `when`) ends
        // the entity; anywhere else it is part of the entity's name.
        this.pos++;
        c.next();
        const entity = this.parseNameRef(c, (t) =>
          t.kind === 'word' && (t.text === 'to' || (this.isTrailingPlaceWord(c, t.text))),
        );
        let place: PlaceExpr;
        if (c.isWord('here') || c.isWord('offstage')) {
          const tok = c.next()!;
          place = { kind: tok.text as 'here' | 'offstage', span: tok.span };
        } else {
          if (!c.matchWord('to')) {
            this.diagnostics.error('parse.move-to', `Expected \`to <place>\`, \`here\`, or \`offstage\` in the \`move\` statement.${this.misparseHint(line)}`, c.restSpan());
            return null;
          }
          place = this.parsePlace(c, line, new Set(['when']), true);
        }
        const stmtWhen = this.parseStatementWhen(c, line);
        return { kind: 'move', entity, place, stmtWhen, span: lineSpan(line) } as MoveStmt;
      }
      case 'make': {
        // ADR-325 Amendment W1: `make <actor> wear <item>` |
        // `make <actor> take off <item>`, each with the ordinary `when` tail.
        // The actor's name runs up to the verb (`wear`, or `take` followed by
        // `off`); the item's name runs to `when` or the end of the line.
        // ADR-400 D12: `make <character> know <topic>[, <slot>]…`.
        // ADR-418 A2: `remember`, `forget`, `stop remembering`, `start remembering`.
        // ADR-423 change 31: a feeling, or `stop` and one.
        this.pos++;
        c.next();
        const actor = this.parseNameRef(
          c,
          (t) =>
            t.kind === 'word' &&
            (['wear', 'know', 'remember', 'forget'].includes(t.text) ||
              (t.text === 'take' && c.isWord('off', 1)) ||
              ((t.text === 'stop' || t.text === 'start') && c.isWord('remembering', 1)) ||
              makesFeeling(c)),
        );
        if (actor.words.length === 0) {
          this.diagnostics.error('parse.make-actor', 'Expected an actor after `make` — `make <actor> wear <item>`, `make <actor> take off <item>` or `make <character> know <topic>`.', c.restSpan());
          return null;
        }
        if (c.matchWord('know')) {
          const topic = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'when');
          if (topic.words.length === 0) {
            this.diagnostics.error('parse.make-topic', 'Expected a topic after `know` (e.g. `make Orrin know the price, told`).', c.restSpan());
            return null;
          }
          const slots = this.parseWordSlots(c, 'know', 'make Orrin know the price, told');
          if (slots === null) return null;
          const stmtWhen = this.parseStatementWhen(c, line);
          const known: KnowStmt = { kind: 'know', character: actor, topic, slots, stmtWhen, span: lineSpan(line) };
          return known;
        }
        if (makesFeeling(c)) return this.parseMakeFeeling(c, line, actor);
        if (['remember', 'forget', 'stop', 'start'].some((verb) => c.isWord(verb))) return this.parseMemoryStatement(c, line, actor);
        let verb: 'wear' | 'take-off';
        if (c.matchWord('wear')) {
          verb = 'wear';
        } else if (c.isWord('take') && c.isWord('off', 1)) {
          c.next();
          c.next();
          verb = 'take-off';
        } else {
          this.diagnostics.error('parse.make-verb', `Expected \`wear\`, \`take off\`, \`know\`, \`remember\`, \`forget\`, \`stop remembering\`, \`start remembering\` or a feeling (\`trust\`, \`wary of\`, \`stop trusting\`) after the actor in the \`make\` statement.${this.misparseHint(line)}`, c.restSpan());
          return null;
        }
        const item = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'when');
        if (item.words.length === 0) {
          this.diagnostics.error('parse.make-item', `Expected the garment after \`${verb === 'wear' ? 'wear' : 'take off'}\`.`, c.restSpan());
          return null;
        }
        const stmtWhen = this.parseStatementWhen(c, line);
        return { kind: verb, actor, item, stmtWhen, span: lineSpan(line) } as WearStmt;
      }
      case 'remove': {
        // Z6 (ADR-213 Q3): `remove <entity> [when <cond>]` — out of play
        // entirely, permanently. No `to` clause (orphaning is not a form).
        this.pos++;
        c.next();
        const entity = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'when');
        if (entity.words.length === 0) {
          this.diagnostics.error('parse.remove-entity', 'Expected an entity after `remove`.', c.restSpan());
          return null;
        }
        const stmtWhen = this.parseStatementWhen(c, line);
        return { kind: 'remove', entity, stmtWhen, span: lineSpan(line) } as RemoveStmt;
      }
      case 'award': {
        this.pos++;
        c.next();
        const expression: string[] = [];
        let once = false;
        while (!c.atEnd() && !c.isWord('when')) {
          const t = c.next()!;
          if (t.kind === 'comma' && c.isWord('once')) {
            c.next();
            once = true;
            break;
          }
          expression.push(t.text);
        }
        const stmtWhen = this.parseStatementWhen(c, line);
        return { kind: 'award', expression, once, stmtWhen, span: lineSpan(line) } as AwardStmt;
      }
      case 'win':
      case 'lose': {
        this.pos++;
        c.next();
        const key = c.peek();
        let phraseKey: string | null = null;
        let nameSpan: Span | null = null;
        if (key && key.kind === 'word' && key.text !== 'when') {
          phraseKey = key.text;
          nameSpan = key.span;
          c.next();
        }
        const stmtWhen = this.parseStatementWhen(c, line);
        return { kind: word, phraseKey, nameSpan, stmtWhen, span: lineSpan(line) } as Statement;
      }
      case 'kill': {
        // `kill the player [<phrase-key>] [when <cond>]` (ADR-227) — peer to
        // win/lose; terminal death via the platform killPlayer sink.
        this.pos++;
        c.next();
        if (!c.matchWord('the') || !c.matchWord('player')) {
          this.diagnostics.error(
            'parse.kill-statement',
            'Expected `kill the player [<phrase-key>] [when <condition>]`.',
            lineSpan(line),
          );
          return null;
        }
        const key = c.peek();
        let phraseKey: string | null = null;
        let nameSpan: Span | null = null;
        if (key && key.kind === 'word' && key.text !== 'when') {
          phraseKey = key.text;
          nameSpan = key.span;
          c.next();
        }
        const stmtWhen = this.parseStatementWhen(c, line);
        // ADR-325 D3i: an indented prose block in place of the key — the
        // same declare-and-emit shape `phrase <key>` takes.
        let inlineText: TextValue | null = null;
        const next = this.lines[this.pos];
        if (next && next.indent > line.indent && !isStatementLine(next)) {
          if (phraseKey) {
            this.diagnostics.error(
              'parse.kill-body',
              '`kill the player` takes a phrase key or an indented text body, not both.',
              lineSpan(next),
            );
          }
          inlineText = this.parseProseParagraph(line.indent + 1, line.indent);
        }
        const span = inlineText ? mergeSpans(lineSpan(line), inlineText.span) : lineSpan(line);
        return { kind: 'kill', phraseKey, nameSpan, inlineText, stmtWhen, span } as KillStmt;
      }
      case 'then': {
        // `then asks|invites <question>` was removed (ADR-423 change 23). It is
        // still read, so that the analyzer can write the line out with the
        // name of whoever speaks here.
        this.pos++;
        c.next();
        let thenWord: 'asks' | 'invites' | null = null;
        if (c.matchWord('asks')) thenWord = 'asks';
        else if (c.matchWord('invites')) thenWord = 'invites';
        if (!thenWord) {
          this.diagnostics.error('parse.then-word', 'Expected `asks` or `invites` after `then`.', c.restSpan());
          return null;
        }
        const exchange = this.readLabelKey(c);
        if (!exchange || !c.atEnd()) {
          this.diagnostics.error('parse.then-exchange', `Expected an exchange key after \`then ${thenWord}\` — a single kebab-case word naming a \`define exchange\` of the same owner.`, c.restSpan());
          return null;
        }
        return { kind: 'then-open', word: thenWord, asker: null, exchange, stmtWhen: null, span: lineSpan(line) };
      }
      case 'deflect': {
        // ADR-320 D8: `deflect to <topic>` — redirect to a row of the
        // owner's own topic table. Conversation rows only.
        this.pos++;
        c.next();
        if (!CONVERSATION_BLOCKS.has(blockKeyword)) {
          this.diagnostics.error('parse.deflect-context', '`deflect to` belongs to conversation rows — topic, greetings, exchange, and initiative bodies only.', lineSpan(line));
          return null;
        }
        if (!c.matchWord('to')) {
          this.diagnostics.error('parse.deflect-to', 'Expected `to <topic>` after `deflect`.', c.restSpan());
          return null;
        }
        const first = c.peek();
        let target: DeflectStmt['target'];
        if (first && first.kind === 'string') {
          c.next();
          if (first.text.trim() === '') {
            this.diagnostics.error('parse.deflect-target', 'A quoted deflect target cannot be empty.', first.span);
            return null;
          }
          target = { kind: 'text', text: first.text, span: first.span };
        } else {
          const ref = this.parseNameRef(c, () => false);
          if (ref.words.length === 0) {
            this.diagnostics.error('parse.deflect-target', 'Expected an entity name or a quoted topic after `deflect to`.', c.restSpan());
            return null;
          }
          target = { kind: 'entity', ref };
        }
        if (!c.atEnd()) {
          this.diagnostics.error('parse.deflect-target', 'Unexpected words after the deflect target — the form is `deflect to <topic>`.', c.restSpan());
          return null;
        }
        return { kind: 'deflect', target, span: lineSpan(line) } as DeflectStmt;
      }
      case 'leave': {
        // ADR-320 D8: `leave` — the owner exits the scene (a movement
        // move; world legality is dispatch's). Conversation rows only.
        this.pos++;
        c.next();
        if (!CONVERSATION_BLOCKS.has(blockKeyword)) {
          this.diagnostics.error('parse.leave-context', '`leave` belongs to conversation rows — topic, greetings, exchange, and initiative bodies only.', lineSpan(line));
          return null;
        }
        if (!c.atEnd()) {
          this.diagnostics.error('parse.leave', '`leave` stands alone — the owner exits the scene; there is nothing to add.', c.restSpan());
          return null;
        }
        return { kind: 'leave', span: lineSpan(line) } as LeaveStmt;
      }
      case 'hold': {
        // ADR-320 D7: `hold their tongue` — suppress the seizure.
        // Initiative rows only.
        this.pos++;
        c.next();
        if (blockKeyword !== 'initiative') {
          this.diagnostics.error('parse.hold-tongue-context', '`hold their tongue` can be used only in a `define initiative` row or in a list under `say`.', lineSpan(line));
          return null;
        }
        if (!c.matchWord('their') || !c.matchWord('tongue') || !c.atEnd()) {
          this.diagnostics.error('parse.hold-tongue', 'Expected `hold their tongue` — the suppression statement, exactly three words.', c.restSpan());
          return null;
        }
        return { kind: 'hold-tongue', span: lineSpan(line) } as HoldTongueStmt;
      }
      case 'if':
        // Removed — given 4 amended (ratchet 2026-07-11).
        this.diagnostics.error(
          'parse.removed-if',
          removedFormMessage('parse.removed-if'),
          lineSpan(line),
        );
        this.pos++;
        this.skipBody(line.indent);
        return null;
      case 'select':
        return this.parseSelect(line, blockKeyword);
      case 'each':
        return this.parseEachBlock(line, blockKeyword);
      default: {
        // ADR-329 D1: a name-led line whose later words include an action
        // verb is an acting statement candidate — `the guards take the
        // sword`. Anything else stays the unknown statement it always was.
        const face = this.tryParseLoseFace(line, blockKeyword);
        if (face) return face;
        const act = this.tryParseActStatement(line, blockKeyword);
        if (act) return act;
        this.diagnostics.error(
          'parse.unknown-statement',
          `Unknown statement \`${word ?? line.raw.trim()}\` in \`${blockName}\` block.${this.misparseHint(line)}`,
          lineSpan(line),
        );
        this.pos++;
        return null;
      }
    }
  }

  /**
   * The act of losing face a line says, and how many words its person's name
   * has: `Ansgar admits fault` (ADR-423 change 34). Whether a story's own
   * action has the same words is the analyzer's (`storyActsWithTheseWords`):
   * only it has every imported file.
   */
  private faceActOf(line: Line): { act: string; nameLength: number } | null {
    const { tokens } = line;
    const whenAt = tokens.findIndex((t) => t.kind === 'word' && t.text === 'when');
    const words = (whenAt === -1 ? tokens : tokens.slice(0, whenAt)).map((t) => (t.kind === 'word' ? t.text : ''));
    if (words.includes('')) return null;
    for (const act of CHARACTER_MANIFEST.faceActs) {
      const written = writtenFaceAct(act).split(' ');
      const nameLength = words.length - written.length;
      if (nameLength < 1 || !written.every((word, i) => words[nameLength + i] === word)) continue;
      return { act, nameLength };
    }
    return null;
  }

  /** `<person> <act>` for one of the six acts of losing face, or null when the line is not one. */
  private tryParseLoseFace(line: Line, blockKeyword: string): LoseFaceStmt | null {
    const found = this.faceActOf(line);
    if (!found) return null;
    this.pos++;
    const c = new Cursor(line.tokens, line);
    const person = this.parseNameRef(c, (t) => t === line.tokens[found.nameLength]);
    c.i = found.nameLength + writtenFaceAct(found.act).split(' ').length;
    const words = line.tokens.slice(0, c.i).map((t) => ({ text: t.text, span: t.span }));
    const stmtWhen = this.parseStatementWhen(c, line);
    return { kind: 'lose-face', person, act: found.act, words, bodyKind: blockKeyword, stmtWhen, span: lineSpan(line) };
  }

  /**
   * ADR-329 D1: admit `<actor> <verb> …` as an acting statement when the line
   * is all words (a `when` suffix aside) and some word after the first lemma-
   * matches a verb that opens a standard shape or one of this file's own
   * `define action`/`extend action` grammar lines. The words are carried raw:
   * only the analyzer knows the story's entities, so only it can split the
   * actor from the verb. Returns null — and consumes nothing — when the line
   * is not a candidate.
   */
  private tryParseActStatement(line: Line, blockKeyword: string): ActStmt | null {
    const tokens = line.tokens;
    if (tokens.length < 2 || tokens[0].kind !== 'word') return null;
    let whenIndex = tokens.length;
    for (let i = 2; i < tokens.length; i++) {
      if (tokens[i].kind === 'word' && tokens[i].text === 'when') { whenIndex = i; break; }
    }
    const words = tokens.slice(0, whenIndex);
    if (words.length < 2) return null;
    if (!words.every((t) => t.kind === 'word' || t.kind === 'number')) return null;
    const lexicon = stdlibActVerbs();
    const story = this.storyVerbLexicon();
    const hasVerb = words.slice(1).some((t) => {
      for (const lemma of verbLemmas(t.text)) if (lexicon.has(lemma) || story.has(lemma)) return true;
      return false;
    });
    if (!hasVerb) return null;
    this.pos++;
    const c = new Cursor(tokens, line);
    c.i = whenIndex;
    const stmtWhen = this.parseStatementWhen(c, line);
    return {
      kind: 'act',
      words: words.map((t) => ({ text: t.text, span: t.span })),
      bodyKind: blockKeyword,
      stmtWhen,
      span: lineSpan(line),
    };
  }

  private storyVerbs: Set<string> | null = null;

  /**
   * The verbs this file's own `define action` / `extend action` grammar lines
   * open with — scanned once, structurally: an indent-0 `define action` or
   * `extend action` line, then the first word of every line deeper than its
   * `grammar` line until the block ends. A heuristic for admission only; the
   * analyzer matches the real shapes.
   */
  private storyVerbLexicon(): Set<string> {
    if (this.storyVerbs) return this.storyVerbs;
    const out = new Set<string>();
    let inAction = false;
    let grammarIndent: number | null = null;
    for (const line of this.lines) {
      const first = line.tokens[0];
      if (line.indent === 0) {
        inAction = first?.kind === 'word' && (first.text === 'define' || first.text === 'extend')
          && line.tokens[1]?.kind === 'word' && line.tokens[1].text === 'action';
        grammarIndent = null;
        continue;
      }
      if (!inAction || !first) continue;
      if (first.kind === 'word' && first.text === 'grammar' && line.tokens.length === 1) {
        grammarIndent = line.indent;
        continue;
      }
      if (grammarIndent === null) continue;
      if (line.indent <= grammarIndent) { grammarIndent = null; continue; }
      if (first.kind === 'word') out.add(first.text.toLowerCase());
    }
    this.storyVerbs = out;
    return out;
  }

  /** The statement `when <condition>` suffix (ratchet D7); null when absent. */
  private parseStatementWhen(c: Cursor, line: Line): ConditionNode | null {
    if (!c.matchWord('when')) return null;
    return this.parseCondition(c, line);
  }

  /**
   * The five memory statements (ADR-418 A2), with the cursor on the verb
   * after the person. `for` and `everything` are read before a name.
   */
  private parseMemoryStatement(c: Cursor, line: Line, person: NameRef): RememberStmt | SetRememberingStmt | null {
    const verb = c.next()!.text as 'remember' | 'forget' | 'stop' | 'start';
    let to: Remembering;
    if (verb === 'stop' || verb === 'start') {
      c.next();
      to = verb === 'stop' ? 'stopped' : 'as-usual';
    } else if (verb === 'remember' && c.isWord('for')) {
      const turns = this.parseMemoryLength(c, 'remember');
      if (turns === null) return null;
      to = turns;
    } else {
      let subject: NameRef | null = null;
      if (c.isWord('everything') && (c.peek(1) === null || c.isWord('when', 1))) {
        c.next();
      } else {
        subject = this.parseNameRef(c, (t) => t.kind === 'word' && t.text === 'when');
        if (subject.words.length === 0) {
          this.reportMemorySubject(verb, c);
          return null;
        }
      }
      return { kind: verb, person, subject, stmtWhen: this.parseMemoryWhen(c, line), span: lineSpan(line) };
    }
    return { kind: 'set-remembering', person, to, stmtWhen: this.parseMemoryWhen(c, line), span: lineSpan(line) };
  }

  /** The `when` tail of a memory statement; any other word left on the line is reported. */
  private parseMemoryWhen(c: Cursor, line: Line): ConditionNode | null {
    if (!c.atEnd() && !c.isWord('when')) {
      this.diagnostics.error('parse.memory-trailing', `Unexpected words at the end of this \`make\` statement: \`${restText(c)}\`.`, c.restSpan());
      return null;
    }
    return this.parseStatementWhen(c, line);
  }

  /**
   * The second line a misparsed prose paragraph's diagnostic carries (ADR-289
   * D8 §3.1, Acceptance 21). Empty for every line that was not sitting in
   * prose position — "every error names its fix" is the bar, and a fix that
   * does not apply is worse than none.
   *
   * @param line the line the diagnostic is about
   * @returns the hint, prefixed with a space, or `''`
   */
  private misparseHint(line: Line): string {
    if (line !== this.proseCandidate) return '';
    return ' If this was meant to be prose, capitalize the first word or quote the paragraph — a lowercase keyword in this position reads as a statement.';
  }

  /** `refuse` inside an `after` clause — reactions cannot refuse (D3). */
  private reportRefusalInAfter(line: Line, blockKeyword: string): void {
    this.diagnostics.error(
      'parse.react-refusal',
      blockKeyword === 'when'
        ? 'A refusal cannot appear in a `when … moves` or `when … expires` clause — the event has already happened. A refusal belongs on the mover\'s own `on going`.'
        : 'A refusal cannot appear in an `after` clause — reactions run after the action succeeded. Use an `on` clause to intercept.',
      lineSpan(line),
    );
  }

  /**
   * Read a label/key: a single kebab-case `WORD` (ADR-254). A `.` in any label
   * position — author labels (phrase, exit, refusal keys) AND the event-type
   * sites (`emit`, channel `from event`, machine `when event`) — is a parse
   * error (`parse.dotted-key`). The ban is uniform: ADR-256 made the event-type
   * sites dotless too (the dotless Chord event id is translated to the platform's
   * dotted id in `@sharpee/story-loader`, so no dotted form ever appears in a
   * `.story`). Returns `null` when no word is present.
   */
  private readLabelKey(c: Cursor): string | null {
    return this.readLabelName(c)?.key ?? null;
  }

  /**
   * Read a label key together with the span of the name itself, for the
   * places that name a phrase (ADR-415 D2: errors and uses sit on the name).
   * @param c the cursor, positioned at the name
   * @returns the key and its span, or null when no word is there
   */
  private readLabelName(c: Cursor): { key: string; span: Span } | null {
    const first = c.peek();
    if (!first || first.kind !== 'word') return null;
    c.next();
    const key = first.text;
    const dotFollows = () =>
      c.peek()?.kind === 'punct' && c.peek()!.text === '.' && c.peek(1)?.kind === 'word';
    if (!dotFollows()) return { key, span: first.span };
    // ADR-254/256: a `.` in a label is a parse error. Consume the dotted
    // segments (one clean error, no cascade), flag the first dot, and hand back
    // the kebab-cased form so downstream parsing does not spuriously break.
    const dot = c.peek()!;
    const segments = [key];
    let last = first;
    while (dotFollows()) {
      c.next();
      last = c.next()!;
      segments.push(last.text);
    }
    this.diagnostics.error(
      'parse.dotted-key',
      `Labels are single words; "." is not allowed in "${segments.join('.')}" — use kebab-case, e.g. "${segments.join('-')}".`,
      dot.span,
    );
    return { key: segments.join('-'), span: mergeSpans(first.span, last.span) };
  }

  private parseParams(c: Cursor, line: Line): ParamBinding[] {
    const params: ParamBinding[] = [];
    if (!c.matchWord('with')) return params;
    for (;;) {
      const start = c.peek();
      const param: string[] = [];
      while (!c.atEnd() && !(c.peek()!.kind === 'punct' && c.peek()!.text === '=')) {
        param.push(c.next()!.text);
      }
      const eq = c.next();
      if (!eq) {
        this.diagnostics.error('parse.param-eq', 'Expected `= <value>` in the `with` binding.', c.restSpan());
        break;
      }
      // GH #335: `when` stops the value too, so `with item = it when calm`
      // reads as a binding followed by the statement's condition.
      const value = this.parseValueExpr(c, line, new Set(['with', 'when', 'and']));
      params.push({ param, value, span: start ? mergeSpans(start.span, value.span) : value.span });
      if (c.isWord('with')) {
        this.diagnostics.error(
          'parse.second-with',
          removedFormMessage('parse.second-with'),
          c.peek()!.span,
        );
        c.next();
        continue;
      }
      if (!c.matchWord('and')) break;
    }
    return params;
  }

  /**
   * `<ordinal> time … ` — the body takes the host's statement kit, so
   * refusal legality follows the host clause (ADR-289 D3): a refusal nested
   * here inside an `after` clause is as illegal as one written directly in
   * it. Same rule `parseEachBlock` has always followed.
   */
  private parseOrdinalBlock(headLine: Line, blockKeyword: string): OrdinalBlock {
    this.pos++;
    const word = firstWord(headLine)!;
    const body: Statement[] = [];
    let span = lineSpan(headLine);
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      if (line.indent <= headLine.indent) break;
      const stmt = this.parseStatement(line, blockKeyword, `${word} time`);
      if (stmt) {
        body.push(stmt);
        span = mergeSpans(span, stmt.span);
      }
    }
    return { kind: 'ordinal', ordinal: ORDINALS[word], ordinalWord: word, body, span };
  }

  /**
   * `each <condition-name> …` — body-position iteration block
   * (ratchet E3, 2026-07-12). The body takes the host's statement kit —
   * `blockKeyword` propagates so refusal legality follows the host clause
   * (legal in `on`, error in `after`, exactly as outside the block).
   * The open-condition requirement is the analyzer's gate, not the parser's.
   */
  private parseEachBlock(headLine: Line, blockKeyword: string): EachStmt | null {
    this.pos++;
    const c = new Cursor(headLine.tokens, headLine);
    c.matchWord('each');
    const nameTok = c.next();
    if (!nameTok || nameTok.kind !== 'word') {
      this.diagnostics.error('parse.each-condition', 'Expected a condition name after `each`.', c.restSpan());
      this.skipBody(headLine.indent);
      return null;
    }
    if (!c.atEnd()) {
      this.diagnostics.error(
        'parse.each-trailing',
        `Unexpected \`${c.peek()!.text}\` after the condition name — an \`each\` header is \`each <condition-name>\`.`,
        c.restSpan(),
      );
    }
    const body = this.parseStatements(headLine.indent, blockKeyword, 'each');
    const endSpan = this.endOfBlock(headLine);
    return { kind: 'each', condition: nameTok.text, body, span: mergeSpans(lineSpan(headLine), endSpan) };
  }

  /**
   * `select on <value>` / `select <strategy>` — arm and alternative bodies
   * take the host's statement kit (ADR-289 D3), so the `after`-clause
   * refusal ban descends instead of being lost at the block boundary.
   */
  private parseSelect(headLine: Line, blockKeyword: string): SelectOnStmt | SelectStrategyStmt | null {
    this.pos++;
    const c = new Cursor(headLine.tokens, headLine);
    c.matchWord('select');

    if (c.matchWord('on')) {
      const subject = this.parseValueExpr(c, headLine, new Set());
      const arms: SelectArm[] = [];
      while (this.pos < this.lines.length) {
        const line = this.lines[this.pos];
        if (line.indent <= headLine.indent) break;
        if (firstWord(line) === 'when') {
          this.pos++;
          const armCursor = new Cursor(line.tokens, line);
          armCursor.next();
          const valueTok = armCursor.next();
          if (!valueTok || valueTok.kind !== 'word') {
            this.diagnostics.error('parse.select-arm', 'Expected a value after `when` in the select arm.', lineSpan(line));
            continue;
          }
          const body = this.parseStatements(line.indent, blockKeyword, 'select');
          arms.push({ value: valueTok.text, body, span: lineSpan(line) });
        } else {
          this.diagnostics.error('parse.select-body', `Expected \`when <value>\` arm in \`select on\`, got \`${line.raw.trim()}\`.`, lineSpan(line));
          this.pos++;
        }
      }
      const endSpan = this.endOfBlock(headLine);
      return { kind: 'select-on', subject, arms, span: mergeSpans(lineSpan(headLine), endSpan) };
    }

    const strategyTok = c.next();
    if (!strategyTok || strategyTok.kind !== 'word' || !STRATEGIES.has(strategyTok.text)) {
      // Z5 applies everywhere strategies are legal (ratchet 2026-07-12) —
      // a retired adverb here gets the same fix-it as at `define phrase`.
      if (strategyTok && strategyTok.kind === 'word' && RETIRED_STRATEGIES[strategyTok.text]) {
        this.diagnostics.error(
          'parse.select-strategy-retired',
          removedFormMessage('parse.select-strategy-retired', strategyTok.text, RETIRED_STRATEGIES[strategyTok.text]),
          strategyTok.span,
        );
      } else {
        this.diagnostics.error('parse.select-strategy', 'Expected `on <value>` or a strategy (randomly, cycling, stopping, sticky, first-time) after `select`.', strategyTok?.span ?? lineSpan(headLine));
      }
      this.skipBody(headLine.indent);
      return null;
    }
    const alternatives: Statement[][] = [];
    for (;;) {
      alternatives.push(this.parseStatements(headLine.indent, blockKeyword, 'select'));
      const line = this.lines[this.pos];
      if (line && firstWord(line) === 'or' && line.tokens.length === 1 && line.indent === headLine.indent) {
        this.pos++;
        continue;
      }
      break;
    }
    const endSpan = this.endOfBlock(headLine);
    return { kind: 'select-strategy', strategy: strategyTok.text, alternatives, span: mergeSpans(lineSpan(headLine), endSpan) };
  }

  /** The last line read of a block that has just been read to its dedent, for the block's span. */
  private endOfBlock(headLine: Line): Span {
    return lineSpan(this.lines[this.pos - 1] ?? headLine);
  }

  /**
   * Error recovery: skip the body of a block whose head could not be read,
   * with any `or` or `else` at the head's indent that carries it on.
   */
  private skipBody(headIndent: number): void {
    while (this.pos < this.lines.length) {
      const line = this.lines[this.pos];
      const carriesOn = line.indent === headIndent && line.tokens.length === 1 && ['or', 'else'].includes(firstWord(line) ?? '');
      if (line.indent <= headIndent && !carriesOn) return;
      this.pos++;
    }
  }

  // ----------------------------------------------------------- expressions

  /** Parse a name reference: optional article + words until a stop. */
  /**
   * Is `word` at the cursor a trailing `here`/`offstage` — the last word of
   * the line, or followed only by a `when` clause? Only then does it end the
   * `move` entity (ADR-325 D1–D2); `the stage crew` keeps its name.
   */
  private isTrailingPlaceWord(c: Cursor, word: string): boolean {
    if (word !== 'here' && word !== 'offstage') return false;
    const after = c.peek(1);
    return !after || (after.kind === 'word' && after.text === 'when');
  }

  /**
   * Parse a place (ADR-325 D1): a possessive `location` (`Teisha's
   * location`, `its location`, `the player's location`), or otherwise a
   * name exactly as before — an apostrophe inside a name (`the
   * Weaponsmith's Stall`) is part of the name, not a possessive. Stops at
   * PHRASE_STOPS or `extraStops`.
   */
  private parsePlace(c: Cursor, line: Line, extraStops: Set<string>, allowAdjacent = false): PlaceExpr {
    const adjacent = this.parseAdjacentRoomPlace(c);
    if (adjacent) {
      if (!allowAdjacent) {
        // ADR-326 D1: the computed place is a `move` destination only — in a
        // condition it would be a predicate, and the ADR deliberately adds no
        // adjacency condition (Non-goals). One gate here covers every caller.
        this.diagnostics.error(
          'parse.adjacent-room-placement',
          '`a random adjacent room` is a place for `move … to`, not a condition — write `is in <room>`.',
          adjacent.span,
        );
      }
      return adjacent;
    }
    const start = c.i;
    const expr = this.parseValueExpr(c, line, extraStops);
    if (expr.kind === 'possessive' && expr.field.length === 1 && expr.field[0] === 'location') {
      return { kind: 'location', owner: expr.base, span: expr.span };
    }
    c.i = start;
    const ref = this.parseNameRef(c, (t) => t.kind === 'word' && (PHRASE_STOPS.has(t.text) || extraStops.has(t.text)));
    return { kind: 'name', ref, span: ref.span };
  }

  /**
   * `a random adjacent room` (ADR-326 D1) — the one computed place. The
   * spelling is exact: the randomness lives in the noun, so a missing
   * `random` and a trailing strategy word are both named errors with the
   * ruled spelling as the fix-it. Returns null when the words are not an
   * adjacent-room place at all (an ordinary name follows).
   */
  private parseAdjacentRoomPlace(c: Cursor): PlaceExpr | null {
    const words: string[] = [];
    for (let i = 0; i < 4; i++) {
      const t = c.peek(i);
      if (!t || t.kind !== 'word') break;
      words.push(t.text.toLowerCase());
    }
    const idx = words.indexOf('adjacent');
    if (idx === -1 || words[idx + 1] !== 'room') return null;
    const lead = words.slice(0, idx);
    const exact = lead.length === 2 && lead[0] === 'a' && lead[1] === 'random';
    const first = c.peek()!;
    let span = first.span;
    for (let i = 0; i < idx + 2; i++) span = mergeSpans(span, c.next()!.span);
    if (!exact) {
      this.diagnostics.error(
        'parse.adjacent-room-spelling',
        'The adjacent-room place is spelled `a random adjacent room` — the randomness is in the noun.', // ADR-326
        span,
      );
    }
    // A strategy word after the place (`, randomly`) says the randomness twice.
    const afterComma = c.peek()?.kind === 'comma' ? 1 : 0;
    const next = c.peek(afterComma);
    if (next && next.kind === 'word' && STRATEGY_WORDS.has(next.text.toLowerCase())) {
      let strategySpan = next.span;
      if (afterComma) strategySpan = mergeSpans(c.next()!.span, strategySpan);
      c.next();
      this.diagnostics.error(
        'parse.adjacent-room-strategy',
        `\`a random adjacent room\` takes no strategy word — drop \`${next.text}\`; the candidate set is drawn afresh each time, so \`random\` already says how.` /* ADR-326 */,
        strategySpan,
      );
    }
    return { kind: 'adjacent-room', span };
  }

  private parseNameRef(c: Cursor, stop: (t: Token) => boolean): NameRef {
    let article: string | null = null;
    const first = c.peek();
    let span: Span | null = first ? first.span : null;
    if (first && first.kind === 'word' && ARTICLES.has(first.text)) {
      article = first.text;
      c.next();
    }
    const words: string[] = [];
    while (!c.atEnd()) {
      const t = c.peek()!;
      if (t.kind !== 'word' && t.kind !== 'number') break;
      if (stop(t)) break;
      words.push(t.text);
      span = span ? mergeSpans(span, t.span) : t.span;
      c.next();
    }
    return { kind: 'name', article, words, span: span ?? spanOf(c.line.lineNo, 1) };
  }

  /**
   * The actor of a clause head (ADR-327 D1) as a value expression: an
   * optional article then the name words, already split from the gerund by
   * `parseOnClause`. Never empty — the caller passes at least one token. A
   * lone article stays a word so the analyzer can name what it saw.
   */
  private headActorExpr(toks: Token[]): ValueExpr {
    const span = mergeSpans(toks[0].span, toks[toks.length - 1].span);
    const hasArticle = toks.length > 1 && ARTICLES.has(toks[0].text);
    const article = hasArticle ? toks[0].text : null;
    const words = (hasArticle ? toks.slice(1) : toks).map((t) => t.text);
    return { kind: 'ref', ref: { kind: 'name', article, words, span }, span };
  }

  /**
   * Parse a value expression: literal, name reference, or possessive chain
   * (`the player's location`, `its state`). Stops at PHRASE_STOPS or any
   * word in `extraStops`.
   */
  private parseValueExpr(c: Cursor, line: Line, extraStops: Set<string>): ValueExpr {
    const first = c.peek();
    if (!first) {
      this.diagnostics.error('parse.value', 'Expected a value.', lineSpan(line));
      return { kind: 'bare', words: [], span: lineSpan(line) };
    }
    if (first.kind === 'number' || first.kind === 'string') {
      c.next();
      return { kind: 'literal', value: first.text, literalKind: first.kind, span: first.span };
    }

    // `the match` — the `each`-block binder (ratchet E3, 2026-07-12).
    // Only the exact form: a following name word keeps the ordinary
    // reference parse (`the match box` stays an entity name). Position
    // validity (inside an `each` body) is the analyzer's gate.
    if (first.kind === 'word' && first.text === 'the') {
      const m = c.peek(1);
      const after = c.peek(2);
      const matchStandsAlone =
        !after || after.kind !== 'word' || PHRASE_STOPS.has(after.text) || extraStops.has(after.text);
      if (m && m.kind === 'word' && m.text === 'match' && matchStandsAlone) {
        c.next();
        c.next();
        return { kind: 'match', span: mergeSpans(first.span, m.span) };
      }
    }

    // `its <field>` — possessive on `it`.
    if (first.kind === 'word' && first.text === 'its') {
      c.next();
      const field = this.collectWords(c, extraStops);
      const base: ValueExpr = { kind: 'ref', ref: { kind: 'name', article: null, words: ['it'], span: first.span }, span: first.span };
      return { kind: 'possessive', base, field: field.words, span: mergeSpans(first.span, field.span ?? first.span) };
    }

    let article: string | null = null;
    let span: Span = first.span;
    if (first.kind === 'word' && ARTICLES.has(first.text)) {
      article = first.text;
      c.next();
    }

    const words: string[] = [];
    let possessiveBase: string | null = null;
    while (!c.atEnd()) {
      const t = c.peek()!;
      if (t.kind !== 'word') break;
      if (PHRASE_STOPS.has(t.text) || extraStops.has(t.text)) break;
      c.next();
      span = mergeSpans(span, t.span);
      // `innkeeper's` → innkeeper; `guards'` → guards (plural possessive, GH #305).
      const poss = /^(.*)'s$/.exec(t.text) ?? /^(.*s)'$/.exec(t.text);
      if (poss) {
        words.push(poss[1]);
        possessiveBase = poss[1];
        break;
      }
      words.push(t.text);
    }

    if (words.length === 0) {
      this.diagnostics.error('parse.value', 'Expected a value.', first.span);
      return { kind: 'bare', words: [], span: first.span };
    }

    const refExpr: ValueExpr = {
      kind: 'ref',
      ref: { kind: 'name', article, words, span },
      span,
    };

    if (possessiveBase !== null) {
      const field = this.collectWords(c, extraStops);
      return { kind: 'possessive', base: refExpr, field: field.words, span: mergeSpans(span, field.span ?? span) };
    }
    return refExpr;
  }

  private collectWords(c: Cursor, extraStops: Set<string>): { words: string[]; span: Span | null } {
    const words: string[] = [];
    let span: Span | null = null;
    while (!c.atEnd()) {
      const t = c.peek()!;
      if (t.kind !== 'word' || PHRASE_STOPS.has(t.text) || extraStops.has(t.text)) break;
      words.push(t.text);
      span = span ? mergeSpans(span, t.span) : t.span;
      c.next();
    }
    return { words, span };
  }

  // ------------------------------------------------------------ conditions

  /** `or`-composed condition (lowest precedence). */
  private parseCondition(c: Cursor, line: Line): ConditionNode {
    const left = this.parseConditionAnd(c, line);
    if (!c.isWord('or')) return left;
    const operands = [left];
    let span = left.span;
    while (c.matchWord('or')) {
      const right = this.parseConditionAnd(c, line);
      operands.push(right);
      span = mergeSpans(span, right.span);
    }
    return { kind: 'or', operands, span };
  }

  private parseConditionAnd(c: Cursor, line: Line): ConditionNode {
    const left = this.parseConditionUnary(c, line);
    if (!c.isWord('and')) return left;
    const operands = [left];
    let span = left.span;
    while (c.matchWord('and')) {
      const right = this.parseConditionUnary(c, line);
      operands.push(right);
      span = mergeSpans(span, right.span);
    }
    return { kind: 'and', operands, span };
  }

  private parseConditionUnary(c: Cursor, line: Line): ConditionNode {
    const t = c.peek();
    if (!t) {
      this.diagnostics.error('parse.condition', 'Expected a condition.', lineSpan(line));
      return { kind: 'condition-ref', name: '', span: lineSpan(line) };
    }

    if (t.kind === 'word' && t.text === 'not') {
      c.next();
      const operand = this.parseConditionUnary(c, line);
      return { kind: 'not', operand, span: mergeSpans(t.span, operand.span) };
    }

    // `client has <capability>` (ADR-216) — `client` is reserved in
    // condition-subject position; the capability word is the analyzer's gate.
    if (t.kind === 'word' && t.text === 'client' && c.isWord('has', 1)) {
      c.next();
      c.next(); // client has
      const capability = c.next();
      if (!capability || capability.kind !== 'word') {
        this.diagnostics.error('parse.client-has', 'Expected a capability word after `client has` (sound, images, …).', c.restSpan());
        return { kind: 'condition-ref', name: '', span: lineSpan(line) };
      }
      return { kind: 'client-has', capability: capability.text, span: mergeSpans(t.span, capability.span) };
    }

    if (t.kind === 'lparen') {
      c.next();
      const inner = this.parseCondition(c, line);
      const close = c.next();
      if (!close || close.kind !== 'rparen') {
        this.diagnostics.error('parse.condition-paren', 'Missing closing `)` in the condition.', c.restSpan());
      }
      return inner;
    }

    // one chance in <n>
    if (t.kind === 'word' && t.text === 'one' && c.isWord('chance', 1) && c.isWord('in', 2)) {
      c.next();
      c.next();
      c.next();
      const n = c.next();
      if (!n || n.kind !== 'number') {
        this.diagnostics.error('parse.chance', 'Expected a number after `one chance in`.', n?.span ?? c.restSpan());
        return { kind: 'chance', n: 0, span: t.span };
      }
      return { kind: 'chance', n: Number(n.text), span: mergeSpans(t.span, n.span) };
    }

    // `any <name>` / `no <name>` — existential / negated existential over a
    // named open condition (ratchet E1/E2, 2026-07-12). Triggers only on the
    // quantifier plus a single STANDALONE condition name, so a subject that
    // merely starts with one of these words (`no smoking sign is …`) keeps
    // its ordinary predicate parse.
    if (t.kind === 'word' && (t.text === 'any' || t.text === 'no')) {
      const nameTok = c.peek(1);
      if (nameTok && nameTok.kind === 'word' && this.isBareConditionRef(c, 1)) {
        c.next();
        c.next();
        return {
          kind: t.text === 'any' ? 'any-of' : 'none-of',
          condition: nameTok.text,
          span: mergeSpans(t.span, nameTok.span),
        };
      }
    }

    // `the subject changes` (ADR-320 D9, frozen 2026-08-17) — the scene's
    // thread-abandonment notice. All three words required, so an entity
    // that merely starts with `subject` keeps its ordinary predicate parse.
    if (t.kind === 'word' && t.text === 'the' && c.isWord('subject', 1) && c.isWord('changes', 2)) {
      c.next();
      const s = c.next()!;
      const ch = c.next()!;
      return { kind: 'subject-changes', span: mergeSpans(t.span, ch.span ?? s.span) };
    }

    // `asked once|again|many times` (ADR-320 D4, frozen 2026-08-17) — the
    // repetition words; the counted topic is the enclosing row's.
    if (t.kind === 'word' && t.text === 'asked') {
      if (c.isWord('once', 1)) {
        c.next();
        const w = c.next()!;
        return { kind: 'asked', word: 'once', span: mergeSpans(t.span, w.span) };
      }
      if (c.isWord('again', 1)) {
        c.next();
        const w = c.next()!;
        return { kind: 'asked', word: 'again', span: mergeSpans(t.span, w.span) };
      }
      if (c.isWord('many', 1) && c.isWord('times', 2)) {
        c.next();
        c.next();
        const w = c.next()!;
        return { kind: 'asked', word: 'many-times', span: mergeSpans(t.span, w.span) };
      }
    }

    // ADR-330 D5: `during|before|after <chapter>` — the chapter's name is one
    // standalone word; the analyzer resolves it to the row's ordinal.
    if (t.kind === 'word' && (t.text === 'during' || t.text === 'before' || t.text === 'after') && c.peek(1)?.kind === 'word' && this.isBareConditionRef(c, 1)) {
      c.next();
      const name = c.next()!;
      return { kind: 'chapter', relation: t.text as 'during' | 'before' | 'after', name: name.text.toLowerCase(), span: mergeSpans(t.span, name.span) };
    }

    // `holding <thing>` / `wearing <thing>` (ADR-423 change 8): of whoever
    // the clause's head says is acting.
    if (t.kind === 'word' && (t.text === 'holding' || t.text === 'wearing') && c.peek(1)?.kind === 'word' && !this.isBareConditionRef(c)) {
      c.next();
      const thing = this.parseNameRef(c, (tok) => tok.kind === 'word' && PHRASE_STOPS.has(tok.text));
      return { kind: 'actor-has', word: t.text, thing, span: mergeSpans(t.span, thing.span) };
    }

    // Bare single word (before a connective or end of condition): a named
    // condition reference, e.g. `while in-darkness`.
    if (t.kind === 'word' && !ARTICLES.has(t.text) && this.isBareConditionRef(c)) {
      c.next();
      return { kind: 'condition-ref', name: t.text, span: t.span };
    }

    // <subject> <predicate>
    const subject = this.parseValueExpr(c, line, new Set());
    this.extendNameThroughAnd(subject, c);
    return this.parsePredicate(c, line, subject);
  }

  /**
   * GH #361: a declared name may contain `and` (`the Sandler and Sons`). A
   * condition's subject must be followed by a predicate, so an `and` read
   * directly after a subject reference is never the connective — it is part
   * of the name. Keep reading through it (and any further `and`) up to the
   * predicate word; the analyzer matches the whole phrase exactly and
   * reports a miss by that phrase.
   *
   * @param subject the subject just parsed — extended in place when it is a name reference
   * @param c the cursor, positioned after the subject
   */
  private extendNameThroughAnd(subject: ValueExpr, c: Cursor): void {
    if (subject.kind !== 'ref' || subject.ref.kind !== 'name') return;
    while (c.isWord('and')) {
      const after = c.peek(1);
      if (!after || after.kind !== 'word' || PHRASE_STOPS.has(after.text)) return;
      const andTok = c.next()!;
      subject.ref.words.push(andTok.text);
      subject.ref.span = mergeSpans(subject.ref.span, andTok.span);
      while (!c.atEnd()) {
        const t = c.peek()!;
        if (t.kind !== 'word' || PHRASE_STOPS.has(t.text)) break;
        subject.ref.words.push(t.text);
        subject.ref.span = mergeSpans(subject.ref.span, t.span);
        c.next();
      }
      subject.span = subject.ref.span;
    }
  }

  /**
   * True when the word at `offset` stands alone (connective, comma, or
   * nothing follows) — a bare condition-name position.
   */
  private isBareConditionRef(c: Cursor, offset = 0): boolean {
    const after = c.peek(offset + 1);
    if (!after) return true;
    if (after.kind === 'rparen' || after.kind === 'comma') return true;
    return after.kind === 'word' && (after.text === 'and' || after.text === 'or' || after.text === 'then');
  }

  /**
   * The predicate after a condition's subject. `are` and `do` are `is` and
   * `does` for a plural thing (ADR-423 change 11), so the word is noted and
   * the predicate reads the same.
   */
  private parsePredicate(c: Cursor, line: Line, subject: ValueExpr): ConditionNode {
    const t = c.peek();
    const isSails = subject.kind === 'possessive' && subject.field.length === 1 && subject.field[0] === 'sails';
    const node = this.parsePredicateBody(c, line, subject);
    if (t?.kind !== 'word' || (t.text !== 'are' && t.text !== 'do') || isSails) return node;
    const inner = node.kind === 'not' ? node.operand : node;
    if (inner.kind === 'predicate') inner.plural = { word: t.text, span: t.span };
    return node;
  }

  /**
   * `does not <verb> <name>` and `do not …` (ADR-423 change 12): the verb
   * without its ending, read as `not` before the whole condition.
   */
  private parseDoesNot(c: Cursor, subject: ValueExpr, word: Token): ConditionNode {
    c.next(); // does | do
    const verb = c.matchWord('not') ? c.next() : undefined;
    const kind = verb?.kind === 'word' ? DOES_NOT_VERBS.get(verb.text) : undefined;
    const feeling = verb?.kind === 'word' ? feelingOfVerb(verb.text, 'make') : null;
    if (!verb || (kind === undefined && feeling === null)) {
      this.diagnostics.error(
        'parse.predicate-does-not',
        `Expected \`not\` and one of ${[...DOES_NOT_VERBS.keys(), ...feelingVerbs('make')].map((v) => `\`${v}\``).join(', ')} after \`${word.text}\` (\`the clerk does not have the lantern\`).`,
        verb?.span ?? word.span,
      );
      return { kind: 'condition-ref', name: word.text, span: word.span };
    }
    const thing = this.parseNameRef(c, (tok) => tok.kind === 'word' && PHRASE_STOPS.has(tok.text));
    if (thing.words.length === 0) {
      this.diagnostics.error('parse.predicate-does-not', `Expected a name after \`${word.text} not ${verb.text}\`.`, verb.span);
      return { kind: 'condition-ref', name: word.text, span: word.span };
    }
    const span = mergeSpans(word.span, thing.span);
    const predicate: Predicate = kind === undefined ? { kind: 'feels', feeling: feeling!, target: thing, span }
      : kind === 'knows' ? { kind, topic: thing, span } : { kind, thing, span };
    const whole = mergeSpans(subject.span, span);
    return { kind: 'not', operand: { kind: 'predicate', subject, predicate, span: whole }, span: whole };
  }

  /**
   * A feeling in a condition (ADR-423 change 31), which holds at any strength:
   * a strength written there is `parse.feeling-condition-strength`.
   * @param c the cursor, at the verb or after `is`
   * @param subject who is asked about
   * @param first the predicate's first word, where its span begins
   */
  private parseFeelsPredicate(c: Cursor, subject: ValueExpr, first: Token): ConditionNode {
    const inName = subject.kind === 'ref' && STRENGTH_WORDS.has(subject.ref.words[subject.ref.words.length - 1]);
    const { feeling, strength } = this.parseFeeling(c, 'says');
    if (inName || strength) {
      const word = strength ?? (subject.kind === 'ref' ? subject.ref.words[subject.ref.words.length - 1] : '');
      this.diagnostics.error('parse.feeling-condition-strength', `A condition holds at any strength. Leave out \`${word}\`.`, first.span);
    }
    const target = this.parseFeelingTarget(c, feeling, (tok) => tok.kind === 'word' && PHRASE_STOPS.has(tok.text));
    if (!target) return { kind: 'condition-ref', name: first.text, span: first.span };
    const asked = inName && subject.kind === 'ref' ? { ...subject, ref: { ...subject.ref, words: subject.ref.words.slice(0, -1) } } : subject;
    const span = mergeSpans(first.span, target.span);
    return { kind: 'predicate', subject: asked, predicate: { kind: 'feels', feeling, target, span }, span: mergeSpans(subject.span, span) };
  }

  private parsePredicateBody(c: Cursor, line: Line, subject: ValueExpr): ConditionNode {
    const t = c.peek();
    // ADR-264 D3: symbolic comparison `<subject> >=|>|<=|< <n>`.
    if (t && t.kind === 'compare') {
      c.next();
      const op = t.text === '>=' ? 'gte' : t.text === '>' ? 'gt' : t.text === '<=' ? 'lte' : 'lt';
      const value = this.parseValueExpr(c, line, new Set());
      return {
        kind: 'predicate',
        subject,
        predicate: { kind: 'compare', op, value, span: value.span },
        span: mergeSpans(subject.span, value.span),
      };
    }
    if (!t || t.kind !== 'word') {
      this.diagnostics.error('parse.predicate', 'Expected a predicate (is, has, holds, wears) after the subject.', t?.span ?? c.restSpan());
      return { kind: 'predicate', subject, predicate: { kind: 'is', negated: false, value: { kind: 'bare', words: [], span: subject.span }, span: subject.span }, span: subject.span };
    }

    if (t.text === 'does' || t.text === 'do') return this.parseDoesNot(c, subject, t);

    const sailsAre = t.text === 'are' && subject.kind === 'possessive' && subject.field.length === 1 && subject.field[0] === 'sails';
    if (t.text === 'is' || (t.text === 'are' && !sailsAre)) {
      c.next();
      const negated = !!c.matchWord('not');
      if (feelingAhead(c, 'attitude')) {
        const node = this.parseFeelsPredicate(c, subject, t);
        return negated ? { kind: 'not', operand: node, span: node.span } : node;
      }
      if (c.isWord('a') || c.isWord('an')) {
        c.next();
        const cls = this.collectWords(c, new Set());
        return {
          kind: 'predicate',
          subject,
          predicate: { kind: 'is-a', negated, classifier: cls.words, span: cls.span ?? t.span },
          span: mergeSpans(subject.span, cls.span ?? t.span),
        };
      }
      // ADR-376 D7: the sight reads — `is in sight`, `is close by`, `is in
      // the distance`, `is on the horizon` — each a fixed phrase that stands
      // alone (the recency rule), so a room named Sight keeps `is in <room>`;
      // and `is within <n> of <landmark | x, y>`. The analyzer gates the use
      // line and the subject.
      // ADR-375 D5: `is in irons` — a fixed phrase, as `is in sight` is.
      if (c.isWord('in') && c.isWord('irons', 1) && this.isBareConditionRef(c, 1)) {
        const inTok = c.next()!;
        const ironsTok = c.next()!;
        const span = mergeSpans(inTok.span, ironsTok.span);
        return { kind: 'predicate', subject, predicate: { kind: 'in-irons', negated, span }, span: mergeSpans(subject.span, span) };
      }
      if (c.isWord('in') && c.isWord('sight', 1) && this.isBareConditionRef(c, 1)) {
        const inTok = c.next()!;
        const sightTok = c.next()!;
        const span = mergeSpans(inTok.span, sightTok.span);
        return { kind: 'predicate', subject, predicate: { kind: 'in-sight', negated, span }, span: mergeSpans(subject.span, span) };
      }
      {
        const bandOf = (): { band: 'close-by' | 'in-the-distance' | 'on-the-horizon'; length: number } | null => {
          if (c.isWord('close') && c.isWord('by', 1) && this.isBareConditionRef(c, 1)) return { band: 'close-by', length: 2 };
          if (c.isWord('in') && c.isWord('the', 1) && c.isWord('distance', 2) && this.isBareConditionRef(c, 2)) return { band: 'in-the-distance', length: 3 };
          if (c.isWord('on') && c.isWord('the', 1) && c.isWord('horizon', 2) && this.isBareConditionRef(c, 2)) return { band: 'on-the-horizon', length: 3 };
          return null;
        };
        const found = bandOf();
        if (found) {
          const first = c.next()!;
          let last = first;
          for (let i = 1; i < found.length; i++) last = c.next()!;
          const span = mergeSpans(first.span, last.span);
          return { kind: 'predicate', subject, predicate: { kind: 'sight-band', negated, band: found.band, span }, span: mergeSpans(subject.span, span) };
        }
      }
      if (c.isWord('within') && c.peek(1)?.kind === 'number' && c.isWord('of', 2)) {
        const withinTok = c.next()!;
        const n = c.next()!;
        c.next(); // of
        const distance = Number(n.text);
        const bad = (span: Span): ConditionNode => {
          this.diagnostics.error('parse.within', 'Expected `is within <n> of <landmark>` or `is within <n> of <x>, <y>` — a whole number, then a landmark name or two whole numbers.', span);
          return { kind: 'predicate', subject, predicate: { kind: 'within', negated, distance: 0, of: { kind: 'coordinates', x: 0, y: 0, span }, span }, span: mergeSpans(subject.span, span) };
        };
        if (!Number.isInteger(distance) || distance < 0) return bad(n.span);
        if (c.peek()?.kind === 'number') {
          const x = c.next()!;
          const comma = c.next();
          const y = c.next();
          if (!comma || comma.kind !== 'comma' || !y || y.kind !== 'number' || !Number.isInteger(Number(x.text)) || !Number.isInteger(Number(y.text))) return bad(c.atEnd() ? x.span : c.restSpan());
          const span = mergeSpans(withinTok.span, y.span);
          return { kind: 'predicate', subject, predicate: { kind: 'within', negated, distance, of: { kind: 'coordinates', x: Number(x.text), y: Number(y.text), span: mergeSpans(x.span, y.span) }, span }, span: mergeSpans(subject.span, span) };
        }
        const of = this.parseNameRef(c, (tok) => tok.kind === 'word' && PHRASE_STOPS.has(tok.text));
        if (of.words.length === 0) return bad(c.atEnd() ? withinTok.span : c.restSpan());
        const span = mergeSpans(withinTok.span, of.span);
        return { kind: 'predicate', subject, predicate: { kind: 'within', negated, distance, of, span }, span: mergeSpans(subject.span, span) };
      }
      if (c.isWord('in')) {
        c.next();
        const place = this.parsePlace(c, line, new Set());
        return {
          kind: 'predicate',
          subject,
          predicate: { kind: 'is-in', negated, place, span: place.span },
          span: mergeSpans(subject.span, place.span),
        };
      }
      if (c.isWord('on') && !this.isBareConditionRef(c)) {
        // ADR-423 change 39: `is on <surface>`. `is on` with nothing after
        // it is the state of a switch.
        c.next();
        const place = this.parsePlace(c, line, new Set());
        return {
          kind: 'predicate',
          subject,
          predicate: { kind: 'is-on', negated, place, span: place.span },
          span: mergeSpans(subject.span, place.span),
        };
      }
      if (c.isWord('here')) {
        // Z4 deictic: `<subject> is here` — subject shares the player's
        // location. Must precede the generic value branch (`here` would
        // otherwise parse as a bare value word).
        const hereTok = c.next()!;
        return {
          kind: 'predicate',
          subject,
          predicate: { kind: 'is-here', negated, span: hereTok.span },
          span: mergeSpans(subject.span, hereTok.span),
        };
      }
      // ADR-320 D6 recency words (frozen 2026-08-17): `<topic> is fresh|
      // recent|stale`, the word standing alone (end of condition or a
      // connective) so an entity state that merely starts with one of
      // these words keeps its ordinary is-value parse. The subject is the
      // TOPIC; the analyzer resolves it and gates the word.
      {
        const rt = c.peek();
        if (
          rt && rt.kind === 'word' &&
          (rt.text === 'fresh' || rt.text === 'recent' || rt.text === 'stale') &&
          this.isBareConditionRef(c)
        ) {
          c.next();
          return {
            kind: 'predicate',
            subject,
            predicate: { kind: 'recency', negated, word: rt.text as 'fresh' | 'recent' | 'stale', span: rt.span },
            span: mergeSpans(subject.span, rt.span),
          };
        }
      }
      // ADR-320 D14 (frozen 2026-08-17): `<thread> is concluded` — the
      // thread's conclusion beat has fired. Same standalone rule as the
      // recency words: the word stands alone, so an entity state that
      // merely starts with `concluded` keeps its ordinary is-value parse.
      // The subject is the THREAD KEY; the analyzer resolves it.
      {
        const ct = c.peek();
        if (ct && ct.kind === 'word' && ct.text === 'concluded' && this.isBareConditionRef(c)) {
          c.next();
          return {
            kind: 'predicate',
            subject,
            predicate: { kind: 'concluded', negated, span: ct.span },
            span: mergeSpans(subject.span, ct.span),
          };
        }
      }
      // ADR-264 D3 word comparisons: `is at least|at most|more than|less than <n>`.
      let cmpOp: 'gte' | 'gt' | 'lte' | 'lt' | null = null;
      if (c.isWord('at') && c.isWord('least', 1)) { c.next(); c.next(); cmpOp = 'gte'; }
      else if (c.isWord('at') && c.isWord('most', 1)) { c.next(); c.next(); cmpOp = 'lte'; }
      else if (c.isWord('more') && c.isWord('than', 1)) { c.next(); c.next(); cmpOp = 'gt'; }
      else if (c.isWord('less') && c.isWord('than', 1)) { c.next(); c.next(); cmpOp = 'lt'; }
      if (cmpOp) {
        const cmpValue = this.parseValueExpr(c, line, new Set());
        const node: ConditionNode = {
          kind: 'predicate',
          subject,
          predicate: { kind: 'compare', op: cmpOp, value: cmpValue, span: cmpValue.span },
          span: mergeSpans(subject.span, cmpValue.span),
        };
        return negated ? { kind: 'not', operand: node, span: node.span } : node;
      }
      // ADR-366: the vehicle reads — `is under way` (one fixed phrase), `is
      // at <place>` (after the comparison words have had their turn, so `at
      // least` stays a comparison) and `is heading <direction>`. The analyzer
      // gates the subject and the movement type.
      if (c.isWord('under') && c.isWord('way', 1)) {
        const underTok = c.next()!;
        const wayTok = c.next()!;
        const span = mergeSpans(underTok.span, wayTok.span);
        return { kind: 'predicate', subject, predicate: { kind: 'under-way', negated, span }, span: mergeSpans(subject.span, span) };
      }
      if (c.isWord('at')) {
        c.next();
        const place = this.parseNameRef(c, (tok) => tok.kind === 'word' && PHRASE_STOPS.has(tok.text));
        return { kind: 'predicate', subject, predicate: { kind: 'at', negated, place, span: place.span }, span: mergeSpans(subject.span, place.span) };
      }
      if (c.isWord('heading')) {
        const dirTok = c.peek(1);
        if (dirTok && dirTok.kind === 'word' && DIRECTIONS.has(dirTok.text)) {
          const headingTok = c.next()!;
          c.next();
          const span = mergeSpans(headingTok.span, dirTok.span);
          return { kind: 'predicate', subject, predicate: { kind: 'heading', negated, direction: dirTok.text, span }, span: mergeSpans(subject.span, span) };
        }
        if (dirTok && dirTok.kind === 'number' && c.isWord('degrees', 2)) {
          // ADR-375 D2: `is heading <n> degrees`.
          const headingTok = c.next()!;
          c.next();
          const degTok = c.next()!;
          const span = mergeSpans(headingTok.span, degTok.span);
          const bearing = Number(dirTok.text);
          if (!Number.isInteger(bearing) || bearing < 0 || bearing > 359) {
            this.diagnostics.error('parse.heading-direction', 'Expected a bearing of 0 to 359 degrees after `heading`.', dirTok.span);
          }
          return { kind: 'predicate', subject, predicate: { kind: 'heading', negated, bearing, span }, span: mergeSpans(subject.span, span) };
        }
      }
      const value = this.parseValueExpr(c, line, new Set());
      return {
        kind: 'predicate',
        subject,
        predicate: { kind: 'is', negated, value, span: value.span },
        span: mergeSpans(subject.span, value.span),
      };
    }

    if (sailsAre) {
      // ADR-375 D7: `<vehicle>'s sails are [not] <setting>`.
      c.next();
      const negated = !!c.matchWord('not');
      const setting = c.next();
      if (!setting || setting.kind !== 'word' || !c.atEnd()) {
        this.diagnostics.error('parse.sails-setting', 'Expected one setting word after `sails are` (`the Marigold\'s sails are full`).', setting?.span ?? c.restSpan());
        return { kind: 'predicate', subject, predicate: { kind: 'sails', negated, setting: '', span: t.span }, span: mergeSpans(subject.span, t.span) };
      }
      return { kind: 'predicate', subject, predicate: { kind: 'sails', negated, setting: setting.text, span: setting.span }, span: mergeSpans(subject.span, setting.span) };
    }

    if (t.text === 'has' && this.isTimerHasRead(c)) {
      // ADR-325 D3d: `<timer> has [not] started|expired` — the lifecycle reads.
      c.next();
      const negated = !!c.matchWord('not');
      const what = c.next()!;
      return {
        kind: 'predicate',
        subject,
        predicate: { kind: 'timer-has', negated, what: what.text as 'started' | 'expired', span: what.span },
        span: mergeSpans(subject.span, what.span),
      };
    }

    // ADR-418 A2: `<person> remembers <subject>`, `has seen` and `has
    // examined`, tried before `has <name>`.
    // `has not seen` is the same with `not` where English puts it (ADR-423 change 12).
    const hasNot = t.text === 'has' && c.isWord('not', 1) && (c.isWord('seen', 2) || c.isWord('examined', 2));
    if (hasNot) c.next();
    const mark = t.text === 'has' && c.isWord('seen', 1) ? 'has-seen' : t.text === 'has' && c.isWord('examined', 1) ? 'has-examined' : null;
    if (mark !== null || t.text === 'remembers') {
      c.next();
      const last = mark === null ? t : c.next()!;
      const written = mark === null ? 'remembers' : `has ${last.text}`;
      const thing = this.parseNameRef(c, (tok) => tok.kind === 'word' && PHRASE_STOPS.has(tok.text));
      if (thing.words.length === 0) this.reportMemorySubject(written, c);
      const span = mergeSpans(t.span, thing.words.length === 0 ? last.span : thing.span);
      const whole = mergeSpans(subject.span, span);
      const node: ConditionNode = { kind: 'predicate', subject, predicate: { kind: mark ?? 'remembers', thing, span }, span: whole };
      return hasNot ? { kind: 'not', operand: node, span: whole } : node;
    }
    if (t.text === 'has' || t.text === 'holds' || t.text === 'wears') {
      c.next();
      const thing = this.parseNameRef(c, (tok) => tok.kind === 'word' && PHRASE_STOPS.has(tok.text));
      return {
        kind: 'predicate',
        subject,
        predicate: { kind: t.text as 'has' | 'holds' | 'wears', thing, span: thing.span },
        span: mergeSpans(subject.span, thing.span),
      };
    }

    if (feelingOfVerb(t.text, 'says') !== null) return this.parseFeelsPredicate(c, subject, t);

    if (t.text === 'feels') {
      // `<subject> feels <feeling> toward <entity>` was removed (ADR-423 change 31).
      c.next();
      const read = this.parseRemovedFeels(c, (tok) => tok.kind === 'word' && PHRASE_STOPS.has(tok.text));
      if (!read) return { kind: 'condition-ref', name: 'feels', span: t.span };
      const span = mergeSpans(t.span, read.target.span);
      return { kind: 'predicate', subject, predicate: { kind: 'feels', ...read, span }, span: mergeSpans(subject.span, span) };
    }

    if (t.text === 'was' && c.isWord('discussed', 1)) {
      // ADR-320 D9 (frozen 2026-08-17): `<topic> was discussed` — the
      // per-pair discussed-ness predicate; the subject is the topic.
      c.next();
      const d = c.next()!;
      return {
        kind: 'predicate',
        subject,
        predicate: { kind: 'was-discussed', span: mergeSpans(t.span, d.span) },
        span: mergeSpans(subject.span, d.span),
      };
    }

    if (t.text === 'knows') {
      // ADR-310 D13: `<subject> knows <topic>` — a held-topic test.
      c.next();
      const topic = this.parseNameRef(c, (tok) => tok.kind === 'word' && PHRASE_STOPS.has(tok.text));
      if (topic.words.length === 0) {
        this.diagnostics.error('parse.knows-predicate', 'Expected a topic after `knows` (e.g. `it knows the murder`).', c.restSpan());
        return { kind: 'condition-ref', name: 'knows', span: t.span };
      }
      return {
        kind: 'predicate',
        subject,
        predicate: { kind: 'knows', topic, span: mergeSpans(t.span, topic.span) },
        span: mergeSpans(subject.span, topic.span),
      };
    }

    if (t.text === 'can' || t.text === 'cannot') {
      // `can see <thing>` / `can reach <thing>` (design.md §2.7, Phase B),
      // and `can hear <thing>` (ADR-401 D5). `cannot` is ADR-423 change 12.
      c.next();
      const negated = t.text === 'cannot' || !!c.matchWord('not');
      const ability = c.next();
      if (!ability || ability.kind !== 'word' || (ability.text !== 'see' && ability.text !== 'reach' && ability.text !== 'hear')) {
        this.diagnostics.error('parse.predicate-can', 'Expected `see`, `reach` or `hear` after `can` or `cannot`.', ability?.span ?? c.restSpan());
        return { kind: 'condition-ref', name: 'can', span: t.span };
      }
      const thing = this.parseNameRef(c, (tok) => tok.kind === 'word' && PHRASE_STOPS.has(tok.text));
      const whole = mergeSpans(subject.span, thing.span);
      const node: ConditionNode = {
        kind: 'predicate',
        subject,
        predicate: { kind: 'can', ability: ability.text, thing, span: mergeSpans(ability.span, thing.span) },
        span: whole,
      };
      return negated ? { kind: 'not', operand: node, span: whole } : node;
    }

    this.diagnostics.error('parse.predicate', `Unknown predicate \`${t.text}\` — expected is or are, is a, is in, is on, has, does not, holds, wears, a feeling (likes, is wary of), knows, remembers, or can/cannot see/reach/hear.`, t.span);
    c.next();
    return { kind: 'condition-ref', name: t.text, span: t.span };
  }
}

/**
 * The spoken line of `hearing <phrase-key>` (ADR-400 D12): a head's last
 * word when a tailed event verb stands right before it. An article between
 * them makes it a sound (ADR-374 D6), which {@link splitCounterpartTail} takes.
 *
 * @param words - The head's words, `to` excluded
 * @returns the key and its span, or null when the head names no line
 */
function heardLineTail(words: readonly Token[]): { key: string; span: Span } | null {
  if (words.length < 2 || !TAILED_EVENT_VERBS.has(words[words.length - 2].text)) return null;
  const last = words[words.length - 1];
  return ARTICLES.has(last.text) || last.text === 'it' ? null : { key: last.text, span: last.span };
}
