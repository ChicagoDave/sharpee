/**
 * rename-emitted.test.ts — the Testing page's half of renaming a phrase
 * (`renameEmittedStep`, `TreeSessionModel.renameEmitted`).
 *
 * Run on the stationer story's own tree, loaded into the page's model as a
 * reopen loads it. What the page posts after a rename is the difference
 * between the files it last posted and the model's files now
 * (`diffTreeFiles`, the same call the page's `update` makes), followed by
 * the step's answer as the `renamed` post; both are asserted here.
 *
 * Owner context: tools/ide — the testing play surface's test suite.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { assembleTree, diffTreeFiles, type TreeFiles } from '@sharpee/branch-tester/tree-document';
import { TreeSessionModel } from '../src/model';
import { readRenameRequest, renameEmittedStep, type RenamePageState } from '../src/rename-emitted';

const TREE = resolve(fileURLToPath(new URL('.', import.meta.url)), '../../../../../test-stories/stationer/stationer.tests');
const IDLE: RenamePageState = { busy: false, writeLocked: false };

/** The stationer story's tree files, as they are on disk. */
function stationerFiles(): TreeFiles {
  const files: TreeFiles = {};
  for (const name of readdirSync(TREE)) {
    if (!name.startsWith('.')) files[name] = readFileSync(resolve(TREE, name), 'utf8');
  }
  return files;
}

/** The page's model holding the stationer tree, and the files it would diff its next post against. */
function loadedPage(): { model: TreeSessionModel; posted: TreeFiles } {
  const posted = stationerFiles();
  const read = assembleTree(posted);
  if (read.status !== 'ok') throw new Error(`the stationer tree did not read: ${read.message}`);
  const model = new TreeSessionModel(read.document.story, read.document.seed);
  model.load(read.document);
  return { model, posted };
}

/** The lines of `after` that differ from the same line of `before`. */
function changedLines(before: string, after: string): string[] {
  const old = before.split('\n');
  return after.split('\n').filter((line, index) => line !== old[index]);
}

describe('renameEmittedStep on the stationer tree', () => {
  it('posts the one changed file and lists the changed cards', () => {
    const { model, posted } = loadedPage();

    const answer = renameEmittedStep(model, { from: 'price-note', to: 'price-card', things: ['price-list'] }, IDLE);

    expect(answer).toEqual({ cards: ['staturn2', 'staturn3'] });
    const { written, removed } = diffTreeFiles(posted, model.files());
    expect(Object.keys(written)).toEqual(['stamain1.json']);
    expect(removed).toEqual([]);
    expect(changedLines(posted['stamain1.json'], written['stamain1.json'])).toEqual([
      '          "emitted price-list.price-card"',
      '          "emitted price-card"',
    ]);
  });

  it('keeps every card the object it was, so the cards on screen stay bound', () => {
    const { model } = loadedPage();
    const before = [...model.document.cards];

    renameEmittedStep(model, { from: 'till-bell', to: 'shop-bell', things: [] }, IDLE);

    expect(model.document.cards.map((card, index) => card === before[index])).toEqual([true, true, true, true]);
    expect(model.document.cards[1].assertions?.states).toEqual(['emitted shop-bell', 'the lamp is on']);
  });

  it('renaming back with the changed cards puts every file back and leaves a card recorded since', () => {
    const { model, posted } = loadedPage();
    const there = renameEmittedStep(model, { from: 'price-note', to: 'price-card', things: ['price-list'] }, IDLE);
    if (!('cards' in there)) throw new Error('the rename was refused');
    // A card recorded after the rename, claiming the new name.
    model.document.cards.push({ id: 'staturn9', type: 'turn', command: 'read price list', assertions: { states: ['emitted price-card'] } });

    const back = renameEmittedStep(
      model,
      { from: 'price-card', to: 'price-note', things: ['price-list'], cards: there.cards },
      IDLE,
    );

    expect(back).toEqual({ cards: ['staturn2', 'staturn3'] });
    expect(model.document.cards[4].assertions?.states).toEqual(['emitted price-card']);
    expect(model.document.cards[2].assertions?.states).toEqual(['emitted price-list.price-note']);
    expect(model.document.cards[3].assertions?.states).toEqual(['emitted price-note']);
    // Without the recorded card, the tree is byte for byte what it was before the rename.
    model.document.cards.pop();
    expect(model.files()).toEqual(posted);
  });

  it('a name no claim uses answers with no cards and changes no file', () => {
    const { model, posted } = loadedPage();
    const answer = renameEmittedStep(model, { from: 'lamp', to: 'lantern', things: [] }, IDLE);
    expect(answer).toEqual({ cards: [] });
    expect(diffTreeFiles(posted, model.files())).toEqual({ written: {}, removed: [] });
  });

  it('is refused, changing nothing, while the page is busy or the tree must not be written', () => {
    const request = { from: 'price-note', to: 'price-card', things: ['price-list'] };
    for (const [state, refused] of [
      [{ busy: true, writeLocked: false }, 'busy'],
      [{ busy: false, writeLocked: true }, 'locked'],
      [{ busy: true, writeLocked: true }, 'locked'],
    ] as const) {
      const { model, posted } = loadedPage();
      expect(renameEmittedStep(model, request, state)).toEqual({ refused });
      expect(diffTreeFiles(posted, model.files())).toEqual({ written: {}, removed: [] });
    }
  });

  it('is refused, changing nothing, when the request is not a rename request', () => {
    for (const value of [
      undefined,
      'price-note',
      { from: 'price-note', to: 'price-card' },
      { from: 'price-note', to: 'price card', things: [] },
      { from: '', to: 'price-card', things: [] },
      { from: 'price-note', to: 'price-card', things: [3] },
      { from: 'price-note', to: 'price-card', things: [], cards: 'staturn2' },
    ]) {
      const { model, posted } = loadedPage();
      expect(renameEmittedStep(model, value, IDLE)).toEqual({ refused: 'malformed' });
      expect(diffTreeFiles(posted, model.files())).toEqual({ written: {}, removed: [] });
    }
  });
});

describe('readRenameRequest', () => {
  it('reads the four fields and drops anything else', () => {
    expect(readRenameRequest({ from: 'a', to: 'b', things: ['t'], cards: ['c'], extra: 1 })).toEqual({
      from: 'a',
      to: 'b',
      things: ['t'],
      cards: ['c'],
    });
    expect(readRenameRequest({ from: 'a', to: 'b', things: [] })).toEqual({ from: 'a', to: 'b', things: [] });
  });
});
