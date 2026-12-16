/**
 * prologue-shape.spec.ts — the shape a prologue, and a `verbatim` phrase,
 * keep on a real built page in Chromium (ADR-413 D3 and D4; issues 928, 812).
 *
 * Owner: @sharpee/platform-browser visual QA.
 *
 * Two seeded copies of the `quay` test story are built by the author tool's
 * own browser build (`packages/devkit/dist/cli.js build <file>`), served over
 * a real http origin, and booted: game.js, the real stylesheets, the real
 * client. Nothing is stubbed. What is read is computed layout:
 *
 *  1. `seeded/quay-prologue-paragraphs.story`: the prologue's `{br}` line
 *     sits flush under the line before it, and its second paragraph starts a
 *     paragraph gap below (`quay.test-set.md` OB-69, in a browser).
 *  2. `seeded/quay-verse-turn.story`: the four lines of a `verbatim` phrase
 *     start where they were written, 0, 4, 8 and 4 spaces in, in the
 *     prologue (OB-70) and again when a turn prints the same phrase (OB-72).
 *  3. The known-failing case (rule 13): the same page with the
 *     `.sharpee-verbatim` rule taken out of `decorations.css`. The check of
 *     case 2 must fail there, or it would not be reading the rule at all.
 *
 * The pages are built into `.fixtures/prologue-shape/` (git-ignored) from the
 * packages' built output, so run `./repokit build` first when the loader or
 * the client has changed. A missing devkit build is an error, not a skip.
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
const SEEDED = join(REPO_ROOT, 'test-stories/quay/seeded');
const WORK = join(HERE, '.fixtures', 'prologue-shape');

const PARAGRAPHS = 'quay-prologue-paragraphs';
const VERSE = 'quay-verse-turn';

/** The spaces written before each line of `quay-verse`, in the story's source. */
const VERSE_INDENTS = [0, 4, 8, 4];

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
 * Build one seeded copy's browser page with the author tool.
 *
 * @param copy the copy's file name under `seeded/`, without `.story`
 * @throws when the devkit CLI is not built, or the build fails
 */
function buildPage(copy: string): void {
  if (!existsSync(DEVKIT_CLI)) {
    throw new Error(`${DEVKIT_CLI} is missing — run ./repokit build first.`);
  }
  const dir = join(WORK, copy);
  mkdirSync(dir, { recursive: true });
  // The build writes beside the story, so it is given a copy and never the
  // test story's own folder. Both copies keep the story's id, `quay`.
  const story = join(dir, 'quay.story');
  copyFileSync(join(SEEDED, `${copy}.story`), story);
  execFileSync(process.execPath, [DEVKIT_CLI, 'build', story], { cwd: dir, stdio: 'pipe' });
  if (!existsSync(join(dir, 'dist/web/quay/index.html'))) {
    throw new Error(`the build of ${copy} wrote no dist/web/quay/index.html`);
  }
}

test.beforeAll(async () => {
  test.setTimeout(240_000);
  buildPage(PARAGRAPHS);
  buildPage(VERSE);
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

/** Load a built copy and wait until its opening, prologue included, is on the page. */
async function boot(page: Page, copy: string): Promise<void> {
  await page.goto(`${origin}/${copy}/dist/web/quay/index.html`);
  await page.waitForSelector('#command-input', { state: 'attached' });
  await page.waitForSelector('p.sharpee-prologue', { timeout: 30_000 });
}

/**
 * Where each paragraph's first printed character starts, in pixels from the
 * first paragraph's own start. Read from the glyph's box, so a space that
 * the browser collapsed moves nothing and a space it kept moves the line.
 */
async function lineStarts(page: Page, selector: string): Promise<number[]> {
  const starts = await page.$$eval(selector, (paragraphs) =>
    paragraphs.map((paragraph) => {
      const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
        const at = node.data.search(/\S/);
        if (at < 0) continue;
        const range = document.createRange();
        range.setStart(node, at);
        range.setEnd(node, at + 1);
        return range.getBoundingClientRect().left - paragraph.getBoundingClientRect().left;
      }
      return Number.NaN;
    }),
  );
  return starts.map((start) => start - starts[0]);
}

/** The vertical gap between each paragraph and the one before it. */
async function gapsAbove(page: Page, selector: string): Promise<number[]> {
  const boxes = await page.$$eval(selector, (paragraphs) =>
    paragraphs.map((paragraph) => {
      const box = paragraph.getBoundingClientRect();
      return { top: box.top, bottom: box.bottom };
    }),
  );
  return boxes.slice(1).map((box, index) => box.top - boxes[index].bottom);
}

/**
 * The check of a verse's shape: four lines, each starting as far in as the
 * spaces written before it. One space's width is taken from the second line
 * (4 spaces), and the others are held to it.
 *
 * @param starts the four lines' starts, from `lineStarts`
 */
function expectVerseShape(starts: number[]): void {
  expect(starts).toHaveLength(VERSE_INDENTS.length);
  const space = starts[1] / VERSE_INDENTS[1];
  expect(space).toBeGreaterThan(1);
  starts.forEach((start, line) => {
    expect(Math.abs(start - VERSE_INDENTS[line] * space)).toBeLessThan(0.5);
  });
}

const PROLOGUE_LINES = 'p.sharpee-prologue';
const TURN_VERSE_LINES = 'p[data-message-id="quay-verse"]:not(.sharpee-prologue)';

test.describe('the prologue keeps its shape on a built page', () => {
  test('a {br} line sits flush and the second paragraph starts a paragraph gap below (OB-69)', async ({ page }) => {
    await boot(page, PARAGRAPHS);
    const lines = page.locator(PROLOGUE_LINES);
    await expect(lines).toHaveText([
      'The last ferry left an hour ago,',
      'and someone has to light the lamp.',
      'Nobody else on the quay knows how.',
    ]);

    const [brLine, paragraph] = await gapsAbove(page, PROLOGUE_LINES);
    const lineHeight = await lines.first().evaluate((el) => el.getBoundingClientRect().height);

    expect(Math.abs(brLine)).toBeLessThan(1);
    // A paragraph gap is the blank line a reader sees: most of a line's height.
    expect(paragraph).toBeGreaterThan(lineHeight * 0.5);
  });

  test('a verbatim prologue starts each line where it was written (OB-70)', async ({ page }) => {
    await boot(page, VERSE);
    // The words only: `toHaveText` ignores the spaces around them, which is
    // why the starts below are measured and not read from the text.
    await expect(page.locator(PROLOGUE_LINES)).toHaveText([
      'The last ferry left',
      'an hour ago,',
      'and someone has to light',
      'the lamp.',
    ]);
    // Every line's text is inside the mark, and the mark keeps its spaces.
    const whiteSpace = await page.$$eval(`${PROLOGUE_LINES} > span.sharpee-verbatim`, (spans) =>
      spans.map((span) => getComputedStyle(span).whiteSpace),
    );
    expect(whiteSpace).toEqual(['pre-wrap', 'pre-wrap', 'pre-wrap', 'pre-wrap']);

    expectVerseShape(await lineStarts(page, PROLOGUE_LINES));
    // The lines of one verse stack with no gap between them.
    for (const gap of await gapsAbove(page, PROLOGUE_LINES)) expect(Math.abs(gap)).toBeLessThan(1);
  });

  test('the same verse printed by a turn has the prologue\'s shape, line for line (OB-72)', async ({ page }) => {
    await boot(page, VERSE);
    const inPrologue = await lineStarts(page, PROLOGUE_LINES);
    // PRECONDITION: nothing but the prologue has printed the verse yet.
    await expect(page.locator(TURN_VERSE_LINES)).toHaveCount(0);

    await page.fill('#command-input', 'read notice');
    await page.press('#command-input', 'Enter');
    await expect(page.locator(TURN_VERSE_LINES)).toHaveCount(4);

    const inTurn = await lineStarts(page, TURN_VERSE_LINES);
    expectVerseShape(inTurn);
    inTurn.forEach((start, line) => expect(Math.abs(start - inPrologue[line])).toBeLessThan(0.5));
  });

  test('known-failing: without the .sharpee-verbatim rule the verse check fails', async ({ page }) => {
    // The defect the check exists to catch: the stylesheet ships without the rule.
    let stripped = false;
    await page.route('**/decorations.css', async (route) => {
      const response = await route.fetch();
      const css = await response.text();
      const without = css.replace(/\.sharpee-verbatim\s*\{[^}]*\}/, '');
      stripped = without !== css;
      await route.fulfill({ response, body: without });
    });
    await boot(page, VERSE);
    // PRECONDITION: the rule was there to take out, and is now gone from the page.
    expect(stripped).toBe(true);
    const whiteSpace = await page.$$eval(`${PROLOGUE_LINES} > span.sharpee-verbatim`, (spans) =>
      spans.map((span) => getComputedStyle(span).whiteSpace),
    );
    expect(whiteSpace).toEqual(['normal', 'normal', 'normal', 'normal']);

    const starts = await lineStarts(page, PROLOGUE_LINES);
    // Every line starts at the margin: the spaces collapsed.
    expect(starts).toEqual([0, 0, 0, 0]);
    expect(() => expectVerseShape(starts)).toThrow();
  });
});
