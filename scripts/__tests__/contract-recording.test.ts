/**
 * contract-recording.test.ts: the English package's contract held to the
 * platform, over everything that is recorded (ADR-422 D11, AC-29): Dungeo's
 * walkthrough chain through the CLI bundle, and the stdlib and story-loader
 * suites. The story-loader suite plays the test stories.
 *
 * A message printed without a variable its contract states fails, and so does a
 * message that prints and has no name, or that the package says never prints. The lists of messages never printed, and
 * of values given that the contract does not state, are written to
 * `logs/contract-recording.txt`.
 *
 * Needs `./repokit build dungeo` first, as the other suites here do: the chain
 * runs the bundle, and the contract is read from the built language package.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { MessagePlace, MessageVariable } from '../../packages/if-domain/src/message-contract';
import { judge, mergeRecording, reportOf, type Recording } from '../../packages/story-loader/tests/helpers/contract-recorder';

const REPO_ROOT = resolve(__dirname, '..', '..');
const SUPPORT = join(__dirname, 'support', 'contract-recording');
const WALKTHROUGHS = 'stories/dungeo/walkthroughs';

interface EnglishPackage {
  EnglishLanguageProvider: new () => {
    getAllMessages(): Map<string, string>;
    getMessageVariables(id: string): readonly MessageVariable[];
    describeMessage(id: string): MessagePlace;
  };
}
interface LoaderPackage {
  MESSAGE_ALIAS_TO_ACTION_ID: Record<string, string>;
}

/** Run Node, and give its exit code with what it printed. */
function run(args: string[], cwd: string, env: Record<string, string>): Promise<{ code: number | null; text: string }> {
  return new Promise((done, failed) => {
    const child = spawn(process.execPath, args, { cwd, env: { ...process.env, CI: '1', ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    let text = '';
    child.stdout.on('data', (chunk) => { text += chunk; });
    child.stderr.on('data', (chunk) => { text += chunk; });
    child.on('error', failed);
    child.on('close', (code) => done({ code, text }));
  });
}

describe('the contract, held to what the engine gives', () => {
  const folder = mkdtempSync(join(tmpdir(), 'contract-recording-'));
  const { EnglishLanguageProvider } = createRequire(__filename)(join(REPO_ROOT, 'packages/lang-en-us/dist/index.js')) as EnglishPackage;
  const { MESSAGE_ALIAS_TO_ACTION_ID } = createRequire(__filename)(join(REPO_ROOT, 'packages/story-loader/dist/index.js')) as LoaderPackage;
  const provider = new EnglishLanguageProvider();
  const registered = [...provider.getAllMessages().keys()];
  const recording: Recording = {};
  const runs: Record<string, { code: number | null; text: string }> = {};

  beforeAll(async () => {
    const chain = readdirSync(join(REPO_ROOT, WALKTHROUGHS)).filter((file) => /^wt-.*\.transcript$/.test(file)).sort().map((file) => `${WALKTHROUGHS}/${file}`);
    const suite = (name: string, env: Record<string, string>) =>
      run([join(REPO_ROOT, 'node_modules/vitest/vitest.mjs'), 'run', '--config', join(SUPPORT, 'suite-config.mts')], join(REPO_ROOT, 'packages', name), { CONTRACT_RECORDING: folder, ...env });
    [runs.chain, runs.stdlib, runs['story-loader']] = await Promise.all([
      run(['-r', join(SUPPORT, 'preload.cjs'), join(REPO_ROOT, 'dist/cli/sharpee.js'), '--test', '--chain', ...chain], REPO_ROOT, { CONTRACT_RECORDING: folder }),
      suite('stdlib', { CONTRACT_WATCH: 'events', CONTRACT_SKIP: '**/witness-system.test.ts' }),
      suite('story-loader', { CONTRACT_WATCH: 'prints' }),
    ]);
    for (const file of readdirSync(folder)) mergeRecording(recording, JSON.parse(readFileSync(join(folder, file), 'utf8')) as Recording);
  }, 600_000);
  afterAll(() => rmSync(folder, { recursive: true, force: true }));

  it.each(['chain', 'stdlib', 'story-loader'])('%s passes while it is recorded', (name) => {
    expect(runs[name].code, runs[name].text.slice(-4000)).toBe(0);
  });

  it('no message is printed without a variable its contract states', () => {
    const verdict = judge(recording, registered, (id) => provider.getMessageVariables(id));
    mkdirSync(join(REPO_ROOT, 'logs'), { recursive: true });
    writeFileSync(join(REPO_ROOT, 'logs/contract-recording.txt'), reportOf(verdict));
    expect(verdict.broken).toEqual([]);
    // Every message is on one list or the other: none is passed over.
    expect(verdict.printed.length + verdict.neverPrinted.length).toBe(registered.length);
    expect(verdict.printed.length).toBeGreaterThan(300);
  });

  it('a message the package says never prints is not printed', () => {
    expect(registered.filter((id) => recording[id] && provider.describeMessage(id).neverPrints)).toEqual([]);
  });

  it('a message that prints has a name', () => {
    const named = new Set(Object.values(MESSAGE_ALIAS_TO_ACTION_ID));
    expect(registered.filter((id) => recording[id] && !named.has(id))).toEqual([]);
  });
});
