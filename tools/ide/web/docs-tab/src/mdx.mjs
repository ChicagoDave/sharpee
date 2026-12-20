/**
 * mdx.mjs — reduces sharpee.net's MDX content to plain markdown.
 *
 * Purpose: the corpus is MDX, but only barely — a survey of every
 *   `content.mdx` under `website/src/app/chord` and `.../learn` finds exactly
 *   two components in use, `<GrammarBlock>` (55) and `<Callout>` (4), plus a
 *   handful of `import`/`export` lines. Everything else is ordinary markdown.
 *   So the tab does not need an MDX engine; it needs those two components
 *   turned into markdown the renderer already handles.
 *
 *   Anything else that looks like JSX is REPORTED, not dropped. A component
 *   added to the website later must fail this build loudly rather than vanish
 *   from the IDE's copy of the page.
 *
 * Public interface: reduceMdx(source, {grammarBlocks, versions, screenshotAlts}),
 *   parseGrammarBlocks(ts), parseScreenshotAlts(tsx).
 * Owner context: tools/ide — the Documentation tab's web bundle.
 */

/**
 * Parse the generated `grammar-blocks.ts` data module.
 *
 * It is generated (`repokit grammar`) and its body is a plain object of
 * double-quoted string pairs, so the object literal is JSON once the TypeScript
 * wrapper is off.
 *
 * @param {string} source contents of website/src/app/chord/stdlib/reference/grammar-blocks.ts
 * @returns {Record<string,string>} action id -> `define action` block text
 * @throws when the module's shape has changed — silently returning {} would
 *   empty 55 grammar blocks out of the stdlib reference with no signal.
 */
export function parseGrammarBlocks(source) {
  const start = source.indexOf('{', source.indexOf('grammarBlocks'));
  const end = source.lastIndexOf('}');
  if (start < 0 || end <= start) {
    throw new Error('grammar-blocks.ts: could not find the grammarBlocks object literal');
  }
  const literal = source.slice(start, end + 1).replace(/,(\s*})$/, '$1');
  return JSON.parse(literal);
}

/**
 * Parse the website's screenshot registry for each image's alt text.
 *
 * The registry is the `SHOTS` object in `screenshot.tsx`: one entry per image,
 * keyed by the name a page gives `<Screenshot>`, each holding its alt text as a
 * double-quoted string on one line. The alt text lives there, with the image,
 * so the tab reads it from there and never keeps a copy.
 *
 * @param {string} source contents of website/src/components/screenshot.tsx
 * @returns {Record<string,string>} screenshot name -> alt text
 * @throws when the module has no `SHOTS` object, when that object has no
 *   entries, or when an entry has no alt string. Returning {} would instead
 *   stop each page that uses a screenshot over a name that is in fact there.
 */
export function parseScreenshotAlts(source) {
  const declared = source.indexOf('const SHOTS');
  const start = declared < 0 ? -1 : source.indexOf('{', declared);
  const end = start < 0 ? -1 : source.indexOf('} as const', start);
  if (start < 0 || end <= start) {
    throw new Error('screenshot.tsx: could not find the SHOTS registry object');
  }
  const body = source.slice(start + 1, end);
  // An entry opens with its quoted name at the start of a line. Each entry runs
  // to the next one, so an alt text may hold braces without ending it early.
  const heads = [...body.matchAll(/^\s*"([^"]+)":\s*\{/gm)];
  if (heads.length === 0) {
    throw new Error('screenshot.tsx: the SHOTS registry holds no screenshots');
  }
  /** @type {Record<string,string>} */
  const alts = {};
  heads.forEach((head, i) => {
    const name = head[1];
    const entry = body.slice(head.index, i + 1 < heads.length ? heads[i + 1].index : body.length);
    const literal = entry.match(/\balt:\s*("(?:[^"\\\n]|\\.)*")/)?.[1];
    if (literal === undefined) {
      throw new Error(`screenshot.tsx: "${name}" has no alt string`);
    }
    try {
      // A double-quoted TypeScript string with no template parts is JSON.
      alts[name] = JSON.parse(literal);
    } catch {
      throw new Error(`screenshot.tsx: the alt string of "${name}" could not be read`);
    }
  });
  return alts;
}

/**
 * Reduce one MDX document to markdown.
 *
 * @param {string} source the `content.mdx` text
 * @param {{grammarBlocks: Record<string,string>, versions: Record<string,string>,
 *   screenshotAlts: Record<string,string>}} context `screenshotAlts` is the
 *   website registry's alt text by screenshot name (parseScreenshotAlts)
 * @returns {{markdown: string, unsupported: string[]}} `unsupported` lists any
 *   JSX left over; a caller that ignores it ships silently-missing content.
 * @throws on a `<GrammarBlock>` naming no action, a `<StatusBarExample>` with a
 *   version missing, and a `<Screenshot>` with no name, with a name the
 *   registry does not hold, or with alt text the image form cannot carry.
 */
export function reduceMdx(source, { grammarBlocks, versions, screenshotAlts }) {
  let text = source.replace(/\r\n/g, '\n');

  // `import x from '…'` / `export const … = …` lines are module plumbing for
  // the website's bundler and have no rendered form.
  text = text.replace(/^(import|export)\s+[^\n]*\n/gm, '');

  // <GrammarBlock action="id" /> — the generated `define action` block,
  // verbatim, as a chord fence. Same content and same code path as every other
  // chord block on the page.
  text = text.replace(/<GrammarBlock\s+action="([^"]+)"\s*\/>/g, (all, action) => {
    const block = grammarBlocks[action];
    if (block === undefined) {
      // Mirrors the website component, which throws at build time on an
      // unknown id rather than rendering an empty block.
      throw new Error(`<GrammarBlock action="${action}">: no such action in grammar-blocks.ts`);
    }
    return '```chord\n' + block + '\n```';
  });

  // <Callout [kind="note"|"warn"] [title="…"]> body </Callout> — an admonition.
  // Both attributes are optional on the website component, so both are optional
  // here. Markdown's nearest primitive is a blockquote, led by the bolded title
  // when there is one.
  text = text.replace(/<Callout\b([^>]*)>\n([\s\S]*?)\n<\/Callout>/g, (all, attrs, body) => {
    const title = attrs.match(/\btitle="([^"]*)"/)?.[1];
    const quoted = body
      .split('\n')
      .map((line) => ('> ' + line.replace(/^\s{0,2}/, '')).trimEnd())
      .join('\n');
    return title ? `> **${title}**\n>\n${quoted}` : quoted;
  });

  // <Screenshot name="dir/file" caption="…" /> — an app screenshot. The website
  // resolves `name` through a registry of static imports; here the name IS the
  // path, because build.mjs copies website/src/images/ into the bundle whole.
  // The alt text comes from that same registry, so the tab describes an image
  // in the words the website does.
  // Attributes are written across several lines in the source, hence [\s\S].
  text = text.replace(/<Screenshot\b([\s\S]*?)\/>/g, (all, attrs) => {
    const name = attrs.match(/\bname="([^"]*)"/)?.[1];
    if (!name) {
      throw new Error('<Screenshot> without a name attribute');
    }
    // Mirrors the website, whose type check refuses a name the registry does
    // not hold. Drawing the image with no description instead is issue 974.
    if (!screenshotAlts || !Object.hasOwn(screenshotAlts, name)) {
      throw new Error(
        `<Screenshot name="${name}">: no such screenshot in website/src/components/screenshot.tsx`,
      );
    }
    const alt = screenshotAlts[name];
    // The alt text travels as a markdown image's label. markdown.mjs ends the
    // label at `]`, lifts a backtick out as code and reads `*` as emphasis, so
    // any of them would break the attribute it is written into.
    if (/[[\]`*\n]/.test(alt)) {
      throw new Error(
        `<Screenshot name="${name}">: its alt text holds [, ], a backtick, * or a line break, ` +
          `which the tab's image form cannot carry`,
      );
    }
    const caption = attrs.match(/\bcaption="([^"]*)"/)?.[1];
    // Markdown image + emphasised caption: the renderer already handles both,
    // and no new HTML path is introduced for one component.
    const img = `![${alt}](images/${name}.png)`;
    return caption ? `${img}\n\n*${caption}*` : img;
  });

  // <StatusBarExample [title="…"] /> — Chord Ava's own status-bar line, as the
  // app prints it (AppIdentity.StatusBarLabel) and as the website component
  // draws it (status-bar-example.tsx), with
  // the repository's real version numbers in it. The website component reads
  // `website/src/lib/versions.json`; so does this build, so the two pages cannot
  // disagree about what shipped. It renders through the website's CodeBlock,
  // whose markdown equivalent is a plain fence.
  text = text.replace(/<StatusBarExample\b([\s\S]*?)\/>/g, (all, attrs) => {
    for (const field of ['chordWriter', 'sharpee', 'chord']) {
      if (!versions?.[field]) {
        throw new Error(`<StatusBarExample>: versions.json has no \`${field}\``);
      }
    }
    // `chordWriter` is the versions file's key for the app's version line
    // (tools/ide/project.yml); the app shipped at it is Chord Ava.
    const line = `Chord Ava ${versions.chordWriter} \u00B7 Sharpee ${versions.sharpee} / Chord ${versions.chord}`;
    const fence = '```\n' + line + '\n```';
    const title = attrs.match(/\btitle="([^"]*)"/)?.[1];
    return title ? `**${title}**\n\n${fence}` : fence;
  });

  // Whatever is left that opens like a component.
  const unsupported = [...new Set((text.match(/<[A-Z][A-Za-z]*/g) ?? []).map((m) => m.slice(1)))];

  return { markdown: text, unsupported };
}
