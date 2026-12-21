/**
 * npm-bin.test.ts — the npm resolver (GH #984): what it returns on each
 * platform, the order it looks in, and its refusal when npm's entry is absent.
 *
 * The lookups run against real folders on disk. The real spawn is covered by
 * `consumer-gen.test.ts`, whose local-mode case runs `npm pack` through
 * `resolveNpm()` on whatever platform the suite runs on.
 *
 * Owner context: @sharpee/devkit test suite.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { resolveNpm } from './npm-bin.js';

const made: string[] = [];

/** A throwaway folder, removed after the test. */
function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'devkit-npm-bin-'));
  made.push(dir);
  return dir;
}

/** Put an `npm.cmd` in `dir`, and npm's entry beside it when `withCli`. Returns the entry's path. */
function installNpm(dir: string, withCli = true): string {
  writeFileSync(join(dir, 'npm.cmd'), '@echo off\n');
  const cli = join(dir, 'node_modules', 'npm', 'bin', 'npm-cli.js');
  if (withCli) {
    mkdirSync(join(dir, 'node_modules', 'npm', 'bin'), { recursive: true });
    writeFileSync(cli, '// npm\n');
  }
  return cli;
}

afterEach(() => {
  for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('resolveNpm', () => {
  it('off Windows, spawns npm by name with nothing before its arguments', () => {
    expect(resolveNpm({ platform: 'linux' })).toEqual({ command: 'npm', prefixArgs: [] });
    expect(resolveNpm({ platform: 'darwin' })).toEqual({ command: 'npm', prefixArgs: [] });
  });

  it('on Windows, runs the npm-cli.js beside the npm.cmd on PATH with the given Node', () => {
    const npmDir = tempDir();
    const nodeDir = tempDir();
    const cli = installNpm(npmDir);
    const execPath = join(nodeDir, 'node.exe');

    const found = resolveNpm({ platform: 'win32', pathEnv: [tempDir(), npmDir].join(delimiter), execPath });

    expect(found).toEqual({ command: execPath, prefixArgs: [cli] });
  });

  it('on Windows, the first npm.cmd in PATH order wins', () => {
    const first = tempDir();
    const second = tempDir();
    const firstCli = installNpm(first);
    installNpm(second);

    const found = resolveNpm({
      platform: 'win32',
      pathEnv: [first, second].join(delimiter),
      execPath: join(tempDir(), 'node.exe'),
    });

    expect(found.prefixArgs).toEqual([firstCli]);
  });

  it('on Windows, passes over an npm.cmd with no npm-cli.js beside it', () => {
    const bare = tempDir();
    const whole = tempDir();
    installNpm(bare, false);
    const cli = installNpm(whole);

    const found = resolveNpm({
      platform: 'win32',
      pathEnv: [bare, whole].join(delimiter),
      execPath: join(tempDir(), 'node.exe'),
    });

    expect(found.prefixArgs).toEqual([cli]);
  });

  it('on Windows, falls back to the npm-cli.js beside the Node executable', () => {
    const nodeDir = tempDir();
    const cli = installNpm(nodeDir);
    const execPath = join(nodeDir, 'node.exe');

    const found = resolveNpm({ platform: 'win32', pathEnv: tempDir(), execPath });

    expect(found).toEqual({ command: execPath, prefixArgs: [cli] });
  });

  it('on Windows, never returns a .cmd file as the command', () => {
    const npmDir = tempDir();
    installNpm(npmDir);

    const found = resolveNpm({ platform: 'win32', pathEnv: npmDir, execPath: join(tempDir(), 'node.exe') });

    expect(found.command).not.toMatch(/\.(cmd|bat)$/i);
    expect(found.prefixArgs.join(' ')).not.toMatch(/npm\.cmd/i);
  });

  it('on Windows, throws naming every path it tried when no npm-cli.js exists', () => {
    const bare = tempDir();
    const nodeDir = tempDir();
    installNpm(bare, false);

    const attempt = () =>
      resolveNpm({ platform: 'win32', pathEnv: bare, execPath: join(nodeDir, 'node.exe') });

    expect(attempt).toThrow(/cannot find npm's npm-cli\.js/);
    expect(attempt).toThrow(join(bare, 'node_modules', 'npm', 'bin', 'npm-cli.js'));
    expect(attempt).toThrow(join(nodeDir, 'node_modules', 'npm', 'bin', 'npm-cli.js'));
  });
});
