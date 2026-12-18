/**
 * rename-emitted-claims.test.ts — renaming a phrase in a test tree's
 * `emitted` claims (`renameEmittedClaims`).
 *
 * Run on the stationer story's own tree, read from disk through the tree's
 * reader and written back through its writer: a bare claim and a claim with
 * a listed thing in front are rewritten; a claim on an unlisted dotted id
 * that ends in the name, and a claim that names anything else, are not; the
 * files written back differ only in the rewritten claims; and renaming back
 * with the list of changed cards touches those cards and no other.
 *
 * Skipped when the test stories are not configured (a published tarball).
 *
 * Owner context: branch-tester test suite (tooling).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  assembleTree,
  renameEmittedClaims,
  segmentTree,
  type TreeCard,
  type TreeDocument,
  type TreeFiles,
} from '../src/tree-document.js';

const testStories = process.env.SHARPEE_TEST_STORIES;
const TREE = testStories ? resolve(testStories, 'stationer/stationer.tests') : undefined;

/** The stationer story's tree files, as they are on disk. */
function stationerFiles(): TreeFiles {
  const files: TreeFiles = {};
  for (const name of readdirSync(TREE!)) {
    if (!name.startsWith('.')) files[name] = readFileSync(resolve(TREE!, name), 'utf8');
  }
  return files;
}

/** The stationer story's tree. */
function stationerTree(): TreeDocument {
  const read = assembleTree(stationerFiles());
  if (read.status !== 'ok') throw new Error(`the stationer tree did not read: ${read.message}`);
  return read.document;
}

/** A card's `states` claims, by the card's id, on the main line. */
function statesOf(document: TreeDocument, cardId: string): string[] | undefined {
  return document.cards.find((card) => card.id === cardId)?.assertions?.states;
}

/** The lines of `after` that differ from the same line of `before`. */
function changedLines(before: string, after: string): string[] {
  const old = before.split('\n');
  return after.split('\n').filter((line, index) => line !== old[index]);
}

describe.skipIf(!TREE || !existsSync(TREE))('renameEmittedClaims on the stationer tree', () => {
  it('the tree holds the three claims this file renames, and one that is not a phrase', () => {
    const tree = stationerTree();
    expect(statesOf(tree, 'staturn1')).toEqual(['emitted till-bell', 'the lamp is on']);
    expect(statesOf(tree, 'staturn2')).toEqual(['emitted price-list.price-note']);
    expect(statesOf(tree, 'staturn3')).toEqual(['emitted price-note']);
  });

  it('rewrites a bare claim and leaves the claim beside it, and every other card, as written', () => {
    const tree = stationerTree();
    const renamed = renameEmittedClaims(tree, 'till-bell', 'shop-bell', []);

    expect(renamed.cards).toEqual(['staturn1']);
    expect(statesOf(renamed.document, 'staturn1')).toEqual(['emitted shop-bell', 'the lamp is on']);
    expect(statesOf(renamed.document, 'staturn2')).toEqual(['emitted price-list.price-note']);
    expect(statesOf(renamed.document, 'staturn3')).toEqual(['emitted price-note']);
  });

  it('rewrites a claim with a listed thing in front, and the bare claim with it', () => {
    const renamed = renameEmittedClaims(stationerTree(), 'price-note', 'price-card', ['price-list']);

    expect(renamed.cards).toEqual(['staturn2', 'staturn3']);
    expect(statesOf(renamed.document, 'staturn2')).toEqual(['emitted price-list.price-card']);
    expect(statesOf(renamed.document, 'staturn3')).toEqual(['emitted price-card']);
  });

  it('leaves a claim on an unlisted dotted id that ends in the name', () => {
    const renamed = renameEmittedClaims(stationerTree(), 'price-note', 'price-card', ['ledger']);

    expect(renamed.cards).toEqual(['staturn3']);
    expect(statesOf(renamed.document, 'staturn2')).toEqual(['emitted price-list.price-note']);
    expect(statesOf(renamed.document, 'staturn3')).toEqual(['emitted price-card']);
  });

  it('does not change the tree it was given', () => {
    const tree = stationerTree();
    const before = segmentTree(tree);
    renameEmittedClaims(tree, 'price-note', 'price-card', ['price-list']);
    expect(segmentTree(tree)).toEqual(before);
  });

  it('the files written back differ from the files read only in the rewritten claims', () => {
    const before = stationerFiles();
    const renamed = renameEmittedClaims(stationerTree(), 'price-note', 'price-card', ['price-list']);
    const after = segmentTree(renamed.document);

    expect(Object.keys(after).sort()).toEqual(Object.keys(before).sort());
    const changedFiles = Object.keys(after).filter((name) => after[name] !== before[name]);
    expect(changedFiles).toEqual(['stamain1.json']);
    expect(changedLines(before['stamain1.json'], after['stamain1.json'])).toEqual([
      '          "emitted price-list.price-card"',
      '          "emitted price-card"',
    ]);
  });

  it('a name no claim uses changes no card and no file', () => {
    const before = stationerFiles();
    const renamed = renameEmittedClaims(stationerTree(), 'lamp', 'lantern', ['price-list']);
    expect(renamed.cards).toEqual([]);
    expect(segmentTree(renamed.document)).toEqual(before);
  });

  it('renaming back with the changed cards touches those cards and no other', () => {
    const renamed = renameEmittedClaims(stationerTree(), 'price-note', 'price-card', ['price-list']);
    // A card recorded after the rename, claiming the new name.
    const recorded: TreeCard = {
      id: 'staturn9',
      type: 'turn',
      command: 'read price list',
      assertions: { states: ['emitted price-card'] },
    };
    const withRecorded: TreeDocument = { ...renamed.document, cards: [...renamed.document.cards, recorded] };

    const back = renameEmittedClaims(withRecorded, 'price-card', 'price-note', ['price-list'], renamed.cards);

    expect(back.cards).toEqual(['staturn2', 'staturn3']);
    expect(statesOf(back.document, 'staturn2')).toEqual(['emitted price-list.price-note']);
    expect(statesOf(back.document, 'staturn3')).toEqual(['emitted price-note']);
    expect(statesOf(back.document, 'staturn9')).toEqual(['emitted price-card']);

    // Without the list, the recorded card is renamed too: the list is what keeps to the rename's own cards.
    const all = renameEmittedClaims(withRecorded, 'price-card', 'price-note', ['price-list']);
    expect(all.cards).toEqual(['staturn2', 'staturn3', 'staturn9']);
  });

  it('renaming there and back leaves every file byte for byte as it was', () => {
    const before = stationerFiles();
    const there = renameEmittedClaims(stationerTree(), 'price-note', 'price-card', ['price-list']);
    const back = renameEmittedClaims(there.document, 'price-card', 'price-note', ['price-list'], there.cards);
    expect(segmentTree(back.document)).toEqual(before);
  });
});

describe('renameEmittedClaims on a tree with a fork', () => {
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
        assertions: { states: ['emitted   bell-rings'] },
        branches: [
          {
            id: 'bran0001',
            cards: [{ id: 'card0003', type: 'turn', command: 'wait', assertions: { states: ['emitted bell-rings'] } }],
          },
        ],
      },
      { id: 'card0004', type: 'turn', command: 'look', assertions: { contains: ['emitted bell-rings'], states: ['bell.location = hall'] } },
    ],
  };

  it('reaches a claim inside a branch and lists the fork card before it', () => {
    const renamed = renameEmittedClaims(forked, 'bell-rings', 'bell-tolls', []);
    expect(renamed.cards).toEqual(['card0002', 'card0003']);
    expect(renamed.document.cards[1].branches![0].cards[0].assertions!.states).toEqual(['emitted bell-tolls']);
  });

  it('keeps what is written before the name, and reads only the states family', () => {
    const renamed = renameEmittedClaims(forked, 'bell-rings', 'bell-tolls', []);
    expect(renamed.document.cards[1].assertions!.states).toEqual(['emitted   bell-tolls']);
    expect(renamed.document.cards[2].assertions).toEqual({ contains: ['emitted bell-rings'], states: ['bell.location = hall'] });
  });

  it('does not change the forked tree it was given, in the fork card or inside the branch', () => {
    const given = structuredClone(forked);
    const renamed = renameEmittedClaims(given, 'bell-rings', 'bell-tolls', []);
    expect(renamed.cards).toEqual(['card0002', 'card0003']);
    expect(given).toEqual(forked);
    expect(given.cards[1].branches![0].cards[0].assertions!.states).toEqual(['emitted bell-rings']);
  });

  it('refuses a name that is empty or holds white space', () => {
    expect(() => renameEmittedClaims(forked, 'bell-rings', '', [])).toThrow(/'to' must be one word/);
    expect(() => renameEmittedClaims(forked, 'bell-rings', 'bell tolls', [])).toThrow(/'to' must be one word/);
    expect(() => renameEmittedClaims(forked, '', 'bell-tolls', [])).toThrow(/'from' must be one word/);
  });

  it('refuses to rename in a card that has no id', () => {
    const noId: TreeDocument = {
      ...forked,
      cards: [{ type: 'turn', command: 'ring bell', assertions: { states: ['emitted bell-rings'] } }],
    };
    expect(() => renameEmittedClaims(noId, 'bell-rings', 'bell-tolls', [])).toThrow(/no id/);
  });
});
