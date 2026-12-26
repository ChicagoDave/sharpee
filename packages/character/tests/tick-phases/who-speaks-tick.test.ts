/**
 * who-speaks-tick.test.ts — who speaks on a character's turn, through the
 * whole tick on builder-shaped configurations (ADR-421): the four ways a
 * line used to be lost (criterion 1), a conversation that cannot be broken
 * into (23), and the character halves of held lines (4), stopped facts (13)
 * and waiting lines (19).
 *
 * Owner context: @sharpee/character — tick-phases tests
 */
import { beforeEach, describe, expect, it } from 'vitest';
import type { ISemanticEvent, RandomService } from '@sharpee/core';
import type { IRCondition } from '@sharpee/chord';
import type { ISound } from '@sharpee/if-domain';
import {
  ActorTrait,
  CharacterModelTrait,
  ContainerTrait,
  HealthTrait,
  IdentityTrait,
  type IFEntity,
  NpcTrait,
  RoomTrait,
  TraitType,
  WorldModel,
} from '@sharpee/world-model';
import { markConversationTurn } from '../../src/conversation/conversation-marker';
import { createTraitMemoryAccess, registerCharacterScenes, type SceneBindingOptions } from '../../src/conversation/scene-binding';
import { closeScene, noteTopicMove, openScene } from '../../src/conversation/scene-runtime';
import { sceneWith } from '../../src/conversation/scene-store';
import type { GoalDef, GoalPriority, SayEntry } from '../../src/goals/goal-types';
import { type CharacterPhaseConfig, CharacterPhaseRegistry, createCharacterModelPhase } from '../../src/tick-phases';
import { perceivedIn } from './perceived';
import { scaffoldEntry } from './scaffold-entry';

describe('who speaks on a character\'s turn (ADR-421)', () => {
  let world: WorldModel;
  let parlor: IFEntity;
  let hall: IFEntity;
  let player: IFEntity;
  let william: IFEntity;
  let alice: IFEntity;
  let cara: IFEntity;
  let registry: CharacterPhaseRegistry;
  let sounds: ISound[];

  const room = (name: string): IFEntity => {
    const entity = world.createEntity(name, 'room');
    entity.add(new IdentityTrait({ name }));
    entity.add(new RoomTrait());
    entity.add(new ContainerTrait());
    return entity;
  };
  const person = (name: string, isPlayer = false): IFEntity => {
    const entity = world.createEntity(name, 'actor');
    entity.add(new IdentityTrait({ name }));
    entity.add(new ActorTrait({ isPlayer }));
    entity.add(new ContainerTrait());
    if (!isPlayer) {
      entity.add(new NpcTrait({}));
      entity.add(new CharacterModelTrait());
    }
    world.moveEntity(entity.id, parlor.id);
    return entity;
  };
  const model = (npc: IFEntity): CharacterModelTrait => npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;

  beforeEach(() => {
    world = new WorldModel();
    parlor = room('Parlor');
    hall = room('Hall');
    player = person('Player', true);
    world.setPlayer(player.id);
    [william, alice, cara] = ['William', 'Alice', 'Cara'].map((name) => person(name));
    registry = new CharacterPhaseRegistry();
    sounds = [];
    scenes();
  });

  /** Register the scene runtime with these loader hooks. */
  function scenes(options: SceneBindingOptions = {}): void {
    registerCharacterScenes(world, createTraitMemoryAccess(world), options);
  }

  function tick(turn: number, happened: ISemanticEvent[] = []): ISemanticEvent[] {
    sounds = [];
    return createCharacterModelPhase(registry)([william, alice, cara], {
      world,
      turn,
      random: {} as unknown as RandomService,
      playerLocation: world.getLocation(player.id)!,
      playerId: player.id,
      act: scaffoldEntry(world).act,
      perceivedBy: perceivedIn(world, happened),
      emitSound: (sound) => sounds.push(sound),
    });
  }

  /** A goal that says these lines to someone, one a turn. */
  const says = (id: string, lines: string[], to: IFEntity | undefined, priority: GoalPriority = 'medium'): GoalDef => ({
    id,
    activatesWhen: [],
    priority,
    mode: 'sequential',
    steps: lines.map((messageId) => ({ type: 'say', messageId, ...(to ? { to: { kind: 'entity' as const, id: to.id } } : {}) })),
  });
  const tells = (...excludes: IFEntity[]): CharacterPhaseConfig['propagationProfile'] =>
    ({ tendency: 'chatty', audience: 'anyone', pace: 'eager', excludes: excludes.map((e) => e.id) });
  const attack = (id = 'evt-attack'): ISemanticEvent => ({
    id, type: 'if.event.attacked', timestamp: 0,
    entities: { actor: player.id, location: parlor.id }, data: { target: cara.id },
  });
  const reaction = (messageId: string) => ({
    source: { kind: 'reaction' as const, rowId: '0' },
    events: [],
    line: { say: { kind: 'phrase' as const, messageId }, choice: { messageId }, priority: 'medium' as const },
  });
  /** A thread's beat with one line, and how often it ran and its thread moved. */
  function thread(owner: () => IFEntity, messageId: string | undefined, priority: GoalPriority = 'medium') {
    const count = { ran: 0, moved: 0 };
    const source = () => ({ kind: 'thread' as const, threadKey: 'the-thread', partnerId: player.id });
    const hooks: SceneBindingOptions = {
      threadTurnReady: (ownerId) =>
        ownerId === owner().id && count.moved === 0 && !model(owner()).pendingLineFrom(source()) ? priority : undefined,
      runBeat: () => {
        count.ran++;
        return {
          source: source(),
          events: [],
          ...(messageId !== undefined
            ? { line: { say: { kind: 'phrase' as const, messageId }, choice: { messageId }, priority } }
            : {}),
        };
      },
      advanceThread: () => { count.moved++; return []; },
    };
    return { count, hooks };
  }

  const spoken = (events: ISemanticEvent[]): string[] =>
    events.filter((e) => e.type === 'character.line.spoken').map((e) => (e.data as { messageId: string }).messageId);

  /** The lines said, in order, each checked to be a wire event, a prose event and one sound that names the first. */
  function linesOf(events: ISemanticEvent[]): string[] {
    const wire = events.filter((e) => e.type === 'character.scene.utterance');
    const lines = wire.map((e) => (e.data as { messageId: string }).messageId);
    expect(spoken(events)).toEqual(lines);
    expect(sounds.map((s) => [s.content?.messageId, s.ofEvent])).toEqual(wire.map((e, i) => [lines[i], e.id]));
    return lines;
  }

  describe('no line is lost when two people speak on one turn (criterion 1)', () => {
    it('two goals to speak to a third', () => {
      registry.register(william.id, { goalDefs: [says('greet', ['william-greets'], cara)] });
      registry.register(alice.id, { goalDefs: [says('warn', ['alice-warns'], cara, 'high')] });

      const events = tick(1);

      expect(linesOf(events)).toEqual(['alice-warns', 'william-greets']);
      // The first takes the conversation, and the second is said outside it.
      expect(sceneWith(world, cara.id)!.participantIds).toEqual([alice.id, cara.id]);
      expect(sceneWith(world, william.id)).toBeUndefined();
      expect([model(william).goalState.greet.active, model(alice).goalState.warn.active]).toEqual([false, false]);
      expect(linesOf(tick(2))).toEqual([]);
    });

    it('a reaction to the player, and a goal to speak to the one who reacts', () => {
      scenes({ seizeInitiative: (id, occasion) =>
        occasion.kind === 'witnessed-event' && id === cara.id ? reaction('cara-objects') : undefined });
      registry.register(alice.id, { goalDefs: [says('warn', ['alice-warns'], cara, 'low')] });

      expect(linesOf(tick(1, [attack()]))).toEqual(['cara-objects', 'alice-warns']);
      expect(model(alice).goalState.warn.active).toBe(false);
    });

    it('two facts passed to a third', () => {
      model(william).addFact('the-fire', 'witnessed', 'certain', 0);
      model(alice).addFact('the-will', 'witnessed', 'certain', 0);
      registry.register(william.id, { propagationProfile: tells(alice) });
      registry.register(alice.id, { propagationProfile: tells(william) });
      registry.register(cara.id, { propagationProfile: { tendency: 'mute' } });

      const events = tick(1);

      expect(linesOf(events)).toHaveLength(2);
      expect(events.filter((e) => e.type === 'character.line.spoken').map((e) => (e.data as { speakerId: string }).speakerId))
        .toEqual([william.id, alice.id]);
      expect([model(cara).knows('the-fire'), model(cara).knows('the-will')]).toEqual([true, true]);
    });

    it('two reactions to two acts', () => {
      scenes({ seizeInitiative: (id, occasion) => {
        if (occasion.kind !== 'witnessed-event') return undefined;
        if (occasion.eventId === 'first' && id === william.id) return reaction('william-objects');
        if (occasion.eventId === 'second' && id === alice.id) return reaction('alice-objects');
        return undefined;
      } });

      expect(linesOf(tick(1, [attack('first'), attack('second')]))).toEqual(['william-objects', 'alice-objects']);
      expect([model(william).pendingLines, model(alice).pendingLines]).toEqual([[], []]);
    });
  });

  it('someone who cannot break into a blocking conversation says nothing, and holds nobody (criterion 23)', () => {
    openScene(world, {
      participantIds: [cara.id, player.id],
      openedBy: { kind: 'initiative', openerId: cara.id },
      strength: 'blocking',
    });
    const { count, hooks } = thread(() => william, 'william-begins');
    scenes(hooks);
    registry.register(william.id, { interrupts: [{ target: alice.id, phrase: 'william-cuts-in' }] });
    registry.register(alice.id, { goalDefs: [says('warn', ['alice-warns'], player)] });

    expect(linesOf(tick(1))).toEqual(['alice-warns']);
    expect(count).toEqual({ ran: 0, moved: 0 });
    expect(sceneWith(world, player.id)!.participantIds).toEqual([cara.id, player.id]);
    expect(model(alice).goalState.warn.active).toBe(false);
  });

  describe('a held line (criterion 4)', () => {
    beforeEach(() => {
      registry.register(william.id, {
        interrupts: [{ target: alice.id, phrase: 'william-cuts-in' }],
        goalDefs: [says('alibi', ['alibi-one', 'alibi-two'], player)],
      });
      registry.register(alice.id, { goalDefs: [says('warn', ['alice-warns', 'alice-adds'], player, 'critical')] });
    });

    it('is not said while the other speaks, and is said on the first turn he does not', () => {
      const first = tick(1);
      expect(linesOf(first)).toEqual(['william-cuts-in', 'alibi-one']);
      expect(first.find((e) => (e.data as { messageId?: string }).messageId === 'william-cuts-in')!.entities.target).toBe(alice.id);
      expect(model(alice).goalState.warn).toMatchObject({ active: true, currentStep: 0 });
      expect(model(alice).heldLines()).toMatchObject([
        { source: { kind: 'goal', goalId: 'warn' }, held: { by: [william.id], sinceTurn: 1, cutInSaid: true } },
      ]);
      expect(first.filter((e) => e.type === 'character.author.line_held').map((e) => e.entities.actor)).toEqual([alice.id]);

      expect(linesOf(tick(2))).toEqual(['alibi-two']); // he cuts in once, not every turn
      expect(model(alice).heldLines()[0].held).toMatchObject({ sinceTurn: 1 });

      const third = tick(3);
      expect(linesOf(third)).toEqual(['alice-warns']);
      expect(third.filter((e) => e.type === 'character.author.line_released').map((e) => e.entities.actor)).toEqual([alice.id]);
      expect(model(alice).pendingLines).toEqual([]);
      expect(model(alice).goalState.warn).toMatchObject({ active: true, currentStep: 1 });
      expect(linesOf(tick(4))).toEqual(['alice-adds']);
    });

    it('is said when he leaves the room', () => {
      tick(1);
      world.moveEntity(william.id, hall.id);
      expect(linesOf(tick(2))).toEqual(['alice-warns']);
    });

    it('nobody is held by someone in another room', () => {
      world.moveEntity(william.id, hall.id);
      world.moveEntity(player.id, hall.id);
      expect(linesOf(tick(1))).toEqual(['alibi-one']); // hers is for the player, who is not with her
      expect(model(alice).heldLines()).toEqual([]);
    });

    it('is held by someone who has just answered the player, who says nothing more himself', () => {
      markConversationTurn(model(william), player.id, 1, 'during-command');
      expect(linesOf(tick(1))).toEqual([]);
      expect(model(alice).heldLines()).toMatchObject([{ held: { by: [william.id], cutInSaid: false } }]);
      expect(model(william).activeConversation).toEqual({ partnerId: player.id, lastTurn: 1 });
    });

    it('goes on when the pause after a conversation would hold a goal back', () => {
      tick(1);
      world.moveEntity(william.id, hall.id);
      markConversationTurn(model(alice), player.id, 2);
      expect(linesOf(tick(2))).toEqual(['alice-warns']);
      expect(linesOf(tick(3))).toEqual([]); // the rest of her goal waits out the pause
    });
  });

  it('an interrupted teller passes nothing, holds no line, and tells it later (criterion 13)', () => {
    model(alice).addFact('the-fire', 'witnessed', 'certain', 0);
    registry.register(alice.id, { propagationProfile: tells(william) });
    registry.register(cara.id, { propagationProfile: { tendency: 'mute' } });
    registry.register(william.id, {
      interrupts: [{ target: alice.id, phrase: 'william-cuts-in' }],
      goalDefs: [says('alibi', ['alibi-one'], player)],
    });

    expect(linesOf(tick(1))).toEqual(['alibi-one']);
    expect(model(cara).knows('the-fire')).toBe(false);
    expect(model(alice).pendingLines).toEqual([]);

    const later = tick(2);
    expect(linesOf(later)).toHaveLength(1);
    expect(model(cara).knows('the-fire')).toBe(true);
    expect(linesOf(tick(3))).toEqual([]);
  });

  describe('who can stop a teller (D7)', () => {
    beforeEach(() => {
      model(alice).addFact('the-fire', 'witnessed', 'certain', 0);
      registry.register(alice.id, { propagationProfile: tells(william) });
      registry.register(cara.id, { propagationProfile: { tendency: 'mute' } });
    });
    const told = (): boolean => model(cara).knows('the-fire');

    it('not someone whose line waits below a goal of theirs that is stuck', () => {
      registry.register(william.id, {
        interrupts: [{ target: alice.id }],
        goalDefs: [
          { id: 'watch', activatesWhen: [], priority: 'critical', mode: 'sequential', steps: [{ type: 'waitFor', conditions: ['threatened'] }] },
          says('alibi', ['alibi-one'], player, 'low'),
        ],
      });
      tick(1);
      expect(model(william).pendingLines).toEqual([]);
      expect(told()).toBe(true);
    });

    it('not someone who holds their tongue', () => {
      registry.register(william.id, {
        interrupts: [{ target: alice.id }],
        goalDefs: [{ id: 'alibi', activatesWhen: [], priority: 'medium', mode: 'sequential', steps: [{ type: 'say', list: [{ holdTongue: true }] }] }],
      });
      tick(1);
      expect(told()).toBe(true);
    });

    it('someone with a reaction ready, and someone who has just answered the player', () => {
      registry.register(william.id, { interrupts: [{ target: alice.id }] });
      scenes({
        reactionReady: (id) => (id === william.id ? 'medium' : undefined),
        seizeInitiative: (id, occasion) =>
          occasion.kind === 'witnessed-event' && id === william.id ? reaction('william-objects') : undefined,
      });
      expect(linesOf(tick(1, [attack()]))).toEqual(['william-objects']);
      expect(told()).toBe(false);

      markConversationTurn(model(william), player.id, 2, 'during-command');
      tick(2);
      expect(told()).toBe(false);
      tick(3);
      expect(told()).toBe(true);
    });

    it('a look ahead leaves the story\'s random stream as it found it', () => {
      const CONDITION: IRCondition = { kind: 'story-state', state: 'met' };
      let draws = 0;
      registry.setOracle({
        evalCondition: () => { draws++; return true; },
        isKindMember: () => false,
        lookAhead: (_world, read) => {
          const before = draws;
          const answer = read();
          expect(draws).toBeGreaterThan(before);
          draws = before;
          return answer;
        },
      });
      registry.register(william.id, {
        interrupts: [{ target: alice.id, while: CONDITION }],
        goalDefs: [says('alibi', ['alibi-one'], player)],
      });
      tick(1);
      expect(told()).toBe(false);
      expect(draws).toBe(1); // the interruptions step's own reading, and nothing else
    });
  });

  it('an `interrupts` rule applies only while its condition holds', () => {
    registry.register(william.id, {
      interrupts: [{ target: alice.id, while: ['threatened'] }],
      goalDefs: [says('alibi', ['alibi-one', 'alibi-two'], player)],
    });
    registry.register(alice.id, { goalDefs: [says('warn', ['alice-warns', 'alice-adds'], player)] });

    expect(linesOf(tick(1))).toEqual(['alibi-one', 'alice-warns']);
    model(william).setThreat('cornered');
    expect(linesOf(tick(2))).toEqual(['alibi-two']);
    expect(model(alice).heldLines()).toHaveLength(1);
  });

  it('a compiled condition with no story to read it is refused', () => {
    registry.register(william.id, { interrupts: [{ target: alice.id, while: { kind: 'story-state', state: 'met' } }] });
    expect(() => tick(1)).toThrow(/no story oracle is bound/);
  });

  describe('what an author may find surprising, and shapes with conditions', () => {
    it('someone can be held by a person who then finds the conversation taken', () => {
      // Cara answers first and takes the player's conversation, which
      // William's question needs. Alice was held for him all the same.
      scenes({ seizeInitiative: (id, occasion) => {
        if (occasion.kind !== 'witnessed-event') return undefined;
        if (id === cara.id) return { ...reaction('cara-objects'), line: { ...reaction('cara-objects').line, priority: 'high' as const } };
        if (id === william.id) return { ...reaction('william-asks'), line: { ...reaction('william-asks').line, question: 'why' } };
        return undefined;
      } });
      registry.register(william.id, { interrupts: [{ target: alice.id, phrase: 'william-cuts-in' }] });
      registry.register(alice.id, { goalDefs: [says('warn', ['alice-warns'], player)] });

      expect(linesOf(tick(1, [attack()]))).toEqual(['cara-objects']);
      expect(model(william).pendingLines).toHaveLength(1);
      expect(model(alice).heldLines()).toMatchObject([{ held: { by: [william.id], cutInSaid: false } }]);
      expect(linesOf(tick(2))).toEqual(['alice-warns']); // his question still waits, so nobody holds her
    });

    it('someone can end the player\'s conversation and then be interrupted', () => {
      openScene(world, { participantIds: [cara.id, player.id], openedBy: { kind: 'initiative', openerId: cara.id } });
      const { count, hooks } = thread(() => william, 'william-begins');
      scenes(hooks);
      registry.register(alice.id, { interrupts: [{ target: william.id }] });
      model(alice).putPendingLine({
        source: { kind: 'reaction', rowId: '0' }, addressee: { kind: 'entity', id: player.id },
        say: { kind: 'phrase', messageId: 'alice-asks' }, priority: 'medium', question: 'why',
      });

      expect(linesOf(tick(1))).toEqual(['alice-asks']);
      // His beat has run, once, and its line is held (D4).
      expect(count).toEqual({ ran: 1, moved: 0 });
      expect(model(william).heldLines()).toMatchObject([{ source: { kind: 'thread' }, held: { by: [alice.id] } }]);
      expect(sceneWith(world, player.id)!.participantIds).toEqual([alice.id, player.id]);
      expect(sceneWith(world, cara.id)).toBeUndefined();
    });
  });

  it('a held reaction keeps its line and its question, and its row does not run again', () => {
    let ran = 0;
    scenes({
      seizeInitiative: (id, occasion) => {
        if (occasion.kind !== 'witnessed-event' || id !== alice.id) return undefined;
        ran++;
        return { ...reaction('alice-asks'), line: { ...reaction('alice-asks').line, question: 'why' } };
      },
      sayPendingLine: (_id, line) => ({
        messageId: line.say.kind === 'phrase' ? line.say.messageId : '', params: {}, events: [], openWord: 'asks',
        ...(line.question !== undefined
          ? { openExchange: { exchangeId: `alice.${line.question}`, speakerId: alice.id, openedTurn: 1, responses: [] } }
          : {}),
      }),
    });
    registry.register(william.id, { interrupts: [{ target: alice.id }], goalDefs: [says('alibi', ['alibi-one'], player)] });

    expect(linesOf(tick(1, [attack()]))).toEqual(['alibi-one']);
    expect(model(alice).heldLines()).toMatchObject([{ question: 'why' }]);
    expect(sceneWith(world, player.id)).toBeUndefined();

    expect(linesOf(tick(2))).toEqual(['alice-asks']);
    expect(sceneWith(world, player.id)!.openExchange).toMatchObject({ exchangeId: 'alice.why' });
    expect(ran).toBe(1);
  });

  it('a line to nobody that asks a question waits for a conversation with the player to ask it in', () => {
    const talk = () => openScene(world, {
      participantIds: [alice.id, player.id], openedBy: { kind: 'initiative', openerId: alice.id },
    }).scene.id;
    scenes({
      seizeInitiative: (id, occasion) => occasion.kind === 'subject-change' && id === alice.id
        ? { ...reaction('alice-remarks'), line: { ...reaction('alice-remarks').line, question: 'why' } }
        : undefined,
      sayPendingLine: () => ({
        messageId: 'alice-remarks', params: {}, events: [], openWord: 'asks',
        openExchange: { exchangeId: 'alice.why', speakerId: alice.id, openedTurn: 1, responses: [] },
      }),
    });
    const sceneId = talk();
    noteTopicMove(world, sceneId, 'the-fire');
    noteTopicMove(world, sceneId, 'the-will');
    markConversationTurn(model(alice), player.id, 1, 'during-command');

    expect(linesOf(tick(1))).toEqual([]);
    closeScene(world, sceneId, 'exit', createTraitMemoryAccess(world));
    expect(linesOf(tick(2))).toEqual([]);
    expect(model(alice).pendingLines).toHaveLength(1);

    talk();
    expect(linesOf(tick(3))).toEqual(['alice-remarks']);
    expect(sceneWith(world, player.id)!.openExchange).toMatchObject({ exchangeId: 'alice.why' });
  });

  describe('a list under `say` (D4)', () => {
    /** A goal with one step, a list, then one plain line. */
    const chooses = (list: SayEntry[], priority: GoalPriority = 'medium'): GoalDef => ({
      id: 'warn', activatesWhen: [], priority, mode: 'sequential',
      steps: [
        { type: 'say', to: { kind: 'player' }, list },
        { type: 'say', to: { kind: 'player' }, messageId: 'alice-adds' },
      ],
    });
    const williamSpeaks = (...lines: string[]) =>
      registry.register(william.id, { interrupts: [{ target: alice.id }], goalDefs: [says('alibi', lines, player)] });

    it('says the entry that applies when it is said, not when it was held', () => {
      williamSpeaks('alibi-one');
      registry.register(alice.id, { goalDefs: [chooses([{ messageId: 'alice-tries-again', when: ['interrupted'] }, { messageId: 'alice-warns' }])] });
      expect(linesOf(tick(1))).toEqual(['alibi-one']);
      expect(model(alice).pendingLines).toMatchObject([{ say: { kind: 'list', listId: 'warn' }, addressee: { kind: 'player' } }]);
      expect(linesOf(tick(2))).toEqual(['alice-tries-again']);
      expect(linesOf(tick(3))).toEqual(['alice-adds']);
    });

    it('hold their tongue says nothing, drops the line, moves the goal on, and holds nobody back', () => {
      registry.register(william.id, { goalDefs: [says('alibi', ['alibi-one'], player, 'low')] });
      registry.register(alice.id, { interrupts: [{ target: william.id }], goalDefs: [chooses([{ holdTongue: true }], 'high')] });
      const events = tick(1);
      expect(linesOf(events)).toEqual(['alibi-one']);
      expect(model(william).heldLines()).toEqual([]);
      expect(model(alice).pendingLines).toEqual([]);
      expect(model(alice).goalState.warn).toMatchObject({ active: true, currentStep: 1 });
      expect(events.filter((e) => e.type === 'character.author.line_dropped')).toHaveLength(1);
    });

    it('a held line keeps its choice of holding their tongue until nobody interrupts it', () => {
      williamSpeaks('alibi-one', 'alibi-two');
      registry.register(alice.id, { goalDefs: [chooses([{ holdTongue: true, when: ['interrupted'] }, { messageId: 'alice-warns' }])] });
      tick(1);
      tick(2);
      expect(model(alice).heldLines()).toHaveLength(1);
      expect(linesOf(tick(3))).toEqual([]);
      expect(model(alice).goalState.warn).toMatchObject({ currentStep: 1 });
    });

    it('when nothing applies the line stays, holds nobody back and is said once something does', () => {
      registry.register(william.id, { goalDefs: [says('alibi', ['alibi-one'], player, 'low')] });
      registry.register(alice.id, {
        interrupts: [{ target: william.id }], goalDefs: [chooses([{ messageId: 'alice-warns', when: ['threatened'] }], 'high')],
      });
      expect(linesOf(tick(1))).toEqual(['alibi-one']);
      expect(model(alice).goalState.warn).toMatchObject({ active: true, currentStep: 0 });
      expect(model(alice).pendingLines).toHaveLength(1);
      model(alice).setThreat('cornered');
      expect(linesOf(tick(2))).toEqual(['alice-warns']);
    });

    it('a compiled `when` with no story to read it is refused', () => {
      registry.register(alice.id, { goalDefs: [chooses([{ messageId: 'alice-warns', when: { kind: 'story-state', state: 'met' } }])] });
      expect(() => tick(1)).toThrow(/no story oracle is bound/);
    });
  });

  describe('a thread\'s beat (D4)', () => {
    it('interrupted, it runs once and its line waits; the thread moves when the line is said', () => {
      const { count, hooks } = thread(() => alice, 'alice-begins');
      scenes(hooks);
      registry.register(william.id, { interrupts: [{ target: alice.id, phrase: 'william-cuts-in' }], goalDefs: [says('alibi', ['alibi-one', 'alibi-two'], undefined)] });

      expect(linesOf(tick(1))).toEqual(['william-cuts-in', 'alibi-one']);
      expect(count).toEqual({ ran: 1, moved: 0 });
      expect(model(alice).heldLines()).toMatchObject([{ source: { kind: 'thread', threadKey: 'the-thread', partnerId: player.id } }]);
      expect(linesOf(tick(2))).toEqual(['alibi-two']);
      expect(linesOf(tick(3))).toEqual(['alice-begins']);
      expect(count).toEqual({ ran: 1, moved: 1 });
      expect(model(alice).pendingLines).toEqual([]);
    });

    it('with no words, it is passed without holding a line', () => {
      const { count, hooks } = thread(() => alice, undefined);
      scenes(hooks);
      expect(linesOf(tick(1))).toEqual([]);
      expect(count).toEqual({ ran: 1, moved: 1 });
      expect(model(alice).pendingLines).toEqual([]);
    });

    it('speaks at its thread\'s own priority', () => {
      scenes(thread(() => alice, 'alice-begins', 'high').hooks);
      registry.register(william.id, { goalDefs: [says('alibi', ['alibi-one'], player)] });
      expect(linesOf(tick(1))).toEqual(['alice-begins', 'alibi-one']);
    });
  });

  it('a line for someone the story has removed is dropped, and the next one is said (criterion 17)', () => {
    let gone = false;
    registry.setOracle({ evalCondition: () => true, isKindMember: () => false, isGone: (id) => gone && id === cara.id });
    registry.register(alice.id, { goalDefs: [says('warn', ['alice-warns'], cara, 'high'), says('greet', ['alice-greets'], player, 'low')] });
    world.moveEntity(cara.id, hall.id);
    expect(linesOf(tick(1))).toEqual(['alice-greets']);
    gone = true;
    tick(2);
    expect(model(alice).pendingLines).toEqual([]);
    expect(model(alice).goalState.warn.active).toBe(false);
  });

  it('two people who are nowhere are not in one room', () => {
    for (const person of [william, alice]) world.moveEntity(person.id, null);
    registry.register(alice.id, { goalDefs: [says('warn', ['alice-warns'], william)] });
    expect(linesOf(tick(1))).toEqual([]);
    expect(model(alice).pendingLines).toHaveLength(1);
  });

  it('a goal that ends in a confession drains the pressure when its line is said, not while it is held', () => {
    model(alice).setPressure(75, 'breaking');
    registry.register(william.id, { interrupts: [{ target: alice.id }], goalDefs: [says('alibi', ['alibi-one'], player)] });
    registry.register(alice.id, { goalDefs: [{ ...says('confess', ['alice-confesses'], player), discharges: true }] });
    tick(1);
    expect(model(alice).pressure.band).toBe('breaking');
    expect(linesOf(tick(2))).toEqual(['alice-confesses']);
    expect(model(alice).pressure).toEqual({ value: 0, band: 'clear' });
  });

  describe('one person says one line a turn (criterion 19)', () => {
    it('the higher line now and the other next, neither held, and a row that fires twice says it once', () => {
      scenes({ seizeInitiative: (id, occasion) =>
        occasion.kind === 'witnessed-event' && id === alice.id ? reaction('alice-objects') : undefined });
      registry.register(alice.id, { goalDefs: [says('warn', ['alice-warns', 'alice-adds'], player, 'high')] });

      const first = tick(1, [attack('first')]);
      expect(linesOf(first)).toEqual(['alice-warns']);
      expect(model(alice).heldLines()).toEqual([]);
      expect(first.filter((e) => e.type === 'character.author.line_waiting')).toHaveLength(1);

      expect(linesOf(tick(2, [attack('second')]))).toEqual(['alice-adds']);
      expect(model(alice).pendingLines).toHaveLength(1);

      expect(linesOf(tick(3))).toEqual(['alice-objects']);
      expect(linesOf(tick(4))).toEqual([]);
    });
  });

  it('a line for someone who is dead is dropped, and the goal moves on', () => {
    registry.register(alice.id, { goalDefs: [says('warn', ['alice-warns'], cara)] });
    cara.add(new HealthTrait({ dead: true }));

    const events = tick(1);

    expect(linesOf(events)).toEqual([]);
    expect(model(alice).pendingLines).toEqual([]);
    expect(model(alice).goalState.warn.active).toBe(false);
    expect(events.filter((e) => e.type === 'character.author.line_dropped')).toHaveLength(1);
  });

  it('while a line waits for someone elsewhere, the person\'s other goals go on', () => {
    world.moveEntity(cara.id, hall.id);
    registry.register(alice.id, {
      goalDefs: [
        says('warn', ['alice-warns'], cara, 'high'),
        { id: 'hum', activatesWhen: [], priority: 'low', mode: 'sequential', steps: [{ type: 'act', messageId: 'alice-hums' }] },
      ],
    });
    const hums = (events: ISemanticEvent[]) => events.filter((e) => e.type === 'character.goal.step').length;

    expect(hums(tick(1))).toBe(0); // coming to a line uses the turn
    expect(hums(tick(2))).toBe(1);
    expect(model(alice).pendingLines).toHaveLength(1);
  });

  describe('a silence line', () => {
    beforeEach(() => {
      openScene(world, { participantIds: [alice.id, cara.id], openedBy: { kind: 'initiative', openerId: alice.id } });
      scenes({ seizeInitiative: (id, occasion) =>
        occasion.kind === 'silence' && id === alice.id ? reaction('alice-fills-the-silence') : undefined });
    });

    it('is said when nobody else speaks in the conversation', () => {
      expect([1, 2, 3].map((turn) => linesOf(tick(turn)))).toEqual([[], [], ['alice-fills-the-silence']]);
    });

    it('is dropped when its own speaker says something else there', () => {
      tick(1);
      tick(2);
      registry.register(alice.id, { goalDefs: [says('warn', ['alice-warns'], cara, 'high')] });
      expect(linesOf(tick(3))).toEqual(['alice-warns']);
      expect(model(alice).pendingLines).toEqual([]);
      expect(linesOf(tick(4))).toEqual([]);
    });

    it('is dropped when somebody else does, and is not said later', () => {
      tick(1);
      tick(2);
      registry.register(cara.id, { goalDefs: [says('ask', ['cara-asks'], alice, 'low')] });
      expect(linesOf(tick(3))).toEqual(['cara-asks']);
      expect(model(alice).pendingLines).toEqual([]);
      expect(linesOf(tick(4))).toEqual([]);
    });
  });
});
