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
import {
  assembleTree,
  diffTreeFiles,
  type TreeCard,
  type TreeDocument,
  type TreeFiles,
} from '@sharpee/branch-tester/tree-document';
import { TreeSessionModel } from '../src/model';
import { readRenameRequest, renameEmittedOnPage, renameEmittedStep, type RenamePageState } from '../src/rename-emitted';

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
      { from: 'price-note', to: 'price-card', things: [], id: 7 },
    ]) {
      const { model, posted } = loadedPage();
      expect(renameEmittedStep(model, value, IDLE)).toEqual({ refused: 'malformed' });
      expect(diffTreeFiles(posted, model.files())).toEqual({ written: {}, removed: [] });
    }
  });
});

describe('TreeSessionModel.renameEmitted', () => {
  it('gives a card that was just recorded an id, and renames its claim with the rest', () => {
    const posted = stationerFiles();
    const read = assembleTree(posted);
    if (read.status !== 'ok') throw new Error(`the stationer tree did not read: ${read.message}`);
    let minted = 0;
    const model = new TreeSessionModel(read.document.story, read.document.seed, () => `minted${++minted}`);
    model.load(read.document);
    // A card recorded since the tree was last written: it has no id yet.
    const recorded: TreeCard = { type: 'turn', command: 'read price list', assertions: { states: ['emitted price-note'] } };
    model.document.cards.push(recorded);

    const cards = model.renameEmitted('price-note', 'price-card', ['price-list']);

    expect(recorded.id).toMatch(/^minted\d+$/);
    expect(cards).toEqual(['staturn2', 'staturn3', recorded.id]);
    expect(model.document.cards[4]).toBe(recorded);
    expect(recorded.assertions?.states).toEqual(['emitted price-card']);
  });

  it('renames in a fork card and inside its branch, and writes both segments', () => {
    const forked: TreeDocument = {
      version: 3,
      story: 'mini',
      seed: 7,
      id: 'root0000',
      cards: [
        { id: 'card0001', type: 'opening' },
        {
          id: 'card0002',
          type: 'turn',
          command: 'ring bell',
          assertions: { states: ['emitted bell-rings'] },
          branches: [
            {
              id: 'bran0001',
              cards: [{ id: 'card0003', type: 'turn', command: 'wait', assertions: { states: ['emitted bell-rings', 'the lamp is on'] } }],
            },
          ],
        },
        { id: 'card0004', type: 'turn', command: 'look', assertions: { states: ['emitted door-creaks'] } },
      ],
    };
    const model = new TreeSessionModel(forked.story, forked.seed);
    model.load(forked);
    const before = model.files();
    const fork = model.document.cards[1];
    const inBranch = fork.branches![0].cards[0];

    const cards = model.renameEmitted('bell-rings', 'bell-tolls', []);

    expect(cards).toEqual(['card0002', 'card0003']);
    // The same objects, so the cards on screen stay bound.
    expect(model.document.cards[1]).toBe(fork);
    expect(model.document.cards[1].branches![0].cards[0]).toBe(inBranch);
    expect(fork.assertions?.states).toEqual(['emitted bell-tolls']);
    expect(inBranch.assertions?.states).toEqual(['emitted bell-tolls', 'the lamp is on']);
    expect(model.document.cards[2].assertions?.states).toEqual(['emitted door-creaks']);
    const { written, removed } = diffTreeFiles(before, model.files());
    expect(Object.keys(written).sort()).toEqual(['bran0001.json', 'root0000.json']);
    expect(removed).toEqual([]);

    // Renaming back in the branch's card alone leaves the fork card renamed.
    expect(model.renameEmitted('bell-tolls', 'bell-rings', [], ['card0003'])).toEqual(['card0003']);
    expect(fork.assertions?.states).toEqual(['emitted bell-tolls']);
    expect(inBranch.assertions?.states).toEqual(['emitted bell-rings', 'the lamp is on']);
  });
});

describe('renameEmittedOnPage: the order the shell relies on', () => {
  /** A page that writes down what it is asked to do, and the tree files each redraw would post. */
  function recordingPage(model: TreeSessionModel, posted: TreeFiles) {
    const did: string[] = [];
    const answers: unknown[] = [];
    let last = posted;
    return {
      did,
      answers,
      page: {
        clearUndo: () => did.push('clearUndo'),
        update: () => {
          const { written } = diffTreeFiles(last, model.files());
          last = model.files();
          did.push(`update: ${Object.keys(written).join(',')}`);
        },
        post: (answer: unknown) => {
          answers.push(answer);
          did.push('post');
        },
      },
    };
  }

  it('empties the page\'s own undo, posts the changed file, and answers last', () => {
    const { model, posted } = loadedPage();
    const { did, answers, page } = recordingPage(model, posted);

    renameEmittedOnPage(model, { from: 'price-note', to: 'price-card', things: ['price-list'], id: 'r1' }, IDLE, page);

    expect(did).toEqual(['clearUndo', 'update: stamain1.json', 'post']);
    expect(answers).toEqual([{ cards: ['staturn2', 'staturn3'], id: 'r1' }]);
  });

  it('a refusal, and a rename that changes no card, keep the undo and post only the answer', () => {
    for (const [request, state, answer] of [
      [{ from: 'price-note', to: 'price-card', things: [], id: 'r2' }, { busy: true, writeLocked: false }, { refused: 'busy', id: 'r2' }],
      [{ from: 'lamp', to: 'lantern', things: [], id: 'r3' }, IDLE, { cards: [], id: 'r3' }],
      ['not a request', IDLE, { refused: 'malformed' }],
    ] as const) {
      const { model, posted } = loadedPage();
      const { did, answers, page } = recordingPage(model, posted);

      renameEmittedOnPage(model, request, state, page);

      expect(did).toEqual(['post']);
      expect(answers).toEqual([answer]);
      expect(diffTreeFiles(posted, model.files())).toEqual({ written: {}, removed: [] });
    }
  });
});

describe('the id of a rename request', () => {
  it('comes back in the answer, whether the page renamed or refused', () => {
    const request = { from: 'price-note', to: 'price-card', things: ['price-list'], id: 'r4' };
    expect(renameEmittedStep(loadedPage().model, request, IDLE)).toEqual({ cards: ['staturn2', 'staturn3'], id: 'r4' });
    expect(renameEmittedStep(loadedPage().model, request, { busy: true, writeLocked: false })).toEqual({ refused: 'busy', id: 'r4' });
    expect(renameEmittedStep(loadedPage().model, request, { busy: false, writeLocked: true })).toEqual({ refused: 'locked', id: 'r4' });
  });

  it('comes back when the rest of the request is not a rename request', () => {
    const { model, posted } = loadedPage();
    expect(renameEmittedStep(model, { from: 'price-note', id: 'r5' }, IDLE)).toEqual({ refused: 'malformed', id: 'r5' });
    expect(diffTreeFiles(posted, model.files())).toEqual({ written: {}, removed: [] });
  });
});

describe('readRenameRequest', () => {
  it('reads the five fields and drops anything else', () => {
    expect(readRenameRequest({ from: 'a', to: 'b', things: ['t'], cards: ['c'], id: 'r1', extra: 1 })).toEqual({
      from: 'a',
      to: 'b',
      things: ['t'],
      cards: ['c'],
      id: 'r1',
    });
    expect(readRenameRequest({ from: 'a', to: 'b', things: [] })).toEqual({ from: 'a', to: 'b', things: [] });
  });
});
