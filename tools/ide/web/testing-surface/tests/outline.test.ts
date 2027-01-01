/**
 * outline.test.ts — the tree read as a manifest of lines (ADR-353).
 *
 * Pins the two judgements the column rests on while the document remains a
 * bundle of whole paths rather than a choice tree. A line is NAMED by the
 * command its siblings are least likely to have, because both obvious
 * alternatives fail on the real tree: the first command names nine of one
 * fork's ten lines `se`, and the first point of divergence names a
 * seven-wait branch "wait". A line's DESTINATION is reported only where it
 * asserts one, because inheriting the fork's room printed `Alley` against
 * branches that walk away from Alley.
 *
 * Both are compensation for the document's shape.
 *
 * One describe runs against the trees of two whole stories. It checks the
 * outline against an independent walk of each tree, not fixed counts.
 */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  assembleTree,
  TREE_DOCUMENT_VERSION,
  type TreeBranch,
  type TreeCard,
  type TreeDocument,
  type TreeFiles,
} from '@sharpee/branch-tester/tree-document';
import { narrowOutline, outlineOf, positionOf } from '../src/outline';
import { forkHeadingText, linesText, verdictMark } from '../src/outline-view';

const turn = (command: string, extra: Record<string, unknown> = {}) =>
  ({ type: 'turn' as const, command, ...extra });

const doc = (cards: unknown[]): TreeDocument =>
  ({ version: TREE_DOCUMENT_VERSION, story: 'mini', seed: 42, id: 'root0000', cards } as TreeDocument);

const at = (location: string) => ({ assertions: { states: [`player.location = ${location}`] } });

/** A fork of sibling command lists, as the document nests them. */
const forkOf = (...branches: string[][]) => ({
  branches: branches.map((commands, i) => ({
    id: `branch${String(i + 1).padStart(2, '0')}`,
    cards: commands.map((c) => turn(c)),
  })),
});

describe('outlineOf — structure', () => {
  it('reads the root line from the main line\'s own cards', () => {
    const outline = outlineOf(doc([
      { type: 'opening' },
      { type: 'boot' },
      turn('take lamp'),
      turn('north'),
    ]));

    expect(outline.root.start).toBe('take lamp');
    expect(outline.root.end).toBe('north');
    expect(outline.root.turns).toBe(2);
    expect(outline.forks).toEqual([]);
    expect(outline.lineCount).toBe(1);
  });

  it('groups branches at the card they fork from', () => {
    const outline = outlineOf(doc([
      turn('take lamp', forkOf(['east', 'open door'], ['west'])),
      turn('north'),
    ]));

    expect(outline.forks).toHaveLength(1);
    expect(outline.forks[0].command).toBe('take lamp');
    expect(outline.forks[0].depth).toBe(0);
    expect(outline.forks[0].lines.map(l => l.turns)).toEqual([2, 1]);
    expect(outline.lineCount).toBe(3);
  });

  it('counts depth from the fork, so a nested fork is deeper', () => {
    const outline = outlineOf(doc([
      turn('north', {
        branches: [{ branch: 1, cards: [turn('east', forkOf(['up']))] }],
      }),
    ]));

    expect(outline.forks.map(f => [f.command, f.depth])).toEqual([['north', 0], ['east', 1]]);
  });

  it('yields a root and no forks for an empty document', () => {
    const outline = outlineOf(doc([]));
    expect(outline.forks).toEqual([]);
    expect(outline.lineCount).toBe(1);
    expect(outline.root.turns).toBe(0);
  });
});

describe('outlineOf — naming a line', () => {
  it('names a line by the command its siblings do not have', () => {
    const outline = outlineOf(doc([
      turn('north', forkOf(
        ['se', 'wait', 'ne', 'attack mercenaries'],
        ['se', 'wait', 'ne', 'kick mercenaries'],
      )),
    ]));

    expect(outline.forks[0].lines.map(l => l.name))
      .toEqual(['attack mercenaries', 'kick mercenaries']);
    expect(outline.forks[0].lines.map(l => l.nameKind))
      .toEqual(['distinctive', 'distinctive']);
  });

  it('does not name a line by its first command when siblings share it', () => {
    const outline = outlineOf(doc([
      turn('north', forkOf(['se', 'take rope'], ['se', 'north'], ['se', 'climb'])),
    ]));

    const names = outline.forks[0].lines.map(l => l.name);
    expect(names).toEqual(['take rope', 'north', 'climb']);
    expect(names).not.toContain('se');
  });

  it('prefers the later of two equally rare commands, being more specific', () => {
    const outline = outlineOf(doc([
      turn('north', forkOf(
        ['open hatch', 'descend', 'light lamp'],
        ['wait', 'wait'],
        ['wait', 'wait', 'wait'],
      )),
    ]));

    expect(outline.forks[0].lines[0].name).toBe('light lamp');
  });

  it('describes the SHAPE of a line with nothing rare in it', () => {
    const outline = outlineOf(doc([
      turn('north', forkOf(
        ['se', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait'],
        ['se', 'wait', 'wait', 'ne', 'wait'],
        ['se', 'wait', 'ne', 'wait'],
      )),
    ]));

    const first = outline.forks[0].lines[0];
    // Naming it "wait" would be accurate and useless; naming it by its first
    // command would be "se", which every sibling is.
    expect(first.nameKind).toBe('shape');
    expect(first.name).toBe('se › wait ×7');
  });

  it('elides a long shape rather than filling the pill', () => {
    const outline = outlineOf(doc([
      turn('north', forkOf(
        ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
        // Contains every command the first line does, so nothing in that line
        // is rare and it must fall back to its shape.
        ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'a'],
      )),
    ]));

    // Both shapes elide to the same words, so the sibling position tells
    // them apart — one name never stands for two lines at a fork (C-2).
    expect(outline.forks[0].lines[0].name).toBe('a › b › c › d › e … (1)');
    expect(outline.forks[0].lines[1].name).toBe('a › b › c › d › e … (2)');
    expect(outline.forks[0].lines[0].nameKind).toBe('shape');
  });

  it('says so plainly when a line has no turns yet', () => {
    const outline = outlineOf(doc([turn('north', forkOf([]))]));
    const line = outline.forks[0].lines[0];
    expect(line.nameKind).toBe('empty');
    expect(line.name).toBe('(no turns yet)');
    expect(line.turns).toBe(0);
  });
});

describe('outlineOf — destinations', () => {
  it('reports a destination the line asserts', () => {
    const outline = outlineOf(doc([
      turn('north', {
        ...at('Garden'),
        branches: [{
          branch: 1,
          cards: [turn('east', at('Shed')), turn('look', at('Loft'))],
        }],
      }),
    ]));

    expect(outline.forks[0].lines[0].destination).toBe('Loft');
  });

  it('reports NO destination when the line asserts none, rather than the fork\'s', () => {
    const outline = outlineOf(doc([
      turn('north', {
        ...at('Garden'),
        branches: [{ branch: 1, cards: [turn('ne'), turn('ne'), turn('ne')] }],
      }),
    ]));

    // Three moves north-east from Garden. Inheriting "Garden" here is the
    // wrong-room bug this absence exists to prevent.
    expect(outline.forks[0].lines[0].destination).toBeUndefined();
  });

  it('still carries the location in force onto the fork heading', () => {
    const outline = outlineOf(doc([
      turn('north', { ...at('Garden') }),
      turn('east', forkOf(['up'])),
    ]));

    expect(outline.forks[0].location).toBe('Garden');
    expect(outline.forks[0].locationAsserted).toBe(false);
  });
});

/** A whole story's tree, by its directory from the repository root. Read-only: the files are never written. */
function treeOf(path: string): TreeDocument {
  const directory = resolve(__dirname, '../../../../..', path);
  const files: TreeFiles = {};
  for (const name of readdirSync(directory)) {
    if (!name.startsWith('.')) files[name] = readFileSync(resolve(directory, name), 'utf8');
  }
  const read = assembleTree(files);
  // Not a soft skip: these criteria exist to hold a whole tree, and one that
  // will not parse falsifies them rather than excusing them.
  if (read.status !== 'ok') throw new Error(`${path} did not read: ${read.status} — ${read.message}`);
  return read.document;
}

// Two trees, because no one tree has every shape: the first has a fork inside
// a fork, the second has a line that asserts where it ends.
describe.each([
  ['breadfruit and radio', 'capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests', { nested: true, placed: false }],
  ['fernhill', 'branch-stories/fernhill/fernhill.tests', { nested: false, placed: true }],
])('outlineOf against the tree of a whole story: %s', (_name, path, has) => {
  const document = treeOf(path);

  // The tree grows as the author records, so these assert against an
  // independent walk of the document rather than counts that go stale.
  const branches: TreeBranch[] = [];
  let forkCards = 0;
  const collect = (cards: readonly TreeCard[]): void => {
    for (const card of cards) {
      if (!card.branches?.length) continue;
      forkCards += 1;
      for (const branch of card.branches) {
        branches.push(branch);
        collect(branch.cards);
      }
    }
  };
  collect(document.cards);
  const commandsOf = (branch: TreeBranch): string[] =>
    branch.cards.filter(c => c.type === 'turn').map(c => c.command ?? '');
  const branchById = new Map(branches.map(b => [b.id, b]));

  it('has one line per branch plus the main line, and one fork per branching card', () => {
    const outline = outlineOf(document);
    expect(branches.length).toBeGreaterThan(0);
    expect(outline.lineCount).toBe(branches.length + 1);
    expect(outline.forks).toHaveLength(forkCards);
    expect(outline.forks.flatMap(f => f.lines.map(l => l.lineId)).sort())
      .toEqual(branches.map(b => b.id).sort());
  });

  it('names every branch by one of its own commands, or by its shape', () => {
    for (const line of outlineOf(document).forks.flatMap(f => f.lines)) {
      const commands = commandsOf(branchById.get(line.lineId)!);
      expect(line.name).not.toBe('');
      // A name two siblings share carries its sibling position: `sw (2)`.
      const name = line.name.replace(/ \(\d+\)$/, '');
      if (line.nameKind === 'distinctive') expect(commands).toContain(name);
      else expect(line.nameKind).toBe('shape');
    }
  });

  it('gives the lines of one fork names that differ', () => {
    const forks = outlineOf(document).forks;
    // A fork of several lines occurs on this tree, so this is not vacuous.
    expect(Math.max(...forks.map(f => f.lines.length))).toBeGreaterThan(1);
    for (const fork of forks) expect(new Set(fork.lines.map(l => l.name)).size).toBe(fork.lines.length);
  });

  it('gives a branch the last location it asserts, and none rather than inheriting one', () => {
    const lines = outlineOf(document).forks.flatMap(f => f.lines);
    for (const line of lines) {
      const asserted = branchById.get(line.lineId)!.cards
        .filter(c => c.type === 'turn')
        .flatMap(c => c.assertions?.states ?? [])
        .map(s => /^\s*player\.location\s*=\s*(.+?)\s*$/.exec(s)?.[1])
        .filter((l): l is string => l !== undefined);
      expect(line.destination).toBe(asserted.at(-1));
    }
    // Across the two trees both halves occur, so neither is vacuous.
    expect(lines.some(l => l.destination === undefined)).toBe(true);
    expect(lines.some(l => l.destination !== undefined)).toBe(has.placed);
  });

  it('places every line by a chain of forks that starts on the main line and ends at the line', () => {
    const outline = outlineOf(document);
    const forkOfLine = new Map(outline.forks.flatMap(f => f.lines.map(l => [l.lineId, f] as const)));
    for (const fork of outline.forks) {
      for (const line of fork.lines) {
        const { steps } = positionOf(outline, line.lineId);
        expect(steps.at(-1)).toMatchObject({ lineId: line.lineId, name: line.name });
        expect(forkOfLine.get(steps[0].lineId)!.parentLineId).toBe(document.id);
        // Each step forks from the line before it.
        for (let i = 1; i < steps.length; i++) {
          expect(forkOfLine.get(steps[i].lineId)!.parentLineId).toBe(steps[i - 1].lineId);
        }
      }
    }
    // One of the trees has nested forks, so the chain is not vacuously one step.
    expect(outline.forks.some(f => f.depth > 0)).toBe(has.nested);
  });
});

describe('positionOf — where a line sits (ADR-357 D7)', () => {
  // main line: look · north (fork: [up · west (fork: [dig], [climb])], [south])
  const nested = doc([
    { type: 'opening' },
    { type: 'boot' },
    turn('north', {
      branches: [
        { id: 'upline00', cards: [turn('up'), turn('west', forkOf(['dig'], ['climb']))] },
        { id: 'south000', cards: [turn('south')] },
      ],
    }),
  ]);

  it('gives the main line no steps', () => {
    expect(positionOf(outlineOf(nested), 'root0000').steps).toEqual([]);
  });

  it('gives a first-level branch one step naming its fork command and its own name', () => {
    const { steps } = positionOf(outlineOf(nested), 'south000');
    expect(steps).toHaveLength(1);
    expect(steps[0]).toMatchObject({ forkCommand: 'north', lineId: 'south000' });
  });

  it('gives a nested branch every fork from the main line down, in order', () => {
    const outline = outlineOf(nested);
    const { steps } = positionOf(outline, 'branch02');
    expect(steps.map(s => s.lineId)).toEqual(['upline00', 'branch02']);
    expect(steps.map(s => s.forkCommand)).toEqual(['north', 'west']);
    expect(steps[1].name).toBe('climb');
  });

  it('records the line each fork sits on', () => {
    const outline = outlineOf(nested);
    expect(outline.forks.map(f => [f.command, f.parentLineId])).toEqual([
      ['north', 'root0000'],
      ['west', 'upline00'],
    ]);
  });

  it('gives an id the outline does not hold no steps', () => {
    expect(positionOf(outlineOf(nested), 'nosuchid').steps).toEqual([]);
  });
});

describe('narrowOutline — the failures-only switch keeps lines and the forks above them (ADR-357 D6, AC-8)', () => {
  const tree = doc([
    { type: 'opening' },
    { type: 'boot' },
    { ...turn('take lamp'), ...forkOf(['east', 'look'], ['west']) },
    turn('north'),
  ]);

  it('keeps a kept line with its fork heading, drops a fork whose lines all go, and counts the kept', () => {
    const full = outlineOf(tree);
    expect(full.lineCount).toBe(3);

    const { outline, rootKept } = narrowOutline(full, new Set(['branch02']));
    expect(rootKept).toBe(false);
    expect(outline.forks).toHaveLength(1);
    expect(outline.forks[0].lines.map((line) => line.lineId)).toEqual(['branch02']);
    expect(outline.forks[0].command).toBe('take lamp');
    expect(outline.lineCount).toBe(1);
  });

  it('keeps the root by its id and counts it; an empty set keeps nothing', () => {
    const full = outlineOf(tree);
    const rootOnly = narrowOutline(full, new Set(['root0000']));
    expect(rootOnly.rootKept).toBe(true);
    expect(rootOnly.outline.forks).toEqual([]);
    expect(rootOnly.outline.lineCount).toBe(1);

    const none = narrowOutline(full, new Set());
    expect(none.rootKept).toBe(false);
    expect(none.outline.forks).toEqual([]);
    expect(none.outline.lineCount).toBe(0);
  });
});

describe('fork headings say what they are and where (finding C-2)', () => {
  it('records each fork\'s turn as the player counts it, the opening being turn 0', () => {
    const outline = outlineOf(doc([
      { type: 'opening', ...forkOf(['west'], ['east']) },
      turn('take lamp'),
      turn('north', { ...at('Hive Yard'), ...forkOf(['dig'], ['wait']) }),
    ]));
    expect(outline.forks.map((fork) => fork.turn)).toEqual([0, 2]);
  });

  it('counts a nested fork\'s turn through its prefix', () => {
    const outline = outlineOf(doc([
      turn('look', forkOf(['east', 'north', 'climb'])),
    ]));
    // The branch forks at turn 1; its own cards are turns 2 to 4.
    const nested = outlineOf(doc([
      turn('look', { branches: [{ id: 'outer001', cards: [turn('east'), turn('north', forkOf(['dig'], ['wait']))] }] }),
    ]));
    expect(outline.forks[0].turn).toBe(1);
    expect(nested.forks.map((fork) => fork.turn)).toEqual([1, 3]);
  });

  it('words a heading as "fork at turn N · room", or "fork at the opening"', () => {
    expect(forkHeadingText({ turn: 15, location: 'Hive Yard' })).toBe('fork at turn 15 · Hive Yard');
    expect(forkHeadingText({ turn: 3, location: undefined })).toBe('fork at turn 3');
    expect(forkHeadingText({ turn: 0, location: undefined })).toBe('fork at the opening');
    expect(linesText(1)).toBe('1 line');
    expect(linesText(3)).toBe('3 lines');
  });

  it('names the main line "main line", as every report does (finding C-1)', () => {
    const outline = outlineOf(doc([turn('look', forkOf(['east']))]));
    expect(outline.root.name).toBe('main line');
    expect(outline.root.nameKind).toBe('main');
  });
});

describe('verdict marks — pass and fail never differ by colour alone (#557, finding C-9)', () => {
  it('gives each verdict its own glyph, and none to no result', () => {
    expect(verdictMark('pass')).toBe('✓');
    expect(verdictMark('fail')).toBe('✗');
    expect(verdictMark('unreached')).toBe('–');
    expect(verdictMark('stale')).toBe('?');
    expect(verdictMark('none')).toBe('');
    const marks = (['pass', 'fail', 'unreached', 'stale'] as const).map(verdictMark);
    expect(new Set(marks).size).toBe(marks.length);
  });
});
