/**
 * Centralized trait type definitions
 * 
 * All trait types used in the world model system
 */

/**
 * Trait types as a const object for extensibility
 */
export const TraitType = {
  // Standard traits
  IDENTITY: 'identity',
  CONTAINER: 'container',
  SUPPORTER: 'supporter',
  ROOM: 'room',
  WEARABLE: 'wearable',
  EDIBLE: 'edible',
  SCENERY: 'scenery',
  /** Sees in the dark (ADR-328 D5) — presence is the fact */
  NIGHT_VISION: 'if.trait.night_vision',
  /** Hears through every exit and wall (ADR-401 D1); a marker with no data */
  ACUTE_HEARING: 'if.trait.acute_hearing',
  /** Present in many rooms (ADR-374 D1) */
  BACKDROP: 'if.trait.backdrop',
  /** Smells, and how strongly (ADR-392 D5) */
  SCENT: 'if.trait.scent',
  /** Sounds, and how loud (ADR-392 D5) */
  SOUNDING: 'if.trait.sounding',

  // Interactive traits
  OPENABLE: 'openable',
  LOCKABLE: 'lockable',
  CUTTABLE: 'cuttable',
  DIGGABLE: 'diggable',
  FLAMMABLE: 'flammable',
  PURCHASABLE: 'purchasable', // ADR-372 D5
  SWITCHABLE: 'switchable',
  READABLE: 'readable',
  LIGHT_SOURCE: 'lightSource',

  // Manipulation traits
  PULLABLE: 'pullable',
  ATTACHED: 'attached',
  PUSHABLE: 'pushable',
  BUTTON: 'button',
  MOVEABLE_SCENERY: 'moveableScenery',

  // Spatial traits
  DOOR: 'door',
  CLIMBABLE: 'climbable',
  REGION: 'region',
  SCENE: 'scene',

  // Object property traits

  // Basic traits
  ACTOR: 'actor',

  // Combat traits
  WEAPON: 'weapon',
  BREAKABLE: 'breakable',
  DESTRUCTIBLE: 'destructible',
  COMBATANT: 'combatant',
  EQUIPPED: 'equipped',

  // Health / life-state (ADR-226, ADR-223 child A)
  HEALTH: 'health',

  // What an actor remembers (ADR-418)
  MEMORY: 'if.trait.memory',

  // Deadly-room trigger shape (ADR-224)
  DEADLY_ROOM: 'deadlyRoom',

  // NPC traits (ADR-070)
  NPC: 'npc',
  OPEN_INVENTORY: 'openInventory',

  // Character model (ADR-141)
  CHARACTER_MODEL: 'characterModel',

  // Transport traits
  VEHICLE: 'vehicle',
  ABOARD: 'aboard',
  ENTERABLE: 'enterable',

  // Expanse traits (ADR-376)
  EXPANSE: 'expanse',
  FLOATING: 'floating',
  SIGHT: 'sight',
  LANDMARK: 'landmark',

  // Concealment traits (ADR-148)
  CONCEALMENT: 'if.trait.concealment',
  CONCEALED_STATE: 'if.trait.concealed_state',

  // Acoustic / sound traits (ADR-172)
  ACOUSTIC: 'if.trait.acoustic',
  ACOUSTIC_DAMPENER: 'if.trait.acoustic_dampener',
  LISTENER: 'if.trait.listener',

  // System traits
  STORY_INFO: 'storyInfo'
} as const;

/**
 * Type for trait type values
 */
export type TraitType = typeof TraitType[keyof typeof TraitType];

/**
 * Trait categories for organization
 */
export const TraitCategory = {
  STANDARD: 'standard',
  INTERACTIVE: 'interactive',
  ADVANCED: 'advanced'
} as const;

/**
 * Type for trait category values
 */
export type TraitCategory = typeof TraitCategory[keyof typeof TraitCategory];

/**
 * Map trait types to categories
 */
export const TRAIT_CATEGORIES: Record<TraitType, TraitCategory> = {
  // Standard
  [TraitType.IDENTITY]: TraitCategory.STANDARD,
  [TraitType.CONTAINER]: TraitCategory.STANDARD,
  [TraitType.SUPPORTER]: TraitCategory.STANDARD,
  [TraitType.ROOM]: TraitCategory.STANDARD,
  [TraitType.WEARABLE]: TraitCategory.STANDARD,
  [TraitType.EDIBLE]: TraitCategory.STANDARD,
  [TraitType.SCENERY]: TraitCategory.STANDARD,
  [TraitType.NIGHT_VISION]: TraitCategory.STANDARD,
  [TraitType.ACUTE_HEARING]: TraitCategory.STANDARD,
  [TraitType.BACKDROP]: TraitCategory.STANDARD,
  [TraitType.SCENT]: TraitCategory.STANDARD,
  [TraitType.SOUNDING]: TraitCategory.STANDARD,

  // Interactive
  [TraitType.OPENABLE]: TraitCategory.INTERACTIVE,
  [TraitType.LOCKABLE]: TraitCategory.INTERACTIVE,
  [TraitType.CUTTABLE]: TraitCategory.INTERACTIVE,
  [TraitType.DIGGABLE]: TraitCategory.INTERACTIVE,
  [TraitType.FLAMMABLE]: TraitCategory.INTERACTIVE,
  [TraitType.PURCHASABLE]: TraitCategory.INTERACTIVE,
  [TraitType.SWITCHABLE]: TraitCategory.INTERACTIVE,
  [TraitType.READABLE]: TraitCategory.INTERACTIVE,
  [TraitType.LIGHT_SOURCE]: TraitCategory.INTERACTIVE,

  // Manipulation
  [TraitType.PULLABLE]: TraitCategory.INTERACTIVE,
  [TraitType.ATTACHED]: TraitCategory.INTERACTIVE,
  [TraitType.PUSHABLE]: TraitCategory.INTERACTIVE,
  [TraitType.BUTTON]: TraitCategory.INTERACTIVE,
  [TraitType.MOVEABLE_SCENERY]: TraitCategory.INTERACTIVE,

  // Spatial
  [TraitType.DOOR]: TraitCategory.STANDARD,
  [TraitType.CLIMBABLE]: TraitCategory.INTERACTIVE,
  [TraitType.REGION]: TraitCategory.STANDARD,
  [TraitType.SCENE]: TraitCategory.STANDARD,

  // Object property

  // Basic
  [TraitType.ACTOR]: TraitCategory.STANDARD,
  
  // Combat
  [TraitType.WEAPON]: TraitCategory.INTERACTIVE,
  [TraitType.BREAKABLE]: TraitCategory.INTERACTIVE,
  [TraitType.DESTRUCTIBLE]: TraitCategory.INTERACTIVE,
  [TraitType.COMBATANT]: TraitCategory.INTERACTIVE,
  [TraitType.EQUIPPED]: TraitCategory.INTERACTIVE,

  // Health / life-state (ADR-226)
  [TraitType.HEALTH]: TraitCategory.STANDARD,

  // What an actor remembers (ADR-418)
  [TraitType.MEMORY]: TraitCategory.STANDARD,

  // Deadly-room trigger shape (ADR-224)
  [TraitType.DEADLY_ROOM]: TraitCategory.STANDARD,

  // NPC traits
  [TraitType.NPC]: TraitCategory.STANDARD,
  [TraitType.OPEN_INVENTORY]: TraitCategory.STANDARD,

  // Character model (ADR-141)
  [TraitType.CHARACTER_MODEL]: TraitCategory.ADVANCED,

  // Transport traits
  [TraitType.VEHICLE]: TraitCategory.INTERACTIVE,
  [TraitType.ABOARD]: TraitCategory.INTERACTIVE,
  [TraitType.ENTERABLE]: TraitCategory.INTERACTIVE,

  // Expanse traits (ADR-376)
  [TraitType.EXPANSE]: TraitCategory.INTERACTIVE,
  [TraitType.FLOATING]: TraitCategory.INTERACTIVE,
  [TraitType.SIGHT]: TraitCategory.INTERACTIVE,
  [TraitType.LANDMARK]: TraitCategory.INTERACTIVE,

  // Concealment traits (ADR-148)
  [TraitType.CONCEALMENT]: TraitCategory.INTERACTIVE,
  [TraitType.CONCEALED_STATE]: TraitCategory.INTERACTIVE,

  // Acoustic / sound traits (ADR-172)
  [TraitType.ACOUSTIC]: TraitCategory.STANDARD,
  [TraitType.ACOUSTIC_DAMPENER]: TraitCategory.STANDARD,
  [TraitType.LISTENER]: TraitCategory.STANDARD,

  // System traits
  [TraitType.STORY_INFO]: TraitCategory.STANDARD
};

/**
 * Helper to check if a trait type exists
 */
export function isValidTraitType(type: string): type is TraitType {
  return Object.values(TraitType).includes(type as TraitType);
}

/**
 * Get trait category
 */
export function getTraitCategory(type: TraitType): TraitCategory {
  return TRAIT_CATEGORIES[type];
}

/**
 * Get all trait types in a category
 */
export function getTraitsByCategory(category: TraitCategory): TraitType[] {
  return Object.entries(TRAIT_CATEGORIES)
    .filter(([_, cat]) => cat === category)
    .map(([type, _]) => type as TraitType);
}

/**
 * Get all trait types
 */
export function getAllTraitTypes(): TraitType[] {
  return Object.values(TraitType);
}

/**
 * Add a new trait type at runtime (for extensions)
 */
export function registerTraitType(name: string, value: string, category: TraitCategory = TraitCategory.STANDARD): void {
  // as any: justified — runtime extension of const enum object
  (TraitType as Record<string, string>)[name] = value;

  // Add to categories
  TRAIT_CATEGORIES[value as TraitType] = category;
}
