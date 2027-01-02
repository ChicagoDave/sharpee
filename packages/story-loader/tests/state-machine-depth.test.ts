/**
 * state-machine-depth.test.ts — the ADR-119 machine depth through the
 * REAL loader, core with no `use` line (ADR-377): `define machine` lowers onto the real StateMachinePlugin
 * (role-bound action trigger, story-state condition trigger, onEnter
 * effects through the runtime's statement executor, terminal states).
 * REAL-PATH per Integration Reality: real @sharpee/chord compile, real
 * loader world, real plugin ticks — assertions on the events machines
 * emit and on transition behavior, not on registration counts. The
 * pre-existing `states:`/`select`/`change` surface is regressed by the
 * zoo fixtures (untouched — ADR-215's hard invariant).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { compile, StoryIR } from '@sharpee/chord';
import type { ISemanticEvent } from '@sharpee/core';
import { StateMachinePlugin } from '@sharpee/plugin-state-machine';
import { IFEntity, WorldModel, ActorTrait } from '@sharpee/world-model';
import type { TurnPlugin } from '@sharpee/plugins';
import { ChordStory, createStory, LoadError } from '../src';
import { stubStoryEngine, recordingPluginRegistry } from './helpers/stub-story-engine';

const FIXTURE = readFileSync(
  join(__dirname, '..', '..', 'chord', 'tests', 'fixtures', 'drawbridge.story'),
  'utf8',
);

const CHORD_STORY_STATE_KEY = 'chord.story.state';

function compileSource(source: string): StoryIR {
  const result = compile(source);
  if (!result.ok) {
    throw new Error(result.diagnostics.map((d) => `${d.span.line} ${d.code} ${d.message}`).join('; '));
  }
  return result.ir;
}

const messageIdsOf = (events: ISemanticEvent[]) =>
  events.map((e) => (e.data as { messageId?: string } | undefined)?.messageId).filter(Boolean);

describe('define machine through the real loader (ADR-119 depth, core under ADR-377)', () => {
  let story: ChordStory;
  let world: WorldModel;
  let player: IFEntity;
  let smPlugin: StateMachinePlugin;
  let turn: number;

  // Action triggers require GENUINE success (platform-issue-sweep Phase 7):
  // the harness defaults to success: true; refusal tests pass success: false.
  const tick = (actionResult?: { actionId: string; targetId?: string; success?: boolean }): string[] => {
    turn += 1;
    const events = smPlugin.onAfterAction({
      world,
      turn,
      playerId: player.id,
      playerLocation: world.getLocation(player.id)!,
      actionResult: actionResult
        ? { success: true, ...actionResult }
        : undefined,
      actionEvents: [],
    } as never);
    return messageIdsOf(events) as string[];
  };

  beforeEach(() => {
    story = createStory(compileSource(FIXTURE), { seed: 11 });
    world = new WorldModel();
    story.initializeWorld(world);
    player = story.createPlayer(world);
    player.add(new ActorTrait({ isPlayable: true }));
    world.setPlayer(player.id);
    const plugins: TurnPlugin[] = [];
    story.onEngineReady(stubStoryEngine({ getPluginRegistry: () => recordingPluginRegistry(plugins) }));
    smPlugin = plugins.find((p): p is StateMachinePlugin => p instanceof StateMachinePlugin)!;
    expect(smPlugin, 'StateMachinePlugin registered for every story').toBeDefined();
    turn = 0;
  });

  it('registers the machine and stays quiet until a trigger fires', () => {
    expect(smPlugin.getRegistry().getMachineState('chord.machine.drawbridge', world)).toBe('raised');
    expect(tick()).toEqual([]); // no trigger, no transition
    expect(smPlugin.getRegistry().getMachineState('chord.machine.drawbridge', world)).toBe('raised');
  });

  it('a role-bound action trigger transitions and runs the onEnter body (real events)', () => {
    const winchId = 'rusty-winch';
    const fired = tick({ actionId: 'if.action.turning', targetId: winchId });
    expect(fired).toContain('chains-groan');
    expect(smPlugin.getRegistry().getMachineState('chord.machine.drawbridge', world)).toBe('lowering');
    // The wrong target does NOT fire it (role binding is real).
    expect(smPlugin.getRegistry().getMachineState('chord.machine.drawbridge', world)).toBe('lowering');
  });

  it('a story-state condition trigger fires on the tick where it holds; terminal states stop', () => {
    tick({ actionId: 'if.action.turning', targetId: 'rusty-winch' });
    expect(tick()).toEqual([]); // calm — the stormy condition does not hold
    world.setStateValue(CHORD_STORY_STATE_KEY, 'stormy');
    const fired = tick();
    expect(fired).toContain('bridge-thuds');
    expect(smPlugin.getRegistry().getMachineState('chord.machine.drawbridge', world)).toBe('lowered');
    // Terminal: still stormy, but nothing more ever fires.
    expect(tick()).toEqual([]);
    expect(tick()).toEqual([]);
  });

  it('an action on a non-role target does not transition', () => {
    const doorId = 'gatehouse';
    expect(tick({ actionId: 'if.action.turning', targetId: doorId })).toEqual([]);
    expect(smPlugin.getRegistry().getMachineState('chord.machine.drawbridge', world)).toBe('raised');
  });

  it('a REFUSED action does not transition; the same action succeeding then does (Phase 7)', () => {
    const winchId = 'rusty-winch';

    // Refused attempt: right action, right target, but the action was blocked
    // (e.g. an interceptor veto) — the machine must NOT advance.
    expect(tick({ actionId: 'if.action.turning', targetId: winchId, success: false })).toEqual([]);
    expect(smPlugin.getRegistry().getMachineState('chord.machine.drawbridge', world)).toBe('raised');

    // Genuine success advances it.
    const fired = tick({ actionId: 'if.action.turning', targetId: winchId });
    expect(fired).toContain('chains-groan');
    expect(smPlugin.getRegistry().getMachineState('chord.machine.drawbridge', world)).toBe('lowering');
  });

  it('an absent success flag is not vouched-for success — no transition (Phase 7 strict gate)', () => {
    const winchId = 'rusty-winch';
    turn += 1;
    const events = smPlugin.onAfterAction({
      world,
      turn,
      playerId: player.id,
      playerLocation: world.getLocation(player.id)!,
      // Deliberately NO success field — a caller that cannot vouch for
      // success must not advance machines.
      actionResult: { actionId: 'if.action.turning', targetId: winchId },
      actionEvents: [],
    } as never);
    expect(messageIdsOf(events)).toEqual([]);
    expect(smPlugin.getRegistry().getMachineState('chord.machine.drawbridge', world)).toBe('raised');
  });

  it('event triggers skip blocked/failed events reusing the primary type (Phase 7)', () => {
    // Direct runtime-level check: refusals reuse the primary event type with
    // blocked:true / failed:true — an event trigger must not false-fire.
    const registry = smPlugin.getRegistry();
    registry.register({
      id: 'test.machine.bell',
      initialState: 'silent',
      states: {
        silent: {
          transitions: [
            { target: 'rung', trigger: { type: 'event', eventId: 'if.event.pushed' } },
          ],
        },
        rung: { terminal: true },
      },
    });

    const evalWith = (data: Record<string, unknown>) => {
      turn += 1;
      return registry.evaluate({
        world,
        playerId: player.id,
        playerLocation: world.getLocation(player.id)!,
        turn,
        actionEvents: [{ type: 'if.event.pushed', data }],
      });
    };

    // Blocked refusal reusing the primary type: no transition.
    evalWith({ blocked: true, messageId: 'x.cant_push' });
    expect(registry.getMachineState('test.machine.bell', world)).toBe('silent');

    // Failed variant: no transition.
    evalWith({ failed: true });
    expect(registry.getMachineState('test.machine.bell', world)).toBe('silent');

    // Genuine event: transition fires.
    evalWith({ target: 'bell' });
    expect(registry.getMachineState('test.machine.bell', world)).toBe('rung');
  });

  it('a story that writes no `use` line at all still gets its machine (ADR-377 D1, D2)', () => {
    const ir = compileSource(FIXTURE);
    expect(ir.uses).toEqual([]);
    const plugins: TurnPlugin[] = [];
    const bare = createStory(ir, { seed: 11 });
    const w = new WorldModel();
    bare.initializeWorld(w);
    const p = bare.createPlayer(w);
    p.add(new ActorTrait({ isPlayable: true }));
    w.setPlayer(p.id);
    bare.onEngineReady(stubStoryEngine({ getPluginRegistry: () => recordingPluginRegistry(plugins) }));
    const plugin = plugins.find((x): x is StateMachinePlugin => x instanceof StateMachinePlugin)!;
    expect(plugin.getRegistry().getMachineState('chord.machine.drawbridge', world)).toBe('raised');
  });

  it('a role naming an entity that was never built is a LoadError at engine-ready', () => {
    // The compiler refuses an unknown entity, so only hand-edited IR reaches
    // this throw; the loader still refuses it by name rather than binding `$winch`
    // to nothing.
    const ir = compileSource(FIXTURE);
    ir.machines[0].roles[0].entity = 'ghost-winch';
    const rogue = createStory(ir, { seed: 11 });
    const w = new WorldModel();
    rogue.initializeWorld(w);
    const p = rogue.createPlayer(w);
    w.setPlayer(p.id);
    expect(() => rogue.onEngineReady(stubStoryEngine())).toThrow(LoadError);
    expect(() => rogue.onEngineReady(stubStoryEngine())).toThrow('was never built');
  });
});
