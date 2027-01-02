/**
 * adr-423-goals.test.ts — ADR-423 changes 32, 33, 34 and 36 as the compiler
 * reads them: a goal's header and steps, an influence's `while`, the six acts
 * of losing face, and the forms that went (fault 151). Real parser and
 * analyzer.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/chord`.
 */
import { describe, expect, it } from 'vitest';
import { compile } from '../src/index';
import { CHARACTER_MANIFEST } from '../src/character-manifest';
import { writtenFaceAct } from '../src/face-acts';

interface Parts { ann?: string; does?: string; top?: string; start?: string }

const story = ({ ann = '', does = '', top = '', start = '' }: Parts) => `story
  title: T
  authors:
    N
  id: t
  story-version: 0.0.1
${top}
create the Hall
  a room

  A hall.

create Ann
  a person
  in the Hall
  mood calm
  states, reversible: idle, busy
${ann}

create Bea
  a person
  in the Hall
  mood calm

create a bell
  a thing, singular
  in the Hall

  on the player touching
    ${does || 'phrase done'}

create Alex
  a person
  playable
  starts in the Hall

before the game starts
  change the player to Alex
${start}
define phrase done
  Done.
`;

const errors = (parts: Parts) =>
  compile(story(parts)).diagnostics.filter((d) => d.severity === 'error').map((d) => `[${d.code}] ${d.message}`);
const codes = (parts: Parts) => compile(story(parts)).diagnostics.filter((d) => d.severity === 'error').map((d) => d.code);
const ann = (parts: Parts) => {
  const result = compile(story(parts));
  expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return result.ir!.entities.find((e) => e.id === 'ann')!.character!;
};
const goal = (header: string, ...lines: string[]) => `\n  goal act, high${header}\n${lines.map((line) => `    ${line}\n`).join('')}`;
/** Each step's kind, and whether it has a `when`. */
const steps = (...lines: string[]) => ann({ ann: goal('', ...lines) }).goals[0].steps.map((step) =>
  `${step.kind === 'statement' ? step.statement.kind : step.kind}${step.when ? ' when' : ''}`);

describe('a goal\'s header (change 32)', () => {
  it('takes a word for how often, and a `while`, in that order', () => {
    const plain = ann({ ann: goal('', 'act done') }).goals[0];
    expect(plain).not.toHaveProperty('repeat');
    expect(plain).not.toHaveProperty('while');
    expect(ann({ ann: goal(', repeating', 'act done') }).goals[0].repeat).toBe('repeating');
    expect(ann({ ann: goal(', once while Ann is idle', 'act done') }).goals[0]).toMatchObject({ repeat: 'once', while: { kind: 'predicate' } });
    expect(ann({ ann: goal(' while Ann is idle and Bea is here', 'active when Ann is busy', 'act done') }).goals[0])
      .toMatchObject({ while: { kind: 'and' }, activeWhen: { kind: 'predicate' } });
  });

  it('refuses anything else there, and still wants a priority', () => {
    expect(codes({ ann: goal(', twice', 'act done') })).toEqual(['parse.goal-header']);
    expect(codes({ ann: goal(' when Ann is idle', 'act done') })).toEqual(['parse.goal-header']);
    expect(codes({ ann: '\n  goal act, repeating\n    act done\n' })).toEqual(['analysis.unknown-priority']);
    expect(codes({ ann: '\n  goal act\n    act done\n' })).toEqual(['parse.goal-priority']);
  });
});

describe('a goal\'s steps (changes 32 and 34)', () => {
  it('may be a change, a feeling, a move and an act of losing face', () => {
    expect(steps('change Ann to busy', 'change Bea\'s mood to angry', 'change the player to Alex', 'make Ann trust Bea', 'make Ann stop trusting Bea',
      'move Bea to the Hall', 'move the bell to the Hall', 'Ann admits fault', 'Bea is caught lying'))
      .toEqual(['change', 'change-mood', 'change-player', 'make-feeling', 'make-feeling', 'move', 'move', 'lose-face', 'lose-face']);
  });

  it('may each have a `when`, which is the step\'s and not the statement\'s', () => {
    expect(steps('seek Bea when Ann is idle', 'seek Bea in the Hall when Ann is idle', 'acquire the bell when Ann is idle', 'wait for Ann is busy when Ann is idle',
      'move to the Hall when Ann is idle', 'act done when Ann is idle', 'say done when Ann is idle', 'say done to Bea when Ann is idle',
      'give the bell to Bea when Ann is idle', 'drop the bell when Ann is idle', 'touch the bell when Ann is idle',
      'change Ann to busy when Ann is idle', 'Ann pleads when Ann is idle').every((step) => step.endsWith(' when'))).toBe(true);
    const [step] = ann({ ann: goal('', 'change Ann to busy when Ann is idle') }).goals[0].steps;
    expect(step).toMatchObject({ kind: 'statement', when: { kind: 'predicate' }, statement: { kind: 'change', stmtWhen: null } });
  });

  it('keeps an action\'s own words an act of the person\'s', () => {
    expect(steps('remove the bell', 'push the bell')).toEqual(['perform', 'perform']);
  });

  it('refuses a statement that is not a step', () => {
    expect(codes({ ann: goal('', 'move Bea here') })).toEqual(['parse.goal-step']);
    expect(codes({ ann: goal('', 'phrase done') })).toEqual(['parse.goal-step']);
    expect(codes({ ann: goal('', 'make Bea know gossip') })).toEqual(['parse.goal-step']);
    expect(codes({ ann: goal('', 'act done twice') })).toEqual(['parse.goal-step']);
    expect(codes({ ann: goal('', 'change Ann to gone') })).toEqual(['analysis.undeclared-state']);
  });
});

describe('an influence\'s `while` (change 33)', () => {
  it('is read after its words', () => {
    const influence = (header: string) => ann({ ann: `\n  influence gloom, passive, room${header}\n    makes mood sad\n` }).influences[0];
    expect(influence('')).not.toHaveProperty('while');
    expect(influence(' while Ann is idle')).toMatchObject({ name: 'gloom', mode: 'passive', range: 'room', while: { kind: 'predicate' } });
    expect(codes({ ann: '\n  influence gloom, passive, room when Ann is idle\n    makes mood sad\n' })).toEqual(['parse.influence-header']);
  });
});

describe('losing face (change 34)', () => {
  const statement = (does: string, top = '') => {
    const result = compile(story({ does, top }));
    expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    return result.ir!.entities.find((e) => e.id === 'bell')!.onClauses[0].body[0];
  };

  it('is a line for each of the six acts', () => {
    for (const act of CHARACTER_MANIFEST.faceActs) {
      expect(statement(`Ann ${writtenFaceAct(act)}`)).toMatchObject({ kind: 'lose-face', person: { kind: 'entity', id: 'ann' }, act, stmtWhen: null });
    }
    expect(statement('the player backs down when Ann is idle')).toMatchObject({ kind: 'lose-face', person: { kind: 'player' }, stmtWhen: { kind: 'predicate' } });
  });

  it('is the story\'s own action when one has the same words', () => {
    const pleading = '\ndefine action pleading\n  grammar\n    plead\n\n  phrase done\n';
    // An act of somebody's own may not stand in an `on` clause, so this one is a goal's.
    const [step] = ann({ top: pleading, ann: goal('', 'plead') }).goals[0].steps;
    expect(step).toMatchObject({ kind: 'perform', action: 'pleading' });
    expect(codes({ top: pleading, does: 'Ann pleads' })).toEqual(['analysis.act-in-intercept']);
    expect(statement('Ann backs down', pleading)).toMatchObject({ kind: 'lose-face' });
    expect(codes({ top: pleading, ann: goal('', 'Ann pleads') })).toEqual(['analysis.goal-step-named-act']);
  });

  it('is so too with another verb beside it, with more words after it, and in an imported file', () => {
    const acted = (grammar: string) => `\ndefine action pleading\n  grammar\n    ${grammar}\n\n  phrase done\n`;
    expect(codes({ top: acted('plead or beg'), does: 'Ann pleads' })).toEqual(['analysis.act-in-intercept']);
    const everyTurn = '\n  on every turn\n    Ann pleads\n';
    expect(codes({ top: acted('plead or reason with the target'), ann: everyTurn })[0]).toMatch(/^analysis\.act-/);
    const imported = compile(story({ top: '\nimport "acts"\n', ann: everyTurn }), { importResolver: (file) => (file.startsWith('acts') ? acted('plead') : null) });
    expect(imported.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    expect(JSON.stringify(imported.ir)).not.toContain('"lose-face"');
    // A verb that opens an act and goes on otherwise is not the act.
    expect(statement('Ann shows fear', '\ndefine action showing-off\n  grammar\n    show off\n\n  phrase done\n')).toMatchObject({ kind: 'lose-face' });
  });

  it('is named with `define topic`, written as the line is', () => {
    const named = (line: string) => compile(story({ top: `\ndefine topic ${line}\n` })).ir?.witnessedTopics?.map(({ act, alias }) => ({ act, alias }));
    expect(named('Ann is caught lying as the-lie')).toEqual([{ act: 'caught lying', alias: 'the-lie' }]);
    expect(named('Ann caught lying as the-lie')).toEqual([{ act: 'caught lying', alias: 'the-lie' }]);
  });

  it('is refused for a thing, and before the game starts', () => {
    expect(codes({ does: 'the bell pleads' })).toEqual(['analysis.face-not-person']);
    expect(codes({ start: '  Ann pleads\n' })).toEqual(['analysis.start-block-face']);
    expect(codes({ top: '\ndefine condition idlers: it is idle\n', start: '  each idlers\n    the match pleads\n' })).toEqual(['analysis.start-block-face']);
  });

  it('comes after a refusal', () => {
    expect(codes({ does: 'Ann pleads\n    refuse done' })).toEqual(['analysis.refusal-misplaced']);
  });
});

describe('the forms that went (change 36, fault 151)', () => {
  it('each says what to write', () => {
    expect(errors({ ann: '  protects Bea\n' })).toEqual([
      '[parse.removed-protects] `protects` was removed. In the block of `Bea`, write what happens: `on the player attacking while Ann is here`, with `refuse <phrase>` under it.',
    ]);
    expect(errors({ ann: '  never harms, except to protect Bea\n' })).toEqual([
      '[parse.removed-except-to-protect] `except to protect` was removed. Write `never harms` by itself. `except <person>` stays.',
    ]);
    expect(codes({ ann: '  honor before anyone\n' })).toEqual(['parse.removed-honor']);
    expect(codes({ ann: '  honor soldiers-honor before Bea\n' })).toEqual(['parse.removed-honor']);
    expect(codes({ ann: '  cognitive-profile braced with coherence focused\n' })).toEqual(['analysis.removed-cognitive-profile']);
    expect(codes({ ann: '  temperament honor over fear and duty over desire\n' })).toEqual(['analysis.removed-honor-force']);
  });

  it('a whole block is one error', () => {
    expect(codes({ top: '\ndefine profile odd\n  coherence drifting\n  lucidity episodic\n' })).toEqual(['parse.removed-define-profile']);
    expect(codes({ top: '\ndefine honor odd\n  backs down\n  pleads\n' })).toEqual(['parse.removed-define-honor']);
    expect(codes({ top: '\ndefine code odd\n  protects Bea\n' })).toEqual(['parse.removed-protects']);
  });

  it('an unknown force is told the four there are', () => {
    expect(errors({ ann: '  temperament courage over fear\n' })[0]).toContain('fear, desire, duty, love');
  });
});
