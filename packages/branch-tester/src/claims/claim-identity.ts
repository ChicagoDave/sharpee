/**
 * claim-identity.ts — when two worlds are one state to the claims walk
 * (ADR-365 D2, D5; the 2026-11-12 note on D2).
 *
 * Purpose: the walk merges two worlds when their identities are equal, and
 * a merged world is walked from once. So a field the identity leaves out
 * can hide the path to a claim. The identity is therefore
 * built by exclusion: it hashes the world's whole snapshot, minus the parts
 * `IDENTITY_IGNORES` names, each with its reason. A field the platform or
 * the language adds later counts until someone lists it here — a forgotten
 * field costs the walk time, never soundness.
 *
 * Invariant: nothing is left out of the identity unless `IDENTITY_IGNORES`
 * names it. Three of its entries leave out state a story can read (the
 * random cursor, the clause firing counters and the prose pipeline's text
 * state): they change on every turn of a story that uses them, and with
 * them in the identity no walk of such a story ever exhausts its set. Each
 * entry says what a walk can miss because of it.
 *
 * What a story asks about its people's memories comes back as answers, with
 * no turn in them (ADR-418), because memory itself is left out.
 *
 * Public interface: `necessaryIdentity`, `IDENTITY_IGNORES`,
 *   `IdentityIgnore`.
 * Owner context: @sharpee/branch-tester — the claims runner (ADR-365 D10).
 */

import { createHash } from 'node:crypto';
import { CHORD_IR_ID_ATTRIBUTE, CHORD_OCCURRENCE_PREFIX, CHORD_RNG_KEY } from '@sharpee/story-loader';
import type { MemoryQuestion } from '@sharpee/chord';
import { MEMORY_TURN_KEY, MemoryTrait, RecallBehavior, WorldModel, type IMemoryData } from '@sharpee/world-model';
import type { NecessarySet } from './claim-set.js';
import type { SnapshotEntityRow, SnapshotValue, WorldSnapshot } from './claims-game.js';

/** One part of the world's snapshot the identity leaves out, and why. */
export interface IdentityIgnore {
  /**
   * Where the part sits: an entity row, a top-level key of the snapshot, a
   * key of its spatial index, a trait of every entity, a capability by name,
   * a field of every capability, one world-state key, or every world-state key with a prefix.
   */
  readonly part: 'entity' | 'trait' | 'snapshot' | 'spatial-index' | 'capability' | 'capability-field' | 'state-key' | 'state-prefix';
  readonly name: string;
  readonly why: string;
}

/** Everything the identity leaves out. A part not named here is hashed. */
export const IDENTITY_IGNORES: readonly IdentityIgnore[] = [
  {
    part: 'entity',
    name: 'outside the set',
    why: 'ADR-365 D2: the author writes the set, and the walk prunes to it on both sides. An entity that is neither the player, a thing of the set nor a room of the set is left out, with its place in the spatial index.',
  },
  {
    part: 'snapshot',
    name: 'idCounters',
    why: 'The next id to allocate. An entity created during play is in the snapshot itself; the counter adds nothing a rule reads.',
  },
  {
    part: 'spatial-index',
    name: 'childToParent',
    why: 'The mirror of parentToChildren, which is hashed as sorted pairs. The order children were inserted in is not state either.',
  },
  {
    part: 'capability',
    name: 'commandHistory',
    why: 'What was typed, with a timestamp on each row. It grows every turn and no rule reads it.',
  },
  {
    part: 'capability',
    name: 'textState',
    why: 'The prose pipeline\'s counters for varying text. They change on every turn that prints a varying phrase. Left out so a walk can exhaust; a walk can therefore merge two worlds whose next printed variant differs.',
  },
  {
    part: 'capability-field',
    name: 'schema',
    why: 'The shape of a capability\'s data, fixed at registration. Only the data is state.',
  },
  {
    part: 'state-key',
    name: CHORD_RNG_KEY,
    why: 'The random cursor, which moves on every draw. Left out so a walk can exhaust; a walk can therefore merge two worlds whose later draws differ, and miss a state only one of them reaches.',
  },
  {
    part: 'state-prefix',
    name: CHORD_OCCURRENCE_PREFIX,
    why: 'How many times each clause and select has fired. An every-turn clause moves its counter every turn. Left out so a walk can exhaust; a walk can therefore merge two worlds a rule tells apart by ordinal (the third time).',
  },
  {
    part: 'trait',
    name: MemoryTrait.type,
    why: 'What each actor remembers, with the turns it was perceived in. It changes on every turn (ADR-418). Left out so a walk can exhaust. What the story asks about a memory is hashed on its own (`memoryAnswers`), without the turns; a walk can therefore merge two worlds whose memories fade on different turns.',
  },
  {
    part: 'state-key',
    name: MEMORY_TURN_KEY,
    why: 'The last turn memory was formed in. It moves on every turn, as the engine\'s own turn number does, which is not in the snapshot.',
  },
];

function ignored(part: IdentityIgnore['part']): ReadonlySet<string> {
  return new Set(IDENTITY_IGNORES.filter((entry) => entry.part === part).map((entry) => entry.name));
}

const IGNORED_TRAITS = ignored('trait');
const IGNORED_SNAPSHOT_KEYS = ignored('snapshot');
const IGNORED_CAPABILITIES = ignored('capability');
const IGNORED_CAPABILITY_FIELDS = ignored('capability-field');
const IGNORED_STATE_KEYS = ignored('state-key');
const IGNORED_STATE_PREFIXES = [...ignored('state-prefix')];

/**
 * What the story's questions about memory come to in one world: for each
 * person asked about, how their memory is set, and each thing asked about
 * with whether it is held, faded or set aside, whether the author gave it,
 * and whether it has the mark the story asks for. No turn is in it.
 *
 * @param rows the entity rows the identity keeps
 * @param snapshot the world they are from
 * @param questions what the story asks
 * @returns one line for each answer, sorted
 */
function memoryAnswers(rows: readonly SnapshotEntityRow[], snapshot: WorldSnapshot, questions: readonly MemoryQuestion[]): string[] {
  if (questions.length === 0) return [];
  const irIdOf = (row: SnapshotEntityRow) => row.entity?.attributes?.[CHORD_IR_ID_ATTRIBUTE];
  const names = (asked: string | null, row: SnapshotEntityRow) => asked === null || (asked === 'player' ? row.id === snapshot.playerId : asked === irIdOf(row));
  // `RecallBehavior` is the one place that says whether a memory is held, so
  // it is asked, over a world that holds only this person's record and turn.
  const world = new WorldModel();
  const turn = snapshot.state?.[MEMORY_TURN_KEY];
  if (typeof turn === 'number') world.setStateValue(MEMORY_TURN_KEY, turn);
  const answers = new Set<string>();
  for (const row of rows) {
    const own = questions.filter((question) => names(question.person, row));
    const saved = row.entity?.traits?.find((trait) => trait.type === MemoryTrait.type);
    if (own.length === 0 || !saved) continue;
    const memory = new MemoryTrait(JSON.parse(JSON.stringify(saved)) as IMemoryData);
    const person = world.createEntity(row.id, 'actor');
    person.add(memory);
    answers.add(`${row.id} ${memory.remembering ?? 'as usual'}`);
    for (const subject of rows) {
      // A thing forgotten and then perceived again has both records, and
      // remembering it brings the older one's marks back.
      const records = [
        { is: RecallBehavior.recall(person, subject.id, world), marks: memory.memories[subject.id]?.marks },
        { is: 'set aside', marks: memory.forgotten[subject.id]?.marks },
      ];
      for (const { is, marks } of records) {
        if (!marks) continue;
        const given = marks.includes('given') ? ' given' : '';
        for (const { subject: asked, mark } of own) {
          if (names(asked, subject)) answers.add(`${row.id} ${subject.id} ${is}${given}${mark && marks.includes(mark) ? ` ${mark}` : ''}`);
        }
      }
    }
  }
  return [...answers].sort();
}

/** An entity's row without the traits the list leaves out. */
function withoutIgnoredTraits(row: SnapshotEntityRow): SnapshotEntityRow {
  const traits = row.entity?.traits;
  if (!traits?.some((trait) => IGNORED_TRAITS.has(String(trait.type)))) return row;
  return { ...row, entity: { ...row.entity, traits: traits.filter((trait) => !IGNORED_TRAITS.has(String(trait.type))) } };
}

/** A snapshot value as text that does not depend on the order its keys were written in. */
function canonical(value: SnapshotValue | undefined): string {
  if (value === undefined) return 'null';
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${(value as readonly SnapshotValue[]).map(canonical).join(',')}]`;
  const record = value as { readonly [key: string]: SnapshotValue | undefined };
  const fields = Object.keys(record)
    .filter((key) => record[key] !== undefined)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonical(record[key])}`);
  return `{${fields.join(',')}}`;
}

/**
 * Hash a world as one state under a necessary set: the whole snapshot,
 * minus what `IDENTITY_IGNORES` names. Entities are cut to the set (the
 * player, the set's things and the set's rooms); world state, the ending,
 * the score and every capability's data are hashed whole.
 *
 * With no set, every entity is kept: the identity is the whole snapshot
 * minus `IDENTITY_IGNORES` (a lens's walk, ADR-408 D3).
 *
 * @param snapshot the parsed world snapshot
 * @param set the necessary set, or null for none
 * @param questions what the story asks about its people's memories (`memoryQuestions`)
 * @returns a hex digest
 */
export function necessaryIdentity(snapshot: WorldSnapshot, set: NecessarySet | null, questions: readonly MemoryQuestion[] = []): string {
  const inSet = set === null ? null : new Set([...set.things, ...set.rooms]);
  const keptIds = new Set<string>();
  const entities = (snapshot.entities ?? []).filter((row) => {
    const irId = row.entity?.attributes?.[CHORD_IR_ID_ATTRIBUTE];
    const kept = inSet === null || row.id === snapshot.playerId || (typeof irId === 'string' && inSet.has(irId));
    if (kept) keptIds.add(row.id);
    return kept;
  });

  const hashed: Record<string, SnapshotValue> = {};
  for (const part of Object.keys(snapshot)) {
    if (IGNORED_SNAPSHOT_KEYS.has(part)) continue;
    switch (part) {
      case 'entities':
        hashed[part] = [...entities].sort((a, b) => (a.id < b.id ? -1 : 1)).map(withoutIgnoredTraits);
        break;
      case 'spatialIndex': {
        const pairs: string[] = [];
        for (const row of snapshot.spatialIndex?.parentToChildren ?? []) {
          for (const child of row.children ?? []) if (keptIds.has(child)) pairs.push(`${row.parent}>${child}`);
        }
        hashed[part] = pairs.sort();
        break;
      }
      case 'state': {
        const state: Record<string, SnapshotValue | undefined> = {};
        for (const [key, value] of Object.entries(snapshot.state ?? {})) {
          if (IGNORED_STATE_KEYS.has(key) || IGNORED_STATE_PREFIXES.some((prefix) => key.startsWith(prefix))) continue;
          state[key] = value;
        }
        hashed[part] = state;
        break;
      }
      case 'capabilities':
        hashed[part] = (snapshot.capabilities ?? [])
          .filter((capability) => !IGNORED_CAPABILITIES.has(capability.name))
          .map((capability) => Object.fromEntries(Object.entries(capability).filter(([field]) => !IGNORED_CAPABILITY_FIELDS.has(field))))
          .sort((a, b) => (String(a.name) < String(b.name) ? -1 : 1));
        break;
      default: {
        const value = snapshot[part];
        if (value !== undefined) hashed[part] = value;
      }
    }
  }
  const remembered = memoryAnswers(entities, snapshot, questions);
  if (remembered.length > 0) hashed['what is remembered'] = remembered;
  return createHash('sha1').update(canonical(hashed)).digest('hex');
}
