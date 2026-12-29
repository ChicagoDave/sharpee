/**
 * Core types for the scope system
 */

import { IFEntity } from '@sharpee/world-model';

/**
 * Levels of scope indicating how an entity can be perceived.
 *
 * Ordered from least accessible (UNAWARE=0) to most accessible (CARRIED=4).
 * Higher values imply all lower levels are also satisfied.
 * Use numeric comparisons: if (entityScope >= requiredScope) { ... }
 *
 * For actions that check scope, use ActionContext.requireScope() which
 * returns appropriate error messages for scope failures.
 */
export enum ScopeLevel {
  /** Entity not known to player at all */
  UNAWARE = 0,

  /** Player knows entity exists (can think about, ask about, remember) */
  AWARE = 1,

  /** Can see with eyes (examine, look at, read) */
  VISIBLE = 2,

  /** Can physically touch/manipulate (take, push, open, touch) */
  REACHABLE = 3,

  /** In actor's inventory - always accessible (drop, eat, wear, insert) */
  CARRIED = 4
}

/**
 * Types of sensory perception
 */
export enum SenseType {
  /** Visual perception - blocked by opaque barriers, needs light */
  SIGHT = 'sight',
  
  /** Auditory perception - travels through some barriers */
  HEARING = 'hearing',
  
  /** Olfactory perception - needs air path */
  SMELL = 'smell',
  
  /** Tactile perception - requires physical contact */
  TOUCH = 'touch',
  
  /** Supernatural/psychic perception - game-specific */
  VIBE = 'vibe'
}

/**
 * Determines what entities are in scope for an actor
 */
export interface ScopeResolver {
  /**
   * Get the highest level of scope for a target entity
   */
  getScope(actor: IFEntity, target: IFEntity): ScopeLevel;
  
  /**
   * Check if actor can see the target
   */
  canSee(actor: IFEntity, target: IFEntity): boolean;
  
  /**
   * Check if actor can physically reach the target
   */
  canReach(actor: IFEntity, target: IFEntity): boolean;
  
  /**
   * Check if actor can hear the target or sounds from it
   */
  canHear(actor: IFEntity, target: IFEntity): boolean;
  
  /**
   * Check if actor can smell the target
   */
  canSmell(actor: IFEntity, target: IFEntity): boolean;
  
  /**
   * Get all entities visible to the actor
   */
  getVisible(actor: IFEntity): IFEntity[];
  
  /**
   * Get all entities reachable by the actor
   */
  getReachable(actor: IFEntity): IFEntity[];
  
  /**
   * Get all entities the actor can hear
   */
  getAudible(actor: IFEntity): IFEntity[];

  /**
   * Get all entities the actor can smell
   */
  getSmellable(actor: IFEntity): IFEntity[];
}
