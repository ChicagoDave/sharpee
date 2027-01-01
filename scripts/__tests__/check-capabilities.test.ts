/**
 * check-capabilities.test.ts — the finish line of the ADR-423 build reports
 * what it is there to report: a row with no card, a card that fails, and a
 * card that claims nothing.
 *
 * Public interface: none (run by `pnpm test:scripts`).
 * Owner context: repository tooling for the ADR-423 build.
 */
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dueThrough, judge, readList } from '../check-capabilities.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const row = (id: string, by: string, shown: string, part = '1'): string => `| ${id} | A thing to do | ${part} | ${by} | ${shown} |`;
const PLAN = '### Phase 4: Names\n- **Status**: DONE (2027-01-02)\n### Phase 5: Clauses\n- **Status**: CURRENT (since 2027-01-02)\n### Phase 6: Actions\n- **Status**: PENDING\n';

describe('which rows are due', () => {
  const rows = readList([row('L1', '4.5.0', 'x'), row('C1', 'Phase 4', 'x'), row('C8', 'Phase 5', 'x'), row('C9', 'Phase 6', 'x'), row('G54', 'Phases 5 and 6', 'x'), row('G6', "waits for David's ruling", 'x', '2')].join('\n'));

  it('takes 4.5.0 and each phase done or under way, and no other', () => {
    const { failed, waiting } = judge(rows, dueThrough(PLAN), { cards: new Map(), tests: new Map() });
    expect(failed.map((one) => one.id)).toEqual(['L1', 'C1', 'C8']);
    expect(waiting).toEqual(['C9', 'G54', 'G6']);
  });

  it('refuses a list with one name on two rows', () => {
    expect(() => readList(`${row('L1', '4.5.0', 'x')}\n${row('L1', '4.5.0', 'x')}`)).toThrow('two rows are named L1');
  });
});

describe('a row shown by a package test', () => {
  const rows = readList([row('L1', '4.5.0', 'test `packages/a/tests/a.test.ts`: `it holds`.'), row('L2', '4.5.0', 'test `packages/a/tests/a.test.ts`: `` `x` is read ``.'), row('L3', '4.5.0', 'test `packages/a/tests/a.test.ts`: `it is gone`.')].join('\n'));

  it('passes with its test, and is reported when the test fails or is not there', () => {
    const tests = new Map([['packages/a/tests/a.test.ts\nit holds', true], ['packages/a/tests/a.test.ts\n`x` is read', false]]);
    const { passed, failed } = judge(rows, new Set(), { cards: new Map(), tests });
    expect(passed).toEqual(['L1']);
    expect(failed).toEqual([
      { id: 'L2', why: "the test '`x` is read' of packages/a/tests/a.test.ts fails" },
      { id: 'L3', why: "the test 'it is gone' of packages/a/tests/a.test.ts was not found" },
    ]);
  });
});

describe('the check, on a story that is played', () => {
  const scratch = mkdtempSync(join(tmpdir(), 'check-capabilities-'));
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const list = join(scratch, 'list.md');
  const plan = join(scratch, 'plan.md');
  const tree = join(scratch, 'stories/scullery/scullery.tests');
  let segment: string;
  let whole: { cards: { id: string; type: string; skip?: boolean; assertions?: Record<string, unknown> }[] };
  let card: string;
  let words: string;

  /** Run the check on the scratch story with one row, after changing its card. */
  const check = (shown: string, change: (one: (typeof whole)['cards'][number]) => void = () => {}): { status: number | null; stdout: string } => {
    const copy = structuredClone(whole);
    change(copy.cards.find((one) => one.id === card)!);
    writeFileSync(segment, `${JSON.stringify(copy, null, 2)}\n`);
    writeFileSync(list, row('L1', '4.5.0', shown));
    return spawnSync('node', [join(REPO, 'scripts/check-capabilities.mjs'), '--list', list, '--plan', plan, '--stories', join(scratch, 'stories')], { cwd: REPO, encoding: 'utf8' });
  };

  beforeAll(() => {
    cpSync(join(REPO, 'test-stories/scullery'), join(scratch, 'stories/scullery'), { recursive: true });
    writeFileSync(plan, PLAN);
    for (const name of readdirSync(tree).filter((one) => one !== 'manifest.json')) {
      const read = JSON.parse(readFileSync(join(tree, name), 'utf8')) as typeof whole;
      const found = read.cards.find((one) => one.type === 'turn' && Array.isArray(one.assertions?.contains));
      if (!found) continue;
      segment = join(tree, name);
      whole = read;
      card = found.id;
      words = (found.assertions!.contains as string[])[0];
    }
  });

  it('passes a row whose card claims its words and passes', () => {
    const done = check(`card \`${card}\` of \`scullery\`: \`${words}\`.`);
    expect(done.stdout).toContain('1 rows pass, 0 fail');
    expect(done.status).toBe(0);
  }, 60_000);

  it('reports a row with no card', () => {
    const done = check('to be written');
    expect(done.stdout).toContain('L1: it names no card and no test');
    expect(done.status).toBe(1);
  }, 60_000);

  it('reports a card that fails', () => {
    const done = check(`card \`${card}\` of \`scullery\`: \`a brass band\`.`, (one) => { one.assertions = { contains: ['a brass band'] }; });
    expect(done.stdout).toContain(`L1: card ${card} of scullery fails`);
    expect(done.status).toBe(1);
  }, 60_000);

  it('reports a card that claims nothing', () => {
    const done = check(`card \`${card}\` of \`scullery\`: \`${words}\`.`, (one) => { delete one.assertions; delete (one as { type?: string }).type; Object.assign(one, { skip: true, type: 'turn' }); }); // a tree's keys stand in order
    expect(done.stdout).toContain(`L1: card ${card} of scullery claims nothing`);
    expect(done.status).toBe(1);
  }, 60_000);

  it('reports a card that claims something else', () => {
    const done = check(`card \`${card}\` of \`scullery\`: \`a brass band\`.`);
    expect(done.stdout).toContain(`L1: card ${card} of scullery does not claim 'a brass band'`);
    expect(done.status).toBe(1);
  }, 60_000);
});
