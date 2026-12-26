/**
 * message-contract-source.ts: reads the English package's texts and contract
 * table from their SOURCE, for `repokit aliases` (ADR-422 D11).
 *
 * It uses the TypeScript parser, as `repokit protocol` does, and never the
 * package's built output, which can be older than the source (issue 878).
 * Everything it reads must be a plain literal; anything else is an error with
 * its file, never skipped. The one function that works a message's variables
 * out of its text is `@sharpee/if-domain`'s, which is built before anything
 * that needs this command.
 *
 * Public interface: readMessageContracts, ContractSource.
 * Owner context: tools/repokit, the in-repo platform build tool (unpublished).
 */
import { existsSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import {
  isArrayLiteralExpression, isIdentifier, isNewExpression, isNoSubstitutionTemplateLiteral, isObjectLiteralExpression,
  isPropertyAssignment, isStringLiteral, isVariableDeclaration,
} from 'typescript/ast';
import type { Node, ObjectLiteralExpression } from 'typescript/ast';
import { API, ModuleKind, ModuleResolutionKind, ScriptTarget } from 'typescript/sync';

export const LANGUAGE_SOURCE = 'packages/lang-en-us/src';
export const CONTRACT_TABLE_PATH = `${LANGUAGE_SOURCE}/message-contract.ts`;
const VERB_WORDS_PATH = `${LANGUAGE_SOURCE}/perspective/placeholder-resolver.ts`;

/** A message's variables, as `if-domain` works them out. */
interface Variable { name: string; kind: string; required: boolean }
interface Marker { form: string; name?: string }
interface ContractFunctions {
  messageVariables(id: string, text: string, entry: Record<string, string> | undefined): Variable[];
}
interface MarkerFunctions {
  readMarkers(text: string): Marker[];
}

/** What Chord's table is made from. */
export interface ContractSource {
  /** Message id to its variables. */
  variables: Map<string, Variable[]>;
  /** The verbs the package's own texts put in braces, in lower case, sorted. */
  verbs: string[];
  /** The words the package never reads as a verb, sorted. */
  neverVerbs: string[];
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return entry.name.endsWith('.ts') ? [full] : [];
  }).sort();
}

/** The string a literal holds, or undefined for anything that is not one. */
function literal(node: Node | undefined): string | undefined {
  return node && (isStringLiteral(node) || isNoSubstitutionTemplateLiteral(node)) ? node.text : undefined;
}

/**
 * An object literal's properties: each name with its value's node. `whole`
 * names an object that must hold nothing else, a spread for one.
 */
function properties(object: ObjectLiteralExpression, whole?: string): Array<[string, Node]> {
  const found: Array<[string, Node]> = [];
  for (const property of object.properties) {
    if (!isPropertyAssignment(property)) {
      if (whole !== undefined) throw new Error(`aliases: ${whole} holds something that is not a plain \`name: value\``);
      continue;
    }
    const name = isIdentifier(property.name) ? property.name.text : literal(property.name);
    if (name !== undefined && property.initializer) found.push([name, property.initializer]);
  }
  return found;
}

function visit(node: Node, see: (node: Node) => void): void {
  see(node);
  node.forEachChild((child) => { visit(child, see); });
}

/** The value a file gives a constant, by the constant's name. */
function constant(file: Node, name: string, path: string): Node {
  let value: Node | undefined;
  visit(file, (node) => {
    if (isVariableDeclaration(node) && isIdentifier(node.name) && node.name.text === name) value = node.initializer;
  });
  if (!value) throw new Error(`aliases: ${path} has no \`${name}\``);
  return value;
}

/**
 * Read every message's contract from the English package's source.
 *
 * @param root the repository
 * @param wanted the message ids the alias map names; each must have a text
 * @throws when a text, a table line or a word is not a literal, when a wanted
 *   message has no text, or when a text breaks its own line
 */
export function readMessageContracts(root: string, wanted: readonly string[]): ContractSource {
  const built = join(root, 'packages/if-domain/dist/message-contract.js');
  const reader = join(root, 'packages/text-blocks/dist/markers/reader.js');
  if (!existsSync(built) || !existsSync(reader)) throw new Error('aliases: packages/if-domain or packages/text-blocks is not built. Run `./repokit build` first.');
  const { messageVariables } = require(built) as ContractFunctions;
  const { readMarkers } = require(reader) as MarkerFunctions;

  const files = sourceFiles(join(root, LANGUAGE_SOURCE));
  const api = new API({ cwd: root });
  try {
    const program = api.createProgram(files, {
      target: ScriptTarget.ES2022, module: ModuleKind.CommonJS, moduleResolution: ModuleResolutionKind.Bundler, noEmit: true, skipLibCheck: true,
    });
    try {
      const parsed = (path: string): Node => {
        const file = program.getSourceFile(path);
        if (!file) throw new Error(`aliases: could not read ${relative(root, path)}`);
        return file;
      };

      // A text is a string under a dotted id, or under its key in the
      // `messages` of an object that says its `actionId`.
      const texts = new Map<string, string>();
      const keep = (id: string, node: Node, path: string): void => {
        const text = literal(node);
        if (text === undefined) throw new Error(`aliases: ${relative(root, path)} does not give \`${id}\` as a plain string`);
        texts.set(id, text);
      };
      const tablePath = join(root, CONTRACT_TABLE_PATH);
      for (const path of files) {
        if (path === tablePath) continue;
        visit(parsed(path), (node) => {
          if (!isObjectLiteralExpression(node)) return;
          const own = properties(node);
          const actionId = literal(own.find(([name]) => name === 'actionId')?.[1]);
          const messages = own.find(([name]) => name === 'messages')?.[1];
          if (actionId !== undefined && messages && isObjectLiteralExpression(messages)) {
            for (const [key, value] of properties(messages, `the messages of ${actionId}`)) keep(`${actionId}.${key}`, value, path);
          }
          for (const [name, value] of own) {
            if (/^(core|parser|scope|if|game|npc|character|sound|platform)\./.test(name)) keep(name, value, path);
          }
        });
      }

      const table = constant(parsed(tablePath), 'ENGLISH_MESSAGE_CONTRACT', CONTRACT_TABLE_PATH);
      if (!isObjectLiteralExpression(table)) throw new Error(`aliases: ${CONTRACT_TABLE_PATH} is not an object literal`);
      const entries = new Map<string, Record<string, string>>();
      for (const [id, line] of properties(table, CONTRACT_TABLE_PATH)) {
        if (!isObjectLiteralExpression(line)) throw new Error(`aliases: ${CONTRACT_TABLE_PATH} does not give \`${id}\` as an object`);
        const entry: Record<string, string> = {};
        for (const [name, value] of properties(line, `${CONTRACT_TABLE_PATH}, \`${id}\`,`)) {
          const mark = literal(value);
          if (mark === undefined) throw new Error(`aliases: ${CONTRACT_TABLE_PATH} does not mark {${name}} of \`${id}\` with a string`);
          entry[name] = mark;
        }
        entries.set(id, entry);
      }

      const variables = new Map<string, Variable[]>();
      const verbs = new Set<string>();
      for (const [id, text] of texts) {
        const own = messageVariables(id, text, entries.get(id));
        variables.set(id, own);
        for (const marker of readMarkers(text)) {
          if (marker.form === 'word' && marker.name !== undefined && !own.some((v) => v.name === marker.name)) verbs.add(marker.name.toLowerCase());
        }
      }
      const missing = wanted.filter((id) => !variables.has(id));
      if (missing.length > 0) throw new Error(`aliases: no text in ${LANGUAGE_SOURCE} for ${missing.join(', ')}`);

      const words = constant(parsed(join(root, VERB_WORDS_PATH)), 'nonVerbPlaceholders', VERB_WORDS_PATH);
      const list = isNewExpression(words) ? words.arguments?.[0] : undefined;
      if (!list || !isArrayLiteralExpression(list)) throw new Error(`aliases: ${VERB_WORDS_PATH} does not give \`nonVerbPlaceholders\` as a list`);
      const neverVerbs = list.elements.map((element) => {
        const word = literal(element);
        if (word === undefined) throw new Error(`aliases: a word in \`nonVerbPlaceholders\` is not a plain string`);
        return word;
      });
      return { variables, verbs: [...verbs].sort(), neverVerbs: neverVerbs.sort() };
    } finally {
      program.dispose();
    }
  } finally {
    api.close();
  }
}
