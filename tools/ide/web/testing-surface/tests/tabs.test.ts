/**
 * tabs.test.ts — the Tests tab's two tabs, Lines and Cards (ADR-411 D3, AC-3).
 *
 * Derived from the Behavior Statement: Lines then Cards, exactly one
 * selected; the Cards tab's title names the line it shows. The label comes
 * from the real TreeSessionModel, so the title is checked against the name
 * every other surface gives the line.
 *
 * Owner context: tools/ide — the testing play surface's web bundle.
 */
import { describe, expect, it } from 'vitest';
import { emptyTreeDocument, type TreeCard, type TreeDocument } from '@sharpee/branch-tester/tree-document';
import { TreeSessionModel } from '../src/model';
import { cardsTabTitle, testsTabsOf } from '../src/tabs';

const card = (id: string, command: string, extra: Partial<TreeCard> = {}): TreeCard => ({
  id, type: 'turn', command, assertions: { contains: [`did ${command}`] }, ...extra,
});

/** A main line of three turns with a two-card branch off the second. */
function document(): TreeDocument {
  return {
    ...emptyTreeDocument('teststory', 42, 'main'),
    cards: [
      { id: 'c-open', type: 'opening' },
      card('c1', 'look'),
      card('c2', 'north', { branches: [{ id: 'side', cards: [card('s1', 'east'), card('s2', 'west')] }] }),
      card('c3', 'south'),
    ],
  };
}

function loaded(): TreeSessionModel {
  const model = new TreeSessionModel('teststory', 42);
  model.load(document());
  return model;
}

describe('cardsTabTitle', () => {
  it('reads `Cards (` and the line\'s name and `)`', () => {
    expect(cardsTabTitle('main line')).toBe('Cards (main line)');
    expect(cardsTabTitle('north · east')).toBe('Cards (north · east)');
  });

  it('titles the main line as the model names it', () => {
    const model = loaded();
    expect(cardsTabTitle(model.labelOf(model.mainLine))).toBe('Cards (main line)');
  });

  it('follows the active line: activating the branch renames the tab to the branch\'s label', () => {
    const model = loaded();
    const before = cardsTabTitle(model.labelOf(model.activeLine));

    expect(model.activateLine('side')).toBe(true);
    const after = cardsTabTitle(model.labelOf(model.activeLine));

    expect(before).toBe('Cards (main line)');
    expect(after).toBe(`Cards (${model.labelOf('side')})`);
    expect(after).not.toBe(before);
  });
});

describe('testsTabsOf', () => {
  it('lists Lines then Cards, the Cards tab titled for the line', () => {
    const tabs = testsTabsOf('cards', 'main line');
    expect(tabs.map((tab) => tab.id)).toEqual(['lines', 'cards']);
    expect(tabs.map((tab) => tab.title)).toEqual(['Lines', 'Cards (main line)']);
  });

  it('selects exactly the tab named, whichever it is', () => {
    expect(testsTabsOf('cards', 'main line').map((tab) => tab.selected)).toEqual([false, true]);
    expect(testsTabsOf('lines', 'main line').map((tab) => tab.selected)).toEqual([true, false]);
  });

  it('keeps the Cards title while Lines is the tab showing', () => {
    expect(testsTabsOf('lines', 'north · east')[1].title).toBe('Cards (north · east)');
  });
});

// Which tab a page opens on, and that picking a line moves from Lines to
// Cards, are the DOM layer's doing (`CardsView.showTab`, called from main.ts).
// They are read off the real Testing page by the app's exit-state run
// (ShellWindow.TestRun.cs, ProbeTestsAsync) and judged by
// tools/ide/check-real-pages.sh; asserting them here would only restate two
// constants.
