#!/usr/bin/env node
/**
 * cli.ts — the `sharpee` command (ADR-180; ADR-187; package @sharpee/devkit).
 *
 * Owner context: the **author** CLI — scaffold/build/inspect an author's own
 * story project (cwd or a registered name), project-relative. The in-repo
 * platform build (packages, CLI bundle, verify, test:npm) is a separate tool,
 * `repokit` (tools/repokit); a workspace story passed to `build` is redirected
 * there. devkit no longer contains platform-build logic.
 *
 * Public interface: process argv -> subcommand dispatch -> process exit code.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { CHORD_LANGUAGE_VERSION } from '@sharpee/chord';
import { runCompose } from './commands/compose.js';
import { runIntrospect } from './commands/introspect.js';
import { runMessages } from './commands/messages.js';
import { runOverrides } from './commands/overrides.js';
import { runPreview } from './commands/preview.js';
import { findStoryFile } from './standalone/author-game.js';
import { platformVersion } from './standalone/init.js';
import { resolveStory, findMonorepoRoot } from './repo.js';
// Author-project commands (devkit is the author tool; the in-repo platform build
// is repokit — ADR-187). repo.ts is retained only for the workspace-story redirect.
import { runBuildCommand } from './standalone/build.js';
import { runBuildBrowserCommand } from './standalone/build-browser.js';
import { runPublishCommand } from './standalone/publish.js';
import { runInitCommand } from './standalone/init.js';
import { runInitBrowserCommand } from './standalone/init-browser.js';
import { runIfidCommand } from './standalone/ifid.js';
import { runRegister, runList } from './commands/register.js';
import { runTestCommand } from './commands/test.js';
import { runPlayCommand } from './commands/play.js';
import { runClaimCommand } from './commands/claim.js';
import { runWorldIndex } from './commands/world-index.js';
import { runLensCommand } from './commands/lens.js';
import { projectDirectoryFor } from './build-target.js';

// The usage text is read by authors, so it names no decision record. The
// records behind each line: devkit as the author-only CLI, ADR-180 and ADR-187;
// publish, ADR-284; compose, ADR-210; introspect, ADR-184 and ADR-185;
// world-index, ADR-321; test --tree, ADR-302; claim, ADR-367; a Chord build's
// metadata coming from the Story IR with no package.json, ADR-252.
const USAGE = `sharpee — Interactive Fiction authoring CLI

Usage:
  sharpee build [<file>.story | dir]     Build a Chord story to a browser app (no flag — browser is the default client)
  sharpee build [name|path] [--browser]  Build a TypeScript story project (cwd or registered name)
  sharpee build-browser [options]        Build the browser client for the current project
  sharpee init <name>                    Scaffold a new story project
  sharpee init-browser                   Add a browser client to the current project
  sharpee publish [<file>.story | dir]   Build + zip a distributable browser app
  sharpee compose <file.story> [opts]    Compile a Chord story to Story IR
  sharpee introspect [dir]               Emit the IDE project manifest as JSON
  sharpee messages                       List every message the platform prints, as JSON: its name, its text
                                         and its variables
  sharpee preview                        Render texts as messages would print: one JSON request to a line in,
                                         one JSON answer to a line out
  sharpee overrides [<file>.story | dir] [--json]
                                         List the messages a story overrides, and check that each
                                         override uses the variables its message has; exits 1 when
                                         one does not
  sharpee world-index <file>.ir.json | <file>.story
                                         Derive the story's map, reach, and vocabulary gaps as JSON
  sharpee lens examinable [name|path] [--seed N] [--max-seconds N] [--all] [--json]
                                         Report the nouns in the prose a player
                                         reads that the story cannot use, or
                                         that name a thing with no text
  sharpee ifid                           IFID utilities (generate, validate)
  sharpee register <location> [--name]   Register a name→path mapping in ~/.sharpee/devkit
  sharpee list                           List registered stories
  sharpee --version                      Print the platform + Chord language version
  sharpee test [name|path] [transcripts…] [--tree|--chain] [--stop-on-failure] [--verbose]
                                         Run the project's transcript tests
                                         --tree: transcripts name parents with
                                         continues:; runs every root-to-leaf
                                         path
  sharpee play [name|path]               Play the project interactively (REPL)
  sharpee claim <line> ["<fact>"] [--at <turn>] [--name "<n>"] [--propose] [name|path]
                                         Lock a fact true at a card of a played
                                         line as a claim; its needs are proposed
                                         from the line. No fact: list
                                         the facts the line reached

build (Chord .story): compiles the story, derives all metadata from the Story IR
  (no package.json), and emits a self-contained browser app to
  dist/web/<id>/. Client config (theme/themes/storage-prefix) rides the .story
  header. A non-browser client is named by the header 'client:' field.
build (TypeScript project): compiles src/ + emits the .sharpee bundle; --browser also
  builds the self-contained browser client (dist/web/, with the project's assets/).

build-browser options:
  --no-minify | --no-sourcemap

compose options:
  --check              Run only the load-time gates (CI mode; no IR emitted)
  -o, --out <file>     Write the IR JSON to a file instead of stdout

Note: platform/in-repo builds — the packages, the CLI bundle, verify, test:npm — are
repokit's job. In the monorepo use ./repokit; devkit is the author tool. A workspace
story passed to \`sharpee build\` is redirected to repokit.`;

async function main(argv: string[]): Promise<number> {
  const [command, ...rest] = argv;
  if (!command || command === '--help' || command === '-h' || command === 'help') {
    console.log(USAGE);
    return command && command !== 'help' ? 1 : 0;
  }
  // ADR-257 D4: platform (lockstep) + Chord LANGUAGE version on one line.
  if (command === '--version' || command === '-v' || command === 'version') {
    console.log(`Sharpee ${platformVersion()} · Chord ${CHORD_LANGUAGE_VERSION}`);
    return 0;
  }

  switch (command) {
    case 'build': {
      // Author-only build (ADR-187): build a project by cwd or registered name.
      const positional = rest.find((a) => !a.startsWith('-'));
      const flags = rest.filter((a) => a !== positional);

      // ADR-252 D1: a bare `.story` FILE target → the Chord browser build. Browser
      // is the default client (no --browser flag); devkit builds it directly rather
      // than redirecting to repokit (a `.story` needs no workspace scaffold).
      if (positional && positional.endsWith('.story')) {
        await runBuildBrowserCommand(flags.filter((a) => a !== '--browser'), positional);
        return 0;
      }

      let dir: string | undefined;
      // Inside the sharpee monorepo, redirect WORKSPACE stories to repokit; a
      // decoupled in-repo project (e.g. the FZ tutorial) builds here, project-relative.
      const monoRoot = findMonorepoRoot();
      if (monoRoot && positional) {
        const resolved = resolveStory(monoRoot, positional);
        if (resolved?.inRepo && resolved.workspace) {
          console.error(
            `'${positional}' is a workspace story — build it with repokit: ` +
              `\`./repokit build ${positional}\`. devkit is the author tool.`,
          );
          return 2;
        }
        if (resolved?.inRepo && !resolved.workspace) {
          dir = resolved.dir; // decoupled in-repo project → build project-relative
        }
      }
      if (!dir && positional) dir = projectDirectoryFor(positional);
      // ADR-252 D1: a project DIRECTORY holding a `.story` (and no src/index.ts) is
      // a Chord project → browser build by default. A TS project keeps --browser opt-in.
      const projectDir = dir ?? process.cwd();
      let chordStory: string | null = null;
      try {
        chordStory = findStoryFile(projectDir);
      } catch {
        // Multiple .story files — the browser build re-runs findStoryFile and reports it.
        chordStory = null;
      }
      if (chordStory && !existsSync(join(projectDir, 'src', 'index.ts'))) {
        await runBuildBrowserCommand(flags.filter((a) => a !== '--browser'), projectDir);
        return 0;
      }

      if (flags.includes('--browser')) await runBuildBrowserCommand(flags.filter((a) => a !== '--browser'), dir);
      else await runBuildCommand(flags, dir);
      return 0;
    }
    case 'publish': {
      // ADR-284 D1: the mechanics live here, and Chord Ava's Publish tab
      // invokes THIS — there is no IDE-only publish path.
      const positional = rest.find((a) => !a.startsWith('-'));
      return runPublishCommand(
        rest.filter((a) => a !== positional),
        positional,
      );
    }
    case 'compose':
      return runCompose(rest);
    case 'build-browser':
      await runBuildBrowserCommand(rest);
      return 0;
    case 'init':
      await runInitCommand(rest);
      return 0;
    case 'introspect': {
      // Optional positional [dir]; defaults to cwd. Manifest → stdout, status → stderr.
      const dir = rest.find((a) => !a.startsWith('-'));
      await runIntrospect({ dir });
      return 0;
    }
    case 'messages':
      // Catalog → stdout, status → stderr (ADR-422 D2).
      await runMessages();
      return 0;
    case 'preview':
      return runPreview();
    case 'overrides':
      return runOverrides(rest);
    case 'init-browser':
      await runInitBrowserCommand(rest);
      return 0;
    case 'ifid':
      runIfidCommand(rest);
      return 0;
    case 'register':
      runRegister(rest);
      return 0;
    case 'list':
      runList();
      return 0;
    case 'test':
      return runTestCommand(rest);
    case 'play':
      return runPlayCommand(rest);
    case 'claim':
      return runClaimCommand(rest);
    case 'world-index':
      return runWorldIndex(rest);
    case 'lens':
      return runLensCommand(rest);
    default:
      console.error(`unknown command: ${command}\n`);
      console.log(USAGE);
      return 2;
  }
}

// Set exitCode rather than calling process.exit(): exit() tears the process
// down before async stdout writes flush, truncating any piped payload past the
// 64KB pipe buffer — which silently corrupts `compose --json` for real stories
// (ADR-258 D5's transport). exitCode lets node drain stdout and exit naturally.
main(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code;
  })
  .catch((err) => {
    console.error('sharpee: ' + (err instanceof Error ? err.message : String(err)));
    process.exitCode = 2;
  });
