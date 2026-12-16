/**
 * brackets-heads.test.ts — what the command line prints for brackets in
 * Chord prose. Spawns the real compiled bundle (`dist/cli/sharpee.js`) on
 * the `signwriter` test story, with `--exec` for what a player reads and
 * with `--test` for what a transcript's claim reads.
 *
 * What is asserted (ADR-414 D7; `test-stories/signwriter/signwriter.test-set.md`
 * OB-84, OB-86 to OB-91): every styled run prints as its words alone; `[br]`,
 * `center`, `right` and `indent` each start a new line; `[p]` leaves a blank
 * line; a `verbatim` phrase prints its brackets as typed; and a claim reads
 * the same text, so one that runs two lines together fails.
 *
 * The story's own names (OB-82) print as their words too, and the command
 * line prints no chapter card (ADR-414 D9 as corrected).
 *
 * Public interface: none (a test file).
 * Owner context: repo tooling — `scripts/__tests__/` (the real-path suites
 * that drive the built CLIs).
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const REPO_ROOT = resolve(__dirname, '..', '..');
const BUNDLE = join(REPO_ROOT, 'dist', 'cli', 'sharpee.js');
const STORY = join(REPO_ROOT, 'test-stories', 'signwriter', 'signwriter.story');

function runCli(args: string[]): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync('node', [BUNDLE, ...args], { cwd: REPO_ROOT, encoding: 'utf-8', timeout: 60_000 });
  return { status: result.status, stdout: result.stdout ?? '', stderr: result.stderr ?? '' };
}

/**
 * Run `--exec` on the signwriter story.
 *
 * @param commands the `--exec` command list
 * @returns the opening (everything before the first `> ` echo, the seed line
 *   removed), what each command printed, keyed by the command, and what the
 *   bundle wrote to its log (stderr)
 * @throws Error when the bundle fails
 */
function exec(commands: string): { opening: string; printed: Record<string, string>; logged: string } {
  const run = runCli(['--exec', commands, '--story', STORY, '--seed', '42']);
  if (run.status !== 0) throw new Error(`the bundle exited ${run.status}:\n${run.stdout}\n${run.stderr}`);
  const out = run.stdout.replace(/^Seed: \d+\n/, '');
  const [opening, ...turns] = out.split(/^> /m);
  const printed: Record<string, string> = {};
  for (const turn of turns) {
    const newline = turn.indexOf('\n');
    printed[turn.slice(0, newline)] = turn.slice(newline + 1).replace(/\n+$/, '');
  }
  // A warning about an unregistered bracket goes to the log, not the page.
  return { opening, printed, logged: run.stderr };
}

describe('the command line prints brackets as words (ADR-414 D7)', () => {
  const { opening, printed, logged } = exec(
    'look/read sign/read note/read stencil card/examine jar/switch on lamp/examine lamp/take gilding book/push bell/wait/north',
  );

  it('the prologue breaks its line at [br] and prints its centred line as words (OB-84)', () => {
    expect(opening.startsWith('The shop has been shut a week.\nThe paint has not dried.\n\nOPEN TODAY\n')).toBe(true);
  });

  it('the banner prints the header\'s description as words, as before (OB-84)', () => {
    expect(opening).toContain('The Signwriter\nA shop of painted words.\nBy Test Story');
  });

  it('the command line prints no chapter card, styled or not', () => {
    expect(opening).not.toContain('Chapter I');
    expect(opening).not.toContain('Morning');
    expect(opening).not.toContain('The brushes are');
  });

  it('the story\'s own names print as their words, and nothing is reported as unregistered (OB-82)', () => {
    expect(printed['examine jar']).toBe(
      'A jar with a paper label.\n\nThe label says GOLD LEAF in gold, and under it do not shake in chalk.\n\nYou turn the gilt jar in your hand.',
    );
    // The warning is written to the log (stderr), so that is where it is looked for.
    expect(logged).not.toContain('[brackets]');
    expect(Object.values(printed).join('\n') + opening).not.toContain('[brackets]');
  });

  it('first-visit text and a `present` phrase print as words (OB-86, OB-88)', () => {
    expect(opening).toContain(
      'You have not opened the shutters since Tuesday. Mrs Aldous is at the counter, reading the price list twice.',
    );
  });

  it('a description and the phrase set into it print as words (OB-86, OB-87)', () => {
    expect(printed['look']).toContain(
      'A narrow shop that smells of linseed. The counter runs along one wall. The window is bright.',
    );
  });

  it('the shop sign is five lines, a blank line, two lines, a blank line and one line (OB-91)', () => {
    expect(printed['read sign']).toBe(
      'THE SIGNWRITER\nest. 1887\nLettering\nGilding\nAll work in oils\n\nSigns made\nand mended.\n\nNo job too small.',
    );
  });

  it('a backslash prints the bracket, a bracket with no colon is as typed, and a phrasebook entry prints as words (OB-81, OB-89)', () => {
    expect(printed['read note']).toBe('The note reads [sic], and then [Aside: closed Mondays].\n\nYou turn the card to CLOSED.');
  });

  it('a `verbatim` phrase prints its brackets as typed, with its spaces (OB-90)', () => {
    expect(printed['read stencil card']).toBe('[A]  [B]  [C]\n  [em:cut, not painted]');
  });

  it('a value marker inside a bracket is filled in and printed as words (OB-80)', () => {
    expect(printed['examine jar']).toContain('You turn the gilt jar in your hand.');
  });

  it('a `detail` phrase, a refusal, a sound\'s line and a changed message print as words (OB-88, OB-89)', () => {
    expect(printed['examine lamp']).toBe('A brass lamp. It burns with a yellow flame.');
    expect(printed['take gilding book']).toBe('You would need the brush for that.');
    expect(printed['push bell']).toContain('The shop bell rings, twice.');
    expect(printed['wait']).toBe('You wait. The paint still has not dried.');
  });

  it('a `room name:` heading prints as words, as before (OB-86)', () => {
    expect(printed['north'].startsWith('The Back Room\nShelves of tins, every one labelled.')).toBe(true);
  });

  it('a marker in a variant of a cycling phrase is filled in on each pick (OB-94)', () => {
    // Its own run: the same command is typed twice, and `printed` keys by command.
    const run = runCli(['--exec', 'north/examine size pot/examine size pot', '--story', STORY, '--seed', '42']);
    expect(run.status).toBe(0);
    const turns = run.stdout.split(/^> /m).slice(2);
    expect(turns).toHaveLength(2);
    expect(turns[0]).toContain('You turn the size pot over.');
    expect(turns[1]).toContain('You turn the size pot back.');
    expect(run.stdout).not.toContain('{');
    expect(run.stderr).not.toContain('[phrase]');
  });

  it('no platform bracket is printed anywhere outside the verbatim phrase', () => {
    const everything = [opening, ...Object.entries(printed).filter(([command]) => command !== 'read stencil card').map(([, text]) => text)].join('\n');
    expect(everything).not.toMatch(/\[(em|strong|u|center|right|indent|color-yellow|npc|gilt|chalk-hand|br|p)[:=\]]/);
  });
});

describe('a transcript\'s claim reads the text the command line prints (OB-91)', () => {
  let dir: string;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'brackets-heads-'));
  });

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  /** Write a one-command transcript with one claim and run it on the bundle. */
  const claim = (name: string, command: string, text: string): { status: number | null; stdout: string; stderr: string } => {
    const file = join(dir, `${name}.transcript`);
    writeFileSync(file, `title: ${name}\nseed: 42\n---\n\n> ${command}\n[OK: contains "${text}"]\n`, 'utf-8');
    return runCli(['--test', file, '--story', STORY]);
  };

  it('a claim quoting the words passes, across a styled run', () => {
    const run = claim('words', 'wait', 'The paint still has not dried.');
    expect(run.status, `${run.stdout}\n${run.stderr}`).toBe(0);
    expect(run.stdout).toContain('1 passed');
  });

  it('a claim quoting one of the sign\'s lines passes', () => {
    const run = claim('line', 'read sign', 'est. 1887');
    expect(run.status, `${run.stdout}\n${run.stderr}`).toBe(0);
    expect(run.stdout).toContain('1 passed');
  });

  it('a claim that runs two of the sign\'s lines together fails: the break is in the text', () => {
    const run = claim('run-together', 'read sign', 'THE SIGNWRITERest. 1887');
    expect(run.status).not.toBe(0);
    expect(run.stdout + run.stderr).toContain('1 failed');
  });

  it('a claim quoting the brackets fails: they are not printed', () => {
    const run = claim('brackets', 'wait', '[em:still]');
    expect(run.status).not.toBe(0);
  });
});
