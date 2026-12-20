/**
 * sync-chord-manual-companion.test.ts — the site's companion-folder publisher,
 * `website/scripts/sync-chord-manual-companion.mjs`.
 *
 * Two layers. `publishEdition` is driven on scratch directories, where a
 * refused edition can be built. The command itself is then run as the site
 * build runs it, on the real `tutorials/relighting/` folders, writing the real
 * (git-ignored, rebuilt on every site build) copies under
 * `website/public/chord-manual/`.
 *
 * Needs nothing built: the script reads only source folders.
 *
 * Owner context: repo tooling; website build tooling under test.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inflateRawSync } from 'node:zlib';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

interface Edition {
  version: string;
  source: string;
  dest: string;
}
interface Published {
  folders: number;
  zipBytes: number;
}
interface IndexFolder {
  folder: string;
  zip: string;
  zipBytes: number;
  files: string[];
}
interface CompanionIndex {
  version: string;
  folders: IndexFolder[];
}
interface CompanionScript {
  EDITIONS: string[];
  publishEdition(edition: Edition): Published;
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const scriptPath = join(root, 'website', 'scripts', 'sync-chord-manual-companion.mjs');
const script: CompanionScript = await import(pathToFileURL(scriptPath).href);

/** Write `text` at `path`, making its directories. */
function put(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

/** The index a publish wrote under `dest`. */
function readIndex(dest: string): CompanionIndex {
  return JSON.parse(readFileSync(join(dest, 'index.json'), 'utf-8'));
}

/**
 * The entries of a zip the script wrote, name to bytes, read from its local
 * headers in order (the script stores sizes there and writes no extra field).
 */
function unzip(archive: Buffer): Map<string, Buffer> {
  const entries = new Map<string, Buffer>();
  let offset = 0;
  while (archive.readUInt32LE(offset) === 0x04034b50) {
    const compressedSize = archive.readUInt32LE(offset + 18);
    const nameLength = archive.readUInt16LE(offset + 26);
    const extraLength = archive.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const dataStart = nameStart + nameLength + extraLength;
    const name = archive.subarray(nameStart, nameStart + nameLength).toString('utf-8');
    entries.set(name, inflateRawSync(archive.subarray(dataStart, dataStart + compressedSize)));
    offset = dataStart + compressedSize;
  }
  return entries;
}

/** The `chapter-NN` and `part-N` directories under `dir`, sorted. */
function companionFolders(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^(chapter|part)-\d+$/.test(entry.name))
    .map((entry) => entry.name)
    .sort();
}

let scratch: string;
let source: string;
let dest: string;

beforeEach(() => {
  scratch = mkdtempSync(join(tmpdir(), 'companion-sync-'));
  source = join(scratch, 'source');
  dest = join(scratch, 'dest');
  put(join(source, 'chapter-05', 'relighting.story'), 'story "Five"\n');
  put(join(source, 'chapter-05', 'relighting.tests', 'manifest.json'), '{"seed":5}\n');
  put(join(source, 'chapter-05', 'dist', 'game.js'), 'built');
  put(join(source, 'chapter-05', 'node_modules', 'left', 'index.js'), 'installed');
  put(join(source, 'chapter-05', '.sharpee-cache'), 'hidden');
  put(join(source, 'part-1', 'relighting.story'), 'story "Part one"\n');
  put(join(source, 'notes', 'relighting.story'), 'story "Not a companion folder"\n');
});

afterEach(() => {
  rmSync(scratch, { recursive: true, force: true });
});

describe('publishEdition', () => {
  it('writes every publishable file at the same relative path with the same bytes', () => {
    script.publishEdition({ version: '9.9.9', source, dest });

    expect(readFileSync(join(dest, 'chapter-05', 'relighting.story'), 'utf-8')).toBe('story "Five"\n');
    expect(readFileSync(join(dest, 'chapter-05', 'relighting.tests', 'manifest.json'), 'utf-8')).toBe('{"seed":5}\n');
    expect(readFileSync(join(dest, 'part-1', 'relighting.story'), 'utf-8')).toBe('story "Part one"\n');
  });

  it('leaves out build output, installed packages, dot-files and folders that are not chapters or Parts', () => {
    script.publishEdition({ version: '9.9.9', source, dest });

    expect(existsSync(join(dest, 'chapter-05', 'dist'))).toBe(false);
    expect(existsSync(join(dest, 'chapter-05', 'node_modules'))).toBe(false);
    expect(existsSync(join(dest, 'chapter-05', '.sharpee-cache'))).toBe(false);
    expect(existsSync(join(dest, 'notes'))).toBe(false);
    expect(readdirSync(dest).sort()).toEqual(['chapter-05', 'chapter-05.zip', 'index.json', 'part-1', 'part-1.zip']);
  });

  it('writes a zip of each folder, the folder name at its root, holding the published files', () => {
    script.publishEdition({ version: '9.9.9', source, dest });

    const entries = unzip(readFileSync(join(dest, 'chapter-05.zip')));
    expect([...entries.keys()]).toEqual(['chapter-05/relighting.story', 'chapter-05/relighting.tests/manifest.json']);
    expect(entries.get('chapter-05/relighting.story')?.toString('utf-8')).toBe('story "Five"\n');
    expect(entries.get('chapter-05/relighting.tests/manifest.json')?.toString('utf-8')).toBe('{"seed":5}\n');
  });

  it('writes index.json with the version it was given and each folder, its zip, the zip size and its files', () => {
    const published = script.publishEdition({ version: '9.9.9', source, dest });

    const chapterZip = statSync(join(dest, 'chapter-05.zip')).size;
    const partZip = statSync(join(dest, 'part-1.zip')).size;
    expect(readIndex(dest)).toEqual({
      version: '9.9.9',
      folders: [
        {
          folder: 'chapter-05',
          zip: 'chapter-05.zip',
          zipBytes: chapterZip,
          files: ['relighting.story', 'relighting.tests/manifest.json'],
        },
        { folder: 'part-1', zip: 'part-1.zip', zipBytes: partZip, files: ['relighting.story'] },
      ],
    });
    expect(published).toEqual({ folders: 2, zipBytes: chapterZip + partZip });
  });

  it('replaces the destination whole, so a folder dropped from the source does not linger', () => {
    put(join(dest, 'chapter-99', 'relighting.story'), 'stale');
    put(join(dest, 'chapter-99.zip'), 'stale');

    script.publishEdition({ version: '9.9.9', source, dest });

    expect(existsSync(join(dest, 'chapter-99'))).toBe(false);
    expect(existsSync(join(dest, 'chapter-99.zip'))).toBe(false);
  });

  it('gives the same zip bytes for the same folder on a second build', () => {
    const again = join(scratch, 'again');
    script.publishEdition({ version: '9.9.9', source, dest });
    script.publishEdition({ version: '9.9.9', source, dest: again });

    expect(readFileSync(join(again, 'chapter-05.zip')).equals(readFileSync(join(dest, 'chapter-05.zip')))).toBe(true);
  });

  describe('refuses, leaving the destination as it was', () => {
    beforeEach(() => {
      put(join(dest, 'chapter-05', 'relighting.story'), 'the last good copy');
    });

    it('when the source directory does not exist', () => {
      const missing = join(scratch, 'no-such-edition');

      expect(() => script.publishEdition({ version: '9.9.9', source: missing, dest })).toThrow(
        `source not found: ${missing}`,
      );
      expect(readFileSync(join(dest, 'chapter-05', 'relighting.story'), 'utf-8')).toBe('the last good copy');
    });

    it('when the source holds no chapter or Part folder', () => {
      const empty = join(scratch, 'empty');
      put(join(empty, 'notes', 'relighting.story'), 'story "Not a companion folder"\n');

      expect(() => script.publishEdition({ version: '9.9.9', source: empty, dest })).toThrow(
        `no chapter-NN or part-N folders under ${empty}`,
      );
      expect(readFileSync(join(dest, 'chapter-05', 'relighting.story'), 'utf-8')).toBe('the last good copy');
    });

    it('when a folder has no .story file at its top level, though an earlier folder is sound', () => {
      put(join(source, 'part-2', 'nested', 'relighting.story'), 'story "Too deep"\n');

      expect(() => script.publishEdition({ version: '9.9.9', source, dest })).toThrow(
        'part-2 holds no .story file at its top level',
      );
      expect(readFileSync(join(dest, 'chapter-05', 'relighting.story'), 'utf-8')).toBe('the last good copy');
      expect(existsSync(join(dest, 'index.json'))).toBe(false);
    });
  });
});

describe('the command, on a tree where one edition is refused', () => {
  it('exits non-zero naming the cause, with the refused edition\'s published copy left as it was', () => {
    // The script finds the repository from its own location, so a copy of it
    // in a scratch tree runs the same entry on that tree's folders.
    const copy = join(scratch, 'website', 'scripts', 'sync-chord-manual-companion.mjs');
    put(copy, readFileSync(scriptPath, 'utf-8'));
    const tutorials = join(scratch, 'tutorials', 'relighting');
    const published = join(scratch, 'website', 'public', 'chord-manual');
    put(join(tutorials, 'chord-v4.1.0', 'chapter-05', 'relighting.story'), 'story "Sound"\n');
    put(join(tutorials, 'chord-v4.3.0', 'chapter-05', 'notes.txt'), 'no story here');
    put(join(published, '4.3.0', 'relighting', 'chapter-05', 'relighting.story'), 'the last good copy');

    const run = spawnSync('node', [copy], { cwd: join(scratch, 'website'), encoding: 'utf-8' });

    expect(run.status).toBe(1);
    expect(run.stderr).toContain('sync-chord-manual-companion: chapter-05 holds no .story file at its top level');
    expect(readFileSync(join(published, '4.3.0', 'relighting', 'chapter-05', 'relighting.story'), 'utf-8')).toBe(
      'the last good copy',
    );
    // The edition before it in the list was sound, and was published.
    expect(readIndex(join(published, '4.1.0', 'relighting')).version).toBe('4.1.0');
  });
});

describe('the command, as the site build runs it', () => {
  it('publishes the 4.1.0, 4.3.0 and 4.4.0 editions side by side, each under its own version', () => {
    // The editions whose books print an address on the site. Named here and
    // not read from the script, so an edition dropped from its list fails.
    const served = ['4.1.0', '4.3.0', '4.4.0'];
    const publicRoot = join(root, 'website', 'public', 'chord-manual');
    // Emptied first, so what is asserted below was written by this run.
    for (const version of served) {
      rmSync(join(publicRoot, version, 'relighting'), { recursive: true, force: true });
    }

    const output = execFileSync('node', [scriptPath], { cwd: join(root, 'website'), encoding: 'utf-8' });

    for (const version of served) {
      const edition = join(root, 'tutorials', 'relighting', `chord-v${version}`);
      const published = join(publicRoot, version, 'relighting');
      const index = readIndex(published);
      const folders = companionFolders(edition);

      expect(index.version).toBe(version);
      expect(index.folders.map((entry) => entry.folder)).toEqual(folders);
      expect(output).toContain(`${folders.length} folders → public/chord-manual/${version}/relighting/`);

      const last = folders[folders.length - 1];
      const story = readFileSync(join(edition, last, 'relighting.story'));
      expect(readFileSync(join(published, last, 'relighting.story')).equals(story)).toBe(true);
      const zipped = unzip(readFileSync(join(published, `${last}.zip`))).get(`${last}/relighting.story`);
      expect(zipped?.equals(story)).toBe(true);
    }
  });
});
