/**
 * suite-setup.ts: added to a package's own test run by suite-config.ts, it
 * writes down what values reach each of the English package's messages while
 * that package's tests run. The tests, and the packages, are unchanged.
 *
 * Two places are watched: the English package's render methods (suites that
 * run the engine), and the events an action makes (stdlib's own suite, which
 * runs the real actions and stops short of printing).
 * Reads CENSUS_OUT and CENSUS_RUN. Writes one JSON file for each test file.
 * Owner context: docs/work/language-tab/census (ADR-422 Phase 1; not shipped).
 */
import { afterAll } from 'vitest';
import { randomUUID } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import { createActionContext } from '@sharpee/stdlib';

type Bag = Record<string, unknown>;
interface Entry { count: number; routes: Record<string, number>; params: Record<string, Record<string, number>>; sets: Record<string, number>; samples: Record<string, string> }
const seen = new Map<string, Entry>();
const own = new Set(new EnglishLanguageProvider().getAllMessages().keys());

function sortOf(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'object') return typeof (value as Bag).kind === 'string' ? `phrase:${String((value as Bag).kind)}` : 'object';
  return typeof value;
}

function note(id: string, route: string, params: Bag | undefined): void {
  if (!own.has(id)) return;
  const entry = seen.get(id) ?? { count: 0, routes: {}, params: {}, sets: {}, samples: {} };
  seen.set(id, entry);
  entry.count++;
  entry.routes[route] = (entry.routes[route] ?? 0) + 1;
  const names = Object.keys(params ?? {}).sort();
  entry.sets[names.join(',')] = (entry.sets[names.join(',')] ?? 0) + 1;
  for (const name of names) {
    const sorts = (entry.params[name] ??= {});
    const sort = sortOf((params as Bag)[name]);
    sorts[sort] = (sorts[sort] ?? 0) + 1;
    if (/^(string|number)$/.test(sort)) entry.samples[name] ??= String((params as Bag)[name]).slice(0, 60);
  }
}

if (process.env.CENSUS_WATCH === 'events') {
  const nowhere = { getLocation: () => 'x', getEntity: () => ({ id: 'x' }) };
  const make = createActionContext as unknown as (...args: unknown[]) => object;
  const proto = Object.getPrototypeOf(make(nowhere, { id: 'p' }, {}, {}, {}, {})) as { event: (type: string, data: Bag, at?: unknown) => unknown };
  const { event } = proto;
  proto.event = function (type, data, at) {
    const id = data?.messageId;
    if (typeof id === 'string') note(id, 'event', (data.params ?? data) as Bag);
    return event.call(this, type, data, at);
  };
} else {
  const proto = EnglishLanguageProvider.prototype;
  const { getMessage, renderMessage } = proto;
  proto.getMessage = function (id, params) { note(id, 'string', params); return getMessage.call(this, id, params); };
  proto.renderMessage = function (id, params, ctx) { note(id, 'phrase', params); return renderMessage.call(this, id, params, ctx); };
}

afterAll(() => {
  if (seen.size === 0 || !process.env.CENSUS_OUT) return;
  const run = process.env.CENSUS_RUN ?? 'suite';
  writeFileSync(join(process.env.CENSUS_OUT, `${run}-${randomUUID()}.json`), JSON.stringify({ run, messages: Object.fromEntries(seen) }));
});
