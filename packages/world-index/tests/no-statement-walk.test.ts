/**
 * no-statement-walk.test.ts — `prose.ts` reads no statement: which lines name a
 * passage is the compiler's answer (ADR-415 D9). The check reads the module's
 * syntax, not its words, so a comment may name what the code must not read.
 * `branches.ts` and `story.ts` read a statement's own key by right and are not
 * looked at.
 *
 * Public interface: test suite only.
 * Owner context: @sharpee/world-index tests.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

/** The statement's phrase key, and the properties a walk of a story's statements starts from. */
const STATEMENT_PROPERTIES = new Set(['phraseKey', 'onClauses', 'topics', 'actions', 'body', 'sequences', 'timers']);

/** What one file reads of the story's statements, as `.name`, each once. */
function statementReads(path: string): string[] {
  const file = fileURLToPath(new URL(path, import.meta.url));
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const found = new Set<string>();
  const visit = (node: ts.Node): void => {
    if (ts.isPropertyAccessExpression(node) && STATEMENT_PROPERTIES.has(node.name.text)) found.add(`.${node.name.text}`);
    if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression)) {
      const name = node.argumentExpression.text;
      if (STATEMENT_PROPERTIES.has(name)) found.add(`.${name}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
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
