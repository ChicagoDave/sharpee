/**
 * overrides.test.ts — `sharpee overrides` (ADR-422 D11, AC-27) on seeded copies
 * of the typesetter test story, through the real command and the real compiler,
 * and the overrides `sharpee compose --json` carries.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { MESSAGE_CONTRACTS, NEVER_VERBS, PACKAGE_VERBS } from '@sharpee/chord';
import { isComposeJsonPayload, isOverrideList, type ComposeJsonPayload, type OverrideList } from '@sharpee/ide-protocol';
import { listOverrides } from '../src/commands/overrides.js';

const DIR = mkdtempSync(join(tmpdir(), 'overrides-test-'));
afterAll(() => rmSync(DIR, { recursive: true, force: true }));
const CLI = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
const STORY = readFileSync(fileURLToPath(new URL('../../../test-stories/typesetter/typesetter.story', import.meta.url)), 'utf8');
const LENGTH = STORY.split('\n').length;

const GOOD = 'override message taking-taken\n  {You} {take} {the item}.\nend override\n';
const BROKEN = 'override message scoring-promotion\n  Up you go.\nend override\n';
const MENDED = 'override message scoring-promotion\n  Up you go, {bare rank}.\nend override\n';

/** A folder with the typesetter story, `more` added at its end, and any other files. */
function seeded(name: string, more: string, files: Record<string, string> = {}): string {
  const folder = join(DIR, name);
  mkdirSync(folder);
  writeFileSync(join(folder, 'typesetter.story'), STORY + more);
  for (const [file, text] of Object.entries(files)) writeFileSync(join(folder, file), text);
  return folder;
}
const sharpee = (folder: string, ...args: string[]) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [CLI, ...args], { cwd: folder, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  return { status, stdout, stderr };
};
const listed = (stdout: string): OverrideList => {
  const list: unknown = JSON.parse(stdout);
  expect(isOverrideList(list)).toBe(true);
  return list as OverrideList;
};

describe('sharpee overrides', () => {
  it('lists a good and a broken override with file and line, and exits 1; mended, it exits 0', () => {
    const folder = seeded('one-broken', GOOD + BROKEN);
    const { status, stdout } = sharpee(folder, 'overrides', '--json');
    expect(status).toBe(1);
    expect(listed(stdout)).toEqual({
      schemaVersion: 1,
      contract: 'broken',
      overrides: [
        { name: 'taking-taken', locale: 'en-US', file: 'typesetter.story', line: LENGTH, contract: 'kept', breaks: [], warnings: [] },
        {
          name: 'scoring-promotion', locale: 'en-US', file: 'typesetter.story', line: LENGTH + 3, contract: 'broken', warnings: [],
          breaks: [{
            code: 'missing-variable', variable: 'rank', offer: '{verbatim:rank}', message: expect.stringContaining('must use {verbatim:rank}'),
            start: { line: LENGTH + 4, column: 3 }, end: { line: LENGTH + 4, column: 13 },
          }],
        },
      ],
    });
    const text = sharpee(folder, 'overrides', 'typesetter.story');
    expect(text.status).toBe(1);
    expect(text.stdout).toContain(`typesetter.story:${LENGTH} taking-taken: keeps its contract`);
    expect(text.stdout).toContain(`typesetter.story:${LENGTH + 3} scoring-promotion: breaks its contract`);
    expect(text.stdout).toContain(`  typesetter.story:${LENGTH + 4}:3 error: \`scoring-promotion\` must use {verbatim:rank}`);
    expect(text.stdout).toContain('Overrides: 2. Broken: 1.');
    // A break is not counted as one of the story's other errors.
    expect(text.stderr).not.toContain('other error');

    writeFileSync(join(folder, 'typesetter.story'), STORY + GOOD + MENDED);
    const mended = sharpee(folder, 'overrides', '--json');
    expect(mended.status).toBe(0);
    expect(listed(mended.stdout)).toMatchObject({ contract: 'kept', overrides: [{ contract: 'kept' }, { contract: 'kept' }] });
  });

  it('gives a doubtful text a warning, and the override still keeps its contract', () => {
    const folder = seeded('warned', 'override message taking-taken\n  Got {itme}.\nend override\n');
    const { status, stdout } = sharpee(folder, 'overrides', '--json');
    expect(status).toBe(0);
    expect(listed(stdout)).toMatchObject({
      contract: 'kept',
      overrides: [{ contract: 'kept', breaks: [], warnings: [{ code: 'unknown-word', offer: '{the item}', start: { line: LENGTH + 1, column: 7 }, end: { line: LENGTH + 1, column: 13 } }] }],
    });
    expect(sharpee(folder, 'overrides').stdout).toContain(`  typesetter.story:${LENGTH + 1}:7 warning: {itme} is read as a verb`);
  });

  it('reports a name no message has as a break, once', () => {
    const { status, stdout, stderr } = sharpee(seeded('no-such-name', 'override message taking-takn\n  Got it.\nend override\n'), 'overrides', '--json');
    expect(status).toBe(1);
    expect(listed(stdout).overrides).toMatchObject([{ name: 'taking-takn', contract: 'broken', breaks: [{ code: 'unknown-message' }] }]);
    expect(stderr).not.toContain('other error');
  });

  it('says so when the story overrides nothing', () => {
    const { status, stdout } = sharpee(seeded('none', ''), 'overrides');
    expect([status, stdout]).toEqual([0, 'This story overrides no messages.\n']);
  });

  it('names the imported file an override is in, and places a break in it', () => {
    const folder = seeded('imported', 'import "en-us-lang"\n', { 'en-us-lang.chord': 'override message taking-taken\n  Got {the itme}.\nend override\n' });
    const { status, stdout } = sharpee(folder, 'overrides', '--json');
    expect(status).toBe(1);
    expect(listed(stdout).overrides).toMatchObject([{
      file: 'en-us-lang.chord', line: 1,
      breaks: [{ code: 'unknown-variable', variable: 'itme', offer: '{the item}', start: { line: 2, column: 7 }, end: { line: 2, column: 17 } }],
    }]);
    // Given the folder from outside it, the path is from where the command was run.
    expect(listed(sharpee(DIR, 'overrides', 'imported', '--json').stdout).overrides[0].file).toBe(join('imported', 'en-us-lang.chord'));
  });

  it('works on a story that has another error, and says the list may be short', () => {
    const { status, stdout, stderr } = sharpee(seeded('other-error', `${GOOD}create the lens\n  a zork\n`), 'overrides', '--json');
    expect(listed(stdout).overrides.map((override) => override.name)).toEqual(['taking-taken']);
    expect(status).toBe(0);
    expect(stderr).toContain('2 other error');
  });

  it('reports an override that kept an older contract, after a variable is taken out of it', () => {
    const file = join(seeded('older', GOOD), 'typesetter.story');
    expect(listOverrides(file).list.contract).toBe('kept');
    const { list } = listOverrides(file, { contracts: { ...MESSAGE_CONTRACTS, 'taking-taken': {} }, verbs: PACKAGE_VERBS, neverVerbs: NEVER_VERBS });
    expect(list).toMatchObject({ contract: 'broken', overrides: [{ name: 'taking-taken', breaks: [{ code: 'unknown-variable', variable: 'item' }] }] });
  });

  it('exits 2 when there is no story to read', () => {
    expect(sharpee(DIR, 'overrides')).toMatchObject({ status: 2, stderr: expect.stringContaining('there is no .story file in') });
    expect(sharpee(DIR, 'overrides', 'zork.story')).toMatchObject({ status: 2, stderr: expect.stringContaining('no such file or folder: zork.story') });
    expect(sharpee(DIR, 'overrides', '--zork')).toMatchObject({ status: 2, stderr: expect.stringContaining('usage:') });
  });
});

describe('compose --json carries the overrides', () => {
  const composed = (folder: string): ComposeJsonPayload => {
    const payload: unknown = JSON.parse(sharpee(folder, 'compose', 'typesetter.story', '--json').stdout);
    expect(isComposeJsonPayload(payload)).toBe(true);
    return payload as ComposeJsonPayload;
  };

  it('on a clean story, with what an editor needs to change one', () => {
    const payload = composed(seeded('compose-clean', `override message taking-taken, cycling\n  Got it.\nor\n  Mine.\nend override\n`));
    expect(payload.ir).toBeDefined();
    expect(payload.overrides).toMatchObject([{
      name: 'taking-taken', contract: 'kept', written: 'block', strategy: 'cycling', verbatim: false, conditional: false,
      span: { line: LENGTH }, texts: [{ text: 'Got it.', span: { line: LENGTH + 1 } }, { text: 'Mine.', span: { line: LENGTH + 3 } }],
    }]);
  });

  it('with the marks of a conditional one, a verbatim one and a line of a block', () => {
    const payload = composed(seeded('compose-marks',
      'override message taking-taken while the player is in the Press Room\n  Got it.\nend override\noverride message dropping-dropped, verbatim\n  Down.\nend override\noverride messages en-US\n  waiting-time-passes: Tick.\n'));
    expect(payload.overrides!.map(({ name, written, conditional, verbatim }) => [name, written, conditional, verbatim])).toEqual([
      ['taking-taken', 'block', true, false],
      ['dropping-dropped', 'block', false, true],
      ['waiting-time-passes', 'entry', false, false],
    ]);
  });

  it('on a failed compile too, where there is no IR', () => {
    const payload = composed(seeded('compose-broken', GOOD + BROKEN));
    expect(payload).not.toHaveProperty('ir');
    expect(payload.overrides!.map((override) => [override.name, override.contract])).toEqual([['taking-taken', 'kept'], ['scoring-promotion', 'broken']]);
  });

  it('as an empty list for a story with none', () => {
    expect(composed(seeded('compose-none', '')).overrides).toEqual([]);
  });
});
