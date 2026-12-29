/**
 * Core types for the scope system
 */

import { IFEntity, ScopeLevel } from '@sharpee/world-model';

/** How close something is to an actor. It lives with the entity that keeps a minimum of it (ADR-418 D3). */
export { ScopeLevel };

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
