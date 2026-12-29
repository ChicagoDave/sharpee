/**
 * @file Standard Scope Resolver
 * @description Determines what entities are physically perceivable by actors
 * based on IF conventions and physical laws (sight, hearing, smell, touch).
 *
 * Pipeline role: VALIDATION PHASE — used by CommandValidator to resolve entity
 * references from parsed noun phrases, filter by scope level, score candidates
 * for disambiguation, and attribute sensory perception. Also used by
 * ActionContext (canSee/canReach) during action execution.
 *
 * NOT the same as the world-model's RuleScopeEvaluator (rule-based pre-parse
 * vocabulary) or the parser's GrammarScopeResolver (grammar constraint
 * evaluation during parsing).
 */

import { IFEntity, WorldModel, TraitType, HearingBehavior, RecallBehavior, SmellBehavior, VisibilityBehavior } from '@sharpee/world-model';
import { ScopeLevel, ScopeResolver } from './types.js';

/**
 * Check if an entity is concealed (hidden until SEARCH reveals it).
 * Delegates to the shared visibility-layer definition so scope resolution,
 * LOOK, and EXAMINE all agree on what "concealed" means.
 */
function isConcealed(entity: IFEntity): boolean {
  return VisibilityBehavior.isConcealed(entity);
}

/**
 * Standard implementation of scope resolution for IF games
 */
export class StandardScopeResolver implements ScopeResolver {
  constructor(private world: WorldModel) {}

  /**
   * Get the highest level of scope for a target entity.
   *
   * Returns numeric ScopeLevel values for easy comparison:
   * - CARRIED > REACHABLE > VISIBLE > AWARE > REMEMBERED > UNAWARE
   *
   * Note: AUDIBLE and DETECTABLE (smell) map to AWARE for the numeric hierarchy,
   * since being able to hear or smell something means you're aware of it but
   * may not be able to see or touch it.
   *
   * This method also considers author-set minimum scope levels via
   * entity.setMinimumScope(). The returned scope is the maximum of the
   * physical scope and the minimum scope (additive only).
   */
  getScope(actor: IFEntity, target: IFEntity): ScopeLevel {
    // Concealed entities are hidden from scope entirely (must SEARCH to reveal)
    if (isConcealed(target)) {
      return ScopeLevel.UNAWARE;
    }

    // Calculate physical scope first
    const physicalScope = this.calculatePhysicalScope(actor, target);

    // Check for author-set minimum scope
    const actorRoom = this.getContainingRoom(actor.id);
    const minimumScope = target.getMinimumScope(actorRoom?.id ?? null) as ScopeLevel;

    // Return the higher of the two (minimum scope is additive only)
    return Math.max(physicalScope, minimumScope) as ScopeLevel;
  }

  /**
   * Calculate physical scope based on spatial relationships and perception.
   * This is the "natural" scope without author overrides.
   */
  private calculatePhysicalScope(actor: IFEntity, target: IFEntity): ScopeLevel {
    // Carried items are always in scope
    if (this.isCarried(actor, target)) {
      return ScopeLevel.CARRIED;
    }

    // Check physical reachability
    if (this.canReach(actor, target)) {
      return ScopeLevel.REACHABLE;
    }

    // Check visibility
    if (this.canSee(actor, target)) {
      return ScopeLevel.VISIBLE;
    }

    // Hearing and smell provide awareness but not visibility
    if (this.canHear(actor, target) || this.canSmell(actor, target)) {
      return ScopeLevel.AWARE;
    }

    // Out of perception, and remembered or not (ADR-418 D3)
    return RecallBehavior.recall(actor, { kind: 'entity', id: target.id }, this.world) === 'held'
      ? ScopeLevel.REMEMBERED
      : ScopeLevel.UNAWARE;
  }

  /**
   * Check if actor can see the target.
   * Delegates to VisibilityBehavior via WorldModel for canonical visibility
   * logic (darkness, transparent containers, SceneryTrait, capabilities).
   */
  canSee(actor: IFEntity, target: IFEntity): boolean {
    return this.world.canSee(actor.id, target.id);
  }

  /**
   * Check if actor can physically reach the target.
   * Delegates to ReachabilityBehavior via WorldModel for the platform's one
   * reachability definition (ADR-273 D4) — sight precondition, carried
   * always reachable, closed containers block (transparent or not), another
   * actor's inventory blocked unless OpenInventoryTrait. Same delegation
   * shape as canSee above.
   */
  canReach(actor: IFEntity, target: IFEntity): boolean {
    return this.world.canReach(actor.id, target.id);
  }

  /**
   * Check if actor can hear the target.
   * Delegates to HearingBehavior, the platform's one hearing definition
   * (ADR-401 D5): the delivery of a sound asks the same rule.
   */
  canHear(actor: IFEntity, target: IFEntity): boolean {
    return HearingBehavior.canHear(actor, target, this.world);
  }

  /**
   * Check if actor can smell the target.
   * Delegates to SmellBehavior, the platform's one smell definition.
   */
  canSmell(actor: IFEntity, target: IFEntity): boolean {
    return SmellBehavior.canSmell(actor, target, this.world);
  }

  /**
   * Get all entities visible to the actor.
   * Includes entities with minimum scope >= VISIBLE.
   */
  getVisible(actor: IFEntity): IFEntity[] {
    const visible: IFEntity[] = [];
    const entities = this.world.getAllEntities();
    const actorRoom = this.getContainingRoom(actor.id);

    for (const entity of entities) {
      if (entity.id === actor.id) continue;

      // Concealed entities are hidden from scope entirely (must SEARCH to reveal)
      if (isConcealed(entity)) continue;

      // Check physical visibility
      if (this.canSee(actor, entity)) {
        visible.push(entity);
        continue;
      }

      // Check for author-set minimum scope >= VISIBLE
      const minimumScope = entity.getMinimumScope(actorRoom?.id ?? null);
      if (minimumScope >= ScopeLevel.VISIBLE) {
        visible.push(entity);
      }
    }

    return visible;
  }

  /**
   * Get all entities reachable by the actor.
   * Includes entities with minimum scope >= REACHABLE.
   */
  getReachable(actor: IFEntity): IFEntity[] {
    const reachable: IFEntity[] = [];
    const entities = this.world.getAllEntities();
    const actorRoom = this.getContainingRoom(actor.id);

    for (const entity of entities) {
      if (entity.id === actor.id) continue;

      // Concealed entities are hidden from scope entirely (must SEARCH to reveal)
      if (isConcealed(entity)) continue;

      // Check physical reachability
      if (this.canReach(actor, entity)) {
        reachable.push(entity);
        continue;
      }

      // Check for author-set minimum scope >= REACHABLE
      const minimumScope = entity.getMinimumScope(actorRoom?.id ?? null);
      if (minimumScope >= ScopeLevel.REACHABLE) {
        reachable.push(entity);
      }
    }

    return reachable;
  }

  /**
   * Get all entities the actor can hear.
   * Includes entities with minimum scope >= AWARE.
   */
  getAudible(actor: IFEntity): IFEntity[] {
    const audible: IFEntity[] = [];
    const entities = this.world.getAllEntities();
    const actorRoom = this.getContainingRoom(actor.id);

    for (const entity of entities) {
      if (entity.id === actor.id) continue;

      // Concealed entities are hidden from scope entirely (must SEARCH to reveal)
      if (isConcealed(entity)) continue;

      // Check physical hearing
      if (this.canHear(actor, entity)) {
        audible.push(entity);
        continue;
      }

      // Check for author-set minimum scope >= AWARE
      const minimumScope = entity.getMinimumScope(actorRoom?.id ?? null);
      if (minimumScope >= ScopeLevel.AWARE) {
        audible.push(entity);
      }
    }

    return audible;
  }

  /**
   * Get all entities the actor can smell.
   * The smell-side twin of getAudible: physical smell first, then author-set
   * minimum scope >= AWARE. The smelling action's room-level scan reads this
   * set so `smell` and `smell <thing>` agree on what carries (#668).
   */
  getSmellable(actor: IFEntity): IFEntity[] {
    const smellable: IFEntity[] = [];
    const entities = this.world.getAllEntities();
    const actorRoom = this.getContainingRoom(actor.id);

    for (const entity of entities) {
      if (entity.id === actor.id) continue;

      // Concealed entities are hidden from scope entirely (must SEARCH to reveal)
      if (isConcealed(entity)) continue;

      if (this.canSmell(actor, entity)) {
        smellable.push(entity);
        continue;
      }

      const minimumScope = entity.getMinimumScope(actorRoom?.id ?? null);
      if (minimumScope >= ScopeLevel.AWARE) {
        smellable.push(entity);
      }
    }

    return smellable;
  }

  /**
   * Check if target is in actor's inventory
   */
  private isCarried(actor: IFEntity, target: IFEntity): boolean {
    return this.world.getLocation(target.id) === actor.id;
  }

  /**
   * Get the room containing an entity
   */
  private getContainingRoom(entityId: string): IFEntity | null {
    let current = entityId;
    let maxDepth = 10; // Prevent infinite loops

    while (current && maxDepth-- > 0) {
      const entity = this.world.getEntity(current);
      if (!entity) return null;

      if (entity.has(TraitType.ROOM)) {
        return entity;
      }

      const location = this.world.getLocation(current);
      if (!location) return null;
      
      current = location;
    }

    return null;
  }
}

/**
 * Create a standard scope resolver
 */
export function createScopeResolver(world: WorldModel): ScopeResolver {
  return new StandardScopeResolver(world);
}