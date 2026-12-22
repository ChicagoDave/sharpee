/**
 * protocol-model.ts — TypeScript wire declarations to a language-neutral model.
 *
 * The first half of ADR-341 D5's generator: it loads the protocol's TypeScript
 * source with the compiler API, walks the declarations named by the spec, and
 * produces a small neutral model (structs, enums, field types) that each
 * language emitter renders. Reading the SOURCE rather than a built `.d.ts` is
 * deliberate — a stale `dist/` would make the gate report freshness against
 * yesterday's protocol.
 *
 * Three TypeScript-side promises have no wire form and are read through: an
 * interface that extends another is one flat record, a same-typed tuple is an
 * array, and a literal `true` or `false` is a boolean.
 *
 * Everything this reader does not understand is an error naming the type and
 * field, never a dropped field: a generator that silently omits what it cannot
 * translate produces a decoder that is wrong in exactly the way hand-mirroring
 * was.
 *
 * The compiler API is TypeScript 7.1's own: `typescript/sync` holds the program
 * and the checker, and `typescript/ast` tells the nodes apart. The bare
 * `typescript` import holds no compiler API from 7.0 on. The compiler runs
 * beside this process, so the program and its API are open for the whole read
 * and closed when it ends.
 *
 * Public interface: buildProtocolModel, ProtocolModel, DeclModel, StructModel,
 * EnumModel, FieldModel, TypeRef.
 * Owner context: tools/repokit — the in-repo platform build tool (unpublished).
 *
 * References:
 * - ADR-341 D5 — protocol types are generated from the TypeScript source.
 * - DEVARCH 8b — one definition of a wire type, imported rather than copied;
 *   across a language boundary, generated rather than hand-written.
 */
import { join } from 'node:path';
import {
  SyntaxKind,
  getJSDocCommentsAndTags,
  getTextOfJSDocComment,
  isArrayTypeNode,
  isIdentifier,
  isIndexSignatureDeclaration,
  isInterfaceDeclaration,
  isJSDoc,
  isLiteralTypeNode,
  isNamedTupleMember,
  isOptionalTypeNode,
  isParenthesizedTypeNode,
  isPropertySignatureDeclaration,
  isRestTypeNode,
  isStringLiteral,
  isTupleTypeNode,
  isTypeAliasDeclaration,
  isTypeLiteralNode,
  isTypeOperatorNode,
  isTypeQueryNode,
  isTypeReferenceNode,
  isUnionTypeNode,
} from 'typescript/ast';
import type {
  Declaration,
  InterfaceDeclaration,
  Node,
  PropertySignatureDeclaration,
  TupleTypeNode,
  TypeAliasDeclaration,
  TypeLiteralNode,
  TypeNode,
  TypeQueryNode,
  TypeReferenceNode,
  UnionTypeNode,
} from 'typescript/ast';
import {
  API,
  ModuleKind,
  ModuleResolutionKind,
  ScriptTarget,
  SymbolFlags,
  flattenDiagnosticMessage,
  isNumberLiteralType,
  isStringLiteralType,
} from 'typescript/sync';
import type { Checker, Program, RawCompilerOptions, Symbol as CompilerSymbol } from 'typescript/sync';
import { ProtocolSpec, RootSpec } from './protocol-spec';

/** A primitive the wire can carry. */
export type PrimitiveKind = 'string' | 'int' | 'double' | 'bool';

/** A field's type, in language-neutral form. */
export type TypeRef =
  | { kind: 'primitive'; name: PrimitiveKind }
  | { kind: 'named'; name: string }
  | { kind: 'array'; element: TypeRef }
  | { kind: 'map'; value: TypeRef }
  | { kind: 'optional'; inner: TypeRef };

/** One property of a struct. */
export interface FieldModel {
  name: string;
  type: TypeRef;
  /** Doc comment text, already stripped of the JSDoc frame. */
  doc?: string;
  /**
   * The one value the wire ever carries here, for a field typed `typeof CONST`
   * (a schema name or version). Emitted as a constant beside the field, so a
   * shell's schema gate reads the contract's value and is never hand-bumped.
   */
  literal?: string | number;
}

/** An emitted record type. */
export interface StructModel {
  kind: 'struct';
  /** Sort key: the spec's root order, or a later slot for an anonymous shape. */
  order: number;
  /** Native name, unqualified. */
  name: string;
  /** Native name of the enclosing type, when nested. */
  nestUnder?: string;
  doc?: string;
  fields: FieldModel[];
}

/** An emitted closed set of string values. */
export interface EnumModel {
  kind: 'enum';
  /** Sort key: the spec's root order, or a later slot for an anonymous shape. */
  order: number;
  name: string;
  nestUnder?: string;
  doc?: string;
  /** The wire's string values, in declaration order. */
  cases: string[];
}

export type DeclModel = StructModel | EnumModel;

/** The whole emission, in spec order. */
export interface ProtocolModel {
  decls: DeclModel[];
}

/**
 * Sort slot where shapes the spec does not name begin. Above any plausible
 * spec-root count, so a named type always precedes an anonymous sibling.
 */
const ANONYMOUS_ORDER_BASE = 10_000;

/** A translation the reader refuses to guess at. */
class ProtocolModelError extends Error {
  constructor(message: string) {
    super(`protocol: ${message}`);
    this.name = 'ProtocolModelError';
  }
}

/**
 * Compiler options for the read. `paths` points `@sharpee/chord` at its SOURCE
 * so the IR projection resolves against the same text the compiler builds, not
 * against whatever `dist/` happens to hold. The entries are absolute, so no
 * `baseUrl` is needed, and resolution is `bundler` as in the workspace's base
 * tsconfig.
 */
function programOptions(root: string): RawCompilerOptions {
  return {
    target: ScriptTarget.ES2022,
    module: ModuleKind.CommonJS,
    moduleResolution: ModuleResolutionKind.Bundler,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    paths: {
      '@sharpee/chord': [join(root, 'packages/chord/src/index.ts')],
      '@sharpee/chord/*': [join(root, 'packages/chord/src/*')],
      // The world-index document's module names one if-domain type in a
      // function signature; reading it from source keeps the gate independent
      // of whether `dist/` has been built.
      '@sharpee/if-domain': [join(root, 'packages/if-domain/src/index.ts')],
    },
  };
}

/** The doc comment on a declaration or property, as plain text. */
function docOf(node: Node): string | undefined {
  const jsDocs = getJSDocCommentsAndTags(node).filter(isJSDoc);
  if (jsDocs.length === 0) return undefined;
  const text = getTextOfJSDocComment(jsDocs[jsDocs.length - 1].comment);
  if (!text) return undefined;
  return (
    text
      // `{@link X}` is TSDoc markup no native doc renderer understands; the
      // name it points at is the part worth keeping.
      .replace(/\{@link\s+([^}|]+?)(?:\s*\|[^}]*)?\}/g, '`$1`')
      .replace(/\s*\n\s*/g, ' ')
      .trim() || undefined
  );
}

/** Whether a property is written with `?`. TypeScript 7 keeps `?` and `!` in one field. */
function isOptionalProperty(member: PropertySignatureDeclaration): boolean {
  return member.postfixToken?.kind === SyntaxKind.QuestionToken;
}

/** PascalCase name for an anonymous type generated from a field. */
function pascal(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/**
 * Reads the spec's declarations into the neutral model.
 *
 * Kept as a class only to carry the program, checker and accumulating
 * declaration list through the walk; `buildProtocolModel` is the entry point.
 */
class ModelReader {
  private readonly checker: Checker;
  private readonly decls: DeclModel[] = [];
  /** TS type name -> the root spec that names it, and its spec order. */
  private readonly rootsByTsName = new Map<string, { spec: RootSpec; order: number }>();
  /** TS type names already emitted, so a shared reference emits once. */
  private readonly emitted = new Set<string>();
  /** Sort slot for shapes the spec does not name (inline objects and unions). */
  private anonymousOrder = ANONYMOUS_ORDER_BASE;

  constructor(
    private readonly program: Program,
    private readonly spec: ProtocolSpec,
    private readonly root: string,
  ) {
    this.checker = program.getProject().checker;
    this.spec.roots.forEach((root, order) => {
      if (this.rootsByTsName.has(root.ts)) {
        throw new ProtocolModelError(`spec lists '${root.ts}' twice`);
      }
      this.rootsByTsName.set(root.ts, { spec: root, order });
    });
  }

  /**
   * Emit every spec root and return the model.
   *
   * Roots exported by a spec source are emitted directly; roots reached only
   * through a reference (`Span`, `DiagnosticSeverity`) are emitted when the
   * walk meets them. A root neither exported nor reached is an error — it means
   * the spec names a type nothing decodes.
   */
  read(): ProtocolModel {
    for (const { ts: tsName } of this.spec.roots) {
      const declaration = this.findDeclaration(tsName);
      if (declaration) this.emitDeclaration(tsName, declaration);
    }
    const unreached = this.spec.roots.filter((r) => !this.emitted.has(r.ts));
    if (unreached.length > 0) {
      throw new ProtocolModelError(
        `PROTOCOL_SPEC names ${unreached.map((r) => `'${r.ts}'`).join(', ')}, which no emitted ` +
          'type exports or references — remove them or add the module that does',
      );
    }
    return { decls: this.decls };
  }

  /** The declaration a spec root names, if a spec source exports it. */
  private findDeclaration(name: string): Declaration | undefined {
    for (const relative of this.spec.sources) {
      const path = join(this.root, relative);
      if (!this.program.getSourceFile(path)) throw new ProtocolModelError(`spec source not loaded: ${relative}`);
      const moduleSymbol = this.checker.getSymbolOfSourceFile(path);
      if (!moduleSymbol) continue;
      for (const exported of this.checker.getExportsOfModule(moduleSymbol)) {
        if (exported.name !== name) continue;
        const declaration = this.firstDeclaration(exported);
        if (declaration) return declaration;
      }
    }
    return undefined;
  }

  /** Follow an import alias to the symbol that actually declares the type. */
  private resolve(symbol: CompilerSymbol | undefined): CompilerSymbol | undefined {
    if (!symbol) return undefined;
    return symbol.flags & SymbolFlags.Alias ? this.checker.getAliasedSymbol(symbol) : symbol;
  }

  /** The first declaration of the symbol a name resolves to, past any import alias. */
  private firstDeclaration(symbol: CompilerSymbol | undefined): Declaration | undefined {
    return this.resolve(symbol)?.declarations[0]?.resolve();
  }

  /** Emit one declaration under its spec name, if it has not been emitted already. */
  private emitDeclaration(tsName: string, declaration: Declaration): void {
    if (this.emitted.has(tsName)) return;
    this.emitted.add(tsName);
    const root = this.rootsByTsName.get(tsName);
    if (!root) {
      throw new ProtocolModelError(
        `'${tsName}' is reachable from an emitted type but is not in PROTOCOL_SPEC.roots — ` +
          'add it, with the native name the shells should call it',
      );
    }
    const name = root.spec.as ?? root.spec.ts;
    if (isInterfaceDeclaration(declaration)) {
      this.decls.push(this.readInterface(declaration, name, root.spec.nestUnder, root.order));
      return;
    }
    if (isTypeAliasDeclaration(declaration)) {
      this.decls.push(this.readStringUnionAlias(declaration, name, root.spec.nestUnder, root.order));
      return;
    }
    throw new ProtocolModelError(
      `'${tsName}' is neither an interface nor a string-union type alias — the wire carries ` +
        'records and closed string sets, and nothing else translates',
    );
  }

  /** An interface becomes a struct; its members become fields. */
  private readInterface(
    declaration: InterfaceDeclaration,
    name: string,
    nestUnder: string | undefined,
    order: number,
  ): StructModel {
    const owner = nestUnder ? `${nestUnder}.${name}` : name;
    const fields = this.readInterfaceFields(declaration, owner);
    return { kind: 'struct', order, name, nestUnder, doc: docOf(declaration), fields };
  }

  /**
   * An interface's fields, the ones it inherits first.
   *
   * The wire has no inheritance: `LiftedObstacle extends BlockedEdge` crosses as
   * one flat record, so each base interface's fields are read into the struct
   * ahead of its own. Reading `declaration.members` alone would drop every
   * inherited field without an error, which is the one thing this reader
   * promises never to do.
   *
   * @param declaration the interface to read
   * @param owner the qualified native type an anonymous shape nests under
   * @throws if a base is not a plain interface, or a field is declared twice
   */
  private readInterfaceFields(declaration: InterfaceDeclaration, owner: string): FieldModel[] {
    const tsName = declaration.name.text;
    const fields: FieldModel[] = [];
    for (const clause of declaration.heritageClauses ?? []) {
      for (const base of clause.types) {
        // TypeScript 7 writes a base as a type reference; an expression form is read too.
        const baseName = isTypeReferenceNode(base) ? base.typeName : base.expression;
        const baseDeclaration = this.firstDeclaration(this.checker.getSymbolAtLocation(baseName));
        if (!baseDeclaration || !isInterfaceDeclaration(baseDeclaration) || base.typeArguments?.length) {
          throw new ProtocolModelError(
            `${tsName} extends '${base.getText()}', which is not a plain interface — only a ` +
              "plain interface's fields can be read into the record that extends it",
          );
        }
        fields.push(...this.readInterfaceFields(baseDeclaration, owner));
      }
    }
    for (const member of declaration.members) {
      if (isIndexSignatureDeclaration(member)) {
        if (!this.spec.indexSignatureIgnoredOn.includes(tsName)) {
          throw new ProtocolModelError(
            `${tsName} carries an index signature the spec does not account for — list it in ` +
              'PROTOCOL_SPEC.indexSignatureIgnoredOn if the native struct should ignore it',
          );
        }
        continue;
      }
      if (!isPropertySignatureDeclaration(member) || !member.type) {
        throw new ProtocolModelError(`${tsName} has a member that is not a typed property`);
      }
      if (!isIdentifier(member.name)) {
        throw new ProtocolModelError(`${tsName} has a property whose name is not an identifier`);
      }
      const fieldName = member.name.text;
      if (fields.some((f) => f.name === fieldName)) {
        throw new ProtocolModelError(
          `${tsName}.${fieldName} is declared again over an inherited field — the record would carry it twice`,
        );
      }
      let type = this.readType(member.type, `${tsName}.${fieldName}`, owner);
      if (isOptionalProperty(member) && type.kind !== 'optional') {
        type = { kind: 'optional', inner: type };
      }
      fields.push({ name: fieldName, type, doc: docOf(member), literal: this.literalOf(member.type) });
    }
    return fields;
  }

  /** The constant a `typeof CONST` field always carries, or undefined for any other type. */
  private literalOf(node: TypeNode): string | number | undefined {
    if (!isTypeQueryNode(node)) return undefined;
    const type = this.checker.getTypeAtLocation(node);
    if (isStringLiteralType(type) || isNumberLiteralType(type)) return type.value;
    return undefined;
  }

  /** A type alias to a union of string literals becomes an enum. */
  private readStringUnionAlias(
    declaration: TypeAliasDeclaration,
    name: string,
    nestUnder: string | undefined,
    order: number,
  ): EnumModel {
    const cases = this.readStringLiteralUnion(declaration.type);
    if (!cases) {
      throw new ProtocolModelError(
        `'${declaration.name.text}' is a type alias to something other than a union of string ` +
          'literals; only closed string sets translate',
      );
    }
    return { kind: 'enum', order, name, nestUnder, doc: docOf(declaration), cases };
  }

  /** The string values of a union of string literals, or undefined if it is not one. */
  private readStringLiteralUnion(node: TypeNode): string[] | undefined {
    const members = isUnionTypeNode(node) ? node.types : [node];
    const cases: string[] = [];
    for (const member of members) {
      if (!isLiteralTypeNode(member) || !isStringLiteral(member.literal)) return undefined;
      cases.push(member.literal.text);
    }
    return cases.length > 0 ? cases : undefined;
  }

  /**
   * Translate one type node.
   *
   * @param node the type node to translate
   * @param path `Type.field`, used in errors and to look up float overrides
   * @param owner the qualified native type an anonymous shape nests under
   */
  private readType(node: TypeNode, path: string, owner: string): TypeRef {
    switch (node.kind) {
      case SyntaxKind.StringKeyword:
        return { kind: 'primitive', name: 'string' };
      case SyntaxKind.BooleanKeyword:
        return { kind: 'primitive', name: 'bool' };
      case SyntaxKind.NumberKeyword:
        return { kind: 'primitive', name: this.numberKind(path) };
      default:
        break;
    }
    if (isArrayTypeNode(node)) {
      return { kind: 'array', element: this.readType(node.elementType, path, owner) };
    }
    // `readonly T[]` is a TypeScript-side promise with no wire form: it decodes
    // as the plain array it is.
    if (isTypeOperatorNode(node) && node.operator === SyntaxKind.ReadonlyKeyword) {
      return this.readType(node.type, path, owner);
    }
    if (isParenthesizedTypeNode(node)) return this.readType(node.type, path, owner);
    // `ok: true` and `ok: false` are how a TypeScript union names its
    // discriminator. On the wire each is a boolean; which record to decode is
    // the reader's own question, asked before it decodes either.
    if (
      isLiteralTypeNode(node) &&
      (node.literal.kind === SyntaxKind.TrueKeyword || node.literal.kind === SyntaxKind.FalseKeyword)
    ) {
      return { kind: 'primitive', name: 'bool' };
    }
    if (isTupleTypeNode(node)) return this.readTuple(node, path, owner);
    if (isUnionTypeNode(node)) return this.readUnion(node, path, owner);
    if (isTypeLiteralNode(node)) return this.readAnonymousShape(node, path, owner);
    if (isTypeQueryNode(node)) return this.readTypeQuery(node, path);
    if (isTypeReferenceNode(node)) return this.readTypeReference(node, path, owner);
    throw new ProtocolModelError(
      `${path}: unsupported type '${node.getText()}' — the wire model covers primitives, ` +
        'records, arrays, string maps, closed string sets and optionality',
    );
  }

  /**
   * A tuple whose elements all share one type is an array on the wire
   * (`[string, string]` is two strings in a JSON array). The fixed length is a
   * TypeScript-side promise with no native form, as `readonly` is. A tuple of
   * mixed types has no array to become, and is refused.
   */
  private readTuple(node: TupleTypeNode, path: string, owner: string): TypeRef {
    const elements = node.elements.map((element) => {
      if (isNamedTupleMember(element)) {
        if (element.questionToken || element.dotDotDotToken) return undefined;
        return this.readType(element.type, path, owner);
      }
      if (isOptionalTypeNode(element) || isRestTypeNode(element)) return undefined;
      return this.readType(element, path, owner);
    });
    const first = elements[0];
    const sameType =
      first !== undefined && elements.every((e) => e !== undefined && JSON.stringify(e) === JSON.stringify(first));
    if (!sameType) {
      throw new ProtocolModelError(
        `${path}: a tuple translates only when every element has the same type, and ` +
          `'${node.getText()}' does not`,
      );
    }
    return { kind: 'array', element: first };
  }

  /** Integer unless the spec pins this field as a float. */
  private numberKind(path: string): PrimitiveKind {
    return this.spec.doubleFields.includes(path) ? 'double' : 'int';
  }

  /** `T | null`, `T | undefined`, and closed string sets written inline. */
  private readUnion(node: UnionTypeNode, path: string, owner: string): TypeRef {
    const literals = this.readStringLiteralUnion(node);
    if (literals) {
      const name = pascal(path.split('.').pop()!);
      this.decls.push({ kind: 'enum', order: this.anonymousOrder++, name, nestUnder: owner, cases: literals });
      return { kind: 'named', name: `${owner}.${name}` };
    }
    const nullable = node.types.filter(
      (t) =>
        (isLiteralTypeNode(t) && t.literal.kind === SyntaxKind.NullKeyword) ||
        t.kind === SyntaxKind.UndefinedKeyword,
    );
    const rest = node.types.filter((t) => !nullable.includes(t));
    if (nullable.length === 0 || rest.length !== 1) {
      throw new ProtocolModelError(
        `${path}: unions translate only as an optional (\`T | null\`) or a closed string set`,
      );
    }
    return { kind: 'optional', inner: this.readType(rest[0], path, owner) };
  }

  /** An inline `{ … }` becomes a struct nested under the field's owner. */
  private readAnonymousShape(node: TypeLiteralNode, path: string, owner: string): TypeRef {
    const name = pascal(path.split('.').pop()!);
    const qualified = `${owner}.${name}`;
    const order = this.anonymousOrder++;
    const fields: FieldModel[] = [];
    for (const member of node.members) {
      if (!isPropertySignatureDeclaration(member) || !member.type || !isIdentifier(member.name)) {
        throw new ProtocolModelError(`${path}: inline shape has a member that is not a typed property`);
      }
      const fieldName = member.name.text;
      let type = this.readType(member.type, `${path}.${fieldName}`, qualified);
      if (isOptionalProperty(member) && type.kind !== 'optional') {
        type = { kind: 'optional', inner: type };
      }
      fields.push({ name: fieldName, type, doc: docOf(member), literal: this.literalOf(member.type) });
    }
    this.decls.push({ kind: 'struct', order, name, nestUnder: owner, fields });
    return { kind: 'named', name: qualified };
  }

  /** `typeof CONST` where CONST is a literal — the schema-version fields. */
  private readTypeQuery(node: TypeQueryNode, path: string): TypeRef {
    const type = this.checker.getTypeAtLocation(node);
    if (isNumberLiteralType(type)) return { kind: 'primitive', name: this.numberKind(path) };
    if (isStringLiteralType(type)) return { kind: 'primitive', name: 'string' };
    throw new ProtocolModelError(
      `${path}: \`typeof\` translates only for a literal constant, and '${node.getText()}' is not one`,
    );
  }

  /** A named reference: the built-in containers, or another emitted type. */
  private readTypeReference(node: TypeReferenceNode, path: string, owner: string): TypeRef {
    const written = isIdentifier(node.typeName) ? node.typeName.text : node.typeName.right.text;
    const args = node.typeArguments ?? [];

    if ((written === 'Array' || written === 'ReadonlyArray') && args.length === 1) {
      return { kind: 'array', element: this.readType(args[0], path, owner) };
    }
    if (written === 'Record' && args.length === 2) {
      if (args[0].kind !== SyntaxKind.StringKeyword) {
        throw new ProtocolModelError(`${path}: only \`Record<string, …>\` translates to a map`);
      }
      return { kind: 'map', value: this.readType(args[1], path, owner) };
    }

    // The spec may redirect a wire type to the projection the shells actually
    // decode — `ComposeJsonPayload.ir` is typed `StoryIR`, and no shell decodes
    // all 1,700 lines of it.
    const name = this.spec.substitutions[written] ?? written;
    const declaration = name === written
      ? this.firstDeclaration(this.checker.getSymbolAtLocation(node.typeName))
      : this.findDeclaration(name);
    if (!declaration) {
      throw new ProtocolModelError(`${path}: cannot resolve the declaration of '${name}'`);
    }
    this.emitDeclaration(name, declaration);
    const root = this.rootsByTsName.get(name)!;
    const nativeName = root.spec.as ?? root.spec.ts;
    return {
      kind: 'named',
      name: root.spec.nestUnder ? `${root.spec.nestUnder}.${nativeName}` : nativeName,
    };
  }
}

/**
 * Read the protocol's TypeScript declarations into the language-neutral model
 * every native emitter renders.
 *
 * @param root absolute path of the repository root
 * @param spec the emission list
 * @returns the model — declarations carry an `order` the emitters sort by, so
 *   the output is byte-stable across runs regardless of walk order
 * @throws if a spec source is missing, a spec root is never reached, or a
 *   reachable type uses a construct the wire model does not cover
 */
export function buildProtocolModel(root: string, spec: ProtocolSpec): ProtocolModel {
  const files = spec.sources.map((relative) => join(root, relative));
  const api = new API({ cwd: root });
  try {
    const program = api.createProgram(files, programOptions(root));
    try {
      // An option the compiler refuses is reported here, not as a semantic error.
      const diagnostics = [...program.getProgramDiagnostics(), ...program.getSemanticDiagnostics(files)];
      if (diagnostics.length > 0) {
        throw new ProtocolModelError(
          `the protocol sources do not type-check, so the model would be a guess: ` +
            flattenDiagnosticMessage(diagnostics[0], ' '),
        );
      }
      return new ModelReader(program, spec, root).read();
    } finally {
      program.dispose();
    }
  } finally {
    api.close();
  }
}
