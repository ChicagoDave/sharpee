/**
 * protocol-spec.ts — what the protocol generator emits, and under what names.
 *
 * ADR-341 D5 rules that the native shells' protocol types are generated from
 * the TypeScript source rather than hand-mirrored. This spec is the generator's
 * only input list: the TS files it loads, the exported types it emits, the
 * native names and nesting it emits them under, and the two narrow escape
 * hatches (float fields, permitted index signatures). Anything reachable from a
 * root and not covered here is a hard error — the generator never silently
 * drops a field or a type.
 *
 * Public interface: PROTOCOL_SPEC, ProtocolSpec, RootSpec.
 * Owner context: tools/repokit — the in-repo platform build tool (unpublished).
 *
 * References:
 * - ADR-341 D5 — generated, not hand-mirrored; Swift is target one.
 * - ADR-184 — the project-introspection manifest (`types.ts`).
 * - ADR-258 D5/D6 — the `compose --json` payload (`compose-diagnostics.ts`).
 */

/** One type to emit, with its native name and nesting. */
export interface RootSpec {
  /** Exported TypeScript type name. */
  ts: string;
  /** Native name; defaults to `ts`. */
  as?: string;
  /** Emit nested inside this native type, as the shells refer to it. */
  nestUnder?: string;
}

/** The generator's complete input. */
export interface ProtocolSpec {
  /** TS files loaded as program roots, repo-root-relative. */
  sources: string[];
  /**
   * Every type to emit, in emission order. Emission order is the order the
   * shells' call sites read most naturally, not dependency order — the emitter
   * resolves references itself.
   */
  roots: RootSpec[];
  /**
   * `"<TsType>.<field>"` paths whose TypeScript `number` is a floating-point
   * value. Every other `number` emits as a 64-bit integer: the protocol carries
   * line numbers, columns and schema versions, and guessing wrong in the other
   * direction would decode a float into an Int and throw at runtime.
   */
  doubleFields: string[];
  /**
   * Wire type name -> the type the shells actually decode in its place. The
   * one case is `StoryIR`: `ComposeJsonPayload.ir` is typed as the whole
   * 1,700-line schema, and every shell decodes the projection in
   * `protocol-projection.ts` instead. A substitution is a decision recorded
   * here, never an inference the reader makes.
   */
  substitutions: Record<string, string>;
  /**
   * TS types whose index signature (`[k: string]: …`) is deliberately not
   * emitted — the wire's forward-compatibility escape hatch, which a native
   * struct ignores by design. Any other index signature is an error.
   */
  indexSignatureIgnoredOn: string[];
}

/**
 * The Swift/C# emission list. `Span` becomes `DiagnosticSpan` and
 * `DiagnosticSeverity` becomes `ComposeSeverity` because that is what the
 * shipping shells already call them; renaming the shells instead would churn
 * ~40 call sites to no end.
 */
export const PROTOCOL_SPEC: ProtocolSpec = {
  sources: [
    'packages/ide-protocol/src/types.ts',
    'packages/ide-protocol/src/compose-diagnostics.ts',
    // ADR-422 — a language package's messages, their previews, and a story's overrides.
    'packages/ide-protocol/src/messages.ts',
    'packages/ide-protocol/src/message-overrides.ts',
    'tools/repokit/src/commands/protocol-projection.ts',
    // ADR-321 — the document `sharpee world-index` writes. Read from the package
    // that produces it: `document.ts` is that package's wire contract, and no
    // TypeScript on the IDE side reads it, so it has no second home to be read
    // from (David's ruling on the Chord Ava layout plan's R-9, 2026-12-06).
    'packages/world-index/src/document.ts',
  ],
  roots: [
    // ADR-184 — the project-introspection manifest.
    { ts: 'ProjectManifest' },
    { ts: 'EntityCategory' },
    { ts: 'EntityNode' },
    { ts: 'SourceRef' },
    { ts: 'TraitSummary' },
    // ADR-258 D5 — the `compose --json` payload.
    { ts: 'DiagnosticSeverity', as: 'ComposeSeverity' },
    { ts: 'Span', as: 'DiagnosticSpan' },
    { ts: 'ComposeDiagnosticRecord' },
    // ADR-409 D7.2 — a diagnostic's fix, filled by compose before it ships.
    { ts: 'ComposeFix' },
    { ts: 'ComposeFixEdit' },
    { ts: 'ComposeJsonPayload' },
    // ADR-422 D4, D11 — the story's overrides, in compose's payload and in the
    // list `sharpee overrides --json` prints.
    { ts: 'ComposeOverride' },
    { ts: 'ComposeOverrideText' },
    { ts: 'OverrideWritten' },
    { ts: 'OverrideList' },
    { ts: 'OverrideReport' },
    { ts: 'OverrideProblem' },
    { ts: 'SourcePlace' },
    { ts: 'ContractVerdict' },
    // ADR-422 D10 — `sharpee messages`, and the lines of `sharpee preview`.
    // `PreviewResponse`, the union of the three answers, is not a root: a union
    // of records has no native form, and a reader looks at which field is there.
    { ts: 'MessageCatalog' },
    { ts: 'MessageCatalogEntry' },
    { ts: 'MessageVariable' },
    { ts: 'MessageVariableKind' },
    { ts: 'PreviewVoice' },
    { ts: 'PreviewRequest' },
    { ts: 'PreviewRendered' },
    { ts: 'PreviewRefused' },
    { ts: 'PreviewUnread' },
    // ADR-258 D6 — the IR projection the shells decode, nested under the
    // payload's IR type exactly as the shipping Swift nests it.
    { ts: 'IdeStoryIR', as: 'ComposeStoryIR' },
    { ts: 'IdeIRMeta', as: 'Meta', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRStoryFields', as: 'Fields', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRGrammarFile', as: 'GrammarFile', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIREntity', as: 'Entity', nestUnder: 'ComposeStoryIR' },
    // ADR-409 D7.3 — the forms the Index shows on each thing.
    { ts: 'IdeIREntityForms', as: 'EntityForms', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRAkaForm', as: 'AkaForm', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRKind', as: 'Kind', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRContainedMember', as: 'ContainedMember', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRTextSource', as: 'TextSource', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRActionDef', as: 'ActionDef', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRPhrases', as: 'PhraseBook', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRPhraseName', as: 'PhraseEntry', nestUnder: 'ComposeStoryIR' },
    // ADR-415 D3 — each phrase's texts, and every use of a phrase name.
    { ts: 'IdeIRPhraseText', as: 'PhraseText', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRPhraseUse', as: 'PhraseUse', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRPhraseWritten', as: 'PhraseWritten', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRPhraseStrategy', as: 'PhraseStrategy', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRPhrasePlace', as: 'PhrasePlace', nestUnder: 'ComposeStoryIR' },
    { ts: 'IdeIRPhrasebook', as: 'Phrasebook', nestUnder: 'ComposeStoryIR' },
    // ADR-321 — the world-index document. `WorldIndexResponse`, the union of
    // these two, is not a root: a union of records has no native form, and a
    // reader looks at `ok` to choose which one to decode.
    { ts: 'WorldIndexDocument' },
    { ts: 'WorldIndexFailure' },
    { ts: 'FailureCause' },
    // What shape is the place?
    { ts: 'SerializedMap' },
    { ts: 'PlacedRoom' },
    { ts: 'Cell' },
    { ts: 'ResolvedCollision' },
    { ts: 'DirectionSkew' },
    // Can the player get to what was authored?
    { ts: 'ReachResult' },
    { ts: 'ObstacleKind' },
    { ts: 'BlockedEdge' },
    { ts: 'StrandedThing' },
    { ts: 'BrokenExit' },
    { ts: 'NothingToRead' },
    { ts: 'LiftedObstacle' },
    // What was named that isn't there yet?
    { ts: 'IncompleteResult' },
    { ts: 'ProseKind' },
    { ts: 'ProseSite' },
    { ts: 'MissingWordFinding' },
    { ts: 'AmbiguousFinding' },
    { ts: 'NoObjectFinding' },
    { ts: 'MentionRole' },
    { ts: 'MentionEdge' },
    // The naming surface, the filters, the declarations and the unnamed tools.
    { ts: 'VocabularySurface' },
    { ts: 'ExtractorFilters' },
    { ts: 'EntityDeclaration' },
    { ts: 'UnnamedTool' },
  ],
  doubleFields: [],
  substitutions: { StoryIR: 'IdeStoryIR' },
  // ADR-184: `TraitSummary`'s index signature keeps an unknown trait from
  // dropping the entity on the wire. A native struct achieves the same by
  // ignoring unknown keys at decode time, so the signature itself emits nothing.
  indexSignatureIgnoredOn: ['TraitSummary'],
};
