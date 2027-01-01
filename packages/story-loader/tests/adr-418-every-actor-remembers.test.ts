/**
 * adr-418-every-actor-remembers.test.ts: memory in a Chord story, on the real
 * path: compiled source, the loader's binding and `GameEngine.executeTurn`
 * (ADR-418).
 */
import { describe, expect, it } from 'vitest';
import { MemoryBehavior, RecallBehavior } from '@sharpee/world-model';
import { CHAPTER_CURRENT_KEY } from '@sharpee/ext-chapters';
import { bootEngine } from './helpers/boot-engine';

const SOURCE = `story
  title: The Cooper's Yard
  authors:
    T
  id: coopers-yard
  story-version: 0.0.1

define phrases en-US
  slate-memory:
    It came down past your ear.
  yard-memory:
    Wet cobbles.
  bess-memory:
    She never looks up.
  not-now:
    Not while it is swinging.

create the Yard
  a room
  down to the Cellar

  A cobbled yard.

  on the player remembering
    phrase yard-memory
  end on

create the Cellar
  a room
  up to the Yard

  Barrels.

create the loose slate
  a thing, singular
  in the Yard

  A slate that has slipped from the roof.

  after the player taking
    emit slate-fell
  end after

  on the player remembering
    phrase slate-memory
  end on

  on the player examining
    refuse not-now
  end on

create Hobb
  a person, proper
  pronouns he
  in the Yard

  The cooper.

create Bess
  a person, proper
  pronouns she
  in the Cellar

  The cellar-hand.

  on the player remembering
    phrase bess-memory
  end on

create Ann
  a person, proper
  playable
  pronouns she
  starts in the Yard

  You.

before the game starts
  change the player to Ann
end before
`;

describe('the people of a story', () => {
  it('each remember what they saw, where it was last, and nothing they were not there for', async () => {
    const { engine, world, player } = bootEngine(SOURCE, 1);
    const named = (name: string) => world.getAllEntities().find((entity) => entity.name === name)!;
    const [hobb, bess, slate, cellar, yard] = ['Hobb', 'Bess', 'loose slate', 'Cellar', 'Yard'].map(named);
    await engine.start();
    await engine.executeTurn('wait');
    for (const actor of [player, hobb]) expect(RecallBehavior.hasMark(actor, slate.id, 'seen', world)).toBe(true);
    expect(RecallBehavior.recall(bess, slate.id, world)).toBe('none');
    await engine.executeTurn('take slate');
    await engine.executeTurn('down');
    await engine.executeTurn('drop slate');
    expect(RecallBehavior.lastPlace(bess, slate.id, world)).toBe(cellar.id);
    expect(RecallBehavior.lastPlace(hobb, slate.id, world)).toBe(yard.id);
  });
});

/** Two playable people, a room with its own words for a first visit, and a chapter that waits on it. */
const TWO = `story
  title: The Mill
  authors:
    T
  id: the-mill
  story-version: 0.0.1
  use chapters

define chapters
  yard - Chapter I
    begins when the game starts
  mill - Chapter II
    begins when the player visits the Mill for the first time
end chapters

create the Yard
  a room
  east to the Mill

  A yard.

create the Mill
  a room
  west to the Yard

  first time
    Sacks to the rafters, as you had never seen.

  A mill.

create Bea
  a person, proper
  playable
  pronouns she
  starts in the Yard

  You.

create Cal
  a person, proper
  playable
  pronouns he
  in the Yard

  You.

before the game starts
  change the player to Bea
end before
`;

describe('a first visit (Acceptance 15)', () => {
  const boot = async () => {
    const booted = bootEngine(TWO, 1);
    const { engine, world } = booted;
    const [bea, cal, yard, mill] = ['Bea', 'Cal', 'Yard', 'Mill'].map((name) => world.getAllEntities().find((entity) => entity.name === name)!);
    const printed: string[] = [];
    engine.on('text:output', (blocks) => { printed.push(JSON.stringify(blocks)); });
    await engine.start();
    await engine.runOpening();
    const play = async (input: string) => {
      printed.length = 0;
      await engine.executeTurn(input);
      return printed.join('');
    };
    const chapter = () => world.getStateValue(CHAPTER_CURRENT_KEY);
    return { engine, world, bea, cal, yard, mill, play, chapter };
  };
  const FIRST = 'as you had never seen';

  it('is each playable person\'s own: the second gets the first-visit words after the first has been there', async () => {
    const { engine, world, bea, cal, mill, play } = await boot();
    expect(await play('east')).toContain(FIRST);
    expect(await play('look')).not.toContain(FIRST);
    expect(RecallBehavior.hasMark(bea, mill.id, 'been-in', world)).toBe(true);
    expect(RecallBehavior.hasMark(cal, mill.id, 'been-in', world)).toBe(false);
    engine.switchPlayer(cal.id);
    expect(world.playerCharacter.id).toBe(cal.id);
    expect(await play('east')).toContain(FIRST);
    await play('west');
    expect(await play('east')).not.toContain(FIRST);
  });

  it('comes again for someone who has forgotten the room', async () => {
    const { bea, mill, play } = await boot();
    await play('east');
    await play('west');
    MemoryBehavior.forget(bea, mill.id);
    expect(await play('east')).toContain(FIRST);
  });

  it('begins a chapter on an arrival and not for the room the story starts in, whatever the player remembers', async () => {
    const { world, bea, yard, play, chapter } = await boot();
    expect(RecallBehavior.hasMark(bea, yard.id, 'been-in', world)).toBe(true);
    await play('wait');
    expect(chapter()).toBe('yard');
    MemoryBehavior.stopRemembering(bea);
    await play('east');
    expect(chapter()).toBe('mill');
  });
});

describe('REMEMBER in a story (Acceptance 10)', () => {
  const boot = async () => {
    const booted = bootEngine(SOURCE, 1);
    const printed: string[] = [];
    booted.engine.on('text:output', (blocks) => { printed.push(JSON.stringify(blocks)); });
    await booted.engine.start();
    await booted.engine.runOpening();
    const play = async (input: string) => {
      printed.length = 0;
      await booted.engine.executeTurn(input);
      return printed.join('');
    };
    return { ...booted, play };
  };

  it('gives a thing\'s, a person\'s or a place\'s own text in place of the standing line, wherever the player is', async () => {
    const { player, world, play } = await boot();
    await play('down');
    expect(world.getContainingRoom(player.id)!.name).toBe('Cellar');
    for (const [input, own] of [['remember slate', 'It came down past your ear.'], ['remember yard', 'Wet cobbles.'], ['remember bess', 'She never looks up.']]) {
      const reply = await play(input);
      expect(reply, input).toContain(own);
      expect(reply, input).not.toContain('You remember');
    }
    expect(await play('remember hobb')).toContain('You remember Hobb.');
  });

  it('prints each of its other lines', async () => {
    const { player, play } = await boot();
    expect(await play('remember')).toContain('What do you want to remember: places, things, or people?');
    expect(await play('remember people')).toContain('You remember Hobb.');
    expect(await play('remember bess')).toContain("You don't remember any such thing.");
    MemoryBehavior.stopRemembering(player);
    MemoryBehavior.forgetEverything(player);
    expect(await play('remember things')).toContain('Nothing like that comes to mind.');
    expect(await play('remember')).toContain('Nothing comes to mind.');
  });

  it('EXAMINE leaves no mark when the story refuses it', async () => {
    const { player, world, play } = await boot();
    const slate = world.getAllEntities().find((entity) => entity.name === 'loose slate')!;
    expect(await play('examine slate')).toContain('Not while it is swinging.');
    expect(RecallBehavior.hasMark(player, slate.id, 'seen', world)).toBe(true);
    expect(RecallBehavior.hasMark(player, slate.id, 'examined', world)).toBe(false);
  });
});

/** The approved listing's story (docs/work/archive/every-actor-remembers/listing.md, section 4), with things to touch that run each statement. */
const FORMS = `story
  title: The Cooper's Yard
  authors:
    T
  id: coopers-yard
  story-version: 0.0.1

create the Yard
  a room
  down to the Cellar

  A cobbled yard.

create the Cellar
  a room
  up to the Yard

  Barrels.

create the brass key
  a thing, singular
  in the Cellar

  A brass key with a worn bow.

  on the player remembering
    phrase key-unseen when not the player has seen the brass key
    phrase key-seen when the player has seen the brass key
  end on

create the loose slate
  a thing, singular
  in the Yard

  A slate that has slipped from the roof.

  after the player taking
    make Ann stop remembering
    start Ann's recovering
    phrase struck
  end after

create the bell
  a thing, singular
  in the Yard

  A bell.

  after the player touching
    make Ann forget the brass key
    make Hobb remember for 40 turns
  end after

create the horn
  a thing, singular
  in the Yard

  A horn.

  after the player touching
    make Ann remember everything
    make Hobb start remembering
  end after

create the drum
  a thing, singular
  in the Yard

  A drum.

  after the player touching
    make Ann forget everything
    make Ann stop remembering
    make Ann remember the Cellar
  end after

create the gauge
  a thing, singular
  in the Yard

  A gauge.

  after the player touching
    phrase ann-remembers when Ann remembers the brass key
    phrase ann-examined when Ann has examined the brass key
    phrase hobb-remembers when Hobb remembers Ann
    phrase bereft when any bereft
  end after

create Hobb
  a person, proper
  pronouns he
  in the Yard
  remembers for 3 turns
  remembers the player
  remembers the brass key

  The cooper.

create Ann
  a person, proper
  playable
  pronouns she
  starts in the Yard
  remembers the brass key

  You.

  when recovering expires
    make Ann start remembering
    phrase cleared
  end when

define condition bereft: it is a person and not it remembers the brass key

define timer recovering for Ann
  ache
    Your head is clearing.
end timer

define action fetching
  grammar
    fetch the subject
  the subject must be remembered
  phrase sent-for

define phrases en-US
  struck:
    The slate catches you on the brow.
  sent-for:
    You send for {the subject}.
  cleared:
    Your head clears.
  key-unseen:
    There is a brass key somewhere below.
  key-seen:
    A brass key with a worn bow, down in the cellar.
  ann-remembers:
    ANN REMEMBERS
  ann-examined:
    ANN EXAMINED
  hobb-remembers:
    HOBB REMEMBERS
  bereft:
    SOMEONE BEREFT

before the game starts
  change the player to Ann
end before
`;

describe('what a Chord story says of memory', () => {
  const boot = async (source = FORMS) => {
    const booted = bootEngine(source, 1);
    const { engine, world } = booted;
    // As a real host does, so the story's own commands are in the grammar.
    booted.story.extendParser(engine.getParser()!);
    // The restore command wants a save a client has listed.
    world.registerCapability('sharedData', { initialData: { saves: { test: { timestamp: 1 } } } });
    const named = (name: string) => world.getAllEntities().find((entity) => entity.name === name)!;
    const printed: string[] = [];
    const changes: string[] = [];
    engine.on('text:output', (blocks) => { printed.push(JSON.stringify(blocks)); });
    engine.on('event', (event) => { if (event.type.startsWith('if.event.memory_')) changes.push(event.type.slice('if.event.memory_'.length)); });
    await engine.start();
    await engine.runOpening();
    const play = async (input: string) => {
      printed.length = 0;
      changes.length = 0;
      await engine.executeTurn(input);
      return printed.join('');
    };
    const recall = (who: string, what: string) => RecallBehavior.recall(named(who), named(what).id, world);
    return { ...booted, named, play, recall, changes };
  };
  const UNSEEN = 'There is a brass key somewhere below.';
  const SEEN = 'A brass key with a worn bow, down in the cellar.';

  it('plays the approved listing: a given memory, a `remembered` slot, a gap while stopped, and the other text once seen', async () => {
    const { play, recall } = await boot();
    expect(await play('remember key')).toContain(UNSEEN);
    expect(await play('fetch key')).toContain('You send for the brass key.');
    expect(await play('take slate')).toContain('catches you on the brow');
    await play('down');
    expect(recall('Ann', 'Cellar')).toBe('none');
    expect(await play('remember key')).toContain('Your head clears.');
    await play('up');
    expect(await play('remember key')).toContain(SEEN);
    expect(recall('Ann', 'Cellar')).toBe('held');
  });

  it('refuses a `remembered` slot for a thing never perceived (Acceptance 3)', async () => {
    const { play } = await boot(FORMS.replace('  starts in the Yard\n  remembers the brass key\n', '  starts in the Yard\n'));
    expect(await play('fetch key')).not.toContain('You send for');
    await play('down');
    await play('up');
    expect(await play('fetch key')).toContain('You send for the brass key.');
  });

  it('holds a memory for the turns a `remembers for` line gives, longer while a statement says so, and a given one for good (Acceptance 4)', async () => {
    const { named, play, recall, player, world } = await boot();
    MemoryBehavior.perceive(named('Hobb'), named('Cellar').id, true, null, world);
    for (let turn = 1; turn <= 3; turn++) {
      await play('wait');
      expect(recall('Hobb', 'Cellar'), `turn ${turn}`).toBe('held');
    }
    await play('wait');
    expect(recall('Hobb', 'Cellar')).toBe('faded');
    expect(recall('Hobb', 'brass key')).toBe('held');
    expect(RecallBehavior.hasMark(named('Hobb'), player.id, 'given', world)).toBe(true);
    await play('touch bell');
    expect(recall('Hobb', 'Cellar')).toBe('held');
    await play('touch horn');
    expect(recall('Hobb', 'Cellar')).toBe('faded');
  });

  it('forgets and remembers across a save (Acceptance 6)', async () => {
    const { engine, play, recall, changes } = await boot();
    const saves: Array<Parameters<NonNullable<Parameters<typeof engine.registerSaveRestoreHooks>[0]['onSaveRequested']>>[0]> = [];
    engine.registerSaveRestoreHooks({ onSaveRequested: async (data) => { saves.push(data); }, onRestoreRequested: async () => saves[0] });
    await play('down');
    await play('examine key');
    await play('up');
    expect(await play('touch gauge')).toMatch(/ANN REMEMBERS.*ANN EXAMINED/);
    await play('touch bell');
    expect(changes.sort()).toEqual(['changed', 'forgotten']);
    expect(await play('touch gauge')).not.toMatch(/ANN/);
    expect(await play('fetch key')).not.toContain('You send for');
    await play('save');
    expect(saves).toHaveLength(1);
    await play('touch horn');
    expect(recall('Ann', 'brass key')).toBe('held');
    await play('restore');
    expect(recall('Ann', 'brass key')).toBe('forgotten');
    await play('touch horn');
    expect(changes.sort()).toEqual(['changed', 'given']);
    expect(await play('touch gauge')).toMatch(/ANN REMEMBERS.*ANN EXAMINED/);
  });

  it('gives a memory to someone who has stopped remembering, and nothing else goes in (Acceptance 17)', async () => {
    const { play, recall } = await boot();
    await play('touch drum');
    expect(recall('Ann', 'Cellar')).toBe('held');
    expect(recall('Ann', 'Hobb')).toBe('forgotten');
    await play('wait');
    expect(recall('Ann', 'Hobb')).toBe('forgotten');
  });

  it('asks an open condition of each person', async () => {
    const { play } = await boot();
    expect(await play('touch gauge')).not.toContain('SOMEONE BEREFT');
    await play('touch bell');
    expect(await play('touch gauge')).toContain('SOMEONE BEREFT');
  });

  it('lets the start block take a memory away, with no event for it', async () => {
    const { play, recall, changes } = await boot(FORMS.replace('  change the player to Ann\n', '  change the player to Ann\n  make Ann forget the brass key\n  make Hobb stop remembering\n'));
    expect(recall('Ann', 'brass key')).toBe('forgotten');
    expect(recall('Hobb', 'Yard')).toBe('none');
    await play('wait');
    expect(changes).toEqual([]);
  });

  it('lets the start block take away a memory of the player, once it has said who that is', async () => {
    const kept = await boot();
    expect(kept.recall('Hobb', 'Ann')).toBe('held');
    const { named, player, world } = await boot(FORMS.replace('  change the player to Ann\n', '  change the player to Ann\n  make Hobb forget the player\n  make Hobb stop remembering\n'));
    expect(RecallBehavior.recall(named('Hobb'), player.id, world)).toBe('forgotten');
  });

  it('leaves memory alone when a statement\'s `when` does not hold', async () => {
    const { play, recall, changes } = await boot(FORMS.replace('    make Ann forget the brass key\n', '    make Ann forget the brass key when Ann has examined the brass key\n'));
    await play('touch bell');
    expect(recall('Ann', 'brass key')).toBe('held');
    expect(changes).toEqual(['changed']);
    await play('down');
    await play('examine key');
    await play('up');
    await play('touch bell');
    expect(recall('Ann', 'brass key')).toBe('forgotten');
  });

  it('takes `remembered` for the slot that asks for it and no other, on the action or a line that extends it', async () => {
    const SWAP = 'define action swapping\n  grammar\n    swap the offer for the want\n  the want must be remembered\n  phrase sent-for\n\nextend action fetching\n  grammar\n    summon the absentee\n  the absentee must be remembered\n\n';
    const source = FORMS.replace('define phrases en-US', `${SWAP}define phrases en-US`).replace('You send for {the subject}.', 'You send away.');
    const { play } = await boot(source);
    expect(await play('swap bell for key')).toContain('You send away.');
    expect(await play('swap key for bell')).not.toContain('You send away.');
    expect(await play('summon key')).toContain('You send away.');
  });
});
