/**
 * claims.ts — compile a claims fragment against its story (ADR-365 D1, D2, D7).
 *
 * Purpose: a claims fragment is a `.chord` file holding one `claims` block,
 * selected by the test manifest and never imported by the story. This entry
 * compiles the story as usual, parses the fragment, resolves every name in
 * it against the story's entities, and emits a claim set in the shape the
 * branch-tester runner takes: ids for rooms and things, verbs as written,
 * and one of eight predicate keys per claim. The story's IR is the same IR
 * `compile()` emits — a claim never reaches it, by construction.
 *
 * A predicate is lowered from the Chord condition the author wrote where one
 * exists: `X is <state>` reads X's declared states first, the platform's
 * flag words second, and a character's words (a mood, `interrupted`) third; `X is in Y` and `X is not in Y` are placement, or the
 * player's room when X is the player; `the player has X` is carriage. Three
 * forms are claim-only: the story's ending, a person asked about a topic,
 * and a thing answering an action it declares an `on` clause for.
 *
 * After a clean lowering each claim's set is checked against its cone of
 * influence (`claims-cone.ts`, ADR-365 D12): a thing the claim can never
 * depend on under that set is reported as a warning on the `needs things:`
 * line, with the trimmed line proposed. The set the runner takes is never
 * changed by it.
 *
 * The fragment's syntax is written here too, beside the compile that reads
 * it: a tool that adds a claim (the lock, ADR-367 D4) renders the block,
 * splices it at the end of the `claims` block, or starts a fresh fragment through
 * `renderClaimBlock`, `spliceClaimIntoFragment` and `claimsFragmentWith`,
 * and never spells a claims line itself.
 *
 * Public interface: `compileClaims`, `IRClaimSet`, `IRClaim`,
 *   `ClaimsCompileResult`, `CompileClaimsOptions`, `ClaimBlockSource`,
 *   `renderClaimBlock`, `spliceClaimIntoFragment`, `claimsFragmentWith`.
 * Owner context: Chord language frontend. Browser-safe, filesystem-free.
 */

import type { ClaimDecl, ClaimNeedsLine, ClaimPredicateNode, ClaimsDecl, ConditionNode, NameRef, PredicateNode, StoryFile, ValueExpr } from './ast.js';
import { CHARACTER_MANIFEST } from './character-manifest.js';
import { claimCone } from './claims-cone.js';
import { Diagnostic, DiagnosticBag } from './diagnostics.js';
import type { IREntity, IRStateGroup, StoryIR } from './ir.js';
import { parseStory } from './parser.js';
import type { Span } from './span.js';
import { compile, type CompileOptions } from './index.js';
import { groupNamed, groupsHolding, wordsOf } from './state-groups.js';
import { HELD_LINE_WORDS } from './who-speaks-words.js';

/** A claim's own needs: a key present replaces the block's key of that name. */
export interface IRClaimNeeds {
  rooms?: string[];
  things?: string[];
  verbs?: string[];
}

/** One claim, with exactly one of the eight predicate keys. */
export interface IRClaim {
  name: string;
  needs?: IRClaimNeeds;
  ending?: { kind?: string };
  room?: string;
  placement?: { thing: string; in?: string; notIn?: string };
  /** `group` is the state group the value belongs to, when it has a name (ADR-423 change 13). */
  state?: { entity: string; value: string; group?: string };
  flag?: { thing: string; trait: string; field: string; value?: boolean };
  /** A character's word that holds of a person: a mood, a threat, a pressure band, or `interrupted`. */
  character?: { person: string; word: string };
  fired?: string;
  event?: { type: string; target?: string; topic?: string };
}

/** The compiled claims: the shared necessary set and the claims under it. */
export interface IRClaimSet {
  rooms: string[];
  things: string[];
  verbs: string[];
  claims: IRClaim[];
}

export interface CompileClaimsOptions extends CompileOptions {
  /** The fragment's file name, stamped on its spans and diagnostics. */
  claimsFile?: string;
}

/** The story's IR beside its compiled claims; `claims` is null unless `ok`. */
export interface ClaimsCompileResult {
  ast: StoryFile;
  ir: StoryIR;
  claims: IRClaimSet | null;
  diagnostics: readonly Diagnostic[];
  ok: boolean;
}

/** The platform's flag words a claim may use after `is`, and the trait field each reads. */
const FLAG_WORDS: Readonly<Record<string, { trait: string; field: string; value: boolean }>> = {
  open: { trait: 'openable', field: 'isOpen', value: true },
  closed: { trait: 'openable', field: 'isOpen', value: false },
  locked: { trait: 'lockable', field: 'isLocked', value: true },
  unlocked: { trait: 'lockable', field: 'isLocked', value: false },
  on: { trait: 'switchable', field: 'isOn', value: true },
  off: { trait: 'switchable', field: 'isOn', value: false },
  lit: { trait: 'lightSource', field: 'isLit', value: true },
  unlit: { trait: 'lightSource', field: 'isLit', value: false },
  worn: { trait: 'wearable', field: 'worn', value: true },
  unworn: { trait: 'wearable', field: 'worn', value: false },
  read: { trait: 'readable', field: 'hasBeenRead', value: true },
  unread: { trait: 'readable', field: 'hasBeenRead', value: false },
};

const isPerson = (entity: IREntity): boolean => entity.kinds.some((kind) => kind.name === 'person');

const ENDING_KINDS = new Set(['victory', 'defeat']);
const PLAYER_WORDS = new Set(['player', 'you', 'yourself']);

const SUPPORTED_FORMS =
  '`<thing> is <state>`, `<thing> is in <place>`, `<thing> is not in <room>`, `the player is in <room>`, ' +
  '`the player has <thing>`, `the story is <state>`, `the story ends in victory|defeat`, `the story has ended`, ' +
  '`<person> was asked about "<topic>"`, `<thing> has been <participle>`';

/**
 * Compile a story and the claims fragment written against it.
 *
 * @param storySource the `.story` text
 * @param claimsSource the claims fragment's text — one `claims` block
 * @param options the story's import resolver, and the fragment's file name
 * @returns the story's IR (identical to `compile()`'s), the claim set when
 *   everything resolved, and every diagnostic from both compiles
 */
export function compileClaims(storySource: string, claimsSource: string, options?: CompileClaimsOptions): ClaimsCompileResult {
  const story = compile(storySource, options);
  if (!story.ok) return { ast: story.ast, ir: story.ir, claims: null, diagnostics: story.diagnostics, ok: false };

  const bag = new DiagnosticBag();
  for (const d of story.diagnostics) bag[d.severity](d.code, d.message, d.span);

  const fragBag = new DiagnosticBag();
  const fragment = parseStory(claimsSource, fragBag);
  const file = options?.claimsFile;
  if (file !== undefined) {
    stampFile(fragment, file);
    stampFile(fragBag.all(), file);
  }
  const prefix = file !== undefined ? `[${file}] ` : '';
  for (const d of fragBag.all()) bag[d.severity](d.code, `${prefix}${d.message}`, d.span);

  if (fragment.header) {
    bag.error('claims.fragment-story', `${prefix}A claims fragment carries no story header — it is selected by the test manifest, never run as a story.`, fragment.header.span);
  }
  const blocks: ClaimsDecl[] = [];
  for (const decl of fragment.declarations) {
    if (decl.kind === 'claims') blocks.push(decl);
    else bag.error('claims.fragment-content', `${prefix}A claims fragment holds one \`claims\` block and nothing else — this \`${decl.kind}\` declaration belongs in the story or an imported fragment.`, decl.span);
  }
  if (blocks.length === 0) {
    bag.error('claims.fragment-empty', `${prefix}This claims fragment declares no \`claims\` block.`, fragment.span);
  } else if (blocks.length > 1) {
    bag.error('claims.fragment-duplicate', `${prefix}A claims fragment holds one \`claims\` block; this is the second.`, blocks[1].span);
  }
  if (bag.hasErrors() || blocks.length !== 1) {
    return { ast: story.ast, ir: story.ir, claims: null, diagnostics: bag.all(), ok: false };
  }

  const { set, thingsLines } = new ClaimsLowering(story.ir, bag, prefix).lower(blocks[0]);
  if (!bag.hasErrors()) reportInertNeeds(story.ir, set, thingsLines, bag, prefix);
  return { ast: story.ast, ir: story.ir, claims: bag.hasErrors() ? null : set, diagnostics: bag.all(), ok: !bag.hasErrors() };
}

/** Where each `needs things:` line is: the block's, and each claim's own or null. */
interface ThingsLines {
  block: Span | null;
  claims: Array<Span | null>;
}

/**
 * The D12 finding: for each claim whose effective set carries things its
 * predicate can never depend on, a warning on the `needs things:` line that
 * supplies the set, naming the inert things and proposing the trimmed line.
 * A warning, never an error — claims never gate (ADR-365 D9) — and nothing
 * about the lowered set changes: the walk runs the set as written (D2).
 */
function reportInertNeeds(ir: StoryIR, set: IRClaimSet, thingsLines: ThingsLines, bag: DiagnosticBag, prefix: string): void {
  const nameOf = new Map(ir.entities.map((e) => [e.id, e.name]));
  set.claims.forEach((claim, index) => {
    const things = claim.needs?.things ?? set.things;
    if (things.length === 0) return;
    const span = claim.needs?.things ? thingsLines.claims[index] : thingsLines.block;
    if (!span) return;
    const effective = { rooms: claim.needs?.rooms ?? set.rooms, things, verbs: claim.needs?.verbs ?? set.verbs };
    const cone = claimCone(ir, claim, effective);
    if (cone.inert.length === 0) return;
    const names = (ids: readonly string[]) => ids.map((id) => nameOf.get(id) ?? id).join(', ');
    const count = cone.inert.length === things.length ? `none of the ${things.length} things` : `${things.length - cone.inert.length} of the ${things.length} things`;
    const proposal = cone.trimmedThings.length ? `a trimmed line: \`needs things: ${names(cone.trimmedThings)}\`` : 'the line can go';
    bag.warning(
      'analysis.claim-inert-needs',
      `${prefix}\`${claim.name}\` depends on ${count} in its set — under this set nothing it depends on reads ${names(cone.inert)}. The walk still runs the set as written; ${proposal}.`,
      span,
    );
  });
}

interface EntityIndex {
  readonly entity: IREntity;
  readonly nameLower: string;
  readonly nameWords: string[];
  readonly aka: string[];
  readonly isRoom: boolean;
}

/** Resolves the fragment's names against the story and lowers each claim. */
class ClaimsLowering {
  private readonly entities: EntityIndex[];

  constructor(private readonly ir: StoryIR, private readonly bag: DiagnosticBag, private readonly prefix: string) {
    this.entities = ir.entities.map((entity) => ({
      entity,
      nameLower: entity.name.toLowerCase(),
      nameWords: entity.name.toLowerCase().split(/\s+/),
      aka: entity.aka.map((alias) => alias.toLowerCase()),
      isRoom: entity.kinds.some((kind) => kind.name === 'room'),
    }));
  }

  /** Lower the block to the runner's shape, remembering where each `needs things:` line is for the D12 finding. */
  lower(block: ClaimsDecl): { set: IRClaimSet; thingsLines: ThingsLines } {
    const shared = this.needsOf(block.needs);
    const set: IRClaimSet = {
      rooms: shared.rooms ?? [],
      things: shared.things ?? [],
      verbs: shared.verbs ?? [],
      claims: block.claims.map((claim) => this.lowerClaim(claim)),
    };
    const thingsLine = (lines: readonly ClaimNeedsLine[]) => lines.find((line) => line.key === 'things')?.span ?? null;
    return { set, thingsLines: { block: thingsLine(block.needs), claims: block.claims.map((claim) => thingsLine(claim.needs)) } };
  }

  private error(code: string, message: string, span: Span): void {
    this.bag.error(code, `${this.prefix}${message}`, span);
  }

  private needsOf(lines: readonly ClaimNeedsLine[]): IRClaimNeeds {
    const needs: IRClaimNeeds = {};
    for (const line of lines) {
      if (line.key === 'verbs') {
        needs.verbs = [...(needs.verbs ?? []), ...line.verbs.map((verb) => verb.toLowerCase())];
        continue;
      }
      const ids: string[] = [];
      for (const ref of line.names) {
        const found = this.resolve(ref);
        if (!found) continue;
        if (found.id === 'player') {
          this.error('claims.needs-player', 'The player is always in the walk — leave the player out of `needs`.', ref.span);
          continue;
        }
        if (line.key === 'rooms' && !found.isRoom) {
          this.error('claims.needs-room-kind', `\`${ref.words.join(' ')}\` is not a room — list it under \`needs things:\`.`, ref.span);
          continue;
        }
        if (line.key === 'things' && found.isRoom) {
          this.error('claims.needs-thing-kind', `\`${ref.words.join(' ')}\` is a room — list it under \`needs rooms:\`.`, ref.span);
          continue;
        }
        ids.push(found.id);
      }
      needs[line.key] = [...(needs[line.key] ?? []), ...ids];
    }
    return needs;
  }

  private lowerClaim(claim: ClaimDecl): IRClaim {
    const out: IRClaim = { name: claim.name };
    if (claim.needs.length) out.needs = this.needsOf(claim.needs);
    if (claim.predicate) Object.assign(out, this.lowerPredicate(claim.predicate, claim));
    return out;
  }

  private lowerPredicate(node: ClaimPredicateNode, claim: ClaimDecl): Partial<IRClaim> {
    switch (node.kind) {
      case 'ends': {
        if (node.ending !== null && !ENDING_KINDS.has(node.ending)) {
          this.error('claims.ending-kind', `\`${claim.name}\`: a story ends in \`victory\` or \`defeat\`, not \`${node.ending}\`.`, node.span);
          return {};
        }
        return { ending: node.ending === null ? {} : { kind: node.ending } };
      }
      case 'asked': {
        const who = this.resolve(node.who);
        if (!who) return {};
        return { event: { type: 'if.event.asked', target: who.id, topic: node.topic } };
      }
      case 'has-been': {
        const thing = this.resolve(node.thing);
        if (!thing) return {};
        if (thing.id === 'player') {
          this.error('claims.action-owner', `\`${claim.name}\`: \`has been\` names a thing with an \`on\` clause, not the player.`, node.span);
          return {};
        }
        const actions = [...new Set(thing.entity.onClauses.map((clause) => clause.action))];
        const stems = stemsOf(node.participle);
        const matches = actions.filter((action) => [...stemsOf(action)].some((stem) => stems.has(stem)));
        if (matches.length !== 1) {
          const have = actions.length ? `it answers to ${actions.map((a) => `\`${a}\``).join(', ')}` : 'it declares no `on` clause';
          this.error('claims.action-unknown', `\`${claim.name}\`: \`${node.thing.words.join(' ')}\` has no \`on\` clause matching \`${node.participle}\` — ${have}.`, node.span);
          return {};
        }
        return { fired: `${thing.id}.${matches[0]}` };
      }
      case 'condition':
        return this.lowerCondition(node.condition, claim);
    }
  }

  /** Whether a word is one a character's state is read by, the story's own moods among them. */
  private isCharacterWord(word: string): boolean {
    const { moods, threats, pressureBands } = CHARACTER_MANIFEST;
    return HELD_LINE_WORDS.has(word)
      || [moods, threats, pressureBands].some((words) => words.includes(word))
      || (this.ir.customMoods ?? []).some((mood) => mood.name === word);
  }

  /** Lower `<person> is <word>` for a character's word, or report why it can never be proven. */
  private lowerCharacterWord(subject: { id: string; entity: IREntity }, ref: NameRef, word: string, claim: ClaimDecl, span: Span): Partial<IRClaim> {
    const name = ref.article ? `${ref.article} ${ref.words.join(' ')}` : ref.words.join(' ');
    const playable = this.ir.entities.filter((entity) => entity.isPlayable);
    const never = word === 'asked'
      ? '`is asked` is true only while a character\'s line is being chosen, and never at the end of a turn, so a claim cannot state it.'
      : !isPerson(subject.entity)
        ? `\`${name}\` is not a person, so it is never \`${word}\`.`
        : word === 'interrupted' && playable.length === 1 && playable[0].id === subject.id
          ? 'The player is never interrupted, so this is never true.'
          : subject.entity.character === undefined
            ? `\`${name}\` has no lines that give a person a character, such as \`mood\` or \`goal\`, so this is never true.`
            : undefined;
    if (never === undefined) return { character: { person: subject.id, word } };
    this.error('claims.state-unknown', `\`${claim.name}\`: ${never}`, span);
    return {};
  }

  /** A claim that an owner is in a state, by the bare word: the one group that has it, or an error naming both. */
  private stateClaim(entity: string, owner: string, groups: readonly IRStateGroup[], value: string, claim: ClaimDecl, span: Span): Partial<IRClaim> {
    const holding = groupsHolding(groups, value);
    if (holding.length > 1) {
      this.error('claims.state-ambiguous', `\`${claim.name}\`: \`${value}\` is a state in more than one group of ${owner}. Say which: ${holding.map((g) => `\`${owner}'s ${g.name} is ${value}\``).join(' or ')}.`, span);
      return {};
    }
    const group = holding[0]?.name ?? undefined;
    return { state: { entity, value, ...(group === undefined ? {} : { group }) } };
  }

  /** `<owner>'s <group> is <state>` (ADR-423 change 13). */
  private lowerGroupState(condition: PredicateNode, claim: ClaimDecl): Partial<IRClaim> {
    const { subject, predicate } = condition;
    const value = predicate.kind === 'is' && !predicate.negated ? valueWord(predicate.value) : null;
    if (subject.kind !== 'possessive' || subject.base.kind !== 'ref' || value === null) {
      this.error('claims.predicate-unsupported', `\`${claim.name}\`: a claim states one of ${SUPPORTED_FORMS}.`, condition.span);
      return {};
    }
    const ref = subject.base.ref;
    const isStory = ref.words.length === 1 && ref.words[0].toLowerCase() === 'story';
    const owner = isStory ? null : this.resolve(ref);
    if (!isStory && !owner) return {};
    const groups = owner ? owner.entity.stateGroups : this.ir.story.stateGroups;
    const name = subject.field.join(' ').toLowerCase();
    const group = groupNamed(groups, name);
    const written = ref.words.join(' ');
    if (!group || !group.states.includes(value)) {
      this.error('claims.state-unknown', group ? `\`${claim.name}\`: \`${written}'s ${name}\` is never \`${value}\`. Its states are ${group.states.map((s) => `\`${s}\``).join(', ')}.` : `\`${claim.name}\`: \`${written}\` has no \`${name} states\` line.`, condition.span);
      return {};
    }
    return { state: { entity: owner?.id ?? 'story', value, group: name } };
  }

  private lowerCondition(condition: ConditionNode, claim: ClaimDecl): Partial<IRClaim> {
    if (condition.kind === 'predicate' && condition.subject.kind === 'possessive') return this.lowerGroupState(condition, claim);
    if (condition.kind !== 'predicate' || condition.subject.kind !== 'ref') {
      this.error('claims.predicate-unsupported', `\`${claim.name}\`: a claim states one of ${SUPPORTED_FORMS}.`, condition.span);
      return {};
    }
    const subjectRef = condition.subject.ref;
    const isStory = subjectRef.words.length === 1 && subjectRef.words[0].toLowerCase() === 'story';
    const predicate = condition.predicate;

    if (predicate.kind === 'is') {
      if (predicate.negated) {
        this.error('claims.predicate-negated', `\`${claim.name}\`: a claim states what holds — name the state \`${subjectRef.words.join(' ')}\` is in, not one it is not in.`, predicate.span);
        return {};
      }
      const value = valueWord(predicate.value);
      if (value === null) {
        this.error('claims.predicate-unsupported', `\`${claim.name}\`: expected a state word after \`is\`.`, predicate.span);
        return {};
      }
      if (isStory) return this.stateClaim('story', 'the story', this.ir.story.stateGroups, value, claim, predicate.span);
      const subject = this.resolve(subjectRef);
      if (!subject) return {};
      if (subject.id === 'player') {
        this.error('claims.predicate-unsupported', `\`${claim.name}\`: the player has no states to claim — claim the player's room or what the player has.`, predicate.span);
        return {};
      }
      const groups = subject.entity.stateGroups;
      const known = wordsOf(groups);
      if (known.includes(value)) return this.stateClaim(subject.id, subjectRef.words.join(' '), groups, value, claim, predicate.span);
      const flag = FLAG_WORDS[value];
      if (flag) return { flag: { thing: subject.id, trait: flag.trait, field: flag.field, value: flag.value } };
      if (this.isCharacterWord(value)) return this.lowerCharacterWord(subject, subjectRef, value, claim, predicate.span);
      const states = known.length ? ` Its states are ${known.map((s) => `\`${s}\``).join(', ')}.` : ' It declares no states.';
      this.error('claims.state-unknown', `\`${claim.name}\`: \`${subjectRef.words.join(' ')}\` is never \`${value}\`.${states} The platform's words are ${Object.keys(FLAG_WORDS).map((w) => `\`${w}\``).join(', ')}.${isPerson(subject.entity) ? ' A person can also be `interrupted`, or have a mood, a threat or a pressure word, such as `angry`, `wary` or `burdened`.' : ''}`, predicate.span);
      return {};
    }

    if (predicate.kind === 'is-in' || predicate.kind === 'is-on') {
      if (predicate.place.kind !== 'name') {
        this.error('claims.predicate-unsupported', `\`${claim.name}\`: a claim's place is a named room or container.`, predicate.span);
        return {};
      }
      const subject = this.resolve(subjectRef);
      const place = this.resolve(predicate.place.ref);
      if (!subject || !place) return {};
      // ADR-423 change 39: a place takes the word things were put there with.
      const is = (word: string) => [...place.entity.kinds, ...place.entity.traits].some((c) => c.name === word);
      const carries = place.entity.vehicle?.carries;
      const surface = carries === 'on' || is('supporter');
      const inside = carries === 'in' || place.isRoom || is('region') || is('container');
      if (predicate.kind === 'is-on' ? !surface : surface && !inside) {
        const other = predicate.kind === 'is-on' ? 'in' : 'on';
        this.error('claims.place-word', `\`${claim.name}\`: write \`is ${predicate.negated ? 'not ' : ''}${other} ${predicate.place.ref.words.join(' ')}\`, the word a thing is put there with.`, predicate.span);
        return {};
      }
      if (subject.id === 'player') {
        if (predicate.negated) {
          this.error('claims.predicate-negated', `\`${claim.name}\`: a claim states what holds — claim the room the player reaches.`, predicate.span);
          return {};
        }
        if (!place.isRoom) {
          this.error('claims.room-expected', `\`${claim.name}\`: the player is in a room — \`${predicate.place.ref.words.join(' ')}\` is not one.`, predicate.place.span);
          return {};
        }
        return { room: place.id };
      }
      if (predicate.negated) {
        if (!place.isRoom) {
          this.error('claims.room-expected', `\`${claim.name}\`: \`is not in\` names the room a thing has left — \`${predicate.place.ref.words.join(' ')}\` is not a room.`, predicate.place.span);
          return {};
        }
        return { placement: { thing: subject.id, notIn: place.id } };
      }
      return { placement: { thing: subject.id, in: place.id === 'player' ? 'player' : place.id } };
    }

    if (predicate.kind === 'has' || predicate.kind === 'holds') {
      const holder = this.resolve(subjectRef);
      const thing = this.resolve(predicate.thing);
      if (!holder || !thing) return {};
      return { placement: { thing: thing.id, in: holder.id === 'player' ? 'player' : holder.id } };
    }

    this.error('claims.predicate-unsupported', `\`${claim.name}\`: a claim states one of ${SUPPORTED_FORMS}.`, condition.span);
    return {};
  }

  /**
   * A name to an entity: exact name, then exact alias, then a unique in-order
   * word subset — the analyzer's rule. `the player` is the role's sentinel.
   */
  private resolve(ref: NameRef): { id: string; isRoom: boolean; entity: IREntity } | null {
    const lower = ref.words.join(' ').toLowerCase();
    if (PLAYER_WORDS.has(lower)) return { id: 'player', isRoom: false, entity: PLAYER_ENTITY };
    const pick = (hits: EntityIndex[]) => (hits.length === 1 ? { id: hits[0].entity.id, isRoom: hits[0].isRoom, entity: hits[0].entity } : null);
    const exact = pick(this.entities.filter((e) => e.nameLower === lower));
    if (exact) return exact;
    const byAlias = this.entities.filter((e) => e.aka.includes(lower));
    if (byAlias.length > 1) return this.ambiguous(ref, byAlias);
    if (byAlias.length === 1) return pick(byAlias);
    const words = ref.words.map((w) => w.toLowerCase());
    const subset = this.entities.filter((e) => isInOrderSubset(words, e.nameWords));
    if (subset.length > 1) return this.ambiguous(ref, subset);
    if (subset.length === 1) return pick(subset);
    this.error('claims.unknown-entity', `No entity named \`${ref.words.join(' ')}\` in \`${this.ir.meta.title}\`.`, ref.span);
    return null;
  }

  private ambiguous(ref: NameRef, hits: EntityIndex[]): null {
    this.error('claims.ambiguous-reference', `\`${ref.words.join(' ')}\` is ambiguous — it could be ${hits.map((e) => `\`${e.nameLower}\``).join(' or ')}. Use the full name.`, ref.span);
    return null;
  }
}

/** The role's stand-in where an entity record is expected; never read for states or clauses. */
const PLAYER_ENTITY = { id: 'player', name: 'player', aka: [], kinds: [], traits: [], stateGroups: [], onClauses: [] } as unknown as IREntity;

/** The word after `is`, lowercased, when the value is a bare word or a name. */
function valueWord(value: ValueExpr): string | null {
  if (value.kind === 'bare') return value.words.join(' ').toLowerCase();
  if (value.kind === 'ref') return value.ref.words.join(' ').toLowerCase();
  if (value.kind === 'literal') return value.value.toLowerCase();
  return null;
}

function isInOrderSubset(needle: string[], haystack: string[]): boolean {
  if (needle.length === 0) return false;
  let i = 0;
  for (const word of haystack) {
    if (word === needle[i]) i++;
    if (i === needle.length) return true;
  }
  return false;
}

/**
 * The stems a verb form may share with its gerund: `turned` and `turning`
 * both reach `turn`; `pruned` and `pruning` both reach `prun`; `stopped`
 * and `stopping` both reach `stop`. A loose match on purpose — the
 * candidates are only the actions the thing declares, so a wrong stem can
 * at most name an action the thing does not answer to, which is reported.
 */
function stemsOf(word: string): Set<string> {
  const w = word.toLowerCase();
  const stems = new Set<string>([w]);
  for (const suffix of ['ing', 'ed', 'en', 'd', 'e', 's']) {
    if (w.endsWith(suffix) && w.length > suffix.length + 1) {
      const stem = w.slice(0, -suffix.length);
      stems.add(stem);
      if (stem.length > 2 && stem[stem.length - 1] === stem[stem.length - 2]) stems.add(stem.slice(0, -1));
    }
  }
  return stems;
}

/** One claim to write: its name, its one predicate sentence, and its own needs, names as the fragment spells them. */
export interface ClaimBlockSource {
  readonly name: string;
  readonly predicate: string;
  readonly needs?: { readonly rooms?: readonly string[]; readonly things?: readonly string[]; readonly verbs?: readonly string[] };
}

/**
 * Render one claim as the block a `claims` fragment holds: the head, the
 * predicate line, and a `needs` line for each non-empty list, two-space
 * indented as it sits inside `claims …`. No comment line is
 * written: `##` is legal only at the top level, outside every block.
 *
 * @param claim the claim
 * @returns the block, ending in a newline
 * @throws when the name or the predicate is empty
 */
export function renderClaimBlock(claim: ClaimBlockSource): string {
  if (claim.name.trim() === '') throw new Error('a claim needs a name');
  if (claim.predicate.trim() === '') throw new Error(`the claim "${claim.name}" needs a predicate`);
  const lines = [`  claim ${claim.name}`, `    ${claim.predicate}`];
  for (const key of ['rooms', 'things', 'verbs'] as const) {
    const names = claim.needs?.[key] ?? [];
    if (names.length > 0) lines.push(`    needs ${key}: ${names.join(', ')}`);
  }
  return `${lines.join('\n')}\n`;
}

/**
 * Splice a rendered block into a claims fragment at the end of its `claims`
 * block, after one blank line. Every other byte stays where it was, a comment
 * under the block included.
 *
 * @param fragment the fragment's text
 * @param block the rendered block (`renderClaimBlock`)
 * @returns the new text
 * @throws when the fragment has no `claims` block
 */
export function spliceClaimIntoFragment(fragment: string, block: string): string {
  const lines = fragment.split('\n');
  const open = lines.findIndex((line) => line.trimEnd() === 'claims');
  if (open === -1) throw new Error('the claims fragment has no `claims` block to write in');
  let last = open;
  for (let i = open + 1; i < lines.length; i++) if (/^\s+\S/.test(lines[i])) last = i;
  const blockLines = block.replace(/\n$/, '').split('\n');
  const rest = lines.slice(last + 1);
  // The fragment ends in a line end, whatever it ended in before.
  return [...lines.slice(0, last + 1), ...(last === open ? [] : ['']), ...blockLines, ...(rest.length ? rest : [''])].join('\n');
}

/**
 * A fresh claims fragment holding one block: the header the story's author
 * reads, an empty shared set, and the block.
 *
 * @param storyTitle the story's title, for the header
 * @param block the rendered block (`renderClaimBlock`)
 * @returns the fragment's text
 */
export function claimsFragmentWith(storyTitle: string, block: string): string {
  return [
    `## ${storyTitle}'s claims: what the finished story can reach, each under the`,
    '## rooms, things and verbs that are load-bearing on the way. The test tree\'s',
    '## manifest names this file; the story never imports it.',
    '',
    'claims',
    block.replace(/\n$/, ''),
    '',
  ].join('\n');
}

/** Stamp `file` onto every span under `node` that carries none. */
function stampFile(node: unknown, file: string, seen = new Set<object>()): void {
  if (node === null || typeof node !== 'object' || seen.has(node)) return;
  seen.add(node);
  if (Array.isArray(node)) {
    for (const item of node) stampFile(item, file, seen);
    return;
  }
  const record = node as Record<string, unknown>;
  if (typeof record.line === 'number' && typeof record.column === 'number' && typeof record.endLine === 'number' && typeof record.endColumn === 'number') {
    if (record.file === undefined) record.file = file;
    return;
  }
  for (const value of Object.values(record)) stampFile(value, file, seen);
}
