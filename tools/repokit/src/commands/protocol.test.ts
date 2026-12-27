/**
 * protocol.test.ts — the protocol generator's contracts.
 *
 * Covers: the emission is deterministic and is read from the live TypeScript
 * source rather than a snapshot; the write actually restores a corrupted
 * target; the freshness gate reports a corrupted target and is clean against
 * the committed one; and the reader refuses — rather than silently drops — a
 * type the spec does not account for.
 *
 * The write and gate tests operate on the real committed target, so each
 * restores it in a `finally`: a test that left the repository holding garbage
 * would hand the next session a red gate with no explanation.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { findRepoRoot } from '../repo';
import { buildProtocolModel } from './protocol-model';
import { PROTOCOL_SPEC, ProtocolSpec } from './protocol-spec';
import {
  CSHARP_OUTPUT_PATH,
  SWIFT_OUTPUT_PATH,
  checkProtocolTypes,
  generateProtocolSources,
  runProtocolStep,
} from './protocol';

const root = findRepoRoot();
const target = join(root, SWIFT_OUTPUT_PATH);

/** Run `body` with the committed target corrupted, restoring it afterwards. */
function withCorruptedTarget(body: () => void): void {
  const original = readFileSync(target, 'utf8');
  try {
    writeFileSync(target, '// clobbered\n');
    body();
  } finally {
    writeFileSync(target, original);
  }
}

describe('the emission', () => {
  it('renders the same bytes twice, so the gate compares content and not run order', () => {
    const first = generateProtocolSources(root);
    const second = generateProtocolSources(root);
    expect(second.map((s) => s.source)).toEqual(first.map((s) => s.source));
  });

  it('emits both native targets from the one model', () => {
    expect(generateProtocolSources(root).map((s) => s.path)).toEqual([
      SWIFT_OUTPUT_PATH,
      CSHARP_OUTPUT_PATH,
    ]);
  });

  it('gives both shells the same wire field set, which is the point of one generator', () => {
    const [swift, csharp] = generateProtocolSources(root);
    for (const wireName of ['generatedFrom', 'isPlayable', 'endColumn', 'languageVersion']) {
      expect(swift.source).toContain(`let ${wireName}:`);
      expect(csharp.source).toContain(`[JsonPropertyName("${wireName}")]`);
    }
  });

  it('flattens nesting for C# only, where a nested type would collide with its property', () => {
    const [swift, csharp] = generateProtocolSources(root);
    expect(swift.source).toContain('    struct Meta: Codable, Equatable, Sendable {');
    expect(csharp.source).toContain('public sealed record ComposeStoryIRMeta');
    expect(csharp.source).not.toContain('public sealed record Meta');
  });

  it('carries wire fields that exist only in the TypeScript, proving it reads the source', () => {
    const [swift] = generateProtocolSources(root);
    // Absent from the hand-written Swift this generator replaced: `Span.file`
    // was never mirrored at all. (The manifest's `hatchContextVersion`, the
    // other example once cited here, left the contract with the hatches,
    // ADR-361.)
    expect(swift.source).toContain('let file: String?');
  });

  it('renames the two types the shells already call by another name', () => {
    const [swift] = generateProtocolSources(root);
    expect(swift.source).toContain('struct DiagnosticSpan: Codable, Equatable, Sendable {');
    expect(swift.source).toContain('enum ComposeSeverity: String, Codable, Equatable, Sendable {');
    expect(swift.source).not.toContain('struct Span:');
  });

  it('nests the IR projection under the type the shells refer to it through', () => {
    const [swift] = generateProtocolSources(root);
    expect(swift.source).toContain('struct ComposeStoryIR: Codable, Equatable, Sendable {');
    expect(swift.source).toContain('    struct Entity: Codable, Equatable, Sendable {');
    expect(swift.source).toContain('let kinds: [ComposeStoryIR.Kind]');
  });

  it('emits no decode gate or convenience — those stay hand-written beside it', () => {
    const [swift] = generateProtocolSources(root);
    expect(swift.source).not.toContain('currentSchemaVersion');
    expect(swift.source).not.toContain('func decode(');
    expect(swift.source).not.toContain('allEntities');
  });
});

describe('runProtocolStep', () => {
  it('writes the rendering to disk, replacing whatever was there', () => {
    withCorruptedTarget(() => {
      expect(readFileSync(target, 'utf8')).toBe('// clobbered\n');

      runProtocolStep(root, true);

      expect(readFileSync(target, 'utf8')).toBe(generateProtocolSources(root)[0].source);
      expect(readFileSync(target, 'utf8')).toContain('struct ComposeJsonPayload');
    });
  });
});

describe('checkProtocolTypes', () => {
  it('is clean against the committed targets', () => {
    expect(checkProtocolTypes(root)).toEqual([]);
  });

  it('names the target when its bytes no longer match the wire contract', () => {
    withCorruptedTarget(() => {
      expect(checkProtocolTypes(root)).toEqual([SWIFT_OUTPUT_PATH]);
    });
  });
});

describe('the reader refuses what it cannot translate', () => {
  it('rejects a spec that omits a type an emitted type references', () => {
    const spec = {
      ...PROTOCOL_SPEC,
      roots: PROTOCOL_SPEC.roots.filter((r) => r.ts !== 'SourceRef'),
    };
    expect(() => buildProtocolModel(root, spec)).toThrow(/'SourceRef' is reachable/);
  });

  it('rejects a spec naming a type nothing exports or references', () => {
    const spec = {
      ...PROTOCOL_SPEC,
      roots: [...PROTOCOL_SPEC.roots, { ts: 'NoSuchWireType' }],
    };
    expect(() => buildProtocolModel(root, spec)).toThrow(/'NoSuchWireType'/);
  });

  it('rejects an index signature the spec has not accounted for', () => {
    const spec = { ...PROTOCOL_SPEC, indexSignatureIgnoredOn: [] };
    expect(() => buildProtocolModel(root, spec)).toThrow(/index signature/);
  });

  /** A spec over the refusal fixture alone, naming the given roots. */
  const fixtureSpec = (...roots: string[]): ProtocolSpec => ({
    sources: ['tools/repokit/src/commands/protocol-refusal-fixture.ts'],
    roots: roots.map((ts) => ({ ts })),
    doubleFields: [],
    substitutions: {},
    indexSignatureIgnoredOn: [],
  });

  it('rejects a tuple whose elements differ, which has no array to become', () => {
    expect(() => buildProtocolModel(root, fixtureSpec('MixedPair'))).toThrow(
      /MixedPair\.pair: a tuple translates only when every element has the same type/,
    );
  });

  it('rejects an interface that extends a generic base', () => {
    expect(() => buildProtocolModel(root, fixtureSpec('BoxedName'))).toThrow(
      /BoxedName extends 'Boxed<string>', which is not a plain interface/,
    );
  });

  it('rejects a field declared again over an inherited one', () => {
    expect(() => buildProtocolModel(root, fixtureSpec('Renamed'))).toThrow(
      /Renamed\.name is declared again over an inherited field/,
    );
  });

  it('rejects a union of records as a root', () => {
    expect(() => buildProtocolModel(root, fixtureSpec('EitherRecord'))).toThrow(
      /'EitherRecord' is a type alias to something other than a union of string literals/,
    );
  });
});

describe('the phrase table the shells decode (ADR-415 D3)', () => {
  const model = buildProtocolModel(root, PROTOCOL_SPEC);
  const nested = (name: string) => model.decls.find((d) => d.name === name && d.nestUnder === 'ComposeStoryIR');
  const fieldsOf = (name: string): string[] => {
    const decl = nested(name);
    if (!decl || decl.kind !== 'struct') throw new Error(`no struct ${name} in the model`);
    return decl.fields.map((f) => f.name);
  };

  it('carries each phrase’s name, thing, written form, strategy, verbatim mark and texts', () => {
    expect(fieldsOf('PhraseEntry')).toEqual(['span', 'nameSpan', 'name', 'thing', 'written', 'strategy', 'verbatim', 'variants']);
    expect(fieldsOf('PhraseText')).toEqual(['text', 'span']);
  });

  it('carries the uses, without the fields that are for the world index and the loader', () => {
    expect(fieldsOf('PhraseBook')).toEqual(['defaultLocale', 'locales', 'uses']);
    expect(fieldsOf('PhraseUse')).toEqual(['name', 'phrase', 'span', 'place']);
  });

  it('carries the story’s phrasebooks, each entry the same shape as a phrase', () => {
    expect(fieldsOf('Phrasebook')).toEqual(['name', 'entries']);
    const [, csharp] = generateProtocolSources(root);
    expect(csharp.source).toContain('IReadOnlyDictionary<string, ComposeStoryIRPhraseEntry>? Entries');
    expect(csharp.source).toContain('IReadOnlyList<ComposeStoryIRPhrasebook>? Phrasebooks');
  });

  it('emits the written forms, the strategy words and the places as closed sets', () => {
    const [swift, csharp] = generateProtocolSources(root);
    for (const word of ['thing-block', 'first-time', 'marker']) {
      expect(csharp.source).toContain(`[JsonStringEnumMemberName("${word}")]`);
    }
    // Swift writes a raw value only where the word is not the case's own name.
    expect(swift.source).toContain('case thingBlock = "thing-block"');
    expect(swift.source).toContain('case firstTime = "first-time"');
    expect(swift.source).toContain('case marker\n');
  });
});

describe('the world-index document (ADR-321)', () => {
  const model = buildProtocolModel(root, PROTOCOL_SPEC);
  const fieldsOf = (name: string): string[] => {
    const decl = model.decls.find((d) => d.name === name && !d.nestUnder);
    if (!decl || decl.kind !== 'struct') throw new Error(`no struct ${name} in the model`);
    return decl.fields.map((f) => f.name);
  };

  it('reads an inherited field into the record that extends its base', () => {
    // `LiftedObstacle extends BlockedEdge`: before this was read, the record
    // came out as `pass, requires` and nine fields were gone with no error.
    expect(fieldsOf('LiftedObstacle')).toEqual([
      'from', 'to', 'direction', 'obstacle', 'door', 'key', 'keyRoom', 'reason', 'line',
      'pass', 'requires',
    ]);
    expect(fieldsOf('MentionEdge')).toEqual(['phrase', 'entity', 'site', 'at', 'role']);
  });

  it('reads the discriminator of each outcome as a boolean', () => {
    for (const name of ['WorldIndexDocument', 'WorldIndexFailure']) {
      const decl = model.decls.find((d) => d.name === name);
      const ok = decl?.kind === 'struct' ? decl.fields.find((f) => f.name === 'ok') : undefined;
      expect(ok?.type).toEqual({ kind: 'primitive', name: 'bool' });
    }
  });

  it('reads a pair of room ids as an array of strings', () => {
    const connections = model.decls.find((d) => d.name === 'Connections' && d.nestUnder === 'SerializedMap');
    const rooms = connections?.kind === 'struct' ? connections.fields.find((f) => f.name === 'rooms') : undefined;
    expect(rooms?.type).toEqual({ kind: 'array', element: { kind: 'primitive', name: 'string' } });
  });

  it('emits the schema name as a constant both shells read, so no gate is bumped by hand', () => {
    const [swift, csharp] = generateProtocolSources(root);
    const schema = readFileSync(join(root, 'packages/world-index/src/document.ts'), 'utf8')
      .match(/export const WORLD_INDEX_SCHEMA = '([^']+)'/)?.[1];
    expect(schema).toBeDefined();
    expect(csharp.source).toContain(`public const string SchemaValue = "${schema}";`);
    expect(swift.source).toContain(`static let schemaValue = "${schema}"`);
  });

  it('emits both outcomes, and the role and passage-kind words as closed sets', () => {
    const [, csharp] = generateProtocolSources(root);
    expect(csharp.source).toContain('public sealed record WorldIndexDocument');
    expect(csharp.source).toContain('public sealed record WorldIndexFailure');
    expect(csharp.source).toContain('[JsonStringEnumMemberName("progression-info")]');
    expect(csharp.source).toContain('[JsonStringEnumMemberName("first-visit")]');
    expect(csharp.source).toContain('IReadOnlyDictionary<string, EntityDeclaration> Declarations');
  });
});

describe('the messages of a language package, and a story\u2019s overrides (ADR-422)', () => {
  const model = buildProtocolModel(root, PROTOCOL_SPEC);
  const fieldsOf = (name: string): string[] => {
    const decl = model.decls.find((d) => d.name === name && !d.nestUnder);
    if (!decl || decl.kind !== 'struct') throw new Error(`no struct ${name} in the model`);
    return decl.fields.map((f) => f.name);
  };

  it('carries each message with its place and its contract', () => {
    expect(fieldsOf('MessageCatalogEntry')).toEqual(['id', 'alias', 'group', 'section', 'template', 'variables', 'neverPrints']);
    expect(fieldsOf('MessageVariable')).toEqual(['name', 'kind', 'required']);
  });

  it('gives compose\u2019s override everything the list\u2019s has, and what an editor needs', () => {
    expect(fieldsOf('ComposeOverride')).toEqual([...fieldsOf('OverrideReport'), 'written', 'strategy', 'verbatim', 'conditional', 'texts', 'span']);
    expect(fieldsOf('ComposeJsonPayload')).toContain('overrides');
  });

  it('emits the versions and the preview\u2019s fixed word as constants', () => {
    const [, csharp] = generateProtocolSources(root);
    expect(csharp.source).toContain('public const string OpValue = "preview";');
    expect(csharp.source).toMatch(/record MessageCatalog\n[\s\S]*?SchemaVersionValue = 2;/);
  });
});
