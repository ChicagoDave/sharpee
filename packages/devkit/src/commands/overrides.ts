/**
 * overrides.ts — `sharpee overrides`: every message a saved story overrides,
 * with its file and line, and whether it keeps the message's contract (ADR-422
 * D11).
 *
 * It reports what the compiler found and tests nothing itself. It works on a
 * story that has other errors. Its main use is after an update of Sharpee,
 * when a contract may have changed under overrides that kept the old one.
 *
 * Public interface: runOverrides(), listOverrides(), composeOverrides().
 * Owner context: @sharpee/devkit — the standalone `sharpee` CLI.
 */
import * as path from 'node:path';
import { existsSync, readFileSync, statSync } from 'node:fs';
import type { CompileResult, MessageContractTables, MessageOverrideProblem } from '@sharpee/chord';
import type { ComposeOverride, OverrideList, OverrideProblem, OverrideReport } from '@sharpee/ide-protocol';
import { findStoryFile, makeFsImportResolver } from '../standalone/author-game.js';

const USAGE = 'usage: sharpee overrides [<file>.story | dir] [--json]';

function problemOf({ code, variable, offer, message, span }: MessageOverrideProblem): OverrideProblem {
  return {
    code,
    ...(variable !== undefined ? { variable } : {}),
    start: { line: span.line, column: span.column },
    end: { line: span.endLine, column: span.endColumn },
    ...(offer !== undefined ? { offer } : {}),
    message,
  };
}

/**
 * The compiler's overrides as compose's payload carries them.
 *
 * @param file the story file, as the command was given it
 * @param compiled the story's compile, good or failed
 * @returns every override, in source order
 */
export function composeOverrides(file: string, compiled: Pick<CompileResult, 'overrides'>): ComposeOverride[] {
  return compiled.overrides.map(({ name, locale, written, strategy, verbatim, conditional, texts, problems, span }) => {
    const breaks = problems.filter((problem) => problem.severity === 'error').map(problemOf);
    return {
      name,
      locale,
      // A span's `file` names an imported file from the story's folder; absent means the story file.
      file: span.file ? path.join(path.dirname(file), span.file) : file,
      line: span.line,
      contract: breaks.length > 0 ? 'broken' : 'kept',
      breaks,
      warnings: problems.filter((problem) => problem.severity === 'warning').map(problemOf),
      written,
      strategy,
      verbatim,
      conditional,
      texts: texts.map((text) => ({ text: text.text, span: text.span })),
      span,
    };
  });
}

/**
 * Compile a saved story and list its overrides.
 *
 * @param file the story file
 * @param messageContracts a contract to test against in place of the package's
 * @returns the list, and how many errors the story has that are not breaks
 */
export function listOverrides(file: string, messageContracts?: MessageContractTables): { list: OverrideList; otherErrors: number } {
  const chord = require('@sharpee/chord') as typeof import('@sharpee/chord');
  const { OVERRIDE_LIST_SCHEMA_VERSION } = require('@sharpee/ide-protocol') as typeof import('@sharpee/ide-protocol');
  const compiled = chord.compile(readFileSync(file, 'utf-8'), {
    importResolver: makeFsImportResolver(path.dirname(path.resolve(file))),
    messageContracts,
  });
  const overrides = composeOverrides(file, compiled).map(
    ({ name, locale, file: where, line, contract, breaks, warnings }): OverrideReport => ({ name, locale, file: where, line, contract, breaks, warnings }),
  );
  const broken = overrides.reduce((count, override) => count + override.breaks.length, 0);
  const errors = compiled.diagnostics.filter((diagnostic) => diagnostic.severity === 'error').length;
  return {
    list: { schemaVersion: OVERRIDE_LIST_SCHEMA_VERSION, contract: broken > 0 ? 'broken' : 'kept', overrides },
    otherErrors: errors - broken,
  };
}

/** The list as lines for a person: each override, then what is wrong with it. */
function linesOf({ overrides }: OverrideList): string[] {
  if (overrides.length === 0) return ['This story overrides no messages.'];
  const lines = overrides.flatMap(({ name, file, line, contract, breaks, warnings }) => [
    `${file}:${line} ${name}: ${contract === 'kept' ? 'keeps its contract' : 'breaks its contract'}`,
    ...breaks.map((problem) => `  ${file}:${problem.start.line}:${problem.start.column} error: ${problem.message}`),
    ...warnings.map((problem) => `  ${file}:${problem.start.line}:${problem.start.column} warning: ${problem.message}`),
  ]);
  const broken = overrides.filter((override) => override.contract === 'broken').length;
  return [...lines, `Overrides: ${overrides.length}. Broken: ${broken}.`];
}

/**
 * Run `sharpee overrides`.
 *
 * @param rest CLI args after the subcommand: a story file or its folder (the
 *   current one when left out), and `--json`
 * @returns process exit code: 0 when every override keeps its contract, 1 when
 *   one does not, 2 when there is no story to read
 */
export async function runOverrides(rest: string[]): Promise<number> {
  const json = rest.includes('--json');
  const others = rest.filter((arg) => arg !== '--json');
  if (others.length > 1 || others.some((arg) => arg.startsWith('-'))) {
    console.error(USAGE);
    return 2;
  }
  const target = others[0] ?? '.';
  if (!existsSync(target)) {
    console.error(`overrides: no such file or folder: ${target}`);
    return 2;
  }
  let file: string | null = target;
  if (statSync(target).isDirectory()) {
    file = findStoryFile(target);
    if (!file) {
      console.error(`overrides: there is no .story file in ${path.resolve(target)}`);
      return 2;
    }
  }

  const { list, otherErrors } = listOverrides(file);
  if (json) process.stdout.write(JSON.stringify(list) + '\n');
  else for (const line of linesOf(list)) console.log(line);
  if (otherErrors > 0) {
    console.error(`overrides: the story has ${otherErrors} other error(s), so an override may be missing from this list. \`sharpee compose --check\` shows them.`);
  }
  return list.contract === 'kept' ? 0 : 1;
}
