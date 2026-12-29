/**
 * lamp-loft.mjs — what the checker's tests share: scratch copies of the
 * committed `lamp-loft` story, each with one defect put in.
 * Public interface: HERE, SMALL, run, withCopy, rulesOf.
 *
 * Run: node --test docs/work/chord-elegance/tools/*.test.mjs
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkStory } from './check-story.mjs';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SMALL = { rooms: 2, people: 1, objects: 1, puzzles: 1 };
export const run = (tool, ...args) => spawnSync('node', [path.join(HERE, tool), ...args], { encoding: 'utf8' });

/** Copy the fixture, let `change` edit files in the copy, and hand the copy to `use`. */
export function withCopy(change, use) {
  const root = mkdtempSync(path.join(tmpdir(), 'elegance-test-'));
  const dir = path.join(root, 'lamp-loft');
  try {
    cpSync(path.join(HERE, 'fixtures/lamp-loft'), dir, { recursive: true });
    change({
      dir,
      edit(suffix, from, to) {
        const at = path.join(dir, `lamp-loft${suffix}`);
        const text = readFileSync(at, 'utf8');
        assert.ok(text.includes(from), `the fixture holds '${from}'`);
        writeFileSync(at, text.replace(from, to));
      },
      tree: () => run('write-tree.mjs', dir),
    });
    return use(dir);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

export const rulesOf = (dir, thresholds = SMALL) => [...new Set(checkStory(dir, thresholds).problems.map((one) => one.rule))];
