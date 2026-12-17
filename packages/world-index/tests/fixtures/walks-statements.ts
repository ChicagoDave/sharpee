/**
 * walks-statements.ts — what `no-statement-walk.test.ts` exists to catch: a walk
 * of the story's statement trees for `phraseKey`, as `prose.ts` once held.
 *
 * Public interface: none; read as text by the test.
 * Owner context: @sharpee/world-index tests.
 */
import type { StoryIR } from '@sharpee/chord';

export function collectReferences(ir: StoryIR): string[] {
  const keys: string[] = [];
  const walk = (node: unknown): void => {
    if (typeof node !== 'object' || node === null) return;
    const record = node as Record<string, unknown>;
    if (typeof record.phraseKey === 'string') keys.push(record.phraseKey);
    Object.values(record).forEach(walk);
  };
  for (const entity of ir.entities) {
    for (const clause of entity.onClauses) walk(clause.body);
    for (const topic of entity.topics) walk(topic);
  }
  for (const action of ir.actions) walk(action);
  return keys;
}
