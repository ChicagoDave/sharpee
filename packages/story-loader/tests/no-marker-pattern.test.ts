/**
 * no-marker-pattern.test.ts — the loader holds no pattern of its own that
 * finds `{name}` markers: which markers are phrases is the compiler's answer
 * (ADR-415 D11). Every regular expression written under `src/` is run against
 * marker-shaped probes; one that matches a whole `{…}` fails the test.
 *
 * The source is read with TypeScript 7.1's own API: `typescript/sync` parses
 * each file and `typescript/ast` tells the nodes apart. The bare `typescript`
 * import holds no compiler API from 7.0 on.
 *
 * Public interface: test suite only.
 * Owner context: @sharpee/story-loader tests.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  isCallExpression,
  isNewExpression,
  isNoSubstitutionTemplateLiteral,
  isRegularExpressionLiteral,
  isStringLiteral,
  type Node,
} from 'typescript/ast';
import { API } from 'typescript/sync';
import { afterAll, describe, expect, it } from 'vitest';

/** Two names, so a pattern cannot pass by fitting only one shape of name. */
const PROBES = ['a {x} b', 'a {lantern-night9} b'];

/** One compiler for the suite's parses, closed when the suite ends. */
const api = new API();
afterAll(() => api.close());

/** The patterns in one file that match a whole marker of an arbitrary name. */
function markerPatterns(file: string): string[] {
  const retained = api.createSourceFile(file, readFileSync(file, 'utf8'));
  const source = retained.sourceFile;
  const found: string[] = [];
  const check = (written: string, pattern: RegExp): void => {
    const matches = PROBES.some((probe) => {
      const hit = pattern.exec(probe)?.[0];
      return hit !== undefined && hit.startsWith('{') && hit.endsWith('}');
    });
    if (matches) found.push(written);
  };
  const visit = (node: Node): void => {
    if (isRegularExpressionLiteral(node)) {
      const end = node.text.lastIndexOf('/');
      check(node.text, new RegExp(node.text.slice(1, end), node.text.slice(end + 1).replace(/[gy]/g, '')));
    } else if ((isNewExpression(node) || isCallExpression(node)) && node.expression.getText(source) === 'RegExp') {
      const first = node.arguments?.[0];
      if (first && (isStringLiteral(first) || isNoSubstitutionTemplateLiteral(first))) check(first.text, new RegExp(first.text));
    }
    node.forEachChild(visit);
  };
  try {
    visit(source);
  } finally {
    retained.dispose();
  }
  return found;
}

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? sources(join(dir, entry.name)) : entry.name.endsWith('.ts') ? [join(dir, entry.name)] : [],
  );

describe('the loader decides no marker for itself', () => {
  it('finds the pattern in a file that scans for markers', () => {
    expect(markerPatterns(resolve(__dirname, 'fixtures/scans-description-markers.ts'))).toEqual(['/\\{([a-z][a-z0-9-]*)\\}/g']);
  });

  it('finds no such pattern anywhere under src', () => {
    const files = sources(resolve(__dirname, '../src'));
    expect(files.length).toBeGreaterThan(20);
    expect(files.flatMap((file) => markerPatterns(file).map((pattern) => `${file}: ${pattern}`))).toEqual([]);
  });
});
