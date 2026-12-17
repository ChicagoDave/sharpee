/**
 * protocol-projection.ts — the IDE's declared narrowing of the Chord Story IR.
 *
 * The native shells decode a small projection of `StoryIR`: eight shapes and
 * roughly twenty fields out of a 1,700-line schema. That projection used to
 * exist only as hand-written Swift, which is why a field rename in
 * `@sharpee/chord` could break the decoder silently — nothing compiled the two
 * against each other. Declaring it here as TypeScript, with a compile-time
 * assertion that the real `StoryIR` satisfies it, makes the rename a build
 * error in the same commit; `repokit protocol` then emits this projection to
 * each native target, so no shell hand-writes it again.
 *
 * It lives in the build tool rather than in `@sharpee/ide-protocol` because no
 * platform code produces or consumes it: the platform emits the full `StoryIR`,
 * and narrowing is a consumer-side concern belonging to the generator that
 * serves those consumers.
 *
 * Public interface: IdeStoryIR and the Ide* shapes it references.
 * Owner context: tools/repokit — the in-repo platform build tool (unpublished).
 *
 * References:
 * - ADR-341 D5 — protocol types are generated, not hand-mirrored; Swift first.
 * - ADR-258 D6 — the `compose --json` payload carries the IR the tree is built from.
 * - ADR-210 Interface Contract 1 — `@sharpee/chord` owns the IR schema.
 */
import type { Span, StoryIR } from '@sharpee/chord';

/**
 * The subset of the Story IR the native shells decode (ADR-258 D6). A member is
 * required here only when the shell cannot run without it; everything the shell
 * tolerates as absent stays optional, so a truncated payload degrades rather
 * than failing the whole decode.
 */
export interface IdeStoryIR {
  /**
   * The loader's IR format stamp (`IR_FORMAT`): informational to the shell,
   * like `languageVersion` below. It moves on any full-schema change, most of
   * which touch nothing the shell reads, so a shell gated on it would refuse
   * stories it can display. The shell's wire gate is the compose envelope's
   * `schemaVersion` (ADR-258 D5), bumped only when a projected shape breaks.
   */
  format: string;
  /** Chord LANGUAGE version that compiled this story (ADR-257, informational). */
  languageVersion: string;
  meta: IdeIRMeta;
  /**
   * Present exactly when the source carried a `grammar` header (ADR-269 D8):
   * the file is a grammar file, so Build and Play are disabled for it.
   */
  grammarFile?: IdeIRGrammarFile;
  /** Authored entities, each with its exact source span (D6 navigation). */
  entities?: IdeIREntity[];
  /** `define action` blocks — the tree content for grammar files. */
  actions?: IdeIRActionDef[];
  /** The phrase table, and every place a phrase name is used (ADR-415 D3). */
  phrases?: IdeIRPhrases;
  /** The story's phrasebooks: a phrasebook entry's name is one more place a name is written. */
  phrasebooks?: IdeIRPhrasebook[];
}

/** One phrasebook: its name and the entries the story itself defines. */
export interface IdeIRPhrasebook {
  name: string;
  /** Present only for a phrasebook the story defines; keyed by the phrase's name. */
  entries?: Record<string, IdeIRPhraseName>;
}

/** Story-block metadata: the title, plus the header fields the shells read. */
export interface IdeIRMeta {
  /** Top-level by contract — the window title reads this directly (ADR-279 A1). */
  title: string;
  fields: IdeIRStoryFields;
}

/**
 * The subset of `IRStoryFields` the shells consume. `id` names the
 * `dist/web/<id>/` bundle directory; `storyVersion` and `authors` feed the
 * build report's byline.
 */
export interface IdeIRStoryFields {
  id?: string;
  storyVersion?: string;
  authors: string[];
}

/** A grammar file's declared name (ADR-269 D8). */
export interface IdeIRGrammarFile {
  name: string;
}

/**
 * One authored entity: name, kind memberships, playable marker, region
 * members, and the exact span of its `create` block.
 */
export interface IdeIREntity {
  id: string;
  name: string;
  /**
   * `playable` (ADR-327 D10) — this character may hold the player role. Who
   * holds it is decided by the start block at runtime and is not on the IR.
   */
  isPlayable: boolean;
  /** The author's `aka` words, as written. */
  aka: string[];
  /**
   * The name's singular and plural and the worked-out forms of its aka words
   * (ADR-409 D2, D3, D7.3): on every thing and door and on a declared person,
   * absent on rooms, regions and undeclared people. The Index shows them as
   * the compiler wrote them and works nothing out.
   */
  forms?: IdeIREntityForms;
  kinds: IdeIRKind[];
  /**
   * Region membership (ADR-360 D4/D5: the region's `rooms` groups and each
   * room's `in the <region>` line) — resolved member room ids, non-empty only
   * on region-kind entities.
   */
  containing?: IdeIRContainedMember[];
  /** Where a room's description comes from (ADR-360 D8). Rooms only. */
  descriptionSource?: IdeIRTextSource;
  /** Where a room's `room name` heading comes from (ADR-360 D8). Rooms only. */
  roomNameSource?: IdeIRTextSource;
  span: Span;
}

/** An entity's singular and plural, and where the one that is not its name came from (ADR-409 D3). */
export interface IdeIREntityForms {
  singular: string;
  plural: string;
  /** The author's `of` (written) or a suffix rule (worked out). */
  origin: 'written' | 'worked-out';
  /** Worked-out other forms of aka words; a written aka word stays in `aka`. */
  aka: readonly IdeIRAkaForm[];
}

/** One aka word and its worked-out other form (ADR-409 D2). */
export interface IdeIRAkaForm {
  word: string;
  form: string;
}

/**
 * A room's text source, computed once by the analyzer (ADR-360 D8). The IDE
 * reads it and never re-derives it (ADR-322 D8).
 */
export interface IdeIRTextSource {
  /** The room's own block, a region's `rooms` group, or nothing written. */
  from: 'own' | 'group' | 'none';
  /** The region whose group created the room; present only when `from` is 'group'. */
  regionId?: string;
  /** The group's first and last created names; present only when `from` is 'group'. */
  group?: readonly string[];
}

/** A kind membership (`a room`, `a person`, …). */
export interface IdeIRKind {
  name: string;
}

/** One resolved `containing` member: a room (a region holds rooms only). */
export interface IdeIRContainedMember {
  id: string;
}

/** A `define action` block with its exact span. */
export interface IdeIRActionDef {
  name: string;
  span: Span;
}

/**
 * The phrase table: locale → phrase key → the phrase, and every place a
 * phrase's name is used (ADR-415 D3). The shell finds a phrase name in the
 * source only from these spans.
 */
export interface IdeIRPhrases {
  defaultLocale: string;
  locales: Record<string, Record<string, IdeIRPhraseName>>;
  /** Every use of a phrase name, in source order. */
  uses?: IdeIRPhraseUse[];
}

/** One phrase: where it is, who it belongs to, how it was written and what it says. */
export interface IdeIRPhraseName {
  span?: Span;
  /** The span of the name where the phrase is written. Only on a phrase the author named. */
  nameSpan?: Span;
  /** The name as the author wrote it, without its thing. Only on a phrase the author named. */
  name?: string;
  /** The thing whose own text this is, by its IR id. Only on a thing's own text. */
  thing?: string;
  /** Which of the four written forms. Only on a phrase the author named. */
  written?: IdeIRPhraseWritten;
  /** The strategy word, or null for a single text. */
  strategy?: IdeIRPhraseStrategy | null;
  /** Whitespace-preserving text. Present only when true. */
  verbatim?: boolean;
  /** The texts, in the order written. */
  variants?: IdeIRPhraseText[];
}

/** One text of a phrase, and where it is written. */
export interface IdeIRPhraseText {
  text: string;
  /** Present whenever the phrase has `written`. */
  span?: Span;
}

/** One place a phrase's name is used. */
export interface IdeIRPhraseUse {
  /** The name as the author wrote it. */
  name: string;
  /** The table key whose text this use prints. Absent when only a phrasebook supplies the name. */
  phrase?: string;
  /** The span of the name itself. */
  span: Span;
  place: IdeIRPhrasePlace;
}

/** How a phrase was written: a `define phrases` entry, its own block, a thing's block, or under its line. */
export type IdeIRPhraseWritten = 'entry' | 'block' | 'thing-block' | 'inline';

/** The strategy words of a phrase with more than one text. */
export type IdeIRPhraseStrategy = 'randomly' | 'cycling' | 'stopping' | 'sticky' | 'first-time';

/** A use stands on a line, or as a `{name}` marker in a description. */
export type IdeIRPhrasePlace = 'line' | 'marker';

/**
 * Compile-time proof that the projection above is a true narrowing of the wire
 * type: every field it declares exists on `StoryIR` with a compatible type. A
 * field renamed or retyped in `@sharpee/chord` fails this assignment in the
 * same commit, which is the whole point of declaring the projection in
 * TypeScript rather than in each shell's own language.
 */
type AssertNarrowing<Wire, Projection> = Wire extends Projection
  ? true
  : { PROJECTION_IS_NOT_A_NARROWING_OF: Wire };

/** @internal — evaluated by the type checker; never read at runtime. */
export const STORY_IR_PROJECTION_IS_A_NARROWING: AssertNarrowing<StoryIR, IdeStoryIR> = true;
