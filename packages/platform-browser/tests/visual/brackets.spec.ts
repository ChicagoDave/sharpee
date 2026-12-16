/**
 * brackets.spec.ts — brackets in Chord prose, as Chromium draws them on a
 * real built page (ADR-414 D1, D3; `test-stories/signwriter/signwriter.test-set.md`
 * OB-83 and OB-92).
 *
 * Owner: @sharpee/platform-browser visual QA.
 *
 * The `signwriter` test story is built by the author tool's own browser
 * build (`packages/devkit/dist/cli.js build <file>`), with its own
 * stylesheet beside it, served over a real http origin, and booted: game.js,
 * the real stylesheets, the real client. Nothing is stubbed. What is read is
 * computed style and layout:
 *
 *  1. An `em` span is italic and a `strong` span bold; a `center` span is a
 *     block with centred text; the text after `[br]` starts lower on the
 *     page than the text before it; a `[center=50:…]` span carries
 *     `data-value="50"` (OB-92).
 *  2. A span with one of the story's own classes takes the rule the story's
 *     stylesheet gives it: `gilt` is letter-spaced (OB-83).
 *  3. The known-failing case (rule 13): the same page with the platform's
 *     decoration rules taken out. The checks of case 1 must fail there, or
 *     they would not be reading the stylesheet at all.
 *
 * The page is built into `.fixtures/brackets/` (git-ignored) from the
 * packages' built output, so run `./repokit build` first when the compiler,
 * the loader or the client has changed. A missing devkit build is an error,
 * not a skip.
 */

import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect, type Page } from '@playwright/test';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, '../../../..');
const DEVKIT_CLI = join(REPO_ROOT, 'packages/devkit/dist/cli.js');
const STORY_DIR = join(REPO_ROOT, 'test-stories/signwriter');
const WORK = join(HERE, '.fixtures', 'brackets');
const PAGE = 'dist/web/signwriter/index.html';

const MIME: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};

let server: Server;
let origin = '';

/**
 * Build the signwriter story's browser page with the author tool.
 *
 * @throws when the devkit CLI is not built, or the build fails
 */
function buildPage(): void {
  if (!existsSync(DEVKIT_CLI)) {
    throw new Error(`${DEVKIT_CLI} is missing — run ./repokit build first.`);
  }
  // The build writes beside the story, so it is given a copy and never the
  // test story's own folder. The story's stylesheet goes with it.
  mkdirSync(join(WORK, 'browser'), { recursive: true });
  const story = join(WORK, 'signwriter.story');
  copyFileSync(join(STORY_DIR, 'signwriter.story'), story);
  copyFileSync(join(STORY_DIR, 'browser', 'signwriter.css'), join(WORK, 'browser', 'signwriter.css'));
  execFileSync(process.execPath, [DEVKIT_CLI, 'build', story], { cwd: WORK, stdio: 'pipe' });
  if (!existsSync(join(WORK, PAGE))) {
    throw new Error(`the build of signwriter wrote no ${PAGE}`);
  }
}

test.beforeAll(async () => {
  test.setTimeout(240_000);
  buildPage();
  server = createServer(async (req, res) => {
    const path = join(WORK, decodeURIComponent((req.url ?? '/').split('?')[0]));
    try {
      const body = await readFile(path);
      res.writeHead(200, { 'content-type': MIME[extname(path)] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise<void>((ready) => server.listen(0, '127.0.0.1', ready));
  const address = server.address();
  origin = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : 0}`;
});

test.afterAll(async () => {
  if (server) await new Promise<void>((done) => server.close(() => done()));
});

/** Load the built page and wait until its opening, prologue included, is on it. */
async function boot(page: Page): Promise<void> {
  await page.goto(`${origin}/${PAGE}`);
  await page.waitForSelector('#command-input', { state: 'attached' });
  await page.waitForSelector('p.sharpee-prologue', { timeout: 30_000 });
}

/** Type one command and wait for a span the reply is known to hold. */
async function say(page: Page, command: string, expects: string): Promise<void> {
  await page.fill('#command-input', command);
  await page.press('#command-input', 'Enter');
  await page.waitForSelector(expects, { timeout: 15_000 });
}

/** What the page computes for the first element matching a selector. */
async function styleOf(page: Page, selector: string): Promise<{ fontStyle: string; fontWeight: number; display: string; textAlign: string; letterSpacing: string }> {
  return page.$eval(selector, (el) => {
    const style = getComputedStyle(el);
    return {
      fontStyle: style.fontStyle,
      fontWeight: Number(style.fontWeight),
      display: style.display,
      textAlign: style.textAlign,
      letterSpacing: style.letterSpacing,
    };
  });
}

/**
 * How far below the text before the prologue's `[br]` the text after it
 * starts, in pixels. Read from the two text nodes' own boxes.
 */
async function dropAfterBreak(page: Page): Promise<number> {
  return page.$eval('p.sharpee-prologue span.sharpee-br', (lineBreak) => {
    const topOf = (node: Node | null): number => {
      const range = document.createRange();
      range.selectNodeContents(node!);
      return range.getBoundingClientRect().top;
    };
    return topOf(lineBreak.nextSibling) - topOf(lineBreak.previousSibling);
  });
}

/**
 * The checks of OB-92 on the opening: emphasis, strength, a centred block
 * and a line break, each read from what the page computed.
 *
 * @throws when any of them does not hold
 */
async function expectDecorationsDrawn(page: Page): Promise<void> {
  expect((await styleOf(page, 'span.sharpee-em')).fontStyle).toBe('italic');
  expect((await styleOf(page, 'span.sharpee-strong')).fontWeight).toBeGreaterThanOrEqual(600);
  const centred = await styleOf(page, 'p.sharpee-prologue span.sharpee-center');
  expect(centred.display).toBe('block');
  expect(centred.textAlign).toBe('center');
  // The text after `[br]` starts most of a line lower than the text before it.
  expect(await dropAfterBreak(page)).toBeGreaterThan(8);
}

test.describe('brackets in Chord prose are drawn as their class says', () => {
  test('emphasis is italic, strong is bold, a centred span is a centred block, and [br] starts a new line (OB-92)', async ({ page }) => {
    await boot(page);
    // PRECONDITION: the opening holds each kind of span the checks read.
    await expect(page.locator('p.sharpee-prologue span.sharpee-center > span.sharpee-strong')).toHaveText('OPEN TODAY');
    await expect(page.locator('p.sharpee-prologue span.sharpee-br')).toHaveCount(1);
    await expect(page.locator('span.sharpee-em').first()).toBeVisible();

    await expectDecorationsDrawn(page);
  });

  test('a value reaches the page beside its class, and the sign\'s layouts each sit on their own line (OB-92)', async ({ page }) => {
    await boot(page);
    await say(page, 'read sign', 'span.sharpee-right');

    await expect(page.locator('span.sharpee-center[data-value="50"]')).toHaveText('All work in oils');
    await expect(page.locator('span.sharpee-indent[data-value="2"]')).toHaveText('Gilding');
    // Five block layouts written one after another are five lines, top to bottom.
    const tops = await page.$$eval(
      'span.sharpee-center:not(p.sharpee-prologue *), span.sharpee-right, span.sharpee-indent',
      (spans) => spans.map((span) => span.getBoundingClientRect().top),
    );
    expect(tops).toHaveLength(5);
    for (let i = 1; i < tops.length; i++) expect(tops[i]).toBeGreaterThan(tops[i - 1]);
    // The right-set line ends at the right, the centred one in the middle.
    expect((await styleOf(page, 'span.sharpee-right')).textAlign).toBe('right');
  });

  test('the chapter card draws its bracket as a span with the platform\'s style (OB-85)', async ({ page }) => {
    await boot(page);
    await expect(page.locator('.sharpee-chapter-title')).toHaveText('Chapter I: Morning');
    expect((await styleOf(page, '.sharpee-chapter-title span.sharpee-em')).fontStyle).toBe('italic');
  });

  test('a span with one of the story\'s own classes takes the story stylesheet\'s rule (OB-83)', async ({ page }) => {
    await boot(page);
    await say(page, 'examine jar', 'span.gilt');

    await expect(page.locator('span.gilt')).toHaveText('GOLD LEAF');
    const gilt = await styleOf(page, 'span.gilt');
    // `letter-spacing: 0.12em` computes to a length; with no rule it is `normal`.
    expect(gilt.letterSpacing).not.toBe('normal');
    expect(Number.parseFloat(gilt.letterSpacing)).toBeGreaterThan(0.5);
    expect((await styleOf(page, 'span.chalk-hand')).fontStyle).toBe('italic');
  });

  test('known-failing: without the platform\'s decoration rules the checks fail', async ({ page }) => {
    // The defect the checks exist to catch: the page ships without the rules.
    let stripped = false;
    await page.route('**/decorations.css', async (route) => {
      const response = await route.fetch();
      const css = await response.text();
      stripped = css.includes('.sharpee-em') && css.includes('.sharpee-center') && css.includes('.sharpee-br');
      await route.fulfill({ response, body: '/* the platform decoration rules, taken out */' });
    });
    await boot(page);
    // PRECONDITION: the rules were there to take out, and the spans are still on the page.
    expect(stripped).toBe(true);
    await expect(page.locator('p.sharpee-prologue span.sharpee-center > span.sharpee-strong')).toHaveText('OPEN TODAY');

    // Each span is now plain inline text, and the line break breaks nothing.
    expect((await styleOf(page, 'span.sharpee-em')).fontStyle).toBe('normal');
    expect((await styleOf(page, 'p.sharpee-prologue span.sharpee-center')).display).toBe('inline');
    expect(Math.abs(await dropAfterBreak(page))).toBeLessThan(1);
    await expect(expectDecorationsDrawn(page)).rejects.toThrow();
  });
});
