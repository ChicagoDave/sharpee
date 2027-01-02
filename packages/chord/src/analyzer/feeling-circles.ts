/**
 * feeling-circles.ts — feelings whose conditions ask about each other.
 *
 * A feeling with a `while` is worked out each time something asks for it
 * (ADR-423 D12). Two that wait on each other, or one that waits on itself,
 * could never be worked out, so the analyzer refuses them.
 *
 * Public interface: feelingsInCircles, CircularFeeling.
 * Owner context: @sharpee/chord — the analyzer's (browser-safe).
 */
import { NEUTRAL } from '../feelings.js';
import type { IRCondition, IRFeelsEntry, IRNamedCondition, StoryIR } from '../ir.js';

type Asked = Extract<IRCondition, { kind: 'feels' }>;

/** One feeling line that waits, through its condition, on itself. */
export interface CircularFeeling {
  /** Whose line it is, by entity id. */
  person: string;
  entry: IRFeelsEntry;
}

interface Node extends CircularFeeling {
  asks: Asked[];
}

/** Every feeling a condition asks about, through the named conditions it uses. */
function askedIn(condition: IRCondition, named: ReadonlyMap<string, IRNamedCondition>, seen: Set<string>): Asked[] {
  const through = (name: string): Asked[] => {
    const one = named.get(name);
    if (!one || seen.has(name)) return [];
    seen.add(name);
    return askedIn(one.condition, named, seen);
  };
  switch (condition.kind) {
    case 'and':
    case 'or':
      return condition.operands.flatMap((operand) => askedIn(operand, named, seen));
    case 'not':
      return askedIn(condition.operand, named, seen);
    case 'condition':
      return through(condition.name);
    case 'any-of':
    case 'none-of':
      return through(condition.condition);
    case 'feels':
      return [condition];
    default:
      return [];
  }
}

/**
 * Whether a question could be about this line. A person or a target that is
 * only known in play could be anybody.
 */
function couldBeAbout(asked: Asked, { person, entry }: Node, playable: readonly string[]): boolean {
  if (asked.feeling !== entry.feeling && asked.feeling !== NEUTRAL) return false;
  const isOne = (id: string, other: string): boolean =>
    id === other || (id === 'player' && playable.includes(other)) || (other === 'player' && playable.includes(id));
  const { subject, target } = asked;
  const who = subject.kind === 'player' ? 'player' : subject.kind === 'entity' ? subject.id : undefined;
  if (who !== undefined && !isOne(who, person)) return false;
  if (target.kind === 'event') return entry.target.kind === 'event' && entry.target.topic === target.topic;
  if (entry.target.kind === 'event') return false;
  const { value } = target;
  const about = value.kind === 'player' ? 'player' : value.kind === 'entity' ? value.id : undefined;
  return about === undefined || isOne(about, entry.target.id);
}

/**
 * The feeling lines that wait on themselves.
 *
 * @param ir the story, its people and named conditions built
 * @param playable the ids of everybody who can be the player
 * @returns each such line, in the order written
 */
export function feelingsInCircles(ir: Pick<StoryIR, 'entities' | 'conditions'>, playable: readonly string[]): CircularFeeling[] {
  const named = new Map(ir.conditions.map((one) => [one.name, one] as const));
  const nodes: Node[] = ir.entities.flatMap((entity) =>
    (entity.character?.feels ?? []).flatMap((entry) =>
      (entry.while ? [{ person: entity.id, entry, asks: askedIn(entry.while, named, new Set()) }] : [])));
  const waitsOn = (node: Node): Node[] => nodes.filter((other) => node.asks.some((asked) => couldBeAbout(asked, other, playable)));
  return nodes.filter((start) => {
    const reached = new Set<Node>();
    const next = [...waitsOn(start)];
    while (next.length > 0) {
      const node = next.pop()!;
      if (node === start) return true;
      if (reached.has(node)) continue;
      reached.add(node);
      next.push(...waitsOn(node));
    }
    return false;
  });
}
