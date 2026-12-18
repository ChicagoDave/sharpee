/**
 * completion-server.test.ts — the completion service as it runs (ADR-415 D8,
 * its Test requirements; David's rulings D-25 to D-28 of 2026-12-18).
 *
 * The bundle is built with the bridge's own build.mjs, the real process is
 * started under Node, and every assertion is on a line it wrote. The story is
 * `test-stories/stationer/` with its three imported files, read from disk.
 *
 * STUB JUSTIFICATION (rule 13a): none. The bundle, Node, the compiler inside
 * the bundle and the story are the real ones.
 *
 * Public interface: test suite only.
 * Owner context: tools/ide — the editor bridge.
 */

import { execFileSync, spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { complete } from '@chord/completion.js';
import { CHORD_LANGUAGE_VERSION } from '@chord/version.js';
import type { CompleteAnswered, CompleteRequest, CompleteResponse, CompletionReady, CompletionRefusal } from '../src/completion-protocol.js';

const BRIDGE = resolve(__dirname, '..');
const STATIONER = resolve(BRIDGE, '../../../test-stories/stationer');
const read = (file: string): string => readFileSync(resolve(STATIONER, file), 'utf8');

const IMPORTS = {
  'back-shelf.chord': read('back-shelf.chord'),
  'stockroom/ledger.chord': read('stockroom/ledger.chord'),
  '../stationer-outside.chord': read('../stationer-outside.chord'),
};

/** The story with a half-typed `phrase ti` line added to the lamp's clause, and where its caret is. */
const TYPED = (() => {
  const before = '    emit shop-bell-rung\n';
  const story = read('stationer.story');
  const at = story.indexOf(before) + before.length;
  const text = story.slice(0, at) + '    phrase ti\n' + story.slice(at);
  return { text, line: text.slice(0, at).split('\n').length, column: '    phrase ti'.length + 1 };
})();

/** The running service: its lines as they arrive, and a way to write to it. */
class Service {
  private readonly process: ChildProcessWithoutNullStreams;
  private readonly arrived: string[] = [];
  private readonly waiting: Array<(line: string) => void> = [];

  constructor() {
    this.process = spawn(process.execPath, [resolve(BRIDGE, 'dist/completion-server.js')]);
    createInterface({ input: this.process.stdout }).on('line', (line) => {
      const next = this.waiting.shift();
      if (next) next(line);
      else this.arrived.push(line);
    });
  }

  /** The next line the service writes. */
  line(): Promise<string> {
    const have = this.arrived.shift();
    return have !== undefined ? Promise.resolve(have) : new Promise((take) => this.waiting.push(take));
  }

  /** Writes one line as it is. */
  write(line: string): void {
    this.process.stdin.write(line + '\n');
  }

  /** Sends a request and reads the service's next line as its response. */
  async ask(request: CompleteRequest): Promise<CompleteResponse> {
    this.write(JSON.stringify(request));
    return JSON.parse(await this.line());
  }

  stop(): void {
    this.process.stdin.end();
    this.process.kill();
  }
}

const isAnswer = (response: CompleteResponse): response is CompleteAnswered => 'op' in response;
const isRefusal = (response: CompleteResponse): response is CompletionRefusal => 'error' in response;

let service: Service;
let ready: CompletionReady;

beforeAll(async () => {
  execFileSync(process.execPath, [resolve(BRIDGE, 'build.mjs')], { cwd: BRIDGE, stdio: 'pipe' });
  service = new Service();
  ready = JSON.parse(await service.line());
});

afterAll(() => service.stop());

describe('the completion service', () => {
  it('writes a first line that says which Chord it has', () => {
    expect(ready).toEqual({ ready: true, service: 'completion', chord: CHORD_LANGUAGE_VERSION });
  });

  it('answers a caret after a half-typed name with the compiler\'s own answer, under the request\'s id', async () => {
    const response = await service.ask({ id: 7, op: 'complete', story: TYPED.text, imports: IMPORTS, line: TYPED.line, column: TYPED.column });

    expect(isAnswer(response)).toBe(true);
    if (!isAnswer(response)) return;
    const { id, op, ms, ...answer } = response;
    expect(id).toBe(7);
    expect(op).toBe('complete');
    expect(ms).toBeGreaterThanOrEqual(0);
    // The same answer the compiler gives when asked directly, from source.
    expect(answer).toEqual(complete({ story: TYPED.text, imports: IMPORTS, line: TYPED.line, column: TYPED.column }));
    // And what that answer is, so the two cannot be wrong together.
    expect(answer.quiet).toBe(false);
    expect(answer.replace).toEqual({ line: TYPED.line, column: 12, endColumn: 14 });
    expect(answer.entries).toHaveLength(38);
    expect(answer.entries.find((entry) => entry.insert === 'till-bell')).toEqual({
      insert: 'till-bell', label: 'till-bell', detail: 'The till bell rings.', then: { kind: 'none' },
    });
    // Written in an imported file, which only the request's `imports` could have supplied.
    expect(answer.entries.find((entry) => entry.insert === 'shelf-smell')?.detail).toBe('the smell of glue');
  });

  it('answers a caret in an imported file', async () => {
    const shelf = IMPORTS['back-shelf.chord'];
    const lineText = '    phrase dusty-label';
    const line = shelf.slice(0, shelf.indexOf(lineText)).split('\n').length;
    const response = await service.ask({
      id: 8, op: 'complete', story: read('stationer.story'), imports: IMPORTS, file: 'back-shelf.chord', line, column: lineText.length + 1,
    });

    expect(isAnswer(response) && response.replace).toEqual({ line, column: 12, endColumn: 23 });
    expect(isAnswer(response) && response.entries.some((entry) => entry.insert === 'till-bell')).toBe(true);
  });

  it('is quiet in a description, with no entries and nothing to replace', async () => {
    const story = read('stationer.story');
    const lineText = '  A shop that smells of new paper.';
    const line = story.slice(0, story.indexOf(lineText)).split('\n').length;
    const response = await service.ask({ id: 9, op: 'complete', story, imports: IMPORTS, line, column: 12 });

    expect(isAnswer(response)).toBe(true);
    if (!isAnswer(response)) return;
    const { ms: _ms, ...rest } = response;
    expect(rest).toEqual({ id: 9, op: 'complete', quiet: true, entries: [] });
  });

  it('reads and writes text outside ASCII as it is', async () => {
    const text = 'Café \u{1F600} crème — “ting”.';
    const story = TYPED.text.replace('    The till bell rings.', `    ${text}`);
    expect(story).not.toBe(TYPED.text);
    const response = await service.ask({ id: 10, op: 'complete', story, imports: IMPORTS, line: TYPED.line, column: TYPED.column });

    expect(isAnswer(response) && response.entries.find((entry) => entry.label === 'till-bell')?.detail).toBe(text);
  });

  it('answers after an open `{` with entries that write the `}` too', async () => {
    const story = read('stationer.story');
    const lineText = '  A shop that smells of new paper.';
    const line = story.slice(0, story.indexOf(lineText)).split('\n').length;
    const response = await service.ask({
      id: 11, op: 'complete', story: story.replace(lineText, `${lineText} {`), imports: IMPORTS, line, column: lineText.length + 3,
    });

    expect(isAnswer(response) && response.replace).toEqual({ line, column: lineText.length + 3, endColumn: lineText.length + 3 });
    expect(isAnswer(response) && response.entries.find((entry) => entry.label === 'till-bell')?.insert).toBe('till-bell}');
  });

  it('refuses what it cannot answer, with the request\'s id, and carries on', async () => {
    service.write('this is not JSON');
    const notJson: CompleteResponse = JSON.parse(await service.line());
    expect(isRefusal(notJson) && notJson.id).toBe(-1);

    service.write(JSON.stringify({ id: 20, op: 'help', keys: [] }));
    expect(JSON.parse(await service.line())).toEqual({ id: 20, error: 'the completion service has no "help" request' });

    service.write(JSON.stringify({ id: 21, op: 'complete', line: 1, column: 1 }));
    const noStory: CompleteResponse = JSON.parse(await service.line());
    expect(isRefusal(noStory) && noStory.id).toBe(21);
    expect(isRefusal(noStory) && noStory.error).toContain('needs story');

    // The compiler's own refusals come back in its words.
    expect(await service.ask({ id: 22, op: 'complete', story: 'story\n', line: 9, column: 1 }))
      .toEqual({ id: 22, error: 'complete: line 9 is not in the story file' });
    expect(await service.ask({ id: 23, op: 'complete', story: 'story\n', file: 'gone.chord', line: 1, column: 1 }))
      .toEqual({ id: 23, error: 'complete: the caret is in "gone.chord", which is not among the imports given' });

    const after = await service.ask({ id: 24, op: 'complete', story: TYPED.text, imports: IMPORTS, line: TYPED.line, column: TYPED.column });
    expect(isAnswer(after) && after.id).toBe(24);
    expect(isAnswer(after) && after.quiet).toBe(false);
  });

  it('answers requests in the order they were sent, each under its own id', async () => {
    const ids = [31, 32, 33, 34];
    for (const id of ids) {
      service.write(JSON.stringify({ id, op: 'complete', story: TYPED.text, imports: IMPORTS, line: TYPED.line, column: TYPED.column }));
    }
    const answered: number[] = [];
    for (const _ of ids) answered.push((JSON.parse(await service.line()) as CompleteResponse).id);

    expect(answered).toEqual(ids);
  });

  it('answers on the stationer story well inside the time between two keystrokes', async () => {
    const request = { op: 'complete' as const, story: TYPED.text, imports: IMPORTS, line: TYPED.line, column: TYPED.column };
    const roundTrips: number[] = [];
    const compiles: number[] = [];
    for (let id = 100; id < 150; id++) {
      const started = performance.now();
      const response = await service.ask({ id, ...request });
      roundTrips.push(performance.now() - started);
      if (isAnswer(response)) compiles.push(response.ms);
    }
    const middle = (times: number[]): number => [...times].sort((a, b) => a - b)[Math.floor(times.length / 2)];
    const slowest = (times: number[]): number => Math.max(...times);
    const bytes = JSON.stringify({ id: 100, ...request }).length;
    console.log(
      `completion on stationer (${TYPED.text.split('\n').length} lines, request ${bytes} bytes), 50 asks: `
      + `request to answer median ${middle(roundTrips).toFixed(1)} ms, slowest ${slowest(roundTrips).toFixed(1)} ms; `
      + `inside the compiler median ${middle(compiles).toFixed(1)} ms, slowest ${slowest(compiles).toFixed(1)} ms`,
    );

    expect(compiles).toHaveLength(50);
    // A fast typist leaves about 100 ms between keys.
    expect(middle(roundTrips)).toBeLessThan(100);
  });
});
