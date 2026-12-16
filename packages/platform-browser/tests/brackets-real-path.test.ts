/**
 * brackets-real-path.test.ts — brackets in Chord prose, as a browser page
 * draws them. The `signwriter` test story is compiled and loaded the way the
 * shipped entry loads it and driven through a real `BrowserClient` over a
 * real `GameEngine`; what is read is the DOM the client renders: each span's
 * class, its `data-value`, and its words.
 *
 * A second suite pins the stylesheet to the list: every bracket name the
 * platform has must have a rule in `styles/decorations.css`, or a bracket
 * that reads correctly would be drawn as plain text.
 *
 * Carries `test-stories/signwriter/signwriter.test-set.md` OB-73, OB-76,
 * OB-77, OB-79, OB-80, OB-82, OB-85, OB-88 and OB-90 on a page. What
 * Chromium computes for these classes is a Playwright spec's to read.
 *
 * Public interface: none (a test file).
 * Owner context: platform-browser tests (rule 13a real-path gate for ADR-414
 * D1 on a browser page).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { GameEngine, type Story } from '@sharpee/engine';
import { WorldModel } from '@sharpee/world-model';
import { Parser } from '@sharpee/parser-en-us';
import { LanguageProvider } from '@sharpee/lang-en-us';
import { PerceptionService } from '@sharpee/stdlib';
import { compile } from '@sharpee/chord';
import { createStory } from '@sharpee/story-loader';
import { PLATFORM_VOCABULARY_NAMES } from '@sharpee/text-blocks';

import { BrowserClient } from '../src/BrowserClient';
import type { DOMElements } from '../src/types';

const testStories = process.env.SHARPEE_TEST_STORIES;

/** Mount the element set `chord-browser-entry.ts.template` looks up by id. */
function mountHostElements(): DOMElements {
  const make = <T extends HTMLElement>(tag: string): T => {
    const el = document.createElement(tag) as T;
    document.body.appendChild(el);
    return el;
  };
  const mainWindow = make<HTMLElement>('div');
  const textContent = document.createElement('div');
  mainWindow.appendChild(textContent);
  return {
    statusLocation: make<HTMLElement>('span'),
    statusScore: make<HTMLElement>('span'),
    textContent,
    mainWindow,
    commandInput: make<HTMLInputElement>('input'),
    saveDialog: make<HTMLElement>('div') as unknown as HTMLDialogElement,
    restoreDialog: make<HTMLElement>('div') as unknown as HTMLDialogElement,
    startupDialog: make<HTMLElement>('div') as unknown as HTMLDialogElement,
    saveNameInput: make<HTMLInputElement>('input'),
    saveSlotsListEl: make<HTMLElement>('ul'),
    restoreSlotsListEl: make<HTMLElement>('ul'),
    noSavesMessage: make<HTMLElement>('div'),
    startupSaveInfo: make<HTMLElement>('div'),
    menuBar: make<HTMLElement>('div'),
  };
}

/**
 * Boot the signwriter story through a real client and engine.
 *
 * @returns the engine, to send commands with; the client draws what it sends
 * @throws Error when the story fails the Chord load-time gate
 */
async function bootPage(): Promise<GameEngine> {
  document.body.innerHTML = '';
  const source = readFileSync(join(testStories!, 'signwriter', 'signwriter.story'), 'utf8');
  const compiled = compile(source);
  if (!compiled.ok) {
    const errors = compiled.diagnostics.filter((d) => d.severity === 'error');
    throw new Error(
      `signwriter failed the Chord load-time gate:\n`
      + errors.map((d) => `  ${d.span.line}:${d.span.column} [${d.code}] ${d.message}`).join('\n'),
    );
  }
  const story = createStory(compiled.ir) as unknown as Story;
  const client = new BrowserClient({
    storagePrefix: `brackets-real-path-${process.pid}-`,
    autoSave: false,
    defaultTheme: 'modern-dark',
    themes: [{ id: 'modern-dark', name: 'Modern Dark' }],
    storyInfo: {
      title: story.config.title,
      description: story.config.description || '',
      authors: story.config.authors.join(', '),
      version: '1.0.0',
      buildDate: '2026-12-16T00:00:00Z',
    },
  });
  client.initialize(mountHostElements());

  const world = new WorldModel();
  const language = new LanguageProvider();
  const parser = new Parser(language);
  if (story.extendParser) story.extendParser(parser);
  if (story.extendLanguage) story.extendLanguage(language);
  const engine = new GameEngine({ world, parser, language, perceptionService: new PerceptionService() });

  client.connectEngine(engine, world);
  engine.installStory(story);
  engine.registerSaveRestoreHooks(client.getSaveRestoreHooks());
  await client.start();
  return engine;
}

/** The words of every span with a class, in document order. */
const wordsOf = (className: string): string[] =>
  [...document.querySelectorAll(`span.${className}`)].map((el) => el.textContent ?? '');

/** The spans drawn since `mark`, by class. */
function spansSince(mark: number, className: string): Element[] {
  return [...document.querySelectorAll(`span.${className}`)].slice(mark);
}

describe.skipIf(!testStories)('brackets in Chord prose are drawn as spans with their class (ADR-414 D1)', () => {
  let engine: GameEngine;
  let warn: ReturnType<typeof vi.spyOn>;

  beforeAll(async () => {
    // Watched so the last case can show nothing was reported as unregistered.
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    engine = await bootPage();
  });

  afterAll(() => warn.mockRestore());

  it('the prologue draws a line break span, and a strong span inside a centred one (OB-79, OB-84)', () => {
    const centred = document.querySelector('span.sharpee-center');
    expect(centred).not.toBeNull();
    expect(centred!.children).toHaveLength(1);
    expect(centred!.children[0].className).toBe('sharpee-strong');
    expect(centred!.children[0].textContent).toBe('OPEN TODAY');

    const lineBreak = document.querySelector('span.sharpee-br');
    expect(lineBreak).not.toBeNull();
    expect(lineBreak!.textContent).toBe('');
    expect(lineBreak!.previousSibling?.textContent).toBe('The shop has been shut a week.');
    expect(lineBreak!.nextSibling?.textContent).toBe('The paint has not dried.');
  });

  it('the chapter card draws its title and description with their spans (OB-85)', () => {
    const title = document.querySelector('.sharpee-chapter .sharpee-chapter-title')!;
    expect(title.textContent).toBe('Chapter I: Morning');
    expect([...title.querySelectorAll('span')].map((el) => [el.className, el.textContent])).toEqual([['sharpee-em', 'Morning']]);
    const description = document.querySelector('.sharpee-chapter .sharpee-chapter-description')!;
    expect(description.textContent).toBe('The brushes are stiff and the door is unlocked.');
    expect([...description.querySelectorAll('span')].map((el) => [el.className, el.textContent])).toEqual([['sharpee-u', 'stiff']]);
  });

  it('the story\'s own names are spans with the bare name as their class (OB-82)', async () => {
    await engine.executeTurn('examine jar');
    expect(wordsOf('gilt')).toEqual(['GOLD LEAF']);
    expect(wordsOf('chalk-hand')).toEqual(['do not shake']);
    expect(document.body.textContent).not.toContain('[gilt:');
  });

  it('the first look draws the first-visit text and a `present` phrase with their spans (OB-86, OB-88)', () => {
    expect(wordsOf('sharpee-strong')).toContain('Tuesday');
    expect(wordsOf('sharpee-npc')).toContain('Mrs Aldous');
    expect(wordsOf('sharpee-em')).toContain('twice');
    // The words sit in the page without their brackets.
    expect(document.body.textContent).toContain('You have not opened the shutters since Tuesday.');
    expect(document.body.textContent).not.toContain('[strong:Tuesday]');
  });

  it('each emphasis name is a span with its class (OB-73)', async () => {
    await engine.executeTurn('read sample board');
    for (const [name, words] of [
      ['em', 'italic'],
      ['strong', 'bold'],
      ['u', 'underlined'],
      ['st', 'struck out'],
      ['code', 'fixed-width'],
      ['super', '2'],
      ['sub', '2'],
    ]) {
      expect(wordsOf(`sharpee-${name}`), name).toContain(words);
    }
  });

  it('a layout name is one span for each bracket, and a value is its data-value (OB-76)', async () => {
    const centresBefore = document.querySelectorAll('span.sharpee-center').length;
    const indentsBefore = document.querySelectorAll('span.sharpee-indent').length;
    await engine.executeTurn('read sign');

    const centres = spansSince(centresBefore, 'sharpee-center');
    expect(centres.map((el) => el.textContent)).toEqual(['THE SIGNWRITER', 'All work in oils']);
    expect(centres[0].getAttribute('data-value')).toBeNull();
    expect(centres[1].getAttribute('data-value')).toBe('50');

    const indents = spansSince(indentsBefore, 'sharpee-indent');
    expect(indents.map((el) => el.textContent)).toEqual(['Lettering', 'Gilding']);
    expect(indents[0].getAttribute('data-value')).toBeNull();
    expect(indents[1].getAttribute('data-value')).toBe('2');

    expect(wordsOf('sharpee-right')).toContain('est. 1887');
  });

  it('the two voids are empty spans in the middle of a paragraph (OB-77)', () => {
    const gap = document.querySelector('span.sharpee-p');
    expect(gap).not.toBeNull();
    expect(gap!.textContent).toBe('');
    expect(gap!.previousSibling?.textContent).toBe('and mended.');
    expect(gap!.nextSibling?.textContent).toBe('No job too small.');
    // Both voids sit in the one paragraph: the break before the gap.
    const lineBreaks = [...gap!.parentElement!.querySelectorAll('span.sharpee-br')];
    expect(lineBreaks).toHaveLength(1);
    expect(lineBreaks[0].previousSibling?.textContent).toBe('Signs made');
  });

  it('a value marker inside a bracket is filled in and styled (OB-80)', async () => {
    await engine.executeTurn('examine jar');
    expect(wordsOf('sharpee-strong')).toContain('the gilt jar');
  });

  it('a `detail` phrase is drawn with its span, with no wrapper for the world\'s choice (OB-88)', async () => {
    await engine.executeTurn('switch on lamp');
    await engine.executeTurn('examine lamp');
    const yellow = document.querySelector('span.sharpee-color-yellow');
    expect(yellow?.textContent).toBe('yellow');
    expect(yellow!.parentElement!.textContent).toContain('A brass lamp. It burns with a yellow flame.');
  });

  it('a `verbatim` phrase is drawn as typed, under the one class every verbatim phrase carries (OB-90)', async () => {
    const before = document.querySelectorAll('span.sharpee-verbatim').length;
    await engine.executeTurn('read stencil card');
    const lines = spansSince(before, 'sharpee-verbatim');
    expect(lines.map((el) => el.textContent)).toEqual(['[A]  [B]  [C]', '  [em:cut, not painted]']);
    expect(lines.every((el) => el.children.length === 0)).toBe(true);
  });

  it('nothing on the page was reported as an unregistered bracket', () => {
    expect(warn.mock.calls.map((call) => String(call[0])).filter((line) => line.startsWith('[brackets]'))).toEqual([]);
  });
});

describe('the platform stylesheet has a rule for every bracket name (ADR-414 D8)', () => {
  const stylesheet = readFileSync(join(__dirname, '..', 'styles', 'decorations.css'), 'utf8');

  /** Whether the stylesheet holds a rule whose selector is exactly `.sharpee-<name>`. */
  const hasRule = (css: string, name: string): boolean =>
    css
      // Comments first: one may hold a comma or a brace of its own.
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('}')
      .some((rule) => {
        const open = rule.indexOf('{');
        if (open === -1) return false;
        return rule
          .slice(0, open)
          .split(',')
          .map((selector) => selector.trim())
          .includes(`.sharpee-${name}`);
      });

  it.each(PLATFORM_VOCABULARY_NAMES.map((name) => [name]))('%s', (name) => {
    expect(hasRule(stylesheet, name)).toBe(true);
  });

  it('the check finds a missing rule: a name the stylesheet does not have is reported', () => {
    expect(hasRule(stylesheet, 'not-a-platform-name')).toBe(false);
    // And a rule for a longer name is not mistaken for the shorter one.
    expect(hasRule('.sharpee-color-red { color: red; }', 'color')).toBe(false);
    expect(hasRule('.sharpee-color-red { color: red; }', 'color-red')).toBe(true);
  });
});
