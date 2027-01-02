/**
 * ir-statements.ts — every statement of one kind in a compiled story,
 * wherever the author wrote it: a clause, an action, a schedule, a
 * conversation, a topic row.
 *
 * Public interface: collectStatements(ir, kind).
 * Owner context: `@sharpee/chord` (language frontend; browser-safe).
 */
import type { IRStatement, StoryIR } from './ir.js';

type StatementKind = IRStatement['kind'];

/** Whether an IR node is a statement of the kind. */
function isStatementOf<K extends StatementKind>(node: object, kind: K): node is Extract<IRStatement, { kind: K }> {
  return 'kind' in node && node.kind === kind;
}

/**
 * Every statement of `kind` in the story, in document order.
 *
 * @param ir the compiled Story IR, or one part of it
 * @param kind a statement kind that no other IR node uses
 */
export function collectStatements<K extends StatementKind>(ir: object, kind: K): Extract<IRStatement, { kind: K }>[] {
  const found: Extract<IRStatement, { kind: K }>[] = [];
  const visit = (node: object): void => {
    if (isStatementOf(node, kind)) found.push(node);
    for (const child of Object.values(node)) {
      if (typeof child === 'object' && child !== null) visit(child);
    }
  };
  visit(ir);
  return found;
}
