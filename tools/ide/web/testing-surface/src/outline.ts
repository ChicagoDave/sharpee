/**
 * outline.ts — the tree read as a manifest of lines, grouped at its fork
 * points (ADR-353 D1's companion: the pane visits one line, so it needs a way
 * to choose one).
 *
 * Purpose: a derivation from the tree document alone — no engine, no replay,
 * no run. `secret-letter` measures 61 lines behind 53 sibling chips; grouped
 * at their fork points the same tree is 19 headings with a median of two
 * lines each.
 *
 * NAMES are branch-tester's `lineNamesOf` (tree-document.ts), never this
 * file's own: the rarest command a line's siblings lack, or its shape when
 * nothing is rare, and `main line` for the root. The run column, the claims
 * and every CLI report read the same function, so a line has one name
 * everywhere (finding C-1). Measured when the rule lived here, over
 * `secret-letter`: 52 of 60 lines get a distinctive command, 8 get a shape.
 *
 * TURNS: each fork records the turn its card is, counted as the player and
 * the claims count it — typed turns from the start, the opening being turn
 * 0 — so a heading can say where it is ("fork at turn 15", finding C-2).
 *
 * DESTINATIONS are reported only where a line asserts one. An earlier version
 * inherited the fork's location and marked it; that still printed `Alley`
 * against branches that plainly walk away from Alley, and a wrong room with a
 * marker on it is a wrong room. 25 of 60 branches assert no location, and for
 * those the manifest says nothing — which is also the authoring finding.
 *
 * POSITION (ADR-357 D7) is read off the same manifest: each fork records the
 * line its card sits on, so a line's place is the chain of forks from the
 * main line down to it, named by fork command and line name — authored data
 * every line has, unlike the rooms the pane captures only on visit.
 *
 * Public interface: OutlineLine, OutlineFork, Outline, outlineOf(),
 *   narrowOutline(), OutlinePositionStep, OutlinePosition, positionOf().
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

import { lineNamesOf, type LineName, type TreeCard, type TreeDocument } from '@sharpee/branch-tester/tree-document';

/** How a line's name was arrived at. */
export type OutlineNameKind =
  /** The main line. */
  | 'main'
  /** A command few or none of its siblings contain. */
  | 'distinctive'
  /** Nothing in it is rare, so the name describes its shape instead. */
  | 'shape'
  /** The line has no turns yet. */
  | 'empty';

/** One line of the tree as the manifest names it. */
export interface OutlineLine {
  /** The line's id: its first segment's id — the document's root id for the main line. */
  lineId: string;
  /** What this line is, in as few words as the tree allows. */
  name: string;
  nameKind: OutlineNameKind;
  /** The line's own first typed command, absent when it has no turns yet. */
  start?: string;
  /** Its own last typed command. */
  end?: string;
  /**
   * Where it ends — present ONLY when the line itself asserts a location.
   * Absent means the tests never say, never that the line stayed put.
   */
  destination?: string;
  /** How many turn cards the line owns. */
  turns: number;
}

/** One card that carries branches, with the lines hanging off it. */
export interface OutlineFork {
  /** How many forks deep this card sits; the main line's own forks are 0. */
  depth: number;
  /** The turn the fork card is, counted from the start: 0 is the opening. */
  turn: number;
  /** The command on the card the branches fork from. */
  command?: string;
  /** The location in force at that card, asserted or carried down the path. */
  location?: string;
  /** Whether that location was asserted at the fork card itself. */
  locationAsserted: boolean;
  /** The line the fork card sits on — the root's id for the main line's forks. */
  parentLineId: string;
  lines: OutlineLine[];
}

/** One step down the tree to a line: the fork taken, and the line it led to. */
export interface OutlinePositionStep {
  /** The command on the card the line forks from. */
  forkCommand?: string;
  lineId: string;
  /** The line's outline name. */
  name: string;
}

/**
 * Where a line sits: the forks from the main line down to it, in order.
 * Empty steps means the main line itself.
 */
export interface OutlinePosition {
  steps: OutlinePositionStep[];
}

/** The whole manifest. */
export interface Outline {
  root: OutlineLine;
  forks: OutlineFork[];
  /** Lines in the tree, the root included. */
  lineCount: number;
}

/**
 * The outline narrowed to the lines in `keep` (ADR-357 D6, the "failures
 * only" switch; D5's narrowing shape): a fork heading stays exactly when one
 * of its lines stays, so each kept line still shows where it sits among the
 * forks. The root is kept by id like any line; `lineCount` becomes the kept
 * count, so the summary reads the narrowed tree. `root` is always present
 * because the view needs one — `rootKept` says whether to show it.
 *
 * @param outline the full manifest
 * @param keep    the ids of the lines to show
 * @returns the narrowed manifest and whether the root line is among the kept
 */
export function narrowOutline(outline: Outline, keep: ReadonlySet<string>): { outline: Outline; rootKept: boolean } {
  const forks = outline.forks
    .map((fork) => ({ ...fork, lines: fork.lines.filter((line) => keep.has(line.lineId)) }))
    .filter((fork) => fork.lines.length > 0);
  const rootKept = keep.has(outline.root.lineId);
  const lineCount = forks.reduce((n, fork) => n + fork.lines.length, rootKept ? 1 : 0);
  return { outline: { root: outline.root, forks, lineCount }, rootKept };
}

/** `player.location = Northwest Junction` → `Northwest Junction`. */
const PLAYER_LOCATION = /^\s*player\.location\s*=\s*(.+?)\s*$/;

/** The location a card asserts for the player, if it asserts one. */
function assertedLocation(card: TreeCard): string | undefined {
  for (const state of card.assertions?.states ?? []) {
    const match = PLAYER_LOCATION.exec(state);
    if (match) return match[1];
  }
  return undefined;
}

/** A line's own turn cards, in play order. */
function turnsOf(cards: readonly TreeCard[]): TreeCard[] {
  return cards.filter((card) => card.type === 'turn');
}

/**
 * Read one line's manifest row from its cards.
 *
 * @param cards  the line's own cards (not its prefix)
 * @param lineId the line's id (the branch's, or the document's root id)
 * @param names  every line's derived name, from {@link lineNamesOf}
 */
function lineOf(
  cards: readonly TreeCard[],
  lineId: string,
  names: ReadonlyMap<string, LineName>,
): OutlineLine {
  const turns = turnsOf(cards);
  const commands = turns.map((turn) => turn.command ?? '');

  let destination: string | undefined;
  for (const card of turns) {
    const here = assertedLocation(card);
    if (here !== undefined) destination = here;
  }

  const derived = names.get(lineId) ?? { name: lineId, kind: 'distinctive' as const };
  const line: OutlineLine = { lineId, name: derived.name, nameKind: derived.kind, turns: turns.length };
  if (turns.length > 0) {
    line.start = commands[0];
    line.end = commands[commands.length - 1];
  }
  if (destination !== undefined) line.destination = destination;
  return line;
}

/**
 * Derive the manifest from a tree document.
 *
 * @param doc the document, exactly as the model serializes it
 * @returns the root line and every fork point, in document order
 */
export function outlineOf(doc: TreeDocument): Outline {
  const forks: OutlineFork[] = [];

  const walk = (
    cards: readonly TreeCard[],
    lineId: string,
    depth: number,
    turnsBefore: number,
    entering?: string,
  ): void => {
    let here = entering;
    let turn = turnsBefore;
    for (const card of cards) {
      if (card.type === 'turn') turn += 1;
      const asserted = assertedLocation(card);
      if (asserted !== undefined) here = asserted;
      const branches = card.branches ?? [];
      if (branches.length === 0) continue;

      const fork: OutlineFork = {
        depth,
        turn,
        locationAsserted: asserted !== undefined,
        parentLineId: lineId,
        lines: branches.map((branch) => lineOf(branch.cards, branch.id, names)),
      };
      if (card.command !== undefined) fork.command = card.command;
      if (here !== undefined) fork.location = here;
      forks.push(fork);

      for (const branch of branches) walk(branch.cards, branch.id, depth + 1, turn, here);
    }
  };

  const names = lineNamesOf(doc);
  const root = lineOf(doc.cards, doc.id, names);
  walk(doc.cards, doc.id, 0, 0, undefined);

  const lineCount = 1 + forks.reduce((total, fork) => total + fork.lines.length, 0);
  return { root, forks, lineCount };
}

/**
 * Where a line sits in the tree, built from the outline alone — the fork
 * commands and line names are authored data, so every line has a position,
 * visited this session or not (ADR-357 D7).
 *
 * @param outline the manifest {@link outlineOf} derived
 * @param lineId  the line to place
 * @returns the forks from the main line down to it; no steps for the main
 *   line, and no steps for an id the outline does not hold
 */
export function positionOf(outline: Outline, lineId: string): OutlinePosition {
  const forkOf = new Map<string, { fork: OutlineFork; line: OutlineLine }>();
  for (const fork of outline.forks) {
    for (const line of fork.lines) forkOf.set(line.lineId, { fork, line });
  }

  const steps: OutlinePositionStep[] = [];
  const seen = new Set<string>();
  let at = forkOf.get(lineId);
  while (at !== undefined && !seen.has(at.line.lineId)) {
    seen.add(at.line.lineId);
    const step: OutlinePositionStep = { lineId: at.line.lineId, name: at.line.name };
    if (at.fork.command !== undefined) step.forkCommand = at.fork.command;
    steps.unshift(step);
    at = forkOf.get(at.fork.parentLineId);
  }
  return { steps };
}
