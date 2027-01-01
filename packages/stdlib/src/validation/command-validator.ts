/**
 * Command Validator
 * 
 * Validates parsed commands against the world model
 * Resolves entities and checks preconditions
 */

import type {
  ISystemEvent,
  IGenericEventSource,
  Result,
  EntityId
} from '@sharpee/core';

import type { Phrase } from '@sharpee/if-domain';
import type {
  IParsedCommand,
  INounPhrase,
  IValidatedCommand as CoreValidatedCommand,
  IValidatedObjectReference,
  IValidationError,
  WorldModel,
  IFEntity
} from '@sharpee/world-model';
import {
  WallEntity,
  isLandmark,
  matchNoun,
  namingSurfaceOf,
  vocabularyOf,
  type NamingSurface,
  type NounMatchTier
} from '@sharpee/world-model';

import type { ValidatedCommand, ScopeInfo } from './types.js';
import type { SenseType } from '../scope/types.js';

import { ActionRegistry } from '../actions/registry.js';
import { ScopeResolver, ScopeLevel } from '../scope/types.js';
import { StandardScopeResolver } from '../scope/scope-resolver.js';

/**
 * One line an action says in place of a standing one: the full message id, and
 * the values its text reads.
 */
export interface ActionLine {
  messageId: string;
  params: Record<string, Phrase | string | number | boolean>;
}

/**
 * Action metadata interface for declaring requirements
 */
export interface ActionMetadata {
  requiresDirectObject: boolean;
  requiresIndirectObject: boolean;
  directObjectScope?: ScopeLevel;
  indirectObjectScope?: ScopeLevel;
  validPrepositions?: string[];
  /**
   * Disambiguation preference (platform-issue-sweep Phase 6/10): when an
   * ambiguity ties and EXACTLY ONE candidate sits at this scope level, it
   * auto-resolves. Lets an action widen its resolution scope (so its own
   * refusal speaks for out-of-scope targets — e.g. dropping resolves
   * VISIBLE) without losing the classic preference ("drop book" with a
   * carried black book and a guidebook on the floor means the carried one).
   */
  preferredScope?: ScopeLevel;
  /**
   * The action's own message for a direct object that names nothing it can
   * take, in place of the standing "You can't see any such thing."
   */
  notFoundMessage?: string;
  /**
   * The action's own line for a command that names nothing the action asks
   * for, in place of the parser's question. The command is held
   * for an answer as it is with the parser's own.
   */
  nothingNamed?: (world: WorldModel) => ActionLine;
  /**
   * The action's own line for a thing the actor sees and cannot reach, in
   * place of the standing "You can't reach …". Returns undefined for a slot
   * the action has no line for.
   * @param world the world the command was typed in
   * @param slot the grammar slot that refused the thing
   * @param entityId the thing
   */
  outOfReach?: (world: WorldModel, slot: string, entityId: string) => ActionLine | undefined;
  /**
   * The entities this action's topic may name beyond what the actor sees
   * (alignment finding F5): setting-course's destinations and landmarks,
   * which are never in scope. The validator resolves the topic among them
   * by name and alias, rooms included; a miss leaves the topic as text.
   */
  topicCandidates?: (world: WorldModel, actorId: string) => readonly string[];
}

/**
 * Match tiers for name resolution (ADR-231 D3, PIN 2).
 * EXACT (query text equals full name/alias/type) outranks WORDS (every
 * query content word matches the entity's vocabulary).
 */
const MATCH_TIER_EXACT = 3;
const MATCH_TIER_WORDS = 2;

/** The matcher's tiers as the validator ranks them (higher wins). */
const TIER_RANK: Record<NounMatchTier, number> = { exact: MATCH_TIER_EXACT, words: MATCH_TIER_WORDS };

/**
 * Result of matching a noun phrase against one entity's naming surface.
 */
interface NameMatch {
  tier: number;
  wordsMatched: number;
  /** True when a word came only from a worked-out form (ADR-409 D4): a fully written match outranks it. */
  needsWorkedOutForm: boolean;
  reasons: string[];
}

/**
 * Entity match with scoring information (ADR-231 D3 tiered model).
 * `tier`/`wordsMatched` carry PIN 2's ranking (higher tier wins; within a
 * tier, more matched words win; then a fully written match beats one that
 * needs a worked-out form, ADR-409 D4); `score` is the within-tie heuristic
 * (visibility/inventory/author scope priority) consumed by the normal
 * disambiguation flow.
 */
interface ScoredEntityMatch {
  entity: IFEntity;
  tier: number;
  wordsMatched: number;
  needsWorkedOutForm: boolean;
  score: number;
  matchReasons: string[];
}




/**
 * Slot types that can have entity selections
 */
export type EntitySlot = 'directObject' | 'indirectObject' | 'instrument';

/**
 * Validator interface - resolves entities and checks preconditions
 */
export interface CommandValidator {
  /**
   * Validate parsed command against world state
   * @param command Parsed command to validate
   * @returns Validated command or validation error
   */
  validate(command: IParsedCommand): Result<ValidatedCommand, IValidationError>;

}

/**
 * Enhanced command validator with full entity resolution
 */
export class CommandValidator implements CommandValidator {
  private world: WorldModel;
  private actionRegistry: ActionRegistry;
  private scopeResolver: ScopeResolver;
  private systemEvents?: IGenericEventSource<ISystemEvent>;
  /** Current action ID being validated (for disambiguation scoring) */
  private currentActionId?: string;
  /** The current action's preferredScope, staged for resolveAmbiguity. */
  private currentPreferredScope?: ScopeLevel;

  constructor(world: WorldModel, actionRegistry: ActionRegistry, scopeResolver?: ScopeResolver) {
    this.world = world;
    this.actionRegistry = actionRegistry;
    this.scopeResolver = scopeResolver || new StandardScopeResolver(world);
  }

  /**
   * Set system event source for debug events
   */
  setSystemEventSource(eventSource: IGenericEventSource<ISystemEvent> | undefined): void {
    this.systemEvents = eventSource;
  }

  /**
   * Validate parsed command against world state
   */
  validate(command: IParsedCommand): Result<ValidatedCommand, IValidationError> {
    const startTime = Date.now();
    const warnings: string[] = [];

    // 1. Validate action exists
    // First try direct lookup by action ID
    let actionHandler = this.actionRegistry.get(command.action);

    // If not found, try to find by pattern (verb)
    if (!actionHandler) {
      const verb = command.structure?.verb?.text || command.action;
      const matches = this.actionRegistry.findByPattern(verb);
      if (matches.length > 0) {
        actionHandler = matches[0]; // Take the highest priority match
      }
    }

    if (!actionHandler) {
      return {
        success: false,
        error: {
          type: 'VALIDATION_ERROR',
          code: 'ACTION_NOT_AVAILABLE',
          parsed: command,
          details: { action: command.action }
        }
      };
    }

    // Store current action ID + scope preference for disambiguation scoring
    this.currentActionId = actionHandler.id;
    this.currentPreferredScope = this.getActionMetadata(actionHandler).preferredScope;

    // 2. Resolve direct object if present in parsed command
    let directObject: IValidatedObjectReference | undefined;
    let directObjects: IValidatedObjectReference[] | undefined;
    if (command.structure?.directObject) {
      const nounPhrase = command.structure.directObject;
      if (nounPhrase.isAll) {
        // `all` is the action's to expand (expandMultiObject); the validator
        // resolves nothing for it
        directObject = undefined;
      } else if (nounPhrase.isList && nounPhrase.items) {
        // ADR-385 D5: each item of a list resolves by the single-noun path,
        // in order; an item that names nothing or ties fails the command
        // here, naming that item, so none is dropped silently
        const metadata = this.getActionMetadata(actionHandler);
        const scope = metadata.directObjectScope || ScopeLevel.VISIBLE;
        directObjects = [];
        for (const item of nounPhrase.items) {
          const resolved = this.resolveEntity(item, 'direct', scope, command);
          if (!resolved.success) {
            if (resolved.error.code === 'ENTITY_NOT_FOUND') {
              resolved.error.details = { ...resolved.error.details, listItem: true, ...this.notFoundLine(actionHandler) };
            }
            return resolved;
          }
          directObjects.push(resolved.value);
        }
      } else {
        // Normal single-entity resolution
        const metadata = this.getActionMetadata(actionHandler);
        const scope = metadata.directObjectScope || ScopeLevel.VISIBLE;
        const resolved = this.resolveEntity(nounPhrase, 'direct', scope, command);
        if (!resolved.success) {
          if (resolved.error.code === 'ENTITY_NOT_FOUND') {
            resolved.error.details = { ...resolved.error.details, ...this.notFoundLine(actionHandler) };
          }
          return resolved;
        }
        directObject = resolved.value;
      }
    }
    // If no direct object in parsed command, that's fine - let the action decide if it needs one

    // 3. Resolve indirect object if present in parsed command
    let indirectObject: IValidatedObjectReference | undefined;
    if (command.structure?.indirectObject) {
      const metadata = this.getActionMetadata(actionHandler);
      const scope = metadata.indirectObjectScope || ScopeLevel.VISIBLE;
      const resolved = this.resolveEntity(command.structure.indirectObject, 'indirect', scope, command);
      if (!resolved.success) {
        return resolved;
      }
      indirectObject = resolved.value;
    }

    // 3b. Resolve instrument if present in parsed command (ADR-080)
    // Instruments are tools/weapons marked with .instrument() in grammar patterns
    let instrument: IValidatedObjectReference | undefined;
    if (command.instrument) {
      // Instruments are typically carried or reachable
      const resolved = this.resolveEntity(command.instrument, 'instrument', ScopeLevel.REACHABLE, command);
      if (!resolved.success) {
        return resolved;
      }
      instrument = resolved.value;
    }

    // 3c. Resolve topic if present (ADR-231 D4): entity-first with text
    // fallback. Quiet resolution only — a topic NEVER produces
    // ENTITY_NOT_FOUND or a disambiguation prompt; on miss or tie the
    // verbatim text flows through with entity undefined.
    const topic = command.topic ? this.resolveTopic(command.topic, this.getActionMetadata(actionHandler)) : undefined;

    // 4. Check scope constraints based on action metadata
    const metadata = this.getActionMetadata(actionHandler);

    // Check direct object scope. An exact-name match resolved out of scope
    // (GH #206) skips this gate on purpose: the action refuses it by scope
    // itself, naming the entity and spending the turn.
    if (directObject && metadata.directObjectScope && !(directObject as { exactOutOfScope?: boolean }).exactOutOfScope) {
      const scopeCheck = this.checkEntityScope(
        directObject.entity as IFEntity,
        metadata.directObjectScope,
        directObject.parsed.text
      );
      if (!scopeCheck.success) {
        return {
          success: false,
          error: {
            type: 'VALIDATION_ERROR',
            code: 'ENTITY_NOT_VISIBLE',
            parsed: command,
            details: { 
              entity: directObject.entity.id,
              entityName: directObject.parsed.text,
              scopeCode: scopeCheck.code,
              ...this.notFoundLine(actionHandler)
            }
          }
        };
      }
    }

    // Check indirect object scope
    if (indirectObject && metadata.indirectObjectScope) {
      const scopeCheck = this.checkEntityScope(
        indirectObject.entity as IFEntity,
        metadata.indirectObjectScope,
        indirectObject.parsed.text
      );
      if (!scopeCheck.success) {
        return {
          success: false,
          error: {
            type: 'VALIDATION_ERROR',
            code: 'ENTITY_NOT_VISIBLE',
            parsed: command,
            details: { 
              entity: indirectObject.entity.id,
              entityName: indirectObject.parsed.text,
              scopeCode: scopeCheck.code
            }
          }
        };
      }
    }

    // 5. Check action-specific preconditions
    const preconditionCheck = this.checkActionPreconditions(
      actionHandler,
      directObject?.entity as IFEntity | undefined,
      indirectObject?.entity as IFEntity | undefined
    );

    if (!preconditionCheck.success) {
      return {
        success: false,
        error: {
          type: 'VALIDATION_ERROR',
          code: 'PRECONDITION_FAILED',
          parsed: command,
          details: preconditionCheck.details
        }
      };
    }

    // Success - build validated command with scope info
    const validationTime = Date.now() - startTime;

    // Build scope info for resolved entities
    const scopeInfo: ValidatedCommand['scopeInfo'] = {};

    if (directObject) {
      const player = this.world.playerCharacter;
      const entityScope = this.scopeResolver.getScope(player, directObject.entity as IFEntity);
      const perceivedBy = this.getPerceivedSenses(player, directObject.entity as IFEntity);

      scopeInfo.directObject = {
        level: entityScope,
        perceivedBy
      };
    }

    if (indirectObject) {
      const player = this.world.playerCharacter;
      const entityScope = this.scopeResolver.getScope(player, indirectObject.entity as IFEntity);
      const perceivedBy = this.getPerceivedSenses(player, indirectObject.entity as IFEntity);

      scopeInfo.indirectObject = {
        level: entityScope,
        perceivedBy
      };
    }

    if (instrument) {
      const player = this.world.playerCharacter;
      const entityScope = this.scopeResolver.getScope(player, instrument.entity as IFEntity);
      const perceivedBy = this.getPerceivedSenses(player, instrument.entity as IFEntity);

      scopeInfo.instrument = {
        level: entityScope,
        perceivedBy
      };
    }

    const validatedCommand: ValidatedCommand = {
      parsed: command,
      actionId: actionHandler.id,
      directObject,
      ...(directObjects ? { directObjects } : {}),
      indirectObject,
      instrument,
      topic,
      metadata: {
        validationTime,
        warnings: warnings.length > 0 ? warnings : undefined
      },
      ...(Object.keys(scopeInfo).length > 0 && { scopeInfo })
    };

    return {
      success: true,
      value: validatedCommand
    };
  }

  /**
   * Resolve an entity reference with full matching logic
   */
  private resolveEntity(
    ref: INounPhrase,
    objectType: 'direct' | 'indirect' | 'instrument',
    requiredScope: ScopeLevel,
    command: IParsedCommand
  ): Result<IValidatedObjectReference, IValidationError> {
    if (!ref) {
      throw new Error('Cannot resolve undefined reference');
    }

    this.emitDebugEvent('entity_resolution', command, {
      objectType,
      reference: ref,
      requiredScope,
      startTime: Date.now()
    });

    // ADR-089: Handle pre-resolved entity ID (from pronoun resolution in parser)
    if (ref.entityId) {
      const resolved = this.resolveEntityById(ref.entityId, ref);
      if (resolved) {
        this.emitDebugEvent('entity_resolution', command, {
          objectType,
          preResolvedEntityId: ref.entityId,
          entity: resolved.entity.id
        });
        return { success: true, value: resolved };
      }
      // Entity ID was set but entity not found - fall through to error
    }

    // Tiered word-level candidate search (ADR-231 D3, PIN 2): a candidate
    // is any entity the noun phrase matches at EXACT tier (full text equals
    // name/alias/type) or WORDS tier (every query content word matches the
    // entity's name/alias/adjective vocabulary). This replaces the old
    // exact-match cascade (full text → head noun → adjective fallback) —
    // "x key" now finds the brass key with zero authoring, while a query
    // word matching nothing disqualifies ("x brass sword" never resolves
    // the brass key).
    let candidates: IFEntity[];

    // For AWARE scope (hearing/smelling), search all entities except
    // rooms/player because entities might be in other rooms; scope
    // filtering below handles perceivability.
    const needsBroadSearch = requiredScope === ScopeLevel.AWARE;

    if (needsBroadSearch) {
      candidates = this.world.getAllEntities().filter(e =>
        e.type !== 'room' &&
        e.id !== this.world.playerCharacter.id &&
        this.nameMatch(e, ref) !== null
      );
    } else if (requiredScope === ScopeLevel.REMEMBERED) {
      candidates = this.findRemembered(ref);
    } else {
      candidates = this.findCandidates(ref);
    }

    // ADR-385 D4: a constrained grammar slot's admitted ids narrow the
    // candidates and never add to them, so the validator never finds an
    // entity the gate rejected and never misses one it admitted.
    if (ref.scope) {
      const admitted = new Set(ref.scope);
      candidates = candidates.filter((e) => admitted.has(e.id));
    }

    // ADR-385 D2: `my` narrows the phrase to what the player carries or
    // wears when something there matches; otherwise the phrase resolves as
    // if the determiner were absent (`take my lantern` with the lantern on
    // the floor takes it).
    if (ref.ownedByActor) {
      const owned = candidates.filter((e) => this.isOwnedByPlayer(e));
      if (owned.length > 0) {
        candidates = owned;
      }
    }

    this.emitDebugEvent('entity_search', command, {
      searchTerm: ref.text,
      candidateCount: candidates.length,
      strategy: 'tiered_word_match'
    });

    // Now filter by scope
    const entitiesInScope = this.filterByScope(candidates, requiredScope);

    // Get detailed scope information for all candidates
    const candidateScopes: any[] = [];
    const player = this.world.playerCharacter;
    if (player) {
      for (const entity of candidates) {
        const entityScope = this.scopeResolver.getScope(player, entity);
        candidateScopes.push({
          id: entity.id,
          name: this.getEntityName(entity),
          type: entity.type,
          location: this.world.getLocation(entity.id),
          scope: entityScope,
          meetsRequired: this.filterByScope([entity], requiredScope).length > 0,
          visible: this.isEntityVisible(entity),
          reachable: this.isEntityReachable(entity),
          touchable: this.isEntityTouchable(entity)
        });
      }
    }

    this.emitDebugEvent('scope_check', command, {
      objectType,
      requiredScope,
      totalCandidates: candidates.length,
      entitiesInScope: entitiesInScope.length,
      candidateScopes,
      scopeDetails: entitiesInScope.map(e => ({
        id: e.id,
        name: this.getEntityName(e),
        visible: this.isEntityVisible(e),
        reachable: this.isEntityReachable(e),
        touchable: this.isEntityTouchable(e)
      }))
    });

    // Score only the entities that are in scope
    const scoredMatches = this.scoreEntities(entitiesInScope, ref);

    // GH #206: the query names an entity EXACTLY (full name or alias) that
    // is out of scope, and the only in-scope matches are word-tier — a
    // knife whose alias carries the word "thief" while the thief is out of
    // sight. The player meant the exact one; resolving the knife silently
    // ("Your attack has no effect on the nasty stiletto") is the wrong
    // outcome. The exact entity resolves instead, and the ACTION's own
    // validate refuses it by scope ("You can't see the thief") — a blocked
    // command, which still spends the turn exactly as the mis-resolved one
    // did, so a walkthrough's turn count holds.
    // The rule reaches only in-scope matches that carry the query's head
    // word NOWHERE in their own name — the knife matched "thief" through an
    // alias. An in-scope "rare stamp" asked for as "stamp" keeps resolving
    // even when another stamp exists out of sight.
    const inScopeIds = new Set(entitiesInScope.map(e => e.id));
    const exactOutOfScope = candidates.find(
      e => !inScopeIds.has(e.id) && this.nameMatch(e, ref)?.tier === MATCH_TIER_EXACT
    );
    // GH #245 (4): the in-scope competitor keeps the word only when the
    // query's head is ITS head noun (the last word of its name or of an
    // alias) — "stamp" for "rare stamp", never "deed" for "deed box".
    const head = (ref.head ?? '').toLowerCase();
    const lastWord = (name: string): string => name.toLowerCase().trim().split(/\s+/).pop() ?? '';
    const headInAnInScopeName = entitiesInScope.some(e => {
      const surface = this.surfaceOf(e);
      return lastWord(surface.name) === head ||
        [...surface.aliases, ...(surface.type ? [surface.type] : [])].some(a => lastWord(a) === head);
    });
    const bestInScopeTier = scoredMatches[0]?.tier ?? 0;
    if (exactOutOfScope && scoredMatches.length > 0 && bestInScopeTier < MATCH_TIER_EXACT && !headInAnInScopeName) {
      this.emitDebugEvent('entity_resolution', command, {
        objectType,
        resolved: true,
        entity: exactOutOfScope.id,
        reason: 'exact_match_out_of_scope',
        searchText: ref.text
      });
      // Flagged so the post-resolution scope check (step 4) lets it through
      // to the action, whose validate owns the refusal.
      return { success: true, value: { entity: exactOutOfScope, parsed: ref, exactOutOfScope: true } as IValidatedObjectReference };
    }

    // PIN 2 ranking: keep only the dominant (tier, wordsMatched, written)
    // group. Higher tier wins outright; within a tier, more matched words
    // win outright, then a fully written match (ADR-409 D4). Only true ties
    // flow into the disambiguation path below;
    // a single survivor auto-resolves.
    const viableMatches = this.dominantMatches(scoredMatches);

    if (viableMatches.length === 0) {
      this.emitDebugEvent('validation_error', command, {
        errorType: 'NO_MATCHES',
        reference: ref,
        scope: requiredScope,
        checkedEntities: entitiesInScope.length
      });

      return {
        success: false,
        error: {
          type: 'VALIDATION_ERROR',
          code: 'ENTITY_NOT_FOUND',
          parsed: command,
          details: {
            searchText: ref.text,
            scope: requiredScope
          }
        }
      };
    }

    // Handle ambiguity
    if (viableMatches.length > 1) {
      const resolved = this.resolveAmbiguity(viableMatches, ref, command);
      if (resolved) {
        return {
          success: true,
          value: {
            entity: resolved.entity,
            parsed: ref
          }
        };
      }

      // Phase 5: If user specified modifiers (adjectives) but NO candidate matches them,
      // this is ENTITY_NOT_FOUND (the specific entity doesn't exist), not AMBIGUOUS_ENTITY.
      // Example: "green ball" when only red and blue balls exist -> ENTITY_NOT_FOUND
      // The parser fills `modifiers` with the content words before the head
      // (ADR-385 D2); nothing is re-derived from the text here.
      const modifiers = ref.modifiers;

      if (modifiers.length > 0) {
        const anyModifierMatch = viableMatches.some(m =>
          m.matchReasons.some(r => r.startsWith('modifier_match_'))
        );
        if (!anyModifierMatch) {
          // User asked for specific adjective(s) that no entity has
          this.emitDebugEvent('entity_resolution', command, {
            objectType,
            resolved: false,
            reason: 'modifiers_not_matched',
            searchText: ref.text,
            specifiedModifiers: modifiers
          });

          return {
            success: false,
            error: {
              type: 'VALIDATION_ERROR',
              code: 'ENTITY_NOT_FOUND',
              parsed: command,
              details: {
                searchText: ref.text,
                modifiers,
                nearMatches: viableMatches.slice(0, 3).map(m => this.getEntityName(m.entity))
              }
            }
          };
        }
      }

      // Still ambiguous - return error with choices for disambiguation prompt
      // Phase 5: Include entity IDs so caller can re-resolve after user selection
      const choices = viableMatches.slice(0, 5).map(m => ({
        id: m.entity.id,
        name: this.getEntityName(m.entity),
        description: this.getEntityDescription(m.entity),
        score: m.score,
        matchReasons: m.matchReasons
      }));

      this.emitDebugEvent('disambiguation_required', command, {
        objectType,
        searchText: ref.text,
        candidateCount: viableMatches.length,
        topCandidates: choices
      });

      return {
        success: false,
        error: {
          type: 'VALIDATION_ERROR',
          code: 'AMBIGUOUS_ENTITY',  // Distinct from ENTITY_NOT_FOUND
          parsed: command,
          details: {
            ambiguousEntities: choices,
            searchText: ref.text,
            // The tied phrase's token span (a list item's own), for the
            // answer to be spliced into the held command (ADR-385 D11)
            tokens: ref.tokens,
            matchCount: viableMatches.length,
            objectType  // 'direct', 'indirect', or 'instrument'
          }
        }
      };
    }

    // Single match
    const match = viableMatches[0];
    this.emitDebugEvent('entity_resolution', command, {
      objectType,
      resolved: true,
      entity: match.entity.id,
      score: match.score,
      matchReasons: match.matchReasons
    });

    return {
      success: true,
      value: {
        entity: match.entity,
        parsed: ref
      }
    };
  }

  /**
   * Resolve a topic's text against VISIBLE scope, quietly (ADR-231 D4).
   *
   * Entity-first with text fallback: reuses the D3 tiered matcher, but a
   * topic is NEVER an entity slot — no ENTITY_NOT_FOUND, no scope
   * rejection, no disambiguation prompt. Exactly one dominant in-scope
   * match carries its EntityId (interceptors and future conversation
   * systems key on it); a miss or a tie falls back to the verbatim text.
   *
   * An action that names its own `topicCandidates` resolves among those
   * instead, rooms included and with no scope filter: the places a command
   * names that are never in sight (alignment finding F5).
   *
   * @param topic The parsed topic: its verbatim text, and the phrase the
   *   parser split once (ADR-385 D2), which the matcher reads
   * @param metadata The action's metadata, for its `topicCandidates`
   * @returns The validated topic — `entity` set only on a unique match
   */
  private resolveTopic(
    topic: { text: string; phrase: INounPhrase },
    metadata: ActionMetadata
  ): { text: string; entity?: EntityId } {
    const { text, phrase: ref } = topic;

    const named = metadata.topicCandidates;
    const inScope = named
      ? named(this.world, this.world.playerCharacter.id)
          .map((id) => this.world.getEntity(id))
          .filter((entity): entity is IFEntity => entity !== undefined && this.nameMatch(entity, ref) !== null)
      : this.filterByScope(this.findCandidates(ref), ScopeLevel.VISIBLE);
    const viable = this.dominantMatches(this.scoreEntities(inScope, ref));

    if (viable.length === 1) {
      return { text, entity: viable[0].entity.id };
    }
    return { text };
  }

  /**
   * Find candidate entities the noun phrase matches at any tier
   * (ADR-231 D3). Rooms are skipped — except a landmark room seen across
   * an expanse (ADR-376 D6), which is a thing in the distance the player
   * can name and examine; the player IS resolvable here: a player with an
   * IdentityTrait ("yourself", aliases me/self/myself) must match
   * "examine me", "x yourself", etc. (ISSUE #154).
   */
  private findCandidates(ref: INounPhrase): IFEntity[] {
    return this.world.findWhere(entity => {
      if (entity.type === 'room' && !this.isLandmarkInSight(entity)) {
        return false;
      }
      return this.nameMatch(entity, ref) !== null;
    });
  }

  /**
   * Find candidates for a slot that asks only to be remembered (ADR-418 D3).
   * Nothing outside what the player remembers or senses is a candidate, so
   * the exact-name rule below can never pick one: an action that asks for so
   * little has no closer level to refuse it by.
   */
  private findRemembered(ref: INounPhrase): IFEntity[] {
    return this.world.getRemembered(this.world.playerCharacter.id).filter((entity) => this.nameMatch(entity, ref) !== null);
  }

  /** A landmark room of an expanse the player is positioned in, seen from outside it (ADR-376 D6). */
  private isLandmarkInSight(room: IFEntity): boolean {
    const player = this.world.playerCharacter;
    if (!player || !isLandmark(this.world, room)) return false;
    if (this.world.getContainingRoom(player.id)?.id === room.id) return false;
    return this.scopeResolver.canSee(player, room);
  }

  /**
   * Match a noun phrase against one entity through the one noun matcher
   * (ADR-385 D1; the tiers are ADR-231 D3's). The self words name whoever
   * holds the player role (ADR-327), so the player is the observer.
   *
   * @returns The tier as the validator ranks it and the matched-word count,
   *   or null when the phrase does not name the entity.
   */
  private nameMatch(entity: IFEntity, ref: INounPhrase): NameMatch | null {
    const match = matchNoun(this.surfaceOf(entity), ref);
    if (!match) {
      return null;
    }
    return {
      tier: TIER_RANK[match.tier],
      wordsMatched: match.wordsMatched,
      needsWorkedOutForm: match.workedOutWords > 0,
      reasons: match.workedOutWords > 0 ? [`${match.tier}_match`, 'worked_out_form'] : [`${match.tier}_match`]
    };
  }

  /** The entity's naming surface as the player sees it (ADR-385 D1). */
  private surfaceOf(entity: IFEntity): NamingSurface {
    return namingSurfaceOf(this.world, entity, this.world.playerCharacter.id);
  }

  /** Whether the player carries or wears the entity (what `my` narrows to, ADR-385 D2). */
  private isOwnedByPlayer(entity: IFEntity): boolean {
    const player = this.world.playerCharacter;
    const { carried, worn } = this.world.getCarriedAndWorn(player.id);
    return carried.some((e) => e.id === entity.id) || worn.some((e) => e.id === entity.id);
  }

  /**
   * Keep only the dominant (tier, wordsMatched, written) group of an
   * already-sorted scored list (PIN 2: higher tier wins; within a tier,
   * more matched words win; then a fully written match beats one that needs
   * a worked-out form, ADR-409 D4; only true ties reach disambiguation).
   */
  private dominantMatches(scored: ScoredEntityMatch[]): ScoredEntityMatch[] {
    if (scored.length <= 1) {
      return scored;
    }
    const top = scored[0];
    return scored.filter(
      m => m.tier === top.tier && m.wordsMatched === top.wordsMatched && m.needsWorkedOutForm === top.needsWorkedOutForm
    );
  }

  /**
   * Filter entities by scope level
   */
  private filterByScope(entities: IFEntity[], scope: ScopeLevel): IFEntity[] {
    const player = this.world.playerCharacter;

    return entities.filter(entity => {
      const entityScope = this.scopeResolver.getScope(player, entity);

      // Check if entity meets the required scope level
      switch (scope) {
        case ScopeLevel.CARRIED:
          return entityScope === ScopeLevel.CARRIED;
        case ScopeLevel.REACHABLE:
          return entityScope === ScopeLevel.CARRIED || entityScope === ScopeLevel.REACHABLE;
        case ScopeLevel.VISIBLE:
          return entityScope === ScopeLevel.CARRIED ||
            entityScope === ScopeLevel.REACHABLE ||
            entityScope === ScopeLevel.VISIBLE;
        case ScopeLevel.AWARE:
          // For aware, check if we can hear or smell it
          const canHear = this.scopeResolver.canHear && this.scopeResolver.canHear(player, entity);
          const canSmell = this.scopeResolver.canSmell && this.scopeResolver.canSmell(player, entity);
          return canHear || canSmell || entityScope >= ScopeLevel.AWARE;
        case ScopeLevel.REMEMBERED:
          return entityScope >= ScopeLevel.REMEMBERED;
        default:
          // Use numeric comparison for other scope levels
          return entityScope >= scope;
      }
    });
  }

  /**
   * Score entities against a reference (ADR-231 D3 tiered model).
   *
   * The tier and matched-word count come from `nameMatch` and carry
   * PIN 2's ranking; the numeric `score` is the within-tie heuristic
   * (modifier/visibility/inventory/author scope priority bonuses) that the
   * normal disambiguation flow uses to break residual ties.
   */
  private scoreEntities(entities: IFEntity[], ref: INounPhrase): ScoredEntityMatch[] {
    if (!ref) return [];

    const scored: ScoredEntityMatch[] = [];

    // The parser fills `modifiers` with the content words before the head
    // (ADR-385 D2)
    const modifiers = ref.modifiers;

    for (const entity of entities) {
      const surface = this.surfaceOf(entity);
      const adjectives = surface.adjectives.map(a => a.toLowerCase());

      // ADR-173: walls require strict modifier match. When the user specifies
      // modifiers, a wall whose current-side adjective doesn't match at least
      // one of them is removed from candidacy entirely — falling back on the
      // bare 'wall' type match would silently resolve `OAK WALL` from the
      // library to the library/parlor wall whose library side is 'brick'.
      if (entity instanceof WallEntity && modifiers.length > 0) {
        const anyMatch = modifiers.some(m => adjectives.includes(m.toLowerCase()));
        if (!anyMatch) {
          continue;
        }
      }

      // Tiered name match (PIN 2) — no match at either tier disqualifies
      const match = this.nameMatch(entity, ref);
      if (!match) {
        continue;
      }

      let score = 10;
      const matchReasons = [...match.reasons];

      // Modifier matching — an explicitly specified modifier the entity's
      // vocabulary covers (adjective, name word, or alias word) marks the
      // candidate as modifier-consistent for the disambiguation flow.
      if (modifiers.length > 0) {
        const vocabulary = vocabularyOf(surface);
        for (const modifier of modifiers) {
          if (vocabulary.has(modifier.toLowerCase())) {
            score += 5;
            matchReasons.push(`modifier_match_${modifier}`);
          }
        }
      }

      // Penalty if entity has adjectives that weren't specified
      // This helps "red ball" not match when user just says "ball" if there's also a plain ball
      if (modifiers.length === 0 && adjectives.length > 0) {
        score -= 1;
        matchReasons.push('unspecified_adjectives');
      }

      // Visibility bonus
      if (this.isEntityVisible(entity)) {
        score += 1;
        matchReasons.push('visible');
      }

      // Reachability bonus
      if (this.isEntityReachable(entity)) {
        score += 1;
        matchReasons.push('reachable');
      }

      // In inventory bonus
      if (this.isInPlayerInventory(entity)) {
        score += 2;
        matchReasons.push('in_inventory');
      }

      // Author-controlled scope priority (Phase 5 disambiguation)
      // entity.scope(actionId) returns priority (default 100)
      // We scale it to add reasonable bonus/penalty (100 = neutral, 150 = +5, 50 = -5)
      const actionId = this.currentActionId;
      if (actionId && typeof entity.scope === 'function') {
        const priority = entity.scope(actionId);
        const priorityBonus = Math.round((priority - 100) / 10);  // 150 -> +5, 50 -> -5
        if (priorityBonus !== 0) {
          score += priorityBonus;
          matchReasons.push(`scope_priority_${priority}`);
        }
      }

      scored.push({
        entity,
        tier: match.tier,
        wordsMatched: match.wordsMatched,
        needsWorkedOutForm: match.needsWorkedOutForm,
        score,
        matchReasons
      });
    }

    // Sort by PIN 2 rank (tier, then matched words), then a fully written
    // match ahead of a worked-out one (ADR-409 D4), then heuristic score
    scored.sort(
      (a, b) =>
        b.tier - a.tier ||
        b.wordsMatched - a.wordsMatched ||
        Number(a.needsWorkedOutForm) - Number(b.needsWorkedOutForm) ||
        b.score - a.score
    );

    return scored;
  }

  /**
   * Resolve ambiguity between multiple matches
   */
  private resolveAmbiguity(
    matches: ScoredEntityMatch[],
    ref: INounPhrase,
    command: IParsedCommand
  ): ScoredEntityMatch | null {
    this.emitDebugEvent('ambiguity_resolution', command, {
      reference: ref,
      matchCount: matches.length,
      topMatches: matches.slice(0, 5).map(m => ({
        entity: m.entity.id,
        name: this.getEntityName(m.entity),
        score: m.score,
        reasons: m.matchReasons
      }))
    });

    // If there's a clear winner (score significantly higher), use it
    if (matches.length >= 2) {
      const topScore = matches[0].score;
      const secondScore = matches[1].score;

      if (topScore >= secondScore * 1.5) {
        this.emitDebugEvent('ambiguity_resolution', command, {
          resolved: true,
          method: 'score_threshold',
          chosen: matches[0].entity.id,
          scoreGap: topScore - secondScore
        });
        return matches[0];
      }
    }

    // If all adjectives match for only one entity, use it (the parser's
    // `modifiers`, ADR-385 D2)
    const modifiers = ref?.modifiers ?? [];

    if (modifiers.length > 0) {
      const perfectMatches = matches.filter(m => {
        const adjectives = this.surfaceOf(m.entity).adjectives.map(a => a.toLowerCase());
        return modifiers.every((mod: string) => adjectives.includes(mod.toLowerCase()));
      });

      if (perfectMatches.length === 1) {
        this.emitDebugEvent('ambiguity_resolution', command, {
          resolved: true,
          method: 'all_modifiers_match',
          chosen: perfectMatches[0].entity.id
        });
        return perfectMatches[0];
      }
    }

    // Action scope preference (Phase 6/10): when the action declares a
    // preferredScope and exactly ONE candidate sits at it, that candidate
    // wins — "drop book" with the black book in hand and a guidebook on the
    // floor means the carried one, even though dropping resolves VISIBLE so
    // its own refusal can speak for un-held targets.
    if (this.currentPreferredScope !== undefined) {
      const player = this.world.playerCharacter;
      if (player) {
        const preferred = matches.filter(m =>
          this.scopeResolver.getScope(player, m.entity) >= this.currentPreferredScope!
        );
        if (preferred.length === 1) {
          this.emitDebugEvent('ambiguity_resolution', command, {
            resolved: true,
            method: 'action_preferred_scope',
            chosen: preferred[0].entity.id
          });
          return preferred[0];
        }
      }
    }

    // If only one is visible and reachable, use it
    const reachableMatches = matches.filter(m =>
      this.isEntityVisible(m.entity) && this.isEntityReachable(m.entity)
    );

    if (reachableMatches.length === 1) {
      this.emitDebugEvent('ambiguity_resolution', command, {
        resolved: true,
        method: 'only_reachable',
        chosen: reachableMatches[0].entity.id
      });
      return reachableMatches[0];
    }

    // Unable to resolve automatically
    this.emitDebugEvent('ambiguity_resolution', command, {
      resolved: false,
      method: 'none',
      remainingCount: matches.length
    });

    return null;
  }

  /**
   * Resolve an entity directly by ID
   * Used after disambiguation when user selects a specific entity
   */
  resolveEntityById(entityId: string, parsed: INounPhrase): IValidatedObjectReference | null {
    const entity = this.world.getEntity(entityId);
    if (!entity) {
      return null;
    }
    return {
      entity: entity as unknown as IValidatedObjectReference['entity'],
      parsed
    };
  }

  /**
   * Check if entity is visible to player
   */
  private isEntityVisible(entity: IFEntity): boolean {
    const player = this.world.playerCharacter;
    return this.scopeResolver.canSee(player, entity);
  }

  /**
   * Check if entity is reachable by player
   */
  private isEntityReachable(entity: IFEntity): boolean {
    const player = this.world.playerCharacter;
    return this.scopeResolver.canReach(player, entity);
  }

  /**
   * Check if entity is touchable by player
   */
  private isEntityTouchable(entity: IFEntity): boolean {
    // Touchable = reachable and not intangible
    if (!this.isEntityReachable(entity)) return false;

    // Check for intangible trait
    if (entity.has && entity.has('intangible')) return false;

    return true;
  }

  /**
   * Check if entity is in player's inventory
   */
  private isInPlayerInventory(entity: IFEntity): boolean {
    const player = this.world.playerCharacter;

    const inventory = this.world.getContents(player.id);
    return inventory.some(e => e.id === entity.id);
  }

  /**
   * Check if entity meets required scope level
   */
  private checkEntityScope(
    entity: IFEntity,
    requiredScope: ScopeLevel,
    entityName: string
  ): { success: boolean; code?: string } {
    const player = this.world.playerCharacter;
    if (!player) {
      return {
        success: false,
        code: 'NO_PLAYER'
      };
    }

    const entityScope = this.scopeResolver.getScope(player, entity);

    // Check if entity meets the required scope level
    switch (requiredScope) {
      case ScopeLevel.CARRIED:
        if (entityScope !== ScopeLevel.CARRIED) {
          return {
            success: false,
            code: 'NOT_CARRIED'
          };
        }
        break;

      case ScopeLevel.REACHABLE:
        if (entityScope !== ScopeLevel.CARRIED && entityScope !== ScopeLevel.REACHABLE) {
          return {
            success: false,
            code: 'NOT_REACHABLE'
          };
        }
        break;

      case ScopeLevel.VISIBLE:
        if (entityScope < ScopeLevel.VISIBLE) {
          return {
            success: false,
            code: 'NOT_VISIBLE'
          };
        }
        break;

      case ScopeLevel.AWARE:
      case ScopeLevel.REMEMBERED:
        if (entityScope < requiredScope) {
          return {
            success: false,
            code: 'NOT_AWARE'
          };
        }
        break;
    }

    return { success: true };
  }

  /**
   * Get which senses can perceive an entity
   */
  private getPerceivedSenses(perceiver: IFEntity, entity: IFEntity): SenseType[] {
    const senses: SenseType[] = [];

    if (this.scopeResolver.canSee(perceiver, entity)) {
      senses.push('sight' as SenseType);
    }

    if (this.scopeResolver.canHear) {
      if (this.scopeResolver.canHear(perceiver, entity)) {
        senses.push('hearing' as SenseType);
      }
    }

    if (this.scopeResolver.canSmell) {
      if (this.scopeResolver.canSmell(perceiver, entity)) {
        senses.push('smell' as SenseType);
      }
    }

    // Touch is available if entity is reachable
    if (this.scopeResolver.canReach(perceiver, entity)) {
      senses.push('touch' as SenseType);
    }

    return senses;
  }

  /**
   * Get entity display name
   */
  private getEntityName(entity: IFEntity): string {
    // IFEntity has a name getter that uses identity trait
    const name = entity.name;
    // Handle case where name might be an object (from world model creation)
    if (typeof name === 'string') {
      return name;
    }
    return entity.type || entity.id;
  }

  /**
   * Get entity description
   */
  private getEntityDescription(entity: IFEntity): string {
    // IFEntity has a description getter that uses identity trait
    return entity.description || this.getEntityName(entity);
  }



  /** The action's own message for a noun that names nothing it can take, as a detail of the error. */
  private notFoundLine(action: any): { messageId?: string } {
    const message = this.getActionMetadata(action).notFoundMessage;
    return message === undefined ? {} : { messageId: `${action.id}.${message}` };
  }

  /**
   * Get action metadata
   */
  private getActionMetadata(action: any): ActionMetadata {
    // Check if action has metadata property with required fields
    if (action.metadata &&
      'requiresDirectObject' in action.metadata &&
      'requiresIndirectObject' in action.metadata) {
      return action.metadata as ActionMetadata;
    }

    // Default metadata - actions handle their own requirements
    return {
      requiresDirectObject: false,
      requiresIndirectObject: false,
      directObjectScope: ScopeLevel.VISIBLE,
      indirectObjectScope: ScopeLevel.VISIBLE
    };
  }

  /**
   * Check action-specific preconditions
   */
  private checkActionPreconditions(
    action: any,
    directObject?: IFEntity,
    indirectObject?: IFEntity
  ): { success: boolean; message: string; details?: any } {
    // If action has a validate method in metadata, use it
    if (action.metadata && typeof action.metadata.validate === 'function') {
      return action.metadata.validate(directObject, indirectObject);
    }

    // Default - all preconditions pass
    return { success: true, message: 'OK' };
  }


  /**
   * Emit a debug event
   */
  private emitDebugEvent(
    debugType: 'entity_resolution' | 'entity_search' | 'scope_check' | 'ambiguity_resolution' | 'validation_error' | 'disambiguation_required',
    command: IParsedCommand,
    data: any
  ): void {
    if (!this.systemEvents) return;

    this.systemEvents.emit({
      id: `validator_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      subsystem: 'validator',
      type: debugType,
      data: {
        command,
        ...data
      }
    });
  }
}
