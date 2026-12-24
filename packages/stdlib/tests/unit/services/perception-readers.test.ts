/**
 * Perception has one home: no source file under `packages/` decides who
 * shares a place, or what an actor senses there, except the perception
 * service, the visibility system it asks, and the files listed here, each
 * with what it decides and why. A new one is either moved onto the service
 * or added to the list with its reason.
 *
 * A `copy` answers the service's own question for itself. It is a defect
 * with an issue, and the list of copies is pinned.
 *
 * Public interface: none (tests).
 * Owner context: `@sharpee/stdlib` — perception.
 *
 * References: ADR-379 D2 and D8 (one home; copies are filed), ADR-400 D1 and
 * D8, Acceptance 8. The pattern is world-model's `traversal-readers.test.ts`.
 */

import { describe, test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

const PACKAGES = path.resolve(__dirname, '../../../..');
const HOME = 'stdlib/src/services/PerceptionService.ts';

type Role =
  | 'home'              // the one answer
  | 'sight'             // the visibility system the home asks, and what it is built from
  | 'hearing'           // ADR-401's: which sounds reach a listener
  | 'asks sight'        // reads the visibility system's answer
  | 'another question'  // compares places, but not to say who perceives what
  | 'copy';             // answers the home's question itself — a defect with an issue

interface Entry {
  role: Role;
  decides: string;
  /** The GitHub issue that moves a copy. */
  issue?: number;
}

/** Files that may decide, relative to `packages/`. */
const LISTED: Record<string, Entry> = {
  [HOME]: { role: 'home', decides: 'what an actor perceives of an event' },

  'world-model/src/world/VisibilityBehavior.ts': { role: 'sight', decides: 'what an observer can see, and what is dark for it' },
  'world-model/src/world/WorldModel.ts': { role: 'sight', decides: 'canSee, handed to VisibilityBehavior; also which room a door leads to' },
  'world-model/src/world/PresenceBehavior.ts': { role: 'sight', decides: 'where a door or backdrop is present (ADR-374 D1)' },

  'world-model/src/world/HearingBehavior.ts': { role: 'hearing', decides: 'who hears, and how clearly a sound reaches them (ADR-401)' },
  'engine/src/sound/dispatcher.ts': { role: 'hearing', decides: 'who is asked whether a sound reaches them' },
  'engine/src/sound/propagation.ts': { role: 'hearing', decides: 'that a sound in the listener\'s own room is full, until ADR-401\'s default lands' },

  'stdlib/src/actions/context-adapter.ts': { role: 'asks sight', decides: 'canSee for an action, handed to the scope resolver' },
  'stdlib/src/actions/standard/going/going.ts': { role: 'asks sight', decides: 'whether the room arrived in is dark for the actor' },
  'stdlib/src/actions/standard/illumination-shared.ts': { role: 'asks sight', decides: 'whether a light changed what the actor can see' },
  'stdlib/src/actions/standard/looking/looking-data.ts': { role: 'asks sight', decides: 'whether the room looked at is dark for the actor' },

  'world-model/src/world/ReachabilityBehavior.ts': { role: 'another question', decides: 'what an actor can touch' },
  'branch-tester/src/derived-runner.ts': { role: 'another question', decides: 'which things a generated command can name' },
  'character/src/goals/pathfinding.ts': { role: 'another question', decides: 'whether a route has arrived' },
  'character/src/goals/step-evaluator.ts': { role: 'another question', decides: 'whether a goal\'s move has arrived' },
  'plugin-state-machine/src/guard-evaluator.ts': { role: 'another question', decides: 'whether a named actor is in a named room, as the author wrote it' },
  'stdlib/src/actions/standard/looking/snippet-resolver.ts': { role: 'another question', decides: 'whether a thing a room description mentions is in that room' },
  'stdlib/src/actions/standard/pushing/pushing.ts': { role: 'another question', decides: 'whether a thing stands on the floor to be pushed' },
  'stdlib/src/actions/standard/setting_course/setting_course.ts': { role: 'another question', decides: 'whether a vehicle is where its course leads' },
  'stdlib/src/actions/standard/taking/taking-data.ts': { role: 'another question', decides: 'whether a thing was taken out of something' },
  'stdlib/src/actions/standard/taking/taking.ts': { role: 'another question', decides: 'whether a thing was taken out of something' },
  'stdlib/src/npc/behaviors.ts': { role: 'another question', decides: 'whether a patrol has reached its next room' },
  'stdlib/src/validation/command-validator.ts': { role: 'another question', decides: 'whether a landmark is seen from outside it' },

  'character/src/conversation/scene-sub-step.ts': { role: 'copy', decides: 'who is with the player for a thread turn, and who left a scene', issue: 1008 },
  'character/src/goals/goal-sub-step.ts': { role: 'copy', decides: 'whether a `say` step\'s listener is there', issue: 1008 },
  'character/src/influence/influence-duration.ts': { role: 'copy', decides: 'whether two characters are still together', issue: 1008 },
  'character/src/influence/influence-sub-step.ts': { role: 'copy', decides: 'who an influence reaches', issue: 1008 },
  'character/src/propagation/propagation-sub-step.ts': { role: 'copy', decides: 'which characters pass facts to each other', issue: 1008 },
  'character/src/propagation/visibility.ts': { role: 'copy', decides: 'resolvePlayerPresence, a second presenceOf', issue: 1008 },
  'stdlib/src/actions/helpers/dialogue-selector.ts': { role: 'copy', decides: 'who was left behind in a scene', issue: 1008 },
  'stdlib/src/scope/scope-resolver.ts': { role: 'copy', decides: 'canSmell, and canHear until ADR-401 moves it', issue: 1009 },
  'stdlib/src/actions/standard/listening/listening.ts': { role: 'copy', decides: 'which sounds are in the actor\'s own room', issue: 1009 },
  'stdlib/src/actions/standard/smelling/smelling.ts': { role: 'copy', decides: 'which scents are in the actor\'s own room', issue: 1009 },
  'stdlib/src/actions/standard/asking/asking.ts': { role: 'copy', decides: 'whether the one asked is here', issue: 1010 },
  'stdlib/src/actions/standard/asking_for/asking-for.ts': { role: 'copy', decides: 'whether the one asked is here', issue: 1010 },
  'stdlib/src/actions/standard/showing/showing.ts': { role: 'copy', decides: 'whether the viewer is here', issue: 1010 },
  'stdlib/src/actions/standard/talking/talking.ts': { role: 'copy', decides: 'whether the one talked to is here', issue: 1010 },
  'stdlib/src/actions/standard/telling/telling.ts': { role: 'copy', decides: 'whether the one told is here', issue: 1010 },
  'stdlib/src/actions/standard/throwing/throwing.ts': { role: 'copy', decides: 'whether the target is here', issue: 1010 },
  'stdlib/src/npc/npc-service.ts': { role: 'copy', decides: 'which NPCs notice the player arrive or leave', issue: 1011 },
  'stdlib/src/scope/witness-system.ts': { role: 'copy', decides: 'who saw or heard an event; unused, and removed by ADR-418 D11', issue: 1012 },
  'engine/src/prose-pipeline/handlers/audibility.ts': { role: 'copy', decides: 'whether the player was the one who heard', issue: 1013 },
  'engine/src/prose-pipeline/pipeline.ts': { role: 'copy', decides: 'whether an entry\'s owner is with the player', issue: 1014 },
  'story-loader/src/build/engine-ready/present-entries.ts': { role: 'copy', decides: 'whether a `present` phrase\'s owner is with the player', issue: 1014 },
  'story-loader/src/build/removal-observer.ts': { role: 'copy', decides: 'whether the player was there when a thing went', issue: 1014 },
  'story-loader/src/evaluator.ts': { role: 'copy', decides: 'the `is here` condition', issue: 1014 },
  'story-loader/src/runtime/scheduler-constructs.ts': { role: 'copy', decides: 'whether the player is in a clause\'s region', issue: 1014 },
  'story-loader/src/runtime/statements.ts': { role: 'copy', decides: 'whether the player is where a vehicle stopped', issue: 1014 },
};

/** A call that finds where something is: `world.getLocation(x)`, `roomOf(x)`. */
const LOOKUP = String.raw`[\w.!]*(?:getLocation|getContainingRoom|[rR]oomOf)(?:\?\.)?\([^()]*\)(?:\?*\.id)?`;
/** A name for a place: `roomId`, `playerRoom.id`, `act.roomId`. */
const PLACE = String.raw`[\w.]*(?:[rR]oom|[lL]ocation)(?:Id)?(?:\?*\.id)?\b(?!\()`;
/** A name for the place someone is in: `playerLocation`, `ctx.npcRoom`. */
const WHOSE = String.raw`(?:\w+\.)*(?:player|npc|actor|observer|listener|hearer|speaker|viewer|target|owner|influencer|leaver|subject|place)(?:Room|Location)(?:Id)?(?:\?*\.id)?\b(?!\()`;
const IS = String.raw`\s*[!=]==\s*`;

/** The ways a file decides who shares a place or what an actor senses. */
const DECIDES: readonly RegExp[] = [
  // Two places compared.
  new RegExp(`${LOOKUP}${IS}(?:${LOOKUP}|${PLACE})|${PLACE}${IS}${LOOKUP}|${WHOSE}${IS}${PLACE}|${PLACE}${IS}${WHOSE}`),
  // Darkness, asked directly.
  /\bisDark(?:For)?\(/,
  // A sense or a presence with a body of its own.
  /^\s*(?:export |async |private |static |public |function )*(?:can(?:See|Hear|Smell|Perceive|Touch)\w*|presenceOf|isCoLocated|resolvePlayerPresence)\([^;]*\{$/m,
  // Actors gathered by the room they are in.
  /(?:Npcs|Entities|Actors|Characters)\.set\(loc(?:ation)?,|=> \w+\.has\(TraitType\.NPC\)\)/,
  /isInRegion\((?:player|observer|actor|npc)\b/,
  // Who a sound was for, and every actor asked what it hears or smells.
  /entities\??\.target\s*[!=]==\s*\w*(?:player|listener|npc|actor)|findByTrait\(TraitType\.LISTENER\)/i,
  /scopeResolver\.can(?:Hear|Smell)\(actor,/,
  // Who is a hearer. `!player.has(TraitType.LISTENER)` is not one: the engine
  // asks it before it gives the player the trait.
  /\.has(?:Trait)?\(TraitType\.ACUTE_HEARING\)|(?<![!\w.])\w[\w.]*\.has(?:Trait)?\(TraitType\.LISTENER\)/,
];

/** The Chord compiler never touches the world (ADR-210). */
const OUTSIDE_THE_WORLD = new Set(['chord']);

interface SourceText {
  /** Path under `packages/`, with forward slashes. */
  file: string;
  text: string;
}

function posix(p: string): string {
  return p.split(path.sep).join('/');
}

function sources(dir: string = PACKAGES, out: SourceText[] = []): SourceText[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', 'dist-esm', '_archive'].includes(entry.name)) continue;
    if (dir === PACKAGES && OUTSIDE_THE_WORLD.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const file = posix(path.relative(PACKAGES, full));
    if (entry.isDirectory()) {
      if (dir === PACKAGES || entry.name === 'src' || file.includes('/src/')) sources(full, out);
    } else if (file.includes('/src/') && file.endsWith('.ts') && !/\.(?:d|test|spec)\.ts$/.test(file)) {
      out.push({ file, text: fs.readFileSync(full, 'utf8') });
    }
  }
  return out;
}

function decides(text: string): boolean {
  const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  return DECIDES.some((pattern) => pattern.test(code));
}

/** The files that decide and are not listed. */
function unlisted(files: readonly SourceText[]): string[] {
  return files.filter(({ file, text }) => !(file in LISTED) && decides(text)).map(({ file }) => file);
}

function expectAllListed(files: readonly SourceText[]): void {
  const found = unlisted(files);
  expect(found, `ask PerceptionService instead, or list these with a reason:\n  ${found.join('\n  ')}`).toEqual([]);
}

describe('perception has one home (ADR-400 D1, D8)', () => {
  const files = sources();

  test('the scan reads the platform', () => {
    const names = files.map(({ file }) => file);
    expect(names).toContain(HOME);
    expect(names).toContain('character/src/act-detection/observe-sub-step.ts');
  });

  test('no file outside the list decides who shares a place or what an actor senses', () => {
    expectAllListed(files);
  });

  test('every listed file is there and still decides', () => {
    const byName = new Map(files.map(({ file, text }) => [file, text]));
    const stale = Object.keys(LISTED).filter((file) => !decides(byName.get(file) ?? ''));
    expect(stale, `no longer decide; drop their entries:\n  ${stale.join('\n  ')}`).toEqual([]);
  });

  test('every copy names its issue, and nothing else does', () => {
    const wrong = Object.entries(LISTED).filter(([, entry]) => (entry.role === 'copy') !== (entry.issue !== undefined));
    expect(wrong.map(([file]) => file)).toEqual([]);
  });

  test('the copies are these and no more', () => {
    const copies = Object.entries(LISTED).filter(([, entry]) => entry.role === 'copy').map(([file]) => file).sort();
    expect(copies).toEqual([
      'character/src/conversation/scene-sub-step.ts',
      'character/src/goals/goal-sub-step.ts',
      'character/src/influence/influence-duration.ts',
      'character/src/influence/influence-sub-step.ts',
      'character/src/propagation/propagation-sub-step.ts',
      'character/src/propagation/visibility.ts',
      'engine/src/prose-pipeline/handlers/audibility.ts',
      'engine/src/prose-pipeline/pipeline.ts',
      'stdlib/src/actions/helpers/dialogue-selector.ts',
      'stdlib/src/actions/standard/asking/asking.ts',
      'stdlib/src/actions/standard/asking_for/asking-for.ts',
      'stdlib/src/actions/standard/listening/listening.ts',
      'stdlib/src/actions/standard/showing/showing.ts',
      'stdlib/src/actions/standard/smelling/smelling.ts',
      'stdlib/src/actions/standard/talking/talking.ts',
      'stdlib/src/actions/standard/telling/telling.ts',
      'stdlib/src/actions/standard/throwing/throwing.ts',
      'stdlib/src/npc/npc-service.ts',
      'stdlib/src/scope/scope-resolver.ts',
      'stdlib/src/scope/witness-system.ts',
      'story-loader/src/build/engine-ready/present-entries.ts',
      'story-loader/src/build/removal-observer.ts',
      'story-loader/src/evaluator.ts',
      'story-loader/src/runtime/scheduler-constructs.ts',
      'story-loader/src/runtime/statements.ts',
    ]);
  });

  // The rules this landing took out, and others like them, put back in a file
  // that is not on the list.
  test.each([
    ['observers chosen by the player\'s room', 'npcs.filter((npc) => world.getLocation(npc.id) === playerLocation);'],
    ['scene partners chosen by the act\'s room', 'scene.participantIds.some((p) => world.getLocation(p) === act.roomId);'],
    ['the player visible because the rooms match', 'return { playerVisible: npcLocation === playerLocation };'],
    ['two rooms looked up and compared', 'if (world.getContainingRoom(a.id)?.id !== world.getContainingRoom(b.id)?.id) return;'],
    ['darkness asked directly', 'const blind = VisibilityBehavior.isDarkFor(npc, room, world);'],
    ['a sense of its own', 'function canHear(actor: IFEntity): boolean {\n  return true;\n}'],
    ['NPCs picked from a room', 'world.getContents(roomId).filter((e) => e.has(TraitType.NPC))'],
    ['who is a listener', 'return npc.has(TraitType.LISTENER);'],
    ['who hears acutely', 'if (!npc.has(TraitType.ACUTE_HEARING)) return;'],
  ])('it fails on a planted file: %s', (_name, line) => {
    const planted: SourceText = { file: 'character/src/planted.ts', text: `/** A planted rule. */\n${line}\n` };
    expect(unlisted([...files, planted])).toEqual(['character/src/planted.ts']);
    expect(() => expectAllListed([planted])).toThrow(
      /ask PerceptionService instead, or list these with a reason:\n {2}character\/src\/planted\.ts/,
    );
  });

  test('a rule in a comment, or a check of who holds a thing, is not a decision', () => {
    expect(decides('// npcLocation === playerLocation\n/* isDarkFor(a, b, c) */')).toBe(false);
    expect(decides('if (world.getLocation(item.id) === actor.id) return;')).toBe(false);
  });
});
