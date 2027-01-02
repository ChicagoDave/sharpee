/**
 * character-transitions.test.ts — ADR-310 D3 transition statements through
 * the real load-and-dispatch path: `change <person>'s mood to <word>` and
 * `make <person> <feeling> <target>` in an entity on-clause change that
 * person's CharacterModelTrait (asserted on trait state, not events alone)
 * and replay what changed as `npc.character.*` author-channel events. A transition on a
 * person without the model is a compile error, or a loud LoadError where
 * only play can tell, never a silent no-op.
 * (The statements compiled and silently dropped until 2026-08-15 — found
 * by the character-acceptance fixture story.)
 */
import { describe, expect, it } from 'vitest';
import { compile } from '@sharpee/chord';
import type { ISemanticEvent } from '@sharpee/core';
import { EngineRandomService } from '@sharpee/engine';
import { attackingAction } from '@sharpee/stdlib';
import { CharacterModelTrait, IFEntity, MOOD_AXES, TraitType, WorldModel, ActorTrait } from '@sharpee/world-model';
import { createStory, LoadError } from '../src';
import { runValidatePhase, runExecutePhase, runReportPhase } from '@sharpee/stdlib';

const STORY =
  'story\n  title: T\n  authors:\n    N\n  id: t\n\n' +
  'create the Cell\n  a room\n\n  A cell.\n\n' +
  'create Alex\n  a person\n  playable\n  starts in the Cell\n\n  You.\n\nbefore the game starts\n  change the player to Alex\n\n' +
  'create the Guard\n' +
  '  a person\n' +
  '  in the Cell\n' +
  '  knows the-routine, witnessed, certain\n' +
  '\n' +
  '  on the player attacking\n' +
  "    change the Guard's mood to panicked\n" +
  '    make the Guard wary of the player\n' +
  '\n' +
  '  A guard.\n';

const PLAIN_STORY = STORY.replace('  knows the-routine, witnessed, certain\n', '');

function load(source: string) {
  const { ir, diagnostics } = compile(source);
  expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  const story = createStory(ir!);
  const world = new WorldModel();
  // ADR-327 D10: world first, role second.
  story.initializeWorld(world);
  const player = story.createPlayer(world);
  player.add(new ActorTrait({ isPlayable: true }));
  world.setPlayer(player.id);
  const guard = world.getAllEntities().find((e: IFEntity) => e.name?.toLowerCase().includes('guard'))!;
  return { world, player, guard };
}

function attack(world: WorldModel, player: IFEntity, target: IFEntity): ISemanticEvent[] {
  const context: any = {
    world,
    player,
    actor: player,
    random: new EngineRandomService(7),
    action: attackingAction,
    currentLocation: world.getContainingRoom(player.id),
    command: {
      parsed: { action: 'attack', extras: {}, structure: {} },
      directObject: { entity: target },
    },
    sharedData: {},
    requireScope: () => ({ ok: true }),
    canSee: () => true,
    canReach: () => true,
    requireCarriedOrImplicitTake: () => ({ ok: true }),
    event: (type: string, data: Record<string, unknown>): ISemanticEvent =>
      ({ id: `t-${type}`, type, timestamp: 0, entities: {}, data }) as ISemanticEvent,
  };
  const validation = runValidatePhase(attackingAction, context);
  expect(validation.valid, JSON.stringify(validation)).toBe(true);
  context.validationResult = validation;
  runExecutePhase(attackingAction, context);
  return runReportPhase(attackingAction, context);
}

describe('D3 transitions through the real attack dispatch', () => {
  it('a mood and a feeling change on the person named, and replay author transition rows', () => {
    const { world, player, guard } = load(STORY);
    const trait = guard.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;
    expect(trait.getMood()).toBe('calm');

    const events = attack(world, player, guard);

    // The mutation, on the trait: exactly the panicked axes and the
    // feeling the author wrote.
    expect(trait.moodValence).toBe(MOOD_AXES.panicked.valence);
    expect(trait.moodArousal).toBe(MOOD_AXES.panicked.arousal);
    expect(trait.feelings).toEqual({ [player.id]: { 'wary of': 'plain' } });

    // The reports pass replays the recorded from→to as author rows.
    const mood = events.find((e) => e.type === 'npc.character.mood_changed')!;
    expect(mood).toBeDefined();
    // The interceptor effect envelope re-mints events from {type, payload},
    // so attribution rides the payload, not event.entities, on this path.
    expect(mood.data).toMatchObject({ from: 'calm', to: 'panicked' });
    const feeling = events.find((e) => e.type === 'npc.character.disposition_changed')!;
    expect(feeling).toBeDefined();
    expect(feeling.data).toMatchObject({ feeling: 'wary of', to: 'plain', toward: player.id });
  });

  it('a transition on a person without the character model is refused when the story compiles', () => {
    const codes = compile(PLAIN_STORY).diagnostics.filter((d) => d.severity === 'error').map((d) => d.code);
    expect(codes).toEqual(['analysis.feeler-not-character', 'analysis.feeler-not-character']);
  });

  it('one that turns out in play to be on such a person throws loudly', () => {
    const { world, player, guard } = load(STORY);
    guard.remove(TraitType.CHARACTER_MODEL);

    expect(() => attack(world, player, guard)).toThrow(LoadError);
  });
});
