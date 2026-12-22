/**
 * no-statement-walk.test.ts — `prose.ts` reads no statement: which lines name a
 * passage is the compiler's answer (ADR-415 D9). The check reads the module's
 * syntax, not its words, so a comment may name what the code must not read.
 * `branches.ts` and `story.ts` read a statement's own key by right and are not
 * looked at.
 *
 * The syntax is read with TypeScript 7.1's own API: `typescript/sync` parses
 * the file and `typescript/ast` tells the nodes apart. The bare `typescript`
 * import holds no compiler API from 7.0 on.
 *
 * Public interface: test suite only.
 * Owner context: @sharpee/world-index tests.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  isElementAccessExpression,
  isNoSubstitutionTemplateLiteral,
  isPropertyAccessExpression,
  isStringLiteral,
  type Node,
} from 'typescript/ast';
import { API } from 'typescript/sync';
import { afterAll, describe, expect, it } from 'vitest';

/** The statement's phrase key, and the properties a walk of a story's statements starts from. */
const STATEMENT_PROPERTIES = new Set(['phraseKey', 'onClauses', 'topics', 'actions', 'body', 'sequences', 'timers']);

/** One compiler for the suite's parses, closed when the suite ends. */
const api = new API();
afterAll(() => api.close());

/** What one file reads of the story's statements, as `.name`, each once. */
function statementReads(path: string): string[] {
  const file = fileURLToPath(new URL(path, import.meta.url));
  const retained = api.createSourceFile(file, readFileSync(file, 'utf8'));
  const found = new Set<string>();
  const visit = (node: Node): void => {
    if (isPropertyAccessExpression(node) && STATEMENT_PROPERTIES.has(node.name.text)) found.add(`.${node.name.text}`);
    if (isElementAccessExpression(node)) {
      const argument = node.argumentExpression;
      if (isStringLiteral(argument) || isNoSubstitutionTemplateLiteral(argument)) {
        if (STATEMENT_PROPERTIES.has(argument.text)) found.add(`.${argument.text}`);
      }
    }
    node.forEachChild(visit);
  };
  try {
    visit(retained.sourceFile);
  } finally {
    retained.dispose();
  }
  return [...found].sort();
}

describe('prose.ts holds no walk of the statements', () => {
  it('reports a module that walks them', () => {
    expect(statementReads('./fixtures/walks-statements.ts')).toEqual(['.actions', '.body', '.onClauses', '.phraseKey', '.topics']);
  });

  it('finds no statement read in prose.ts', () => {
    expect(statementReads('../src/prose.ts')).toEqual([]);
  });
});
