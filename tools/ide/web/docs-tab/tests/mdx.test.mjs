/**
 * mdx.test.mjs — reducing sharpee.net's MDX to markdown.
 *
 * The two components the corpus uses, the module plumbing that must not reach
 * the page, and — most important — the report of anything left over. A
 * component the website adds later must fail the bundle loudly; if `unsupported`
 * ever goes quiet, pages lose content in the IDE with no signal at all.
 * Owner context: tools/ide — Tests.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { reduceMdx, parseGrammarBlocks, parseScreenshotAlts } from '../src/mdx.mjs';
import { renderMarkdown } from '../src/markdown.mjs';

const grammarBlocks = {
  'if.action.looking': 'define action looking\n  grammar\n    look\n    l',
};

const screenshotAlts = {
  'chord-writer/play': 'The Chord Ava window with a story open and playing.',
  'chord-writer/quoted': 'A card headed "define phrase".',
  'chord-writer/bracketed': 'A list [of names].',
};

const reduce = (source) => reduceMdx(source, { grammarBlocks, screenshotAlts });

describe('parseGrammarBlocks', () => {
  it('reads the generated data module', () => {
    const source = `
/** header */
export const grammarBlocks: Record<string, string> = {
  "if.action.looking": "define action looking\\n  grammar\\n    look",
  "if.action.taking": "define action taking",
};
`;
    const parsed = parseGrammarBlocks(source);
    expect(parsed['if.action.looking']).toBe('define action looking\n  grammar\n    look');
    expect(parsed['if.action.taking']).toBe('define action taking');
  });

  it('REJECTS a module whose shape changed rather than returning nothing', () => {
    // Returning {} here would empty 55 grammar blocks out of the stdlib
    // reference with no error anywhere.
    expect(() => parseGrammarBlocks('export const somethingElse = 1;')).toThrow();
  });
});

describe('parseScreenshotAlts', () => {
  const registry = `
const SHOTS = {
  "chord-writer/play": {
    src: play,
    kind: "window",
    alt: "The window, with the story's first room.",
  },
  "chord-writer/phrase-card": {
    src: phraseCard,
    kind: "detail",
    alt: "A card headed \\"define phrase\\".",
  },
} as const satisfies Record<string, Shot>;
`;

  it('reads each screenshot name and its alt text from the registry', () => {
    expect(parseScreenshotAlts(registry)).toEqual({
      'chord-writer/play': "The window, with the story's first room.",
      'chord-writer/phrase-card': 'A card headed "define phrase".',
    });
  });

  it('reads the website registry as it stands, and every screenshot there has alt text', () => {
    // The real file, not a sample of it: the build reads this one.
    const path = fileURLToPath(
      new URL('../../../../../website/src/components/screenshot.tsx', import.meta.url),
    );
    const alts = parseScreenshotAlts(readFileSync(path, 'utf8'));
    expect(Object.keys(alts)).toContain('chord-writer/play');
    for (const [name, alt] of Object.entries(alts)) {
      expect(alt.trim(), name).not.toBe('');
    }
  });

  it('REJECTS a module with no SHOTS registry rather than returning nothing', () => {
    // Returning {} would stop every page that uses a screenshot one at a time,
    // each naming a missing screenshot, when the registry's shape is the cause.
    expect(() => parseScreenshotAlts('export const somethingElse = 1;')).toThrow(/SHOTS/);
  });

  it('REJECTS a registry with no entries', () => {
    expect(() => parseScreenshotAlts('const SHOTS = {\n} as const;')).toThrow(/no screenshots/);
  });

  it('REJECTS an entry with no alt string, naming it', () => {
    const source = 'const SHOTS = {\n  "chord-writer/play": {\n    src: play,\n    kind: "window",\n  },\n} as const;';
    expect(() => parseScreenshotAlts(source)).toThrow(/"chord-writer\/play" has no alt/);
  });
});

describe('reduceMdx', () => {
  it('prints the status-bar line as Chord Ava prints it, from the versions it is handed', () => {
    // AppIdentity.StatusBarLabel: the product name and its version, then the toolchain.
    const versions = { chordWriter: '3.0.0', sharpee: '5.8.1', chord: '4.3.0' };
    const { markdown, unsupported } = reduceMdx('<StatusBarExample />', { grammarBlocks, versions });
    expect(markdown).toBe('```\nChord Ava 3.0.0 · Sharpee 5.8.1 / Chord 4.3.0\n```');
    expect(unsupported).toEqual([]);
  });

  it('REJECTS a status-bar line when the versions file lacks one of its three numbers', () => {
    const versions = { chordWriter: '3.0.0', sharpee: '5.8.1' };
    expect(() => reduceMdx('<StatusBarExample />', { grammarBlocks, versions })).toThrow(/no `chord`/);
  });

  it('turns a Screenshot into an image the tab draws, with the registry alt text and its caption under it', () => {
    // The reducer and the renderer together: the first page to use a
    // screenshot (2026-12-19) showed `![](images/…)` as text in the tab, and
    // until 2026-12-20 the image was drawn with empty alt text (issue 974).
    const { markdown, unsupported } = reduce(
      '<Screenshot name="chord-writer/play" caption="The window." />',
    );
    expect(markdown).toBe(
      '![The Chord Ava window with a story open and playing.](images/chord-writer/play.png)\n\n*The window.*',
    );
    expect(unsupported).toEqual([]);
    const html = renderMarkdown(markdown);
    expect(html).toContain(
      '<p><img src="images/chord-writer/play.png" alt="The Chord Ava window with a story open and playing."></p>',
    );
    expect(html).toContain('<p><em>The window.</em></p>');
    expect(html).not.toContain('![');
  });

  it('keeps a double quote in the alt text inside the attribute', () => {
    const { markdown } = reduce('<Screenshot name="chord-writer/quoted" />');
    expect(renderMarkdown(markdown)).toContain(
      '<img src="images/chord-writer/quoted.png" alt="A card headed &quot;define phrase&quot;.">',
    );
  });

  it('REJECTS a Screenshot with no name', () => {
    expect(() => reduce('<Screenshot caption="The window." />')).toThrow(/without a name/);
  });

  it('REJECTS a Screenshot the registry does not hold, naming it', () => {
    // The website stops at its type check on an unknown name; the tab must not
    // draw the image with no description instead.
    expect(() => reduce('<Screenshot name="chord-writer/nope" />')).toThrow(
      /name="chord-writer\/nope".*no such screenshot/,
    );
  });

  it('REJECTS a Screenshot when no registry was handed in', () => {
    expect(() => reduceMdx('<Screenshot name="chord-writer/play" />', { grammarBlocks })).toThrow(
      /no such screenshot/,
    );
  });

  it('REJECTS alt text the image form cannot carry, naming the screenshot', () => {
    expect(() => reduce('<Screenshot name="chord-writer/bracketed" />')).toThrow(
      /name="chord-writer\/bracketed".*cannot carry/,
    );
  });

  it('expands GrammarBlock into a verbatim chord fence', () => {
    const { markdown } = reduce('<GrammarBlock action="if.action.looking" />');
    expect(markdown).toBe(
      '```chord\ndefine action looking\n  grammar\n    look\n    l\n```',
    );
  });

  it('REJECTS an unknown action id', () => {
    // Mirrors the website component, which throws at build time rather than
    // rendering an empty block.
    expect(() => reduce('<GrammarBlock action="if.action.nope" />')).toThrow(/no such action/);
  });

  it('renders a titled Callout as a blockquote led by the title', () => {
    const { markdown } = reduce(
      '<Callout title="Where the platform comes from">\n  A story project declares\n  its own dependency.\n</Callout>',
    );
    expect(markdown).toBe(
      '> **Where the platform comes from**\n>\n> A story project declares\n> its own dependency.',
    );
  });

  it('renders an untitled Callout — both attributes are optional', () => {
    // `<Callout kind="note">` with no title appears in the corpus and was
    // missed by the first pass; the build gate is what caught it.
    const { markdown, unsupported } = reduce('<Callout kind="note">\n  Just a note.\n</Callout>');
    expect(markdown).toBe('> Just a note.');
    expect(unsupported).toEqual([]);
  });

  it('drops import and export lines', () => {
    const { markdown } = reduce('import X from "y";\nexport const a = 1;\nReal prose.\n');
    expect(markdown).toBe('Real prose.\n');
  });

  it('REPORTS a component it does not know instead of dropping it', () => {
    const { unsupported } = reduce('<SomethingNew foo="bar" />\n');
    expect(unsupported).toEqual(['SomethingNew']);
  });

  it('does not mistake prose or code for a component', () => {
    const { unsupported } = reduce('Use `a < b` and see <https://x.test>.\n');
    expect(unsupported).toEqual([]);
  });
});
