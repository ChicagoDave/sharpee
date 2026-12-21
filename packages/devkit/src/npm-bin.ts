/**
 * npm-bin.ts — how to spawn npm from devkit without a shell, on every platform.
 *
 * Owner context: @sharpee/devkit (author tool). Its one caller is
 * `consumer-gen.ts`, which runs `npm pack` on each staged package.
 *
 * Why this exists: on Windows npm is `npm.cmd`, a batch file. Node refuses to
 * spawn a `.cmd` or `.bat` file through `execFileSync` without a shell (the
 * April 2024 fix for CVE-2024-27980) and fails with `spawnSync npm.cmd EINVAL`
 * (GH #984). `shell: true` would put every argument, temp-folder paths
 * included, back through cmd.exe's quoting. So on Windows this resolves npm's
 * JavaScript entry, `npm-cli.js`, and runs it with this process's own Node,
 * which is what `npm.cmd` itself does.
 *
 * Public interface: resolveNpm(), NpmCommand, NpmLookup.
 */
import { existsSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';

/** How to spawn npm: `execFileSync(command, [...prefixArgs, ...npmArgs])`. */
export interface NpmCommand {
  /** The executable to spawn. Never a `.cmd` or `.bat` file. */
  command: string;
  /** Arguments that must precede npm's own. */
  prefixArgs: string[];
}

/** What the lookup reads. Every field defaults to this process's own value. */
export interface NpmLookup {
  /** `process.platform`. */
  platform?: NodeJS.Platform;
  /** The PATH to search for `npm.cmd`, entries joined by `pathDelimiter`. */
  pathEnv?: string;
  /** The separator between PATH entries; `;` on Windows. */
  pathDelimiter?: string;
  /** The Node executable that will run `npm-cli.js`. */
  execPath?: string;
  /** Whether a file exists. */
  exists?: (file: string) => boolean;
}

/** Where `npm-cli.js` sits relative to the folder that holds `npm.cmd`. */
const CLI_BESIDE_LAUNCHER = ['node_modules', 'npm', 'bin', 'npm-cli.js'];

/**
 * The command that runs npm with no shell.
 *
 * Off Windows `npm` is a real executable and is spawned by name. On Windows the
 * result is this process's Node plus the path of `npm-cli.js`, looked for:
 * 1. beside the first `npm.cmd` on PATH, in PATH order (the npm a terminal
 *    would run, and where `npm.cmd` itself looks);
 * 2. beside the Node executable (the copy Node's installer puts there).
 *
 * @param lookup overrides for what is read; omitted fields use this process's.
 * @returns the executable and the arguments to put before npm's own.
 * @throws on Windows when no `npm-cli.js` is found; the message names every
 *   path that was tried. It never falls back to spawning `npm.cmd`.
 */
export function resolveNpm(lookup: NpmLookup = {}): NpmCommand {
  const platform = lookup.platform ?? process.platform;
  if (platform !== 'win32') return { command: 'npm', prefixArgs: [] };

  const exists = lookup.exists ?? existsSync;
  const execPath = lookup.execPath ?? process.execPath;
  const pathEnv = lookup.pathEnv ?? process.env.PATH ?? '';
  const pathDelimiter = lookup.pathDelimiter ?? delimiter;

  const launcherDirs = pathEnv
    .split(pathDelimiter)
    .filter((dir) => dir !== '' && exists(join(dir, 'npm.cmd')));
  const tried = [...launcherDirs, dirname(execPath)].map((dir) => join(dir, ...CLI_BESIDE_LAUNCHER));

  const cli = tried.find((file) => exists(file));
  if (cli === undefined) {
    throw new Error(
      `cannot find npm's npm-cli.js to run npm without a shell; looked at:\n  ${tried.join('\n  ')}`,
    );
  }
  return { command: execPath, prefixArgs: [cli] };
}
