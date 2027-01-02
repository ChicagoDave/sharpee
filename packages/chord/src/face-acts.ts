/**
 * face-acts.ts — how an act of losing face is written (ADR-423 change 34).
 *
 * Purpose: the six acts are the character manifest's, and five of them read as
 * a sentence after a person's name. The sixth, `caught lying`, needs `is`.
 *
 * A story's own action with the same word takes the line, and `storyActsWithTheseWords`
 * is where that is settled.
 *
 * Public interface: writtenFaceAct(), storyActsWithTheseWords().
 * Owner context: @sharpee/chord (language frontend; browser-safe).
 */
import type { ActionPattern, ActStmt, DefineAction, ExtendAction, LoseFaceStmt, PatternPart, StoryFile } from './ast.js';

/**
 * An act as a line writes it after the person: `admits fault`, `is caught lying`.
 * @param act the act as the manifest spells it
 */
export function writtenFaceAct(act: string): string {
  return act === 'caught lying' ? `is ${act}` : act;
}

/** Whether one part of a grammar line can be one of these words. */
const canBe = (part: PatternPart | undefined, words: ReadonlySet<string>): boolean =>
  part?.kind === 'word' ? words.has(part.word.toLowerCase()) : part?.kind === 'alt' && part.words.some((word) => words.has(word.toLowerCase()));

/** Whether a syntax node gives an action grammar lines. */
const hasGrammar = (node: object): node is DefineAction | ExtendAction =>
  'kind' in node && (node.kind === 'define-action' || node.kind === 'extend-action');

/** Whether a syntax node is a line of losing face. */
const isLoseFace = (node: object): node is LoseFaceStmt => 'kind' in node && node.kind === 'lose-face';

/** Whether a grammar line begins with an act's words: `plead or reason with the target` with `pleads`. */
function beginsWith(pattern: ActionPattern, act: string): boolean {
  const [verb, ...rest] = writtenFaceAct(act).split(' ');
  return canBe(pattern.parts[0], new Set([verb, verb.replace(/s$/, '')])) && rest.every((word, i) => canBe(pattern.parts[i + 1], new Set([word])));
}

/**
 * Make each line of losing face the act of the story's own action, where one
 * begins with the same words. It reads the whole story, every imported file
 * in it, and changes the lines in place. What the action's grammar asks for
 * besides is then asked of the line, as of any other act.
 *
 * @param ast the story, before any pass has read it
 */
export function storyActsWithTheseWords(ast: StoryFile): void {
  const patterns: ActionPattern[] = [];
  const lines: LoseFaceStmt[] = [];
  const visit = (node: object): void => {
    if (hasGrammar(node)) patterns.push(...node.patterns);
    if (isLoseFace(node)) lines.push(node);
    for (const child of Object.values(node)) if (typeof child === 'object' && child !== null) visit(child);
  };
  visit(ast);
  for (const line of lines) {
    if (!patterns.some((pattern) => beginsWith(pattern, line.act))) continue;
    const { words, bodyKind, stmtWhen, span } = line;
    const act: ActStmt = { kind: 'act', words, bodyKind, stmtWhen, span };
    for (const key of Object.keys(line)) Reflect.deleteProperty(line, key);
    Object.assign(line, act);
  }
}
