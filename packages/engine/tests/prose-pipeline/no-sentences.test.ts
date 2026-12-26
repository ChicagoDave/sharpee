/**
 * no-sentences.test.ts: the prose pipeline and the prompt hold no sentence of
 * their own. Every word a player reads is the language package's or the
 * story's, so a story can replace it and another language can supply it
 * (ADR-422 D7). It reads the source: a string with two words in it is a
 * sentence, unless it is an error's or a log's.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SOURCE = resolve(__dirname, '../../src');

/** Every string in the source that a player could read as a sentence. */
function sentencesIn(source: string): string[] {
  const code = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|\s)\/\/.*$/gm, '$1')
    .replace(/(?:console\.\w+|new \w*Error)\((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*\)/g, '');
  const strings = code.match(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g) ?? [];
  return strings.filter((text) => /[A-Za-z]{2,}[^A-Za-z]* [^A-Za-z]*[A-Za-z]/.test(text.replace(/\$\{[^}]*\}/g, 'x')));
}

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? filesUnder(join(dir, entry.name)) : entry.name.endsWith('.ts') ? [join(dir, entry.name)] : []);
}

describe('the engine holds no sentence of its own', () => {
  it('has none in the prose pipeline or in the stage that adds the prompt', () => {
    const files = [...filesUnder(join(SOURCE, 'prose-pipeline')), join(SOURCE, 'turn/render-prose.ts')];
    expect(files.length).toBeGreaterThan(20);
    const found = files.flatMap((file) => sentencesIn(readFileSync(file, 'utf8')).map((text) => `${relative(SOURCE, file)}: ${text}`));
    expect(found).toEqual([]);
  });

  it.each([
    ["const text = `Inside the ${container} you see ${names}.`;", 1],
    ['return `By ${story.author}`;', 1],
    ['return `Story v${story.version}`;', 1],
    ['const last = names.join(", or the ");', 1],
    ["return createBlock(KEY, 'I beg your pardon?');", 1],
    ["console.warn(`[phrase] ${id} failed: ${(e as Error).message}`);", 0],
    ["throw new Error('It needs a language provider.');", 0],
    ["// It's a comment\nrenderLine(context, 'core.command_failed', {}, key);", 0],
  ])('tells a sentence from the rest: %s', (source, count) => {
    expect(sentencesIn(source)).toHaveLength(count);
  });
});
