/**
 * contract-recorder.ts: what the engine gives each of the English package's
 * messages when it prints one, held to the package's contract (ADR-422 D11).
 *
 * The render methods are wrapped from outside, so no package is changed. A
 * message has two ways to the player: its own text (`renderMessage`), and a
 * story's override of it, which the engine finds through `world.evaluate` and
 * prints with `renderTemplate`.
 *
 * Public interface: Recording, Printed, notePrint, mergeRecording,
 * recordPrints, Verdict, judge, reportOf.
 * Owner context: story-loader tests. `scripts/__tests__/contract-recording.test.ts`
 * uses it too, for Dungeo's chain and the package suites.
 */
import type { MessageVariable, RenderContext } from '@sharpee/if-domain';
import type { ITextBlock } from '@sharpee/text-blocks';

/** The values a message is given, by name. */
type Values = Record<string, unknown>;

/** One message's prints: how many, and in how many of them each value was given. */
export interface Printed {
  count: number;
  given: Record<string, number>;
}

/** The messages printed, by id. */
export type Recording = Record<string, Printed>;

/**
 * Add prints of one message, all given the same values.
 *
 * @param recording what to add to
 * @param id the message
 * @param names the values it was given
 * @param times how many prints
 */
export function notePrint(recording: Recording, id: string, names: readonly string[], times = 1): void {
  const printed = (recording[id] ??= { count: 0, given: {} });
  printed.count += times;
  for (const name of names) printed.given[name] = (printed.given[name] ?? 0) + times;
}

/** Add one recording's prints to another. */
export function mergeRecording(into: Recording, from: Recording): void {
  for (const [id, { count, given }] of Object.entries(from)) {
    const printed = (into[id] ??= { count: 0, given: {} });
    printed.count += count;
    for (const [name, times] of Object.entries(given)) printed.given[name] = (printed.given[name] ?? 0) + times;
  }
}

/** The names that hold something. The engine's own keys (`__actor__`) are left out. */
export function namesGiven(values: Values | undefined): string[] {
  return Object.entries(values ?? {})
    .filter(([name, value]) => !name.startsWith('_') && value !== undefined && value !== null)
    .map(([name]) => name);
}

/** The parts of the language package's class that are wrapped. */
interface Renders {
  renderMessage(id: string, params: Values, ctx: RenderContext): ITextBlock[];
  renderTemplate(template: string, params: Values, ctx: RenderContext): ITextBlock[];
}
/** What `world.evaluate` answers for an override: its text, and the values that text needs besides the message's. */
interface FoundText {
  params?: Values;
}
interface Evaluates {
  evaluate(key: string, ...rest: unknown[]): unknown;
}

const OVERRIDE_KEY = 'phrasebook.template.';

/**
 * Record every print of the package's messages from now on.
 *
 * @param provider the language package's class prototype
 * @param world the world model's class prototype
 * @param registered the package's own message ids; a story's are passed over
 * @param recording what to add to
 * @returns a function that puts the classes back as they were
 */
export function recordPrints(provider: Renders, world: Evaluates, registered: ReadonlySet<string>, recording: Recording): () => void {
  const { renderMessage, renderTemplate } = provider;
  const { evaluate } = world;
  /** The override the engine has just found, waiting for `renderTemplate`. */
  let found: { id: string; own: Set<string> } | undefined;

  world.evaluate = function (this: Evaluates, key, ...rest) {
    const result = evaluate.call(this, key, ...rest);
    if (key.startsWith(OVERRIDE_KEY)) {
      found = result ? { id: key.slice(OVERRIDE_KEY.length), own: new Set(Object.keys((result as FoundText).params ?? {})) } : undefined;
    }
    return result;
  };
  provider.renderTemplate = function (this: Renders, template, params, ctx) {
    const override = found;
    found = undefined;
    if (override && registered.has(override.id)) {
      notePrint(recording, override.id, namesGiven(params).filter((name) => !override.own.has(name)));
    }
    return renderTemplate.call(this, template, params, ctx);
  };
  provider.renderMessage = function (this: Renders, id, params, ctx) {
    if (registered.has(id)) notePrint(recording, id, namesGiven(params));
    return renderMessage.call(this, id, params, ctx);
  };
  return () => {
    world.evaluate = evaluate;
    provider.renderTemplate = renderTemplate;
    provider.renderMessage = renderMessage;
  };
}

/** A recording held to the contract. */
export interface Verdict {
  /** Each message printed without a variable its contract states. */
  broken: string[];
  /** Each value a message was given that its contract does not state. */
  unstated: Record<string, string[]>;
  printed: string[];
  neverPrinted: string[];
}

/**
 * Hold a recording to the contract. A slot is not asked for: it is filled by
 * whatever has something to add, and is often empty (R-5h).
 *
 * @param recording the prints
 * @param registered every message of the package
 * @param contractOf a message's contract
 * @returns the verdict, each list in the package's order
 */
export function judge(recording: Recording, registered: Iterable<string>, contractOf: (id: string) => readonly MessageVariable[]): Verdict {
  const verdict: Verdict = { broken: [], unstated: {}, printed: [], neverPrinted: [] };
  for (const id of registered) {
    const printed = recording[id];
    if (!printed) {
      verdict.neverPrinted.push(id);
      continue;
    }
    verdict.printed.push(id);
    const contract = contractOf(id);
    for (const { name, kind } of contract) {
      const given = printed.given[name] ?? 0;
      if (kind !== 'slot' && given < printed.count) {
        verdict.broken.push(`${id}: {${name}} was given in ${given} of ${printed.count} prints`);
      }
    }
    const unstated = Object.keys(printed.given).filter((name) => !contract.some((variable) => variable.name === name));
    if (unstated.length > 0) verdict.unstated[id] = unstated.sort();
  }
  return verdict;
}

/** The verdict as a page of text: the counts, then each list. */
export function reportOf(verdict: Verdict): string {
  const { broken, unstated, printed, neverPrinted } = verdict;
  return [
    `printed: ${printed.length}; never printed: ${neverPrinted.length}; printed without a stated variable: ${broken.length}`,
    '', 'Printed without a variable the contract states:', ...broken.map((line) => `  ${line}`),
    '', 'Never printed:', ...neverPrinted.map((id) => `  ${id}`),
    '', 'Given, and not in the contract:', ...Object.entries(unstated).map(([id, names]) => `  ${id}: ${names.join(', ')}`),
    '',
  ].join('\n');
}
