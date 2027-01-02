/**
 * branches.test.ts — ADR-356 D1: `collectClauseBranches` emits one record
 * per leaf path through every rule the story declares, totally and
 * deterministically (AC-1).
 *
 * One fixture story carries one of every clause kind the enumerator names
 * — an `on` clause with a `must` and a `select on`, a `refuse when`, an
 * ordinal block, a `select cycling`, a `, once` clause with a `while`
 * guard, a `when <timer> expires` clause, a `when <entity> moves` clause, a
 * topic row, a greetings row (the `surface` fallback), a `define action`
 * with a line for `nothing named` and two clauses, a machine with two
 * transitions, a sequence with an `at turn` and a `becomes` step, a timer
 * with a `meanwhile`, a story-level every-turn clause, and the start block
 * — and a trait composed by two entities. The branch total is asserted
 * against a hand count of that structure, never against a previous run.
 * The fixture compiles real Chord source (`compileSource`), the same
 * discipline `corpus.ts` states: the enumerator must see what the compiler
 * actually emits, never a hand-built IR standing in for it.
 *
 * Owner context: @sharpee/world-index — tests.
 *
 * @see ADR-356 D1, D5; GH #520
 */

import { describe, expect, it } from 'vitest';
import { collectClauseBranches, type ClauseBranch } from '../src/branches.js';
import { compileSource } from './corpus.js';

const FIXTURE = `story
  title: Branches Sweep
  authors:
    T
  id: branches-sweep
  story-version: 0.0.1
  states: dawn, dusk

  on every turn while one chance in 12
    change Tom to alert

define phrases en-US
  need-shears:
    You need shears.
  too-young:
    Too young.
  fruits:
    It fruits.
  done:
    Done.
  clank:
    Clank.
  nope:
    Nope.
  hum:
    Hum.
  idle:
    Idle.

define trait prunable
  prunable states: seedling, flowering, fruiting
  on the player pruning while not the player holds the shears
    refuse need-shears

  on the player pruning while the player holds the shears
    select on its state
      when seedling
        phrase too-young
      when flowering
        change it to fruiting
        move the locket to the Yard
        phrase fruits
      when fruiting
        phrase done

define action pruning
  grammar
    prune the target
  the target must be reachable
  default responses
    nothing named:
      phrase nope
    no answer:
      phrase nope

  on the player pruning while not the player holds the shears
    refuse need-shears

  on the player pruning while Tom is alert
    refuse clank

define timer bell for Tom
  ringing
  meanwhile, one chance in 5
    phrase hum

define machine the gate works
  role latch is the lever
  starts shut

  state shut
    when pulling the lever: open

  state open
    on enter
      change Tom to alert
    when pulling the lever while Tom is alert: shut

define sequence the long night
  at turn 14
    change the story to dusk
  when Tom becomes alert
    phrase idle

create the Yard
  a room

  A yard.

create a vine
  a thing, singular, prunable
  scenery
  in the Yard

  A vine.

create a rose
  a thing, singular, prunable
  scenery
  in the Yard

  A rose.

create a locket
  a thing, singular
  in the Yard

  A locket.

create a shears
  a thing, singular
  in the Yard

  Shears.

create a lever
  a thing, singular, scenery
  in the Yard

  A lever.

create Tom
  a person
  in the Yard
  states, reversible: calm, alert

  on the player pushing while Tom is alert, once
    refuse clank

  on the player pushing while Tom is calm, once
    change Tom to alert

  after the player prodding
    first time
      change Tom to alert
    second time
      change Tom to calm
    phrase idle

  on the player kicking
    select cycling
      change Tom to alert
    or
      change Tom to calm

  when bell expires
    change Tom to alert

  when Alex moves
    change Tom to calm

  Tom.

define topics for Tom
  about the locket:
    change Tom to alert

define greetings for Tom
  first time:
    change Tom to alert

create Alex
  a person
  playable
  starts in the Yard

  You.

before the game starts
  change the player to Alex
`;

/**
 * The hand count of the fixture's branches, by clause, from its source:
 *
 *   story `on every turn`                                   1
 *   trait `prunable` on the vine: refused + 3 arms           4
 *   trait `prunable` on the rose: refused + 3 arms           4
 *   action `pruning`: nothing named + two refused        3
 *   timer `bell` meanwhile                                  1
 *   machine: shut→open, open→shut                           2
 *   sequence: at turn 14, becomes                           2
 *   Tom `pushing`: refused + through                        2
 *   Tom `prodding`: first + second + through                3
 *   Tom `kicking`: two alternatives                         2
 *   Tom `when bell expires`                                 1
 *   Tom `when Alex moves`                                   1
 *   Tom topic row                                           1
 *   Tom greetings row (surface)                             1
 *   start block                                             1
 */
const HAND_COUNT = 29;

const ir = compileSource(FIXTURE);
const branches = collectClauseBranches(ir);

/** The 1-based line on which `text` first appears in the fixture. */
function lineOf(text: string): number {
  const index = FIXTURE.split('\n').findIndex((line) => line.includes(text));
  if (index < 0) throw new Error(`fixture has no line containing \`${text}\``);
  return index + 1;
}

/** The branches of one clause kind, optionally on one subject. */
function of(kind: ClauseBranch['clause']['kind'], subject?: string | null): ClauseBranch[] {
  return branches.filter((b) => b.clause.kind === kind && (subject === undefined || b.subject === subject));
}

/** The `on` clauses for one action word on one subject. */
function onClause(action: string, subject: string | null): ClauseBranch[] {
  return branches.filter((b) => b.clause.kind === 'on' && b.clause.action === action && b.subject === subject);
}

describe('ADR-356 AC-1 — total and deterministic', () => {
  it('emits exactly the hand-counted number of branches', () => {
    expect(branches).toHaveLength(HAND_COUNT);
  });

  it('two runs over the same IR are byte-identical', () => {
    expect(JSON.stringify(collectClauseBranches(ir))).toBe(JSON.stringify(branches));
  });

  it('every branch carries a span, and says it is the leaf\'s own or the clause\'s', () => {
    for (const branch of branches) {
      expect(branch.span).not.toBeNull();
      expect(['branch', 'clause']).toContain(branch.spanSource);
    }
  });
});

describe('a refusing clause, and the clause below it', () => {
  it('a clause that refuses is one refused leaf whose last term is its own `while`, the refusal as its effect', () => {
    const [refused] = onClause('pruning', 'vine').filter((b) => b.leaf.kind === 'refused');
    expect(refused.leaf).toEqual({ kind: 'refused', guard: 'while', phraseKey: 'need-shears' });
    expect(refused.precondition).toEqual([
      { kind: 'condition', condition: { kind: 'not', operand: expect.objectContaining({ kind: 'predicate', pred: 'holds' }) }, holds: true },
    ]);
    expect(refused.effects.map((e) => e.kind)).toEqual(['refuse']);
  });

  it('a refused leaf points at its clause — the predicate inside carries no span (GH #521)', () => {
    const [refused] = onClause('pruning', 'vine').filter((b) => b.leaf.kind === 'refused');
    expect(refused.span?.line).toBe(lineOf('on the player pruning while not the player holds the shears'));
    expect(refused.spanSource).toBe('clause');
  });

  it('a clause needs the one above it not to hold, and its own `while` to', () => {
    const pushing = onClause('pushing', 'tom');
    const refused = pushing.find((b) => b.leaf.kind === 'refused');
    const through = pushing.find((b) => b.leaf.kind === 'through');
    expect(refused?.leaf).toEqual({ kind: 'refused', guard: 'while', phraseKey: 'clank' });
    expect(refused?.precondition.at(-1)).toEqual({ kind: 'condition', condition: expect.objectContaining({ pred: 'is' }), holds: true });
    const alert = expect.objectContaining({ pred: 'is', object: expect.objectContaining({ name: 'alert' }) });
    const calm = expect.objectContaining({ pred: 'is', object: expect.objectContaining({ name: 'calm' }) });
    expect(through?.precondition).toEqual([
      { kind: 'unfired' },
      { kind: 'condition', condition: alert, holds: false },
      { kind: 'condition', condition: calm, holds: true },
    ]);
    expect(through?.effects.map((e) => e.kind)).toEqual(['change']);
  });

  it('a `, once` clause with a `while` guard puts `unfired` first and the guard, holding, last', () => {
    for (const branch of onClause('pushing', 'tom')) {
      expect(branch.clause).toMatchObject({ kind: 'on', once: true });
      expect(branch.precondition[0]).toEqual({ kind: 'unfired' });
      expect(branch.precondition.at(-1)).toEqual({ kind: 'condition', condition: expect.objectContaining({ pred: 'is' }), holds: true });
    }
  });
});

describe('`select on` — one leaf per arm, no through-leaf', () => {
  it('an arm over `its state` yields a state term on the bound entity, after the guards passed', () => {
    const flowering = onClause('pruning', 'vine').find((b) => b.leaf.kind === 'arm' && b.leaf.value === 'flowering');
    expect(flowering?.precondition).toEqual([
      { kind: 'condition', condition: { kind: 'not', operand: expect.objectContaining({ pred: 'holds' }) }, holds: false },
      { kind: 'condition', condition: expect.objectContaining({ pred: 'holds' }), holds: true },
      { kind: 'state', entity: 'vine', state: 'flowering', group: 'prunable' },
    ]);
  });

  it('an arm\'s effects are the arm\'s own statements — the worked example\'s change, move and phrase', () => {
    const flowering = onClause('pruning', 'vine').find((b) => b.leaf.kind === 'arm' && b.leaf.value === 'flowering');
    expect(flowering?.effects.map((e) => e.kind)).toEqual(['change', 'move', 'phrase']);
    expect(flowering?.effects[1]).toMatchObject({ kind: 'move', entity: { kind: 'entity', id: 'locket' } });
  });

  it('an arm leaf\'s span is the arm\'s own line', () => {
    const flowering = onClause('pruning', 'vine').find((b) => b.leaf.kind === 'arm' && b.leaf.value === 'flowering');
    expect(flowering?.span?.line).toBe(lineOf('when flowering'));
    expect(flowering?.spanSource).toBe('branch');
  });

  it('a clause whose body selects has no through-leaf: the vine\'s pruning is exactly the refusal and three arms', () => {
    expect(onClause('pruning', 'vine').map((b) => b.leaf)).toEqual([
      { kind: 'refused', guard: 'while', phraseKey: 'need-shears' },
      { kind: 'arm', value: 'seedling' },
      { kind: 'arm', value: 'flowering' },
      { kind: 'arm', value: 'fruiting' },
    ]);
  });

  it('a trait\'s clauses expand once per composing entity, `it` bound to each', () => {
    expect(onClause('pruning', 'vine')).toHaveLength(4);
    expect(onClause('pruning', 'rose')).toHaveLength(4);
    const roseArm = onClause('pruning', 'rose').find((b) => b.leaf.kind === 'arm' && b.leaf.value === 'flowering');
    expect(roseArm?.precondition).toContainEqual({ kind: 'state', entity: 'rose', state: 'flowering', group: 'prunable' });
    expect(roseArm?.command).toEqual({ kind: 'action', actor: 'player', action: 'pruning', object: 'rose', role: null });
    expect(roseArm?.owner).toEqual({ kind: 'entity', id: 'rose' });
  });
});

describe('ordinals and alternatives', () => {
  it('an ordinal block yields a leaf per ordinal carrying the level\'s straight statements, and the through-leaf stays', () => {
    const prodding = onClause('prodding', 'tom');
    expect(prodding.map((b) => b.leaf)).toEqual([
      { kind: 'ordinal', ordinal: 1 },
      { kind: 'ordinal', ordinal: 2 },
      { kind: 'through' },
    ]);
    expect(prodding[0].precondition).toEqual([{ kind: 'ordinal', ordinal: 1 }]);
    expect(prodding[0].effects.map((e) => e.kind)).toEqual(['change', 'phrase']);
    expect(prodding[2].effects.map((e) => e.kind)).toEqual(['phrase']);
    expect(prodding[0].span?.line).toBe(lineOf('    first time'));
    expect(prodding[2].spanSource).toBe('clause');
  });

  it('a `select cycling` yields one leaf per alternative, keyed by the select\'s compiler id', () => {
    const kicking = onClause('kicking', 'tom');
    expect(kicking.map((b) => b.leaf)).toEqual([
      { kind: 'alternative', id: 'tom.on-kicking-by-player.select#1', index: 0 },
      { kind: 'alternative', id: 'tom.on-kicking-by-player.select#1', index: 1 },
    ]);
    expect(kicking[1].precondition).toEqual([{ kind: 'alternative', id: 'tom.on-kicking-by-player.select#1', index: 1 }]);
    expect(kicking[1].effects[0]).toMatchObject({ kind: 'change', state: 'calm' });
  });
});

describe('clause kinds beyond `on`', () => {
  it('a `when <timer> expires` clause is a timer-clause branch driven by that timer expiring', () => {
    const [clause] = of('timer-clause', 'tom');
    expect(clause.clause).toEqual({ kind: 'timer-clause', timer: 'tom.bell' });
    expect(clause.command).toEqual({ kind: 'timer-expires', timer: 'tom.bell' });
    expect(clause.effects.map((e) => e.kind)).toEqual(['change']);
  });

  it('a `when <entity> moves` clause is a move-clause branch driven by the mover', () => {
    const [clause] = of('move-clause', 'tom');
    expect(clause.command).toEqual({ kind: 'entity-moves', mover: { kind: 'entity', id: 'alex' } });
  });

  it('a topic row is a topic branch driven by asking its owner', () => {
    const [clause] = of('topic', 'tom');
    expect(clause.clause).toEqual({ kind: 'topic', filter: { kind: 'entity', id: 'locket' } });
    expect(clause.command).toEqual({ kind: 'ask', act: 'ask', owner: 'tom', filter: { kind: 'entity', id: 'locket' } });
  });

  it('a `told about` row is driven by telling, does not wait on an `asked about` row, and `no answer:` has a command (ADR-423)', () => {
    const talk = collectClauseBranches(compileSource(FIXTURE.replace('define topics for Tom\n', `define topics for Tom
  asked about "rain" while Tom is alert:
    phrase hush
  told about "rain":
    phrase hush
`).replace('define phrases en-US\n', `define phrases en-US
  hush:
    Hush.
`).replace('create Tom\n  a person\n', 'create Tom\n  a person\n\n  default responses\n    no answer:\n      phrase hush\n\n')));
    const told = talk.filter((one) => one.clause.kind === 'topic' && one.clause.by === 'told');
    expect(told.map((one) => [one.command, one.precondition])).toEqual([[{ kind: 'ask', act: 'tell', owner: 'tom', filter: { kind: 'text', primary: 'rain', aliases: [] } }, []]]);
    const none = talk.filter((one) => one.clause.kind === 'no-answer');
    expect(none.map((one) => [one.command, one.effects.map((effect) => effect.kind)])).toEqual([[{ kind: 'ask', act: 'ask', owner: 'tom', filter: null }, ['phrase']]]);
  });

  it('a statement-bearing row no shape names is a surface branch labelled by its key path, with no command', () => {
    const [clause] = of('surface', 'tom');
    expect(clause.clause).toEqual({ kind: 'surface', surface: 'tom.greetings[0].body' });
    expect(clause.command).toEqual({ kind: 'none', surface: 'tom.greetings[0].body' });
    expect(clause.effects.map((e) => e.kind)).toEqual(['change']);
  });

  it('a `define action` yields a leaf for `nothing named`, then its clauses in source order, each with the ones above it not holding', () => {
    const action = of('action');
    expect(action.map((b) => b.leaf)).toEqual([
      { kind: 'refused', guard: 'nothing-named', phraseKey: 'nope' },
      { kind: 'refused', guard: 'while', phraseKey: 'need-shears' },
      { kind: 'refused', guard: 'while', phraseKey: 'clank' },
    ]);
    expect(action[0].effects).toEqual([expect.objectContaining({ kind: 'refuse', phraseKey: 'nope' })]);
    const noShears = { kind: 'not', operand: expect.objectContaining({ pred: 'holds' }) };
    expect(action[1].precondition).toEqual([{ kind: 'condition', condition: noShears, holds: true }]);
    expect(action[2].precondition).toEqual([
      { kind: 'condition', condition: noShears, holds: false },
      { kind: 'condition', condition: expect.objectContaining({ pred: 'is' }), holds: true },
    ]);
    for (const branch of action) {
      expect(branch.command).toEqual({ kind: 'action', actor: 'player', action: 'pruning', object: null, role: null });
    }
  });

  it('a machine transition is a branch from its source state, its role target resolved to the entity', () => {
    const [shutToOpen, openToShut] = of('machine-transition');
    expect(shutToOpen.clause).toMatchObject({ kind: 'machine-transition', machine: 'the gate works', from: 'shut', to: 'open' });
    expect(shutToOpen.precondition).toEqual([{ kind: 'machine-state', machine: 'the gate works', state: 'shut' }]);
    expect(shutToOpen.command).toEqual({ kind: 'action', actor: 'player', action: 'pulling', object: 'lever', role: null });
    expect(shutToOpen.effects.map((e) => e.kind)).toEqual(['change']);
    expect(shutToOpen.owner).toEqual({ kind: 'machine', name: 'the gate works', roles: ['lever'] });
    expect(openToShut.precondition).toEqual([
      { kind: 'machine-state', machine: 'the gate works', state: 'open' },
      { kind: 'condition', condition: expect.objectContaining({ pred: 'is' }), holds: true },
    ]);
    expect(openToShut.effects).toEqual([]);
  });

  it('a sequence step is a scheduled branch; a `becomes` step\'s anchor is a state term', () => {
    const [atTurn, becomes] = of('sequence-step');
    expect(atTurn.command).toEqual({ kind: 'schedule', timing: 'at-turn', turns: 14, anchor: null });
    expect(atTurn.precondition).toEqual([]);
    expect(becomes.precondition).toEqual([{ kind: 'state', entity: 'tom', state: 'alert' }]);
    expect(becomes.command).toMatchObject({ kind: 'schedule', timing: 'becomes', anchor: { owner: 'tom', state: 'alert' } });
  });

  it('a timer\'s `meanwhile` is a branch of the entity the timer is declared for, gated by its chance', () => {
    const [meanwhile] = of('timer-meanwhile');
    expect(meanwhile.clause).toEqual({ kind: 'timer-meanwhile', timer: 'tom.bell', chance: 5 });
    expect(meanwhile.owner).toEqual({ kind: 'entity', id: 'tom' });
    expect(meanwhile.subject).toBe('tom');
    expect(meanwhile.precondition).toEqual([{ kind: 'condition', condition: { kind: 'chance', n: 5 }, holds: true }]);
    expect(meanwhile.command).toEqual({ kind: 'timer-running', timer: 'tom.bell' });
  });

  it('the story\'s own every-turn clause is story-owned, unbound, and fires on any turn', () => {
    const [everyTurn] = onClause('every-turn', null);
    expect(everyTurn.owner).toEqual({ kind: 'story' });
    expect(everyTurn.command).toEqual({ kind: 'any-turn' });
    expect(everyTurn.precondition).toEqual([{ kind: 'condition', condition: { kind: 'chance', n: 12 }, holds: true }]);
  });

  it('the start block is one boot-driven branch', () => {
    const [start] = of('start-block');
    expect(start.command).toEqual({ kind: 'start' });
    expect(start.effects.map((e) => e.kind)).toEqual(['change-player']);
    expect(start.span?.line).toBe(lineOf('before the game starts'));
  });
});

describe('clause identity — root and compiler id (ADR-356 D2, occurrence ordinals; ADR-388 D2)', () => {
  it('an entity clause carries its entity and its head-derived id', () => {
    const pushing = onClause('pushing', 'tom');
    const prodding = onClause('prodding', 'tom');
    const kicking = onClause('kicking', 'tom');
    expect(pushing[0].clause).toMatchObject({ kind: 'on', root: { kind: 'entity', id: 'tom' }, id: 'tom.on-pushing-by-player#1' });
    expect(prodding[0].clause).toMatchObject({ kind: 'on', root: { kind: 'entity', id: 'tom' }, id: 'tom.after-prodding-by-player' });
    expect(kicking[0].clause).toMatchObject({ kind: 'on', root: { kind: 'entity', id: 'tom' }, id: 'tom.on-kicking-by-player' });
    // Every leaf of one clause shares the identity.
    expect(new Set(prodding.map((b) => (b.clause as { id?: string }).id))).toEqual(new Set(['tom.after-prodding-by-player']));
  });

  it('a trait clause carries the trait and the composing entity, once per carrier', () => {
    const roots = collectClauseBranches(ir)
      .filter((b) => b.clause.kind === 'on' && b.clause.action === 'pruning')
      .map((b) => (b.clause as { root: unknown; id?: string }));
    expect(roots.map((c) => c.root)).toEqual(expect.arrayContaining([
      { kind: 'trait', name: 'prunable', entity: 'vine' },
      { kind: 'trait', name: 'prunable', entity: 'rose' },
    ]));
    // Two trait clauses, two ids; the carrier is the root's, not the id's.
    expect(new Set(roots.map((c) => c.id))).toEqual(new Set(['trait.prunable.on-pruning-by-player#1', 'trait.prunable.on-pruning-by-player#2']));
  });

  it('a story every-turn clause carries the story\'s id for it', () => {
    const story = collectClauseBranches(ir).filter((b) => b.clause.kind === 'on' && b.clause.binding === 'every-turn' && b.owner.kind === 'story');
    expect(story.length).toBeGreaterThan(0);
    expect(story[0].clause).toMatchObject({ root: { kind: 'story' }, id: 'story.on-every-turn' });
  });
});

describe('a goal\'s `say` step (ADR-421 D4)', () => {
  it('adds no rule path, on one line or as a list', () => {
    const story = (say: string) => `story
  title: Says
  authors:
    T
  id: says
  story-version: 0.0.1

before the game starts
  change the player to Alex

create the Hall
  a room

  A hall.

create Alex
  a person, playable
  in the Hall

  You.

create Bram
  a person
  in the Hall

  Bram.
${say}
define phrase one
  "One."

define phrase two
  "Two."
`;
    const paths = (say: string) => collectClauseBranches(compileSource(story(say))).map((branch) => branch.clause);
    const without = paths('');
    expect(without.length).toBeGreaterThan(0);
    expect(paths('\n  goal speak, medium\n    say one to the player\n')).toEqual(without);
    expect(paths('\n  goal speak, medium\n    say to the player:\n      phrase one when Bram is interrupted\n      hold their tongue\n')).toEqual(without);
  });
});

describe('a clause on a spoken line (ADR-400 D12)', () => {
  it('names the line, and offers no command that would say it', () => {
    const ir = compileSource(`story
  title: Hall
  authors:
    T
  id: hall
  story-version: 0.0.1

create the Hall
  a room

  A hall.

create Orrin
  a person
  in the Hall
  mood calm

  Orrin.

  after hearing names-price
    make Orrin know the price

create Alex
  a person
  playable
  starts in the Hall

  You.

before the game starts
  change the player to Alex

define phrase names-price
  A price.
`);
    const [branch] = collectClauseBranches(ir).filter((b) => b.clause.kind === 'on' && b.clause.action === 'hearing');
    expect(branch.clause).toMatchObject({ line: 'names-price' });
    expect(branch.command).toEqual({ kind: 'none', surface: 'hearing names-price' });
  });
});
