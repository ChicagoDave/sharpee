/**
 * aliases.test.ts — the alias-catalog derivation's contracts.
 *
 * Covers: row extraction from the curated map's source (real file and a
 * fabricated one), the derived module's shape (table order kept, one group
 * comment per run of rows, names only), the freshness gate against the real
 * committed catalog, and the gate's failure when a row is added to the map
 * without regenerating.
 */
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { findRepoRoot } from '../repo';
import {
  AliasesCommand,
  ALIAS_CATALOG_PATH,
  ALIAS_MAP_PATH,
  CHORD_CONTRACT_PATH,
  checkAliasCatalogModule,
  checkContractTableModule,
  generateAliasCatalogModule,
  readAliasMap,
  runAliasesStep,
  runContractTableStep,
} from './aliases';

const roots: string[] = [];
afterEach(() => {
  for (const r of roots.splice(0)) rmSync(r, { recursive: true, force: true });
});

/** A fabricated root whose alias map holds `rows` plus enough filler to clear the extraction floor. */
function fabricatedRoot(rows: Array<[string, string]>): string {
  const root = mkdtempSync(join(tmpdir(), 'repokit-aliases-'));
  roots.push(root);
  const filler: string[] = [];
  for (let i = 0; i < 500; i++) filler.push(`  'filler-row-${i}': 'if.action.filler.row_${i}',`);
  const body = [
    '/** fabricated map */',
    'export const MESSAGE_ALIAS_TO_ACTION_ID: Readonly<Record<string, string>> = {',
    ...rows.map(([alias, id]) => `  '${alias}': '${id}',`),
    '  // if.action.filler',
    ...filler,
    '};',
    '',
  ].join('\n');
  const mapPath = join(root, ALIAS_MAP_PATH);
  mkdirSync(dirname(mapPath), { recursive: true });
  writeFileSync(mapPath, body);
  mkdirSync(dirname(join(root, ALIAS_CATALOG_PATH)), { recursive: true });
  return root;
}

describe('readAliasMap — rows from the curated map source', () => {
  it('reads the real map and finds a known row', () => {
    const rows = readAliasMap(findRepoRoot());
    expect(rows.length).toBeGreaterThan(700);
    expect(rows).toContainEqual({ alias: 'taking-fixed-in-place', id: 'if.action.taking.fixed_in_place' });
  });

  it('keeps the table order and skips comment lines', () => {
    const root = fabricatedRoot([
      ['taking-taken', 'if.action.taking.taken'],
      ['taking-no-target', 'if.action.taking.no_target'],
      ['going-departs', 'if.action.going.departs'],
    ]);
    const rows = readAliasMap(root);
    expect(rows.slice(0, 3).map((r) => r.alias)).toEqual(['taking-taken', 'taking-no-target', 'going-departs']);
  });

  it('reads a message that is no action\'s, and groups it by the first words of its id', () => {
    const root = fabricatedRoot([
      ['sound-taking-presence-only', 'sound.heard.if.action.taking.presence-only'],
      ['parser-missing-object-no-verb', 'parser.error.missingObject.noVerb'],
      ['save-completed', 'platform.save_completed'],
    ]);
    expect(readAliasMap(root).slice(0, 3).map((r) => r.id)).toEqual([
      'sound.heard.if.action.taking.presence-only', 'parser.error.missingObject.noVerb', 'platform.save_completed',
    ]);
    const { source, groups } = generateAliasCatalogModule(root);
    expect(source).toContain("  // sound.heard\n  'sound-taking-presence-only',\n  // parser.error\n  'parser-missing-object-no-verb',\n  // platform\n  'save-completed',\n");
    expect(groups).toBe(4);
  });

  it('refuses an alias listed twice', () => {
    const root = fabricatedRoot([
      ['taking-taken', 'if.action.taking.taken'],
      ['taking-taken', 'if.action.taking.taken_again'],
    ]);
    expect(() => readAliasMap(root)).toThrow('lists `taking-taken` twice');
  });
});

describe('generateAliasCatalogModule — the names-only set', () => {
  it('emits one group comment per run of rows and no dotted ids', () => {
    const root = fabricatedRoot([
      ['taking-taken', 'if.action.taking.taken'],
      ['taking-no-target', 'if.action.taking.no_target'],
      ['going-departs', 'if.action.going.departs'],
    ]);
    const { source, aliases, groups } = generateAliasCatalogModule(root);
    const lines = source.split('\n');
    const start = lines.indexOf('export const MESSAGE_OVERRIDE_ALIASES: ReadonlySet<string> = new Set([');
    expect(start).toBeGreaterThan(0);
    expect(lines.slice(start + 1, start + 7)).toEqual([
      '  // if.action.taking',
      "  'taking-taken',",
      "  'taking-no-target',",
      '  // if.action.going',
      "  'going-departs',",
      '  // if.action.filler',
    ]);
    expect(source).not.toContain('if.action.taking.taken');
    expect(aliases).toBe(503);
    expect(groups).toBe(3);
    expect(source).toContain('503 aliases in 3 groups');
  });
});

describe('checkAliasCatalogModule — the freshness gate', () => {
  it('passes against the real committed catalog', () => {
    expect(checkAliasCatalogModule(findRepoRoot())).toBe(true);
  });

  it('fails when a row is added to the map without regenerating', () => {
    const root = fabricatedRoot([['taking-taken', 'if.action.taking.taken']]);
    runAliasesStep(root, true);
    expect(checkAliasCatalogModule(root)).toBe(true);
    const mapPath = join(root, ALIAS_MAP_PATH);
    const withRow = readAliasMap(root);
    writeFileSync(
      mapPath,
      [
        'export const MESSAGE_ALIAS_TO_ACTION_ID: Readonly<Record<string, string>> = {',
        ...withRow.map((r) => `  '${r.alias}': '${r.id}',`),
        "  'taking-new-row': 'if.action.taking.new_row',",
        '};',
        '',
      ].join('\n'),
    );
    expect(checkAliasCatalogModule(root)).toBe(false);
    runAliasesStep(root, true);
    expect(checkAliasCatalogModule(root)).toBe(true);
  });

  it('fails when the catalog has never been written', () => {
    const root = fabricatedRoot([['taking-taken', 'if.action.taking.taken']]);
    expect(checkAliasCatalogModule(root)).toBe(false);
  });
});

describe('the contract table — the English package, copied for the compiler (ADR-422 AC-26)', () => {
  /** The real sources the table is made from, copied so that one can be changed. */
  function copiedRoot(): string {
    const from = findRepoRoot();
    const root = mkdtempSync(join(tmpdir(), 'repokit-contract-'));
    roots.push(root);
    for (const path of [ALIAS_MAP_PATH, 'packages/lang-en-us/src', 'packages/if-domain/dist', 'packages/text-blocks/dist', 'packages/text-blocks/package.json', CHORD_CONTRACT_PATH]) {
      cpSync(join(from, path), join(root, path), { recursive: true });
    }
    // if-domain's build finds text-blocks as an installed package.
    mkdirSync(join(root, 'node_modules/@sharpee'), { recursive: true });
    symlinkSync(join(root, 'packages/text-blocks'), join(root, 'node_modules/@sharpee/text-blocks'));
    return root;
  }
  const change = (root: string, path: string, from: string, to: string) => {
    const file = join(root, path);
    const text = readFileSync(file, 'utf8');
    expect(text.split(from)).toHaveLength(2);
    writeFileSync(file, text.replace(from, to));
  };

  it('matches the package as committed', () => {
    expect(checkContractTableModule(findRepoRoot())).toBe(true);
  });

  it('is behind when a mark changes in the package, and matches again once regenerated', () => {
    const root = copiedRoot();
    expect(checkContractTableModule(root)).toBe(true);
    change(root, 'packages/lang-en-us/src/message-contract.ts', "'if.action.taking.taken': { item: 'noun optional' }", "'if.action.taking.taken': { item: 'noun required' }");
    expect(checkContractTableModule(root)).toBe(false);

    runContractTableStep(root, true);

    expect(readFileSync(join(root, CHORD_CONTRACT_PATH), 'utf8')).toContain("'taking-taken': { item: 'noun required' }");
    expect(checkContractTableModule(root)).toBe(true);
  });

  it('is behind when the table itself is edited by hand', () => {
    const root = copiedRoot();
    change(root, CHORD_CONTRACT_PATH, "'taking-taken': { item: 'noun optional' }", "'taking-taken': {}");
    expect(checkContractTableModule(root)).toBe(false);
  });

  it('refuses a text that uses a variable its line does not mark', () => {
    const root = copiedRoot();
    change(root, 'packages/lang-en-us/src/actions/taking.ts', "'taken': \"Taken.\"", "'taken': \"You take {the lamp}.\"");
    expect(() => checkContractTableModule(root)).toThrow('uses {lamp} and does not mark it');
  });

  it('refuses a text that is not a plain string, and a message with no text', () => {
    const joined = copiedRoot();
    change(joined, 'packages/lang-en-us/src/actions/taking.ts', "'taken': \"Taken.\"", "'taken': \"Tak\" + \"en.\"");
    expect(() => checkContractTableModule(joined)).toThrow('`if.action.taking.taken` as a plain string');
    const missing = copiedRoot();
    change(missing, 'packages/lang-en-us/src/actions/taking.ts', "    'taken': \"Taken.\",\n", '');
    expect(() => checkContractTableModule(missing)).toThrow('no text in packages/lang-en-us/src for if.action.taking.taken');
  });

  it('is what the command checks and writes', () => {
    const root = copiedRoot();
    const said: string[] = [];
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation((m: string) => { said.push(m); });
    try {
      runAliasesStep(root, true);
      change(root, CHORD_CONTRACT_PATH, "'taking-taken': { item: 'noun optional' }", "'taking-taken': {}");
      writeFileSync(join(root, 'pnpm-workspace.yaml'), '');
      mkdirSync(join(root, 'packages/core'));
      vi.spyOn(process, 'cwd').mockReturnValue(root);
      expect(new AliasesCommand().run(['--check'])).toBe(1);
      expect(said.join()).toContain('message-contract-table.ts does not match');
      expect(new AliasesCommand().run([])).toBe(0);
      expect(new AliasesCommand().run(['--check'])).toBe(0);
    } finally {
      vi.restoreAllMocks();
    }
  });
});
