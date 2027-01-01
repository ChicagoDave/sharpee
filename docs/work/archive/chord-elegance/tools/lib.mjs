/**
 * lib.mjs — what the elegance-test tools share: where a corpus story's files
 * are, how `./sharpee` is run, and how a play script and a friction log are read.
 *
 * Public interface: REPO, CORPUS, KINDS, storyFiles, sharpee, sha, compileIr,
 * treeId, readPlay, readFriction, knownFailures, storySource,
 * storyIdsOfBatch.
 * Owner context: docs/work/chord-elegance (test material; no package uses it).
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** The repository root. */
export const REPO = path.resolve(HERE, '../../../../..');
/** The directory holding one directory per story. */
export const CORPUS = path.resolve(HERE, '../corpus');
/** Every kind a friction entry may carry. `read-well` is praise, not friction. */
export const KINDS = [
  'wrong-silently', 'platform-defect', 'cannot-be-said', 'diagnostic-misled',
  'said-awkwardly', 'two-ways', 'read-well',
];

/**
 * The paths of one story's files. The directory's name is the story's id.
 * @param {string} dir the story's directory
 */
export function storyFiles(dir) {
  const root = path.resolve(dir);
  const id = path.basename(root);
  const at = (suffix) => path.join(root, id + suffix);
  return {
    id, root, story: at('.story'), tests: at('.tests'), intent: at('.intent.md'), play: at('.play'),
    puzzles: at('.puzzles.json'), friction: at('.friction.md'), compiles: at('.compiles.log'),
    last: path.join(root, '.last-compiled.txt'),
  };
}

/**
 * Run the in-repo author CLI.
 * @param {string[]} args its arguments
 * @param {number} [seconds] time limit
 * @returns {{status: number|null, stdout: string, stderr: string, timedOut: boolean}}
 */
export function sharpee(args, seconds = 180) {
  const run = spawnSync(path.join(REPO, 'sharpee'), args, {
    cwd: REPO, encoding: 'utf8', timeout: seconds * 1000, maxBuffer: 512 * 1024 * 1024,
  });
  return {
    status: run.status, stdout: run.stdout ?? '', stderr: run.stderr ?? '',
    timedOut: run.error?.code === 'ETIMEDOUT',
  };
}

/**
 * A story's whole source: the `.story` file, then each `.chord` file beside
 * it in name order, each under a line naming it.
 * @param {string} dir the story's directory
 * @returns {{name: string, text: string}[]}
 */
export function storySource(dir) {
  const { root, id } = storyFiles(dir);
  const parts = readdirSync(root, { recursive: true }).map(String).filter((one) => one.endsWith('.chord')).sort();
  return [`${id}.story`, ...parts].map((name) => ({ name, text: readFileSync(path.join(root, name), 'utf8') }));
}

/** SHA-256 of a file's text, first 16 characters. */
export const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 16);

/**
 * Compile a story and return its Story IR, or null when it does not load.
 * @param {string} storyFile path to the `.story` file
 */
export function compileIr(storyFile) {
  const dir = mkdtempSync(path.join(tmpdir(), 'elegance-'));
  try {
    const out = path.join(dir, 'ir.json');
    const run = sharpee(['compose', storyFile, '-o', out]);
    if (run.status !== 0 || !existsSync(out)) return { ir: null, message: run.stderr.trim() };
    return { ir: JSON.parse(readFileSync(out, 'utf8')), message: '' };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * The tree's eight-character id for a name used in a play script. A tree takes
 * no other spelling, so names stay in the script and the puzzle manifest.
 * @param {string} name a card's, branch's or continuation's name
 */
export function treeId(name) {
  const digest = createHash('sha256').update(name).digest('hex');
  return BigInt(`0x${digest}`).toString(36).slice(0, 8);
}

/**
 * Read a play script: the plain form a writer types a test tree in.
 *
 *   opening                     the first card
 *   > take lamp #lamp-taken     a turn; `#name` (optional) names its card
 *     + text                    the output contains this
 *     - text                    the output does not contain this
 *     = the lamp is lit         a Chord state that holds after the turn
 *     ! dawn-breaks             the ending this turn reaches
 *   branch wrong key            a line that forks off the card just above
 *   end branch
 *
 * Blank lines and lines starting `##` are skipped. A card that claims nothing
 * is played and not judged.
 * @param {string} text the script
 * @returns {{cards: object[], names: Map<string, string>}} cards in the tree
 *   document's shape, and the script's name for each tree id
 * @throws {Error} naming the line that cannot be read
 */
export function readPlay(text) {
  const main = [];
  const stack = [{ name: 'm', cards: main, count: 0 }];
  let card = null;
  const names = new Set();
  const byId = new Map();
  const slugs = new Set();
  const top = () => stack[stack.length - 1];
  const add = (made, name) => {
    const id = name ?? `${top().name}-${++top().count}`;
    if (names.has(id)) throw new Error(`two cards are named '${id}'`);
    names.add(id);
    card = { id: treeId(id), ...made };
    byId.set(card.id, id);
    top().cards.push(card);
  };
  const claim = (key, value) => {
    if (!card) throw new Error('a claim has no card above it');
    card.assertions ??= {};
    (card.assertions[key] ??= []).push(value);
  };
  text.split('\n').forEach((raw, index) => {
    const line = raw.trim();
    try {
      if (line === '' || line.startsWith('##')) return;
      if (line === 'opening') return add({ type: 'opening' }, 'opening');
      if (line === 'end branch') {
        if (stack.length === 1) throw new Error('`end branch` with no branch open');
        if (top().cards.length === 0) throw new Error('the branch has no turns');
        card = stack.pop().from;
        return;
      }
      if (line.startsWith('branch ')) {
        if (!card) throw new Error('a branch has no card above it');
        if (card.type === 'opening') throw new Error('a branch cannot fork from the opening: put a turn such as `> look` first');
        const slug = line.slice(7).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
        if (slugs.has(slug)) throw new Error(`two branches are named '${slug}'`);
        slugs.add(slug);
        const branch = { id: treeId(`branch ${slug}`), cards: [] };
        (card.branches ??= []).push(branch);
        stack.push({ name: slug, cards: branch.cards, count: 0, from: card });
        card = null;
        return;
      }
      const mark = line[0];
      const rest = line.slice(1).trim();
      if (mark === '>') {
        const named = rest.match(/^(.*?)\s+#([a-z0-9-]+)$/);
        return add({ type: 'turn', command: named ? named[1] : rest }, named?.[2]);
      }
      if (mark === '+') return claim('contains', rest);
      if (mark === '-') return claim('notContains', rest);
      if (mark === '=') return claim('states', rest);
      if (mark === '!') {
        if (!card) throw new Error('an ending has no card above it');
        card.ending = rest;
        return;
      }
      throw new Error(`cannot read '${line}'`);
    } catch (error) {
      throw new Error(`play script line ${index + 1}: ${error.message}`);
    }
  });
  if (stack.length > 1) throw new Error(`play script: branch '${top().name}' has no 'end branch'`);
  const settle = (cards) => cards.forEach((one, index) => {
    if (!one.assertions && !one.ending) one.skip = true;
    if (one.branches && index < cards.length - 1) one.continuation = treeId(`after ${one.id}`);
    one.branches?.forEach((branch) => settle(branch.cards));
  });
  settle(main);
  return { cards: main, names: byId };
}

/**
 * Read a friction log. Each entry is a `### F<n> — <title>` heading, then
 * `- Field: value` lines; a field's value may run on into fenced code.
 * @param {string} text the log
 * @returns {{id: string, title: string, fields: Record<string, string>, line: number}[]}
 */
export function readFriction(text) {
  const entries = [];
  let entry = null;
  let field = null;
  let fenced = false;
  text.split('\n').forEach((line, index) => {
    if (line.trim().startsWith('```')) fenced = !fenced;
    const head = !fenced && line.match(/^### (F\d+)\s*[—:-]+\s*(.+)$/);
    if (head) {
      entry = { id: head[1], title: head[2].trim(), fields: {}, line: index + 1 };
      entries.push(entry);
      field = null;
      return;
    }
    if (!fenced && /^#{1,3} /.test(line)) { entry = null; return; }
    if (!entry) return;
    const start = !fenced && line.match(/^- ([A-Z][A-Za-z ]+):\s*(.*)$/);
    if (start) {
      field = start[1].toLowerCase();
      entry.fields[field] = start[2];
    } else if (field) {
      entry.fields[field] += `\n${line}`;
    }
  });
  for (const one of entries) for (const key of Object.keys(one.fields)) one.fields[key] = one.fields[key].trim();
  return entries;
}

/** The ids (`K1`, `K2`, …) of the failures listed in confirmed-failures.md. */
export function knownFailures() {
  const text = readFileSync(path.resolve(HERE, '../confirmed-failures.md'), 'utf8');
  return new Set([...text.matchAll(/^\| (K\d+)\b/gm)].map((match) => match[1]));
}

/**
 * The story ids the ledger lists for a batch.
 * @param {string} batch `pilot`, `a` to `e`, or `all`
 */
export function storyIdsOfBatch(batch) {
  const ledger = readFileSync(path.resolve(HERE, '../ledger.md'), 'utf8');
  return ledger.split('\n')
    .map((line) => line.split('|').map((cell) => cell.trim()))
    .filter((cells) => /^e\d{3}-/.test(cells[1] ?? '') && (batch === 'all' || cells[3] === batch))
    .map((cells) => ({ id: cells[1], batch: cells[3], status: cells[4] }));
}
