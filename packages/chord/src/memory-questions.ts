/**
 * memory-questions.ts: what a compiled story asks about its people's
 * memories, so that a tool which tells two worlds apart can keep the
 * memories the story asks about and leave the others out.
 *
 * A story asks by a condition (`remembers`, `has seen`, `has examined`), by
 * a statement that brings memories back (`make … remember`), by an action
 * whose slot must be `remembered`, and by a clause on `remembering`.
 *
 * Invariant: a person or subject that the compiled story does not name
 * outright (`it`, a slot, `the match`) is asked about as anyone or anything.
 *
 * Public interface: memoryQuestions, MemoryQuestion.
 * Owner context: `@sharpee/chord` (language frontend; browser-safe).
 *
 * References:
 * - ADR-418 Amendment 1, A2; ADR-365 D2.
 */
import type { IRCondition, IRStatement, IRValue, StoryIR } from './ir.js';

/** One thing a story asks about a memory. */
export interface MemoryQuestion {
  /** The person's entity id, `player`, or null for anyone. */
  readonly person: string | null;
  /** The subject's entity id, `player`, or null for anything. */
  readonly subject: string | null;
  /** The mark asked about, when it is more than whether the memory is held. */
  readonly mark?: 'seen' | 'examined';
}

type MemoryCondition = Extract<IRCondition, { kind: 'predicate' }>;
type RememberStatement = Extract<IRStatement, { kind: 'remember' | 'forget' }>;

const isMemoryCondition = (node: object): node is MemoryCondition =>
  'kind' in node && node.kind === 'predicate' && 'pred' in node && (node.pred === 'remembers' || node.pred === 'has-seen' || node.pred === 'has-examined');

const isRemember = (node: object): node is RememberStatement => 'kind' in node && node.kind === 'remember' && 'person' in node;

const idOf = (value: IRValue | null): string | null => (value?.kind === 'entity' ? value.id : value?.kind === 'player' ? 'player' : null);

/**
 * Everything a story asks about a memory.
 *
 * @param ir the compiled story
 * @returns the questions, some of which may repeat; empty for a story that asks none
 */
export function memoryQuestions(ir: StoryIR): MemoryQuestion[] {
  const questions: MemoryQuestion[] = [];
  const visit = (node: object): void => {
    if (isMemoryCondition(node)) {
      const mark = node.pred === 'has-seen' ? 'seen' : node.pred === 'has-examined' ? 'examined' : undefined;
      questions.push({ person: idOf(node.subject), subject: idOf(node.object), ...(mark ? { mark } : {}) });
    } else if (isRemember(node)) {
      questions.push({ person: idOf(node.person), subject: idOf(node.subject) });
    }
    for (const child of Object.values(node)) if (typeof child === 'object' && child !== null) visit(child);
  };
  visit(ir);
  const constrained = [...ir.actions, ...(ir.grammarExtensions ?? [])];
  const byName = constrained.some((action) => action.constraints.some((constraint) => constraint.requirement === 'remembered'));
  if (byName) questions.push({ person: 'player', subject: null });
  for (const entity of ir.entities) {
    if (entity.onClauses.some((clause) => clause.action === 'remembering')) questions.push({ person: 'player', subject: entity.id });
  }
  if (ir.traits.some((trait) => trait.onClauses.some((clause) => clause.action === 'remembering'))) questions.push({ person: 'player', subject: null });
  return questions;
}
