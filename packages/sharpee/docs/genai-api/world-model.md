# @sharpee/world-model

Entity system (IFEntity), WorldModel, all traits, capability dispatch, scope, annotations.

---

### entities/if-entity

```typescript
import { type IEntity, type EntityId, type IEntityCreationParams } from '@sharpee/core';
import { ITrait, ITraitConstructor } from '../traits/trait.js';
import { TraitType } from '../traits/trait-types.js';
import { Annotation, AnnotationCondition } from '../annotations/types.js';
import { ScopeLevel } from './scope-level.js';
/**
 * The current trait-membership epoch.
 *
 * @returns a number that grows whenever a trait is added to, replaced on or
 *   removed from any entity
 */
export declare function traitMembershipEpochNow(): number;
/**
 * Interactive Fiction Entity with trait-based composition.
 * Implements the core Entity interface and adds trait management capabilities.
 */
export declare class IFEntity implements IEntity {
    readonly id: EntityId;
    readonly type: string;
    attributes: Record<string, unknown>;
    relationships: Record<string, EntityId[]>;
    /** The entity's traits. The map is never replaced: every write goes through it, which is what keeps the trait-membership epoch true. */
    readonly traits: Map<TraitType, ITrait>;
    /**
     * Author-controlled disambiguation priorities per action
     * Higher priority = more likely to be selected when ambiguous
     * Key is action ID (e.g., 'if.action.eating')
     * Value is priority (default 100, higher = preferred)
     */
    private scopePriorities;
    /**
     * Author-controlled minimum scope levels
     * Allows entities to be "in scope" regardless of spatial location.
     * Key is room ID (or '*' for all rooms)
     * Value is a ScopeLevel
     *
     * Example uses:
     * - sky.setMinimumScope(ScopeLevel.VISIBLE) - always visible everywhere
     * - mountain.setMinimumScope(ScopeLevel.VISIBLE, ['overlook']) - visible from specific room
     * - butterfly.setMinimumScope(ScopeLevel.REACHABLE, ['garden']) - reachable in garden
     */
    private minimumScopes;
    /**
     * Presentation metadata annotations (ADR-124).
     * Keyed by kind (e.g., 'illustration', 'portrait', 'voice').
     * Multiple annotations per kind are supported.
     */
    private annotations;
    constructor(id: string, type: string, params?: Partial<IEntityCreationParams>);
    /**
     * Check if entity has a specific trait
     */
    has(type: TraitType | string): boolean;
    /**
     * Get a typed trait from the entity
     */
    get<T extends ITrait>(type: TraitType | string | ITraitConstructor<T>): T | undefined;
    /**
     * Alias for get() method - for backwards compatibility
     */
    getTrait<T extends ITrait>(type: TraitType | string | ITraitConstructor<T>): T | undefined;
    /**
     * Add a trait to the entity.
     *
     * Replace-on-same-type (ADR-189): if a trait of the same `type` is already
     * present, it is silently overwritten with the new trait and its params. This
     * lets a configured trait supersede a default one (for example, a trait the
     * entity-type default-trait registry added during `createEntity`). Last add wins.
     */
    add(trait: ITrait): this;
    /**
     * Remove a trait from the entity
     */
    remove(type: TraitType | string): boolean;
    /**
     * Check if entity has all specified traits
     */
    hasAll(...types: (TraitType | string)[]): boolean;
    /**
     * Check if entity has any of the specified traits
     */
    hasAny(...types: (TraitType | string)[]): boolean;
    /**
     * Get all traits on this entity
     */
    getTraits(): ITrait[];
    /**
     * Get all trait types on this entity
     */
    getTraitTypes(): (TraitType | string)[];
    /**
     * Clear all traits from the entity
     */
    clearTraits(): void;
    /**
     * Get or set author-controlled disambiguation priority for an action.
     *
     * When multiple entities match a command, higher priority entities are
     * preferred for automatic disambiguation.
     *
     * @param actionId - The action ID (e.g., 'if.action.eating')
     * @param priority - Optional priority to set (100 = default, higher = preferred)
     * @returns The current priority for this action (default 100)
     *
     * @example
     * // Make real apple preferred for eating over wax apple
     * realApple.scope('if.action.eating', 150);
     * waxApple.scope('if.action.eating', 50);
     *
     * @example
     * // Get current priority
     * const priority = apple.scope('if.action.eating');  // Returns 150
     */
    scope(actionId: string, priority?: number): number;
    /**
     * Clear disambiguation priority for an action (resets to default)
     */
    clearScope(actionId: string): void;
    /**
     * Clear all disambiguation priorities
     */
    clearAllScopes(): void;
    /**
     * Get all scope priorities for serialization
     */
    getScopePriorities(): Record<string, number>;
    /**
     * Set minimum scope level for this entity.
     *
     * Makes an entity "in scope" regardless of its spatial location.
     * The scope resolver will return the maximum of the physical scope
     * and the minimum scope (additive only - can raise scope, not lower it).
     *
     * Of the levels, AWARE is heard or smelled and not seen, VISIBLE is seen and
     * not reached, and REACHABLE can be touched.
     *
     * @param level The minimum scope level, by name
     * @param rooms Optional array of room IDs where this applies. If omitted, applies everywhere.
     *
     * @example
     * // Sky is always visible everywhere
     * sky.setMinimumScope(ScopeLevel.VISIBLE);
     *
     * // Mountain visible only from overlook and trail
     * mountain.setMinimumScope(ScopeLevel.VISIBLE, ['overlook', 'mountain_trail']);
     *
     * // Butterfly reachable (but may escape) in garden areas
     * butterfly.setMinimumScope(ScopeLevel.REACHABLE, ['garden', 'meadow', 'pond']);
     *
     * // Ticking clock audible from adjacent rooms
     * clock.setMinimumScope(ScopeLevel.AWARE, ['hallway', 'study']);
     */
    setMinimumScope(level: ScopeLevel, rooms?: string[]): this;
    /**
     * Get the minimum scope level for this entity in a specific room.
     *
     * @param roomId The room to check (or null to get global minimum)
     * @returns The minimum scope level, or UNAWARE if not set
     */
    getMinimumScope(roomId: string | null): ScopeLevel;
    /**
     * Clear minimum scope for specific rooms or all rooms.
     *
     * @param rooms Optional array of room IDs to clear. If omitted, clears all.
     */
    clearMinimumScope(rooms?: string[]): void;
    /**
     * Get all minimum scopes for serialization
     */
    getMinimumScopes(): Record<string, ScopeLevel>;
    /**
     * Add a presentation annotation to this entity.
     *
     * @param kind - Annotation kind (e.g., 'illustration', 'portrait')
     * @param data - Kind-specific payload. Must include an `id` field.
     * @param condition - Optional condition for when this annotation is active
     *
     * @example
     * entity.annotate('illustration', {
     *   id: 'dam-exterior',
     *   src: 'dam-dry.jpg',
     *   alt: 'The massive concrete face of Flood Control Dam #3',
     *   trigger: 'on-enter',
     *   position: 'right',
     * });
     */
    annotate(kind: string, data: Record<string, unknown> & {
        id: string;
    }, condition?: AnnotationCondition): this;
    /**
     * Get all annotations of a given kind (unfiltered).
     */
    getAnnotations(kind: string): Annotation[];
    /**
     * Get annotations whose conditions are currently met.
     * Requires a world model reference to resolve trait state on self/player/location.
     *
     * @param kind - Annotation kind to query
     * @param world - World model for condition evaluation (must have getEntity, hasPlayerCharacter, playerCharacter, getLocation)
     */
    getActiveAnnotations(kind: string, world: {
        getEntity(id: string): IFEntity | undefined;
        readonly hasPlayerCharacter: boolean;
        readonly playerCharacter: IFEntity;
        getLocation(entityId: string): string | undefined;
    }): Annotation[];
    /**
     * Remove a specific annotation by kind and id.
     * @returns true if the annotation was found and removed
     */
    removeAnnotation(kind: string, id: string): boolean;
    /**
     * Check if entity has any annotations of a given kind.
     */
    hasAnnotations(kind: string): boolean;
    /**
     * Evaluate an annotation condition against current world state.
     */
    private evaluateCondition;
    /**
     * Clone this entity with all its traits
     */
    clone(newId: string): IFEntity;
    /**
     * Serialize entity and traits to JSON
     */
    toJSON(): any;
    /**
     * Create entity from JSON data
     */
    static fromJSON(json: any): IFEntity;
    /**
     * Check if this is a room
     */
    get isRoom(): boolean;
    /**
     * Check if this can contain other entities
     */
    get canContain(): boolean;
    /**
     * Check if this is takeable (default behavior unless has scenery trait)
     */
    get isTakeable(): boolean;
    /**
     * Check if this is fixed in place (has scenery trait)
     */
    get isScenery(): boolean;
    /**
     * Check if this can be opened
     */
    get isOpenable(): boolean;
    /**
     * Check if this is currently open
     */
    get isOpen(): boolean;
    /**
     * Check if this can be locked
     */
    get isLockable(): boolean;
    /**
     * Check if this is currently locked
     */
    get isLocked(): boolean;
    /**
     * Check if this is a container
     */
    get isContainer(): boolean;
    /**
     * Check if this is a supporter
     */
    get isSupporter(): boolean;
    /**
     * Check if this is a door
     */
    get isDoor(): boolean;
    /**
     * Check if this is an actor
     */
    get isActor(): boolean;
    /**
     * Check if this is the player
     */
    get isPlayer(): boolean;
    /**
     * Check if this provides light
     */
    get providesLight(): boolean;
    /**
     * Check if this is switchable
     */
    get isSwitchable(): boolean;
    /**
     * Check if this can be entered by actors
     * Vehicles are inherently enterable (boats, baskets, etc.)
     */
    get enterable(): boolean;
    /**
     * Check if this is switched on
     */
    get isOn(): boolean;
    /**
     * Get the name of this entity
     */
    get name(): string;
    /**
     * Get the description of this entity, computed from trait state.
     *
     * Priority: OpenableTrait (open/closed) > SwitchableTrait (on/off)
     * > LightSourceTrait (lit/unlit) > IdentityTrait.description.
     * Each trait is consulted only if the entity has it and the relevant
     * state-specific description field is populated; otherwise falls through.
     */
    get description(): string | undefined;
    /**
     * Get the weight of this entity
     */
    get weight(): number;
    /**
     * Alias for has() method - for backwards compatibility
     */
    hasTrait(type: TraitType | string): boolean;
}
```

### entities/scope-level

```typescript
/**
 * scope-level.ts: how close something is to an actor (ADR-418 D3).
 *
 * Here and not in stdlib, because a minimum scope is kept on an entity and
 * some of the world's own code sets one.
 *
 * Public interface: ScopeLevel.
 * Owner context: `@sharpee/world-model`, entities. `@sharpee/stdlib` exports
 * it again for the actions and the scope resolver.
 */
/**
 * Ordered from the farthest to the closest. Each level includes the ones
 * below it, so compare with `>=`. Write the name and never the number.
 */
export declare enum ScopeLevel {
    /** Not known to the actor at all */
    UNAWARE = 0,
    /** Remembered, and not perceived now: it can be named where a slot asks for no more */
    REMEMBERED = 1,
    /** Heard or smelled now (talk to, listen to, smell) */
    AWARE = 2,
    /** Can be seen (examine, look at, read) */
    VISIBLE = 3,
    /** Can be touched (take, push, open) */
    REACHABLE = 4,
    /** In the actor's hands or worn (drop, eat, insert) */
    CARRIED = 5
}
```

### entities/entity-store

```typescript
import { IFEntity } from './if-entity.js';
/**
 * Entity store that works with IFEntity instances.
 * Provides trait-aware entity management.
 */
export declare class EntityStore {
    private ifEntities;
    constructor();
    /**
     * Add an IF entity to the store
     */
    add(entity: IFEntity): void;
    /**
     * Get an IF entity by ID
     */
    get(id: string): IFEntity | undefined;
    /**
     * Check if an entity exists
     */
    has(id: string): boolean;
    /**
     * Remove an entity from the store
     */
    remove(id: string): boolean;
    /**
     * Get all entities
     */
    getAll(): IFEntity[];
    /**
     * Get entities by type
     */
    getByType(type: string): IFEntity[];
    /**
     * Find entities with a specific trait
     */
    findWithTrait(traitType: string): IFEntity[];
    /**
     * Find entities with all specified traits
     */
    findWithAllTraits(...traitTypes: string[]): IFEntity[];
    /**
     * Find entities with any of the specified traits
     */
    findWithAnyTraits(...traitTypes: string[]): IFEntity[];
    /**
     * Clear all entities from the store
     */
    clear(): void;
    /**
     * Get the number of entities in the store
     */
    get size(): number;
    /**
     * Iterate over all entities
     */
    [Symbol.iterator](): Iterator<IFEntity>;
    /**
     * Serialize all entities to JSON
     */
    toJSON(): any[];
    /**
     * Load entities from JSON data
     */
    static fromJSON(json: any[]): EntityStore;
}
```

### entities/entity-types

```typescript
/**
 * Standard Interactive Fiction entity types
 *
 * These represent the fundamental object types in IF games.
 * The values match the type strings used throughout the system.
 */
export declare const EntityType: {
    /** A location in the game world */
    readonly ROOM: 'room';
    /** A doorway or portal between rooms */
    readonly DOOR: 'door';
    /** A generic takeable object */
    readonly ITEM: 'item';
    /** A character (NPC or player) */
    readonly ACTOR: 'actor';
    /** An object that can contain other objects */
    readonly CONTAINER: 'container';
    /** An object that can support other objects on top */
    readonly SUPPORTER: 'supporter';
    /** Fixed decorative objects that can't be taken */
    readonly SCENERY: 'scenery';
    /** A physical adjacency between two rooms (ADR-173) */
    readonly WALL: 'wall';
    /** A geographic grouping of rooms (ADR-149) */
    readonly REGION: 'region';
    /** A temporal phase of the story (ADR-149) */
    readonly SCENE: 'scene';
    /** Generic object type (default) */
    readonly OBJECT: 'object';
};
/**
 * Type representing valid entity types
 */
export type EntityType = typeof EntityType[keyof typeof EntityType];
/**
 * Type guard to check if a string is a valid IF entity type
 */
export declare function isEntityType(type: string): type is EntityType;
/**
 * Get the ID prefix for an entity type
 * Used for generating consistent entity IDs
 */
export declare function getEntityTypePrefix(type: EntityType): string;
```

### entities/wall-entity

```typescript
/**
 * Wall entity primitive (ADR-173).
 *
 * A wall is an IFEntity-derived entity expressing a physical adjacency
 * between exactly two distinct rooms. It carries whole-wall traits (the
 * entity's regular trait map — symmetric properties of the wall as a
 * physical object) and per-side data (asymmetric interface properties
 * keyed by the room id you encounter the wall from).
 *
 * Public interface: `IWallSideData`, `IWallSpec`, `WallEntity`. Authors
 * do not instantiate `WallEntity` directly — they use `WorldModel.createWall`,
 * which constructs the entity, runs validation, and maintains reciprocal
 * references on both rooms.
 *
 * Owner context: `@sharpee/world-model` — entities / spatial primitives.
 */
import { type EntityId, type IEntityCreationParams } from '@sharpee/core';
import { IFEntity } from './if-entity.js';
import { ITrait } from '../traits/trait.js';
/**
 * Per-side data for a wall (ADR-173).
 *
 * Keyed by the room id the player is in when looking at the wall.
 */
export interface IWallSideData {
    /**
     * The adjective the parser uses to disambiguate this wall from other
     * walls visible from the same room (e.g. 'oak', 'brick'). Required.
     * Must be unique within any single room across all walls visible
     * from that room.
     */
    adjective: string;
    /**
     * Optional per-side description, rendered when the player examines
     * the wall from this side.
     */
    description?: string;
    /**
     * Optional reference to an entity that obstructs capability access
     * to this side of the wall (e.g. a bookcase against the parlor side).
     * Per ADR-173, the obstructor's own traits declare which capabilities
     * it modifies (the "generalized obstructor protocol"). Must reference
     * an entity that exists and is located in the appropriate room at
     * world-load time; runtime evaluation re-checks the obstructor's
     * current location.
     */
    obstructedBy?: EntityId;
}
/**
 * Author-supplied specification for `WorldModel.createWall` (ADR-173).
 *
 * `between` is two distinct rooms (passed as either entities or ids).
 * `whole` carries traits applied to the wall as a single object —
 * symmetric properties (acoustic cost, structural material). `sides`
 * carries the per-side data, keyed by each room's id.
 */
export interface IWallSpec {
    between: [IFEntity | EntityId, IFEntity | EntityId];
    whole?: ITrait[];
    sides: Record<EntityId, IWallSideData>;
}
/**
 * Author-supplied specification for `WorldModel.createWalls` (ADR-173).
 *
 * Fans out into one wall entity per element of `to`. `sides` is a
 * function called once per pair to produce that side's data; the
 * caller is given the room id and may produce per-room-distinct
 * adjectives or descriptions.
 */
export interface IWallsSpec {
    from: IFEntity | EntityId;
    to: ReadonlyArray<IFEntity | EntityId>;
    whole?: ITrait[];
    sides: (roomId: EntityId) => IWallSideData;
}
/**
 * IFEntity subclass for walls. Adds the `between` relation and the
 * per-side data map. Whole-wall traits live on the entity's existing
 * trait map (`entity.add(trait)`); per-side state is held here because
 * it is keyed by room id rather than trait type.
 */
export declare class WallEntity extends IFEntity {
    /**
     * The two rooms this wall borders. Exactly two distinct room ids.
     * Invariant established by `WorldModel.createWall` and held for the
     * wall's lifetime — there is no API to mutate `between`.
     */
    readonly between: [EntityId, EntityId];
    /**
     * Per-side data keyed by room id. Always has exactly the two keys in
     * `between`; populated by `WorldModel.createWall`.
     */
    readonly sides: Map<EntityId, IWallSideData>;
    constructor(id: string, between: [EntityId, EntityId], params?: Partial<IEntityCreationParams>);
    /**
     * Returns the per-side data for the side facing `roomId`, or undefined
     * if `roomId` is not one of the wall's two rooms.
     */
    getSide(roomId: EntityId): IWallSideData | undefined;
    /**
     * Returns the id of the room on the other side of the wall from
     * `roomId`, or undefined if `roomId` is not one of the wall's two
     * rooms.
     */
    otherRoom(roomId: EntityId): EntityId | undefined;
}
/**
 * `IWallEntity` is the structural shape consumers code against.
 * `WallEntity` is the concrete class produced by `WorldModel.createWall`.
 */
export type IWallEntity = WallEntity;
```

### behaviors/behavior

```typescript
import { IFEntity } from '../entities/if-entity.js';
import { TraitType } from '../traits/trait-types.js';
import { ITrait } from '../traits/trait.js';
/**
 * Base class for all behaviors in the IF system.
 *
 * Behaviors contain the logic that operates on trait data.
 * They declare their required traits and provide helper methods
 * for safely accessing those traits.
 *
 * Note: In the new architecture, behaviors are primarily static
 * utility classes rather than instantiated objects.
 */
export declare abstract class Behavior {
    /**
     * List of trait types that must be present on an entity
     * for this behavior to function properly.
     *
     * Example:
     * static requiredTraits = [TraitType.LOCKABLE, TraitType.OPENABLE];
     */
    static requiredTraits: (TraitType | string)[];
    /**
     * Helper method to require and retrieve a trait from an entity.
     * Throws an error if the trait is not present.
     *
     * @param entity - The entity to get the trait from
     * @param traitType - The type of trait to retrieve
     * @returns The trait instance
     * @throws Error if the trait is not present on the entity
     */
    protected static require<T extends ITrait>(entity: IFEntity, traitType: TraitType | string): T;
    /**
     * Helper method to optionally retrieve a trait from an entity.
     * Returns undefined if the trait is not present.
     *
     * @param entity - The entity to get the trait from
     * @param traitType - The type of trait to retrieve
     * @returns The trait instance or undefined
     */
    protected static optional<T extends ITrait>(entity: IFEntity, traitType: TraitType | string): T | undefined;
    /**
     * Validates that an entity has all required traits for this behavior.
     *
     * @param entity - The entity to validate
     * @returns true if all required traits are present
     */
    static validateEntity(entity: IFEntity): boolean;
    /**
     * Gets a list of missing required traits for an entity.
     *
     * @param entity - The entity to check
     * @returns Array of missing trait types
     */
    static getMissingTraits(entity: IFEntity): (TraitType | string)[];
}
/**
 * Interface for behaviors that need access to the world context
 */
export interface IWorldAwareBehavior {
    setWorldContext(context: any): void;
}
/**
 * Type guard to check if a behavior is world-aware
 */
export declare function isWorldAwareBehavior(behavior: any): behavior is IWorldAwareBehavior;
```

### traits/container/containerBehavior

```typescript
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
/**
 * Result of an add item operation
 */
export interface IAddItemResult {
    success: boolean;
    alreadyContains?: boolean;
    containerFull?: boolean;
    wrongType?: boolean;
    containerClosed?: boolean;
    itemTooLarge?: boolean;
    itemTooHeavy?: boolean;
    stateChanged?: boolean;
}
/**
 * Result of a remove item operation
 */
export interface IRemoveItemResult {
    success: boolean;
    notContained?: boolean;
    containerClosed?: boolean;
    stateChanged?: boolean;
}
export interface IWorldQuery {
    getContents(containerId: string): IFEntity[];
    getLocation(entityId: string): string | undefined;
    /** ADR-247: partition a holder's direct contents into held-not-worn and worn. */
    getCarriedAndWorn(holderId: string): {
        carried: IFEntity[];
        worn: IFEntity[];
    };
}
/** The world operations a behavior that places an item needs: the queries, and the move. */
export interface IWorldPlacement extends IWorldQuery {
    moveEntity(entityId: string, targetId: string | null): boolean;
}
/**
 * Behavior for entities that can contain other entities.
 *
 * Handles capacity checks, type restrictions, and container state.
 */
export declare class ContainerBehavior extends Behavior {
    static requiredTraits: "container"[];
    /**
     * Check if a container can accept an item
     * @returns true if the item can be accepted
     */
    static canAccept(container: IFEntity, item: IFEntity, world: IWorldQuery): boolean;
    /**
     * Check capacity constraints
     */
    static checkCapacity(container: IFEntity, item: IFEntity, world: IWorldQuery): boolean;
    /**
     * Get total weight of contents (not recursive - container bears the weight)
     */
    static getTotalWeight(container: IFEntity, world: IWorldQuery): number;
    /**
     * Get total volume of contents
     */
    static getTotalVolume(container: IFEntity, world: IWorldQuery): number;
    /**
     * Get remaining capacity
     */
    static getRemainingCapacity(container: IFEntity, world: IWorldQuery): {
        items?: number;
        weight?: number;
        volume?: number;
    };
    /**
     * Check if the container is transparent (can see contents when closed)
     */
    static isTransparent(container: IFEntity): boolean;
    /**
     * Check if the container is enterable by actors
     */
    static isEnterable(container: IFEntity): boolean;
    /**
     * Get allowed types for this container
     */
    static getAllowedTypes(container: IFEntity): string[] | undefined;
    /**
     * Get excluded types for this container
     */
    static getExcludedTypes(container: IFEntity): string[] | undefined;
    /**
     * Put an item in a container: when the container is open, does not already
     * hold the item, takes its type and has room for it, the item moves into
     * the container. Behaviors own mutations, so this is the one place an
     * item enters a container.
     * @param container The container to add to
     * @param item The item to add
     * @param world The world, for the checks and the move
     * @returns What happened; `success` is true only when the item moved, and a
     *   failure names its reason and leaves the item where it was
     */
    static addItem(container: IFEntity, item: IFEntity, world: IWorldPlacement): IAddItemResult;
    /**
     * Remove an item from a container
     * @param container The container to remove from
     * @param item The item to remove
     * @param world World query interface for getting current state
     * @returns Result describing what happened
     */
    static removeItem(container: IFEntity, item: IFEntity, world: IWorldQuery): IRemoveItemResult;
}
```

### traits/scenery/sceneryBehavior

```typescript
import { IFEntity } from '../../entities/if-entity.js';
/**
 * Behavior for scenery entities.
 * Handles logic related to fixed-in-place objects.
 */
export declare class SceneryBehavior {
    static readonly requiredTraits: "scenery"[];
    /**
     * Get the reason why this item can't be taken
     */
    static getUntakeableReason(entity: IFEntity): string;
    /**
     * Get the custom can't-take message if any
     */
    static getCantTakeMessage(entity: IFEntity): string | undefined;
    /**
     * Check if this scenery should be mentioned in room descriptions
     */
    static isMentioned(entity: IFEntity): boolean;
}
```

### traits/wearable/wearableBehavior

```typescript
import { IFEntity } from '../../entities/if-entity.js';
export interface IWearResult {
    success: boolean;
    alreadyWorn?: boolean;
    wornByOther?: string;
    /** The placed wearable's layer; absent for a simple one */
    layer?: number;
    wearMessage?: string;
}
export interface IRemoveResult {
    success: boolean;
    notWorn?: boolean;
    wornByOther?: string;
    blocked?: boolean;
    removeMessage?: string;
}
/**
 * Behavior for wearable entities.
 *
 * Handles the logic for wearing and removing wearable items.
 */
export declare class WearableBehavior {
    static requiredTraits: "wearable"[];
    /**
     * Check if an item can be worn by an actor
     */
    static canWear(item: IFEntity, actor: IFEntity): boolean;
    /**
     * Check if an item can be removed by an actor
     */
    static canRemove(item: IFEntity, actor: IFEntity): boolean;
    /**
     * Wear an item
     * @returns Result object describing what happened
     */
    static wear(item: IFEntity, actor: IFEntity): IWearResult;
    /**
     * Remove (take off) a worn item
     * @returns Result object describing what happened
     */
    static remove(item: IFEntity, actor: IFEntity): IRemoveResult;
    /**
     * Check if item is currently worn
     */
    static isWorn(item: IFEntity): boolean;
    /**
     * Check who is wearing the item
     */
    static getWearer(item: IFEntity): string | undefined;
    /**
     * Get the layer for sorting — undefined for a simple (unplaced) wearable
     */
    static getLayer(item: IFEntity): number | undefined;
}
```

### traits/readable/readableBehavior

```typescript
import { IFEntity } from '../../entities/if-entity.js';
import { type ISemanticEvent } from '@sharpee/core';
/**
 * Behavior for readable entities.
 * Handles all logic related to reading text, turning pages, etc.
 */
export declare class ReadableBehavior {
    static readonly requiredTraits: "readable"[];
    /**
     * Get the current readable text
     */
    static getText(entity: IFEntity): string;
    /**
     * Mark entity as read
     */
    static markAsRead(entity: IFEntity): ISemanticEvent[];
    /**
     * Check if entity can be read with given ability
     */
    static canRead(entity: IFEntity, ability?: string): boolean;
    /**
     * Turn to a specific page
     */
    static turnToPage(entity: IFEntity, page: number): ISemanticEvent[];
    /**
     * Turn to next page
     */
    static nextPage(entity: IFEntity): ISemanticEvent[];
    /**
     * Turn to previous page
     */
    static previousPage(entity: IFEntity): ISemanticEvent[];
    /**
     * Get a preview of the text
     */
    static getPreview(entity: IFEntity): string;
    /**
     * Read the entity
     */
    static read(reader: IFEntity, readable: IFEntity): ISemanticEvent[];
}
```

### traits/light-source/lightSourceBehavior

```typescript
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
import type { WorldModel } from '../../world/WorldModel.js';
/**
 * Behavior for light source entities.
 *
 * Handles the logic for entities that can provide illumination.
 */
export declare class LightSourceBehavior extends Behavior {
    static requiredTraits: "lightSource"[];
    /**
     * Turn on the light source
     * @returns true if successfully lit, false if out of fuel
     */
    static light(source: IFEntity): boolean;
    /**
     * A switchable light's switch has just gone on: the light lights, if it
     * has fuel, and the answer is whether it gives light now — the fact
     * `if.event.lit` records, whatever mechanism (a switch or a flame) made it
     * so (D20, Q8). Call only after the switch has gone on.
     *
     * @param source - The light source whose switch went on
     * @param world - The world, for a powered device's power sources
     * @returns true when the light is giving light now
     */
    static switchedOn(source: IFEntity, world: WorldModel): boolean;
    /**
     * Turn off the light source
     */
    static extinguish(source: IFEntity): void;
    /**
     * Check if the light source is currently lit.
     *
     * Priority:
     * 1. Explicit isLit property (true/false)
     * 2. Switchable trait state (isOn)
     * 3. Default to lit (for inherently glowing items)
     */
    static isLit(source: IFEntity): boolean;
    /**
     * Whether the light is giving light now — the one reading of it (ADR-374
     * D10), for the room's light check and for seeing a lit lamp in the dark.
     * A switchable light that needs power and has none gives no light, whatever
     * its switch says; otherwise the light's own state (`isLit`).
     *
     * @param source - The light source
     * @param world - The world, for a powered device's power sources
     * @returns true when it is lighting its surroundings
     */
    static givesLight(source: IFEntity, world: WorldModel): boolean;
    /**
     * Get the brightness level
     */
    static getBrightness(source: IFEntity): number;
    /**
     * Get remaining fuel
     * @returns Fuel amount or undefined if unlimited
     */
    static getFuelRemaining(source: IFEntity): number | undefined;
    /**
     * Check if the light source has fuel
     */
    static hasFuel(source: IFEntity): boolean;
    /**
     * Consume fuel (typically called each turn the light is on)
     * @returns true if fuel was consumed, false if out of fuel
     */
    static consumeFuel(source: IFEntity, amount?: number): boolean;
    /**
     * Refuel the light source
     * @param amount Amount to add, or fill to max if not specified
     */
    static refuel(source: IFEntity, amount?: number): void;
    /**
     * Get fuel percentage remaining
     * @returns 0-100, or undefined if unlimited fuel
     */
    static getFuelPercentage(source: IFEntity): number | undefined;
}
```

### traits/climbable/climbableBehavior

```typescript
/**
 * Behavior functions for climbable objects
 */
import { IFEntity } from '../../entities/if-entity.js';
/**
 * Result of attempting to climb
 */
export interface IClimbResult {
    success: boolean;
    blocked?: boolean;
    blockedReason?: string;
    direction?: 'up' | 'down' | 'both';
    successMessage?: string;
}
/**
 * Behavior functions for climbable objects
 */
export declare class ClimbableBehavior {
    /**
     * Check if an entity is climbable
     */
    static isClimbable(entity: IFEntity): boolean;
    /**
     * Attempt to climb an object
     */
    static climb(entity: IFEntity): IClimbResult;
    /**
     * Get climb direction for an object
     */
    static getDirection(entity: IFEntity): 'up' | 'down' | 'both' | undefined;
}
```

### traits/openable/openableBehavior

```typescript
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
/**
 * Result of an open operation
 */
export interface IOpenResult {
    success: boolean;
    alreadyOpen?: boolean;
    stateChanged?: boolean;
    openMessage?: string;
    openSound?: string;
    revealsContents?: boolean;
}
/**
 * Result of a close operation
 */
export interface ICloseResult {
    success: boolean;
    alreadyClosed?: boolean;
    cantClose?: boolean;
    stateChanged?: boolean;
    closeMessage?: string;
    closeSound?: string;
}
/**
 * Behavior for openable entities.
 *
 * Handles the logic for opening and closing entities.
 */
export declare class OpenableBehavior extends Behavior {
    static requiredTraits: "openable"[];
    /**
     * Check if an entity can be opened
     */
    static canOpen(entity: IFEntity): boolean;
    /**
     * Check if an entity can be closed
     */
    static canClose(entity: IFEntity): boolean;
    /**
     * Open the entity
     * @returns Result describing what happened
     */
    static open(entity: IFEntity): IOpenResult;
    /**
     * Close the entity
     * @returns Result describing what happened
     */
    static close(entity: IFEntity): ICloseResult;
    /**
     * Toggle open/closed state
     * @returns Result from either open or close
     */
    static toggle(entity: IFEntity): IOpenResult | ICloseResult;
    /**
     * Check if entity is currently open
     */
    static isOpen(entity: IFEntity): boolean;
    /**
     * Check if opening reveals contents
     */
    static revealsContents(entity: IFEntity): boolean;
}
```

### traits/lockable/lockableBehavior

```typescript
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
import { type EntityId } from '@sharpee/core';
/**
 * Result of a lock operation
 */
export interface ILockResult {
    success: boolean;
    alreadyLocked?: boolean;
    notClosed?: boolean;
    noKey?: boolean;
    wrongKey?: boolean;
    stateChanged?: boolean;
    lockMessage?: string;
    lockSound?: string;
}
/**
 * Result of an unlock operation
 */
export interface IUnlockResult {
    success: boolean;
    alreadyUnlocked?: boolean;
    noKey?: boolean;
    wrongKey?: boolean;
    stateChanged?: boolean;
    unlockMessage?: string;
    unlockSound?: string;
}
/**
 * Behavior for lockable entities.
 *
 * Handles the logic for locking and unlocking entities.
 * Requires LOCKABLE trait, OPENABLE is optional.
 */
export declare class LockableBehavior extends Behavior {
    static requiredTraits: "lockable"[];
    /**
     * Check if a key can unlock this entity
     */
    static canUnlockWith(entity: IFEntity, keyId: EntityId): boolean;
    /**
     * Check if a key can lock this entity (usually same as unlock)
     */
    static canLockWith(entity: IFEntity, keyId: EntityId): boolean;
    /**
     * Check if this entity requires a key to unlock
     */
    static requiresKey(entity: IFEntity): boolean;
    /**
     * Check if an entity can be locked
     */
    static canLock(entity: IFEntity): boolean;
    /**
     * Check if an entity can be unlocked
     */
    static canUnlock(entity: IFEntity): boolean;
    /**
     * Lock the entity
     * @returns Result describing what happened
     */
    static lock(entity: IFEntity, keyEntity?: IFEntity): ILockResult;
    /**
     * Unlock the entity with a key
     * @returns Result describing what happened
     */
    static unlock(entity: IFEntity, keyEntity?: IFEntity): IUnlockResult;
    /**
     * Force unlock without a key (for admin/debug)
     */
    static forceUnlock(entity: IFEntity): void;
    /**
     * Check if entity is currently locked
     */
    static isLocked(entity: IFEntity): boolean;
    /**
     * Handle auto-lock when closing
     */
    static handleClose(entity: IFEntity): ILockResult | null;
    /**
     * Check if we can open this entity (not locked)
     */
    static canOpen(entity: IFEntity): boolean;
    /**
     * Get the locked message
     */
    static getLockedMessage(entity: IFEntity): string | undefined;
}
```

### traits/weapon/weaponBehavior

```typescript
/**
 * Behavior for weapon entities
 */
import { type SeededRandom } from '@sharpee/core';
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
/**
 * Result of a weapon damage calculation
 */
export interface IWeaponDamageResult {
    damage: number;
    weaponType: string;
    criticalHit?: boolean;
    weaponBroke?: boolean;
}
/**
 * Behavior for weapon entities.
 *
 * Handles damage calculation and weapon durability.
 */
export declare class WeaponBehavior extends Behavior {
    static requiredTraits: "weapon"[];
    /**
     * Calculate damage for a weapon.
     *
     * @param weapon the entity carrying a WeaponTrait
     * @param rng the caller's seeded RNG stream (ADR-231 D6: injected as a
     *        parameter — world-model stays engine-free; stdlib actions pass
     *        `context.random`). Draws: one damage roll, one crit check.
     * @throws if the entity has no WeaponTrait
     */
    static calculateDamage(weapon: IFEntity, rng: SeededRandom): IWeaponDamageResult;
    /**
     * Check if a weapon can damage a specific target type
     */
    static canDamage(weapon: IFEntity, targetType?: string): boolean;
    /**
     * Get weapon type
     */
    static getWeaponType(weapon: IFEntity): string;
    /**
     * Check if weapon requires two hands
     */
    static isTwoHanded(weapon: IFEntity): boolean;
    /**
     * Repair weapon (restore durability)
     */
    static repair(weapon: IFEntity): boolean;
    /**
     * Check if weapon is broken
     */
    static isBroken(weapon: IFEntity): boolean;
}
```

### traits/breakable/breakableBehavior

```typescript
/**
 * Behavior for breakable entities
 */
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
import { WorldModel } from '../../world/WorldModel.js';
import { type EntityId } from '@sharpee/core';
/**
 * Result of breaking an entity
 */
export interface IBreakResult {
    success: boolean;
    alreadyBroken?: boolean;
    debrisCreated?: EntityId[];
    itemRemoved?: boolean;
    message?: string;
    sound?: string;
}
/**
 * Behavior for breakable entities.
 *
 * Handles breaking entities and creating debris.
 * This is a world-aware behavior because it needs to create/remove entities.
 */
export declare class BreakableBehavior extends Behavior {
    static requiredTraits: "breakable"[];
    /**
     * Check if an entity can be broken
     */
    static canBreak(entity: IFEntity): boolean;
    /**
     * Break the entity
     * @param entity The entity to break
     * @param world The world model (needed to create debris and remove entity)
     * @returns Result describing what happened
     */
    static break(entity: IFEntity, world: WorldModel): IBreakResult;
    /**
     * Whether a fall or a throw breaks the entity (ADR-373 D4): breakable,
     * declared fragile, and not already broken.
     * @param entity The entity to test
     * @returns true when dropping it on a floor or throwing it would break it
     */
    static isFragile(entity: IFEntity): boolean;
    /**
     * Check if entity is broken
     */
    static isBroken(entity: IFEntity): boolean;
}
```

### traits/destructible/destructibleBehavior

```typescript
/**
 * Behavior for destructible entities
 */
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
import { WorldModel } from '../../world/WorldModel.js';
import { type EntityId } from '@sharpee/core';
/**
 * Result of damaging a destructible entity
 */
export interface IDamageResult {
    success: boolean;
    damage: number;
    destroyed: boolean;
    remainingHitPoints: number;
    requiresWeapon?: boolean;
    wrongWeaponType?: boolean;
    invulnerable?: boolean;
    transformedTo?: EntityId;
    exitRevealed?: string;
    message?: string;
}
/**
 * Behavior for destructible entities.
 *
 * Handles multi-hit destruction with hit points and armor.
 * This is a world-aware behavior because it may transform entities or reveal exits.
 */
export declare class DestructibleBehavior extends Behavior {
    static requiredTraits: "destructible"[];
    /**
     * Check if an entity can be damaged
     */
    static canDamage(entity: IFEntity, weaponType?: string): boolean;
    /**
     * Damage the entity
     * @param entity The entity to damage
     * @param damage Base damage amount
     * @param weaponType Type of weapon used (if any)
     * @param world The world model (needed for transformations)
     * @returns Result describing what happened
     */
    static damage(entity: IFEntity, damage: number, weaponType: string | undefined, world: WorldModel): IDamageResult;
    /**
     * Check if entity is destroyed
     */
    static isDestroyed(entity: IFEntity): boolean;
    /**
     * Get remaining hit points
     */
    static getHitPoints(entity: IFEntity): number;
    /**
     * Repair entity (restore hit points)
     */
    static repair(entity: IFEntity): boolean;
}
```

### traits/combatant/combatantBehavior

```typescript
/**
 * Behavior for combatant entities.
 *
 * Combat orchestration — armor reduction, inventory-drop on death, combat messages —
 * over the entity's combat *stats* (`CombatantTrait`). Health itself lives on the
 * required {@link HealthTrait}; all health reads/writes route through
 * {@link HealthBehavior} (ADR-226 / ADR-223 child A). A combatant is guaranteed a
 * `HealthTrait` by the load-time AC-7 check.
 *
 * Public interface: `canAttack` / `attack` / `heal` / `resurrect` / `isAlive` /
 * `getHealth` / `getHealthPercentage` / `isHostile` / `setHostile`.
 * Owner context: `@sharpee/world-model` — combat (requires the HEALTH layer).
 */
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
import { WorldModel } from '../../world/WorldModel.js';
import { type EntityId } from '@sharpee/core';
/**
 * Result of a combat attack
 */
export interface ICombatResult {
    success: boolean;
    damage: number;
    killed: boolean;
    remainingHealth: number;
    droppedItems?: EntityId[];
    retaliated?: boolean;
    message?: string;
    deathMessage?: string;
}
export declare class CombatBehavior extends Behavior {
    static requiredTraits: ("combatant" | "health")[];
    /**
     * Check if a combatant can be attacked (present, and alive per its health).
     */
    static canAttack(entity: IFEntity): boolean;
    /**
     * Attack a combatant.
     * @param entity The combatant to attack
     * @param damage Base damage amount (pre-armor)
     * @param world The world model (needed for dropping inventory)
     * @returns Result describing what happened
     */
    static attack(entity: IFEntity, damage: number, world: WorldModel): ICombatResult;
    /**
     * Heal a combatant. Returns the amount actually healed.
     */
    static heal(entity: IFEntity, amount: number): number;
    /**
     * Resurrect a dead combatant — clears the terminal state and restores full health.
     * @returns true if a dead combatant was resurrected, false if it was already alive
     */
    static resurrect(entity: IFEntity): boolean;
    /**
     * Check if combatant is alive (via its health). Non-combatants are alive by default.
     */
    static isAlive(entity: IFEntity): boolean;
    /**
     * Get current health.
     */
    static getHealth(entity: IFEntity): number;
    /**
     * Get health percentage.
     */
    static getHealthPercentage(entity: IFEntity): number;
    /**
     * Check if combatant is hostile.
     */
    static isHostile(entity: IFEntity): boolean;
    /**
     * Set hostility.
     */
    static setHostile(entity: IFEntity, hostile: boolean): void;
}
```

### behaviors/attack

```typescript
/**
 * Attack behavior coordinator
 *
 * Coordinates the various combat behaviors to handle attacks
 */
import { IFEntity } from '../entities/if-entity.js';
import { WorldModel } from '../world/WorldModel.js';
import { type EntityId, type SeededRandom } from '@sharpee/core';
/**
 * Why an unsuccessful attack had no effect. A reason CODE for the language
 * layer (stdlib maps each to a message ID) — world-model never emits English
 * (platform-issue-sweep Phase 3c, David's 2026-07-20 ruling).
 */
export type AttackIneffectiveReason = 'requires_weapon' | 'wrong_weapon_type' | 'invulnerable' | 'no_effect';
/**
 * Combined result of an attack
 */
export interface IAttackResult {
    success: boolean;
    type: 'broke' | 'damaged' | 'destroyed' | 'killed' | 'hit' | 'ineffective';
    damage?: number;
    remainingHitPoints?: number;
    targetDestroyed?: boolean;
    targetKilled?: boolean;
    itemsDropped?: EntityId[];
    debrisCreated?: EntityId[];
    exitRevealed?: string;
    transformedTo?: EntityId;
    weaponBroke?: boolean;
    /** Set on failure (`success: false`): the reason code, never prose. */
    reason?: AttackIneffectiveReason;
    /**
     * AUTHOR-provided prose passed through verbatim from trait fields
     * (breakable message, destructible damage/destroy messages, combatant
     * hit/death messages). Never platform-written English — failure paths
     * carry `reason` instead.
     */
    message?: string;
}
/**
 * Attack behavior coordinator.
 *
 * This behavior coordinates attacks using weapon, breakable, destructible, and combat behaviors.
 * It determines which behavior to use based on the target's traits.
 */
export declare class AttackBehavior {
    /**
     * Perform an attack
     * @param target The entity being attacked
     * @param weapon Optional weapon being used
     * @param world The world model
     * @param rng The caller's seeded RNG stream, threaded to
     *        WeaponBehavior.calculateDamage (ADR-231 D6 — world-model stays
     *        engine-free; stdlib's attacking action passes `context.random`)
     * @returns Combined attack result
     */
    static attack(target: IFEntity, weapon: IFEntity | undefined, world: WorldModel, rng: SeededRandom): IAttackResult;
    /**
     * Check if a target can be attacked
     */
    static canAttack(target: IFEntity, weapon?: IFEntity): boolean;
    /**
     * Infer the best weapon from inventory
     * @param inventory Array of entities in player's inventory
     * @returns The best weapon found, or undefined
     */
    static inferWeapon(inventory: IFEntity[]): IFEntity | undefined;
}
```

### traits/health/healthBehavior

```typescript
/**
 * Behavior for the HEALTH layer (ADR-226).
 *
 * All derivation and mutation over {@link HealthTrait} data. Consumers call these
 * static methods rather than reading the trait's fields through getters, so the
 * model survives `loadJSON()` (the `npc-service` `canAct`-getter footgun this layer
 * removes). Consciousness is purely derived from `health` — there is no stored
 * knocked-out flag, no `knockOut`/`wakeUp`, and no recovery timer (ADR-226 §1 F1).
 *
 * Public interface: `isAlive` / `isConscious` / `canAct` (pure derivation) and
 * `takeDamage` / `heal` / `kill` (mutation). All operate on a `HealthTrait` directly;
 * callers first confirm the entity has one (an entity with no `HealthTrait` is alive
 * and conscious by default — ADR-226 §3 opt-in rule — a check owned by the caller).
 * Owner context: `@sharpee/world-model` — HEALTH layer (ADR-223 child A).
 */
import { Behavior } from '../../behaviors/behavior.js';
import { HealthTrait } from './healthTrait.js';
export declare class HealthBehavior extends Behavior {
    static requiredTraits: "health"[];
    /**
     * Whether the entity is alive: not terminally dead and above zero health.
     * @param t the entity's health trait
     */
    static isAlive(t: HealthTrait): boolean;
    /**
     * Whether the entity is conscious: alive, not asleep, and above the
     * unconsciousness threshold. Consciousness is derived from `health` alone.
     * @param t the entity's health trait
     */
    static isConscious(t: HealthTrait): boolean;
    /**
     * Whether the entity can take a turn / act. Alias of {@link isConscious} — the
     * turn loop's eligibility predicate (replaces `NpcTrait.canAct`).
     * @param t the entity's health trait
     */
    static canAct(t: HealthTrait): boolean;
    /**
     * Apply damage to health. Armor is the caller's concern (a `CombatantTrait` stat),
     * so `amount` is already post-armor. On reaching zero health the entity dies with
     * the given `cause`.
     * @param t the entity's health trait
     * @param amount post-armor damage; negatives are treated as zero
     * @param cause cause recorded if this blow is lethal (default 'damage')
     * @returns `true` iff the entity is now dead
     */
    static takeDamage(t: HealthTrait, amount: number, cause?: string): boolean;
    /**
     * Restore health, clamped to `maxHealth`. Healing back above the unconsciousness
     * threshold *is* regaining consciousness (no separate wake step). The dead do not
     * heal — resurrection is a deliberate separate act, not `heal`.
     * @param t the entity's health trait
     * @param amount healing; negatives are treated as zero
     * @returns the actual amount healed
     */
    static heal(t: HealthTrait, amount: number): number;
    /**
     * Kill the entity: set the terminal `dead` flag and its `cause`, leaving `health`
     * untouched. This is death's single writer — non-damage deaths (grue/fall/drown,
     * ADR-224 `killPlayer`) call it directly; `takeDamage` calls it on a lethal blow.
     * Death is distinct from `health === 0` (an entity can be dead at full health).
     * @param t the entity's health trait
     * @param cause the cause of death (e.g. 'grue', 'fall', 'combat')
     */
    static kill(t: HealthTrait, cause: string): void;
}
```

### constants/action-failures

```typescript
/**
 * Action failure reasons for the IF system.
 *
 * These are semantic codes used by behaviors to indicate why an action failed.
 * The language layer maps these to appropriate messages.
 */
export declare const ActionFailureReason: {
    readonly NOT_VISIBLE: 'not_visible';
    readonly NOT_REACHABLE: 'not_reachable';
    readonly NOT_IN_SCOPE: 'not_in_scope';
    readonly FIXED_IN_PLACE: 'fixed_in_place';
    readonly ALREADY_OPEN: 'already_open';
    readonly ALREADY_CLOSED: 'already_closed';
    readonly NOT_OPENABLE: 'not_openable';
    readonly LOCKED: 'locked';
    readonly NOT_LOCKABLE: 'not_lockable';
    readonly ALREADY_LOCKED: 'already_locked';
    readonly ALREADY_UNLOCKED: 'already_unlocked';
    readonly CONTAINER_FULL: 'container_full';
    readonly CONTAINER_CLOSED: 'container_closed';
    readonly NOT_A_CONTAINER: 'not_a_container';
    readonly NOT_A_SUPPORTER: 'not_a_supporter';
    readonly ALREADY_IN_CONTAINER: 'already_in_container';
    readonly NOT_WEARABLE: 'not_wearable';
    readonly ALREADY_WEARING: 'already_wearing';
    readonly NOT_WEARING: 'not_wearing';
    readonly WORN_BY_OTHER: 'worn_by_other';
    readonly TOO_HEAVY: 'too_heavy';
    readonly CARRYING_TOO_MUCH: 'carrying_too_much';
    readonly WRONG_KEY: 'wrong_key';
    readonly NO_KEY_SPECIFIED: 'no_key_specified';
    readonly NOT_A_KEY: 'not_a_key';
    readonly ALREADY_ON: 'already_on';
    readonly ALREADY_OFF: 'already_off';
    readonly NOT_SWITCHABLE: 'not_switchable';
    readonly NO_POWER: 'no_power';
    readonly NO_EXIT_THAT_WAY: 'no_exit_that_way';
    readonly CANT_GO_THAT_WAY: 'cant_go_that_way';
    readonly DOOR_CLOSED: 'door_closed';
    readonly DOOR_LOCKED: 'door_locked';
    readonly CANT_DO_THAT: 'cant_do_that';
    readonly NOT_IMPLEMENTED: 'not_implemented';
    readonly INVALID_TARGET: 'invalid_target';
    readonly NOTHING_HAPPENS: 'nothing_happens';
    readonly ACTOR_CANT_SEE: 'actor_cant_see';
    readonly ACTOR_CANT_REACH: 'actor_cant_reach';
    readonly ACTOR_BUSY: 'actor_busy';
    readonly NOT_EDIBLE: 'not_edible';
    readonly NOTHING_LEFT: 'nothing_left';
    readonly NOT_READABLE: 'not_readable';
    readonly NOTHING_WRITTEN: 'nothing_written';
};
export type ActionFailureReasonType = typeof ActionFailureReason[keyof typeof ActionFailureReason];
```

### constants/directions

```typescript
/**
 * Language-agnostic direction constants for Interactive Fiction
 *
 * These constants represent spatial relationships, not English words.
 * The parser owns the mapping from English words to these constants.
 */
export declare const Direction: {
    readonly NORTH: 'NORTH';
    readonly SOUTH: 'SOUTH';
    readonly EAST: 'EAST';
    readonly WEST: 'WEST';
    readonly NORTHEAST: 'NORTHEAST';
    readonly NORTHWEST: 'NORTHWEST';
    readonly SOUTHEAST: 'SOUTHEAST';
    readonly SOUTHWEST: 'SOUTHWEST';
    readonly UP: 'UP';
    readonly DOWN: 'DOWN';
    readonly IN: 'IN';
    readonly OUT: 'OUT';
};
export type DirectionType = typeof Direction[keyof typeof Direction];
/**
 * Map of opposite directions using constants
 */
export declare const DirectionOpposites: Record<DirectionType, DirectionType>;
/**
 * Get the opposite direction
 */
export declare function getOppositeDirection(direction: DirectionType): DirectionType;
/**
 * Check if a value is a valid Direction constant
 */
export declare function isDirection(value: unknown): value is DirectionType;
/**
 * The key of a passage: an exit reached by its own command words rather than
 * a compass word (ADR-378 D1). `passage:` followed by the passage's first
 * form, words hyphenated (`passage:climb-the-rope`). A passage has no
 * opposite, so no reverse exit is ever inferred for one.
 */
export type PassageKey = `passage:${string}`;
/**
 * What a room's exits are keyed by (ADR-378 D1a): a compass direction or a
 * passage. Every reader of exits takes this, not `DirectionType`.
 */
export type ExitKey = DirectionType | PassageKey;
/** The prefix every passage key carries. */
export declare const PASSAGE_KEY_PREFIX = "passage:";
/**
 * Check if a value is a passage key
 */
export declare function isPassageKey(value: unknown): value is PassageKey;
/**
 * Build a passage key from a passage's first form.
 *
 * @param words - The form's words, as the author wrote them
 * @returns `passage:<words-hyphenated>`, lower-cased
 */
export declare function passageKey(words: readonly string[]): PassageKey;
```

### commands/parsed-command

```typescript
/**
 * Command types for the parsing phase
 * These types represent the syntactic structure of commands
 * without any world knowledge or entity resolution
 */
export interface IParsedObjectReference {
    /** Original text from input */
    text: string;
    /** Optional modifiers (adjectives, etc.) */
    modifiers?: string[];
}
export interface IParsedCommandV1 {
    /** Raw input text */
    rawInput: string;
    /** Identified action verb */
    action: string;
    /** Direct object if present */
    directObject?: IParsedObjectReference;
    /** Indirect object if present */
    indirectObject?: IParsedObjectReference;
    /** Preposition if present */
    preposition?: string;
    /** Additional parsed elements */
    extras?: Record<string, any>;
}
/**
 * Parts of speech classification
 */
export declare enum PartOfSpeech {
    VERB = "VERB",
    NOUN = "NOUN",
    ADJECTIVE = "ADJECTIVE",
    ARTICLE = "ARTICLE",
    PREPOSITION = "PREPOSITION",
    PRONOUN = "PRONOUN",
    DETERMINER = "DETERMINER",
    CONJUNCTION = "CONJUNCTION",
    UNKNOWN = "UNKNOWN"
}
/**
 * Token candidate from vocabulary
 */
export interface ITokenCandidate {
    /** Vocabulary ID */
    id: string;
    /** Type in vocabulary (verb, noun, etc.) */
    type: string;
    /** Confidence score */
    confidence: number;
}
/**
 * Individual token with full information
 */
export interface IToken {
    /** Original word as typed */
    word: string;
    /** Normalized form (lowercase, etc.) */
    normalized: string;
    /** Character position in original input */
    position: number;
    /** Length of the token */
    length: number;
    /** Possible parts of speech */
    partOfSpeech: PartOfSpeech[];
    /** Vocabulary candidates for this token */
    candidates: ITokenCandidate[];
}
/**
 * Verb phrase structure
 */
export interface IVerbPhrase {
    /** Indices into token array */
    tokens: number[];
    /** Original text (e.g., "look at") */
    text: string;
    /** Main verb */
    head: string;
    /** Verb particles ("at" in "look at") */
    particles?: string[];
}
/**
 * Noun phrase structure with all information preserved
 */
export interface INounPhrase {
    /** Indices into token array */
    tokens: number[];
    /**
     * The content words, without the leading articles and determiners the
     * parser split off ("small red ball" for "the small red ball"; ADR-385 D2).
     * Empty for a bare all-phrase ("take all").
     */
    text: string;
    /** Head noun: the last content word ("ball") */
    head: string;
    /** The content words before the head ("small", "red") */
    modifiers: string[];
    /** The leading articles the parser split off ("the", "a", "an"), normalized */
    articles: string[];
    /**
     * The leading determiners the parser split off ("my", "some", "all"),
     * normalized; for an all-phrase the all word comes first ("everything").
     */
    determiners: string[];
    /**
     * A determiner marked the phrase as the actor's own ("my"): resolution
     * prefers what the actor carries or wears when something there matches
     * (ADR-385 D2).
     */
    ownedByActor?: boolean;
    /**
     * The entity ids a constrained grammar slot admitted at parse time
     * (ADR-385 D4). The validator resolves such a phrase only among its own
     * candidates that are also here; the set narrows and never adds. Absent
     * for a phrase from an unconstrained slot. A list item carries its own.
     */
    scope?: import('@sharpee/core').EntityId[];
    /** True if this represents "all" (e.g., "take all") */
    isAll?: boolean;
    /** True if this is a list of objects (e.g., "take knife and lamp") */
    isList?: boolean;
    /** Individual items when isList is true */
    items?: INounPhrase[];
    /** Pre-resolved entity ID (e.g., when "it" was resolved during parsing) */
    entityId?: string;
    /** True if this noun phrase was a pronoun (e.g., "it", "them") */
    wasPronoun?: boolean;
    /**
     * The matched rule's slot this phrase filled (`item`, `peg`), so a reader
     * can bind it by name whichever seat it sits in. Absent when the phrase
     * came from no named slot.
     */
    slot?: string;
}
/**
 * Preposition phrase structure
 */
export interface IPrepPhrase {
    /** Indices into token array */
    tokens: number[];
    /** Preposition text */
    text: string;
}
/**
 * Result of parsing phase - rich structure with all information preserved
 */
export interface IParsedCommand {
    /** Raw input text exactly as typed */
    rawInput: string;
    /** All tokens with position and classification */
    tokens: IToken[];
    /** Structured command components */
    structure: {
        /** Verb phrase */
        verb: IVerbPhrase;
        /** Direct object noun phrase */
        directObject?: INounPhrase;
        /** Preposition phrase */
        preposition?: IPrepPhrase;
        /** Indirect object noun phrase */
        indirectObject?: INounPhrase;
    };
    /** Which grammar pattern matched (e.g., "VERB_NOUN_PREP_NOUN") */
    pattern: string;
    /** Identified action (for compatibility) */
    action: string;
    /** Additional parsed elements */
    extras?: Record<string, any>;
    /** Raw text slot values (for patterns with .text() slots or :slot... syntax) */
    textSlots?: Map<string, string>;
    /** Excluded noun phrases for "all but X" patterns */
    excluded?: INounPhrase[];
    /** Instrument noun phrase for "with/through/using" clauses */
    instrument?: INounPhrase;
    /**
     * Conversation topic for ".topic()" slots (ADR-231 D4)
     * The parser fills `text` (verbatim, articles preserved, for rendering and
     * quoted-row matching) and `phrase` (the same words with their leading
     * articles and determiners split off, ADR-385 D2, for the validator's
     * entity-first attempt) — it never resolves entities. `entity` exists for
     * shape parity with IValidatedCommand.topic and is populated by the
     * validator, never here.
     */
    topic?: {
        /** Verbatim topic text as typed */
        text: string;
        /** The topic as a noun phrase: content words, articles and determiners split once */
        phrase: INounPhrase;
        /** Never set by the parser; see IValidatedCommand.topic */
        entity?: import('@sharpee/core').EntityId;
    };
    /** Typed slot values for non-entity slots (number, ordinal, direction, etc.) */
    typedSlots?: Map<string, import('@sharpee/if-domain').TypedSlotValue>;
    /** Vocabulary slot matches (from .fromVocabulary() patterns) */
    vocabularySlots?: Map<string, import('@sharpee/if-domain').GrammarVocabularyMatch>;
    /** Matched manner adverb (from .manner() patterns) - feeds intention.manner */
    manner?: string;
}
/**
 * Parse error codes
 *
 * Error hierarchy (most specific to least):
 * - NO_VERB: Empty or no verb detected
 * - UNKNOWN_VERB: First word isn't a known verb
 * - MISSING_OBJECT: Verb needs a direct object
 * - MISSING_INDIRECT: Verb needs an indirect object (where/what)
 * - ENTITY_NOT_FOUND: Object name not recognized
 * - SCOPE_VIOLATION: Object exists but can't be accessed
 * - AMBIGUOUS_INPUT: Multiple valid interpretations
 * - UNKNOWN_COMMAND: Generic fallback (legacy)
 * - INVALID_SYNTAX: Generic fallback (legacy)
 */
export type ParseErrorCode = 'NO_VERB' | 'UNKNOWN_VERB' | 'MISSING_OBJECT' | 'MISSING_INDIRECT' | 'ENTITY_NOT_FOUND' | 'SCOPE_VIOLATION' | 'AMBIGUOUS_INPUT' | 'UNKNOWN_COMMAND' | 'INVALID_SYNTAX';
/**
 * The bindings a parse error's language template reads: the verb the parser
 * recognised, the content words of the phrase that named nothing, and the
 * slot the input stopped short of. Each is present only when the parser has it.
 */
export interface ParseErrorParams {
    verb?: string;
    noun?: string;
    slot?: string;
}
/**
 * Errors that can occur during parsing. The error carries no sentence: the
 * language renders `messageId` with `params` (ADR-387 D3).
 */
export interface IParseError {
    type: 'PARSE_ERROR';
    code: ParseErrorCode;
    /**
     * The language template that words this failure (e.g., 'parser.error.unknownVerb').
     * Absent when the failure has none of its own; the engine then words it by `code`.
     */
    messageId?: string;
    /** The template's bindings */
    params: ParseErrorParams;
    /** Original input */
    input: string;
    /** Character position of error (if applicable) */
    position?: number;
    /** Recognized verb (if any) */
    verb?: string;
    /** The word that failed (for ENTITY_NOT_FOUND, UNKNOWN_VERB) */
    failedWord?: string;
    /** Which slot failed (directObject, indirectObject) */
    slot?: string;
    /** The action whose grammar came closest to the input, when one did */
    action?: string;
    /** For MISSING_OBJECT and MISSING_INDIRECT: the input named nothing the action asks for */
    nothingNamed?: boolean;
    /** For SCOPE_VIOLATION: the entity the matcher found in view but the slot's base did not admit (ADR-385 D8) */
    entityId?: string;
    /** For SCOPE_VIOLATION: the base the slot required, which words the message */
    requiredScope?: 'carried' | 'touchable' | 'visible';
    /** Suggestion for correction */
    suggestion?: string;
    /** For AMBIGUOUS_INPUT: the candidates */
    candidates?: Array<{
        entityId: string;
        label: string;
    }>;
}
```

### commands/validated-command

```typescript
/**
 * Command types for the validation phase
 * These types represent fully resolved and validated commands
 * with entities and action IDs identified
 */
import type { EntityId } from '@sharpee/core';
import type { IParsedObjectReference, IParsedCommand } from './parsed-command.js';
import type { IFEntity } from '../entities/if-entity.js';
/**
 * Resolved entity reference after validation
 */
export interface IValidatedObjectReference {
    /** The resolved entity */
    entity: IFEntity;
    /** Original parsed reference */
    parsed: IParsedObjectReference;
}
/**
 * Result of validation phase - fully resolved and checked
 */
export interface IValidatedCommand {
    /** Original parsed command */
    parsed: IParsedCommand;
    /** ID of the action that will handle this command */
    actionId: string;
    /** Resolved direct object if present (a single noun; unset for a list or `all`) */
    directObject?: IValidatedObjectReference;
    /**
     * The resolved items of a list direct object (`take sword and lantern`),
     * in the order typed (ADR-385 D5). Each resolved by the single-noun path;
     * an item that named nothing or tied failed validation instead. Unset for
     * a single noun and for `all`, whose expansion stays with the action.
     */
    directObjects?: IValidatedObjectReference[];
    /** Resolved indirect object if present */
    indirectObject?: IValidatedObjectReference;
    /**
     * Resolved instrument if present (ADR-080)
     * For patterns using .instrument() to mark a slot as a tool/weapon
     * e.g., "attack troll with sword" where sword is the instrument
     */
    instrument?: IValidatedObjectReference;
    /**
     * Conversation topic if present (ADR-231 D4)
     * Entity-first resolution with text fallback: `entity` is the EntityId of
     * the single in-scope entity the topic text named (resolved quietly — no
     * disambiguation prompt, never a scope rejection); free text flows
     * through with `entity` undefined.
     */
    topic?: {
        /** Verbatim topic text as typed */
        text: string;
        /** Resolved in-scope entity, when the text named exactly one */
        entity?: EntityId;
    };
    /** Validation metadata */
    metadata?: {
        /** Time taken to validate */
        validationTime?: number;
        /** Any warnings during validation */
        warnings?: string[];
    };
}
/**
 * Errors that can occur during validation
 */
export interface IValidationError {
    type: 'VALIDATION_ERROR';
    code: 'ENTITY_NOT_FOUND' | 'ENTITY_NOT_VISIBLE' | 'ACTION_NOT_AVAILABLE' | 'PRECONDITION_FAILED' | 'AMBIGUOUS_ENTITY';
    parsed: IParsedCommand;
    details?: Record<string, any>;
}
```

### commands/command-types

```typescript
/**
 * Command processing error types and result types
 */
import type { IParseError } from './parsed-command.js';
import type { IValidationError, IValidatedCommand } from './validated-command.js';
/**
 * Errors that can occur during execution
 */
export interface IExecutionError {
    type: 'EXECUTION_ERROR';
    code: 'HANDLER_ERROR' | 'EVENT_GENERATION_FAILED' | 'STATE_CORRUPTION';
    message: string;
    validated: IValidatedCommand;
    error?: Error;
}
/**
 * Union type for all command processing errors
 */
export type CommandError = IParseError | IValidationError | IExecutionError;
/**
 * Result type for command processing phases
 */
export type CommandResult<T, E = CommandError> = {
    success: true;
    value: T;
} | {
    success: false;
    error: E;
};
```

### interfaces/parser

```typescript
/**
 * Parser interface for converting text input to parsed commands
 */
import type { IParsedCommand, IParseError, CommandResult } from '../commands/index.js';
/**
 * Parser interface - pure syntax, no world knowledge
 */
export interface IParser {
    /**
     * Parse input text into structured command
     * @param input Raw text input
     * @returns Parsed command or parse error
     */
    parse(input: string): CommandResult<IParsedCommand, IParseError>;
}
```

### traits/trait

```typescript
/**
 * Base trait types and utilities
 *
 * Traits are pure data structures with no behavior.
 * All logic belongs in behaviors.
 */
import { TraitType } from './trait-types.js';
/**
 * Base trait interface - just type identification
 */
export interface ITrait {
    readonly type: TraitType | string;
}
/**
 * Trait constructor type for registry
 */
export interface ITraitConstructor<T extends ITrait = ITrait> {
    new (data?: any): T;
    readonly type: TraitType | string;
    /** Action IDs this trait handles via capability dispatch (ADR-090) */
    readonly capabilities?: readonly string[];
    /** Action IDs this trait intercepts via interceptor hooks (ADR-118) */
    readonly interceptors?: readonly string[];
}
/**
 * Type guard to check if an object is a trait
 */
export declare function isTrait(obj: any): obj is ITrait;
/**
 * Helper type to extract trait data type from a trait class
 */
export type TraitData<T extends ITrait> = Omit<T, keyof ITrait>;
/**
 * Registry for trait constructors (optional use)
 */
export declare class TraitRegistry {
    private static traits;
    static register(trait: ITraitConstructor): void;
    static get(type: string): ITraitConstructor | undefined;
    static has(type: string): boolean;
    static clear(): void;
    static getAll(): Map<string, ITraitConstructor>;
}
```

### traits/trait-types

```typescript
/**
 * Centralized trait type definitions
 *
 * All trait types used in the world model system
 */
/**
 * Trait types as a const object for extensibility
 */
export declare const TraitType: {
    readonly IDENTITY: 'identity';
    readonly CONTAINER: 'container';
    readonly SUPPORTER: 'supporter';
    readonly ROOM: 'room';
    readonly WEARABLE: 'wearable';
    readonly EDIBLE: 'edible';
    readonly SCENERY: 'scenery';
    /** Sees in the dark (ADR-328 D5) — presence is the fact */
    readonly NIGHT_VISION: 'if.trait.night_vision';
    /** Hears through every exit and wall (ADR-401 D1); a marker with no data */
    readonly ACUTE_HEARING: 'if.trait.acute_hearing';
    /** Present in many rooms (ADR-374 D1) */
    readonly BACKDROP: 'if.trait.backdrop';
    /** Smells, and how strongly (ADR-392 D5) */
    readonly SCENT: 'if.trait.scent';
    /** Sounds, and how loud (ADR-392 D5) */
    readonly SOUNDING: 'if.trait.sounding';
    readonly OPENABLE: 'openable';
    readonly LOCKABLE: 'lockable';
    readonly CUTTABLE: 'cuttable';
    readonly DIGGABLE: 'diggable';
    readonly FLAMMABLE: 'flammable';
    readonly PURCHASABLE: 'purchasable';
    readonly SWITCHABLE: 'switchable';
    readonly READABLE: 'readable';
    readonly LIGHT_SOURCE: 'lightSource';
    readonly PULLABLE: 'pullable';
    readonly ATTACHED: 'attached';
    readonly PUSHABLE: 'pushable';
    readonly BUTTON: 'button';
    readonly MOVEABLE_SCENERY: 'moveableScenery';
    readonly DOOR: 'door';
    readonly CLIMBABLE: 'climbable';
    readonly REGION: 'region';
    readonly SCENE: 'scene';
    readonly ACTOR: 'actor';
    readonly WEAPON: 'weapon';
    readonly BREAKABLE: 'breakable';
    readonly DESTRUCTIBLE: 'destructible';
    readonly COMBATANT: 'combatant';
    readonly EQUIPPED: 'equipped';
    readonly HEALTH: 'health';
    readonly MEMORY: 'if.trait.memory';
    readonly DEADLY_ROOM: 'deadlyRoom';
    readonly NPC: 'npc';
    readonly OPEN_INVENTORY: 'openInventory';
    readonly CHARACTER_MODEL: 'characterModel';
    readonly VEHICLE: 'vehicle';
    readonly ABOARD: 'aboard';
    readonly ENTERABLE: 'enterable';
    readonly EXPANSE: 'expanse';
    readonly FLOATING: 'floating';
    readonly SIGHT: 'sight';
    readonly LANDMARK: 'landmark';
    readonly CONCEALMENT: 'if.trait.concealment';
    readonly CONCEALED_STATE: 'if.trait.concealed_state';
    readonly ACOUSTIC: 'if.trait.acoustic';
    readonly ACOUSTIC_DAMPENER: 'if.trait.acoustic_dampener';
    readonly LISTENER: 'if.trait.listener';
    readonly STORY_INFO: 'storyInfo';
};
/**
 * Type for trait type values
 */
export type TraitType = typeof TraitType[keyof typeof TraitType];
/**
 * Trait categories for organization
 */
export declare const TraitCategory: {
    readonly STANDARD: 'standard';
    readonly INTERACTIVE: 'interactive';
    readonly ADVANCED: 'advanced';
};
/**
 * Type for trait category values
 */
export type TraitCategory = typeof TraitCategory[keyof typeof TraitCategory];
/**
 * Map trait types to categories
 */
export declare const TRAIT_CATEGORIES: Record<TraitType, TraitCategory>;
/**
 * Helper to check if a trait type exists
 */
export declare function isValidTraitType(type: string): type is TraitType;
/**
 * Get trait category
 */
export declare function getTraitCategory(type: TraitType): TraitCategory;
/**
 * Get all trait types in a category
 */
export declare function getTraitsByCategory(category: TraitCategory): TraitType[];
/**
 * Get all trait types
 */
export declare function getAllTraitTypes(): TraitType[];
/**
 * Add a new trait type at runtime (for extensions)
 */
export declare function registerTraitType(name: string, value: string, category?: TraitCategory): void;
```

### traits/implementations

```typescript
/**
 * Trait implementations map
 *
 * Maps trait types to their implementation classes
 */
import { TraitType } from './trait-types.js';
import { ITrait, ITraitConstructor } from './trait.js';
import { IdentityTrait } from './identity/identityTrait.js';
import { ContainerTrait } from './container/containerTrait.js';
import { SupporterTrait } from './supporter/supporterTrait.js';
import { RoomTrait } from './room/roomTrait.js';
import { WearableTrait } from './wearable/wearableTrait.js';
import { EdibleTrait } from './edible/edibleTrait.js';
import { SceneryTrait } from './scenery/sceneryTrait.js';
import { OpenableTrait } from './openable/openableTrait.js';
import { LockableTrait } from './lockable/lockableTrait.js';
import { CuttableTrait } from './cuttable/cuttableTrait.js';
import { DiggableTrait } from './diggable/diggableTrait.js';
import { FlammableTrait } from './flammable/flammableTrait.js';
import { PurchasableTrait } from './purchasable/purchasableTrait.js';
import { SwitchableTrait } from './switchable/switchableTrait.js';
import { ReadableTrait } from './readable/readableTrait.js';
import { LightSourceTrait } from './light-source/lightSourceTrait.js';
import { DoorTrait } from './door/doorTrait.js';
import { ClimbableTrait } from './climbable/climbableTrait.js';
import { RegionTrait } from './region/regionTrait.js';
import { SceneTrait } from './scene/sceneTrait.js';
import { ActorTrait } from './actor/actorTrait.js';
import { PullableTrait } from './pullable/pullableTrait.js';
import { AttachedTrait } from './attached/attachedTrait.js';
import { PushableTrait } from './pushable/pushableTrait.js';
import { ButtonTrait } from './button/buttonTrait.js';
import { MoveableSceneryTrait } from './moveable-scenery/moveableSceneryTrait.js';
import { WeaponTrait } from './weapon/weaponTrait.js';
import { BreakableTrait } from './breakable/breakableTrait.js';
import { DestructibleTrait } from './destructible/destructibleTrait.js';
import { CombatantTrait } from './combatant/combatantTrait.js';
import { EquippedTrait } from './equipped/equippedTrait.js';
import { HealthTrait } from './health/healthTrait.js';
import { MemoryTrait } from './memory/memoryTrait.js';
import { DeadlyRoomTrait } from './deadly-room/deadlyRoomTrait.js';
import { NpcTrait } from './npc/npcTrait.js';
import { OpenInventoryTrait } from './open-inventory/openInventoryTrait.js';
import { CharacterModelTrait } from './character-model/characterModelTrait.js';
import { VehicleTrait } from './vehicle/vehicleTrait.js';
import { AboardTrait } from './vehicle/aboardTrait.js';
import { EnterableTrait } from './enterable/enterableTrait.js';
import { ExpanseTrait } from './expanse/expanseTrait.js';
import { FloatingTrait } from './expanse/floatingTrait.js';
import { SightTrait } from './expanse/sightTrait.js';
import { LandmarkTrait } from './expanse/landmarkTrait.js';
import { StoryInfoTrait } from './story-info/storyInfoTrait.js';
/**
 * Map of trait types to their constructors
 */
export declare const TRAIT_IMPLEMENTATIONS: Record<TraitType, ITraitConstructor>;
/**
 * Get trait implementation by type
 */
export declare function getTraitImplementation(type: TraitType): ITraitConstructor | undefined;
/**
 * Create trait instance by type
 */
export declare function createTrait(type: TraitType, data?: any): InstanceType<ITraitConstructor>;
/**
 * Rehydrate a serialized trait to a live instance of its implementation class
 * (platform-issue-sweep Phase 5, 2026-07-20).
 *
 * Serialization captures own enumerable fields only; prototype accessors
 * (WearableTrait.isWorn) and methods (ConcealmentTrait.supportsPosition) live
 * on the class prototype and were LOST by the old raw-JSON rehydration —
 * after save/restore/undo, any consumer of a trait getter or method saw
 * `undefined` / not-a-function (e.g. getContents' worn-item filter reads
 * `wearable.isWorn`, so a restored worn item silently escaped the filter).
 *
 * Object.create + Object.assign restores the prototype and copies exactly
 * the serialized state without running constructor logic (constructor shapes
 * vary per trait; a save of the same code version carries the complete own
 * state). Unknown types — story-defined traits — keep the raw data object,
 * as before: their classes are not registered here.
 *
 * @param traitData a serialized trait ({ type, ...own fields })
 * @returns a prototype-restored instance for known core types; the raw data
 *          object for unknown (story-defined) types
 */
export declare function rehydrateTrait(traitData: {
    type: string;
} & Record<string, unknown>): ITrait;
export { IdentityTrait, ContainerTrait, SupporterTrait, RoomTrait, WearableTrait, EdibleTrait, SceneryTrait, OpenableTrait, LockableTrait, CuttableTrait, DiggableTrait, FlammableTrait, PurchasableTrait, SwitchableTrait, ReadableTrait, LightSourceTrait, DoorTrait, RegionTrait, SceneTrait, ActorTrait, ClimbableTrait, PullableTrait, AttachedTrait, PushableTrait, ButtonTrait, MoveableSceneryTrait, WeaponTrait, BreakableTrait, DestructibleTrait, CombatantTrait, EquippedTrait, HealthTrait, MemoryTrait, DeadlyRoomTrait, NpcTrait, OpenInventoryTrait, CharacterModelTrait, VehicleTrait, AboardTrait, EnterableTrait, ExpanseTrait, FloatingTrait, SightTrait, LandmarkTrait, StoryInfoTrait };
```

### state-adjectives

```typescript
/**
 * @file State-derived adjective contributors (ADR-193).
 *
 * A registry mapping a trait type to a function that derives adjectives from an
 * entity's *live state* ("open" from `OpenableTrait.isOpen`, "locked" from
 * `LockableTrait.isLocked`). `nounPhraseFor` (stdlib) opts in to prepend these
 * onto a `NounPhrase`'s static adjectives; the Assembler renders them and agrees
 * the article over the leading one (no Assembler change — ADR-192 AC-4).
 *
 * Public interface: `registerAdjectiveContributor`, `getStateAdjectives`,
 * `AdjectiveContributor`. The set is open — stories/extensions register their own.
 *
 * Owner context: `@sharpee/world-model` — ADR-192 §6 places the trait-contributor
 * hooks here. INVARIANT: contributors return locale-neutral adjective *tokens*
 * (the English realization is the Assembler's); no article/grammar logic here.
 */
import type { IFEntity } from './entities/if-entity.js';
/** Derive adjective tokens from an entity's live state. */
export type AdjectiveContributor = (entity: IFEntity) => string[];
/**
 * Register a state-adjective contributor for a trait type (ADR-193). Idempotent
 * per trait type — the latest registration wins. Insertion order is preserved and
 * determines adjective order across traits.
 *
 * @param traitType the trait whose state contributes adjectives
 * @param fn maps an entity carrying that trait to its state adjectives
 */
export declare function registerAdjectiveContributor(traitType: string, fn: AdjectiveContributor): void;
/**
 * Collect the state-derived adjectives for an entity from every registered
 * contributor whose trait the entity carries (ADR-193).
 *
 * @param entity the entity to inspect
 * @returns the derived adjective tokens, in contributor-registration order
 */
export declare function getStateAdjectives(entity: IFEntity): string[];
```

### state-clauses

```typescript
/**
 * @file State-derived detail-clause contributors (ADR-195 S2).
 *
 * A registry mapping a trait type to a function that derives detail text from an
 * entity's *live state* ("It hums softly." from `SwitchableTrait.detailWhenOn`
 * while on; "A thin beam plays across the floor." from `LightSourceTrait`'s
 * `detailWhenLit` while lit). The examining action opts in to collect these and
 * stage them into the examined object's `{slot:detail}` channel; the Assembler's
 * slot owns the connective grammar (the sentence break) — the contribution is bare
 * content, exactly as the room-occupant slot (S1) joins presence sentences. The
 * slot mode (sentence vs clause) is the examine template's choice; the contributor
 * supplies content, not punctuation.
 *
 * NOTE the deliberate field split: `onDescription`/`litDescription` *replace* the
 * description (via IFEntity's computed `description` getter); `detailWhenOn`/
 * `detailWhenLit` *append* to it here. Reading the former would double the text.
 *
 * This mirrors the ADR-193 state-adjective registry (`state-adjectives.ts`): same
 * open-set, trait-keyed, register-your-own shape — adjectives are single-word and
 * pre-noun, clauses are multi-word and post-noun. The two are siblings, not rivals.
 *
 * Public interface: `registerClauseContributor`, `getStateClauses`,
 * `ClauseContributor`. The set is open — stories/extensions register their own.
 *
 * Owner context: `@sharpee/world-model`. INVARIANT: a contributor returns the
 * clause *content* an author supplied (e.g. the trait's `onDescription`); it adds
 * no punctuation or connective — that is the slot's authority in the Assembler.
 */
import type { IFEntity } from './entities/if-entity.js';
/** Derive post-noun detail-clause fragments from an entity's live state. */
export type ClauseContributor = (entity: IFEntity) => string[];
/**
 * Register a detail-clause contributor for a trait type (ADR-195 S2). Idempotent
 * per trait type — the latest registration wins. Insertion order is preserved and
 * determines clause order across traits (the slot's `(order, insertion)` tie-break
 * sees them in this order).
 *
 * @param traitType the trait whose state contributes detail clauses
 * @param fn maps an entity carrying that trait to its state clauses
 */
export declare function registerClauseContributor(traitType: string, fn: ClauseContributor): void;
/**
 * Collect the state-derived detail clauses for an entity from every registered
 * contributor whose trait the entity carries (ADR-195 S2).
 *
 * @param entity the entity to inspect
 * @returns the derived clause fragments, in contributor-registration order
 */
export declare function getStateClauses(entity: IFEntity): string[];
```

### location-heading-registry

```typescript
/**
 * @file Registered location-heading arms (ADR-349 D16 contract 2).
 *
 * A `room name` block's arms are predicates plus prose. The predicate is a
 * closure only the runtime that loaded the story can evaluate, so it is
 * registered here per entity rather than stored on the entity: `IFEntity.toJSON`
 * spreads every trait (`entities/if-entity.ts:433`) and `JSON.stringify` drops
 * function-valued fields, while the trait rehydrator restores prototypes for
 * registered core types and cannot reconstruct a per-instance closure. Arms on a
 * trait would therefore come back from a save with every condition gone, leaving
 * the first arm winning permanently — a serialization failure that reads as a
 * story bug.
 *
 * Public interface: `registerLocationName`, `clearLocationNames` (loader and test
 * lifecycle), `lookupLocationName` (the projection's read side), `LocationNameArm`.
 *
 * Owner context: `@sharpee/world-model` — the projection in
 * `world/LocationHeadingBehavior.ts` is its one consumer. Modeled on the shape
 * `state-clauses.ts` and stdlib's snippet-gate registry already use: Map-based,
 * keyed, idempotent last-wins.
 *
 * LIFECYCLE CONTRACT: nothing here is serialized — an arm is a live closure and
 * never touches a save file. The loader re-registers on every story load, so a
 * fresh process's load rebuilds the registry and an in-game RESTORE reuses the
 * registrations already in place. A story switch inside one process clears first.
 */
/**
 * One arm of an entity's `room name` block: the prose, and the condition it
 * renders under. A thunk, not a world-taking predicate — the registering runtime
 * closes over its own world access and condition evaluator, so this package
 * never learns what a story-language condition is.
 */
export interface LocationNameArm {
    /** Absent on the unconditional fallback arm, which always holds. */
    readonly holds?: () => boolean;
    /** The arm's resolved prose, pre-decoration. */
    readonly text: string;
}
/**
 * Register (or replace) one entity's location-heading arms. Idempotent — the
 * latest registration wins, so a loader re-registering on a fresh load replaces
 * rather than stacking.
 *
 * @param entityId the room, enclosure, or region the arms belong to
 * @param entityArms the arms in declaration order; the first whose condition
 *   holds is the one that renders
 */
export declare function registerLocationName(entityId: string, entityArms: ReadonlyArray<LocationNameArm>): void;
/**
 * The projection's read side: one entity's registered arms, if any.
 *
 * @param entityId the entity being resolved
 * @returns the arms, or undefined when the entity declared no `room name`
 *   (the common case — most entities have none)
 */
export declare function lookupLocationName(entityId: string): ReadonlyArray<LocationNameArm> | undefined;
/**
 * Drop every registration. Called on a story switch inside one process, and
 * between tests; never on an in-game RESTORE, which reuses what is registered.
 */
export declare function clearLocationNames(): void;
```

### traits/identity/identityTrait

```typescript
import { type SnippetMap } from '@sharpee/if-domain';
import { ITrait } from '../trait.js';
/**
 * Identity trait provides basic naming and description for entities.
 * This is one of the most fundamental traits in IF.
 *
 * This is a pure data structure - all validation and logic
 * should be handled by IdentityBehavior.
 */
export declare class IdentityTrait implements ITrait {
    static readonly type: "identity";
    readonly type: "identity";
    /** Primary name of the entity */
    name: string;
    /** Full description shown when examining */
    description: string;
    /**
     * Message ID for localized name (ADR-107).
     * If set, the language layer resolves this ID to the actual name text.
     * Takes precedence over literal `name` if both are set.
     */
    nameId?: string;
    /**
     * Message ID for localized description (ADR-107).
     * If set, the language layer resolves this ID to the actual description text.
     * Takes precedence over literal `description` if both are set.
     */
    descriptionId?: string;
    /**
     * Marker→snippet table for this entity's description (ADR-209 machinery;
     * GH #364). When present, `{snippet:name}` markers in the description are
     * spliced at examine time exactly as `RoomTrait.snippets` markers are in
     * a room's prose: a fixed text, a variant list with a selector, or a
     * gated entry. Absent means no splice pass — the description renders as
     * it is. The Chord loader compiles an entity's `{marker}` phrases here.
     */
    snippets?: SnippetMap;
    /** Alternative names/aliases the entity can be referred to by */
    aliases: string[];
    /** Brief description shown in room listings */
    brief?: string;
    /** Whether the entity has a proper name (like "John" vs "a man") */
    properName: boolean;
    /** Article to use with the name ("a", "an", "the", "some", or empty for proper names) */
    article: string;
    /**
     * Whether the author wrote `article`, so that an `a` or `an` prints as it
     * is. Unset, `a` may be this trait's default, and the language layer picks
     * `a` or `an` by the name's sound.
     */
    articleAsWritten?: boolean;
    /**
     * Pronoun set for gendered / neopronoun reference (ADR-242 D6): one of
     * the standard sets ('he' | 'she' | 'it' | 'they') or a named set
     * registered with the language provider. Absent = the phrase chain's
     * by-number fallback — no default is injected anywhere.
     */
    pronounSet?: string;
    /**
     * The name's plural (ADR-190; ADR-409 D8). For a Chord thing it is always
     * filled from the IR's forms, and the name is it or `singular`. A
     * TypeScript author sets it for an irregular ("geese" for "goose"), or to
     * the name itself to mark the name plural. The `list`/`count` formatters
     * use it when set, else fall back to the `pluralize()` heuristic, and the
     * one noun matcher answers to it (ADR-409 D3).
     */
    plural?: string;
    /**
     * The name's singular (ADR-409 D3, D8): always filled for a Chord thing,
     * alongside `plural`. A TypeScript author sets it on a plural-named entity
     * so it answers to the singular.
     */
    singular?: string;
    /**
     * Where the form that is not the name came from (ADR-409 D3): the author
     * wrote it, or a locale's suffix rule worked it out at compile time.
     * Unset means written, which is what a TypeScript author gets.
     */
    nameFormOrigin?: 'written' | 'worked-out';
    /**
     * The worked-out other forms of the aka words (ADR-409 D3), kept apart
     * from `aliases` so a written match can outrank them (D4). The Chord
     * loader's; a TypeScript author writes aliases instead.
     */
    akaForms?: readonly {
        readonly word: string;
        readonly form: string;
    }[];
    /**
     * Whether the name is plural (ADR-409 D8): the name is its own plural.
     * Picks "them" over "it" (ADR-089) and plural agreement in prose.
     */
    get isPlural(): boolean;
    /** Whether this entity is concealed from normal view */
    concealed: boolean;
    /**
     * Whether this holder's contents are described in its own prose and
     * never listed by the room ("On the rope wares you see a length of
     * rope." is not printed). The contents stay in scope — examinable,
     * takeable — only the listing is withheld. Chord's `unlisted` adjective
     * sets it (2026-09-06, the Secret Letter stall displays: the 2009 game
     * never listed a display's wares; the display's prose IS the listing).
     */
    contentsUnlisted: boolean;
    /** Weight of the object (undefined = negligible/not tracked) */
    weight?: number;
    /** Volume of the object (undefined = negligible/not tracked) */
    volume?: number;
    /** Size category of the object */
    size?: 'tiny' | 'small' | 'medium' | 'large' | 'huge';
    /**
     * Adjectives that can be used to refer to this entity (ADR-093).
     * Used for disambiguation when multiple entities share a noun.
     * Example: ['yellow'] for "yellow button" vs ['red'] for "red button"
     */
    adjectives: string[];
    /**
     * Noun type for article/formatter selection (ADR-095).
     * - 'common': Regular countable noun (a sword, the sword)
     * - 'proper': Proper name (John, not "a John")
     * - 'mass': Uncountable noun (water, not "a water" - use "some water")
     * - 'unique': One-of-a-kind (the sun, not "a sun")
     * - 'plural': Inherently plural (scissors, pants)
     *
     * If not set, formatters use `properName` and `isPlural` as fallback.
     */
    nounType?: 'common' | 'proper' | 'mass' | 'unique' | 'plural';
    /**
     * Points awarded when player first takes this item (ADR-129).
     * Stdlib taking action calls world.awardScore() with this value.
     * Deduplication is automatic via entity ID.
     */
    points?: number;
    /**
     * Description for the score ledger entry (ADR-129).
     * Defaults to the entity name if not set.
     */
    pointsDescription?: string;
    constructor(data?: Omit<Partial<IdentityTrait>, 'isPlural' | 'type'>);
}
```

### traits/identity/identityBehavior

```typescript
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
/**
 * Behavior for entities with identity.
 *
 * Handles name formatting, visibility, and validation of identity data.
 */
export declare class IdentityBehavior extends Behavior {
    static requiredTraits: "identity"[];
    /**
     * Check if identity data is valid for game use
     * @throws Error if identity data is invalid
     */
    static validateIdentity(entity: IFEntity): void;
    /**
     * Format an entity's name for display with proper article
     */
    static formatName(entity: IFEntity, options?: {
        capitalize?: boolean;
        definite?: boolean;
    }): string;
    /**
     * Get a possessive form of the entity's name
     */
    static getPossessiveName(entity: IFEntity): string;
    /**
     * Check if a given name matches this entity
     */
    static matchesName(entity: IFEntity, name: string): boolean;
    /**
     * Check if an entity should be visible in normal circumstances
     */
    static isConcealed(entity: IFEntity): boolean;
    /**
     * Set whether an entity is concealed
     */
    static setConcealed(entity: IFEntity, concealed: boolean): void;
    /**
     * Reveal a concealed entity (convenience method)
     */
    static reveal(entity: IFEntity): void;
    /**
     * Conceal an entity (convenience method)
     */
    static conceal(entity: IFEntity): void;
    /**
     * Get the weight of the entity (not including contents)
     */
    static getWeight(entity: IFEntity): number;
    /**
     * Get the volume of the entity
     */
    static getVolume(entity: IFEntity): number;
    /**
     * Get the size category of the entity
     */
    static getSize(entity: IFEntity): 'tiny' | 'small' | 'medium' | 'large' | 'huge' | undefined;
    /**
     * Get total weight including contents (for containers/supporters)
     * Note: This method needs a world context to access contents
     */
    static getTotalWeight(entity: IFEntity, getContents?: (entityId: string) => IFEntity[]): number;
}
```

### traits/identity/name-vocabulary

```typescript
/**
 * Name-vocabulary derivation (ADR-231 D3, PIN 2).
 *
 * Purpose: derive the matchable content words of an entity name as a PURE
 * on-demand computation from the current name — never stored on the trait.
 * The command validator (stdlib) and any other matcher call this helper at
 * match time, so Chord-loaded and TS-authored entities behave identically
 * by construction, and runtime renames can never leave stale vocabulary.
 *
 * The stopwords are the language's (ADR-387 D2): the caller hands them in,
 * from the world's language words or the compiler's locale facts, and this
 * module holds no English.
 *
 * Public interface: `deriveNameVocabulary(name, stopwords)`.
 * Owner context: world-model identity area (naming/identity utilities).
 */
/**
 * Derive the content-word vocabulary of an entity name.
 *
 * Pure function of the input string — no storage, no side effects
 * (invariant: vocabulary is always a derivation of the CURRENT name).
 *
 * @param name The entity's display name (any casing/whitespace).
 * @param stopwords The language's name stopwords (English: the, a, an, of).
 * @returns Lowercased content words in order of appearance, deduplicated:
 *   whitespace-tokenized, stopwords removed. Hyphenated tokens stay single
 *   words ("jack-in-the-box" → ["jack-in-the-box"]). Empty or stopword-only
 *   names yield [].
 */
export declare function deriveNameVocabulary(name: string, stopwords: readonly string[]): string[];
```

### traits/identity/noun-match

```typescript
/**
 * The one noun matcher.
 *
 * Purpose: decide whether a noun phrase names an entity, and how well. Every
 * reader that asks "which entities does this phrase name" calls `matchNoun`,
 * so the parse-time gate, the validator, list expansion and the IDE's
 * Incomplete view cannot disagree.
 *
 * The tiers, in order:
 * - the self words name the observer, at the exact tier;
 * - exact: the whole phrase equals the name, an alias, a written form or the
 *   type, tried first with the leading articles restored (so "The Grail"
 *   survives), then as given;
 * - words: every content word of the phrase is in the vocabulary (name
 *   words, alias words, adjectives, written-form words, worked-out-form
 *   words);
 * - any content word found nowhere matches nothing.
 *
 * Forms (ADR-409 D3, D4): the name's other number and the aka words' other
 * numbers sit on the surface as the compiler or the author gave them; the
 * matcher works nothing out. A written form answers as an alias does. A
 * worked-out form answers at the words tier only, and the match counts the
 * words only a worked-out form supplied (`workedOutWords`), so a reader can
 * rank a fully written match above it.
 *
 * `matchNoun` reads a naming surface, never an entity. `namingSurfaceOf`
 * builds the surface from the world, and is the only code that knows walls
 * have per-side adjectives or who the observer is.
 *
 * Public interface: `matchNoun`, `namingSurfaceOf`, `namingFormsOf`, `vocabularyOf`,
 * `NamingSurface`, `NamingFormsSource`, `NounQuery`, `NounMatch`, `NounMatchTier`.
 * Owner context: world-model identity area (naming).
 *
 * The self words and the name stopwords are the language's: the surface
 * carries the world's language words, assigned at install, and this module
 * holds no English.
 *
 * References: ADR-385 D1 (one matcher), ADR-231 D3 and PIN 2 (the tiers),
 * ADR-173 (per-side wall adjectives), ADR-327 (the self words name the
 * player role), ADR-387 D2 (the words come from the world), ADR-409 D3, D4
 * (written and worked-out forms).
 */
import type { EntityId } from '@sharpee/core';
import type { LanguageWords } from '@sharpee/if-domain';
import type { IFEntity } from '../../entities/if-entity.js';
import type { WorldModel } from '../../world/WorldModel.js';
/** What a noun phrase is matched against: an entity's naming, as data. */
export interface NamingSurface {
    /** The display name. */
    readonly name: string;
    /** Whole alternative names. Their words join the vocabulary. */
    readonly aliases: readonly string[];
    /** Authored adjectives. They join the vocabulary. */
    readonly adjectives: readonly string[];
    /** The name's other number as the author wrote it: whole at the exact tier, its words at the words tier (ADR-409 D3). */
    readonly writtenForms: readonly string[];
    /** Other numbers a locale rule worked out, of the name and of aka words: words tier only (ADR-409 D3, D4). */
    readonly workedOutForms: readonly string[];
    /** The entity type, matched only as a whole phrase. */
    readonly type?: string;
    /** True when the self words name this entity. */
    readonly isObserver: boolean;
    /** The language's self words and name stopwords, from the world this surface was built from. */
    readonly words: Pick<LanguageWords, 'selfWords' | 'nameStopwords'>;
}
/**
 * A noun phrase as the matcher reads it. An `INounPhrase` is one. The
 * English parser has already split the leading articles and determiners off
 * `text` (ADR-385 D2); the matcher strips nothing itself.
 */
export interface NounQuery {
    /** The phrase's content words (leading articles and determiners split off). */
    readonly text: string;
    /** The leading articles the parser split off, for the article-first exact try. */
    readonly articles?: readonly string[];
}
/** The tier a match reached: exact outranks words. */
export type NounMatchTier = 'exact' | 'words';
/**
 * How well a phrase names a surface. More matched words wins within a tier;
 * a match with no worked-out word outranks one that needs one (ADR-409 D4).
 */
export interface NounMatch {
    readonly tier: NounMatchTier;
    readonly wordsMatched: number;
    /** Content words only a worked-out form supplied: 0 at the exact tier, never more than `wordsMatched`. */
    readonly workedOutWords: number;
}
/**
 * Match a noun phrase against a naming surface.
 *
 * @param surface the entity's naming, from `namingSurfaceOf`
 * @param query the phrase, with any leading articles the parser split off
 * @returns the tier and the matched-word count, or null when the phrase does
 *   not name the surface
 */
export declare function matchNoun(surface: NamingSurface, query: NounQuery): NounMatch | null;
/**
 * The words a surface answers to at the words tier: name content words,
 * alias content words, adjectives, and the content words of its written and
 * worked-out forms, lowercased. Derived on demand, never stored, so a rename
 * cannot leave stale vocabulary.
 *
 * @param surface the entity's naming
 * @returns the vocabulary set
 */
export declare function vocabularyOf(surface: NamingSurface): Set<string>;
/**
 * Build an entity's naming surface as the observer sees it.
 *
 * A wall's adjectives are those of the side facing the observer's room, and
 * none when the observer is in neither of its rooms (ADR-173). Every other
 * entity's come from its identity trait.
 *
 * @param world the world the entity lives in
 * @param entity the entity to name
 * @param observerId the entity doing the naming (the player, or an actor)
 * @returns the surface `matchNoun` reads, derived from the current state
 * @throws Error when the world was never given its language words
 *   (`WorldModel.getLanguageWords`)
 */
export declare function namingSurfaceOf(world: WorldModel, entity: IFEntity, observerId: EntityId): NamingSurface;
/** An entity's forms as the trait or the IR carries them (ADR-409 D3, D8). */
export interface NamingFormsSource {
    /** The name, which is one of the two forms when both are given. */
    readonly name: string;
    readonly singular?: string;
    readonly plural?: string;
    /** Where the form that is not the name came from; absent means written. */
    readonly origin?: 'written' | 'worked-out';
    /** Worked-out other forms of aka words. */
    readonly akaForms?: readonly {
        readonly word: string;
        readonly form: string;
    }[];
}
/**
 * Sort an entity's forms onto the surface (ADR-409 D3): the name's other
 * form goes to `writtenForms` or `workedOutForms` by its origin, and every
 * aka form is worked out. A form equal to the name adds nothing. The one
 * place the trait's and the IR's forms become surface fields, so the
 * runtime and world-index cannot sort them differently.
 *
 * @param source the name and its forms
 * @returns the surface's form fields
 */
export declare function namingFormsOf(source: NamingFormsSource): Pick<NamingSurface, 'writtenForms' | 'workedOutForms'>;
```

### traits/container/containerTrait

```typescript
import { ITrait } from '../trait.js';
/**
 * Container trait allows entities to hold other entities inside them.
 *
 * This is a pure data structure - all validation and logic
 * should be handled by ContainerBehavior.
 */
export declare class ContainerTrait implements ITrait {
    static readonly type: "container";
    readonly type: "container";
    /** Capacity constraints for the container */
    capacity?: {
        /** Maximum total weight the container can hold (in kg) */
        maxWeight?: number;
        /** Maximum total volume the container can hold (in liters) */
        maxVolume?: number;
        /** Maximum number of items the container can hold */
        maxItems?: number;
    };
    /** Whether contents are visible when the container is closed */
    isTransparent: boolean;
    /** Whether actors can enter this container */
    enterable: boolean;
    /** Only these entity types can be placed in the container */
    allowedTypes?: string[];
    /** These entity types cannot be placed in the container */
    excludedTypes?: string[];
    /** Whether this container holds a liquid */
    containsLiquid?: boolean;
    /** Type of liquid in the container (e.g., 'water', 'ale') */
    liquidType?: string;
    /** Amount of liquid remaining (arbitrary units) */
    liquidAmount?: number;
    constructor(data?: Partial<ContainerTrait>);
}
```

### traits/container/container-utils

```typescript
import { ITrait } from '../trait.js';
import { IFEntity } from '../../entities/if-entity.js';
/**
 * Interface for traits that provide container functionality.
 * This includes ContainerTrait, RoomTrait, and ActorTrait.
 */
export interface IContainerCapable extends ITrait {
    /** Capacity constraints */
    capacity?: {
        maxWeight?: number;
        maxVolume?: number;
        maxItems?: number;
    };
    /** Whether contents are visible when the container is closed */
    isTransparent: boolean;
    /** Whether actors can enter this container */
    enterable: boolean;
    /** Only these entity types can be placed in the container */
    allowedTypes?: string[];
    /** These entity types cannot be placed in the container */
    excludedTypes?: string[];
}
/**
 * Check if a trait provides container functionality
 */
export declare function isContainerCapable(trait: ITrait): trait is IContainerCapable;
/**
 * Check if an entity can contain other entities
 */
export declare function canContain(entity: IFEntity): boolean;
/**
 * Get the container trait from an entity, regardless of which trait provides it
 */
export declare function getContainerTrait(entity: IFEntity): IContainerCapable | undefined;
/**
 * Type guard to check if a trait has container properties
 */
export declare function hasContainerProperties(trait: any): trait is IContainerCapable;
```

### traits/room/roomTrait

```typescript
import { ITrait } from '../trait.js';
import { type SnippetMap } from '@sharpee/if-domain';
import { ExitKey } from '../../constants/directions.js';
/**
 * Map position hint for an exit (ADR-113).
 * Overrides direction-based positioning in the auto-mapper.
 */
export interface IExitMapHint {
    /** Grid offset X (-1 = west, +1 = east) */
    dx?: number;
    /** Grid offset Y (-1 = north, +1 = south) */
    dy?: number;
    /** Grid offset Z (-1 = down, +1 = up) */
    dz?: number;
}
/**
 * Who may take a way beyond a walker (ADR-366 D6, ADR-378 D6): the steered
 * vehicles by id, and the pushed things — every pushable (`'any'`) or these
 * by id. Read only by the traversal system (`TraversalBehavior.admitsMover`).
 */
export interface Admittance {
    /** The steered vehicles admitted, by entity id. */
    vehicles: string[];
    /** The pushed things admitted: every pushable, or these entity ids. */
    pushed: 'any' | string[];
}
export interface IExitInfo {
    /** The destination room ID (must be an entity ID, not a name) */
    destination: string;
    /** Optional door/portal entity ID that must be traversed (must be an entity ID, not a name) */
    via?: string;
    /** Optional map positioning hint (ADR-113) */
    mapHint?: IExitMapHint;
    /**
     * This way's own admittance (ADR-378 D6), read field by field before the
     * destination room's: an exit line's `admits` writes both fields; a
     * thing's `pushing` block (D6b) adds its id to `pushed` alone. A field
     * absent here is the room's to decide.
     */
    admits?: Partial<Admittance>;
    /**
     * Whether sound carries out of this room by this exit (ADR-401 D1). Not
     * set means it does not, except for a hearer with acute hearing. Read only
     * by the hearing system (`HearingBehavior`).
     */
    audible?: boolean;
}
export interface IRoomData {
    /** Exits from this room, by compass direction or passage key (ADR-378 D1a) */
    exits?: Partial<Record<ExitKey, IExitInfo>>;
    /** Custom messages for blocked exits */
    blockedExits?: Partial<Record<ExitKey, string>>;
    /** Whether this is an outdoor location */
    outdoor?: boolean;
    /**
     * Whether this room is *intrinsically* dark — it needs an active light source
     * to be seen. This is the raw input, not the answer: the effective "is it dark
     * right now?" question (which also accounts for a carried lit lamp) is owned by
     * `VisibilityBehavior.isDark(room, world)` — never read this field directly for that.
     */
    requiresLight?: boolean;
    /** Whether this room is affected by time of day (for outdoor locations) */
    isOutdoors?: boolean;
    /** Whether this room is underground (never has natural light) */
    isUnderground?: boolean;
    /** Initial description (shown on first visit) */
    initialDescription?: string;
    /**
     * Message ID for localized initial description (ADR-107).
     * If set, takes precedence over literal `initialDescription`.
     */
    initialDescriptionId?: string;
    /**
     * Marker→snippet table (ADR-209). When present, `{snippet:name}` markers in
     * `description` and `initialDescription` are spliced from these entries at
     * render time; when absent, descriptions are never scanned (braces stay
     * literal prose). Plain serializable data — selection counters live in the
     * text-state store, not here. Handlers may mutate entries at runtime (set to
     * `''` rather than deleting, so load-time validation stays meaningful).
     */
    snippets?: SnippetMap;
    /** Ambient sound description */
    ambientSound?: string;
    /** Ambient smell description */
    ambientSmell?: string;
    /** ID of the region entity this room belongs to (ADR-149) */
    regionId?: string;
    /**
     * Wall entities this room borders (ADR-173).
     * Maintained automatically by `WorldModel.createWall` —
     * authors do not append directly.
     */
    walls?: string[];
    /** Tags for categorizing rooms */
    tags?: string[];
    /**
     * Who may arrive here beyond a walker (ADR-366 D6, ADR-378 D6). Read by
     * the traversal system for every way into this room whose exit does not
     * decide the field itself; a room admits nothing by default.
     */
    admits?: Admittance;
    /** Capacity constraints for the room (optional) */
    capacity?: {
        /** Maximum total weight the room can hold (in kg) */
        maxWeight?: number;
        /** Maximum total volume the room can hold (in liters) */
        maxVolume?: number;
        /** Maximum number of items the room can hold */
        maxItems?: number;
    };
    /** Only these entity types can be placed in the room */
    allowedTypes?: string[];
    /** These entity types cannot be placed in the room */
    excludedTypes?: string[];
}
/**
 * Room trait marks an entity as a location/room in the game world.
 * Rooms are special entities that represent locations and can contain other entities.
 *
 * Rooms inherently have container functionality - they can hold items, actors, and other entities.
 * The actual containment relationships are stored in the SpatialIndex, not in the trait itself.
 */
export declare class RoomTrait implements ITrait, IRoomData {
    static readonly type: "room";
    readonly type: "room";
    exits: Partial<Record<ExitKey, IExitInfo>>;
    blockedExits?: Partial<Record<ExitKey, string>>;
    outdoor: boolean;
    requiresLight: boolean;
    isOutdoors: boolean;
    isUnderground: boolean;
    initialDescription?: string;
    initialDescriptionId?: string;
    snippets?: SnippetMap;
    ambientSound?: string;
    ambientSmell?: string;
    regionId?: string;
    walls: string[];
    tags: string[];
    admits: Admittance;
    capacity?: {
        maxWeight?: number;
        maxVolume?: number;
        maxItems?: number;
    };
    allowedTypes?: string[];
    excludedTypes?: string[];
    readonly isTransparent: boolean;
    readonly enterable: boolean;
    constructor(data?: IRoomData);
}
```

### traits/room/roomBehavior

```typescript
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
import { ITrait } from '../trait.js';
import { IExitInfo } from './roomTrait.js';
import { IComputedExitDeclaration } from './computedExitContract.js';
import { type ISemanticEvent } from '@sharpee/core';
import { ExitKey } from '../../constants/directions.js';
import type { ExitResolution, ExitResolverContext } from '../../capabilities/exit-resolver-binding.js';
/**
 * Behavior for room entities.
 *
 * Handles the logic for rooms including exits, lighting, and visits.
 * All methods are pure and only operate on the given room entity.
 */
export declare class RoomBehavior extends Behavior {
    static requiredTraits: "room"[];
    /**
     * Get the exit in a given direction
     */
    static getExit(room: IFEntity, direction: ExitKey): IExitInfo | null;
    /**
     * Check if an exit exists in a direction
     */
    static hasExit(room: IFEntity, direction: ExitKey): boolean;
    /**
     * Check if an exit is blocked
     */
    static isExitBlocked(room: IFEntity, direction: ExitKey): boolean;
    /**
     * Get blocked exit message
     */
    static getBlockedMessage(room: IFEntity, direction: ExitKey): string | undefined;
    /**
     * Add an exit to this room, or replace the one it has that way.
     *
     * @param room - The room the exit leaves
     * @param direction - A compass direction or a passage key
     * @param destination - The id of the room it leads to
     * @param via - The id of the door on it, if any
     * @param audible - Whether sound carries out by it (ADR-401 D1)
     */
    static setExit(room: IFEntity, direction: ExitKey, destination: string, via?: string, audible?: boolean): void;
    /**
     * Block an exit with a message
     */
    static blockExit(room: IFEntity, direction: ExitKey, message: string): ISemanticEvent[];
    /**
     * Unblock an exit
     */
    static unblockExit(room: IFEntity, direction: ExitKey): ISemanticEvent[];
    /**
     * Remove an exit from this room
     */
    static removeExit(room: IFEntity, direction: ExitKey): void;
    /**
     * Get all exits from the room
     */
    static getAllExits(room: IFEntity): Map<ExitKey, IExitInfo>;
    /**
     * Get available (non-blocked) exits
     */
    static getAvailableExits(room: IFEntity): Map<ExitKey, IExitInfo>;
    /**
     * Find the computed-exit declaration governing a direction, if any (ADR-295 D3).
     *
     * Pure data consultation — no resolver code runs, no draw happens, and the
     * resolver registry is NOT consulted (existence is declaration alone).
     * Callable any number of times.
     *
     * Per-direction declarations (`computedExits`) contribute existence for
     * their declared directions. The overlay form (`computedExitsAll`) governs
     * only directions the room exposes statically — it adds no existence.
     *
     * @param room - The room to consult
     * @param direction - The direction of travel
     * @returns The declaring trait and its declaration, or null when the
     *   direction is not governed by a computed exit
     */
    static getComputedExitDeclaration(room: IFEntity, direction: ExitKey): {
        trait: ITrait;
        declaration: IComputedExitDeclaration;
    } | null;
    /**
     * Resolve a computed exit for one traversal (ADR-295 D2/D4).
     *
     * The effectful half of the topology/traversal split: called EXACTLY ONCE
     * per traversal (the resolver may draw on `ctx.random`). Looks up the
     * direction's computed-exit declaration, dispatches to the resolver
     * registered on `ctx.world` for the declaring trait's type, and enforces
     * the D3 candidate posture (off-candidate returns are warned and honored).
     *
     * @param room - The room being exited
     * @param direction - The direction of travel
     * @param ctx - Live world, actor, and injected random service
     * @returns The resolver's `ExitResolution`; `undefined` means static
     *   topology governs (no declaration, no registered resolver — warned as a
     *   story wiring defect, ADR-295 D3 — or the resolver deferred)
     */
    static resolveExit(room: IFEntity, direction: ExitKey, ctx: ExitResolverContext): ExitResolution;
    /**
     * Check if room is outdoors
     */
    static isOutdoors(room: IFEntity): boolean;
    /**
     * Check if room is underground
     */
    static isUnderground(room: IFEntity): boolean;
    /**
     * Get room region
     */
    static getRegion(room: IFEntity): string | undefined;
    /**
     * Check if room has a specific tag
     */
    static hasTag(room: IFEntity, tag: string): boolean;
    /**
     * Add a tag to the room
     */
    static addTag(room: IFEntity, tag: string): void;
    /**
     * Remove a tag from the room
     */
    static removeTag(room: IFEntity, tag: string): void;
}
```

### traits/room/computedExitContract

```typescript
/**
 * Computed-exit declaration contract (ADR-295 D3).
 *
 * A story trait fulfills this contract to declare that some (or all) of a
 * room's directions are computed exits: existence and the candidate
 * destination set are pure serialized trait data, consultable at validate
 * time with no code execution and no draw. The traversal-time half — which
 * candidate the actor actually reaches — is a registered `ExitResolver`
 * (capabilities/exit-resolver-binding.ts).
 *
 * Public interface: `IComputedExitDeclaration`, `IComputedExitCarrier`,
 * `isComputedExitCarrier`.
 * Owner: world-model (room domain, ADR-295 D3).
 */
import type { ExitKey } from '../../constants/directions.js';
import type { ITrait } from '../trait.js';
/**
 * The declared outcome space of one computed exit (ADR-295 D3).
 *
 * Candidates are what make the outcome space finite and enumerable
 * (ADR-293 D4): topology tools show the set honestly, and a resolver
 * returning a destination outside it is warned and honored.
 */
export interface IComputedExitDeclaration {
    /** Room entity ids the resolver may return for this direction. */
    candidates: string[];
    /**
     * The door every traversal of this way passes, whatever the destination
     * drawn (a vehicle's hatch, ADR-366 D7) — pure data, so the traversal
     * system's door gate reads it at validate time as it reads a static
     * exit's. Absent when the way has no door of its own.
     */
    via?: string;
}
/**
 * The data shape a computed-exit-declaring trait carries (ADR-295 D3).
 *
 * Exactly one of the two fields is expected:
 * - `computedExits` — per-direction declarations; each declared direction
 *   EXISTS as an exit (in addition to any static exits).
 * - `computedExitsAll` — one declaration overlaying every direction the room
 *   exposes statically; contributes no existence beyond the static map.
 */
export interface IComputedExitCarrier {
    computedExits?: Partial<Record<ExitKey, IComputedExitDeclaration>>;
    computedExitsAll?: IComputedExitDeclaration;
}
/**
 * Duck-type check: does this trait declare computed exits?
 *
 * @param trait - Any trait instance on a room
 * @returns true when the trait carries either declaration field
 */
export declare function isComputedExitCarrier(trait: ITrait): trait is ITrait & IComputedExitCarrier;
```

### traits/openable/openableTrait

```typescript
import { ITrait } from '../trait.js';
import { IToolGated, ToolRequirement } from '../tool-requirement.js';
export interface IOpenableData extends IToolGated {
    /** Whether the entity is currently open */
    isOpen?: boolean;
    /** Whether the entity starts open */
    startsOpen?: boolean;
    /** Custom message when opening */
    openMessage?: string;
    /** Custom message when closing */
    closeMessage?: string;
    /** Custom message when already open */
    alreadyOpenMessage?: string;
    /** Custom message when already closed */
    alreadyClosedMessage?: string;
    /** Whether opening reveals contents (for containers) */
    revealsContents?: boolean;
    /** Whether this can be closed once opened */
    canClose?: boolean;
    /** Sound made when opening */
    openSound?: string;
    /** Sound made when closing */
    closeSound?: string;
    /** Description when open (used by computed description getter on IFEntity) */
    openDescription?: string;
    /** Description when closed (used by computed description getter on IFEntity) */
    closedDescription?: string;
    /** The tool opening needs (ADR-230 D3b); absent, opening needs none */
    toolRequirement?: ToolRequirement;
    /** Opens by itself when it is unlocked (ADR-392 D3); the unlock does the opening */
    autoOpenOnUnlock?: boolean;
    /** Closes by itself when it is switched off (ADR-392 D3); the switch does the closing */
    autoCloseOnOff?: boolean;
}
/**
 * Openable trait for entities that can be opened and closed.
 * Used for doors, containers, books, etc.
 *
 * This trait contains only data - all logic for opening/closing
 * is in OpenableBehavior.
 */
export declare class OpenableTrait implements ITrait, IOpenableData {
    static readonly type: "openable";
    readonly type: "openable";
    isOpen: boolean;
    startsOpen: boolean;
    openMessage?: string;
    closeMessage?: string;
    alreadyOpenMessage?: string;
    alreadyClosedMessage?: string;
    revealsContents: boolean;
    canClose: boolean;
    openSound?: string;
    closeSound?: string;
    openDescription?: string;
    closedDescription?: string;
    toolRequirement?: ToolRequirement;
    autoOpenOnUnlock: boolean;
    autoCloseOnOff: boolean;
    constructor(data?: IOpenableData);
}
```

### traits/lockable/lockableTrait

```typescript
import { type EntityId } from '@sharpee/core';
import { ITrait } from '../trait.js';
export interface ILockableData {
    /** Whether the entity is currently locked */
    isLocked?: boolean;
    /** Whether the entity starts locked */
    startsLocked?: boolean;
    /** ID of the key entity that unlocks this */
    keyId?: EntityId;
    /** Multiple keys that can unlock this */
    keyIds?: EntityId[];
    /** Whether any key can unlock (master key support) */
    acceptsMasterKey?: boolean;
    /** Custom message when locking */
    lockMessage?: string;
    /** Custom message when unlocking */
    unlockMessage?: string;
    /** Custom message when already locked */
    alreadyLockedMessage?: string;
    /** Custom message when already unlocked */
    alreadyUnlockedMessage?: string;
    /** Custom message when trying to open while locked */
    lockedMessage?: string;
    /** Custom message when wrong key is used */
    wrongKeyMessage?: string;
    /** Whether this automatically locks when closed */
    autoLock?: boolean;
    /** Sound made when locking */
    lockSound?: string;
    /** Sound made when unlocking */
    unlockSound?: string;
}
/**
 * Lockable trait for entities that can be locked and unlocked.
 * Usually combined with OpenableTrait.
 *
 * This trait contains only data - all locking/unlocking logic
 * is in LockableBehavior.
 */
export declare class LockableTrait implements ITrait, ILockableData {
    static readonly type: "lockable";
    readonly type: "lockable";
    isLocked: boolean;
    startsLocked: boolean;
    keyId?: EntityId;
    keyIds?: EntityId[];
    acceptsMasterKey: boolean;
    lockMessage?: string;
    unlockMessage?: string;
    alreadyLockedMessage?: string;
    alreadyUnlockedMessage?: string;
    lockedMessage?: string;
    wrongKeyMessage?: string;
    autoLock: boolean;
    lockSound?: string;
    unlockSound?: string;
    constructor(data?: ILockableData);
}
```

### traits/cuttable/cuttableTrait

```typescript
import { ITrait } from '../trait.js';
import { IToolGated, ToolRequirement } from '../tool-requirement.js';
/**
 * Data for the cuttable trait (ADR-230 D3c).
 *
 * A declared tool requirement makes the cutting action refuse wrong or
 * missing tools; no requirement means any explicit tool (or none) passes
 * validation.
 */
export type ICuttableData = IToolGated;
/**
 * Cuttable trait — marks an entity the cutting action may target.
 *
 * The trait gates eligibility only. The cut OUTCOME is the entity's own
 * registered implementation (ADR-090 capability behavior from TS, or a
 * Chord `on cutting it` interceptor) — the standard cutting action never
 * mutates state itself. An entity with this trait and no registered
 * implementation is an authoring error (load-time in Chord; runtime
 * safety-net refusal otherwise).
 *
 * This trait contains only data; the tool check is the shared
 * tool-requirement resolver's.
 */
export declare class CuttableTrait implements ITrait, ICuttableData {
    static readonly type: "cuttable";
    readonly type: "cuttable";
    toolRequirement?: ToolRequirement;
    constructor(data?: ICuttableData);
}
```

### traits/flammable/flammableTrait

```typescript
/**
 * Flammable trait (ADR-371 D2) — marks an entity the burning action may
 * target, and carries its tool requirement. Cuttable's shape, for burning.
 *
 * Public interface: FlammableTrait, IFlammableData.
 * Owner context: @sharpee/world-model / traits
 */
import { ITrait } from '../trait.js';
import { IToolGated, ToolRequirement } from '../tool-requirement.js';
/**
 * Data for the flammable trait. A declared tool requirement makes the
 * burning action refuse wrong or missing tools; no requirement means any
 * explicit tool (or none) passes validation.
 */
export type IFlammableData = IToolGated;
/**
 * Flammable trait — eligibility and tool data only. The burn OUTCOME is the
 * entity's own registered implementation (an ADR-090 capability behavior, or
 * a Chord `on the player burning` interceptor) — the standard burning action
 * never mutates state itself. A flammable entity with no implementation is an
 * authoring error (load-time in Chord; runtime safety-net refusal otherwise).
 */
export declare class FlammableTrait implements ITrait, IFlammableData {
    static readonly type: "flammable";
    readonly type: "flammable";
    toolRequirement?: ToolRequirement;
    constructor(data?: IFlammableData);
}
```

### traits/purchasable/purchasableTrait

```typescript
/**
 * Purchasable trait (ADR-372 D5) — marks a thing the buying action may
 * target and carries its price. The money itself is not here: whoever
 * registers the buying capability behavior on this trait owns the purse
 * (the Chord story-loader spends a counter on the buyer named by
 * `currency`; a TypeScript story registers its own).
 *
 * Public interface: PurchasableTrait, IPurchasableData.
 * Owner context: @sharpee/world-model / traits
 */
import { ITrait } from '../trait.js';
/** Data for the purchasable trait: a price in one named currency. */
export interface IPurchasableData {
    /** What the thing costs, a non-negative whole number */
    price: number;
    /** The currency word the price is in (`credits`) — the purse the behavior spends */
    currency: string;
}
/**
 * Purchasable trait — eligibility and price only. The sale's outcome is the
 * thing's registered implementation of `if.action.buying` (an ADR-090
 * capability behavior); the standard buying action never mutates state.
 */
export declare class PurchasableTrait implements ITrait, IPurchasableData {
    static readonly type: "purchasable";
    static readonly capabilities: readonly ['if.action.buying'];
    readonly type: "purchasable";
    price: number;
    currency: string;
    constructor(data: IPurchasableData);
}
```

### traits/diggable/diggableTrait

```typescript
import { ITrait } from '../trait.js';
import { IToolGated, ToolRequirement } from '../tool-requirement.js';
/**
 * Data for the diggable trait (ADR-230 Phase 6 (sketch ruling 6)).
 *
 * A declared tool requirement makes the digging action refuse wrong or
 * missing tools; no requirement means any explicit tool (or none) passes
 * validation.
 */
export type IDiggableData = IToolGated;
/**
 * Diggable trait — marks an entity the digging action may target.
 *
 * The trait gates eligibility only. The dig OUTCOME is the entity's own
 * registered implementation (ADR-090 capability behavior from TS, or a
 * Chord `on digging it` interceptor) — the standard digging action never
 * mutates state itself. An entity with this trait and no registered
 * implementation is an authoring error (load-time in Chord; runtime
 * safety-net refusal otherwise).
 *
 * This trait contains only data; the tool check is the shared
 * tool-requirement resolver's.
 */
export declare class DiggableTrait implements ITrait, IDiggableData {
    static readonly type: "diggable";
    readonly type: "diggable";
    toolRequirement?: ToolRequirement;
    constructor(data?: IDiggableData);
}
```

### traits/readable/readableTrait

```typescript
import { ITrait } from '../trait.js';
/**
 * Readable trait for entities that have text to read.
 * Used for books, signs, notes, inscriptions, etc.
 *
 * This trait contains only data - all behavior is in ReadableBehavior.
 */
export declare class ReadableTrait implements ITrait {
    static readonly type: "readable";
    readonly type: "readable";
    /** The main text content */
    text: string;
    /** Short preview shown in descriptions */
    preview?: string;
    /** Whether the text is currently visible */
    isReadable: boolean;
    /** Language of the text (for multi-language games) */
    language: string;
    /** Whether reading requires a specific skill or item */
    requiresAbility: boolean;
    /** Ability/item needed to read (if requiresAbility) */
    requiredAbility?: string;
    /** Message when unable to read */
    cannotReadMessage?: string;
    /** Whether this has been read by the player */
    hasBeenRead: boolean;
    /** Type of readable (book, sign, note, inscription, etc.) */
    readableType: string;
    /** Number of pages (for books) */
    pages?: number;
    /** Current page (for multi-page items) */
    currentPage?: number;
    /** Content per page (for multi-page items) */
    pageContent?: string[];
    constructor(data?: Partial<ReadableTrait>);
}
```

### traits/light-source/lightSourceTrait

```typescript
import { ITrait } from '../trait.js';
import { IToolGated, ToolRequirement } from '../tool-requirement.js';
/**
 * LightSource trait allows entities to provide illumination.
 *
 * This is a pure data structure - all validation and logic
 * should be handled by LightSourceBehavior.
 */
export declare class LightSourceTrait implements ITrait, IToolGated {
    static readonly type: "lightSource";
    readonly type: "lightSource";
    /** Light output level (1-10) */
    brightness: number;
    /**
     * Whether the light is currently providing illumination.
     * - true: explicitly lit
     * - false: explicitly not lit
     * - undefined: use switchable state or default to lit
     */
    isLit?: boolean;
    /**
     * The tool that lights it — a match for a lantern (ADR-374 D9). Absent:
     * lighting needs no tool.
     */
    toolRequirement?: ToolRequirement;
    /** Optional fuel/battery remaining (undefined = infinite) */
    fuelRemaining?: number;
    /** Maximum fuel capacity (for refillable lights) */
    maxFuel?: number;
    /** Fuel consumption rate per turn (when lit) */
    fuelConsumptionRate?: number;
    /** Description when lit (used by computed description getter on IFEntity) */
    litDescription?: string;
    /** Description when unlit (used by computed description getter on IFEntity) */
    unlitDescription?: string;
    /**
     * State detail appended to the base description when lit (ADR-195 S2). Unlike
     * `litDescription` (which *replaces* the description via the computed getter),
     * this is *appended* by the examine `{slot:detail}` channel. Read by the
     * `state-clauses` registry.
     */
    detailWhenLit?: string;
    constructor(data?: Partial<LightSourceTrait>);
}
```

### traits/climbable/climbableTrait

```typescript
/**
 * Trait for objects that can be climbed (ladders, trees, mountains, etc.)
 *
 * A climbed thing is a place to be, never a way to another room: a way
 * between rooms is the room's own exit or passage (ADR-378 D1), so this
 * trait carries no destination.
 */
import { ITrait } from '../trait.js';
/**
 * Trait for climbable objects
 */
export declare class ClimbableTrait implements ITrait {
    static readonly type: "climbable";
    readonly type: "climbable";
    /** Whether the object can currently be climbed */
    canClimb: boolean;
    /** Optional message when climbing is blocked */
    blockedMessage?: string;
    /** Direction of climbing (up, down, or both) */
    direction?: 'up' | 'down' | 'both';
    /** Message shown when successfully climbing */
    successMessage?: string;
    constructor(options?: Partial<Omit<ClimbableTrait, 'type'>>);
}
/**
 * Type guard for ClimbableTrait
 */
export declare function isClimbableTrait(trait: ITrait): trait is ClimbableTrait;
/**
 * Factory function for creating ClimbableTrait
 */
export declare function createClimbableTrait(options?: Partial<Omit<ClimbableTrait, 'type'>>): ClimbableTrait;
```

### traits/scenery/sceneryTrait

```typescript
import { ITrait } from '../trait.js';
/**
 * Scenery trait marks items as fixed in place and not takeable.
 *
 * In IF conventions, objects are takeable by default unless they have
 * this trait. This replaces the need for a separate "portable" trait.
 *
 * This trait contains only data - all behavior is in SceneryBehavior.
 */
export declare class SceneryTrait implements ITrait {
    static readonly type: "scenery";
    readonly type: "scenery";
    /**
     * Custom message when trying to take this item.
     * If not provided, a default message will be used.
     */
    cantTakeMessage?: string;
    /**
     * Whether this scenery is mentioned in room descriptions.
     * If false, the item won't be listed but can still be examined.
     */
    mentioned: boolean;
    /**
     * Whether this scenery is visible.
     * If false, the item is hidden from view and queries unless explicitly requested.
     */
    visible: boolean;
    constructor(data?: Partial<SceneryTrait>);
}
```

### traits/night-vision/nightVisionTrait

```typescript
import { ITrait } from '../trait.js';
/**
 * Night vision marks an observer that sees in the dark (ADR-328 D5).
 *
 * Darkness is a rule about the observer, not the room: a room with no
 * light hides its contents from anyone who needs light to see. An entity
 * carrying this trait does not — the underground thief who robs by feel,
 * a cat, a creature of the deep. Its presence is the fact; there is no data.
 *
 * Checked by `VisibilityBehavior` at the two darkness gates (`canSee`,
 * `getVisible`) and by `isDarkFor`, which looking, arrival and the
 * perception filter ask, so a night-vision observer also sees the dark room
 * it stands in (ADR-374 D5). It says nothing about light itself: the room
 * stays dark for everyone else, and `isDark(room)` is unchanged.
 */
export declare class NightVisionTrait implements ITrait {
    static readonly type: "if.trait.night_vision";
    readonly type: "if.trait.night_vision";
}
```

### traits/acute-hearing/acuteHearingTrait

```typescript
import { ITrait } from '../trait.js';
/**
 * Acute hearing marks an actor that hears through every exit and wall,
 * whether or not the story marked the way as audible (ADR-401 D1).
 *
 * It is the hearing counterpart of `NightVisionTrait`: a fact about the
 * hearer, with no data. Its carrier hears sounds without also carrying
 * `ListenerTrait`. Loudness, doors and walls still limit how far it hears.
 *
 * Read by `HearingBehavior`.
 *
 * Public interface: AcuteHearingTrait.
 * Owner context: `@sharpee/world-model` — sensory traits.
 */
export declare class AcuteHearingTrait implements ITrait {
    static readonly type: "if.trait.acute_hearing";
    readonly type: "if.trait.acute_hearing";
}
```

### traits/backdrop/backdropTrait

```typescript
import { ITrait } from '../trait.js';
/**
 * Initialization data for a backdrop.
 */
export interface IBackdropData {
    /** Every room the backdrop is present at, the first being where it lives. */
    roomIds?: string[];
}
/**
 * A backdrop is one scenery thing present in many rooms (ADR-374 D1): the
 * sky over a landing field, the sea along a coast. It lives in the first
 * room of its list, like any thing, and is present at the others the way a
 * door is present at its far side — visible and reachable, never listed.
 *
 * Read by `PresenceBehavior`, which the scope rule and the visibility gates
 * consult. Carries no state of its own beyond the room list.
 */
export declare class BackdropTrait implements ITrait, IBackdropData {
    static readonly type: "if.trait.backdrop";
    readonly type: "if.trait.backdrop";
    roomIds: string[];
    constructor(data?: IBackdropData);
}
```

### traits/scent/scentTrait

```typescript
/**
 * Scent trait — how strongly a thing smells (ADR-392 D5).
 *
 * A thing with this trait has a scent of its own; `strength` says how far
 * it carries. The scope layer reads it: a `strong` scent escapes a closed
 * container, a `moderate` or `faint` one does not. A thing without the
 * trait still has the implicit faint scent of its kind (an edible, an
 * actor) or none at all; that fallback is the scope layer's, not this
 * trait's.
 *
 * `descriptionId` is reserved for the per-sense prose line the
 * senses round adds (what the thing smells of); nothing reads it yet.
 *
 * Pure data (ADR-346 D1): a default, no policing.
 *
 * Public interface: ScentTrait, IScentData, ScentStrength.
 * Owner context: @sharpee/world-model — sensory traits.
 */
import { ITrait } from '../trait.js';
/** How far a scent carries: `strong` escapes a closed container, the others do not. */
export type ScentStrength = 'faint' | 'moderate' | 'strong';
export interface IScentData {
    /** How strongly the thing smells; defaults to `moderate` */
    strength?: ScentStrength;
    /** Message id of what it smells of; reserved for the senses round, unread today */
    descriptionId?: string;
}
/**
 * Scent trait — a thing that smells, and how strongly.
 */
export declare class ScentTrait implements ITrait, IScentData {
    static readonly type: "if.trait.scent";
    readonly type: "if.trait.scent";
    strength: ScentStrength;
    descriptionId?: string;
    constructor(data?: IScentData);
}
```

### traits/sounding/soundingTrait

```typescript
/**
 * Sounding trait — a thing that makes a sound of its own, and how loud (ADR-392 D5).
 *
 * `tier` is ADR-172's `VolumeTier`, the same ruler a `play sound` or a
 * shouted line is measured on, so "a loud thing" and "a loud sound" mean
 * one thing. The scope layer reads it: a thing at `raised` or above is
 * heard from inside a closed container, a quieter one is not. Propagation
 * between rooms stays ADR-172's.
 *
 * `descriptionId` is reserved for the per-sense prose line the senses
 * round adds (what the thing sounds like); nothing reads it yet.
 *
 * Pure data (ADR-346 D1): a default, no policing.
 *
 * Public interface: SoundingTrait, ISoundingData.
 * Owner context: @sharpee/world-model — sensory traits.
 */
import type { VolumeTier } from '@sharpee/if-domain';
import { ITrait } from '../trait.js';
export interface ISoundingData {
    /** How loud the thing is, on ADR-172's scale; defaults to `normal` */
    tier?: VolumeTier;
    /** Message id of what it sounds like; reserved for the senses round, unread today */
    descriptionId?: string;
}
/**
 * Sounding trait — a thing that sounds, and how loud.
 */
export declare class SoundingTrait implements ITrait, ISoundingData {
    static readonly type: "if.trait.sounding";
    readonly type: "if.trait.sounding";
    tier: VolumeTier;
    descriptionId?: string;
    constructor(data?: ISoundingData);
}
```

### traits/supporter/supporterTrait

```typescript
import { ITrait } from '../trait.js';
/**
 * Supporter trait allows entities to have other entities placed on top of them.
 *
 * This is a pure data structure - all validation and logic
 * should be handled by SupporterBehavior.
 */
export declare class SupporterTrait implements ITrait {
    static readonly type: "supporter";
    readonly type: "supporter";
    /** Capacity constraints for the supporter */
    capacity?: {
        /** Maximum total weight the supporter can hold (in kg) */
        maxWeight?: number;
        /** Maximum number of items that can be placed on the supporter */
        maxItems?: number;
    };
    /** Whether actors can sit/stand/lie on this supporter */
    enterable?: boolean;
    /** Only these entity types can be placed on the supporter */
    allowedTypes?: string[];
    /** These entity types cannot be placed on the supporter */
    excludedTypes?: string[];
    constructor(data?: Partial<SupporterTrait>);
}
```

### traits/supporter/supporterBehavior

```typescript
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
import { IWorldPlacement, IWorldQuery } from '../container/containerBehavior.js';
/**
 * Result of adding an item to a supporter
 */
export interface IAddItemToSupporterResult {
    success: boolean;
    stateChanged: boolean;
    alreadyThere?: boolean;
    noSpace?: boolean;
    wrongType?: boolean;
}
/**
 * Result of removing an item from a supporter
 */
export interface IRemoveItemFromSupporterResult {
    success: boolean;
    stateChanged: boolean;
    notThere?: boolean;
}
/**
 * Behavior for entities that can support other entities on their surface.
 *
 * Handles capacity checks, type restrictions, and weight calculations.
 */
export declare class SupporterBehavior extends Behavior {
    static requiredTraits: "supporter"[];
    /**
     * Check if a supporter can accept an item
     * @returns true if the item can be accepted
     */
    static canAccept(supporter: IFEntity, item: IFEntity, world: IWorldQuery): boolean;
    /**
     * Check capacity constraints
     */
    static checkCapacity(supporter: IFEntity, item: IFEntity, world: IWorldQuery): boolean;
    /**
     * Get total weight on supporter
     * For supporters, we count the total weight of all items including their contents
     */
    static getTotalWeight(supporter: IFEntity, world: IWorldQuery): number;
    /**
     * Get total weight of an item including its contents
     */
    private static getItemTotalWeight;
    /**
     * Get remaining capacity
     */
    static getRemainingCapacity(supporter: IFEntity, world: IWorldQuery): {
        items?: number;
        weight?: number;
    };
    /**
     * Check if the supporter is enterable by actors
     */
    static isEnterable(supporter: IFEntity): boolean;
    /**
     * Get allowed types for this supporter
     */
    static getAllowedTypes(supporter: IFEntity): string[] | undefined;
    /**
     * Get excluded types for this supporter
     */
    static getExcludedTypes(supporter: IFEntity): string[] | undefined;
    /**
     * Put an item on a supporter: when the supporter does not already hold the
     * item, takes its type and has room for it, the item moves onto the
     * supporter. Behaviors own mutations, so this is the one place an item
     * lands on a supporter.
     * @param supporter The supporter receiving the item
     * @param item The item being added
     * @param world The world, for the checks and the move
     * @returns What happened; `success` is true only when the item moved, and a
     *   failure names its reason and leaves the item where it was
     */
    static addItem(supporter: IFEntity, item: IFEntity, world: IWorldPlacement): IAddItemToSupporterResult;
    /**
     * Remove an item from a supporter
     * @param supporter The supporter losing the item
     * @param item The item being removed
     * @param world World query interface
     * @returns Result describing what happened
     */
    static removeItem(supporter: IFEntity, item: IFEntity, world: IWorldQuery): IRemoveItemFromSupporterResult;
}
```

### traits/switchable/switchableTrait

```typescript
import { ITrait } from '../trait.js';
export interface ISwitchableData {
    /** Whether the entity is currently on */
    isOn?: boolean;
    /** Whether the entity starts on */
    startsOn?: boolean;
    /** Power consumption when on (arbitrary units) */
    powerConsumption?: number;
    /** Whether this requires power to operate */
    requiresPower?: boolean;
    /** Whether power is currently available (a story's own flag; ignored when power sources are declared) */
    hasPower?: boolean;
    /**
     * The things that power it (ADR-374 D10): it has power exactly while every
     * one of them is directly inside it. Declaring any implies `requiresPower`.
     */
    powerSourceIds?: string[];
    /** Custom message when turning on */
    onMessage?: string;
    /** Custom message when turning off */
    offMessage?: string;
    /** Custom message when already on */
    alreadyOnMessage?: string;
    /** Custom message when already off */
    alreadyOffMessage?: string;
    /** Custom message when no power available */
    noPowerMessage?: string;
    /** Sound made when switching on */
    onSound?: string;
    /** Sound made when switching off */
    offSound?: string;
    /** Continuous sound while on */
    runningSound?: string;
    /** Time in turns before auto-off (0 = never) */
    autoOffTime?: number;
    /** Turns remaining before auto-off */
    autoOffCounter?: number;
    /** Description when switched on (used by computed description getter on IFEntity) */
    onDescription?: string;
    /** Description when switched off (used by computed description getter on IFEntity) */
    offDescription?: string;
    /**
     * State detail appended to the base description when switched on (ADR-195 S2).
     * Unlike `onDescription` (which *replaces* the description via the computed
     * getter), this is *appended* by the examine `{slot:detail}` channel — the base
     * description stays and the state text follows it. Read by the `state-clauses`
     * registry.
     */
    detailWhenOn?: string;
}
/**
 * Switchable trait for entities that can be turned on and off.
 * Used for lights, machines, devices, etc.
 *
 * This trait contains only data - all switching logic
 * is in SwitchableBehavior.
 */
export declare class SwitchableTrait implements ITrait, ISwitchableData {
    static readonly type: "switchable";
    readonly type: "switchable";
    isOn: boolean;
    startsOn: boolean;
    powerConsumption: number;
    requiresPower: boolean;
    hasPower: boolean;
    powerSourceIds?: string[];
    onMessage?: string;
    offMessage?: string;
    alreadyOnMessage?: string;
    alreadyOffMessage?: string;
    noPowerMessage?: string;
    onSound?: string;
    offSound?: string;
    runningSound?: string;
    autoOffTime: number;
    autoOffCounter: number;
    onDescription?: string;
    offDescription?: string;
    detailWhenOn?: string;
    constructor(data?: ISwitchableData);
}
```

### traits/switchable/switchableBehavior

```typescript
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
import { type ISemanticEvent } from '@sharpee/core';
import type { WorldModel } from '../../world/WorldModel.js';
export interface ISwitchOnResult {
    success: boolean;
    wasOn?: boolean;
    noPower?: boolean;
    autoOffTime?: number;
    powerConsumption?: number;
    runningSound?: string;
    onSound?: string;
    onMessage?: string;
}
export interface ISwitchOffResult {
    success: boolean;
    wasOff?: boolean;
    offSound?: string;
    offMessage?: string;
}
/**
 * Behavior for switchable entities.
 *
 * Handles the logic for turning devices on and off.
 */
export declare class SwitchableBehavior extends Behavior {
    static requiredTraits: "switchable"[];
    /**
     * Whether the device has power (ADR-374 D10). With power sources declared,
     * that is every one of them directly inside it — the battery goes in and
     * comes out by ordinary containment; without, the story's own `hasPower`
     * flag. A device that does not require power always has it.
     *
     * @param entity - The switchable device
     * @param world - The world, for where its power sources are
     * @returns true when the device can run
     */
    static hasPower(entity: IFEntity, world: WorldModel): boolean;
    /**
     * Whether the device is on and has power — running, not merely switched on.
     *
     * @param entity - The switchable device
     * @param world - The world, for its power sources
     * @returns true when it is on and powered
     */
    static isRunning(entity: IFEntity, world: WorldModel): boolean;
    /**
     * Check if the device can be turned on
     */
    static canSwitchOn(entity: IFEntity, world: WorldModel): boolean;
    /**
     * Check if the device can be turned off
     */
    static canSwitchOff(entity: IFEntity): boolean;
    /**
     * Turn the entity on
     * @returns Result object describing what happened
     */
    static switchOn(entity: IFEntity, world: WorldModel): ISwitchOnResult;
    /**
     * Turn the entity off
     * @returns Result object describing what happened
     */
    static switchOff(entity: IFEntity): ISwitchOffResult;
    /**
     * Toggle on/off state
     * @returns Result from either switch on or off
     */
    static toggle(entity: IFEntity, world: WorldModel): ISwitchOnResult | ISwitchOffResult;
    /**
     * Update power state
     * @returns Events if device was forced off due to power loss
     */
    static setPower(entity: IFEntity, hasPower: boolean): ISemanticEvent[];
    /**
     * Process turn-based updates (for auto-off)
     * @returns Events if device auto-turned off
     */
    static updateTurn(entity: IFEntity): ISemanticEvent[];
    /**
     * Check if entity is currently on
     */
    static isOn(entity: IFEntity): boolean;
    /**
     * Get time remaining before auto-off
     */
    static getTimeRemaining(entity: IFEntity): number;
    /**
     * Get power consumption
     */
    static getPowerConsumption(entity: IFEntity): number;
}
```

### traits/wearable/wearableTrait

```typescript
/**
 * Wearable trait — the data of a thing an actor can put on and take off.
 *
 * A wearable is one of two shapes, told apart by `placement` (ADR-392 D1):
 *
 * - **Simple** (`placement` absent): a ring, a badge, a satchel. It is worn or
 *   not, and it never conflicts with or blocks any other wearable.
 * - **Placed** (`placement` present): it sits on a named body part at a
 *   layer. Two placed things on the same part conflict at the same layer and
 *   stack at different layers, outer over inner; an outer thing blocks taking
 *   off the inner one. Both fields of the pair are required together — there
 *   is no half-placed wearable, which is what the old free-standing
 *   `bodyPart`/`layer` fields (defaulted to 'torso' and 1) allowed, and why
 *   the conflict rule could never fire for a constructed trait.
 *
 * The placement pair is the one placement model: the earlier `slot`,
 * `blocksSlots` and `wearableOver` vocabulary, which no action ever read, is
 * retired with ADR-392.
 *
 * Pure data (ADR-346 D1): defaults, no policing. WearableBehavior owns the
 * mutations; stdlib's wearable-shared owns the conflict and layering rules.
 *
 * Public interface: WearableTrait, IWearableData, IWearablePlacement.
 * Owner context: @sharpee/world-model — traits.
 */
import { ITrait } from '../trait.js';
/** Where a placed wearable sits: the body part, and its layer (higher is outer). */
export interface IWearablePlacement {
    /** The body part this is worn on — compared by equality, nothing more. */
    bodyPart: string;
    /** Layer on that part; equal layers conflict, a higher layer is worn over a lower. */
    layer: number;
}
export interface IWearableData {
    /** Whether the item is currently being worn */
    isWorn?: boolean;
    /** ID of who is wearing this (if worn) */
    wornBy?: string;
    /** Where it sits on the body; absent means a simple wearable that never conflicts */
    placement?: IWearablePlacement;
    /** Custom message when wearing this item */
    wearMessage?: string;
    /** Custom message when removing this item */
    removeMessage?: string;
    /** Weight of the item */
    weight?: number;
    /** Bulk of the item */
    bulk?: number;
    /** Whether this item can be removed once worn */
    canRemove?: boolean;
}
/**
 * Wearable trait indicates an entity can be worn by the player.
 * This is the base trait for all wearable items (rings, necklaces, clothing, etc.)
 *
 * This trait contains only data - all logic for wearing/removing
 * is in WearableBehavior.
 */
export declare class WearableTrait implements ITrait, IWearableData {
    static readonly type: "wearable";
    readonly type: "wearable";
    worn: boolean;
    wornBy?: string;
    placement?: IWearablePlacement;
    wearMessage?: string;
    removeMessage?: string;
    weight: number;
    bulk: number;
    canRemove: boolean;
    get isWorn(): boolean;
    set isWorn(value: boolean);
    constructor(data?: IWearableData);
}
```

### traits/edible/edibleTrait

```typescript
import { ITrait } from '../trait.js';
/** Taste quality values */
export type TasteQuality = 'delicious' | 'tasty' | 'good' | 'plain' | 'bland' | 'awful' | 'terrible';
export interface IEdibleData {
    /** Nutrition value (arbitrary units) */
    nutrition?: number;
    /** Number of bites/servings remaining */
    servings?: number;
    /** Whether this is a liquid (drunk vs eaten) */
    liquid?: boolean;
    /** Custom message when eating/drinking */
    consumeMessage?: string;
    /** Whether consuming this has special effects */
    hasEffect?: boolean;
    /** Effect description if hasEffect is true */
    effectDescription?: string;
    /** Weight of the item */
    weight?: number;
    /** Bulk of the item */
    bulk?: number;
    /** Taste quality of the food */
    taste?: TasteQuality;
    /** Array of effect names (e.g., 'poison', 'heal', 'sleep') */
    effects?: string[];
    /** Whether eating this satisfies hunger */
    satisfiesHunger?: boolean;
    /** Whether drinking this satisfies thirst */
    satisfiesThirst?: boolean;
}
/**
 * Edible trait indicates an entity can be eaten or drunk.
 *
 * This trait contains only data - all consumption logic
 * is in EdibleBehavior.
 */
export declare class EdibleTrait implements ITrait, IEdibleData {
    static readonly type: "edible";
    readonly type: "edible";
    nutrition: number;
    servings: number;
    liquid: boolean;
    consumeMessage?: string;
    hasEffect: boolean;
    effectDescription?: string;
    weight: number;
    bulk: number;
    taste?: TasteQuality;
    effects?: string[];
    satisfiesHunger?: boolean;
    satisfiesThirst?: boolean;
    constructor(data?: IEdibleData);
}
```

### traits/edible/edibleBehavior

```typescript
/**
 * edibleBehavior.ts — the rules for a thing that is eaten or drunk: whether
 * it can be consumed, consuming one serving, and taking it out of the world
 * once nothing is left of it. The trait holds the data; every change to it,
 * and the removal, is made here.
 *
 * Public interface: EdibleBehavior (`canConsume`, `consume`,
 * `removeIfFinished`, `isEmpty`, and the read accessors).
 * Owner context: @sharpee/world-model, the edible trait.
 *
 * References:
 * - ADR-213 — `world.removeEntity` is the removed-from-play seam.
 */
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
import type { WorldModel } from '../../world/WorldModel.js';
import { TasteQuality } from './edibleTrait.js';
import { type ISemanticEvent } from '@sharpee/core';
/**
 * Behavior for edible entities.
 *
 * Handles the logic for consuming food and drink.
 */
export declare class EdibleBehavior extends Behavior {
    static requiredTraits: "edible"[];
    /**
     * Check if an item can be consumed
     */
    static canConsume(item: IFEntity): boolean;
    /**
     * Consume the item
     * @returns Events describing what happened
     */
    static consume(item: IFEntity, actor: IFEntity): ISemanticEvent[];
    /**
     * Take a finished item out of the world: one with no serving left is
     * removed, so it is gone from whoever held it and from every lookup by id.
     * An item with a serving left is untouched.
     *
     * The caller keeps its reference to the entity, whose traits stay readable
     * after the removal, so a report built from that reference still names it.
     *
     * @param item the edible item, after a consume
     * @param world the world the item is in
     * @returns true when the item was removed, false when a serving remains
     * @throws if the item has no edible trait
     */
    static removeIfFinished(item: IFEntity, world: WorldModel): boolean;
    /**
     * Check if item is fully consumed
     */
    static isEmpty(item: IFEntity): boolean;
    /**
     * Check if this is a liquid
     */
    static isLiquid(item: IFEntity): boolean;
    /**
     * Get nutrition value
     */
    static getNutrition(item: IFEntity): number;
    /**
     * Get remaining servings
     */
    static getServings(item: IFEntity): number;
    /**
     * Check if consuming has special effects
     */
    static hasEffect(item: IFEntity): boolean;
    /**
     * Get taste quality
     */
    static getTaste(item: IFEntity): TasteQuality | undefined;
    /**
     * Get effects array
     */
    static getEffects(item: IFEntity): string[] | undefined;
    /**
     * Check if item has a specific effect
     */
    static hasSpecificEffect(item: IFEntity, effect: string): boolean;
    /**
     * Check if eating satisfies hunger
     */
    static satisfiesHunger(item: IFEntity): boolean | undefined;
}
```

### traits/door/doorTrait

```typescript
import { ITrait } from '../trait.js';
/**
 * Door trait marks an entity as a connection between rooms.
 *
 * A door may be **one-sided**: `room2` is the destination, and a story is free to
 * declare the door before it knows where it leads, filling the destination in later
 * (`WorldModel.connectRooms` does exactly that). `room1` is likewise optional, for a
 * door composed before it is placed. Neither is policed here.
 *
 * This is a pure data structure - all validation and logic
 * should be handled by DoorBehavior.
 */
export declare class DoorTrait implements ITrait {
    static readonly type: "door";
    readonly type: "door";
    /** First room this door connects (an entity ID, not a name) — unset until placed. */
    room1?: string;
    /** Second room this door connects (an entity ID, not a name) — unset on a one-sided door. */
    room2?: string;
    /** Whether the door can be traversed in both directions */
    bidirectional: boolean;
    constructor(data?: Partial<DoorTrait>);
}
```

### traits/door/doorBehavior

```typescript
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
/**
 * Behavior for door entities.
 *
 * Handles the logic for doors that connect two rooms.
 */
export declare class DoorBehavior extends Behavior {
    static requiredTraits: "door"[];
    /**
     * Get the rooms this door connects
     */
    static getRooms(door: IFEntity): [string | undefined, string | undefined];
    /**
     * Get the other room when coming from a specific room
     * @returns The other room ID, or undefined if the door doesn't connect to the current room
     */
    static getOtherRoom(door: IFEntity, currentRoom: string): string | undefined;
    /**
     * Check if the door can be traversed in both directions
     */
    static isBidirectional(door: IFEntity): boolean;
    /**
     * Check if the door connects two specific rooms (in any order)
     */
    static connects(door: IFEntity, room1: string, room2: string): boolean;
    /**
     * Check if the door connects to a specific room
     */
    static connectsTo(door: IFEntity, roomId: string): boolean;
    /**
     * Get the entry room (for one-way doors)
     * This is the room you can enter from
     */
    static getEntryRoom(door: IFEntity): string | undefined;
    /**
     * Get the exit room (for one-way doors)
     * This is the room you exit to
     */
    static getExitRoom(door: IFEntity): string | undefined;
}
```

### traits/actor/actorTrait

```typescript
import { ITrait } from '../trait.js';
/**
 * Full pronoun set for animate entities (ADR-089)
 */
export interface PronounSet {
    /** Nominative case: "he", "she", "they", "xe" */
    subject: string;
    /** Accusative case: "him", "her", "them", "xem" */
    object: string;
    /** Possessive pronoun (standalone): "his", "hers", "theirs", "xyrs" */
    possessive: string;
    /** Possessive adjective (before noun): "his", "her", "their", "xyr" */
    possessiveAdj: string;
    /** Reflexive: "himself", "herself", "themselves", "xemself" */
    reflexive: string;
    /** Verb agreement: 'singular' or 'plural' (they takes plural verbs) */
    verbForm: 'singular' | 'plural';
}
/**
 * Standard pronoun sets (ADR-089)
 */
export declare const PRONOUNS: {
    readonly HE_HIM: PronounSet;
    readonly SHE_HER: PronounSet;
    readonly THEY_THEM: PronounSet;
    readonly XE_XEM: PronounSet;
    readonly ZE_ZIR: PronounSet;
    readonly ZE_HIR: PronounSet;
    readonly EY_EM: PronounSet;
    readonly FAE_FAER: PronounSet;
};
/**
 * Standard honorifics/titles (ADR-089)
 */
export declare const HONORIFICS: {
    readonly MR: 'Mr.';
    readonly MRS: 'Mrs.';
    readonly MS: 'Ms.';
    readonly MX: 'Mx.';
    readonly MISS: 'Miss';
    readonly DR: 'Dr.';
    readonly PROF: 'Prof.';
};
/**
 * Grammatical gender for localization (ADR-089)
 * Separate from pronouns - used for agreement in gendered languages
 */
export type GrammaticalGender = 'masculine' | 'feminine' | 'neuter' | 'common';
/**
 * Interface for the Actor trait data
 */
export interface IActorTrait {
    /** Whether this actor is the player character */
    isPlayer?: boolean;
    /** Whether this actor can be controlled by the player */
    isPlayable?: boolean;
    /** Current state/mood of the actor */
    state?: string;
    /**
     * Pronouns for this actor. Can be:
     * - A single PronounSet (most common)
     * - An array of PronounSets for people who use multiple (e.g., he/they)
     *   First in array is "primary" for parser resolution; all are valid
     */
    pronouns?: PronounSet | PronounSet[];
    /** Optional honorific/title: "Mr.", "Ms.", "Mx.", "Dr.", etc. */
    honorific?: string;
    /**
     * Semantic gender for grammatical agreement in gendered languages.
     * IMPORTANT: Separate from pronouns! A they/them person may specify
     * 'masculine' for French "il" agreement.
     */
    grammaticalGender?: GrammaticalGender;
    /**
     * Brief description for disambiguation prompts.
     * Example: "the tall woman", "the barista", "your friend Sam"
     */
    briefDescription?: string;
    /** Inventory capacity - actors can carry items */
    capacity?: {
        maxItems?: number;
        maxWeight?: number;
        maxVolume?: number;
    };
    /** Only these entity types can be carried by the actor */
    allowedTypes?: string[];
    /** These entity types cannot be carried by the actor */
    excludedTypes?: string[];
    /** Custom properties for game-specific actor data */
    customProperties?: Record<string, any>;
}
/**
 * Trait for entities that can act in the world (player, NPCs, etc.)
 *
 * Actors can:
 * - Perform actions
 * - Hold inventory (actors inherently have container functionality)
 * - Move between locations
 * - Interact with objects
 *
 * Like rooms, actors have built-in container functionality for their inventory.
 * The actual containment relationships are stored in the SpatialIndex.
 */
export declare class ActorTrait implements ITrait, IActorTrait {
    static readonly type: "actor";
    readonly type: "actor";
    isPlayer: boolean;
    isPlayable: boolean;
    state?: string;
    /** Pronouns - defaults to they/them (ADR-089) */
    pronouns: PronounSet | PronounSet[];
    /** Optional honorific/title */
    honorific?: string;
    /** Grammatical gender for localization */
    grammaticalGender?: GrammaticalGender;
    /** Brief description for disambiguation */
    briefDescription?: string;
    capacity?: {
        maxItems?: number;
        maxWeight?: number;
        maxVolume?: number;
    };
    allowedTypes?: string[];
    excludedTypes?: string[];
    readonly isTransparent: boolean;
    readonly enterable: boolean;
    customProperties?: Record<string, any>;
    constructor(data?: Partial<IActorTrait>);
    /**
     * Get the primary pronoun set (first if array, or the single set)
     */
    getPrimaryPronouns(): PronounSet;
    /**
     * Set pronouns for this actor
     */
    setPronouns(pronouns: PronounSet | PronounSet[]): void;
    /**
     * Set inventory limits
     */
    setInventoryLimit(limit: Partial<{
        maxItems?: number;
        maxWeight?: number;
        maxVolume?: number;
    }>): void;
    /**
     * Set custom property
     */
    setCustomProperty(key: string, value: any): void;
    /**
     * Get custom property
     */
    getCustomProperty(key: string): any;
}
```

### traits/actor/actorBehavior

```typescript
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
import { ActorTrait } from './actorTrait.js';
import { IWorldQuery } from '../container/containerBehavior.js';
import { type EntityId } from '@sharpee/core';
/**
 * Result of a take item operation
 */
export interface ITakeItemResult {
    success: boolean;
    alreadyHeld?: boolean;
    tooHeavy?: boolean;
    inventoryFull?: boolean;
    cantTake?: boolean;
    needsRemoval?: boolean;
    fromContainer?: string;
    stateChanged?: boolean;
}
/**
 * Result of a drop item operation
 */
export interface IDropItemResult {
    success: boolean;
    notHeld?: boolean;
    stillWorn?: boolean;
    containerFull?: boolean;
    stateChanged?: boolean;
}
/**
 * Behavior for actors in the world.
 *
 * Handles inventory management, movement validation, and actor-specific logic.
 */
export declare class ActorBehavior extends Behavior {
    static requiredTraits: "actor"[];
    /**
     * Check if this is the player character
     */
    static isPlayer(entity: IFEntity): boolean;
    /**
     * Check if this actor can be controlled by the player
     */
    static isPlayable(entity: IFEntity): boolean;
    /**
     * Get actor's pronouns
     */
    static getPronouns(entity: IFEntity): ActorTrait['pronouns'];
    /**
     * Get a specific pronoun
     */
    static getPronoun(entity: IFEntity, type: keyof ActorTrait['pronouns']): string;
    /**
     * Check if actor can carry an item
     */
    static canCarry(actor: IFEntity, item: IFEntity, world: IWorldQuery): boolean;
    /**
     * Get total weight of carried items
     */
    static getCarriedWeight(actor: IFEntity, world: IWorldQuery): number;
    /**
     * Get total volume of carried items
     */
    static getCarriedVolume(actor: IFEntity, world: IWorldQuery): number;
    /**
     * Get remaining carrying capacity
     */
    static getRemainingCapacity(actor: IFEntity, world: IWorldQuery): {
        items?: number;
        weight?: number;
        volume?: number;
    };
    /**
     * Check if actor is holding a specific item
     */
    static isHolding(actor: IFEntity, itemId: EntityId, world: IWorldQuery): boolean;
    /**
     * Get actor's current state
     */
    static getState(entity: IFEntity): string | undefined;
    /**
     * Set actor's state
     */
    static setState(entity: IFEntity, state: string | undefined): void;
    /**
     * Get custom property value
     */
    static getCustomProperty(entity: IFEntity, key: string): any;
    /**
     * Set custom property value
     */
    static setCustomProperty(entity: IFEntity, key: string, value: any): void;
    /**
     * Find the player actor in a collection of entities
     */
    static findPlayer(entities: IFEntity[]): IFEntity | undefined;
    /**
     * Check if an actor can take an item (capacity validation)
     * @param actor The actor trying to take the item
     * @param item The item being taken
     * @param world World query interface
     * @returns True if the actor can take the item
     */
    static canTakeItem(actor: IFEntity, item: IFEntity, world: IWorldQuery): boolean;
    /**
     * Have an actor take an item
     * @param actor The actor taking the item
     * @param item The item being taken
     * @param world World query interface
     * @returns Result describing what happened
     */
    static takeItem(actor: IFEntity, item: IFEntity, world: IWorldQuery): ITakeItemResult;
    /**
     * Have an actor drop an item
     * @param actor The actor dropping the item
     * @param item The item being dropped
     * @param world World query interface
     * @returns Result describing what happened
     */
    static dropItem(actor: IFEntity, item: IFEntity, world: IWorldQuery): IDropItemResult;
}
```

### traits/actor/playerRole

```typescript
/**
 * playerRole.ts — the player role's own vocabulary (ADR-327 D9/D10).
 *
 * Public interface: `addPlayerRoleVocabulary`, `movePlayerRoleVocabulary`.
 *
 * Owner context: world-model. The self words name whoever is currently
 * playing, not a particular character — so they belong to the ROLE and travel
 * with it when the role moves. The words themselves are the language's
 * (ADR-387 D2): the engine hands them in from the world's language words at
 * install and on `switchPlayer`, and this module holds no English.
 */
import type { IFEntity } from '../../entities/if-entity.js';
/**
 * Give an entity the role's vocabulary.
 *
 * @param entity the entity taking the player role
 * @param selfWords the language's self words (the world's language words)
 * @returns nothing; the entity's IdentityTrait gains any missing role alias.
 *   An entity with no IdentityTrait is left alone — it has no alias list to
 *   add to, and inventing one would fabricate a name for it.
 */
export declare function addPlayerRoleVocabulary(entity: IFEntity, selfWords: readonly string[]): void;
/**
 * Move the role's vocabulary from the outgoing player character to the incoming
 * one (ADR-327 Q2, ruled 2026-08-26).
 *
 * Without this, `x me` keeps naming the character who used to be the PC after
 * every switch — the aliases live on the entity's IdentityTrait, which
 * `syncPlayerState` does not touch.
 *
 * @param from the outgoing PC, or null on the first assignment
 * @param to the incoming PC
 * @param selfWords the language's self words (the world's language words)
 */
export declare function movePlayerRoleVocabulary(from: IFEntity | null | undefined, to: IFEntity, selfWords: readonly string[]): void;
```

### traits/attached/attachedTrait

```typescript
/**
 * Attached trait implementation
 */
import { ITrait } from '../trait.js';
export interface IAttachedData {
    /**
     * What this is attached to (entity ID)
     */
    attachedTo?: string;
    /**
     * How it's attached
     */
    attachmentType?: 'glued' | 'nailed' | 'screwed' | 'tied' | 'welded' | 'magnetic' | 'stuck';
    /**
     * Whether it can be detached by pulling
     */
    detachable?: boolean;
    /**
     * Force required to detach (if detachable)
     */
    detachForce?: number;
    /**
     * Whether it's currently loose
     */
    loose?: boolean;
    /**
     * Sound when detached
     */
    detachSound?: string;
    /**
     * What happens when detached
     */
    onDetach?: {
        breaksObject?: boolean;
        breaksAttachment?: boolean;
        leavesResidue?: boolean;
    };
}
/**
 * Attached trait for objects that are attached, fastened, or connected to something
 *
 * This trait contains only data - attaching and detaching are AttachedBehavior's
 * (ADR-373 D1, D6), which tying, untying, pulling and the story loader call.
 */
export declare class AttachedTrait implements ITrait, IAttachedData {
    static readonly type: "attached";
    readonly type: "attached";
    attachedTo?: string;
    attachmentType: 'glued' | 'nailed' | 'screwed' | 'tied' | 'welded' | 'magnetic' | 'stuck';
    detachable: boolean;
    detachForce?: number;
    loose: boolean;
    detachSound?: string;
    onDetach?: {
        breaksObject?: boolean;
        breaksAttachment?: boolean;
        leavesResidue?: boolean;
    };
    constructor(data?: IAttachedData);
}
```

### traits/attached/attachedBehavior

```typescript
/**
 * Behavior for attached entities (ADR-373 D1, D6) — the one owner of an
 * attachment's mutations: tying or fastening a thing to an anchor, and
 * pulling or untying it free.
 *
 * Public interface: AttachedBehavior (isAttached, isDetachable, anchorOf,
 * attach, detach), IDetachResult.
 * Owner context: @sharpee/world-model / traits
 */
import { Behavior } from '../../behaviors/behavior.js';
import { IFEntity } from '../../entities/if-entity.js';
import { IAttachedData } from './attachedTrait.js';
/** Result of detaching an entity. */
export interface IDetachResult {
    /** Whether the entity was freed */
    success: boolean;
    /** The anchor it was attached to, when it was attached */
    anchorId?: string;
    /** Why it was not freed: not attached at all, or attached and not detachable */
    reason?: 'not_attached' | 'not_detachable';
}
/**
 * Attachment rules. An entity is attached while its `AttachedTrait` names an
 * anchor and is not `loose`; detaching clears the anchor and leaves the
 * entity where it is.
 */
export declare class AttachedBehavior extends Behavior {
    static requiredTraits: "attached"[];
    /**
     * Whether the entity is held fast to an anchor.
     * @param entity The entity to test
     * @returns true when it carries an anchor and is not loose
     */
    static isAttached(entity: IFEntity): boolean;
    /**
     * Whether an attached entity can be pulled or untied free.
     * @param entity The entity to test
     * @returns true when it is attached and detachable
     */
    static isDetachable(entity: IFEntity): boolean;
    /**
     * The anchor's entity id, when the entity is attached.
     * @param entity The entity to read
     * @returns The anchor id, or undefined
     */
    static anchorOf(entity: IFEntity): string | undefined;
    /**
     * Attach the entity to an anchor, adding the trait when it has none.
     * @param entity The entity to attach
     * @param anchorId The anchor's entity id
     * @param attachmentType How it is attached
     * @param detachable Whether it can be pulled or untied free
     * @throws Error when the entity would be attached to itself
     */
    static attach(entity: IFEntity, anchorId: string, attachmentType: NonNullable<IAttachedData['attachmentType']>, detachable: boolean): void;
    /**
     * Free a detachable attached entity: clears its anchor, leaves it in place.
     * @param entity The entity to free
     * @returns success with the former anchor, or the refusal reason; nothing
     *          changes on a refusal
     */
    static detach(entity: IFEntity): IDetachResult;
}
```

### traits/button/buttonTrait

```typescript
/**
 * Button trait implementation
 */
import { ITrait } from '../trait.js';
export interface IButtonData {
    /**
     * Whether the button stays pressed or pops back
     */
    latching?: boolean;
    /**
     * Color of the button (for descriptive purposes)
     */
    color?: string;
    /**
     * Size of the button
     */
    size?: 'tiny' | 'small' | 'medium' | 'large';
    /**
     * Shape of the button
     */
    shape?: 'round' | 'square' | 'rectangular' | 'oval';
    /**
     * Material of the button
     */
    material?: string;
    /**
     * Label on the button
     */
    label?: string;
    /**
     * Whether the button is currently pressed (for latching buttons)
     */
    pressed?: boolean;
}
/**
 * Button trait for button-specific properties
 *
 * Buttons should also have the PUSHABLE trait for push behavior.
 * This trait adds button-specific descriptive properties.
 */
export declare class ButtonTrait implements ITrait, IButtonData {
    static readonly type: "button";
    readonly type: "button";
    latching: boolean;
    color?: string;
    size?: 'tiny' | 'small' | 'medium' | 'large';
    shape?: 'round' | 'square' | 'rectangular' | 'oval';
    material?: string;
    label?: string;
    pressed: boolean;
    constructor(data?: IButtonData);
}
```

### traits/moveable-scenery/moveableSceneryTrait

```typescript
/**
 * Moveable scenery trait implementation
 */
import { ITrait } from '../trait.js';
export interface IMoveableSceneryData {
    /**
     * Weight class of the object
     */
    weightClass?: 'light' | 'medium' | 'heavy' | 'immense';
    /**
     * Whether it reveals something when moved
     */
    revealsWhenMoved?: boolean;
    /**
     * Entity ID of what is revealed
     */
    reveals?: string;
    /**
     * Whether it blocks exits in its current position
     */
    blocksExits?: boolean;
    /**
     * Which exits it blocks (direction names)
     */
    blockedExits?: string[];
    /**
     * Whether it has been moved from its original position
     */
    moved?: boolean;
    /**
     * Original room ID (to track if it's been moved between rooms)
     */
    originalRoom?: string;
    /**
     * Sound made when moving
     */
    moveSound?: string;
    /**
     * Whether multiple people are needed to move it
     */
    requiresMultiplePeople?: boolean;
    /**
     * Number of people required
     */
    peopleRequired?: number;
}
/**
 * Moveable scenery trait for large pushable/pullable objects
 *
 * Objects with this trait should also have PUSHABLE and/or PULLABLE
 * traits to define how they can be moved. This trait adds properties
 * specific to large moveable scenery objects.
 */
export declare class MoveableSceneryTrait implements ITrait, IMoveableSceneryData {
    static readonly type: "moveableScenery";
    readonly type: "moveableScenery";
    weightClass: 'light' | 'medium' | 'heavy' | 'immense';
    revealsWhenMoved: boolean;
    reveals?: string;
    blocksExits: boolean;
    blockedExits?: string[];
    moved: boolean;
    originalRoom?: string;
    moveSound?: string;
    requiresMultiplePeople: boolean;
    peopleRequired?: number;
    constructor(data?: IMoveableSceneryData);
}
```

### traits/pullable/pullableTrait

```typescript
/**
 * PullableTrait — the marker for a thing that can be pulled.
 *
 * The thing says it can be pulled; what a pull does is the thing's own
 * clause or interceptor to say, and a pull succeeds every time it is tried.
 * The trait itself carries no fields, as `PushableTrait` and `SceneryTrait`
 * do not: every field the old shape carried was read by nothing outside the
 * pulling action (`pullType`, `activates`, `linkedTo`, `pullSound`,
 * `requiresStrength`, `repeatable`, `maxPulls`, `detachesOnPull`,
 * `effects`), and the two the action wrote (`state`, `pullCount`) made a
 * pullable thing pullable exactly once, with nothing to reset it. A story
 * that needs a fire-once guard keeps it on its own trait or says `, once`
 * on its clause; a thing fixed to another is `AttachedTrait`'s.
 *
 * Public interface: PullableTrait.
 * Owner context: world-model — traits.
 *
 * References:
 * - ADR-378 D6a — the same reduction for `PushableTrait`.
 * - GH #706 — the latch that let only the first pull through.
 */
import { ITrait } from '../trait.js';
export declare class PullableTrait implements ITrait {
    static readonly type: "pullable";
    readonly type: "pullable";
}
```

### traits/pushable/pushableTrait

```typescript
/**
 * PushableTrait — the marker for a thing that can be pushed.
 *
 * The thing says it can be pushed; the way says whether a push moves it
 * between rooms (`admits pushing` on the exit line or the room, read by
 * `TraversalBehavior`), and a switchable thing is toggled by the press. The
 * trait itself carries no fields, as `SceneryTrait` does not: every field
 * the old shape carried either moved to the way (`pushDirection`,
 * `revealsPassage` — now `while` on the exit), or was read by nothing
 * (`pushType`, `pushSound`, `requiresStrength`, `repeatable`, `state`,
 * `pushCount`, `maxPushes`, `activates`, `effects`). A story that needs a
 * fire-once guard keeps it on its own trait.
 *
 * Public interface: PushableTrait.
 * Owner context: world-model — traits.
 *
 * References:
 * - ADR-378 D6, D6a — the marker; the way decides the move.
 */
import { ITrait } from '../trait.js';
export declare class PushableTrait implements ITrait {
    static readonly type: "pushable";
    readonly type: "pushable";
}
```

### traits/npc/npcTrait

```typescript
/**
 * NPC Trait (ADR-070)
 *
 * Marks an entity as a Non-Player Character that can act autonomously.
 * NPCs participate in the turn cycle and can have behaviors.
 */
import { ITrait } from '../trait.js';
import { type EntityId } from '@sharpee/core';
/**
 * Interface for NPC trait data
 */
export interface INpcData {
    /**
     * Whether this NPC is hostile to the player.
     * (Life-state — alive/conscious — lives on HealthTrait, ADR-226; hostility moves
     * to disposition in ADR-223 child C.)
     */
    isHostile?: boolean;
    /** Whether this NPC can move between rooms */
    canMove?: boolean;
    /** Rooms this NPC is allowed to enter (undefined = any room) */
    allowedRooms?: EntityId[];
    /** Rooms this NPC cannot enter */
    forbiddenRooms?: EntityId[];
    /** ID of the behavior to use for this NPC */
    behaviorId?: string;
    /** Announce this NPC's movement when it crosses the player's room (default false). */
    announcesMovement?: boolean;
    /**
     * Per-NPC message-ID overrides for movement announcements. Any key left unset
     * falls back to the platform default (npc.leaves / npc.enters / npc.arrives /
     * npc.departs). Override text receives { speaker, direction } params.
     */
    movementMessages?: {
        leaves?: string;
        enters?: string;
        arrives?: string;
        departs?: string;
    };
    /** Conversation state for dialogue */
    conversationState?: string;
    /** Knowledge state - what this NPC knows */
    knowledge?: Record<string, unknown>;
    /** Goal state - what this NPC is trying to do */
    goals?: string[];
    /** Custom NPC properties */
    customProperties?: Record<string, unknown>;
}
/**
 * NPC trait indicates an entity is an autonomous character.
 *
 * NPCs can:
 * - Act during the NPC turn phase
 * - Move between rooms (if canMove is true)
 * - Respond to player actions (speak, attack, observe)
 * - Maintain state across turns
 *
 * The actual behavior logic is defined in NpcBehavior implementations
 * registered with the NpcService.
 */
export declare class NpcTrait implements ITrait, INpcData {
    static readonly type: 'npc';
    readonly type: 'npc';
    isHostile: boolean;
    canMove: boolean;
    allowedRooms?: EntityId[];
    forbiddenRooms?: EntityId[];
    behaviorId?: string;
    announcesMovement: boolean;
    movementMessages?: {
        leaves?: string;
        enters?: string;
        arrives?: string;
        departs?: string;
    };
    conversationState?: string;
    knowledge?: Record<string, unknown>;
    goals?: string[];
    customProperties?: Record<string, unknown>;
    constructor(data?: INpcData);
    /**
     * Check if NPC can enter a specific room
     */
    canEnterRoom(roomId: EntityId): boolean;
    /**
     * Make this NPC hostile
     */
    makeHostile(): void;
    /**
     * Make this NPC non-hostile
     */
    makePassive(): void;
    /**
     * Set a knowledge item
     */
    setKnowledge(key: string, value: unknown): void;
    /**
     * Get a knowledge item
     */
    getKnowledge(key: string): unknown;
    /**
     * Check if NPC knows something
     */
    knows(key: string): boolean;
    /**
     * Add a goal
     */
    addGoal(goal: string): void;
    /**
     * Remove a goal
     */
    removeGoal(goal: string): void;
    /**
     * Check if NPC has a goal
     */
    hasGoal(goal: string): boolean;
    /**
     * Set a custom property
     */
    setCustomProperty(key: string, value: unknown): void;
    /**
     * Get a custom property
     */
    getCustomProperty(key: string): unknown;
}
```

### traits/vehicle/vehicleTrait

```typescript
/**
 * Vehicle Trait - an enterable thing that carries what it holds when it moves
 *
 * Public interface: `VehicleTrait` (data: the movement model `movement`, the
 * player's command sets and the room it is `boardedThrough`), the movement
 * types `VehicleMovement`, `VehicleNoneMovement`,
 * `VehicleLineMovement`, `VehicleStreetsMovement`, `VehicleCompassMovement`,
 * `VehicleFlightMovement`, `VehicleOpenMovement`, their declaration shapes
 * `VehicleMovementConfig`, the type guard `isVehicleTrait`, and the factory
 * `createVehicleTrait`.
 *
 * Owner context: world-model traits. The trait carries exactly what the
 * language can write about a vehicle and nothing else: its movement model,
 * which is the declaration of the vehicle's built-in machine, and the
 * machine's own state as plain fields beside it, so a voyage survives a
 * save with every other trait field. Where the vehicle is, which stop it is
 * at, and whether it holds its riders in or on are read from the world (the
 * vehicle's location) and from `EnterableTrait.preposition`, never copied
 * here.
 *
 * Moving a vehicle moves what it holds: containment is relational, so
 * `WorldModel.moveEntity` on the vehicle carries every held entity at every
 * depth, with no vehicle-specific move.
 *
 * References:
 * - ADR-366 D5, D5a–D5d — the five movement types and what each declares.
 * - ADR-366 D5e, D5g — the machine is the vehicle's own; its state is trait data.
 * - ADR-366 D8, D9 — nothing else on the trait; location is read, never copied.
 * - ADR-366 D4 — moving a vehicle moves what it holds.
 * - ADR-376 D3, D5 — the open model under `use expanses`: heading or course,
 *   a position held only while the vehicle is in the expanse.
 * - ADR-375 D2, D5, D7 — under `use sailing`: a bearing, the pace table by
 *   the angle off the wind, the sails, and irons.
 */
import { ITrait } from '../trait.js';
import type { ExpanseSide, IExpanseCell } from '../expanse/expanseTrait.js';
/** One pace cell of a sailing band (ADR-375 D5): turns per step, or `stopped`. */
export type SailingPace = number | 'stopped';
/** One band of a sailing table (ADR-375 D5, D7): `from` to `to` degrees off the wind, a pace per setting. */
export interface SailingBand {
    from: number;
    to: number;
    /** The setting `null` is the one cell of a vehicle without sails. */
    paces: Array<{
        setting: string | null;
        pace: SailingPace;
    }>;
}
/** The `sailing` block (ADR-375 D5): the bands and the calm row. */
export interface SailingTable {
    bands: SailingBand[];
    calm: SailingPace;
}
/** A vehicle that does not move (ADR-366 D5): a bathtub, a crate the player sits in. */
export interface VehicleNoneMovement {
    kind: 'none';
}
/**
 * The line (ADR-366 D5a): ordered stops the vehicle runs between. GO from
 * inside is refused; the player rides, the world's state or the story drives.
 */
export interface VehicleLineMovement {
    kind: 'line';
    /** Room ids of the stops, in line order. At least two, no repeats. */
    stops: string[];
    /** True for `direction: one-way`: the line is travelled first to last only. */
    oneWay: boolean;
    /** `drive: state` (its `position` rows decide) or `drive: control` (`start`/`stop`). */
    drive: 'state' | 'control';
    /** Turns per step under `drive: control`, one or more. */
    pace?: number;
    /** Machine state: the vehicle is stepping along the line. */
    underWay: boolean;
    /** Machine state: which way along the stops it is travelling. */
    travelDirection: 'onward' | 'back';
    /** Machine state: turns left before the next step. */
    turnsToStep: number;
}
/**
 * The streets (ADR-366 D5b): GO from inside moves the vehicle along the
 * current room's exit when the destination room admits it.
 */
export interface VehicleStreetsMovement {
    kind: 'streets';
}
/**
 * The compass (ADR-366 D5c): the vehicle keeps a heading and moves one room
 * that way every `pace` turns while the way is admitted.
 */
export interface VehicleCompassMovement {
    kind: 'compass';
    drive: 'player' | 'control';
    /** Turns per step, one or more. */
    pace: number;
    /** Machine state: the heading, or null when not under way. */
    heading: string | null;
    /** Machine state: turns left before the next step. */
    turnsToStep: number;
}
/**
 * Free flight (ADR-366 D5d): any destination to any other, nowhere for the
 * trip, then arrival. A flight's step is the whole trip, so its pace is the
 * trip's length (ADR-380 D3).
 */
export interface VehicleFlightMovement {
    kind: 'flight';
    drive: 'player' | 'control';
    /** Room ids the vehicle may fly between. At least two, each once. */
    destinations: string[];
    /** Turns the trip takes, one or more. */
    pace: number;
    /** Machine state: where it is bound, or null when not under way. */
    destination: string | null;
    /** Machine state: turns left in the trip. */
    turnsRemaining: number;
}
/**
 * Open movement (ADR-376 D3, `use expanses`): a position in an expanse
 * rather than a room, stepped `stride` units every `pace` turns along a
 * heading or toward a course. Under way means exactly one of `heading` and
 * `course` is set; at rest both are null. `position` is held only while the
 * vehicle is in the expanse room (D5): at a landmark it is null and the
 * vehicle's location is the one record.
 */
export interface VehicleOpenMovement {
    kind: 'open';
    drive: 'player' | 'control';
    /** Turns per step, one or more. Under sail (`sailing` present) the table sets the pace and this is unread. */
    pace: number;
    /** Units per step, one or more. */
    stride: number;
    /** How far one sees from aboard, in expanse units (D6). */
    sight: number;
    /** What the vehicle shows when seen from a distance (D6, `seen from afar:`). */
    seenFromAfar?: string;
    /**
     * The `sailing` block (ADR-375 D5): present on a sailing vehicle, whose
     * heading is then a bearing and whose pace is the band's.
     */
    sailing?: SailingTable;
    /** `sails:` (ADR-375 D7): the settings, least to most canvas, and the current one (machine state). */
    sails?: {
        settings: string[];
        current: string;
    };
    /**
     * Machine state: the heading — one of the eight compass words, or a
     * bearing in degrees under sail (ADR-375 D2). Null when the vehicle has
     * none; a sailing vehicle keeps its bearing when hove to.
     */
    heading: string | number | null;
    /** Machine state: the cell the vehicle is bound for, or null when not on a course. */
    course: IExpanseCell | null;
    /** Machine state: the coordinates in the expanse (fractional under sail), or null at a landmark (D5). */
    position: IExpanseCell | null;
    /** Machine state: whether the machine is moving the vehicle. */
    underWay: boolean;
    /** Machine state: turns left before the next step. */
    turnsToStep: number;
    /** Machine state: the edge the vehicle stopped at, refusing headings toward it until it steps away (D8). */
    atEdge: ExpanseSide | null;
    /** Machine state (ADR-375 D5): lying still in a `stopped` band under the fullest setting, reported once. */
    inIrons: boolean;
}
/** How a vehicle moves — the declaration of its built-in machine, with the machine's state beside it. */
export type VehicleMovement = VehicleNoneMovement | VehicleLineMovement | VehicleStreetsMovement | VehicleCompassMovement | VehicleFlightMovement | VehicleOpenMovement;
type LineState = 'underWay' | 'travelDirection' | 'turnsToStep';
type CompassState = 'heading' | 'turnsToStep';
type FlightState = 'destination' | 'turnsRemaining';
type OpenState = 'heading' | 'course' | 'position' | 'underWay' | 'turnsToStep' | 'atEdge' | 'inIrons';
/**
 * A model as declared: the machine's state fields are optional and start at
 * rest (not under way, onward, no heading, no destination).
 */
export type VehicleMovementConfig = VehicleNoneMovement | VehicleStreetsMovement | (Omit<VehicleLineMovement, LineState> & Partial<Pick<VehicleLineMovement, LineState>>) | (Omit<VehicleCompassMovement, CompassState> & Partial<Pick<VehicleCompassMovement, CompassState>>) | (Omit<VehicleFlightMovement, FlightState> & Partial<Pick<VehicleFlightMovement, FlightState>>) | (Omit<VehicleOpenMovement, OpenState> & Partial<Pick<VehicleOpenMovement, OpenState>>);
/**
 * Configuration options for VehicleTrait
 */
export interface VehicleTraitConfig {
    /** `movement:` and the lines its type takes (ADR-366 D5). */
    movement?: VehicleMovementConfig;
    /** The player's command sets (`commands:`), present on a player-driven vehicle. */
    commands?: string[];
    /** The room `boarded through:` names (ADR-366 D7), present on a vehicle with rooms aboard. */
    boardedThrough?: string;
}
/**
 * Trait for vehicles - enterable things that transport what they hold
 */
export declare class VehicleTrait implements ITrait {
    static readonly type: "vehicle";
    readonly type: "vehicle";
    /** The movement model (`movement:`); undefined means the vehicle does not move under GO. */
    movement?: VehicleMovement;
    /** The player's command sets (ADR-366 D5i); absent when the player drives nothing. */
    commands?: string[];
    /**
     * The room id `boarded through:` names (ADR-366 D7): `enter` and `board`
     * put the player there. Absent on a vehicle with no rooms aboard, which
     * is entered as any enterable thing is.
     */
    boardedThrough?: string;
    constructor(config?: VehicleTraitConfig);
    /**
     * Build a movement model from its declaration, holding the invariants the analyzer
     * reports first: two stops, none repeated; two destinations, none repeated; a pace, a
     * stride of at least one; an open vehicle on at most one of heading and
     * course. The machine's state starts at rest unless the declaration
     * carries it.
     * @throws when an invariant is broken
     */
    private static buildMovement;
}
/**
 * Type guard for VehicleTrait
 */
export declare function isVehicleTrait(trait: ITrait): trait is VehicleTrait;
/**
 * Factory function for creating VehicleTrait
 */
export declare function createVehicleTrait(config?: VehicleTraitConfig): VehicleTrait;
export {};
```

### traits/vehicle/aboardTrait

```typescript
/**
 * Aboard Trait - a room inside a vehicle, and its exits to outside
 *
 * Public interface: `AboardTrait` (data: the vehicle the room is aboard and
 * the directions that lead outside, each a computed exit whose candidates
 * are the rooms the vehicle can be in), `IAboardData`, `isAboardTrait`.
 *
 * Owner context: world-model traits. A room aboard a vehicle is that
 * vehicle's interior: whoever is in it is aboard for every purpose, and an
 * exit written `to outside` lands wherever the vehicle is. The trait is
 * pure data; the traversal-time answer is the vehicle exit resolver in
 * `vehicleBehavior.ts`, registered per world under this trait's type, as
 * every computed exit's resolver is.
 *
 * References:
 * - ADR-366 D7 — rooms aboard, the boarding room, `<direction> to outside`.
 * - ADR-295 D3, D4 — computed exits: declared candidates, a registered resolver.
 */
import type { DirectionType } from '../../constants/directions.js';
import type { IComputedExitCarrier, IComputedExitDeclaration } from '../room/computedExitContract.js';
import { ITrait } from '../trait.js';
/**
 * One `to outside` exit of a room aboard a vehicle: a computed-exit
 * declaration, whose `via` is the hatch the line named, if any.
 */
export type IOutsideExit = IComputedExitDeclaration;
export interface IAboardData {
    /** The vehicle this room is inside. */
    vehicleId: string;
    /** The directions that lead outside, each with the rooms the vehicle can be in. */
    outside?: Partial<Record<DirectionType, IOutsideExit>>;
}
/**
 * Trait for a room aboard a vehicle. Its `computedExits` are the room's
 * `to outside` exits — one record each, the candidates and the door — so the
 * room behavior's computed-exit lookup finds them without knowing vehicles
 * exist, and the outside-exit resolver reads the door from the same record.
 */
export declare class AboardTrait implements ITrait, IComputedExitCarrier {
    static readonly type: "aboard";
    readonly type: "aboard";
    vehicleId: string;
    /** The `to outside` exits (ADR-366 D7), each a computed-exit declaration (ADR-295 D3) with its door. */
    computedExits: Partial<Record<DirectionType, IOutsideExit>>;
    constructor(data: IAboardData);
}
/**
 * Type guard for AboardTrait
 */
export declare function isAboardTrait(trait: ITrait): trait is AboardTrait;
```

### traits/vehicle/vehicleBehavior

```typescript
/**
 * Vehicle Behavior - the rules a vehicle's movement model decides
 *
 * Public interface: `isVehicle`, `isActorInVehicle`, `getActorVehicle`,
 * `getVehicleOccupants`, `isAboardVehicle`, `getVehicleAboard`,
 * `takesCommandSet` (where an actor rides and what they may say there),
 * `goingFromVehicle` (what GO means from inside),
 * `isUnderWay`, the driving statements `startVehicle`, `stopVehicle` and
 * `sendVehicle`, the machine's per-turn step `stepVehicle` with its result
 * `VehicleStep`, the line model's `isStop`, `currentStop` and
 * `moveVehicleToStop`, and the rooms-aboard half:
 * `vehicleOutsideExitResolver` and `registerVehicleExitResolver` (an exit
 * `to outside` lands where the vehicle is) and `outsideWayOf` with its
 * result `OutsideWay` (which way out traversal grants), the expanse half of
 * exiting and entering: `leaveVehicleIntoExpanse` and `boardFromExpanse`
 * (ADR-376 D9), `edgeAhead`, `edgeRefusalOf` and `edgePhraseOf` (D8), and the sailing half
 * (ADR-375): `turnHeading`, `comeAbout`, `setSails`, `makeSail`,
 * `shortenSail`, `furlSails`, `paceUnderSail`, `windOf`. Each mutation an
 * action may be refused names its refusal as a check that mutates nothing —
 * `comeAboutRefusal`, `sailChangeRefusal`, `edgeRefusalOf` — so actions ask
 * it rather than copy it.
 *
 * Owner context: world-model vehicle behavior. Every answer is read from
 * the world and the trait's model; nothing here keeps a position of its own.
 * Moving a vehicle is `WorldModel.moveEntity`, which carries what the
 * vehicle holds because containment is relational. The stepping functions
 * are the whole of the vehicle's built-in machine: the turn host that calls
 * them once per turn decides nothing about movement.
 *
 * References:
 * - ADR-366 D4 — moving a vehicle moves what it holds.
 * - ADR-366 D5, D5a–D5d — what GO means from inside; what a step is per type.
 * - ADR-366 D5e, D5g — the machine is the vehicle's own; its state is trait data.
 * - ADR-366 D6 — a room admits the steered vehicles it names.
 * - ADR-366 D7 — rooms aboard; `to outside` resolves to the vehicle's room,
 *   and refuses with `vehicle-under-way` while the vehicle is nowhere.
 * - ADR-366 D9 — the vehicle's location is the one fact, read, never copied.
 * - ADR-295 D4 — the exit resolver seam the outside exit rides.
 * - ADR-376 D3, D5, D8, D9, D10 — the open model's step: a path walked cell by
 *   cell, arrival, alongside, the edge, departure from a landmark, the hold
 *   while the player is out.
 * - ADR-375 D2, D3, D5, D7 — a bearing's step, the pace by the angle off the
 *   wind, irons, coming about, the sails.
 */
import type { RandomService } from '@sharpee/core';
import type { ExitResolver } from '../../capabilities/exit-resolver-binding.js';
import type { WorldModel } from '../../world/WorldModel.js';
import type { IFEntity } from '../../entities/if-entity.js';
import { type DirectionType } from '../../constants/directions.js';
import { type TraversalMover, type WayRefusal } from '../../world/TraversalBehavior.js';
import { type ExpanseSide, type ExpanseWind, type IExpanseCell } from '../expanse/expanseTrait.js';
import type { SailingPace } from './vehicleTrait.js';
/**
 * Check if an entity is a vehicle
 */
export declare function isVehicle(entity: IFEntity): boolean;
/**
 * Check if an actor is currently inside a vehicle
 */
export declare function isActorInVehicle(world: WorldModel, actorId: string): boolean;
/**
 * Get the vehicle an actor is in, or undefined if not in a vehicle
 */
export declare function getActorVehicle(world: WorldModel, actorId: string): IFEntity | undefined;
/**
 * Get all actors currently inside a vehicle
 */
export declare function getVehicleOccupants(world: WorldModel, vehicleId: string): IFEntity[];
/**
 * What GO means for an actor, decided by the vehicle they are in (D5).
 * `on-foot`: not in a vehicle, GO is walking. `steers`: GO moves the
 * vehicle (the destination still has to admit it, which the traversal
 * system answers).
 * `rides`: a line vehicle; the player rides and the story drives.
 * `stays`: a vehicle with no movement model does not move under GO.
 */
export type VehicleGoing = {
    kind: 'on-foot';
} | {
    kind: 'steers';
    vehicle: IFEntity;
} | {
    kind: 'rides';
    vehicle: IFEntity;
} | {
    kind: 'stays';
    vehicle: IFEntity;
};
/**
 * Decide what GO means for an actor from where they are.
 *
 * @param world - The world model
 * @param actorId - The actor trying to go
 * @returns on-foot when the actor is not in a vehicle; otherwise the model's answer
 */
export declare function goingFromVehicle(world: WorldModel, actorId: string): VehicleGoing;
/**
 * Whether a vehicle's machine is moving it (ADR-366 D5e): a line stepping
 * along its stops, a compass vehicle on a heading, a flight vehicle on its
 * trip, an open vehicle on a heading or a course. A `none` or streets
 * vehicle is never under way.
 *
 * @param vehicle - A vehicle; false when it has no model
 */
export declare function isUnderWay(vehicle: IFEntity): boolean;
/**
 * `start <vehicle> [heading <direction>]` (ADR-366 D5a, D5c, D5f; ADR-376
 * D3): put the vehicle's machine under way. A line steps from its current
 * stop in its travel direction, turning back at a `both` line's end; a
 * compass vehicle takes the heading; an open vehicle takes one of the eight
 * headings, dropping any course, and leaves its landmark for the expanse
 * at the landmark's cell (D5). The first step comes after `pace` turns;
 * stepping is the machine's per-turn work.
 *
 * @param world - The world model
 * @param vehicle - A line, compass or open vehicle
 * @param heading - The heading, for a compass or open vehicle
 * @returns false when the vehicle cannot start: a one-way line at its end
 *   (`vehicle-at-end`), a compass or open vehicle with no heading, an open
 *   vehicle with a heading that is not one of the eight or that points
 *   toward the edge it is at (D8, the edge's phrase), one outside any
 *   expanse, or a type with no `start`
 */
export declare function startVehicle(world: WorldModel, vehicle: IFEntity, heading?: string | number): boolean;
/**
 * The wind an open vehicle sails in (ADR-375 D4): its expanse's `wind`, or
 * undefined when the expanse carries none or the vehicle is in no expanse.
 */
export declare function windOf(world: WorldModel, vehicle: IFEntity): ExpanseWind | undefined;
/**
 * The pace a sailing vehicle makes now (ADR-375 D5, D7): the cell of its
 * band for the angle off the wind, under its sail setting — or `stopped`.
 * Undefined when the vehicle does not sail or has no heading.
 *
 * @param world - The world model
 * @param vehicle - An open vehicle with a `sailing` table
 * @param setting - A setting to read instead of the current one (the
 *   fullest, for irons)
 */
export declare function paceUnderSail(world: WorldModel, vehicle: IFEntity, setting?: string): SailingPace | undefined;
/**
 * `port <n>` / `starboard <n>` (ADR-375 D3): turn a sailing vehicle's
 * bearing by `degrees` — negative to port, positive to starboard — under
 * way or not; a ship with no bearing yet is taken as pointing north. Only
 * a sailing vehicle turns by degrees.
 *
 * @returns the new bearing, or undefined when the vehicle does not sail
 */
export declare function turnHeading(vehicle: IFEntity, degrees: number): number | undefined;
/** Why `come about` was refused (ADR-375 D3). */
export type ComeAboutRefusal = 'no-wind' | 'cannot';
/**
 * `come about` (ADR-375 D3): tack through the wind — the bearing turns to
 * the same angle off the wind on the other side of it (wind from 45,
 * heading 90, comes about to 0). Refused with `no-wind` aboard a vehicle
 * that does not sail or in a calm, and with `cannot` dead into or dead
 * before the wind, where there is no other side.
 *
 * @returns the new bearing, or the refusal
 */
export declare function comeAbout(world: WorldModel, vehicle: IFEntity): number | ComeAboutRefusal;
/**
 * Why `come about` would be refused now (ADR-375 D3), or undefined when it
 * would tack: `no-wind` aboard a vehicle that does not sail or in a calm,
 * `cannot` dead into or dead before the wind. Mutates nothing — the check an
 * action asks before `comeAbout`.
 */
export declare function comeAboutRefusal(world: WorldModel, vehicle: IFEntity): ComeAboutRefusal | undefined;
/**
 * The bearing a vehicle holds (ADR-375 D2, D3): an open vehicle's heading
 * as degrees, north when it has none; undefined for any other vehicle.
 * Steering `ahead` starts on it; port, starboard and coming about turn from it.
 */
export declare function currentBearing(vehicle: IFEntity): number | undefined;
/**
 * `set the <vehicle>'s sails to <setting>` (ADR-375 D7): the current
 * setting, from the next step. False when the vehicle has no sails or the
 * setting is not one of its own.
 */
export declare function setSails(vehicle: IFEntity, setting: string): boolean;
/** A change to an open vehicle's sails (ADR-375 D7). */
export type SailChange = 'make' | 'shorten' | 'furl';
/** Why a sail change would be refused (ADR-375 D7). */
export type SailChangeRefusal = 'no-sails' | 'at-full' | 'already-furled';
/**
 * Why a sail change would be refused now, or undefined when it would take:
 * `no-sails` on a vehicle without them, `at-full` making sail at the fullest
 * setting, `already-furled` shortening or furling at the first. Mutates
 * nothing — the check an action asks before the change.
 */
export declare function sailChangeRefusal(vehicle: IFEntity, change: SailChange): SailChangeRefusal | undefined;
/** `make sail` (ADR-375 D7): one setting up. False when `sailChangeRefusal` refuses it. */
export declare function makeSail(vehicle: IFEntity): boolean;
/** `shorten sail` (ADR-375 D7): one setting down. False when `sailChangeRefusal` refuses it. */
export declare function shortenSail(vehicle: IFEntity): boolean;
/** `furl sails` (ADR-375 D7): to the first setting. False when `sailChangeRefusal` refuses it. */
export declare function furlSails(vehicle: IFEntity): boolean;
/**
 * The edge an open vehicle is at when a way with any component toward it is
 * asked for (ADR-376 D8), or undefined when the way is open. The actions
 * read it to refuse with the edge's phrase before `startVehicle` or
 * `sendVehicle` would.
 *
 * @param vehicle - An open vehicle
 * @param vector - The direction's components, x east and y north (a
 *   heading's unit vector, or the signs of a course's first leg)
 */
export declare function edgeAhead(vehicle: IFEntity, vector: IExpanseCell): ExpanseSide | undefined;
/**
 * The refusal of a way toward the edge an open vehicle is at (ADR-376 D8),
 * or undefined when the way is open: the side, and the edge's phrase when
 * the story gave one (the expanse borrows the exit message key for its side).
 * Steering and setting a course both refuse on it, each in its own words.
 *
 * @param world - The world model
 * @param vehicle - An open vehicle
 * @param vector - The way asked for, as a direction vector
 */
export declare function edgeRefusalOf(world: WorldModel, vehicle: IFEntity, vector: IExpanseCell): {
    side: ExpanseSide;
    message?: string;
} | undefined;
/**
 * The phrase the story wrote for one edge of an expanse (ADR-376 D8), or
 * undefined for an unwritten side, which reads the stock line. The expanse
 * borrows the exit message key for its side, so the phrase is resolved
 * where every blocked way's is, each time it is asked: a varied phrase
 * varies. The one lookup steering, setting a course and the machine share.
 *
 * @param world - The world model
 * @param expanse - The expanse entity
 * @param side - The edge
 */
export declare function edgePhraseOf(world: WorldModel, expanse: IFEntity, side: ExpanseSide): string | undefined;
/**
 * `stop <vehicle>` (ADR-366 D5f; ADR-376 D3): take the vehicle's machine
 * out of the way where it is — a line halts at its stop, a compass vehicle
 * loses its heading, an open vehicle loses heading and course and keeps
 * its position.
 *
 * @returns false when the type has no `stop`
 */
export declare function stopVehicle(vehicle: IFEntity): boolean;
/**
 * `send <vehicle> to <destination>` (ADR-366 D5d; ADR-376 D3): a flight
 * vehicle leaves its room and is nowhere for the trip, then arrives; an
 * open vehicle takes a course for a landmark's cell or a cell of its
 * expanse, dropping any heading, and leaves its landmark for the expanse
 * (D5). The departure and the arrival are the machine's per-turn work; this
 * records where it is bound.
 *
 * @param world - The world model
 * @param vehicle - A flight or open vehicle
 * @param destination - A room id (a flight destination, or an open vehicle's
 *   landmark), or a cell for an open vehicle
 * @returns false when the vehicle takes no `send`, the room is not one of
 *   its destinations or landmarks, the cell lies outside its expanse
 *   (`coordinates-outside-expanse`), the course's first leg heads into the
 *   edge it is at (D8), or the vehicle is in no expanse
 */
export declare function sendVehicle(world: WorldModel, vehicle: IFEntity, destination: string | IExpanseCell): boolean;
/**
 * The resolver for a room aboard a vehicle (ADR-366 D7): an exit `to
 * outside` leads to the room the vehicle is in, through the door the line
 * named, and is blocked with `vehicle-under-way` while the vehicle is nowhere.
 * Defers to static topology for a direction the trait does not declare.
 */
export declare const vehicleOutsideExitResolver: ExitResolver;
/**
 * Register the outside-exit resolver on a world. Idempotent; a story that
 * has rooms aboard a vehicle registers it at load.
 */
export declare function registerVehicleExitResolver(world: WorldModel): void;
/** The way between a room aboard and outside, as traversal answers it. */
export type OutsideWay = 
/** The room has no `to outside` exit. */
{
    kind: 'none';
}
/** Traversal grants exactly this one. */
 | {
    kind: 'way';
    key: DirectionType;
}
/** Traversal grants none: the first way's refusal. */
 | {
    kind: 'refused';
    key: DirectionType;
    reason: WayRefusal;
    message?: string;
    door?: IFEntity;
}
/** Traversal grants more than one: the platform does not choose. */
 | {
    kind: 'ambiguous';
    keys: DirectionType[];
};
/**
 * The way between a room aboard a vehicle and outside (ADR-366 D7;
 * alignment findings F9, F10, David's Q2 answer). Leaving (`'out'`),
 * traversal is asked of each `to outside` exit and the one it grants is the
 * way. Boarding (`'in'`) takes the same ways in reverse, so it reads the
 * gates that hold in both directions — the way exists (its `while`) and its
 * hatch is neither closed nor locked — but not a blocked line, which is
 * written for one side and, as ADR-378 has it, never carried to the other.
 * With none granted, the first way's refusal is the answer; with more than
 * one, the way is ambiguous — no declaration order decides.
 *
 * @param world - The world model
 * @param room - A room aboard a vehicle (anything else has no outside way)
 * @param mover - Who is taking it: the walker leaving, or the one boarding
 * @param side - `'out'` leaving the vehicle, `'in'` boarding it
 */
export declare function outsideWayOf(world: WorldModel, room: IFEntity, mover: TraversalMover, side?: 'out' | 'in'): OutsideWay;
/**
 * Whether a room is one of a line vehicle's stops.
 *
 * @param vehicle - A vehicle; false when it has no line model
 * @param roomId - The room to test
 */
export declare function isStop(vehicle: IFEntity, roomId: string): boolean;
/**
 * The stop a line vehicle is at, read from its location (D9).
 *
 * @returns the stop's room id, or undefined when the vehicle has no line or is between stops
 */
export declare function currentStop(world: WorldModel, vehicle: IFEntity): string | undefined;
/**
 * Move a line vehicle, and everything it holds, to one of its stops (D5a).
 *
 * @param world - The world model
 * @param vehicle - A vehicle with a line model
 * @param stopId - The stop to move to
 * @throws when the vehicle has no line or the room is not one of its stops
 */
export declare function moveVehicleToStop(world: WorldModel, vehicle: IFEntity, stopId: string): void;
/**
 * Whether an entity is aboard a vehicle: inside it at any depth, or in a
 * room aboard it (D7). An actor in a box in the hold is aboard the ship.
 *
 * @param world - The world model
 * @param entityId - The entity to test, usually an actor
 * @param vehicleId - The vehicle
 */
export declare function isAboardVehicle(world: WorldModel, entityId: string, vehicleId: string): boolean;
/**
 * What one turn of the vehicle's machine did (D5e): it reached a room
 * (`vehicle-arrived`, a stop, the room in its heading, its destination, or
 * a landmark), it ran out of way or reached its course and took itself out
 * of the way (`vehicle-stopped`, reported once), it left its room for the
 * trip (`departed`, which no stock line reports: the fold is the
 * author's sequence on `becomes under way`), it came alongside a floating
 * thing and stopped (`vehicle-alongside`, ADR-376 D10), or it reached an
 * edge of its expanse and stopped (`expanse-edge` or the edge's own phrase,
 * which `edgePhraseOf` answers at report time, ADR-376 D8).
 */
export type VehicleStep = {
    kind: 'arrived';
    roomId: string;
} | {
    kind: 'stopped';
} | {
    kind: 'departed';
} | {
    kind: 'alongside';
    thingId: string;
} | {
    kind: 'edge';
    side: ExpanseSide;
    sailing?: boolean;
}
/** ADR-375 D5: a sailing vehicle lies in irons, reported once. */
 | {
    kind: 'in-irons';
};
/**
 * One turn of the vehicle's built-in machine (ADR-366 D5e). The types share
 * one machine and differ only in what a step is (D5f): a line steps to the
 * next stop or to where its `position` block says, a compass vehicle steps
 * along the exit in its heading, a flight vehicle leaves, is nowhere for
 * the trip, and arrives. Every move is `WorldModel.moveEntity`, so what
 * the vehicle holds comes along (D4), and every piece of machine state
 * written here is a trait field (D5g).
 *
 * @param world - The world model
 * @param vehicle - A vehicle; nothing happens without a model that moves
 * @param positionAnswer - For a `drive: state` line, the stop its
 *   `position` block names this turn; the caller evaluates the block,
 *   since its guards are code the trait cannot hold. Ignored by every
 *   other model.
 * @param random - The session's random service, which a computed way's
 *   resolver may draw on (ADR-295 D4); world-model never makes one. Needed
 *   only when a compass vehicle's heading meets a computed way.
 * @returns what the step did, or undefined when the vehicle stayed put
 * @throws Error when a compass vehicle meets a computed way and no random
 *   service was passed (a host wiring defect, never a silent stop)
 */
export declare function stepVehicle(world: WorldModel, vehicle: IFEntity, positionAnswer?: string, random?: RandomService): VehicleStep | undefined;
/**
 * ADR-376 D9: an actor leaves an open vehicle that is positioned in its
 * expanse. They are put in the expanse room holding the vehicle's cell on
 * a floating trait of their own (added when they have none), so the
 * machine holds while they are out and `enter` reaches any open vehicle in
 * that cell. Nothing happens when the vehicle is at a landmark or
 * anywhere else: the caller's ordinary exit applies.
 *
 * @param world - The world model
 * @param actor - The actor leaving
 * @param vehicle - The open vehicle they are in
 * @returns true when the actor was put out into the expanse
 */
export declare function leaveVehicleIntoExpanse(world: WorldModel, actor: IFEntity, vehicle: IFEntity): boolean;
/**
 * ADR-376 D9: an actor out in the expanse boards a vehicle, dropping the
 * position they held; the machine resumes on its next step. The move into
 * the vehicle is entering's own.
 *
 * @returns true when the actor held a position
 */
export declare function boardFromExpanse(actor: IFEntity): boolean;
/**
 * The vehicle an actor is aboard (D7): the vehicle they are inside at any
 * depth, or the vehicle whose room they stand in. Undefined on foot.
 *
 * @param world - The world model
 * @param actorId - The actor
 */
export declare function getVehicleAboard(world: WorldModel, actorId: string): IFEntity | undefined;
/**
 * Whether a vehicle lists a command set (ADR-366 D5i): the words are always
 * grammar, so a set the vehicle does not take is the action's refusal,
 * `vehicle-no-such-command`.
 *
 * @param vehicle - A vehicle
 * @param set - `compass`, `destinations`, or an extension's set
 */
export declare function takesCommandSet(vehicle: IFEntity, set: string): boolean;
```

### traits/vehicle/vehicleEvents

```typescript
/**
 * Vehicle events — the facts a vehicle's machine, an expanse's drift and
 * the driving statements record, and the stock lines they render through.
 *
 * One home below every emitter and reader: the vehicle machine (plugin-
 * state-machine), going and the vehicle actions (stdlib), the story
 * loader's driving statements and its `when <thing> moves` clauses. None of
 * those may depend on another, and all depend on world-model, which owns
 * the vehicle domain. Every type is a past-tense fact (alignment findings
 * F4, D13; David's Q11 d answer).
 *
 * Public interface: `VEHICLE_EVENT_TYPES`, `VehicleEventType`,
 * `VEHICLE_REPORT_MESSAGES`.
 * Owner context: world-model — vehicles (ADR-366, ADR-375, ADR-376).
 */
/** The semantic-event types of the vehicle domain. */
export declare const VEHICLE_EVENT_TYPES: {
    /** A vehicle reached a room (ADR-366 D5e). */
    readonly ARRIVED: 'if.event.vehicle_arrived';
    /** A vehicle left the room it was in (Q5). */
    readonly DEPARTED: 'if.event.vehicle_departed';
    /** A vehicle ran out of way and halted. */
    readonly STOPPED: 'if.event.vehicle_stopped';
    /** An open vehicle stopped alongside a floating thing (ADR-376 D10). */
    readonly ALONGSIDE: 'if.event.vehicle_alongside';
    /** An open vehicle reached an edge of its expanse (ADR-376 D8). */
    readonly EDGE_REACHED: 'if.event.expanse_edge_reached';
    /** A sailing vehicle was caught in irons (ADR-375 D5), once. */
    readonly CAUGHT_IN_IRONS: 'if.event.vehicle_caught_in_irons';
    /** A line vehicle reached the end of its line on `send` (ADR-366 D5f). */
    readonly REACHED_END: 'if.event.vehicle_reached_end';
    /** A floating thing drifted one cell (ADR-376 D10; D11, David's answer a). */
    readonly DRIFTED: 'if.event.drifted';
    /** A floating thing drifted into a landmark and washed up in its room (ADR-376 D10). */
    readonly WASHED_UP: 'if.event.washed_up';
};
export type VehicleEventType = typeof VEHICLE_EVENT_TYPES[keyof typeof VEHICLE_EVENT_TYPES];
/**
 * The stock lines vehicle reports render through (ADR-366 D7a, ADR-375,
 * ADR-376 D8, D10). They live in going's message set; every emitter and
 * every action that words the same fact reads them here, so none spells a
 * literal and lang holds each line once.
 */
export declare const VEHICLE_REPORT_MESSAGES: {
    readonly ARRIVED: 'if.action.going.vehicle_arrived';
    readonly DEPARTED: 'if.action.going.vehicle_departed';
    readonly STOPPED: 'if.action.going.vehicle_stopped';
    readonly ALONGSIDE: 'if.action.going.vehicle_alongside';
    /** The stock line for an edge with no phrase: steering, setting a course and the machine alike. */
    readonly EXPANSE_EDGE: 'if.action.going.expanse_edge';
    /** ADR-375 D6: the unwritten edge of a sea under sail is weather. */
    readonly SAILING_EDGE: 'if.action.going.sailing_edge';
    readonly IN_IRONS: 'if.action.going.vehicle_in_irons';
    readonly AT_END: 'if.action.going.vehicle_at_end';
    /** Going's line for an authored refusal, rendering the phrase verbatim (an edge's phrase). */
    readonly MOVEMENT_BLOCKED: 'if.action.going.movement_blocked';
    readonly DRIFTED: 'if.action.going.thing_drifted';
    readonly WASHED_UP: 'if.action.going.thing_washed_up';
};
```

### traits/expanse/expanseTrait

```typescript
/**
 * Expanse Trait - a bounded space with coordinates, held by the room an expanse lowers to
 *
 * Public interface: `ExpanseTrait` (data: the size, the landmark rooms and
 * their cells, the optional sight cap and drift interval, and the drift
 * machine's state), `IExpanseCell`, `ExpanseSide`,
 * `IExpanseData`, `isExpanseTrait`, `isInsideExpanse`, `sameCell`, and the
 * value checks `isExpanseVisibility`, `isExpanseWind`.
 *
 * Owner context: world-model traits. An expanse is a room (its heading,
 * looking and scope read it as one) carrying this trait, so an open vehicle
 * or a floating thing between landmarks is simply *in* that room, and where
 * in it is the position on the holder's own trait. The expanse stores its
 * size and its landmarks, never its cells, so a thousand-unit sea costs what
 * a twenty-unit pond does. Coordinates are whole units: `x` runs east from 0
 * to `width - 1`, `y` runs north from 0 to `height - 1`.
 *
 * References:
 * - ADR-376 D2 — the expanse kind, its size and landmarks; it lowers to a room.
 * - ADR-376 D6 — `visibility:` caps every looker's sight in it.
 * - ADR-376 D8 — edges are never crossed; a side's phrase is its blocked-exit
 *   line, read through the exit message key (`edgePhraseOf`), not held here.
 * - ADR-376 D10 — `drift:`, the interval floating things move on.
 * - ADR-375 D4 — `wind:`, the bearing the wind comes from, or a calm.
 * - ADR-375 D2 — a sailing vehicle's coordinates are fractional; a cell is a rounded coordinate.
 * - ADR-366 D5g — machine state is trait data, so `turnsToDrift` rides a save.
 */
import { ITrait } from '../trait.js';
import type { DirectionType } from '../../constants/directions.js';
/** A cell of an expanse: whole-unit coordinates, x east, y north. */
export interface IExpanseCell {
    x: number;
    y: number;
}
/** The four sides an expanse's edge lines may name (ADR-376 D8): a subset of the one `Direction` value (D15). */
export type ExpanseSide = Extract<DirectionType, 'NORTH' | 'SOUTH' | 'EAST' | 'WEST'>;
/** A wind (ADR-375 D4): the bearing it comes from, 0 north clockwise, or a calm. */
export type ExpanseWind = number | 'calm';
export interface IExpanseData {
    /** `size: <w> by <h>` — cells run 0..width-1 east. One or more. */
    width: number;
    /** `size: <w> by <h>` — cells run 0..height-1 north. One or more. */
    height: number;
    /** The landmark rooms by entity id, each at its cell inside the size. */
    landmarks?: Record<string, IExpanseCell>;
    /** `visibility: <n>` — a cap on every looker's sight here; absent means uncapped. */
    visibility?: number;
    /** `drift: 1 unit every <n> turns` — turns between drift steps; absent means floating things hold still. */
    drift?: number;
    /** Machine state: turns left before the next drift step. */
    turnsToDrift?: number;
    /** `wind: from <bearing>` / `wind: calm` (ADR-375 D4); absent means the expanse carries no wind. */
    wind?: ExpanseWind;
}
/**
 * Trait for an expanse. The landmark map is the one record of where a
 * landmark room lies; a vehicle at that landmark holds no coordinates of
 * its own (ADR-376 D5).
 */
export declare class ExpanseTrait implements ITrait, IExpanseData {
    static readonly type: "expanse";
    readonly type: "expanse";
    width: number;
    height: number;
    landmarks: Record<string, IExpanseCell>;
    visibility?: number;
    drift?: number;
    turnsToDrift: number;
    wind?: ExpanseWind;
    /**
     * Build the trait, holding the invariants the analyzer reports first: a
     * size of whole units one or more on each axis, every landmark inside it,
     * a drift interval of one turn or more, a visibility of zero or more.
     * @throws when an invariant is broken
     */
    constructor(data: IExpanseData);
}
/** Whether a value is a visibility an expanse can hold: a number, zero or more. */
export declare function isExpanseVisibility(value: unknown): value is number;
/** Whether a value is a wind an expanse can hold: a whole bearing 0 to 359, or `calm`. */
export declare function isExpanseWind(value: unknown): value is ExpanseWind;
/**
 * Whether a cell lies inside an expanse's size.
 *
 * @param expanse - The expanse's trait
 * @param cell - The cell to test
 */
export declare function isInsideExpanse(expanse: Pick<IExpanseData, 'width' | 'height'>, cell: IExpanseCell): boolean;
/** The cell a coordinate lies in: each axis rounded (ADR-375 D2, fractional positions under sail). */
export declare function cellOf(at: IExpanseCell): IExpanseCell;
/** Whether two coordinates lie in the same cell. */
export declare function sameCell(a: IExpanseCell, b: IExpanseCell): boolean;
/**
 * Type guard for ExpanseTrait
 */
export declare function isExpanseTrait(trait: ITrait): trait is ExpanseTrait;
```

### traits/expanse/floatingTrait

```typescript
/**
 * Floating Trait - a position in an expanse for something that is not a vehicle
 *
 * Public interface: `FloatingTrait` (data: the cell, held only while the
 * holder is in an expanse), `IFloatingData`, `isFloatingTrait`.
 *
 * Owner context: world-model traits. Two things hold one: a thing marked
 * `floats`, which drifts on the expanse's interval and is retrieved
 * alongside, and a player out of their vehicle in the expanse, who holds
 * the vehicle's cell while they are out and never drifts. In either case
 * the position is held only while the holder is in the expanse room; at a
 * landmark, or anywhere else, it is null and the holder's location is the
 * one record, as for a vehicle (ADR-376 D5).
 *
 * References:
 * - ADR-376 D10 — floating things: marked, positioned, drifting, retrieved.
 * - ADR-376 D9 — the player out of the vehicle holds a floating position of their own.
 */
import { ITrait } from '../trait.js';
import type { IExpanseCell } from './expanseTrait.js';
export interface IFloatingData {
    /** The cell in the expanse the holder is in, or null when it is not in one. */
    position?: IExpanseCell | null;
}
/**
 * Trait for a floating position. Pure data; the drift and the retrieval
 * rules are `expanseBehavior.ts` and the actions.
 */
export declare class FloatingTrait implements ITrait, IFloatingData {
    static readonly type: "floating";
    readonly type: "floating";
    position: IExpanseCell | null;
    constructor(data?: IFloatingData);
}
/**
 * Type guard for FloatingTrait
 */
export declare function isFloatingTrait(trait: ITrait): trait is FloatingTrait;
```

### traits/expanse/sightTrait

```typescript
/**
 * Sight Trait - an instrument: a thing one looks through to see farther in an expanse
 *
 * Public interface: `SightTrait` (data: how far it sees, in expanse units),
 * `ISightData`, `isSightTrait`.
 *
 * Owner context: world-model traits. `sight:` on a thing makes it an
 * instrument; `look through <instrument>` looks once with this sight in
 * place of the looker's own, still capped by the expanse's visibility. It is
 * a trait rather than a field on identity so the verb can dispatch on it
 * (ADR-090): the trait claims `if.action.searching`, where `look through`
 * maps, and the host registers the looking-through behavior per world. A vehicle's sight is on its open model and a landmark room's on
 * its `LandmarkTrait`; this trait is the instrument's alone.
 *
 * References:
 * - ADR-376 D6 — instruments, and the visibility cap that still applies through one.
 */
import { ITrait } from '../trait.js';
export interface ISightData {
    /** How far the instrument sees, in expanse units; zero or more. */
    sight: number;
}
/**
 * Trait for an instrument's reach.
 */
export declare class SightTrait implements ITrait, ISightData {
    static readonly type: "sight";
    readonly type: "sight";
    /** The action an instrument takes over (ADR-090): `look through` is searching's. */
    static readonly capabilities: readonly ['if.action.searching'];
    sight: number;
    /** @throws when the sight is not a number of zero or more */
    constructor(data: ISightData);
}
/**
 * Type guard for SightTrait
 */
export declare function isSightTrait(trait: ITrait): trait is SightTrait;
```

### traits/expanse/landmarkTrait

```typescript
/**
 * Landmark Trait - a room an expanse holds: how far one sees from it, and how it looks from afar
 *
 * Public interface: `LandmarkTrait` (data: the room's outlook over its
 * expanse and its distant prose), `ILandmarkData`, `isLandmarkTrait`.
 *
 * Owner context: world-model traits, the expanse extension's own (`use
 * expanses`). A room named in an expanse's `landmarks` block carries it; no
 * core trait holds the extension's data. Where the landmark is — its cell —
 * stays the expanse's `landmarks` record, the one fact.
 *
 * References:
 * - ADR-376 D2 — landmarks occupy their cells.
 * - ADR-376 D6 — a landmark's outlook (`sight:`) and `seen from afar:`.
 * - Alignment finding D19, David's Q7 answer A (2026-10-21).
 */
import { ITrait } from '../trait.js';
export interface ILandmarkData {
    /** How far one sees from the room over its expanse, in expanse units; zero sees nothing. */
    sight?: number;
    /** What the room shows when seen from a distance (`seen from afar:`). */
    seenFromAfar?: string;
}
/**
 * Trait for a landmark room of an expanse.
 */
export declare class LandmarkTrait implements ITrait, ILandmarkData {
    static readonly type: "landmark";
    readonly type: "landmark";
    sight: number;
    seenFromAfar?: string;
    /** @throws when the sight is not a number of zero or more */
    constructor(data?: ILandmarkData);
}
/**
 * Type guard for LandmarkTrait
 */
export declare function isLandmarkTrait(trait: ITrait): trait is LandmarkTrait;
```

### traits/expanse/expanseBehavior

```typescript
/**
 * Expanse Behavior - the geometry of an expanse, where things in it are, and the drift of what floats
 *
 * Public interface: the compass over cells (`COMPASS_HEADINGS`,
 * `headingVector`, `directionOf`), the wind angles (`signedAngleOffWind`,
 * `angleOffWind`), `distance`, the distance bands
 * (`SightBand`, `sightBandOf`), `landmarkAt`, `landmarkCellOf`, `expanseOfLandmark`,
 * `floatingThingsAt`, `receiveInExpanse` (what becomes of a thing that
 * lands in an expanse), `clearFloatingPosition`, the weather setters
 * `setExpanseVisibility` and `setExpanseWind`, and the drift step
 * `driftExpanse` with its result `DriftStep`. Where a thing is in an
 * expanse is a system of its own (`world/ExpansePlaceBehavior.ts`), as is
 * sight across one (`world/SightBehavior.ts`).
 *
 * Owner context: world-model expanse behavior. Every answer is read from the
 * world and the traits; nothing here keeps a position of its own. The
 * mutations are the expanse's visibility and wind, drift (a floating thing's
 * cell, or a wash-up into a landmark's room), a thing received by the expanse (afloat at a cell, or
 * lost offstage, D9/D10), and a floating thing taken out of it. The vehicle's own
 * stepping is `vehicleBehavior.ts`, which reads this module for the
 * landmarks, the floating things and the compass.
 *
 * References:
 * - ADR-376 D2 — landmarks occupy their cells; the expanse is the room between them.
 * - ADR-376 D3 — x grows east, y grows north; the eight headings.
 * - ADR-376 D6 — distance bands at thirds of the sight in use, with a direction.
 * - ADR-376 D10 — drift: one unit a random way per interval, never past an edge,
 *   washing up on a landmark; drawn from the seeded random service (ADR-293).
 */
import { type RandomService } from '@sharpee/core';
import type { WorldModel } from '../../world/WorldModel.js';
import type { IFEntity } from '../../entities/if-entity.js';
import { ExpanseTrait, type ExpanseWind, type IExpanseCell } from './expanseTrait.js';
import { type DirectionType } from '../../constants/directions.js';
/** The eight compass headings a vehicle or a drift may take: a subset of the one `Direction` value (D15). */
export type CompassHeading = Extract<DirectionType, 'NORTH' | 'NORTHEAST' | 'EAST' | 'SOUTHEAST' | 'SOUTH' | 'SOUTHWEST' | 'WEST' | 'NORTHWEST'>;
/** The eight headings clockwise from north, so a heading's index times 45 is its bearing. */
export declare const COMPASS_HEADINGS: readonly CompassHeading[];
/**
 * The unit vector of a heading (D3: x east, y north) — one of the eight
 * words, or a bearing in degrees (ADR-375 D2, 0 north, clockwise) — or
 * undefined for a word that is not one of the eight.
 */
export declare function headingVector(heading: string | number): IExpanseCell | undefined;
/** A compass word's bearing (ADR-375 D2), or undefined for any other word. */
export declare function bearingOf(heading: string | number): number | undefined;
/**
 * The signed angle from the bearing a wind comes from to a heading (ADR-375
 * D3, D5): 0 dead into the wind, positive clockwise of it, in -180 < a <= 180
 * — 180 is dead before it. Coming about mirrors it; the pace reads its size.
 */
export declare function signedAngleOffWind(heading: number, wind: number): number;
/**
 * The angle between a bearing and the bearing a wind comes from (ADR-375
 * D5): 0 dead into the wind, 180 dead before it.
 */
export declare function angleOffWind(heading: number, wind: number): number;
/**
 * The compass direction from one cell to another, to the nearest of the
 * eight points; undefined when they are the same cell.
 */
export declare function directionOf(from: IExpanseCell, to: IExpanseCell): CompassHeading | undefined;
/** The straight-line distance between two cells, in units. */
export declare function distance(a: IExpanseCell, b: IExpanseCell): number;
/** The three distance bands (D6), fixed at thirds of the sight in use. */
export type SightBand = 'close-by' | 'in-the-distance' | 'on-the-horizon';
/**
 * The band a distance falls in for a given sight, or undefined when it is
 * out of sight. Thirds: close by to a third, in the distance to two thirds,
 * on the horizon to the sight itself.
 */
export declare function sightBandOf(d: number, sight: number): SightBand | undefined;
/** The landmark room at a cell, by id, or undefined when the cell is open. */
export declare function landmarkAt(expanse: ExpanseTrait, cell: IExpanseCell): string | undefined;
/** A landmark room's cell in an expanse, or undefined when the room is not one of its landmarks. */
export declare function landmarkCellOf(expanse: ExpanseTrait, roomId: string): IExpanseCell | undefined;
/**
 * The expanse a room is a landmark of, or undefined. A room is a landmark
 * of at most one expanse; the first match is the answer.
 */
export declare function expanseOfLandmark(world: WorldModel, roomId: string): IFEntity | undefined;
/**
 * The floating things (not actors) in an expanse room at a cell.
 *
 * @param world - The world model
 * @param expanseId - The expanse room
 * @param cell - The cell to look at
 */
export declare function floatingThingsAt(world: WorldModel, expanseId: string, cell: IExpanseCell): IFEntity[];
/** What became of a thing that landed in an expanse (D9, D10). */
export type ExpanseReceipt = 'floats' | 'lost';
/**
 * A thing lands in an expanse at a cell (D9, D10): one that floats takes the
 * cell and is in the expanse room; anything else is lost — offstage, with
 * no position. The caller reports `lost-overboard`; the move itself is the
 * ordinary `WorldModel.moveEntity`.
 *
 * @param world - The world model
 * @param thing - The thing dropped, thrown or moved into the expanse
 * @param expanseId - The expanse room
 * @param cell - Where it lands, the dropper's cell
 */
export declare function receiveInExpanse(world: WorldModel, thing: IFEntity, expanseId: string, cell: IExpanseCell): ExpanseReceipt;
/**
 * A floating thing leaves the expanse (D10, retrieved; D9, the player boards
 * again): its position is dropped. The move that takes it out is the
 * caller's — taking's, entering's.
 *
 * @returns true when the thing held a position
 */
export declare function clearFloatingPosition(thing: IFEntity): boolean;
/**
 * Set the cap on every looker's sight in an expanse (D6), for fog and night.
 *
 * @returns false, changing nothing, when the entity is not an expanse or the
 *   value is not zero or more
 */
export declare function setExpanseVisibility(expanse: IFEntity, visibility: number): boolean;
/**
 * Set the wind an expanse carries (ADR-375 D4); the sailing table reads it
 * on the next step.
 *
 * @returns false, changing nothing, when the entity is not an expanse or the
 *   wind is neither a bearing 0 to 359 nor `calm`
 */
export declare function setExpanseWind(expanse: IFEntity, wind: ExpanseWind): boolean;
/** What one drift step did to one floating thing (D10). */
export type DriftStep = {
    kind: 'drifted';
    thingId: string;
    heading: CompassHeading;
    cell: IExpanseCell;
} | {
    kind: 'held';
    thingId: string;
    heading: CompassHeading;
} | {
    kind: 'washed-up';
    thingId: string;
    heading: CompassHeading;
    roomId: string;
};
/**
 * One turn of an expanse's drift (ADR-376 D10). Every `drift` turns, each
 * floating thing in the expanse (actors never drift, D9) moves one unit in
 * a compass direction drawn from the seeded service at the point
 * `vehicle.drift.<expanseId>`: a drift that would leave the expanse is not
 * taken, and one that enters a landmark's cell washes the thing up into
 * that room, where it holds no position. The interval is the trait's
 * `turnsToDrift`, so a drift due survives a save.
 *
 * @param world - The world model
 * @param expanse - The expanse room; nothing happens without a `drift:`
 * @param random - The session's random service
 * @returns what moved this turn, empty between drift steps
 */
export declare function driftExpanse(world: WorldModel, expanse: IFEntity, random: RandomService): DriftStep[];
```

### traits/story-info/storyInfoTrait

```typescript
import { ITrait } from '../trait.js';
/**
 * StoryInfoTrait stores metadata about the game on a system entity.
 * Replaces scattered world['storyConfig'] / world['versionInfo'] casts.
 *
 * The entity carrying this trait has no location and is never visible
 * in the game world. Actions read it via world.findByTrait().
 */
export declare class StoryInfoTrait implements ITrait {
    static readonly type: 'storyInfo';
    readonly type: 'storyInfo';
    title: string;
    author: string;
    version: string;
    description?: string;
    buildDate?: string;
    /**
     * The host's own version, stamped after install by the client running the
     * story (a browser client, say). There is deliberately no `engineVersion`
     * beside it: the running engine is the only authority on which engine is
     * running, so that value is a stamped platform constant the engine and the
     * `version`/`about` actions read directly.
     */
    clientVersion?: string;
    portedBy?: string;
    /**
     * Distinct credit lines for the banner's `author-list` section.
     * One block per entry. When unset, the banner falls back to a
     * single `By {author}` line.
     */
    credits?: string[];
    constructor(data?: Partial<StoryInfoTrait>);
}
```

### traits/character-model/characterModelTrait

```typescript
/**
 * Character model trait (ADR-141, ADR-310, ADR-318)
 *
 * Rich internal state for NPCs: personality, feelings, mood, threat,
 * cognitive profile, knowledge, valued beliefs, goals, and the normative
 * layer (temperaments, principles, obligations, honor, conscience pressure,
 * the lie ledger). Opt-in — only NPCs that need behavioral depth carry this
 * trait alongside NpcTrait.
 *
 * Persistence rule (ADR-310 D17): everything the model remembers rides this
 * trait — no character-model runtime state may live in module-level service
 * state or closures. The serialized shape carries `schemaVersion`; later
 * shape changes add a versioned reader, never a hard break.
 *
 * Mutators live here by design (ADR-338 D3; ADR-310 D17 Amendment): the
 * model is one stateful object whose invariants span mood, threat, goals,
 * lucidity, influences, and pressure together, so its state changes are
 * methods on the trait, called by the character tick's sub-steps, rather
 * than a behavior that would hold no state of its own. This is the one
 * recorded exception to "behaviors own mutations".
 *
 * Public interface: ICharacterModelData, CharacterModelTrait,
 *   CharacterPredicate, ActiveConversation, SaidDuringCommand,
 *   CHARACTER_MODEL_SCHEMA_VERSION.
 * Owner context: world-model / character-model trait
 */
import { ITrait } from '../trait.js';
import { PersonalityTrait, PersonalityExpr, FeelingWord, FeelingStrength, FeelingsTowardOne, FeelingChange, Mood, ThreatLevel, CognitiveProfile, ConfidenceWord, Fact, FactSource, ValuedBelief, ResistanceMode, Goal, GoalRuntimeState, PendingLine, PendingLineSource, InfluenceInForce, TemperamentBinding, PrincipleDecl, ObligationDecl, HonorDecl, PressureState, PressureBand, LedgerEntry, LucidityConfig, PerceptionFilterConfig, PerceivedEvent } from './character-vocabulary.js';
import type { FeelingReader } from '../../world/FeelingBehavior.js';
import { ConversationMemory, ConversationThreadState } from './conversation-scene.js';
/**
 * Current serialized shape version (ADR-310 D17 format discipline).
 * v2 (ADR-320 Phase 7): `conversationMemory` added — v1 data (field
 * absent) reads as an empty record; every reader tolerates the absence,
 * so no migration pass exists or is needed.
 * v3 (ADR-320 D14, Phase 10.2): `conversationThreads` added — the same
 * discipline: pre-v3 data (field absent) reads as an empty record, every
 * reader tolerates the absence, no migration pass.
 * v4 (ADR-423 change 31): `feelings` in place of one number for each target.
 */
export declare const CHARACTER_MODEL_SCHEMA_VERSION = 4;
/** Serializable data for constructing a CharacterModelTrait. */
export interface ICharacterModelData {
    /** Serialized shape version. Absent means pre-versioning data (treated as current). */
    schemaVersion?: number;
    /** Personality traits with intensity values (0-1). */
    personality?: Record<PersonalityTrait, number>;
    /** Feelings: target -> each feeling held and its strength (ADR-423 change 31). */
    feelings?: Record<string, FeelingsTowardOne>;
    /** Current mood (valence-arousal stored internally). */
    mood?: Mood;
    moodValence?: number;
    moodArousal?: number;
    /** Current threat level (numeric, 0-100). */
    threat?: ThreatLevel;
    threatValue?: number;
    /** Five-dimensional cognitive profile. */
    cognitiveProfile?: Partial<CognitiveProfile>;
    /** Knowledge base: topic -> valueless fact (`knows`). */
    knowledge?: Record<string, Fact>;
    /** Valued beliefs: factId -> what this character thinks the value is (`thinks`, ADR-310 D14). */
    factBeliefs?: Record<string, ValuedBelief>;
    /** Propagation record: listenerId -> topics/factIds this character has told them (ADR-310 D17). */
    told?: Record<string, string[]>;
    /** Goals ordered by priority. */
    goals?: Goal[];
    /** Per-goal mutable pursuit state: goalId -> runtime state (ADR-310 D17). */
    goalState?: Record<string, GoalRuntimeState>;
    /** Lines this character has ready and has not said (ADR-421). Absent reads as none. */
    pendingLines?: PendingLine[];
    /** Influence effects currently applied to this character (ADR-310 D17). */
    influencesInForce?: InfluenceInForce[];
    /** Temperament bindings — static or state-bound orderings (ADR-318 D3). */
    temperaments?: TemperamentBinding[];
    /** Principle lines — `never` categories with scope/except (ADR-318 D4). */
    principles?: PrincipleDecl[];
    /** Obligation lines — compile to standing goals (ADR-318 D5). */
    obligations?: ObligationDecl[];
    /** Honor declaration — audience scope and bound face-acts (ADR-318 D7). */
    honor?: HonorDecl;
    /** Conscience pressure: curve value and band (ADR-318 D8). */
    pressure?: PressureState;
    /** Pre-story guilt seeds — topics must be held (compile-checked) (ADR-318 D8). */
    burdenedBy?: string[];
    /** The lie ledger: own claims and promises per audience (ADR-318 D9). */
    ledger?: LedgerEntry[];
    /**
     * Per-pair conversation memory (ADR-320 D4/D6/D9; adr-320 contracts §2):
     * partnerId → this holder's own view of the pair's history. Absent on
     * pre-v2 data — readers treat absence as an empty record.
     */
    conversationMemory?: Record<string, ConversationMemory>;
    /**
     * Per-pair conversation-thread state (ADR-320 D14; schema v3):
     * partnerId → thread key → this owner's cursor/status for that thread.
     * Absent on pre-v3 data — readers treat absence as an empty record.
     */
    conversationThreads?: Record<string, Record<string, ConversationThreadState>>;
    /**
     * Active conversation marker (ADR-310 D16 lifecycle rule): stamped on
     * every dialogue delivery to this character; goal pursuit is suppressed
     * while it is fresh. Decays by turn distance — never cleared in place.
     */
    activeConversation?: ActiveConversation;
    /** Set while this character has spoken during the player's command (ADR-421 D1). */
    saidDuringCommand?: SaidDuringCommand;
    /** Lucidity window configuration. */
    lucidityConfig?: LucidityConfig;
    /** Current lucidity state name (e.g., 'lucid', 'hallucinating', baseline). */
    currentLucidityState?: string;
    /** Turns remaining in current lucidity window. -1 = no active window. */
    lucidityWindowTurns?: number;
    /** Perception filter configuration. */
    perceptionFilters?: PerceptionFilterConfig;
    /** Hallucinated perceived events. */
    perceivedEvents?: Record<string, PerceivedEvent>;
}
/**
 * A conversation in progress with this character (ADR-310 D16): the
 * partner it is with and the turn dialogue last reached this character.
 * Freshness is computed from turn distance by the character subsystem's
 * clock seam — the marker itself is pure data and is never cleared,
 * only superseded by a later stamp.
 */
export interface ActiveConversation {
    /** The conversing actor (the player, on both dialogue surfaces). */
    partnerId: string;
    /** The turn dialogue last reached this character. */
    lastTurn: number;
}
/**
 * That a character has spoken during the player's command (ADR-421 D1): they
 * say nothing more on their own turn, and still interrupt others on it. It is
 * apart from the conversation marker because giving a held line starts no
 * pause (D4). Cleared at the end of the character tick.
 */
export interface SaidDuringCommand {
    /** The goals whose lines were said or let go, which take their next step on the next turn. */
    goalIds: string[];
}
/** A predicate function that evaluates character state. */
export type CharacterPredicate = (trait: CharacterModelTrait) => boolean;
/**
 * CharacterModelTrait — rich internal state for NPCs.
 *
 * All state is stored as plain properties so JSON serialization survives.
 * Predicate functions live in a transient module-level store (never an
 * own field), lazily rebuilt — platform predicates included — on first
 * use after construction OR rehydration.
 */
export declare class CharacterModelTrait implements ITrait {
    static readonly type: 'characterModel';
    readonly type: 'characterModel';
    schemaVersion: number;
    personality: Record<string, number>;
    feelings: Record<string, FeelingsTowardOne>;
    moodValence: number;
    moodArousal: number;
    threatValue: number;
    cognitiveProfile: CognitiveProfile;
    knowledge: Record<string, Fact>;
    factBeliefs: Record<string, ValuedBelief>;
    told: Record<string, string[]>;
    goals: Goal[];
    goalState: Record<string, GoalRuntimeState>;
    pendingLines: PendingLine[];
    influencesInForce: InfluenceInForce[];
    temperaments: TemperamentBinding[];
    principles: PrincipleDecl[];
    obligations: ObligationDecl[];
    honor?: HonorDecl;
    pressure: PressureState;
    burdenedBy: string[];
    ledger: LedgerEntry[];
    conversationMemory: Record<string, ConversationMemory>;
    conversationThreads: Record<string, Record<string, ConversationThreadState>>;
    activeConversation?: ActiveConversation;
    saidDuringCommand?: SaidDuringCommand;
    lucidityConfig?: LucidityConfig;
    currentLucidityState: string;
    lucidityWindowTurns: number;
    perceptionFilters?: PerceptionFilterConfig;
    perceivedEvents: Record<string, PerceivedEvent>;
    constructor(data?: ICharacterModelData);
    /**
     * Set personality from expression array. Typically called once at creation.
     *
     * @param exprs - Personality expressions like 'very honest', 'cowardly'
     */
    setPersonality(...exprs: PersonalityExpr[]): void;
    /**
     * Get the intensity value for a personality trait.
     *
     * @param trait - The personality trait to query
     * @returns The intensity value (0-1), or 0 if the trait is not set
     */
    getPersonality(trait: PersonalityTrait): number;
    /**
     * Give this person one feeling toward a target, or set its strength when
     * they have it already. Their other feelings toward the target stay.
     *
     * @param target - An entity id, or `eventFeelingTarget(topic)` for an event
     * @param feeling - A feeling word like 'trusts' or 'wary of'
     * @param strength - How strong it is; `plain` when none is given
     * @returns What changed, or null when they had it at that strength
     */
    feel(target: string, feeling: FeelingWord, strength?: FeelingStrength): FeelingChange | null;
    /**
     * End one feeling toward a target. The others stay.
     *
     * @param target - The feeling's target, as `feel` takes it
     * @param feeling - The feeling to end
     * @returns What changed, or null when they did not have it
     */
    stopFeeling(target: string, feeling: FeelingWord): FeelingChange | null;
    /**
     * End every feeling toward a target, which leaves this person neutral.
     *
     * @param target - The feelings' target, as `feel` takes it
     * @returns One change for each feeling that ended
     */
    stopAllFeelings(target: string): FeelingChange[];
    /**
     * Whether this person has a feeling of their own toward a target, at any strength.
     *
     * @param target - The feeling's target, as `feel` takes it
     * @param feeling - The feeling asked about
     * @returns True when they have it
     */
    hasFeeling(target: string, feeling: FeelingWord): boolean;
    /**
     * Say who answers what this person feels now, for a named condition that is
     * handed the model and no world. The world calls it for whoever has a
     * feeling with a condition, when it is registered and after each load.
     *
     * @param reader - `FeelingBehavior.of` the person
     */
    askFeelingsOf(reader: FeelingReader): void;
    /**
     * Whether this person has a feeling now, from any source. Without a reader
     * nothing of theirs has a condition, so the model has all there is.
     */
    private feelsNow;
    /**
     * Every feeling of their own this person has toward a target, with its strength.
     *
     * @param target - The feelings' target, as `feel` takes it
     * @returns The feelings, or an empty list when they are neutral
     */
    feelingsToward(target: string): {
        feeling: FeelingWord;
        strength: FeelingStrength;
    }[];
    /**
     * Set mood by word. Translates to internal valence-arousal axes.
     *
     * @param word - A mood word like 'nervous' or 'cheerful'
     */
    setMood(word: Mood): void;
    /**
     * Adjust mood axes by deltas. Clamps valence to -1..1 and arousal to 0..1.
     *
     * @param valenceDelta - Change in valence
     * @param arousalDelta - Change in arousal
     */
    adjustMood(valenceDelta: number, arousalDelta: number): void;
    /**
     * Get the current mood as a word (nearest match to valence-arousal position).
     *
     * @returns The mood word
     */
    getMood(): Mood;
    /**
     * Set threat level by word.
     *
     * @param level - A threat level word
     */
    setThreat(level: ThreatLevel): void;
    /**
     * Adjust threat level by a numeric delta. Clamps to 0..100.
     *
     * @param delta - Amount to add (positive = more threatened)
     */
    adjustThreat(delta: number): void;
    /**
     * Get the current threat level as a word.
     *
     * @returns The threat level word
     */
    getThreat(): ThreatLevel;
    /**
     * In-force influence records that overlay this character's own state:
     * homed here for the owner (no explicit target) and not resisted.
     */
    private overlayRecords;
    /**
     * The mood observable behavior should read: the base mood masked by the
     * latest-applied in-force influence effect that carries a mood word.
     * Influences never write to the base axes — decay and transitions keep
     * sole ownership of those — so expiry is instant unmasking.
     *
     * @returns The effective mood word
     */
    getEffectiveMood(): Mood;
    /**
     * The threat value observable behavior should read: the base value floored
     * at the highest in-force influence threat word (a menace can raise felt
     * threat, never lower it — masking would let 'wary' calm a cornered NPC).
     *
     * @returns The effective threat value (0..100)
     */
    getEffectiveThreatValue(): number;
    /**
     * The effective threat level as a word (see getEffectiveThreatValue).
     *
     * @returns The effective threat level word
     */
    getEffectiveThreat(): ThreatLevel;
    /**
     * Add or update a fact in the NPC's knowledge base.
     *
     * @param topic - The topic this fact is about
     * @param source - How the NPC learned this fact
     * @param confidence - How confident the NPC is
     * @param turn - The turn number when the fact was learned
     * @param resistance - Optional resistance to counter-evidence (the fold of
     *   the retired standalone belief map, ADR-310 D14)
     */
    addFact(topic: string, source: FactSource, confidence: ConfidenceWord, turn: number, resistance?: ResistanceMode): void;
    /**
     * Check whether the NPC knows about a topic.
     *
     * @param topic - The topic to check
     * @returns True if the NPC has any fact about this topic
     */
    knows(topic: string): boolean;
    /**
     * Get a fact from the knowledge base.
     *
     * @param topic - The topic to query
     * @returns The fact, or undefined if unknown
     */
    getFact(topic: string): Fact | undefined;
    /**
     * Set what this character thinks a declared fact's value is (`thinks`).
     * Overwrites any prior belief about the same fact — a belief that changes
     * its mind is the point of the value slot.
     *
     * @param factId - The fact declaration's id
     * @param belief - Value, confidence, source, turn, and resistance
     */
    setFactBelief(factId: string, belief: ValuedBelief): void;
    /**
     * Check whether this character holds a valued belief about a fact.
     *
     * @param factId - The fact declaration's id
     * @returns True if a belief exists
     */
    hasFactBelief(factId: string): boolean;
    /**
     * Get this character's valued belief about a fact.
     *
     * @param factId - The fact declaration's id
     * @returns The belief, or undefined
     */
    getFactBelief(factId: string): ValuedBelief | undefined;
    /**
     * Check whether this character has already told a listener about a topic.
     *
     * @param listenerId - The listener entity id
     * @param topic - Topic or factId
     * @returns True if already told
     */
    hasTold(listenerId: string, topic: string): boolean;
    /**
     * Record that this character told a listener about a topic. Idempotent.
     *
     * @param listenerId - The listener entity id
     * @param topic - Topic or factId
     */
    recordTold(listenerId: string, topic: string): void;
    /**
     * Get the mutable pursuit state for a goal, defaulting to step zero.
     *
     * @param goalId - Goal identifier
     * @returns The runtime state (a live reference; mutations persist)
     */
    getGoalState(goalId: string): GoalRuntimeState;
    /**
     * The line pending from a source.
     *
     * @param source - The line's source
     * @returns The stored line, or undefined when none is pending from it
     */
    pendingLineFrom(source: PendingLineSource): PendingLine | undefined;
    /**
     * Keep a line this character has ready and has not said. It replaces a line
     * already pending from the same source. If that line was held and the new
     * one says nothing about it, the new one is held in its place, so a
     * reaction that fires again while its line is held stays interrupted.
     *
     * @param line - The line to keep (copied)
     */
    putPendingLine(line: PendingLine): void;
    /**
     * Hold a pending line back because someone interrupted this character. A
     * line that is already held keeps the turn it was first held and the record
     * of its cut-in phrase, and takes the new interrupters.
     *
     * @param source - The line's source
     * @param hold - Who interrupted, on which turn, and whether a cut-in phrase was said for it
     * @throws Error when no line is pending from the source, or nobody is named as interrupting
     */
    holdLine(source: PendingLineSource, hold: {
        by: readonly string[];
        turn: number;
        cutInSaid: boolean;
    }): void;
    /**
     * Stop holding a line back. The line stays pending.
     *
     * @param source - The line's source
     * @returns True when the line was held
     */
    releaseLine(source: PendingLineSource): boolean;
    /**
     * Remove a pending line, because it was said or because it never will be.
     *
     * @param source - The line's source
     * @returns True when a line was pending from the source
     */
    dropLine(source: PendingLineSource): boolean;
    /**
     * The lines held back because someone interrupted this character. A line
     * that only waits behind another of their own is not among them.
     *
     * @returns The held lines, in the order they became pending
     */
    heldLines(): readonly PendingLine[];
    /**
     * Record an influence effect applied to this character.
     *
     * @param effect - The effect record (influencer, mutations, duration)
     */
    addInfluenceInForce(effect: InfluenceInForce): void;
    /**
     * Resolve the live temperament binding for the current entity states.
     * A state-bound binding wins over an unconditional one; two live bindings
     * at the same specificity is a compile-time diagnostic, so runtime takes
     * the first (D3).
     *
     * @param activeStates - The owner entity's current state names
     * @returns The live binding's temperament name, or undefined
     */
    activeTemperament(activeStates: readonly string[]): string | undefined;
    /**
     * Set conscience pressure. Band computation is runtime-owned (the curve
     * lives in @sharpee/character); the trait stores both so a restore
     * needs no recomputation (ADR-318 D12).
     *
     * @param value - The curve value (>= 0)
     * @param band - The derived band
     */
    setPressure(value: number, band: PressureBand): void;
    /**
     * Append a ledger entry (a claim or promise minted this turn, ADR-318 D9).
     *
     * @param entry - The entry to mint
     */
    mintLedgerEntry(entry: LedgerEntry): void;
    /**
     * Get the active pin for an audience and fact: the most recent pinned
     * claim, which the dialogue selector must hold consistent (ADR-318 D9).
     *
     * @param audience - The audience entity id
     * @param factId - The fact the claim is about
     * @returns The pinned entry, or undefined
     */
    getActivePin(audience: string, factId: string): LedgerEntry | undefined;
    /**
     * Release ledger pins (ADR-318 D9; seam-3 per-audience ruling
     * 2026-08-16). Release is per (audience, fact): a pin dies when its own
     * audience gets the truth — told or caught — or on an authored break,
     * for which this method IS the surface (TS stories and event handlers;
     * no Chord statement until a story needs one). Discharge drains the
     * curve, never the ledger. With no filter, every pin releases — the
     * whole-performance collapse an author invokes deliberately.
     *
     * @param filter - Optional audience and/or fact to narrow the release
     */
    unpinLedger(filter?: {
        audience?: string;
        factId?: string;
    }): void;
    /**
     * Add a goal with priority. Higher priority = more important.
     *
     * @param id - Goal identifier
     * @param priority - Numeric priority (higher = more important)
     */
    addGoal(id: string, priority: number): void;
    /**
     * Remove a goal by id.
     *
     * @param id - Goal identifier to remove
     */
    removeGoal(id: string): void;
    /**
     * Get the highest-priority goal, or undefined if none.
     *
     * @returns The top goal, or undefined
     */
    getTopGoal(): Goal | undefined;
    /**
     * Check whether the NPC has a specific goal.
     *
     * @param id - Goal identifier to check
     * @returns True if the goal exists
     */
    hasGoal(id: string): boolean;
    /**
     * Update the priority of an existing goal.
     *
     * @param id - Goal identifier
     * @param priority - New priority value
     */
    updateGoalPriority(id: string, priority: number): void;
    /**
     * Transition to a new lucidity state.
     *
     * @param state - The target lucidity state name
     * @param windowTurns - How many turns this window lasts (-1 = indefinite)
     */
    enterLucidityState(state: string, windowTurns?: number): void;
    /**
     * Decay the lucidity window by one turn. Returns to baseline when expired.
     *
     * @returns True if the window expired and baseline was restored
     */
    decayLucidity(): boolean;
    /**
     * This instance's predicate registry — transient, never serialized.
     * Lazily built (platform predicates included) on first use, so a
     * rehydrated instance (Object.create path, no constructor) behaves
     * identically to a constructed one. Functions cannot ride a save;
     * anything here is platform- or load-time-registered by definition.
     */
    private predicateMap;
    /**
     * Register a named predicate function.
     *
     * @param name - Predicate name (e.g., 'trusts player', 'threatened')
     * @param fn - Function that evaluates against this trait's state
     */
    registerPredicate(name: string, fn: CharacterPredicate): void;
    /**
     * Evaluate a named predicate against current state.
     * Supports 'not X' negation.
     *
     * @param predicate - The predicate name to evaluate
     * @returns True if the predicate is satisfied
     * @throws Error if the predicate is not registered
     */
    evaluate(predicate: string): boolean;
    /**
     * Check if a predicate is registered.
     *
     * @param name - Predicate name
     * @returns True if registered
     */
    hasPredicate(name: string): boolean;
    /** Register all built-in predicates defined by ADR-141. */
    private registerPlatformPredicates;
}
```

### traits/character-model/character-vocabulary

```typescript
/**
 * Character model vocabulary types (ADR-141, ADR-310, ADR-318)
 *
 * String literal union types for all word-based authoring inputs, plus the
 * serializable shapes for valued beliefs (ADR-310 D14), the normative layer
 * (ADR-318), and the runtime state that rides the trait (ADR-310 D17).
 * Authors interact with these words; internal numeric values are
 * implementation details managed by CharacterModelTrait.
 *
 * The word lists here are frozen author-facing compatibility surface
 * (freeze review: David, 2026-08-15 — docs/work/archive/adr-310/contracts.md §6).
 * Removing a word breaks stories; additions stay possible.
 *
 * Public interface: All exported types and maps.
 * Owner context: world-model / character-model trait
 */
/**
 * Core personality traits — fixed at character creation.
 * `remorseful` / `untroubled` are conscience sensitivity (ADR-318 D8).
 */
export type PersonalityTrait = 'honest' | 'loyal' | 'cowardly' | 'paranoid' | 'cruel' | 'cunning' | 'curious' | 'stubborn' | 'generous' | 'vain' | 'devout' | 'impulsive' | 'remorseful' | 'untroubled';
/** All personality traits, for vocabulary export and iteration (ADR-310 D2). */
export declare const PERSONALITY_TRAITS: readonly PersonalityTrait[];
/** Intensity modifiers for personality traits. */
export type Intensity = 'slightly' | 'somewhat' | 'very' | 'extremely';
/** All intensity words, for vocabulary export and iteration (excludes the internal `bare` step). */
export declare const INTENSITY_WORDS: readonly Intensity[];
/** A personality expression: bare trait or intensity-qualified. */
export type PersonalityExpr = PersonalityTrait | `${Intensity} ${PersonalityTrait}`;
/** Maps intensity words to internal 0-1 values. */
export declare const INTENSITY_VALUES: Record<Intensity | 'bare', number>;
/**
 * Parse a PersonalityExpr into trait name and numeric value.
 *
 * @param expr - A personality expression like 'very honest' or 'loyal'
 * @returns Tuple of [trait name, intensity value]
 */
export declare function parsePersonalityExpr(expr: PersonalityExpr): [PersonalityTrait, number];
/**
 * Feeling words: what a person feels about one person, thing or event.
 * Directed and lasting, unlike mood (which has no target) and threat (which
 * belongs to a situation). A person may hold several toward one target.
 */
export type FeelingWord = 'despises' | 'hates' | 'dislikes' | 'wary of' | 'likes' | 'trusts' | 'devoted to';
/** All feeling words, for vocabulary export and iteration (ADR-310 D3, ADR-423 change 31). */
export declare const FEELING_WORDS: readonly FeelingWord[];
/** How strong a feeling is. `plain` is a feeling written with no strength. */
export type FeelingStrength = 'slightly' | 'somewhat' | 'plain' | 'very' | 'extremely';
/** The strengths, weakest first. */
export declare const FEELING_STRENGTHS: readonly FeelingStrength[];
/** What one person feels toward one target: each feeling held, and its strength. */
export type FeelingsTowardOne = Partial<Record<FeelingWord, FeelingStrength>>;
/** A feeling an influence gives everybody it is on (ADR-423 D12). */
export interface GivenFeeling {
    /** An entity id, or `eventFeelingTarget(topic)` for an event. */
    target: string;
    feeling: FeelingWord;
    strength: FeelingStrength;
}
/** One feeling that began, ended or changed its strength. */
export interface FeelingChange {
    target: string;
    feeling: FeelingWord;
    /** The strength before; absent when the feeling began. */
    from?: FeelingStrength;
    /** The strength after; absent when the feeling ended. */
    to?: FeelingStrength;
}
/**
 * The key a feeling about an event is kept under. A person or a thing is
 * kept under its entity id, and this cannot be mistaken for one.
 *
 * @param topic - The event, by the name it is known by
 * @returns The key for a feeling's target
 */
export declare function eventFeelingTarget(topic: string): string;
/**
 * Mood words — the NPC's current transient emotional state.
 * Undirected (not about anyone in particular). Changes frequently
 * based on events and decays toward a baseline.
 */
export type Mood = 'calm' | 'content' | 'cheerful' | 'nervous' | 'anxious' | 'panicked' | 'angry' | 'furious' | 'sad' | 'grieving' | 'suspicious' | 'confused' | 'resigned';
/** All platform mood words, for vocabulary export and iteration (ADR-310 D3). */
export declare const MOODS: readonly Mood[];
/**
 * Internal valence-arousal coordinates for each mood.
 * Valence: -1 (negative) to +1 (positive).
 * Arousal: 0 (low energy) to 1 (high energy).
 */
export declare const MOOD_AXES: Record<Mood, {
    valence: number;
    arousal: number;
}>;
/**
 * Mood nudge modifiers (ADR-310 D5 custom-mood syntax — Option 2, David
 * 2026-08-15): `define mood <name> like <mood>, but <modifier>`. Each
 * shifts ONE axis a fixed runtime-owned step from the anchor mood.
 */
export type MoodModifier = 'restless' | 'stiller' | 'darker' | 'brighter';
/** All mood modifiers, for vocabulary export and iteration. */
export declare const MOOD_MODIFIERS: readonly MoodModifier[];
/**
 * Apply a mood modifier's fixed nudge to valence-arousal coordinates.
 * The step sizes are runtime-owned (numbers never appear in Chord);
 * results clamp to the axes' ranges.
 *
 * @param axes - The anchor mood's coordinates
 * @param modifier - The nudge word
 * @returns Nudged, clamped coordinates
 */
export declare function applyMoodModifier(axes: {
    valence: number;
    arousal: number;
}, modifier: MoodModifier): {
    valence: number;
    arousal: number;
};
/**
 * Find the closest mood word to a valence-arousal coordinate.
 *
 * @param valence - Valence value (-1 to 1)
 * @param arousal - Arousal value (0 to 1)
 * @returns The mood word with the smallest Euclidean distance
 */
export declare function nearestMood(valence: number, arousal: number): Mood;
/**
 * Threat level — how endangered the NPC feels.
 * Situational and distinct from mood and feelings.
 */
export type ThreatLevel = 'safe' | 'uneasy' | 'wary' | 'threatened' | 'cornered' | 'desperate';
/** All threat words, for vocabulary export and iteration. */
export declare const THREAT_LEVELS: readonly ThreatLevel[];
/** Maps threat words to internal 0-100 values. */
export declare const THREAT_VALUES: Record<ThreatLevel, number>;
/**
 * Resolve a numeric threat value back to the nearest threat level.
 *
 * @param value - A numeric threat value (0-100)
 * @returns The threat level word
 */
export declare function valueToThreat(value: number): ThreatLevel;
/** How the NPC perceives events. */
export type PerceptionMode = 'accurate' | 'filtered' | 'augmented';
/** How the NPC forms and updates beliefs from evidence. */
export type BeliefFormation = 'flexible' | 'rigid' | 'resistant';
/** How coherently the NPC maintains topic focus. */
export type Coherence = 'focused' | 'drifting' | 'fragmented';
/** How stable the NPC's cognitive profile is over time. */
export type Lucidity = 'stable' | 'fluctuating' | 'episodic';
/** How intact the NPC's sense of identity is. */
export type SelfModel = 'intact' | 'uncertain' | 'fractured';
/** The five-dimensional cognitive profile. */
export interface CognitiveProfile {
    perception: PerceptionMode;
    beliefFormation: BeliefFormation;
    coherence: Coherence;
    lucidity: Lucidity;
    selfModel: SelfModel;
}
/**
 * The five cognitive dimensions and their closed value sets, keyed by the
 * Chord (kebab-case) dimension spelling (ADR-310 D4). Data mirror of the
 * dimension types above, for vocabulary export and iteration; the TS-side
 * camelCase field names live on CognitiveProfile.
 */
export declare const COGNITIVE_DIMENSIONS: Readonly<Record<string, readonly string[]>>;
/** Default stable cognitive profile. */
export declare const STABLE_COGNITIVE_PROFILE: Readonly<CognitiveProfile>;
/** How the NPC acquired a piece of knowledge. */
export type FactSource = 'witnessed' | 'told' | 'inferred' | 'assumed' | 'hallucinated';
/** All fact sources, for vocabulary export and iteration (ADR-310 D3). */
export declare const FACT_SOURCES: readonly FactSource[];
/** How confident the NPC is in a piece of knowledge. */
export type ConfidenceWord = 'uncertain' | 'suspects' | 'believes' | 'certain';
/** All confidence words, in ascending order (ADR-310 D14). */
export declare const CONFIDENCE_WORDS: readonly ConfidenceWord[];
/** Maps confidence words to internal 0-1 values. */
export declare const CONFIDENCE_VALUES: Record<ConfidenceWord, number>;
/** How resistant a held topic or belief is to counter-evidence. */
export type ResistanceMode = 'none' | 'reinterprets' | 'ignores';
/** All resistance modes, for vocabulary export and iteration. */
export declare const RESISTANCE_MODES: readonly ResistanceMode[];
/**
 * A single valueless fact in the NPC's knowledge base (`knows`).
 * `resistance` is the fold of the retired standalone belief map
 * (ADR-310 D14 — one belief construct, not two).
 */
export interface Fact {
    source: FactSource;
    confidence: ConfidenceWord;
    turnLearned: number;
    resistance?: ResistanceMode;
    /**
     * The topic was received in confidence (ADR-318 D4 — the `confided`
     * marker in the knows line's comma slot). Revealing a confided topic
     * is the `betray a confidence` act category.
     */
    confided?: boolean;
}
/**
 * A valued belief (`thinks`, ADR-310 D14): what the holder thinks a declared
 * fact's value is. Addressing is (holder, subject, facet) → value; the holder
 * is the trait's owner and (subject, facet) is the factId introduced by
 * `define fact`. `value` must be in the fact declaration's closed value set —
 * checked at compile time by chord and at load time by story-loader.
 */
export interface ValuedBelief {
    value: string;
    confidence: ConfidenceWord;
    source: FactSource;
    turnLearned: number;
    resistance: ResistanceMode;
}
/** A goal with author-assigned priority. Higher priority = more important. */
export interface Goal {
    id: string;
    priority: number;
}
/**
 * Mutable runtime state of a goal's pursuit (ADR-310 D17 — relocated onto
 * the trait from the retired GoalManager service state, so a restored NPC
 * resumes mid-sequence).
 */
export interface GoalRuntimeState {
    /** Whether the goal is in the active queue (activation is edge-triggered, so this persists). */
    active: boolean;
    /** Current step index in the goal's ordered sequence. */
    currentStep: number;
    /** Preempted by a higher-priority goal. */
    paused: boolean;
    /** Interrupt conditions met. */
    interrupted: boolean;
    /** Prepared-mode: preparatory steps complete, now opportunistic. */
    prepared?: boolean;
    /**
     * Last sampled truth of the goal's activation condition (seam-1 ruling
     * 2026-08-16). Activation requires a rising edge — condition true now,
     * not true at the previous sample — so a completed goal whose condition
     * held throughout does not re-run; it re-runs only after the condition
     * goes false and comes back. Absent = never sampled (a true first
     * sample is an edge, preserving first-turn activation).
     */
    conditionHeld?: boolean;
    /** How many times the goal has finished (ADR-423 change 32). Absent = never. */
    runs?: number;
    /**
     * The goal's `while` stopped it partway (ADR-423 change 32). It starts
     * again from its first step when that holds, whatever its activation
     * condition says then.
     */
    stopped?: boolean;
    /** The current step's `when` was asked and held, so it is not asked again while the goal is on the step. */
    stepBegun?: boolean;
}
/**
 * Where a line that has not been said yet came from. It is also the line's
 * identity: a character has at most one pending line for each source.
 */
export type PendingLineSource = 
/** A goal, which stays on its current step until the line is said. */
{
    kind: 'goal';
    goalId: string;
}
/** A reaction row, or a clause on something they saw, by the id the compiler gave it. */
 | {
    kind: 'reaction';
    rowId: string; /** Which answer of a clause it is, counted from 1; each has a line of its own. */
    answer?: number;
}
/** A conversation thread with one partner, which stays on its current beat. */
 | {
    kind: 'thread';
    threadKey: string;
    partnerId: string;
};
/** Who a pending line is for. */
export type LineAddressee = {
    kind: 'entity';
    id: string;
}
/** Whoever is the player when the line is said (ADR-390). */
 | {
    kind: 'player';
} | {
    kind: 'nobody';
};
/**
 * A line a character has ready and has not said (ADR-421). With `held` it is
 * held because someone interrupted them; without it, it waits its turn
 * behind another of their own lines. Plain data, saved with the trait.
 */
export interface PendingLine {
    source: PendingLineSource;
    addressee: LineAddressee;
    /** One phrase, or a list kept in the story and read when the line is said. */
    say: {
        kind: 'phrase';
        messageId: string;
    } | {
        kind: 'list';
        listId: string;
    };
    priority: 'critical' | 'high' | 'medium' | 'low';
    /** The exchange a `then asks` opens after the line. */
    question?: string;
    /** Who did what the line answers, for a clause on something seen: what `the one who acts` names in it. */
    actedBy?: string;
    /**
     * Set when a `deflect to` gave the line: the topic row that says it, by its
     * canonical key, and whom the speaker is steering. `say` is read in that row.
     * With `wordless` the row has no line, and `say` is the body's own: the row
     * only opens a question or ends the conversation after it.
     */
    deflection?: {
        topic: string;
        partnerId: string;
        wordless?: true;
    };
    held?: {
        /** Entity ids of everyone who holds the line back; never empty. */
        by: string[];
        /** The turn the line was first held. */
        sinceTurn: number;
        /** Whether an interrupter's cut-in phrase has been said for it. */
        cutInSaid: boolean;
    };
}
/**
 * An influence effect currently in force. Serializable relocation of the
 * retired InfluenceTracker's per-effect record; @sharpee/character's
 * evaluators read and write this shape directly (no parallel type —
 * ADR-310 D11a). Home rule: the record lives on the TARGET's trait when the
 * target carries a character model (target id implicit — `target` absent);
 * when the target has no trait (the player), it lives on the EXERTER's
 * trait with `target` set explicitly.
 */
export interface InfluenceInForce {
    /** The author-invented influence name (joins exerter and resister). */
    influenceName: string;
    /** The exerting entity's id. */
    influencerId: string;
    /** Explicit target id — present only when the record rides the exerter's trait. */
    target?: string;
    /** Vocabulary-word state mutations in effect (mood, threat, focus, ...). */
    effect: Record<string, string>;
    /** The feelings the influence gives for as long as it is in force (ADR-423 D12). */
    feelings?: GivenFeeling[];
    /**
     * Whether the target resists this exertion. Absent means 'applied'
     * (pre-status records deserialize as applied). Resisted records exist so
     * the applied↔resisted flip is a detectable transition; they never
     * contribute to effective state.
     */
    status?: 'applied' | 'resisted';
    /** Duration mode. */
    duration: 'while present' | 'momentary' | 'lingering';
    /** Turn the effect was applied. */
    appliedAtTurn: number;
    /** For lingering: turn when the effect expires. */
    expiresAtTurn?: number;
    /** For lingering: predicate condition that clears the effect. */
    clearCondition?: string;
}
/** The five arbiter forces, closed — each has a runtime feed (ADR-318 D1). */
export type Force = 'fear' | 'desire' | 'duty' | 'honor' | 'love';
/** All forces, for runtime validation and iteration. */
export declare const FORCES: readonly Force[];
/**
 * One force's live pressure on a candidate act (ADR-318 D1; adr-318
 * contracts.md §3). Declared here — beside `Force` — so the scene-runtime
 * binding's floor shapes (ADR-320 D7/D10) and the arbiter share one
 * declaration; `@sharpee/character`'s arbiter re-exports it unchanged.
 */
export interface ForceReading {
    force: Force;
    /** Runtime-owned 0..1 scale; feed formulas per ADR-318 D1's table. */
    intensity: number;
    /** True when the feed is off-baseline. */
    live: boolean;
    /** Author-channel attribution, e.g. 'principle:never-lie'. */
    feed: string;
}
/**
 * Act categories the runtime can detect (ADR-318 D4). A category the
 * runtime cannot detect cannot be a word. Scope is marked on data
 * (PrincipleDecl.scope), never on the act.
 */
export type ActCategory = 'betray a confidence' | 'lie' | 'harm' | 'steal' | 'break a promise' | 'abandon' | 'trespass';
/** All act categories, for runtime validation and iteration. */
export declare const ACT_CATEGORIES: readonly ActCategory[];
/** Obligation words — compile to standing goals with a duty feed (ADR-318 D5). */
export type ObligationWord = 'protects' | 'answers honestly';
/** All obligation words, for runtime validation and iteration. */
export declare const OBLIGATION_WORDS: readonly ObligationWord[];
/** Face-acts — the closed honor vocabulary, frozen at six (ADR-318 D7). */
export type FaceAct = 'backs down' | 'shows fear' | 'admits fault' | 'pleads' | 'accepts insult' | 'caught lying';
/** All face-acts, for runtime validation and iteration. */
export declare const FACE_ACTS: readonly FaceAct[];
/** Conscience pressure bands — baseline, visible strain, discharge (ADR-318 D8). */
export type PressureBand = 'clear' | 'burdened' | 'breaking';
/** All pressure bands, in monotonic order (ADR-318 D11: ordering is the contract). */
export declare const PRESSURE_BANDS: readonly PressureBand[];
/** Conscience pressure: runtime-owned curve value plus its derived band (both persist). */
export interface PressureState {
    value: number;
    band: PressureBand;
}
/**
 * A named temperament definition (ADR-318 D3): force-pair orderings.
 * Authored data, re-registered at load — pairs mean "first over second".
 */
export interface TemperamentDef {
    name: string;
    pairs: Array<[Force, Force]>;
}
/**
 * A temperament binding on a character (ADR-318 D3). Static (`while`
 * absent) or bound to an entity state. Never directly mutated — the state
 * ratchet is the only lever. At most one binding live per state
 * (compile-checked).
 */
export interface TemperamentBinding {
    name: string;
    while?: string;
}
/** A principle line: `never <category> [scope] [except <predicate>]` (ADR-318 D4). */
export interface PrincipleDecl {
    category: ActCategory;
    scope?: string;
    except?: string;
}
/** An obligation line: `protects <scope>` / `answers honestly` (ADR-318 D5). */
export interface ObligationDecl {
    kind: ObligationWord;
    scope?: string;
}
/** Honor declaration: audience scope plus the face-acts it binds on (ADR-318 D7). */
export interface HonorDecl {
    scope: string;
    /** `except <entities>` audience carve-out — entity ids (D9/D10 scope grammar). */
    except?: string[];
    faceActs: FaceAct[];
}
/**
 * A lie-ledger entry (ADR-318 D9): the holder's own utterance to an
 * audience, never a model of what the listener concluded. A promise is an
 * entry whose subject is the holder's own future act; violation is detected
 * by act detection, not scheduling.
 */
export interface LedgerEntry {
    kind: 'claim' | 'promise';
    audience: string;
    factId: string;
    claimedValue: string;
    turnMinted: number;
    /** While true, the dialogue selector holds this claim consistent to the audience. */
    pinned: boolean;
}
/** Timing for a lucidity transition. */
export type TransitionTiming = 'immediate' | 'next turn';
/** Rate at which lucidity decays back to baseline. */
export type DecayRate = 'slow' | 'moderate' | 'fast';
/** A single lucidity trigger rule. */
export interface LucidityTrigger {
    target: string;
    transition: TransitionTiming;
}
/** Full lucidity window configuration. */
export interface LucidityConfig {
    baseline: string;
    triggers: Record<string, LucidityTrigger>;
    decay: 'gradual' | 'sudden';
    decayRate: DecayRate;
}
/** Configuration for filtered/augmented perception. */
export interface PerceptionFilterConfig {
    misses: string[];
    amplifies: string[];
}
/** A hallucinated perceived event definition. */
export interface PerceivedEvent {
    when: string;
    as: FactSource;
    content: string;
}
```

### traits/character-model/conversation-scene

```typescript
/**
 * Conversation scene and memory state shapes (ADR-320 D4/D6/D9/D10;
 * adr-320 contracts.md §1–§2)
 *
 * A conversation is a scene: participants, a contested floor, at most one
 * open exchange, and lifecycle boundaries the platform recognizes. Per-pair
 * conversation memory (visits, discussed topics, repetition counts) rides
 * the modeled holder's trait (`ICharacterModelData.conversationMemory`,
 * Phase 7); live scenes ride the `character.scenes` world-state key
 * (contracts.md §1.3, APPROVED), written only by the scene runtime.
 *
 * Every shape is platform-internal (contracts.md §7) — NOT author-facing
 * compatibility surface; revisable at refactor cost. Turn fields are read
 * and aged only through the character subsystem's clock seam — numbers
 * never reach Chord (ADR-310 D6).
 *
 * Public interface: ConversationSceneState, SceneStrength, SceneOpenedBy,
 *   ExchangeState, SceneBoundaryKind, ConversationMemory,
 *   ConversationThreadStatus, ConversationThreadState.
 * Owner context: world-model / character-model trait
 */
import type { ResponseAffordance, ThreadContinuability } from '../../capabilities/scene-wire.js';
/**
 * Scene grip against interruption (ADR-320 D10): `passive` yields to any
 * motivated interjection, `assertive` protests then yields, `blocking`
 * holds against everything except world events and acts (D8's exemption).
 * Word-for-word the conversation lifecycle's `ConversationStrength`
 * (@sharpee/character); Phase 5 collapses that union to an alias of this
 * one (contracts.md §7).
 */
export type SceneStrength = 'passive' | 'assertive' | 'blocking';
/**
 * How a scene opened (ADR-320 D4): a participant addressing someone, an
 * NPC's own initiative (D7), or any witnessed world event — a PC act,
 * another character's act, or a story event. Selects boundary rows and
 * seeds what the conversation is about.
 */
export type SceneOpenedBy = {
    kind: 'address';
    openerId: string;
} | {
    kind: 'initiative';
    openerId: string;
} | {
    kind: 'witnessed-event';
    eventId: string;
};
/**
 * The boundary moments the platform recognizes (ADR-320 D4). The Chord
 * boundary words that compile onto these kinds are Phase 3 vocabulary,
 * frozen separately.
 */
export type SceneBoundaryKind = 'first-meeting' | 'return' | 'exit' | 'silence';
/**
 * An open exchange point (ADR-320 D4): a named moment where a speaker's
 * line defines what the next responses mean. While open, its responses
 * overlay the topic table under the innermost-active-context-wins rule
 * (ADR-310 D16); the topic table is the floor's default when none is open.
 */
export interface ExchangeState {
    /** The compiled exchange block this instantiates (Chord IR id, Phases 3–4). */
    exchangeId: string;
    /** Who opened it (whose line defined what the next responses mean). */
    speakerId: string;
    /** Strength marker authored on the exchange, if any (D10). */
    strength?: SceneStrength;
    /** Turn the exchange opened. */
    openedTurn: number;
    /**
     * The advertised response set (ADR-320 D12), snapshotted from the
     * compiled exchange block when the exchange opens — exchange rows are
     * declarative, so the loader enumerates them once and the state carries
     * them. Persisted with the scene store, so a mid-exchange restore
     * re-advertises correctly; the `exchange-affordances` channel is a pure
     * projection of this field. Always ends with the `silence` affordance
     * (D8, the inalienable move).
     */
    responses: ResponseAffordance[];
}
/**
 * A live conversation scene (ADR-320 D4): the engine-visible construct
 * NPC↔NPC scheduling, save/restore, and the author channel all see.
 * Mutated only by the scene runtime (@sharpee/character, Phase 5) — this
 * module is pure data.
 */
export interface ConversationSceneState {
    /** Stable id, unique within a save (runtime mints; format runtime-owned). */
    id: string;
    /** Everyone in the scene, PC included. Order is not meaningful. */
    participantIds: string[];
    /** How the scene opened — selects boundary rows, seeds what it is about. */
    openedBy: SceneOpenedBy;
    /** Current floor holder, or null while the floor is contested/open. */
    floorHolderId: string | null;
    /** The one open exchange, or null when the topic table is the default. */
    openExchange: ExchangeState | null;
    /** Scene grip against interruption (D10); absent = derived from intent at runtime. */
    strength?: SceneStrength;
    /** Turn the scene opened (read/aged through the clock seam only). */
    openedTurn: number;
    /** Turn of the last on-floor move (utterance, act, or event — one vocabulary). */
    lastMoveTurn: number;
    /**
     * The thread the scene is currently on — a normalized topic (ADR-320
     * D9; Phase 7 design §6). Written only by the scene runtime's
     * `noteTopicMove`; absent until a topic move lands.
     */
    currentTopic?: string;
    /**
     * Turn a live thread was abandoned (`the subject changes`, D9): stamped
     * when a topic move differs from `currentTopic`. The evaluator's
     * `subject-changes` and Phase 8's subject-change occasion read it;
     * absent until a subject has ever changed.
     */
    subjectChangedTurn?: number;
    /**
     * The topic the last subject change abandoned (Phase 8): written by
     * `noteTopicMove` alongside `subjectChangedTurn`, read by the
     * subject-change occasion's `abandonedTopicId`. Absent until a subject
     * has ever changed.
     */
    abandonedTopic?: string;
    /**
     * The pair's active-thread continuability snapshot (ADR-320 D14, the
     * D12 affordance surface): stamped at thread open/beat/resume time and
     * cleared when no thread is active (park/conclude) — the
     * `ExchangeState.responses` discipline, so a mid-thread restore
     * re-advertises correctly and the channel projection (Phase 10.6) is
     * pure state. Written only by the scene runtime's
     * `stampThreadContinuability`.
     */
    threadContinuability?: ThreadContinuability;
}
/**
 * Per-pair conversation memory (ADR-320 D4/D6/D9), held on the modeled
 * character's trait keyed by partner id — each side holds its own view
 * (the disposition precedent — a modeled PC holds its own view too,
 * contracts §2.1). Home: `ICharacterModelData.conversationMemory`
 * (Phase 7, schema v2).
 *
 * Numbers here never reach Chord: repetition, recency, and absence all
 * surface as words, with the runtime owning every curve (ADR-310 D6).
 */
export interface ConversationMemory {
    /** Completed scenes with this partner (drives asked-once/again/many words). */
    visits: number;
    /** Turn the last scene with this partner closed (absence words age off this). */
    lastSceneClosedTurn?: number;
    /** Topics covered with this partner, across scenes, any order (D9 `was discussed`). */
    discussedTopics: string[];
    /** Per-topic ask counts with this partner (repetition words; runtime owns the counting). */
    askedCounts: Record<string, number>;
}
/**
 * A conversation thread's per-pair status (ADR-320 D14): at most one
 * ACTIVE thread per pair (the runtime's invariant, Phase 10.3); PARKED
 * threads hold their cursor and resume; CONCLUDED is terminal — the
 * `is concluded` predicate reads it, and a concluded thread never
 * re-claims its topics.
 */
export type ConversationThreadStatus = 'active' | 'parked' | 'concluded';
/**
 * Per-pair state of one authored conversation thread (ADR-320 D14),
 * held on the modeled owner's trait beside `conversationMemory`
 * (`ICharacterModelData.conversationThreads`, schema v3) — keyed
 * partnerId → thread key, so the state record carries no key of its
 * own. The cursor is what makes "a conversation may or may not happen
 * in one flow" the default truth: it survives parking, scene closes,
 * day boundaries, and save/restore alike.
 *
 * Numbers here never reach Chord (ADR-310 D6): the author reads only
 * `is concluded`; beats and turns are runtime bookkeeping.
 */
export interface ConversationThreadState {
    /** Status — the at-most-one-ACTIVE-per-pair invariant is the runtime's. */
    status: ConversationThreadStatus;
    /**
     * Beats already served (0 = nothing spoken yet). The conclusion is not
     * counted here — it flips `status` to `concluded` when it fires.
     */
    beatCursor: number;
    /** Turn of the last served beat (read/aged through the clock seam only). */
    lastBeatTurn?: number;
}
```

### traits/character-model/conversation-scene-store

```typescript
/**
 * Scene store — shape and read side (ADR-320 D4; adr-320 contracts.md
 * §1.3 as amended for Phase 6)
 *
 * Live scenes ride the world-state key `character.scenes` (the
 * `CHARACTER_TURN_KEY` idiom), serialized with the ordinary world save so
 * mid-scene save/restore is the ordinary world round trip (D17 — state
 * inside the save format, never beside it). The store shape and the pure
 * reads live HERE so stdlib's dispatch and the character runtime share
 * one declaration (the co-located wire-type rule); the write side
 * (`writeSceneStore`) lives in `@sharpee/character`'s scene runtime,
 * which remains the store's single writer.
 *
 * Invariants (enforced by the scene runtime, the single writer):
 * - a participant is in at most one live scene;
 * - every live scene has at least two participants;
 * - scene ids are minted by the runtime and unique within a save.
 *
 * Public interface: CHARACTER_SCENES_KEY, SceneStoreState, readSceneStore,
 *   liveScenes, sceneOf, sceneWith.
 * Owner context: world-model / character-model trait
 */
import type { WorldModel } from '../../world/WorldModel.js';
import type { ConversationSceneState } from './conversation-scene.js';
/** World-state key holding every live scene (adr-320 contracts.md §1.3). */
export declare const CHARACTER_SCENES_KEY = "character.scenes";
/** The stored shape under `character.scenes` — plain JSON-safe data. */
export interface SceneStoreState {
    /** Monotonic scene-id sequence (ids stay unique across a save's lifetime). */
    nextSceneSeq: number;
    /** Live scenes by id. Closed scenes are removed (memory keeps their trace). */
    scenes: Record<string, ConversationSceneState>;
    /**
     * Manner beat rotation cursors (ADR-320 D5), keyed
     * `<ownerId>:<rowIndex>` → last emitted beat index. Rides the store so
     * no-back-to-back-repeat survives save/restore byte-identically.
     */
    mannerRotation: Record<string, number>;
}
/**
 * Read the scene store from world state (a fresh empty store when the key
 * has never been written).
 *
 * @param world - The live world
 * @returns The current store state
 */
export declare function readSceneStore(world: WorldModel): SceneStoreState;
/**
 * Every live scene, in stable (insertion) order.
 *
 * @param world - The live world
 * @returns The live scenes
 */
export declare function liveScenes(world: WorldModel): ConversationSceneState[];
/**
 * A live scene by id.
 *
 * @param world - The live world
 * @param sceneId - The scene id
 * @returns The scene, or undefined when closed or never opened
 */
export declare function sceneOf(world: WorldModel, sceneId: string): ConversationSceneState | undefined;
/**
 * The live scene a participant is in, if any (at most one — the store's
 * participation invariant).
 *
 * @param world - The live world
 * @param participantId - The participant entity id
 * @returns The scene, or undefined when the participant is in none
 */
export declare function sceneWith(world: WorldModel, participantId: string): ConversationSceneState | undefined;
```

### traits/concealment/concealmentTrait

```typescript
/**
 * Concealment trait for hiding spots (ADR-148)
 *
 * Entities with this trait can serve as hiding spots for actors.
 * The trait declares which positions are available (behind, under, on, inside)
 * and the quality of concealment the spot provides.
 *
 * Public interface: ConcealmentTrait, ConcealmentPosition, isConcealmentTrait.
 * Owner context: @sharpee/world-model / traits
 */
import { ITrait } from '../trait.js';
/** How an actor can hide relative to the entity */
export type ConcealmentPosition = 'behind' | 'under' | 'on' | 'inside';
/** How well the hiding spot conceals — affects NPC detection at the story level */
export type ConcealmentQuality = 'poor' | 'fair' | 'good' | 'excellent';
/**
 * Trait for entities that serve as hiding spots.
 *
 * @example
 * ```typescript
 * const curtain = world.createEntity('curtain', 'object');
 * curtain.add(new ConcealmentTrait({
 *   positions: ['behind'],
 *   quality: 'good',
 * }));
 * ```
 */
export declare class ConcealmentTrait implements ITrait {
    static readonly type = "if.trait.concealment";
    readonly type = "if.trait.concealment";
    /** Which positions this entity supports for hiding */
    positions: ConcealmentPosition[];
    /** How many actors can hide here simultaneously (default: 1) */
    capacity: number;
    /** Quality of concealment — used by story-level NPC detection logic */
    quality: ConcealmentQuality;
    constructor(options: {
        positions: ConcealmentPosition[];
        quality: ConcealmentQuality;
        capacity?: number;
    });
    /**
     * Check if this entity supports a given hiding position.
     *
     * @param position - The position to check
     * @returns True if the position is available
     */
    supportsPosition(position: ConcealmentPosition): boolean;
}
/**
 * Type guard for ConcealmentTrait
 */
export declare function isConcealmentTrait(trait: ITrait): trait is ConcealmentTrait;
```

### traits/concealment/concealedStateTrait

```typescript
/**
 * Concealed state trait — dynamic trait applied to actors when hiding (ADR-148)
 *
 * Added by the hiding action, removed by the revealing action or implicit reveal.
 * Presence of this trait IS the concealed state — no boolean flag needed.
 *
 * Registers the if.scope.visible capability to block VisibilityBehavior.canSee().
 * When an NPC calls canSee() on a concealed actor, the capability behavior
 * returns { valid: false }, making the actor invisible.
 *
 * Public interface: ConcealedStateTrait, IConcealedStateTrait, isConcealed, getConcealmentState.
 * Owner context: @sharpee/world-model / traits
 */
import { ITrait } from '../trait.js';
import { IFEntity } from '../../entities/index.js';
import { ConcealmentPosition, ConcealmentQuality } from './concealmentTrait.js';
/**
 * Data interface for the concealed state.
 */
export interface IConcealedStateTrait {
    /** The entity the actor is hiding behind/under/on/inside */
    targetId: string;
    /** How the actor is hiding */
    position: ConcealmentPosition;
    /** Snapshot of the hiding spot's quality at time of concealment */
    quality: ConcealmentQuality;
}
/**
 * Dynamic trait applied to an actor to mark them as concealed.
 *
 * The trait registers the `if.scope.visible` capability so that
 * VisibilityBehavior.canSee() automatically returns false for
 * concealed actors.
 */
export declare class ConcealedStateTrait implements ITrait, IConcealedStateTrait {
    static readonly type = "if.trait.concealed_state";
    readonly type = "if.trait.concealed_state";
    /** Registers the visibility capability — concealed actors block canSee() */
    static readonly capabilities: readonly ["if.scope.visible"];
    targetId: string;
    position: ConcealmentPosition;
    quality: ConcealmentQuality;
    constructor(data: IConcealedStateTrait);
}
/**
 * Check if an entity is concealed.
 *
 * @param entity - The entity to check
 * @returns True if the entity has ConcealedStateTrait
 */
export declare function isConcealed(entity: IFEntity): boolean;
/**
 * Get the concealment details for an entity, or undefined if not concealed.
 *
 * @param entity - The entity to check
 * @returns The concealment state, or undefined
 */
export declare function getConcealmentState(entity: IFEntity): IConcealedStateTrait | undefined;
```

### traits/concealment/concealedVisibilityBehavior

```typescript
/**
 * Visibility behavior for concealed actors (ADR-148)
 *
 * Default behavior: a concealed actor is invisible to all observers.
 * Stories can override this for specific NPC types via capability dispatch
 * (e.g., alert guards can see through poor/fair concealment).
 *
 * Public interface: ConcealedVisibilityBehavior, registerConcealedVisibilityBehavior.
 * Owner context: @sharpee/world-model / traits / concealment
 */
import { CapabilityBehavior } from '../../capabilities/capability-behavior.js';
import { WorldModel } from '../../world/WorldModel.js';
/**
 * Default visibility behavior for concealed actors.
 *
 * Blocks canSee() for all observers. The observerId is available in the
 * validate call for story-level overrides that need to check who is looking.
 */
export declare const ConcealedVisibilityBehavior: CapabilityBehavior;
/**
 * Register the default visibility behavior for concealed actors.
 *
 * Call this during a game's initialization, once per `WorldModel` instance
 * (ADR-207 — the binding map is per-world, not process-global). Stories that
 * need NPC detection can register their own behavior for specific trait
 * types on the same `world` using the same capability dispatch override
 * pattern.
 *
 * @param world - The world instance to register the binding on.
 */
export declare function registerConcealedVisibilityBehavior(world: WorldModel): void;
```

### traits/acoustic/acousticTrait

```typescript
/**
 * Acoustic trait — wall-intrinsic sound-cost data (ADR-172).
 *
 * Per ADR-173's whole-wall-vs-per-side trait taxonomy, a wall's *base*
 * acoustic cost (the contribution of its material — plaster vs masonry
 * vs soundproof panel) is symmetric from both sides. It lives in the
 * whole-wall slot: attached to the wall entity itself, not to either
 * side's per-side data.
 *
 * Per-side dampening (a tapestry covering one face, a peephole drilled
 * through one face) lives on the *obstructor* entity and uses
 * `AcousticDampenerTrait` (the per-side capability-specific obstructor
 * trait per ADR-173's generalized obstructor protocol).
 *
 * Phase 2 ships only the trait shape and its tier→cost table. The
 * propagation algorithm in `@sharpee/engine` (Phase 3) consumes
 * `ACOUSTIC_TIER_COSTS`.
 *
 * Owner context: `@sharpee/world-model` — wall / spatial primitives.
 *
 * @see ADR-172 — Spatial Sound Propagation
 * @see ADR-173 — Wall Adjacency Primitive (taxonomy)
 */
import { ITrait } from '../trait.js';
/**
 * The four discrete acoustic tiers a wall material may have. Authored
 * qualitatively at world-load time; the propagation algorithm reads the
 * cost via `ACOUSTIC_TIER_COSTS`.
 */
export type AcousticTier = 'thin' | 'default' | 'thick' | 'soundproof';
/**
 * Platform-default acoustic costs per wall tier, in path-cost units
 * (ADR-172). Walls without an explicit `AcousticTrait` resolve to
 * `default`.
 *
 * `Infinity` for `soundproof` collapses to `silent` audibility through
 * the standard clarity formula (`clarity = budget − cost`) without the
 * propagation algorithm needing a special case.
 */
export declare const ACOUSTIC_TIER_COSTS: Readonly<Record<AcousticTier, number>>;
/**
 * Acoustic trait — attaches to wall entities to declare their intrinsic
 * acoustic cost tier. Whole-wall (symmetric) per ADR-173 taxonomy.
 *
 * @example
 * world.createWall({
 *   between: [parlor, library],
 *   whole: [new AcousticTrait('thick')],
 *   sides: { ... }
 * });
 */
export declare class AcousticTrait implements ITrait {
    readonly tier: AcousticTier;
    static readonly type: "if.trait.acoustic";
    /**
     * Per ADR-173 taxonomy. Documentation only — not enforced; the wall
     * creation API simply attaches whole-wall traits via `wall.add()`
     * and per-side data via `wall.sides`.
     */
    static readonly slot = "whole-wall";
    readonly type: "if.trait.acoustic";
    constructor(tier: AcousticTier);
}
```

### traits/acoustic/acousticDampenerTrait

```typescript
/**
 * Acoustic dampener trait — obstructor-side sound-cost contribution
 * (ADR-172). Attaches to entities (tapestries, peepholes, foam panels,
 * heavy curtains) that, when referenced as a wall side's obstructor
 * (via `IWallSideData.obstructedBy` per ADR-173), modify the wall's
 * effective acoustic cost.
 *
 * Per ADR-173's generalized obstructor protocol, the wall does *not*
 * hardcode rules about what obstructors do; the obstructor's own
 * traits declare which capabilities it modifies. `AcousticDampenerTrait`
 * is the first capability-specific obstructor trait (ADR-172); future
 * capabilities (visual line-of-sight, olfactory, thermal) ship sibling
 * traits via the same protocol without changes to wall-substrate code.
 *
 * Sign convention:
 *   - **Positive** `contribution` adds to the wall's effective cost
 *     (dampens — tapestry, foam panel, heavy curtain).
 *   - **Negative** `contribution` subtracts from the wall's effective
 *     cost (more permeable — peephole, hole, vent opening).
 *
 * Phase 2 ships only the trait shape. The wall's effective acoustic
 * cost is computed by the propagation algorithm in `@sharpee/engine`
 * (Phase 3), which consults this trait via the obstructor-protocol
 * helpers shipped in ADR-173 Phase 5.
 *
 * Owner context: `@sharpee/world-model` — wall / spatial primitives.
 *
 * @see ADR-172 — Spatial Sound Propagation
 * @see ADR-173 — Wall Adjacency Primitive (obstructor protocol)
 */
import { ITrait } from '../trait.js';
/**
 * Acoustic dampener trait — attaches to obstructor entities (tapestry,
 * peephole, foam panel, heavy curtain).
 *
 * @example
 * const tapestry = author.createEntity('tapestry', EntityType.OBJECT);
 * tapestry.add(new AcousticDampenerTrait(2));   // +2 dampening
 * author.moveEntity(tapestry.id, parlor.id);
 *
 * world.createWall({
 *   between: [parlor, library],
 *   sides: {
 *     [parlor.id]: { adjective: 'oak', obstructedBy: tapestry.id },
 *     [library.id]: { adjective: 'brick' },
 *   },
 * });
 */
export declare class AcousticDampenerTrait implements ITrait {
    readonly contribution: number;
    static readonly type: "if.trait.acoustic_dampener";
    /**
     * Per ADR-173 taxonomy. Documentation only — not enforced; obstructors
     * are referenced by the wall's per-side `obstructedBy` and located by
     * room at query time per the ADR-173 obstructor protocol.
     */
    static readonly slot = "obstructor";
    readonly type: "if.trait.acoustic_dampener";
    constructor(contribution: number);
}
```

### traits/listener/listenerTrait

```typescript
/**
 * Listener trait — marks an entity as eligible to receive
 * `AudibilityEvent`s from the propagation function (ADR-172).
 *
 * Per ADR-172 §Multi-listener dispatch:
 *  - The **player** gets this trait automatically during engine
 *    initialization (Phase 4 wires this); story authors do not add it
 *    manually.
 *  - **NPCs** opt in by attaching the trait (used by L2+ for NPC
 *    reactivity — e.g., an NPC hears a scream and runs toward it).
 *  - **Devices** may also be Listeners (an intercom microphone, a
 *    phone receiver, a recorder); see ADR-172 §Active acoustic
 *    devices (deferred composition pattern).
 *
 * Phase 2 ships the trait as a presence flag — no data fields. Future
 * fields (per-listener sensitivity, deafness, kind filters) require a
 * future ADR.
 *
 * Owner context: `@sharpee/world-model` — sensory primitives.
 *
 * @see ADR-172 — Spatial Sound Propagation
 */
import { ITrait } from '../trait.js';
/**
 * Listener trait — presence flag. Entities carrying it are enumerated
 * by the propagation function and receive `AudibilityEvent`s.
 *
 * @example
 * // Engine player init (Phase 4) attaches automatically:
 * player.add(new ListenerTrait());
 *
 * // Story-side NPC opt-in:
 * const guard = author.createEntity('guard', EntityType.ACTOR);
 * guard.add(new ListenerTrait());
 */
export declare class ListenerTrait implements ITrait {
    static readonly type: "if.trait.listener";
    readonly type: "if.trait.listener";
}
```

### traits/obstructor-protocol

```typescript
/**
 * Generalized obstructor-protocol query helpers (ADR-173).
 *
 * A wall side may declare an `obstructedBy` reference to another entity in
 * the same room. That obstructor's *own traits* declare the capabilities it
 * modifies — `AcousticDampenerTrait` for sound (ADR-172), future
 * `BreachBlockerTrait` for breaching, future `VisualConduitTrait` for
 * line-of-sight, and so on. The wall is the aggregator: capability consumers
 * call into this module to ask "is there a contribution from this side's
 * obstructor for this capability?", and the wall walks both sides for the
 * cross-side sum AC-9 + AC-10 in ADR-173 require.
 *
 * Per ADR-173 §"obstruction is automatically lifted when the obstructor
 * moves", the obstructor's *current* location is re-checked at query time —
 * the wall does not store an obstruction flag. Move the bookcase aside and
 * the obstruction lifts without explicit event handling. Authors who want
 * custom side-effects on movement use ADR-052 event handlers in the usual
 * way; the default protocol behavior is purely query-time.
 *
 * Public interface: `getCurrentObstructor`, `findTraitOnObstructor`,
 * `findTraitsOnObstructors`. The latter two implement the obstructor-trait
 * protocol; the first is the underlying location-aware lookup useful for
 * non-trait queries (e.g. a future BREACH action rendering "the bookcase
 * blocks your access" without consulting any trait).
 *
 * Owner context: `@sharpee/world-model` — wall / spatial primitives.
 */
import type { EntityId } from '@sharpee/core';
import type { IFEntity } from '../entities/if-entity.js';
import type { WallEntity } from '../entities/wall-entity.js';
import type { ITrait } from './trait.js';
/**
 * Narrow world-model surface required to evaluate obstructors. Implemented
 * by `WorldModel`; passed in by callers so the helper has no implicit
 * dependency on the full world API.
 */
export interface IObstructorQueryWorld {
    getEntity(id: string): IFEntity | undefined;
    getLocation(id: string): string | undefined;
}
/**
 * Returns the entity currently obstructing a wall side, or undefined when
 * no obstructor is in effect.
 *
 * Returns undefined when:
 *  - the side has no `obstructedBy` declared
 *  - the obstructor entity no longer exists in the world
 *  - the obstructor is not currently located in the side's room (it was
 *    moved aside, taken into inventory, etc.)
 *
 * The runtime location check is the load-bearing semantics: ADR-173 keeps
 * obstruction state implicit so that PUSH BOOKCASE / TAKE TAPESTRY lift
 * obstruction without further bookkeeping.
 */
export declare function getCurrentObstructor(wall: WallEntity, side: EntityId, world: IObstructorQueryWorld): IFEntity | undefined;
/**
 * Returns the capability-specific trait carried by the given side's current
 * obstructor, or undefined if no contribution applies.
 *
 * Returns undefined when:
 *  - no obstructor is currently present on this side
 *    (per `getCurrentObstructor`)
 *  - the obstructor lacks the requested trait
 *
 * AC-10 (ADR-173): an obstructor lacking the trait contributes zero to that
 * capability — callers that sum contributions treat undefined as 0.
 */
export declare function findTraitOnObstructor<T extends ITrait>(wall: WallEntity, side: EntityId, traitType: string, world: IObstructorQueryWorld): T | undefined;
/**
 * Result of a cross-side obstructor-trait scan: one entry per side that has
 * a current obstructor carrying the requested trait. The `side` field is
 * the room id of the obstructed side (i.e. the room the obstructor sits
 * in); the `obstructor` is the resolved entity; `trait` is the matching
 * trait instance.
 */
export interface IObstructorTraitMatch<T extends ITrait> {
    side: EntityId;
    obstructor: IFEntity;
    trait: T;
}
/**
 * Walks both sides of the wall and returns the matching capability-specific
 * trait for each side that has one.
 *
 * Returns an empty array when neither side has an obstructor with the
 * requested trait — the AC-10 zero-contribution case for the cross-side
 * aggregation pattern.
 *
 * This is the helper ADR-172's acoustic-cost formula consults to sum
 * `AcousticDampenerTrait.acousticCostModifier` across both sides
 * (AC-9 in ADR-173, AC-7 in ADR-172). Future capabilities follow the same
 * shape — pass the trait type the capability declares, sum contributions
 * the way that capability cares about.
 */
export declare function findTraitsOnObstructors<T extends ITrait>(wall: WallEntity, traitType: string, world: IObstructorQueryWorld): IObstructorTraitMatch<T>[];
```

### traits/tool-requirement

```typescript
/**
 * The one tool-requirement shape every tool-gated trait holds.
 *
 * A trait that needs a tool — Cuttable, Diggable, Flammable, Openable,
 * LightSource — carries an optional `toolRequirement`: absent means no tool
 * is needed, present means one of its `tools` must be used. The standard
 * actions read it through one resolver, so a new tool-gated verb adds no
 * fields of its own. The value is plain data, so it saves and restores with
 * the trait.
 *
 * Public interface: `ToolRequirement`, `IToolGated`, `toolRequirement()`,
 * `accepts()`.
 *
 * Owner context: `@sharpee/world-model` — traits.
 *
 * References: alignment-fixes Q12 (Older-1). `LockableTrait`'s key is not a
 * tool requirement: a key is the lock's own concept.
 */
import { type EntityId } from '@sharpee/core';
/** The tools that satisfy a requirement, in declaration order. Never empty. */
export interface ToolRequirement {
    readonly tools: readonly EntityId[];
}
/** A trait whose action needs a tool. Absent `toolRequirement`: no tool needed. */
export interface IToolGated {
    toolRequirement?: ToolRequirement;
}
/**
 * Builds a tool requirement.
 * @param tools the accepted tool ids, in declaration order
 * @returns the requirement
 * @throws when no tool is given — an empty requirement could never be met
 */
export declare function toolRequirement(...tools: EntityId[]): ToolRequirement;
/**
 * Whether a tool satisfies a requirement.
 * @param requirement the requirement
 * @param toolId the offered tool
 * @returns true when the tool is one the requirement accepts
 */
export declare function accepts(requirement: ToolRequirement, toolId: EntityId): boolean;
```

### traits/enterable/enterableTrait

```typescript
/**
 * Trait for objects that can be entered by actors (baskets, vehicles, chairs, etc.)
 *
 * Separates the "can be entered" concern from ContainerTrait's "can hold items" concern.
 * Entities with EnterableTrait can have players/actors enter them.
 */
import { ITrait } from '../trait.js';
/**
 * Configuration options for EnterableTrait
 */
export interface EnterableTraitConfig {
    /** Preposition for entering: 'in' for containers, 'on' for supporters */
    preposition?: 'in' | 'on';
}
/**
 * Trait for enterable objects
 */
export declare class EnterableTrait implements ITrait {
    static readonly type: "enterable";
    readonly type: "enterable";
    /** Preposition for entering (default: 'in') */
    preposition: 'in' | 'on';
    constructor(config?: EnterableTraitConfig);
}
/**
 * Type guard for EnterableTrait
 */
export declare function isEnterableTrait(trait: ITrait): trait is EnterableTrait;
/**
 * Factory function for creating EnterableTrait
 */
export declare function createEnterableTrait(config?: EnterableTraitConfig): EnterableTrait;
```

### traits/equipped/equippedTrait

```typescript
/**
 * Equipped trait for items that are currently equipped by an actor
 */
import { ITrait } from '../trait.js';
export interface IEquippedData {
    /** Which slot this item is equipped in */
    slot?: 'weapon' | 'armor' | 'shield' | 'helmet' | 'boots' | 'gloves' | 'ring' | 'amulet' | 'accessory';
    /** Whether this item is currently equipped */
    isEquipped?: boolean;
    /** Custom message when equipping */
    equipMessage?: string;
    /** Custom message when unequipping */
    unequipMessage?: string;
    /** Whether this item can be equipped in combat */
    quickEquip?: boolean;
    /** Stat modifiers when equipped */
    modifiers?: {
        attack?: number;
        defense?: number;
        health?: number;
        speed?: number;
    };
}
/**
 * Equipped trait indicates an item is currently equipped by an actor.
 *
 * This trait contains only data - all equipment logic
 * is in EquipmentBehavior.
 */
export declare class EquippedTrait implements ITrait, IEquippedData {
    static readonly type: 'equipped';
    readonly type: 'equipped';
    slot: 'weapon' | 'armor' | 'shield' | 'helmet' | 'boots' | 'gloves' | 'ring' | 'amulet' | 'accessory';
    isEquipped: boolean;
    equipMessage?: string;
    unequipMessage?: string;
    quickEquip: boolean;
    modifiers?: {
        attack?: number;
        defense?: number;
        health?: number;
        speed?: number;
    };
    constructor(data?: IEquippedData);
}
```

### traits/open-inventory/openInventoryTrait

```typescript
/**
 * @file Open Inventory Trait
 * @description Marks an NPC's inventory as reachable by other actors.
 *
 * By default, items held by an NPC (actor) are visible but not reachable
 * by the player — like a closed transparent container. Adding this trait
 * to an actor makes their inventory reachable, allowing the player to
 * take items directly from them.
 *
 * @public OpenInventoryTrait
 * @owner world-model / scope
 */
import { ITrait } from '../trait.js';
/**
 * When applied to an actor, makes their carried items reachable by others.
 *
 * Without this trait, NPC inventory items are VISIBLE but not REACHABLE.
 * With this trait, NPC inventory items follow normal reachability rules.
 *
 * Use cases:
 * - A horse carrying saddlebags the player can reach into
 * - A friendly NPC holding out an item for the player to take
 * - A dead NPC whose belongings are accessible
 */
export declare class OpenInventoryTrait implements ITrait {
    static readonly type: "openInventory";
    readonly type: "openInventory";
    constructor(data?: Partial<OpenInventoryTrait>);
}
```

### traits/region/regionTrait

```typescript
/**
 * Region trait for geographic groupings of rooms (ADR-149).
 *
 * Entities with this trait represent named spatial regions. Rooms declare
 * membership via RoomTrait.regionId, and a room is in at most one region.
 * Regions do not nest (ADR-360 D5).
 *
 * Public interface: RegionTrait, IRegionData.
 * Owner context: @sharpee/world-model — traits / spatial
 */
import { ITrait } from '../trait.js';
/**
 * Data interface for RegionTrait construction.
 *
 * @param name - Human-readable region name (required).
 * @param ambientSound - Region-wide ambient sound propagated to rooms.
 * @param ambientSmell - Region-wide ambient smell propagated to rooms.
 * @param defaultDark - Whether rooms in this region default to dark.
 */
export interface IRegionData {
    name: string;
    ambientSound?: string;
    ambientSmell?: string;
    defaultDark?: boolean;
}
/**
 * Marks an entity as a spatial region that groups rooms.
 *
 * Rooms reference their region via `RoomTrait.regionId`. A region holds
 * rooms only, never another region, so a room's region is that one id.
 */
export declare class RegionTrait implements ITrait, IRegionData {
    static readonly type: "region";
    readonly type: "region";
    /** Human-readable region name. */
    name: string;
    /** Region-wide ambient sound propagated to contained rooms. */
    ambientSound?: string;
    /** Region-wide ambient smell propagated to contained rooms. */
    ambientSmell?: string;
    /** Whether rooms in this region default to dark. */
    defaultDark: boolean;
    constructor(data: IRegionData);
}
```

### traits/scene/sceneTrait

```typescript
/**
 * Scene trait for temporal story phases (ADR-149).
 *
 * Entities with this trait represent named dramatic episodes with
 * begin/end conditions evaluated each turn by the engine. Multiple
 * scenes can be active simultaneously. Scenes can be recurring.
 *
 * Condition closures are NOT serializable. On save/restore, trait
 * data (state, activeTurns, etc.) persists, but stories must
 * re-register conditions after restore.
 *
 * Public interface: SceneTrait, ISceneData, SceneState.
 * Owner context: @sharpee/world-model — traits / temporal
 */
import { ITrait } from '../trait.js';
/** Possible states for a scene lifecycle. */
export type SceneState = 'waiting' | 'active' | 'ended';
/**
 * Data interface for SceneTrait construction.
 *
 * @param name - Human-readable scene name (required).
 * @param state - Initial state. Defaults to 'waiting'.
 * @param recurring - Whether the scene can re-activate after ending.
 * @param activeTurns - Turns the scene has been active. Defaults to 0.
 * @param beganAtTurn - Turn number when the scene last began.
 * @param endedAtTurn - Turn number when the scene last ended.
 */
export interface ISceneData {
    name: string;
    state?: SceneState;
    recurring?: boolean;
    activeTurns?: number;
    beganAtTurn?: number;
    endedAtTurn?: number;
}
/**
 * Marks an entity as a temporal scene — a dramatic episode with
 * begin/end conditions polled each turn by the engine.
 */
export declare class SceneTrait implements ITrait, ISceneData {
    static readonly type: "scene";
    readonly type: "scene";
    /** Human-readable scene name. */
    name: string;
    /** Current lifecycle state. */
    state: SceneState;
    /** Whether the scene can activate more than once. */
    recurring: boolean;
    /** Number of turns the scene has been active (0 if not active). */
    activeTurns: number;
    /** Turn number when the scene last began. */
    beganAtTurn?: number;
    /** Turn number when the scene last ended. */
    endedAtTurn?: number;
    constructor(data: ISceneData);
}
```

### traits/weapon/weaponTrait

```typescript
/**
 * Weapon trait for entities that can be used to attack
 */
import { ITrait } from '../trait.js';
export interface IWeaponData {
    /** Damage bonus added to attacks - ADR-072 */
    damage?: number;
    /** Skill bonus when wielding this weapon - ADR-072 */
    skillBonus?: number;
    /** Extra damage to undead/spirits - ADR-072 */
    isBlessed?: boolean;
    /** Whether this weapon glows near danger (e.g., elvish sword) - ADR-072 */
    glowsNearDanger?: boolean;
    /** Whether this weapon is currently glowing - ADR-072 */
    isGlowing?: boolean;
    /** Required trait to wield effectively - ADR-072 */
    requiredTrait?: string;
    /** Minimum damage this weapon can inflict (legacy, use damage) */
    minDamage?: number;
    /** Maximum damage this weapon can inflict (legacy, use damage) */
    maxDamage?: number;
    /** Type of weapon (blade, blunt, piercing, magic, etc.) */
    weaponType?: string;
    /** Whether this weapon requires two hands */
    twoHanded?: boolean;
    /** Custom attack message when using this weapon */
    attackMessage?: string;
    /** Custom sound when weapon hits */
    hitSound?: string;
    /** Whether this weapon can break */
    breakable?: boolean;
    /** Durability remaining (if breakable) */
    durability?: number;
    /** Maximum durability (if breakable) */
    maxDurability?: number;
}
/**
 * Weapon trait indicates an entity can be used to attack.
 *
 * This trait contains only data - all combat logic
 * is in WeaponBehavior and AttackBehavior.
 */
export declare class WeaponTrait implements ITrait, IWeaponData {
    static readonly type: 'weapon';
    readonly type: 'weapon';
    damage: number;
    skillBonus: number;
    isBlessed: boolean;
    glowsNearDanger: boolean;
    isGlowing: boolean;
    requiredTrait?: string;
    minDamage: number;
    maxDamage: number;
    weaponType: string;
    twoHanded: boolean;
    attackMessage?: string;
    hitSound?: string;
    breakable: boolean;
    durability?: number;
    maxDurability?: number;
    constructor(data?: IWeaponData);
    /**
     * Set the glow state (for elvish sword behavior)
     */
    setGlowing(glowing: boolean): void;
}
```

### traits/breakable/breakableTrait

```typescript
/**
 * Breakable trait for entities that can be broken with a single hit
 */
import { ITrait } from '../trait.js';
export interface IBreakableData {
    /** Whether this object is already broken */
    broken?: boolean;
    /** Whether dropping it on a floor or throwing it breaks it (ADR-373 D4) */
    fragile?: boolean;
}
/**
 * Breakable trait indicates an entity can be broken with a single hit.
 *
 * This trait contains only data - all breaking logic
 * is in BreakableBehavior. Story-specific properties (messages,
 * sounds, debris, etc.) should be handled through event handlers.
 */
export declare class BreakableTrait implements ITrait, IBreakableData {
    static readonly type: 'breakable';
    readonly type: 'breakable';
    broken: boolean;
    fragile: boolean;
    constructor(data?: IBreakableData);
}
```

### traits/destructible/destructibleTrait

```typescript
/**
 * Destructible trait for entities that require multiple hits or specific tools to destroy
 */
import { ITrait } from '../trait.js';
export interface IDestructibleData {
    /** Current hit points */
    hitPoints?: number;
    /** Maximum hit points */
    maxHitPoints?: number;
    /** Whether this requires a weapon to damage */
    requiresWeapon?: boolean;
    /** Specific weapon type required (e.g., 'blade', 'magic') */
    requiresType?: string;
    /** Entity type to transform into when destroyed */
    transformTo?: string;
    /** Exit direction to reveal when destroyed (for barriers) */
    revealExit?: string;
    /** Custom message when damaged but not destroyed - injected into events */
    damageMessage?: string;
    /** Custom message when destroyed - injected into events */
    destroyMessage?: string;
    /** Whether this is invulnerable to normal attacks */
    invulnerable?: boolean;
    /** Armor value that reduces damage */
    armor?: number;
}
/**
 * Destructible trait indicates an entity can be destroyed with multiple hits.
 *
 * This trait contains only data - all destruction logic
 * is in DestructibleBehavior. Messages are stored here to be
 * injected into events during the report phase.
 */
export declare class DestructibleTrait implements ITrait, IDestructibleData {
    static readonly type: 'destructible';
    readonly type: 'destructible';
    hitPoints: number;
    maxHitPoints: number;
    requiresWeapon: boolean;
    requiresType?: string;
    transformTo?: string;
    revealExit?: string;
    damageMessage?: string;
    destroyMessage?: string;
    invulnerable: boolean;
    armor: number;
    constructor(data?: IDestructibleData);
}
```

### traits/combatant/combatantTrait

```typescript
/**
 * Combatant trait for entities that can engage in combat.
 *
 * Combat STATS only (ADR-226 / ADR-223 child A): a combatant's health, alive/
 * conscious state, and recovery live on the entity's {@link HealthTrait} — the single
 * life-state source — not here. `CombatantTrait` *requires* a `HealthTrait`
 * (enforced at load; ADR-226 §2 / AC-7). Hostility stays here for now (moves to
 * disposition in ADR-223 child C).
 *
 * Data only — all combat logic is in `CombatBehavior`, which reads/writes health
 * through `HealthBehavior`.
 * Owner context: `@sharpee/world-model` — combat stats (requires the HEALTH layer).
 */
import { ITrait } from '../trait.js';
export interface ICombatantData {
    /** Combat skill (0-100, affects hit/dodge chance) - ADR-072 */
    skill?: number;
    /** Natural damage (if no weapon) - ADR-072 */
    baseDamage?: number;
    /** Armor value that reduces damage */
    armor?: number;
    /** Attack power modifier (legacy, use baseDamage) */
    attackPower?: number;
    /** Defense modifier */
    defense?: number;
    /** Custom message when hit */
    hitMessage?: string;
    /** Custom message when killed */
    deathMessage?: string;
    /** Custom message when attacking */
    attackMessage?: string;
    /** Whether this combatant is hostile by default (moves to disposition, ADR-223 child C) */
    hostile?: boolean;
    /** Whether this combatant can retaliate */
    canRetaliate?: boolean;
    /** Whether inventory drops when killed */
    dropsInventory?: boolean;
    /** Experience points awarded when defeated */
    experienceValue?: number;
    /** Whether this combatant is undead/spirit (affects blessed weapon bonus) */
    isUndead?: boolean;
}
/**
 * Combatant trait indicates an entity can engage in combat.
 *
 * This trait contains only combat *stats* — health and life-state are on the
 * required {@link HealthTrait}. All combat logic is in `CombatBehavior`.
 */
export declare class CombatantTrait implements ITrait, ICombatantData {
    static readonly type: 'combatant';
    readonly type: 'combatant';
    skill: number;
    baseDamage: number;
    armor: number;
    attackPower: number;
    defense: number;
    hitMessage?: string;
    deathMessage?: string;
    attackMessage?: string;
    hostile: boolean;
    canRetaliate: boolean;
    dropsInventory: boolean;
    experienceValue: number;
    isUndead: boolean;
    constructor(data?: ICombatantData);
}
```

### traits/health/healthTrait

```typescript
/**
 * Health Trait (ADR-226 — the HEALTH layer of ADR-223's four-layer NPC model).
 *
 * The single creature life-state model: current/max health, a derived
 * consciousness threshold, an `asleep` flag, and a first-class terminal
 * dead-by-cause state. This is the one source of mortality/consciousness truth —
 * `CombatantTrait` and `NpcTrait` no longer carry their own `isAlive`/`isConscious`.
 *
 * Data only — no methods. All derivation (alive/conscious/can-act) and mutation
 * (takeDamage/heal/kill) live in {@link HealthBehavior}, because a getter on the
 * trait does not survive `loadJSON()` deserialization (the `npc-service` `canAct`
 * footgun this layer removes).
 *
 * Public interface: read life-state via `HealthBehavior.{isAlive,isConscious,canAct}`
 * and mutate via `HealthBehavior.{takeDamage,heal,kill}`.
 * Owner context: `@sharpee/world-model` — HEALTH layer (ADR-223 child A).
 */
import { ITrait } from '../trait.js';
/**
 * Constructor/serialization data for {@link HealthTrait}. Every field is optional;
 * see the class constructor for defaults.
 */
export interface IHealthData {
    /** Current health. Defaults to `maxHealth`. */
    health?: number;
    /** Maximum health; `heal` clamps to this. Defaults to `health`, else 10. */
    maxHealth?: number;
    /** Terminal dead-by-cause flag (ADR-224). Defaults to `false`. */
    dead?: boolean;
    /** Cause recorded alongside `dead` (e.g. 'combat', 'grue', 'fall'). */
    causeOfDeath?: string;
    /** Full health but voluntarily not acting (a daemon/story concern). Defaults to `false`. */
    asleep?: boolean;
    /**
     * Fraction of `maxHealth` at/below which the entity is unconscious.
     * Defaults to `0.2` (ADR-072 20%-health parity).
     */
    unconsciousThreshold?: number;
}
/**
 * The creature life-state trait. Data-only; see file header.
 *
 * Invariants (enforced by {@link HealthBehavior}, not by getters here):
 * - `alive`   ⇔ `!dead && health > 0`
 * - `conscious` ⇔ `alive && !asleep && health > maxHealth * unconsciousThreshold`
 * There is no stored knocked-out flag and no recovery timer — consciousness is
 * purely derived from `health` (ADR-226 §1 F1).
 */
export declare class HealthTrait implements ITrait, IHealthData {
    static readonly type: 'health';
    readonly type: 'health';
    health: number;
    maxHealth: number;
    dead: boolean;
    causeOfDeath?: string;
    asleep: boolean;
    unconsciousThreshold: number;
    constructor(data?: IHealthData);
}
```

### traits/memory/memoryTrait

```typescript
/**
 * MemoryTrait: what one actor remembers (ADR-418 Amendment 1, A3 and A5).
 *
 * A memory is one actor's record of one thing, person or room. It is not the
 * character model's knowledge, which holds topics. The trait is data only:
 * `MemoryBehavior` makes every change to it, and `RecallBehavior` answers
 * every question about it. `memory-readers.test.ts` fails when any other
 * file reads it.
 *
 * Public interface: MemoryTrait, IMemoryData, Memory, MemoryMark, Remembering.
 * Owner context: `@sharpee/world-model`, memory.
 */
import type { EntityId } from '@sharpee/core';
import type { ITrait } from '../trait.js';
/** What a memory records of how it came about. */
export type MemoryMark = 'seen'
/** Set by the examining action. */
 | 'examined'
/** A room the actor has been in. */
 | 'been-in'
/** Given by the author, by a line or a statement. It never fades. */
 | 'given';
/** One actor's record of one thing, person or room. */
export interface Memory {
    marks: MemoryMark[];
    /** Where it was last perceived; null when it was in no place, or that is not known. */
    place: EntityId | null;
    /** The turn it was last perceived or marked in, or given in when it never was. */
    turn: number;
}
/** How a statement has set an actor's memory: nothing new goes in, or each memory lasts this many turns. */
export type Remembering = 'stopped' | number;
/** Constructor and save data for {@link MemoryTrait}. */
export interface IMemoryData {
    memories?: Record<EntityId, Memory>;
    forgotten?: Record<EntityId, Memory>;
    usualLength?: number;
    remembering?: Remembering;
}
/**
 * One actor's memories. An actor gets the trait when it first forms or is
 * given a memory, or when its memory is set.
 */
export declare class MemoryTrait implements ITrait, IMemoryData {
    static readonly type: 'if.trait.memory';
    readonly type: 'if.trait.memory';
    /** By the entity remembered, in the order they were formed or brought back. */
    memories: Record<EntityId, Memory>;
    /** The memories a statement set aside. Remembering brings them back. */
    forgotten: Record<EntityId, Memory>;
    /** How many turns the actor's memories usually last. Absent, they last for good. */
    usualLength?: number;
    /** Absent, the actor remembers as usual. */
    remembering?: Remembering;
    constructor(data?: IMemoryData);
}
```

### traits/memory/memoryBehavior

```typescript
/**
 * MemoryBehavior: every change to what an actor remembers (ADR-418
 * Amendment 1, A3 to A5).
 *
 * Forming a memory raises no event: it happens for every actor on every turn.
 * A change an author states returns one event with no message, so it prints
 * nothing, and returns none when it changes nothing.
 *
 * Public interface: MemoryBehavior, MemoryEvents.
 * Owner context: `@sharpee/world-model`, memory. `RecallBehavior` answers the
 * questions.
 */
import { type EntityId, type ISemanticEvent } from '@sharpee/core';
import { Behavior } from '../../behaviors/behavior.js';
import type { IFEntity } from '../../entities/if-entity.js';
import type { WorldModel } from '../../world/WorldModel.js';
import { type MemoryMark } from './memoryTrait.js';
/** The events an author's statements raise. None carries a message. */
export declare const MemoryEvents: {
    readonly GIVEN: 'if.event.memory_given';
    readonly FORGOTTEN: 'if.event.memory_forgotten';
    readonly CHANGED: 'if.event.memory_changed';
};
export declare class MemoryBehavior extends Behavior {
    static requiredTraits: "if.trait.memory"[];
    /**
     * Whether an actor takes anything in: alive, awake (D20), and not stopped (A3).
     *
     * @param actor who is asked about
     * @returns false when no memory forms for them
     */
    static takesIn(actor: IFEntity): boolean;
    /**
     * Form or refresh an actor's memory of something they perceive now.
     * Nothing changes when the actor takes nothing in.
     *
     * @param actor who perceives it
     * @param subject the thing, person or room
     * @param seen whether they see it; false when it comes by another sense only
     * @param place where it is, or null when it is in no place
     * @param world the world
     */
    static perceive(actor: IFEntity, subject: EntityId, seen: boolean, place: EntityId | null, world: WorldModel): void;
    /**
     * Record that an actor examined something or has been in a room. Nothing
     * changes when the actor takes nothing in.
     *
     * @param actor whose memory it is
     * @param subject what they examined or were in
     * @param mark which of the two
     * @param world the world
     */
    static mark(actor: IFEntity, subject: EntityId, mark: Extract<MemoryMark, 'examined' | 'been-in'>, world: WorldModel): void;
    /**
     * Say that a turn's memory step has run. The next turn is "now" from here on.
     *
     * @param turn the turn that ran
     * @param world the world
     */
    static finishTurn(turn: number, world: WorldModel): void;
    /**
     * Give an actor a memory, with whatever they had of it before. It never
     * fades from then on. It works while they have stopped remembering.
     *
     * @param actor who is to remember
     * @param subject the thing, person or room
     * @param world the world
     * @returns the `memory_given` event; none when they had been given it already
     */
    static remember(actor: IFEntity, subject: EntityId, world: WorldModel): ISemanticEvent[];
    /**
     * Give an actor back everything they have forgotten, and everything that
     * had faded, as {@link remember} gives one thing.
     *
     * @param actor who is to remember
     * @param world the world
     * @returns the `memory_given` event; none when they remember it all already
     */
    static rememberEverything(actor: IFEntity, world: WorldModel): ISemanticEvent[];
    /**
     * Set an actor's memory of something aside. Perceiving it again makes a new
     * one, and {@link remember} brings this one back.
     *
     * @param actor who is to forget
     * @param subject the thing, person or room
     * @returns the `memory_forgotten` event; none when they had no memory of it
     */
    static forget(actor: IFEntity, subject: EntityId): ISemanticEvent[];
    /**
     * Set every memory an actor has aside.
     *
     * @param actor who is to forget
     * @returns the `memory_forgotten` event; none when they had no memories
     */
    static forgetEverything(actor: IFEntity): ISemanticEvent[];
    /**
     * Let nothing new into an actor's memory. They keep what they have, for as
     * long as it usually lasts.
     *
     * @param actor the actor
     * @returns the `memory_changed` event; none when they had stopped already
     */
    static stopRemembering(actor: IFEntity): ISemanticEvent[];
    /**
     * Have each of an actor's memories last this many turns, until they start
     * remembering as usual. One who had stopped takes things in again.
     *
     * @param actor the actor
     * @param turns a whole number, 1 or more
     * @returns the `memory_changed` event; none when it was so already
     * @throws when `turns` is not a whole number of 1 or more
     */
    static rememberFor(actor: IFEntity, turns: number): ISemanticEvent[];
    /**
     * Have an actor remember as usual.
     *
     * @param actor the actor
     * @returns the `memory_changed` event; none when they do already
     */
    static startRemembering(actor: IFEntity): ISemanticEvent[];
    /**
     * Say how many turns an actor's memories usually last. This is how the
     * actor is and not a change to them, so it raises no event.
     *
     * @param actor the actor
     * @param turns a whole number, 1 or more
     * @throws when `turns` is not a whole number of 1 or more
     */
    static setUsualLength(actor: IFEntity, turns: number): void;
    /**
     * Drop everyone's memory of an entity that is being deleted (D20). One that
     * is only moved offstage is still remembered.
     *
     * @param id the entity's id
     * @param world the world
     */
    static forgetEntity(id: EntityId, world: WorldModel): void;
    private static traitOf;
    /** The actor's memory of a subject as of this turn: a new one when there is none, or when the old one had faded. */
    private static refreshed;
    /** @returns false when the subject was not forgotten */
    private static bringBack;
    private static setAside;
    private static setRemembering;
    private static stated;
}
```

### traits/deadly-room/deadlyRoomTrait

```typescript
/**
 * Deadly Room Trait (ADR-224 — the reusable deadly-room trigger shape).
 *
 * Marks a room where verbs outside a safe allowlist kill the player: MDL's
 * Aragain Falls ("every verb but LOOK is fatal here"). An optional `chance` turns
 * the same shape into a probabilistic hazard (the grue: a non-safe verb dies only
 * `chance` of the time), rolled against the engine's seeded RNG.
 *
 * Data only — no methods. The lethal/safe verdict lives in {@link DeadlyRoomBehavior}
 * (a getter would not survive `loadJSON()`). The trait carries no logic and no RNG;
 * the deadly-room command transformer supplies the seeded RNG at check time.
 *
 * Public interface: read the verdict via `DeadlyRoomBehavior.checkVerb`.
 * Owner context: `@sharpee/world-model` — the deadly-room trigger shape (ADR-224).
 */
import { ITrait } from '../trait.js';
/**
 * Constructor/serialization data for {@link DeadlyRoomTrait}.
 */
export interface IDeadlyRoomData {
    /** Cause recorded on the death (e.g. 'fall', 'grue'). Defaults to `'hazard'`. */
    cause?: string;
    /** Optional death-text message id (rendered by the language layer). */
    messageId?: string;
    /**
     * Verbs that are safe in this room — matched against a command's resolved
     * action id, tolerant of the bare participle (`'looking'` matches
     * `'if.action.looking'`). Defaults to `['looking', 'examining']` (LOOK/EXAMINE),
     * the MDL falls allowlist.
     */
    safeVerbs?: string[];
    /**
     * Probability (0–1) that a non-safe verb is lethal. When omitted, every non-safe
     * verb is lethal (the falls). When set, the hazard is probabilistic (the grue)
     * and rolled against the engine's seeded RNG — never `Math.random()`.
     */
    chance?: number;
}
/**
 * The deadly-room trigger trait. Data-only; see file header.
 */
export declare class DeadlyRoomTrait implements ITrait, IDeadlyRoomData {
    static readonly type: 'deadlyRoom';
    readonly type: 'deadlyRoom';
    cause: string;
    messageId?: string;
    safeVerbs: string[];
    chance?: number;
    constructor(data?: IDeadlyRoomData);
}
```

### traits/deadly-room/deadlyRoomBehavior

```typescript
/**
 * Behavior for the deadly-room trigger shape (ADR-224).
 *
 * Computes the lethal/safe verdict for a parsed verb against a {@link DeadlyRoomTrait}.
 * Consumers (the deadly-room command transformer) call `checkVerb` rather than
 * reading the trait directly, so the model survives `loadJSON()`.
 *
 * Public interface: `checkVerb`, `isSafeVerb`.
 * Owner context: `@sharpee/world-model` — the deadly-room trigger shape (ADR-224).
 */
import { type SeededRandom } from '@sharpee/core';
import { Behavior } from '../../behaviors/behavior.js';
import { DeadlyRoomTrait } from './deadlyRoomTrait.js';
/** Verdict returned by {@link DeadlyRoomBehavior.checkVerb}. */
export interface DeadlyRoomVerdict {
    /** Whether this verb kills the player in this room. */
    lethal: boolean;
    /** Cause to record on the death (from the trait). */
    cause: string;
    /** Optional death-text message id (from the trait). */
    messageId?: string;
}
export declare class DeadlyRoomBehavior extends Behavior {
    static requiredTraits: "deadlyRoom"[];
    /**
     * Whether `verb` is in the room's safe allowlist. Matches the resolved action id
     * exactly (case-insensitive) or by its final dotted segment, so both an action id
     * (`'if.action.looking'`) and the bare participle (`'looking'`) count as safe.
     * @param t the deadly-room trait
     * @param verb the command's resolved action id
     */
    static isSafeVerb(t: DeadlyRoomTrait, verb: string): boolean;
    /**
     * The lethal/safe verdict for a verb in this room.
     *
     * A safe verb is never lethal. Otherwise the verb is lethal outright when the
     * trait has no `chance`, or lethal with probability `chance` (rolled against the
     * seeded `rng`) when it does. If `chance` is set but no `rng` is supplied, the
     * verb is treated as lethal (fail-deadly) — production always supplies the
     * engine's seeded RNG; a missing RNG is a wiring error, not a survival chance.
     *
     * @param t the deadly-room trait
     * @param verb the command's resolved action id
     * @param rng the engine's seeded RNG (required only for the `chance` variant)
     */
    static checkVerb(t: DeadlyRoomTrait, verb: string, rng?: SeededRandom): DeadlyRoomVerdict;
}
```

### world/WorldModel

```typescript
import { IFEntity } from '../entities/if-entity.js';
import { WallEntity, IWallSpec, IWallsSpec } from '../entities/wall-entity.js';
import { TraitType } from '../traits/trait-types.js';
import { DirectionType, ExitKey } from '../constants/directions.js';
import { type ISemanticEvent, type ISemanticEventSource } from '@sharpee/core';
import { IDataStore } from './AuthorModel.js';
import { ICapabilityData, ICapabilityRegistration } from './capabilities.js';
import { ITrait } from '../traits/trait.js';
import type { CapabilityBehavior } from '../capabilities/capability-behavior.js';
import type { TraitBehaviorBinding, BehaviorRegistrationOptions } from '../capabilities/capability-binding.js';
import type { ActionInterceptor } from '../capabilities/action-interceptor.js';
import type { TraitInterceptorBinding, InterceptorRegistrationOptions, InterceptorLookupResult } from '../capabilities/interceptor-binding.js';
import type { ExitResolver } from '../capabilities/exit-resolver-binding.js';
import type { DialogueSelectorRegistration } from '../capabilities/dialogue-selector-binding.js';
import type { SceneRuntimeBinding } from '../capabilities/scene-runtime-binding.js';
import { type ConditionalFeeling } from './FeelingBehavior.js';
import { type WorldState, type WorldConfig, type ContentsOptions, type WorldChange, type IGrammarVocabularyProvider, type IEventProcessorWiring, type GamePrompt, type IStoryEnding, type LanguageWords } from '@sharpee/if-domain';
import { ScopeRegistry } from '../scope/scope-registry.js';
import { IScopeRule } from '../scope/scope-rule.js';
import { EventHandler, EventValidator, EventPreviewer, EventChainHandler, ChainEventOptions } from './WorldEventSystem.js';
export type { EventHandler, EventValidator, EventPreviewer, EventChainHandler, ChainEventOptions };
export { WorldState, WorldConfig, ContentsOptions, WorldChange } from '@sharpee/if-domain';
export interface RegionOptions {
    /** Human-readable region name. */
    name: string;
    /** Region-wide ambient sound. */
    ambientSound?: string;
    /** Region-wide ambient smell. */
    ambientSmell?: string;
    /** Whether rooms in this region default to dark. */
    defaultDark?: boolean;
}
/**
 * Context passed to a scene reaction callback (ADR-186). Carries the typed
 * data a callback needs to react to a scene transition — no `any` on the
 * author path.
 */
export interface SceneEventContext {
    /** The world model, for querying state in the reaction. */
    world: IWorldModel;
    /** The scene entity's id. */
    sceneId: string;
    /** The scene's human-readable name. */
    sceneName: string;
    /** The turn number on which the transition occurred. */
    turn: number;
    /** Turns the scene was active. Present only for onEnd. */
    totalTurns?: number;
}
/**
 * A player-visible reaction returned by a scene callback (ADR-186). Either
 * direct story-owned prose (`text`) or a lang-routed message (`messageId`).
 */
export type SceneReaction = {
    text: string;
} | {
    messageId: string;
    params?: Record<string, unknown>;
};
/**
 * A scene reaction callback (ADR-186). Invoked by SceneEvaluationPlugin at
 * the begin/end transition. Returning nothing is valid (a state-only beat).
 */
export type SceneCallback = (ctx: SceneEventContext) => SceneReaction[] | SceneReaction | void;
export interface SceneOptions {
    /** Human-readable scene name. */
    name: string;
    /** Returns true when the scene should begin. Evaluated each turn when state is 'waiting'. */
    begin: (world: IWorldModel) => boolean;
    /** Returns true when the scene should end. Evaluated each turn when state is 'active'. */
    end: (world: IWorldModel) => boolean;
    /** Whether the scene can activate more than once. Default: false. */
    recurring?: boolean;
    /** Optional reaction invoked when the scene begins (ADR-186). */
    onBegin?: SceneCallback;
    /** Optional reaction invoked when the scene ends (ADR-186). */
    onEnd?: SceneCallback;
}
/** Stored condition closures for a scene (not serializable). */
export interface SceneConditions {
    begin: (world: IWorldModel) => boolean;
    end: (world: IWorldModel) => boolean;
    /** Optional reaction invoked when the scene begins (ADR-186). */
    onBegin?: SceneCallback;
    /** Optional reaction invoked when the scene ends (ADR-186). */
    onEnd?: SceneCallback;
}
/**
 * The region boundary a move between two rooms crosses (ADR-149).
 *
 * A room is in at most one region and regions do not nest (ADR-360 D5), so a
 * move leaves at most one region and enters at most one. Both are absent when
 * the two rooms share a region or neither has one.
 *
 * @param exited - The region left, when the source room's region differs.
 * @param entered - The region entered, when the destination room's region differs.
 */
export interface RegionCrossings {
    readonly exited?: string;
    readonly entered?: string;
}
import { ScoreEntry, RankDefinition } from './ScoreLedger.js';
export { ScoreEntry, RankDefinition } from './ScoreLedger.js';
/**
 * Pre-removal observer (ADR-213 §1).
 *
 * Invoked synchronously inside `removeEntity`, exactly once per SUCCESSFUL
 * removal, BEFORE any mutation — the entity is still live and fully queryable,
 * and `lastRoomId` is its containing room at that moment (`null` for a
 * locationless entity). Observers cannot veto (removal is already decided —
 * this is a fact notification); a throwing observer is logged and neither
 * aborts the removal nor starves later observers. Never fired on orphaning
 * (`moveEntity(id, null)`) or on a failed removal (unknown id).
 *
 * Registration is in-memory and ordered; nothing is serialized — callers
 * re-register every story load (the ADR-211/ADR-212 registry lifecycle).
 *
 * @param entity - The live entity about to be removed.
 * @param lastRoomId - Its containing room id at removal time, or `null`.
 */
export type EntityRemovalObserver = (entity: IFEntity, lastRoomId: string | null) => void;
/**
 * Options for `connectRooms` (ADR-234 D4 `, one-way`, GH #327; ADR-401 D1
 * `, audible`).
 */
export interface ConnectRoomsOptions {
    /**
     * Stamp the written direction only: no reverse exit on room2, and a door
     * on the connection gets `bidirectional = false`. Default: both
     * directions, the platform's standing behaviour.
     */
    oneWay?: boolean;
    /**
     * Mark every exit this call writes as carrying sound: both directions,
     * or the written one alone when it is one-way. Default: neither.
     */
    audible?: boolean;
}
export interface IWorldModel {
    getDataStore(): IDataStore;
    /**
     * Register a data capability. THREE RULES (2026-07-02, regression
     * findings P6):
     *
     * 1. **Register-once.** If `name` is already registered this is a no-op
     *    (strict mode: throws) — data is never reset or merged by
     *    re-registration.
     * 2. **`initialData` is DEEP-copied.** The stored data object is built
     *    from schema defaults + a deep copy of `initialData`; mutating the
     *    object you passed in afterward changes nothing. Capability data must
     *    be plain serializable values — it lands in the save blob (never store
     *    service/class instances here).
     * 3. **Mutate via the returned/live object or `updateCapability`.** The
     *    return value IS the live stored data object (also what
     *    `getCapability` returns) — mutating it persists.
     *
     * @returns The live stored data object (the existing one when `name` was
     *   already registered).
     */
    registerCapability(name: string, registration?: Partial<ICapabilityRegistration>): ICapabilityData;
    /** Merge `data` into the capability's stored data. No-op (strict: throws) when unregistered. */
    updateCapability(name: string, data: Partial<ICapabilityData>): void;
    /** Returns the LIVE stored data object (not a copy) — mutations persist. */
    getCapability(name: string): ICapabilityData | undefined;
    hasCapability(name: string): boolean;
    /**
     * Register a behavior for a (traitType, capability) binding on this world.
     *
     * Idempotent: re-registering the same (traitType, capability) key
     * overwrites the previous binding (last-registration-wins) rather than
     * throwing. Scoped to this `WorldModel` instance only — two worlds may
     * bind the same key to different behaviors.
     *
     * @param traitType - The trait type identifier (e.g. a trait's static `type`)
     * @param capability - The action ID (capability) this binding handles
     * @param behavior - The stateless behavior definition to bind
     * @param options - Optional priority/resolution/mode overrides (ADR-090)
     */
    registerCapabilityBehavior<T extends ITrait = ITrait>(traitType: string, capability: string, behavior: CapabilityBehavior, options?: BehaviorRegistrationOptions<T>): void;
    /**
     * Register a named world-evaluator on this world. Read points consult
     * evaluators at the moment of use ("mutations are instant; anything
     * checking state gets the most current results") — nothing is cached,
     * so nothing can go stale. Key conventions are owned by each read
     * point's module (e.g. `dark.<roomId>`, `exit.blocked.<roomId>.<dir>`).
     *
     * Idempotent: re-registering a key overwrites the previous evaluator
     * (last-registration-wins). Scoped to this world instance only.
     *
     * @param key - Namespaced evaluator key (built by the read point's exported key builder)
     * @param fn - Evaluated against the live world at every consult
     */
    registerEvaluator(key: string, fn: (world: IWorldModel) => unknown): void;
    /**
     * Evaluate the named registered evaluator against the live world.
     *
     * @param key - The evaluator key
     * @returns The evaluator's result, or `undefined` when nothing is
     *   registered under the key (the caller's signal to fall through to
     *   its static behavior)
     */
    evaluate(key: string): unknown;
    /**
     * Resolve the behavior bound to a trait instance's capability on this world.
     *
     * @param trait - The trait instance claiming the capability
     * @param capability - The action ID (capability) to resolve
     * @returns The bound behavior, or `undefined` if this world has no binding
     *   for the trait's type + capability (the caller's normal "can't do that"
     *   rejection path handles this — never throws for a missing binding).
     */
    getBehaviorForCapability(trait: ITrait, capability: string): CapabilityBehavior | undefined;
    /**
     * Resolve the full binding (behavior + priority/resolution/mode overrides)
     * for a (traitType, capability) pair on this world.
     *
     * @param traitType - The trait type identifier
     * @param capability - The action ID (capability) to resolve
     * @returns The binding, or `undefined` if none is registered on this world
     */
    getBehaviorBinding(traitType: string, capability: string): TraitBehaviorBinding | undefined;
    /**
     * Enumerate every capability-behavior binding registered on this world,
     * keyed by `traitType:capability` (see `capabilityBindingKey`).
     *
     * Read-only introspection surface (IDE/debug summaries) — register through
     * `registerCapabilityBehavior`, never by mutating the returned map.
     *
     * @returns The world's binding map as a read-only view
     */
    getAllCapabilityBindings(): ReadonlyMap<string, TraitBehaviorBinding>;
    /**
     * Register an interceptor for a (traitType, actionId) binding on this world.
     *
     * Idempotent: re-registering the same (traitType, actionId) key overwrites
     * the previous binding (last-registration-wins) rather than throwing.
     * Scoped to this `WorldModel` instance only — two worlds may bind the same
     * key to different interceptors.
     *
     * @param traitType - The trait type identifier (e.g. a trait's static `type`)
     * @param actionId - The action ID this interceptor hooks (e.g. 'if.action.taking')
     * @param interceptor - The stateless interceptor definition to bind (ADR-118)
     * @param options - Optional priority override (higher = checked first)
     */
    registerActionInterceptor(traitType: string, actionId: string, interceptor: ActionInterceptor, options?: InterceptorRegistrationOptions): void;
    /**
     * Resolve every interceptor for an entity + action on this world, in
     * consultation order (ADR-118 Amendment 1).
     *
     * Scans the entity's traits for interceptor bindings registered for the
     * action and returns all of them: higher priority first, and among equal
     * priorities in the order the entity's traits were added. No binding is
     * dropped — a caller that consults only the first has reintroduced the
     * defect this replaced (one trait's hook silencing another's).
     *
     * @param entity - The entity whose traits are checked
     * @param actionId - The action ID to resolve
     * @returns One result per bound trait (interceptor, declaring trait,
     *   binding), or an empty array if this world has no binding for any of
     *   the entity's traits + action (the standard action proceeds
     *   unintercepted — never throws for a missing binding).
     */
    getInterceptorsForAction(entity: {
        traits: Map<string, ITrait>;
    }, actionId: string): InterceptorLookupResult[];
    /**
     * Resolve the full binding (interceptor + priority) for a
     * (traitType, actionId) pair on this world.
     *
     * @param traitType - The trait type identifier
     * @param actionId - The action ID
     * @returns The binding, or `undefined` if none is registered on this world
     */
    getInterceptorBinding(traitType: string, actionId: string): TraitInterceptorBinding | undefined;
    /**
     * Enumerate every action-interceptor binding registered on this world,
     * keyed by `traitType:actionId` (see `interceptorBindingKey`).
     *
     * Read-only introspection surface (IDE/debug summaries) — register through
     * `registerActionInterceptor`, never by mutating the returned map.
     *
     * @returns The world's binding map as a read-only view
     */
    getAllActionInterceptors(): ReadonlyMap<string, TraitInterceptorBinding>;
    /**
     * Register an exit resolver for a trait type on this world (ADR-295 D4).
     *
     * Idempotent: re-registering the same trait type overwrites the previous
     * binding (last-registration-wins). Scoped to this `WorldModel` instance;
     * never serialized — re-register on every story load.
     *
     * @param traitType - The declaring trait's type identifier
     * @param resolver - The resolver called once per traversal of a governed direction
     */
    registerExitResolver(traitType: string, resolver: ExitResolver): void;
    /**
     * Look up the exit resolver bound to a trait type on this world.
     *
     * @param traitType - The trait type identifier
     * @returns The resolver, or `undefined` if none is registered on this world
     */
    getExitResolver(traitType: string): ExitResolver | undefined;
    /**
     * Enumerate every exit-resolver binding on this world, keyed by trait type.
     *
     * Read-only introspection surface — register through
     * `registerExitResolver`, never by mutating the returned map.
     *
     * @returns The world's resolver map as a read-only view
     */
    getAllExitResolvers(): ReadonlyMap<string, ExitResolver>;
    /**
     * Create an entity. `opts.id` names the entity's id explicitly — a story
     * whose entities have stable authored names (Chord's IR ids, ADR-388 D1)
     * passes them so a save's entity ids never depend on declaration order;
     * omitted, the id is generated from a per-type counter.
     * @throws Error when `opts.id` is empty or already in use
     */
    createEntity(displayName: string, type?: string, opts?: {
        defaultTraits?: boolean;
        id?: string;
    }): IFEntity;
    getEntity(id: string): IFEntity | undefined;
    hasEntity(id: string): boolean;
    removeEntity(id: string): boolean;
    /**
     * Register a pre-removal observer (ADR-213 §1). See
     * {@link EntityRemovalObserver} for the invocation contract.
     *
     * @param observer - Appended to the in-memory observer list (registration order).
     */
    onEntityRemoved(observer: EntityRemovalObserver): void;
    getAllEntities(): IFEntity[];
    updateEntity(entityId: string, updater: (entity: IFEntity) => void): void;
    getLocation(entityId: string): string | undefined;
    getContents(containerId: string, options?: ContentsOptions): IFEntity[];
    moveEntity(entityId: string, targetId: string | null): boolean;
    canMoveEntity(entityId: string, targetId: string | null): boolean;
    getContainingRoom(entityId: string): IFEntity | undefined;
    getAllContents(entityId: string, options?: ContentsOptions): IFEntity[];
    /** ADR-247: partition a holder's direct contents into held-not-worn and worn. */
    getCarriedAndWorn(holderId: string): {
        carried: IFEntity[];
        worn: IFEntity[];
    };
    getState(): WorldState;
    setState(state: WorldState): void;
    getStateValue(key: string): any;
    setStateValue(key: string, value: any): void;
    getPrompt(): GamePrompt;
    setPrompt(prompt: GamePrompt): void;
    findByTrait(traitType: TraitType): IFEntity[];
    findByType(entityType: string): IFEntity[];
    findWhere(predicate: (entity: IFEntity) => boolean): IFEntity[];
    getVisible(observerId: string): IFEntity[];
    getInScope(observerId: string): IFEntity[];
    canSee(observerId: string, targetId: string): boolean;
    /** ADR-273 D4: physical reachability via ReachabilityBehavior (sight precondition, open containers, OpenInventoryTrait). */
    canReach(observerId: string, targetId: string): boolean;
    /** ADR-273 D4: all physically reachable entities — subset of getVisible(). */
    getReachable(observerId: string): IFEntity[];
    /** ADR-418 D3: everything someone remembers or can sense now, places among them, and nothing hidden. */
    getRemembered(actorId: string): IFEntity[];
    getRelated(entityId: string, relationshipType: string): string[];
    areRelated(entity1Id: string, entity2Id: string, relationshipType: string): boolean;
    addRelationship(entity1Id: string, entity2Id: string, relationshipType: string): void;
    removeRelationship(entity1Id: string, entity2Id: string, relationshipType: string): void;
    getTotalWeight(entityId: string): number;
    wouldCreateLoop(entityId: string, targetId: string): boolean;
    findPath(fromRoomId: string, toRoomId: string): string[] | null;
    /** The actor holding the player role (ADR-390 D1); throws when none or more than one does. */
    readonly playerCharacter: IFEntity;
    /** Whether any actor holds the player role yet. */
    readonly hasPlayerCharacter: boolean;
    /** The first assignment of the role (ADR-390 D1): refuses when an actor already holds it. */
    setPlayer(entityId: string): IFEntity;
    /** A move of the role (ADR-390 D1): refuses when no actor holds it yet. */
    changePlayer(entityId: string): IFEntity;
    getEnding(): IStoryEnding | undefined;
    setEnding(ending: IStoryEnding): void;
    connectRooms(room1Id: string, room2Id: string, direction: ExitKey, doorId?: string, options?: ConnectRoomsOptions): void;
    createDoor(displayName: string, opts: {
        room1Id: string;
        room2Id: string;
        direction: DirectionType;
        description?: string;
        aliases?: string[];
        isOpen?: boolean;
        isLocked?: boolean;
        keyId?: string;
    }): IFEntity;
    createWall(spec: IWallSpec): WallEntity;
    createWalls(spec: IWallsSpec): WallEntity[];
    createRegion(id: string, options: RegionOptions): IFEntity;
    assignRoom(roomId: string, regionId: string): void;
    isInRegion(entityId: string, regionId: string): boolean;
    getRegionCrossings(fromRoomId: string, toRoomId: string): RegionCrossings;
    createScene(id: string, options: SceneOptions): IFEntity;
    getSceneConditions(sceneId: string): SceneConditions | undefined;
    getAllSceneConditions(): Map<string, SceneConditions>;
    isSceneActive(sceneId: string): boolean;
    hasSceneEnded(sceneId: string): boolean;
    hasSceneHappened(sceneId: string): boolean;
    awardScore(id: string, points: number, description: string): boolean;
    revokeScore(id: string): boolean;
    hasScore(id: string): boolean;
    getScore(): number;
    getScoreEntries(): ScoreEntry[];
    setMaxScore(max: number): void;
    getMaxScore(): number;
    setRanks(ranks: RankDefinition[]): void;
    getRanks(): RankDefinition[];
    getRank(): RankDefinition | undefined;
    setScoringEnabled(enabled: boolean): void;
    isScoringEnabled(): boolean;
    toJSON(): string;
    loadJSON(json: string): void;
    clear(): void;
    registerEventHandler(eventType: string, handler: EventHandler): void;
    unregisterEventHandler(eventType: string): void;
    registerEventValidator(eventType: string, validator: EventValidator): void;
    registerEventPreviewer(eventType: string, previewer: EventPreviewer): void;
    /**
     * Wire all registered event handlers to the engine's EventProcessor (ADR-086).
     * Called by the engine during initialization to ensure handlers are invoked.
     */
    connectEventProcessor(wiring: IEventProcessorWiring): void;
    /**
     * Register an event chain handler (ADR-094).
     * Chain handlers produce new events when a trigger event occurs.
     * Unlike regular handlers, chains return events to be emitted.
     *
     * @param triggerType - The event type that triggers this chain
     * @param handler - Function that receives the trigger event and returns new events
     * @param options - Chain registration options (mode, key, priority)
     */
    chainEvent(triggerType: string, handler: EventChainHandler, options?: ChainEventOptions): void;
    applyEvent(event: ISemanticEvent): void;
    canApplyEvent(event: ISemanticEvent): boolean;
    previewEvent(event: ISemanticEvent): WorldChange[];
    getAppliedEvents(): ISemanticEvent[];
    getEventsSince(timestamp: number): ISemanticEvent[];
    clearEventHistory(): void;
    getScopeRegistry(): ScopeRegistry;
    addScopeRule(rule: IScopeRule): void;
    removeScopeRule(ruleId: string): boolean;
    evaluateScope(actorId: string, actionId?: string): string[];
    getGrammarVocabularyProvider(): IGrammarVocabularyProvider;
}
export declare class WorldModel implements IWorldModel {
    private entities;
    /**
     * The entities that carry the actor trait — a derived view of the entity
     * map (ADR-348), rebuilt whenever the map was written or any entity's
     * traits changed since it was built. It holds who is an actor, never who
     * holds the player role: that flag is read live on every lookup (ADR-390 D1).
     */
    private actorIndex;
    /** Pre-removal observers (ADR-213 §1) — registration order, never serialized. */
    private removalObservers;
    private state;
    /** The language's words the matcher reads (ADR-387 D2); assigned at install, never defaulted. */
    private languageWords;
    /** The ending this story reached, or undefined while play continues (ADR-347 D2a). */
    private storyEnding;
    private spatialIndex;
    private config;
    private capabilities;
    private capabilityBindings;
    private interceptorBindings;
    /**
     * ADR-295: per-world exit-resolver bindings, keyed by trait type. Same
     * ownership model as the maps above — created with the world, never
     * serialized, re-registered on story load.
     */
    private exitResolvers;
    /**
     * ADR-310 D15: the per-world dialogue selector consulted by the
     * conversation actions for character-modeled NPCs. One per world —
     * concrete-class surface only (not on IWorldModel); same lifecycle as
     * the binding maps above: never serialized, re-registered on story load.
     */
    private dialogueSelector?;
    /**
     * ADR-320 D4: the per-world scene runtime the conversation actions
     * drive (open on address, record moves, apply directives, resolve the
     * floor). Registered by the character subsystem; same lifecycle as the
     * binding maps above: never serialized, re-registered on story load.
     */
    private sceneRuntime?;
    /** Whether each act that succeeds is recorded (ADR-423 D12). */
    private actRecords;
    /** Feelings that hold while a condition does, by who has them (ADR-423 D12). */
    private readonly conditionalFeelings;
    /**
     * ADR-401 D3: whether the story gave its acts a sound side. Same lifecycle
     * as the bindings above: never serialized, registered again on story load.
     */
    private actionSounds;
    /**
     * ADR-240: the per-world evaluator registry — named world-evaluators
     * consulted at point of use (live derived state; no cached derivations).
     * Lives and dies with this WorldModel instance, like the binding maps.
     */
    private evaluators;
    private scoreLedger;
    private sceneConditions;
    private idCounters;
    private eventSystem;
    private serializer;
    private platformEvents?;
    private scopeRegistry;
    private scopeEvaluator;
    private grammarVocabularyProvider;
    constructor(config?: WorldConfig, platformEvents?: ISemanticEventSource);
    /**
     * Assign the language's words to this world (ADR-387 D2). The engine calls
     * this at install from its language provider; a hand-built world calls it
     * before anything derives a name.
     *
     * @param words the self words and name stopwords of the story's language
     */
    setLanguageWords(words: LanguageWords): void;
    /**
     * The language's words this world was given.
     *
     * @returns the self words and name stopwords
     * @throws Error when no words were assigned: a world matches no name with
     *   empty lists; `installStory` assigns them, and a hand-built world calls
     *   `setLanguageWords` first
     */
    getLanguageWords(): LanguageWords;
    private emitPlatformEvent;
    registerCapability(name: string, registration?: Partial<ICapabilityRegistration>): ICapabilityData;
    updateCapability(name: string, updates: Partial<ICapabilityData>): void;
    getCapability(name: string): ICapabilityData | undefined;
    hasCapability(name: string): boolean;
    registerCapabilityBehavior<T extends ITrait = ITrait>(traitType: string, capability: string, behavior: CapabilityBehavior, options?: BehaviorRegistrationOptions<T>): void;
    registerEvaluator(key: string, fn: (world: IWorldModel) => unknown): void;
    evaluate(key: string): unknown;
    getBehaviorBinding(traitType: string, capability: string): TraitBehaviorBinding | undefined;
    getAllCapabilityBindings(): ReadonlyMap<string, TraitBehaviorBinding>;
    getBehaviorForCapability(trait: ITrait, capability: string): CapabilityBehavior | undefined;
    registerActionInterceptor(traitType: string, actionId: string, interceptor: ActionInterceptor, options?: InterceptorRegistrationOptions): void;
    getInterceptorsForAction(entity: {
        traits: Map<string, ITrait>;
    }, actionId: string): InterceptorLookupResult[];
    getInterceptorBinding(traitType: string, actionId: string): TraitInterceptorBinding | undefined;
    getAllActionInterceptors(): ReadonlyMap<string, TraitInterceptorBinding>;
    registerExitResolver(traitType: string, resolver: ExitResolver): void;
    /**
     * Register the world's dialogue selector (ADR-310 D15; probe extension
     * per ADR-320 D16). Idempotent last-wins, scoped to this instance;
     * re-register on every story load.
     *
     * @param registration - The selection surface the conversation actions consult
     */
    registerDialogueSelector(registration: DialogueSelectorRegistration): void;
    /**
     * The registered dialogue selector, or `undefined` when no character
     * subsystem wired one (the actions then keep their default behavior).
     *
     * @returns The registration, or `undefined`
     */
    getDialogueSelector(): DialogueSelectorRegistration | undefined;
    /**
     * Register the world's scene runtime (ADR-320 D4). Idempotent
     * last-wins, scoped to this instance; re-register on every story load.
     *
     * @param binding - The scene runtime the conversation actions drive
     */
    registerSceneRuntime(binding: SceneRuntimeBinding): void;
    /**
     * The registered scene runtime, or `undefined` when no character
     * subsystem wired one (dispatch then never opens or mutates scenes).
     *
     * @returns The binding, or `undefined`
     */
    getSceneRuntime(): SceneRuntimeBinding | undefined;
    /**
     * Give the acts of this world a sound side (ADR-401 D3): a hearer who
     * cannot see an act hears it. Chord's `use action-sounds` makes this call,
     * and so may a TypeScript story, on every load.
     */
    registerActionSounds(): void;
    /** Whether the acts of this world have a sound side. */
    hasActionSounds(): boolean;
    /**
     * Have each act that succeeds recorded as an `if.event.acted`, which says
     * who did what to what (ADR-423 D12), so that those who perceive it can
     * answer it. The loader makes this call for a story with an `after seeing`
     * clause, and so may a TypeScript story, on every load.
     */
    registerActRecords(): void;
    /** Whether the acts of this world are recorded. */
    hasActRecords(): boolean;
    /**
     * Give a person the feelings that hold only while a condition does (ADR-423
     * D12), once they have their character model. The list replaces the one they
     * had; register it on every load.
     *
     * @param personId - Who feels them
     * @param feelings - Each feeling, with what answers its condition
     */
    registerConditionalFeelings(personId: string, feelings: readonly ConditionalFeeling[]): void;
    /** Have a person's model ask the world what they feel, for its named conditions. */
    private answerForFeelings;
    /** The feelings a person has only while a condition holds; `FeelingBehavior` asks. */
    getConditionalFeelings(personId: string): readonly ConditionalFeeling[];
    getExitResolver(traitType: string): ExitResolver | undefined;
    getAllExitResolvers(): ReadonlyMap<string, ExitResolver>;
    private generateId;
    createEntity(displayName: string, type?: string, opts?: {
        defaultTraits?: boolean;
        id?: string;
    }): IFEntity;
    getEntity(id: string): IFEntity | undefined;
    hasEntity(id: string): boolean;
    removeEntity(id: string): boolean;
    /**
     * Register a pre-removal observer (ADR-213 §1).
     *
     * Observers run synchronously inside `removeEntity`, in registration order,
     * once per successful removal, before any mutation — never on orphaning
     * (`moveEntity(id, null)`) and never on a failed removal. In-memory only;
     * nothing is serialized, so callers re-register every story load.
     *
     * @param observer - The observer to append.
     */
    onEntityRemoved(observer: EntityRemovalObserver): void;
    getAllEntities(): IFEntity[];
    updateEntity(entityId: string, updater: (entity: IFEntity) => void): void;
    getLocation(entityId: string): string | undefined;
    getContents(containerId: string, options?: ContentsOptions): IFEntity[];
    getCarriedAndWorn(holderId: string): {
        carried: IFEntity[];
        worn: IFEntity[];
    };
    moveEntity(entityId: string, targetId: string | null): boolean;
    canMoveEntity(entityId: string, targetId: string | null): boolean;
    getContainingRoom(entityId: string): IFEntity | undefined;
    getAllContents(entityId: string, options?: ContentsOptions): IFEntity[];
    getState(): WorldState;
    setState(state: WorldState): void;
    getStateValue(key: string): any;
    setStateValue(key: string, value: any): void;
    getPrompt(): GamePrompt;
    setPrompt(prompt: GamePrompt): void;
    findByTrait(traitType: TraitType): IFEntity[];
    findByType(entityType: string): IFEntity[];
    findWhere(predicate: (entity: IFEntity) => boolean): IFEntity[];
    private relationships;
    getRelated(entityId: string, relationshipType: string): string[];
    areRelated(entity1Id: string, entity2Id: string, relationshipType: string): boolean;
    addRelationship(entity1Id: string, entity2Id: string, relationshipType: string): void;
    removeRelationship(entity1Id: string, entity2Id: string, relationshipType: string): void;
    getTotalWeight(entityId: string): number;
    wouldCreateLoop(entityId: string, targetId: string): boolean;
    findPath(fromRoomId: string, toRoomId: string): string[] | null;
    /**
     * The actor holding the player role (ADR-390 D1).
     *
     * Derived from the role flag on the actors every time it is read — the
     * world stores no player id, so there is no second copy to disagree with
     * the flag a save carries. Exactly one actor may hold the role; none holds
     * it between world build and the start block's assignment, and a read in
     * that window is a bug, not a missing value.
     *
     * @returns the role holder
     * @throws when no actor holds the role, or when more than one does — the
     *   invariant `setPlayer`/`changePlayer` keep, named with the offending ids
     */
    get playerCharacter(): IFEntity;
    /** Whether any actor holds the player role yet (the load-time probe; runtime code reads `playerCharacter`). */
    get hasPlayerCharacter(): boolean;
    /**
     * The first assignment of the player role (ADR-390 D1) — the start-game
     * moment: the install step for a TypeScript story, the start block's first
     * `change the player to` for a Chord one. The world knows no turns, but it
     * knows whether the role is held, and that is the same boundary.
     *
     * @param entityId the actor taking the role
     * @returns the new holder
     * @throws when a different actor already holds the role (that is a change,
     *   not a set — setting the holder to itself is a no-op), or when the entity
     *   does not exist, has no ActorTrait, or is not playable
     */
    setPlayer(entityId: string): IFEntity;
    /**
     * Move the player role to `entityId` (ADR-390 D1, ADR-132) — a change
     * during play: the previous holder's flag is cleared and the role's own
     * vocabulary (the language's self words) travels with the role.
     *
     * @param entityId the actor taking the role
     * @returns the new holder
     * @throws when no actor holds the role yet (that is a set, not a change),
     *   or when the entity does not exist, has no ActorTrait, or is not playable
     */
    changePlayer(entityId: string): IFEntity;
    /**
     * The one writer of the role fact behind `setPlayer` and `changePlayer`:
     * flags `entityId`, clears every other holder, moves the role vocabulary,
     * so "exactly one actor holds the role" is kept here and nowhere else.
     */
    private writePlayerRole;
    /**
     * Every entity carrying the actor trait, from the index. The index is
     * rebuilt here when it is stale, so it never misses an actor: one added by
     * hand after the world was built, one that arrived in a load, or one whose
     * trait was written past `IFEntity.add`. (Not named `actors`: the queries
     * package adds a public entry point of that name to this class.)
     */
    private actorEntities;
    /** Every actor whose role flag is set — one in a well-formed world. The flag is read live. */
    private playerRoleHolders;
    /**
     * The ending this story reached (ADR-347 D2a), or `undefined` while play
     * continues — absent is the answer "this story has not ended", not a
     * missing value.
     *
     * @returns the Ending, or `undefined` if the story has not ended
     */
    getEnding(): IStoryEnding | undefined;
    /**
     * Record the ending this story reached.
     *
     * This is the plain setter: it writes and
     * nothing else. It does NOT emit the ending event and it does NOT enforce
     * first-ending-wins — both belong to stdlib's `endStory`, the declaring
     * verb (ADR-347 D2c), exactly as `HealthBehavior.kill` is the plain
     * mutator under `killPlayer`'s idempotence. Call `endStory` unless you
     * are restoring a saved world.
     *
     * @param ending the Ending to record
     * @throws if `kind` is neither 'victory' nor 'defeat'
     */
    setEnding(ending: IStoryEnding): void;
    awardScore(id: string, points: number, description: string): boolean;
    revokeScore(id: string): boolean;
    hasScore(id: string): boolean;
    getScore(): number;
    getScoreEntries(): ScoreEntry[];
    setMaxScore(max: number): void;
    getMaxScore(): number;
    setRanks(ranks: RankDefinition[]): void;
    getRanks(): RankDefinition[];
    getRank(): RankDefinition | undefined;
    setScoringEnabled(enabled: boolean): void;
    isScoringEnabled(): boolean;
    toJSON(): string;
    loadJSON(json: string): void;
    private getSerializableState;
    clear(): void;
    registerEventHandler(eventType: string, handler: EventHandler): void;
    unregisterEventHandler(eventType: string): void;
    registerEventValidator(eventType: string, validator: EventValidator): void;
    registerEventPreviewer(eventType: string, previewer: EventPreviewer): void;
    connectEventProcessor(wiring: IEventProcessorWiring): void;
    chainEvent(triggerType: string, handler: EventChainHandler, options?: ChainEventOptions): void;
    applyEvent(event: ISemanticEvent): void;
    canApplyEvent(event: ISemanticEvent): boolean;
    previewEvent(event: ISemanticEvent): WorldChange[];
    getAppliedEvents(): ISemanticEvent[];
    getEventsSince(timestamp: number): ISemanticEvent[];
    clearEventHistory(): void;
    getDataStore(): IDataStore;
    getScopeRegistry(): ScopeRegistry;
    getGrammarVocabularyProvider(): IGrammarVocabularyProvider;
    addScopeRule(rule: IScopeRule): void;
    removeScopeRule(ruleId: string): boolean;
    evaluateScope(actorId: string, actionId?: string): string[];
    /**
     * Register default scope rules for standard visibility
     */
    private registerDefaultScopeRules;
    /**
     * Get physically visible entities using VisibilityBehavior (line-of-sight)
     *
     * Returns entities that can actually be seen by the observer based on:
     * - Physical location (must be in same room)
     * - Container state (can't see inside closed opaque containers)
     * - Lighting conditions (limited visibility in darkness)
     * - Scenery visibility flags
     *
     * This is for perception and display purposes. For command resolution,
     * use getInScope() instead which includes entities that can be referenced
     * even if not visible.
     *
     * @param observerId - The entity doing the observing
     * @returns Array of entities that are physically visible
     */
    getVisible(observerId: string): IFEntity[];
    /**
     * Get entities in scope for command resolution using the scope system
     *
     * Returns entities that can be referenced in commands, including:
     * - All entities in the current room
     * - Items in containers (even closed ones)
     * - Carried items and their contents
     * - Entities made available by scope rules (e.g., through windows)
     *
     * This is for parser/command resolution. For physical visibility,
     * use getVisible() instead.
     *
     * @param observerId - The entity whose scope to evaluate
     * @returns Array of entities that can be referenced in commands
     */
    getInScope(observerId: string): IFEntity[];
    /**
     * Check if observer can physically see target (line-of-sight)
     *
     * Uses VisibilityBehavior to determine if target is visible based on:
     * - Physical location
     * - Container state
     * - Lighting conditions
     *
     * This is for perception checks. To check if an entity can be
     * referenced in commands, check if it's in getInScope() instead.
     *
     * @param observerId - The entity doing the observing
     * @param targetId - The entity being observed
     * @returns true if observer can see target
     */
    canSee(observerId: string, targetId: string): boolean;
    /**
     * Check if observer can physically reach target (ADR-273 D4)
     *
     * Uses ReachabilityBehavior — the platform's one reachability
     * definition: sight precondition, carried always reachable, closed
     * containers block (transparent or not), another actor's inventory
     * blocked unless OpenInventoryTrait.
     *
     * @param observerId - The entity doing the reaching
     * @param targetId - The entity being reached for
     * @returns true if observer can physically reach target
     */
    canReach(observerId: string, targetId: string): boolean;
    /**
     * Get physically reachable entities using ReachabilityBehavior (ADR-273 D4)
     *
     * A subset of getVisible() (reach requires sight). This is what the
     * parser's `.where()` touchable scope base reads.
     *
     * @param observerId - The entity doing the reaching
     * @returns Array of entities that are physically reachable
     */
    getReachable(observerId: string): IFEntity[];
    /**
     * Everything someone remembers, or can sense at all now: what can be named
     * where being remembered is enough (ADR-418 D3). A thing the author has put
     * in scope counts as well. The places are those remembered and the one they
     * are in. A thing that is hidden now is left out, though its memory stands.
     * The parser's `.where()` remembered scope base and the command validator
     * both read this.
     *
     * @param actorId - The one remembering
     * @returns each entity once, themselves among them; empty for an unknown id
     */
    getRemembered(actorId: string): IFEntity[];
    /**
     * Create a bidirectional connection between two rooms.
     * Sets exits in both directions (e.g. NORTH on room1, SOUTH on room2).
     *
     * With `doorId` (ADR-237 D4) this is the platform's one door-wiring
     * implementation: the door id is stamped on both exits (`via`) and the
     * door entity is placed in room1 for scope resolution. Throws if the id
     * resolves to no entity or to an entity without DoorTrait, or if the
     * trait's room pair disagrees with the rooms passed — the primitive owns
     * the invariant that DoorTrait and the exits never disagree.
     */
    connectRooms(room1Id: string, room2Id: string, direction: ExitKey, doorId?: string, options?: ConnectRoomsOptions): void;
    /**
     * Create a door entity and wire it into both rooms' exit data.
     * The door is placed in room1 spatially (for scope resolution).
     */
    createDoor(displayName: string, opts: {
        room1Id: string;
        room2Id: string;
        direction: DirectionType;
        description?: string;
        aliases?: string[];
        isOpen?: boolean;
        isLocked?: boolean;
        keyId?: string;
    }): IFEntity;
    /**
     * Creates a single wall between exactly two distinct rooms.
     * Validates cardinality, per-side adjective presence, per-room
     * adjective uniqueness, and `obstructedBy` resolution before
     * registering the wall and updating both rooms' `walls` collections.
     *
     * @throws Error on any validation failure (per ADR-173 §"Rejection rules").
     */
    createWall(spec: IWallSpec): WallEntity;
    /**
     * Creates N walls between `from` and each room in `to` (ADR-173
     * §Authoring API). Each wall is independently validated; a failure
     * on the K-th pair leaves walls 0..K-1 in the world.
     */
    createWalls(spec: IWallsSpec): WallEntity[];
    /**
     * Adapter exposing the narrow surface `wall-creation` requires
     * without coupling it to the full `WorldModel` API.
     */
    private wallCreationSurface;
    /**
     * Creates a region entity with RegionTrait atomically.
     *
     * @param id - Explicit entity ID for the region (e.g., 'reg-underground').
     *             Must be unique; throws if already exists.
     * @param options - Region configuration.
     * @returns The created region entity.
     */
    createRegion(id: string, options: RegionOptions): IFEntity;
    /**
     * Assigns a room to a region by setting RoomTrait.regionId.
     *
     * @param roomId - ID of the room entity.
     * @param regionId - ID of the region entity (must exist and have RegionTrait).
     * @throws If room not found, region not found, or types are wrong.
     */
    assignRoom(roomId: string, regionId: string): void;
    /**
     * Tests whether an entity (or its containing room) is in a region.
     *
     * A room is in at most one region and regions do not nest (ADR-360 D5), so
     * membership is the room's own `regionId` and nothing else.
     *
     * @param entityId - The entity to test. If it's a room, checks its regionId.
     *                   Otherwise, resolves the entity's containing room first.
     * @param regionId - The region to test membership against.
     * @returns true if the room (or the entity's containing room) is in that region.
     */
    isInRegion(entityId: string, regionId: string): boolean;
    /**
     * Computes the region boundary crossed when moving between two rooms.
     *
     * @param fromRoomId - The source room entity ID.
     * @param toRoomId - The destination room entity ID.
     * @returns The region left and the region entered; each is absent when the
     *   two rooms share a region, or when that side's room has none.
     */
    getRegionCrossings(fromRoomId: string, toRoomId: string): RegionCrossings;
    /**
     * A room's region, when its `regionId` names an entity that is a region.
     * A dangling or non-region id reads as no region, so a stale assignment
     * never fires a crossing for an entity that is not there.
     */
    private regionOfRoom;
    /**
     * Creates a scene entity with SceneTrait and registers condition closures.
     *
     * @param id - Explicit entity ID (e.g., 'scene-flood'). Must be unique.
     * @param options - Scene name, begin/end conditions, recurring flag.
     * @returns The created scene entity.
     */
    createScene(id: string, options: SceneOptions): IFEntity;
    /**
     * Retrieves the condition closures for a scene.
     * Returns undefined if the scene has no registered conditions
     * (e.g., after save/restore before re-registration).
     *
     * @param sceneId - The scene entity ID.
     */
    getSceneConditions(sceneId: string): SceneConditions | undefined;
    /**
     * Returns all registered scene conditions. Used by the engine's
     * scene evaluation phase to iterate over scenes each turn.
     */
    getAllSceneConditions(): Map<string, SceneConditions>;
    /**
     * Returns true if the scene is currently in the 'active' state.
     *
     * @param sceneId - The scene entity ID.
     */
    isSceneActive(sceneId: string): boolean;
    /**
     * Returns true if the scene has reached the 'ended' state.
     * For recurring scenes, this is true only while in the 'ended' state
     * (resets to 'waiting' when the scene re-activates).
     *
     * @param sceneId - The scene entity ID.
     */
    hasSceneEnded(sceneId: string): boolean;
    /**
     * Returns true if the scene has ever been active (beganAtTurn is set).
     *
     * @param sceneId - The scene entity ID.
     */
    hasSceneHappened(sceneId: string): boolean;
}
```

### world/band

```typescript
/**
 * bandOf — resolve which band a value falls into (ADR-262 D1).
 *
 * The pure lookup at the heart of the banded-scalar crossing engine: given a
 * value and a list of band thresholds sorted ascending, return the index of the
 * highest band whose threshold the value has reached, or -1 when the value is
 * below every band.
 *
 * Derived on every call, never stored (ADR-262 D5) — the same discipline
 * `ScoreLedger.getRank` follows, and the walk it replaces.
 *
 * Thresholds MUST be ascending and unique. Duplicate rejection happens at
 * registration (`ScoreLedger.setRanks`, the crossing-watcher factory), never
 * here — a lookup that silently tolerated a duplicate would make the resolved
 * band depend on array order (ADR-262 acceptance 1a).
 *
 * @param value - The scalar to place
 * @param ascendingThresholds - Band thresholds, sorted ascending, unique
 * @returns The index of the reached band, or -1 if the value is below all bands
 */
export declare function bandOf(value: number, ascendingThresholds: number[]): number;
```

### world/SpatialIndex

```typescript
export declare class SpatialIndex {
    private parentToChildren;
    private childToParent;
    addChild(parentId: string, childId: string): void;
    removeChild(parentId: string, childId: string): void;
    remove(entityId: string): void;
    getParent(childId: string): string | undefined;
    getChildren(parentId: string): string[];
    hasChildren(parentId: string): boolean;
    getAllDescendants(parentId: string, maxDepth?: number): string[];
    getAncestors(childId: string, maxDepth?: number): string[];
    clear(): void;
    toJSON(): any;
    loadJSON(data: any): void;
}
```

### world/VisibilityBehavior

```typescript
import { Behavior } from '../behaviors/behavior.js';
import { IFEntity } from '../entities/if-entity.js';
import { WorldModel } from './WorldModel.js';
/**
 * Standard capability ID for visibility control.
 * Entities can claim this capability to control their own visibility.
 */
export declare const VISIBILITY_CAPABILITY = "if.scope.visible";
/**
 * ADR-240 evaluator key for a room's derived darkness (`dark.<roomId>`).
 * Owned by this read point; registrars (e.g. the story-loader's
 * `dark while` conditions) build the key with this function, never by
 * hand — the string is constructed in exactly two places, both pinned.
 */
export declare function darkKey(roomId: string): string;
export declare class VisibilityBehavior extends Behavior {
    static requiredTraits: never[];
    /**
     * The live answer to "does this room require light?" (ADR-240): a
     * registered `dark.<roomId>` evaluator is authoritative (point-of-use
     * truth, never stale); with nothing registered, the stamped trait
     * fact applies unchanged (static `dark`, hand-written TS stories).
     */
    private static roomRequiresLight;
    /** Whether the observer sees without light — carries `NightVisionTrait`. */
    private static seesInDark;
    /**
     * Whether a room is dark to this observer: dark, and the observer does
     * not see in the dark (ADR-374 D5). Looking and the perception filter
     * ask this; `isDark` stays the room's own fact.
     *
     * @param observer - The one looking
     * @param room - The room it is in
     * @param world - The world model
     * @returns true when the observer cannot see the room
     */
    static isDarkFor(observer: IFEntity, room: IFEntity, world: WorldModel): boolean;
    /**
     * Determines if a room is effectively dark (no usable light sources).
     * This is the single source of truth for darkness checking; whether it
     * is dark to a given observer is `isDarkFor`.
     *
     * A room is dark if:
     * 1. It has RoomTrait with requiresLight = true
     * 2. There are no accessible, active light sources
     *
     * @param room - The room entity to check
     * @param world - The world model
     * @returns true if the room is dark and has no accessible light sources
     */
    static isDark(room: IFEntity, world: WorldModel): boolean;
    /**
     * Whether an entity is still concealed (hidden until SEARCH or a game event
     * reveals it). This is the SINGLE shared definition of item concealment for
     * visibility: scope resolution, LOOK, and EXAMINE must all consult it (here
     * or via canSee/getVisible/getVisibleContents), never re-derive it.
     *
     * @param entity - The entity to check (safe on entities without IdentityTrait)
     * @returns true if the entity carries IdentityTrait with concealed === true
     */
    static isConcealed(entity: IFEntity): boolean;
    /**
     * The single per-entity listing filter shared by every visibility path
     * (room contents, container/supporter contents): excludes still-concealed
     * entities, scenery marked invisible, and entities whose visibility
     * capability vetoes being seen.
     *
     * @param entity - The candidate entity
     * @param world - The world model
     * @param observerId - The observer (or container proxy) id passed to a
     *                     visibility-capability behavior's validate
     * @returns true if the entity may appear in a visible-entity listing
     */
    private static isListable;
    /**
     * Determines if an observer can see a target entity
     */
    static canSee(observer: IFEntity, target: IFEntity, world: WorldModel): boolean;
    /**
     * The expanse's answer for a target positioned in the observer's expanse
     * (ADR-376 D6), or undefined when the ordinary rules apply: the observer
     * has no lookout, the target and everything holding it is unpositioned,
     * or the target rides the observer's own holder (their vehicle, or
     * themself out of it).
     *
     * A positioned thing itself is visible iff in sight; something held in
     * one is unseen out of sight and otherwise left to the room and
     * line-of-sight rules, so a distant ship's cabin stays dark.
     */
    private static seenAcrossExpanse;
    /**
     * Gets all entities visible to an observer
     */
    static getVisible(observer: IFEntity, world: WorldModel): IFEntity[];
    /**
     * The direct contents of a container/supporter/actor that could appear in a
     * visible listing: applies the same per-entity filter as getVisible
     * (concealed, invisible scenery, visibility-capability veto) to
     * `getContents(id)` (worn items included by default, ADR-247).
     *
     * Does NOT check whether the container's inside is exposed (closed opaque
     * container) — callers listing contents have already established that, and
     * addVisibleContents keeps that gate itself.
     *
     * This is the shared read for LOOK's and EXAMINE's contents listings — a
     * still-concealed item stays out of both until SEARCH reveals it, by the
     * same definition scope resolution uses.
     *
     * @param container - The container/supporter/actor whose contents to list
     * @param world - The world model
     * @returns the listable direct contents
     */
    static getVisibleContents(container: IFEntity, world: WorldModel): IFEntity[];
    /**
     * Recursively adds visible contents of a container/supporter/actor
     */
    private static addVisibleContents;
    /**
     * Checks if a room has any accessible, active light sources.
     * Handles nested containers, worn items, and various light source types.
     */
    private static hasLightSource;
    /**
     * Walks the containment chain from an entity upward, checking whether any
     * closed opaque container blocks the path.
     *
     * This is the single implementation of the container-walk algorithm used by
     * `isAccessible`, `hasLineOfSight`, and `isVisible`.
     *
     * At each hop:
     * - Actors are transparent (carried/worn items are always reachable)
     * - Opaque closed containers block
     * - Transparent containers, open containers, and non-openable opaque containers pass
     *
     * @param entityId - Starting entity to walk upward from
     * @param world - The world model
     * @param stopAtId - Stop when this ancestor is reached (e.g., the room).
     *                   If omitted, walks until reaching a room or the top of the tree.
     * @returns true if no closed opaque container blocks the path
     */
    private static isContainmentPathClear;
    /**
     * Checks if an entity is accessible from a room (not blocked by closed containers)
     */
    private static isAccessible;
    /**
     * Checks if there's a line of sight between observer and target.
     * Walks the target's containment chain to verify no closed opaque container
     * blocks visibility.
     */
    private static hasLineOfSight;
    /**
     * Checks if an entity is visible in its current context
     * (used for filtering queries)
     */
    static isVisible(entity: IFEntity, world: WorldModel): boolean;
    /**
     * Gets the location that should be described when an observer looks around.
     * One rule over any enclosure (container, supporter, vehicle):
     * - In or on an enclosure that does not block sight → describe the room
     * - In a closed, opaque, openable container → describe the container
     * - In a room → describe the room
     *
     * @returns The entity to describe and optionally the immediate container
     */
    static getDescribableLocation(observer: IFEntity, world: WorldModel): {
        location: IFEntity;
        immediateContainer: IFEntity | null;
    };
    /** Something an actor can be in or on: a container, a supporter or a vehicle. */
    private static isEnclosure;
    /**
     * Whether an entity blocks sight between its inside and outside: a
     * container that is openable, closed and not transparent. Anything held
     * on top (a supporter, a vehicle ridden `on`) never does, nor does an
     * open, lidless or transparent container. The one definition for
     * scope, reach, the describable location, and every action that asks
     * whether a container's contents can be seen (searching, examining).
     *
     * @param entity - Any entity
     * @returns true when its inside cannot be seen from outside, nor out from in
     */
    static blocksSight(entity: IFEntity): boolean;
}
```

### world/ReachabilityBehavior

```typescript
import { Behavior } from '../behaviors/behavior.js';
import { IFEntity } from '../entities/if-entity.js';
import { WorldModel } from './WorldModel.js';
/**
 * The platform's ONE definition of physical reachability — the sibling of
 * VisibilityBehavior (ADR-273 D4). The rule set is ported unchanged from
 * stdlib's `ScopeResolver.canReach`, which now delegates here (as its
 * `canSee` has always delegated to VisibilityBehavior):
 *
 * - sight precondition: an entity you cannot see is not reachable
 *   (today's platform stance — darkness blocks reach; changing that is a
 *   one-place change here, taking parse gate and validate phase together)
 * - carried items are reachable
 * - same immediate location (e.g. both on a table) is reachable
 * - another actor's inventory is blocked unless the actor carries
 *   OpenInventoryTrait (you can see the thief's knife, not grab it)
 * - on a supporter: reachable
 * - in a container: reachable only while the container is open
 *   (closed blocks, transparent or not — you can see through glass,
 *   you cannot reach through it)
 * - default: same room and visible → reachable
 *
 * Public interface: canReach(observer, target, world),
 * getReachable(observer, world). Consumed by WorldModel.canReach /
 * WorldModel.getReachable; parse-time `.where()` scope gating reads it
 * through those (ADR-273 D2), stdlib's validate phase through its
 * delegating ScopeResolver.
 *
 * Owner context: world-model behavior layer (world/), beside
 * VisibilityBehavior.
 */
export declare class ReachabilityBehavior extends Behavior {
    static requiredTraits: never[];
    /**
     * Determines if an observer can physically reach a target entity.
     *
     * @param observer - The entity doing the reaching
     * @param target - The entity being reached for
     * @param world - The world model
     * @returns true if the target is physically reachable
     */
    static canReach(observer: IFEntity, target: IFEntity, world: WorldModel): boolean;
    /** False when the target's positioned holder lies in the observer's expanse at another cell. */
    private static reachableAcrossExpanse;
    /**
     * Gets all entities the observer can physically reach.
     *
     * Reachable is a subset of visible (the sight precondition), so the
     * candidate pool is VisibilityBehavior.getVisible, filtered by canReach.
     *
     * @param observer - The entity doing the reaching
     * @param world - The world model
     * @returns Array of entities that are physically reachable
     */
    static getReachable(observer: IFEntity, world: WorldModel): IFEntity[];
}
```

### world/SightBehavior

```typescript
/**
 * SightBehavior — where a looker looks from in an expanse, how far they see, and what is in sight
 *
 * A system in ADR-379's sense: one rule over the whole world, read by
 * visibility and reachability, the story's sight conditions and scheduler
 * constructs, and the looking, examining, throwing and look-through
 * actions. A looker is an actor: aboard an open vehicle under way they see
 * from its cell with its sight; out of it in the expanse they see from
 * their own floating position with the sight of the open vehicles in that
 * cell, since they are beside one; in a landmark room — aboard a vehicle
 * moored there too — they see from its row with the landmark's outlook,
 * and nothing without the line. Nothing here mutates.
 *
 * Public interface: `lookoutOf` with its result `Lookout` (the place a
 * looker sees from and their naked sight there), `sightOf` (the sight in
 * use, through an instrument or not, capped by the expanse), `sightingOf`
 * with its result `Sighting` (one thing's distance, band and direction from
 * a lookout), `inSight`, `sightings` (everything in sight from a lookout,
 * nearest first — the looking report's rows and scope's additions), and
 * `seenFromAfar` (the distant prose of a thing seen across the expanse).
 * Owner context: world-model — sight across an expanse (the system's home).
 *
 * References:
 * - ADR-376 D6 — sight, bands, instruments, the visibility cap, a landmark's outlook.
 * - ADR-376 D7 — the sight conditions read the same answers.
 * - ADR-376 D9 — the player out of the vehicle sees with the vehicle's sight.
 * - GH #612 — aboard at a landmark, the landmark's outlook.
 */
import type { WorldModel } from './WorldModel.js';
import type { IFEntity } from '../entities/if-entity.js';
import { type CompassHeading, type SightBand } from '../traits/expanse/expanseBehavior.js';
import { type ExpansePlace } from './ExpansePlaceBehavior.js';
/** Where a looker sees from, and how far with the naked eye. */
export interface Lookout extends ExpansePlace {
    /** Naked sight from here, before the expanse's cap; zero from a landmark room without `sight:`. */
    sight: number;
}
/**
 * The lookout of an actor (D6, D9): their vehicle's place and sight when
 * aboard an open vehicle under way in an expanse, their own place beside
 * the open vehicles of their cell when out of it, or their landmark room's
 * row and outlook — aboard a vehicle moored at that landmark too. Undefined
 * when the actor is positioned in no expanse.
 *
 * @param world - The world model
 * @param actor - The looker
 */
export declare function lookoutOf(world: WorldModel, actor: IFEntity): Lookout | undefined;
/**
 * The sight in use from a lookout (D6): the instrument's when looking
 * through one, else the naked sight, either capped by the expanse's
 * `visibility` when it has one.
 *
 * @param lookout - Where the looker looks from
 * @param instrument - A thing with `SightTrait`, when looking through it
 */
export declare function sightOf(lookout: Lookout, instrument?: IFEntity): number;
/** One thing seen from a lookout: how far, in which band, which way. */
export interface Sighting {
    thing: IFEntity;
    distance: number;
    band: SightBand;
    /** Undefined when the thing shares the looker's cell. */
    direction: CompassHeading | undefined;
}
/**
 * The sighting of a thing from a lookout, or undefined when it is in
 * another expanse, in no expanse, or beyond the sight in use. Rooms never
 * see rooms: a landmark room is a thing here only when the looker is not
 * in one. A vehicle moored at a landmark is seen as part of its room, not
 * on its own.
 *
 * @param world - The world model
 * @param lookout - Where the looker looks from
 * @param thing - An open vehicle, a floating thing or a landmark room
 * @param instrument - A thing with `SightTrait`, when looking through it
 */
export declare function sightingOf(world: WorldModel, lookout: Lookout, thing: IFEntity, instrument?: IFEntity): Sighting | undefined;
/**
 * Everything in sight from a lookout (D6): the expanse's landmark rooms,
 * its open vehicles and its floating things within the sight in use,
 * nearest first, never the looker's own holder nor an actor. The looking
 * report's rows and scope's additions both read this.
 *
 * @param world - The world model
 * @param lookout - Where the looker looks from
 * @param instrument - A thing with `SightTrait`, when looking through it
 * @param ownHolderId - The vehicle the looker is aboard, or the looker
 *   themself out of it, excluded from the list
 */
export declare function sightings(world: WorldModel, lookout: Lookout, instrument?: IFEntity, ownHolderId?: string): Sighting[];
/**
 * Whether a thing is within an actor's sight in their expanse (D6, D7).
 * False when either is positioned in no expanse.
 */
export declare function inSight(world: WorldModel, actor: IFEntity, thing: IFEntity, instrument?: IFEntity): boolean;
/**
 * The distant prose of a thing an actor sees only from afar (D6): a
 * landmark room or an open vehicle that is placed itself (not held in
 * another), in sight, and not where the looker is — its `seen from afar:`
 * line. Undefined when the thing is near, out of sight, carries no such
 * line (a floating thing), or the looker is in no expanse; examining then
 * shows the description as ever.
 *
 * @param world - The world model
 * @param actor - The looker
 * @param thing - The thing looked at
 */
export declare function seenFromAfar(world: WorldModel, actor: IFEntity, thing: IFEntity): string | undefined;
```

### world/ExpansePlaceBehavior

```typescript
/**
 * ExpansePlaceBehavior — where a thing is in an expanse.
 *
 * A system in ADR-379's sense: one answer to "where is this in an
 * expanse?", consulted by sight, reach, the vehicle machine, setting a
 * course and the story's conditions alike. An entity directly in an
 * expanse room holds a cell of its own (an open vehicle, a floating thing,
 * a player out of the vehicle); a landmark room's cell is its row; an open
 * vehicle moored at a landmark holds no cell (ADR-376 D5) and is at that
 * landmark's row. `holderOf` names the positioned thing an entity is in or
 * is, whose place is the entity's for sight and reach. `isLandmark` says
 * whether a room is one of an expanse's landmarks.
 *
 * Public interface: `placeOf` with its result `ExpansePlace`, `holderOf`,
 *   `isLandmark`.
 * Owner context: world-model — expanse place (the system's home). Nothing
 * here mutates.
 *
 * References: ADR-376 D2 (landmarks occupy their cells), D5 (a vehicle at a
 * landmark holds no position), D6 and D10 (a held thing's place is its
 * holder's).
 */
import type { WorldModel } from './WorldModel.js';
import type { IFEntity } from '../entities/if-entity.js';
import { ExpanseTrait, type IExpanseCell } from '../traits/expanse/expanseTrait.js';
/**
 * Where something is in an expanse: the expanse room, its trait, and the
 * cell — and, when the cell is a landmark's row, that landmark room.
 */
export interface ExpansePlace {
    expanse: IFEntity;
    trait: ExpanseTrait;
    cell: IExpanseCell;
    /**
     * The landmark room whose row this is: the room itself, or the room an
     * open vehicle is moored in. Absent for a cell held in the open.
     */
    landmark?: IFEntity;
}
/**
 * The place of an entity in an expanse.
 *
 * @param world - The world model
 * @param entity - A landmark room; an open vehicle, positioned or moored at
 *   a landmark; a floating thing; an actor out of a vehicle
 * @returns the place, or undefined when the entity is in no expanse
 */
export declare function placeOf(world: WorldModel, entity: IFEntity): ExpansePlace | undefined;
/**
 * Whether a room is a landmark: one of an expanse's landmark rooms, which
 * holds a cell of that expanse and is seen across it (ADR-376 D2, D6).
 *
 * @param world - The world model
 * @param room - Any entity; only a room can be a landmark
 * @returns true when the entity is a room some expanse names as a landmark
 */
export declare function isLandmark(world: WorldModel, room: IFEntity): boolean;
/**
 * The positioned thing an entity is, or is held in at any depth: an open
 * vehicle, a floating thing, or an actor out of a vehicle with a position;
 * or the landmark room it is in. Undefined when nothing on the way up is
 * placed. The holder's place is the entity's place for sight and reach
 * (D6, D10): a lamp in a distant ship is as far off as the ship, and a
 * vehicle moored at a landmark is wherever its room is.
 *
 * @param world - The world model
 * @param entity - Any entity
 */
export declare function holderOf(world: WorldModel, entity: IFEntity): IFEntity | undefined;
```

### world/PresenceBehavior

```typescript
/**
 * PresenceBehavior — where a thing is present beyond the one room that
 * contains it (ADR-374 D1).
 *
 * A thing lives in one place. Two kinds are present at more rooms than
 * that: a door at both of its rooms (David's ruling 2026-07-18), and a
 * backdrop at every room of its list. This is the one rule for both; the
 * scope rule and the visibility gates read it instead of re-deriving the
 * door case.
 *
 * Public interface: PresenceBehavior.roomsBeyondHome, isPresentAt, presentAt.
 * Owner context: world-model — scope and visibility.
 */
import { IFEntity } from '../entities/if-entity.js';
import type { WorldModel } from './WorldModel.js';
export declare class PresenceBehavior {
    /**
     * The rooms an entity is present at by its own nature: a door's two
     * rooms, a backdrop's list. Empty for everything else.
     *
     * @param entity - The entity to ask about
     * @returns Room ids (may include the room that contains it)
     */
    static roomsBeyondHome(entity: IFEntity): readonly string[];
    /**
     * Whether an entity is present at a room: contained in it, or a door or
     * backdrop that lists it.
     *
     * @param entity - The entity to ask about
     * @param roomId - The room
     * @param world - The world model
     * @returns true when the entity is present at the room
     */
    static isPresentAt(entity: IFEntity, roomId: string, world: WorldModel): boolean;
    /**
     * The doors and backdrops present at a room by their own nature —
     * including any whose home is that room.
     *
     * @param roomId - The room
     * @param world - The world model
     * @returns The entities, doors first
     */
    static presentAt(roomId: string, world: WorldModel): IFEntity[];
}
```

### world/RecallBehavior

```typescript
/**
 * RecallBehavior: does this actor remember this now? (ADR-418 D18, and A4 of
 * its Amendment 1)
 *
 * The one home for that question, a system under ADR-379. The scope resolver,
 * the remembering action and Chord's conditions all ask it, and nothing else
 * compares a memory's turn to a length. It changes nothing; `MemoryBehavior`
 * makes the changes.
 *
 * "Now" is the turn being played: one more than the last turn whose memory
 * step has run. A memory is held while no more turns than its length have
 * passed since the subject was last perceived. One the author gave is held
 * whatever its age.
 *
 * Public interface: RecallBehavior, RecallState, RecalledMemory, and
 * MEMORY_TURN_KEY, the world-state key memory owns.
 * Owner context: `@sharpee/world-model`, memory.
 */
import type { EntityId } from '@sharpee/core';
import type { IFEntity } from '../entities/if-entity.js';
import { type MemoryMark } from '../traits/memory/memoryTrait.js';
import type { WorldModel } from './WorldModel.js';
/** World state: the last turn whose memory step has run. */
export declare const MEMORY_TURN_KEY = "memory.turn";
/** Whether an actor remembers a subject: `faded` by its age, `forgotten` by a statement, or `none` when there is no memory. */
export type RecallState = 'held' | 'faded' | 'forgotten' | 'none';
/** A memory an actor holds. */
export interface RecalledMemory {
    /** The thing, person or room. */
    readonly subject: EntityId;
    readonly marks: ReadonlySet<MemoryMark>;
    /** Where the subject was last perceived; null when that is not known, or the place is gone. */
    readonly lastPlace: EntityId | null;
}
export declare class RecallBehavior {
    /**
     * The turn being played.
     *
     * @param world the world
     * @returns one more than the last finished turn, or 1 before any has finished
     */
    static currentTurn(world: WorldModel): number;
    /**
     * Whether an actor remembers a subject now.
     *
     * @param actor who is asked about
     * @param subject the thing, person or room
     * @param world the world
     * @returns `held`, `faded`, `forgotten` or `none`
     */
    static recall(actor: IFEntity, subject: EntityId, world: WorldModel): RecallState;
    /**
     * An actor's memory of a subject.
     *
     * @param actor who is asked about
     * @param subject the thing, person or room
     * @param world the world
     * @returns the memory, or undefined when it is not held
     */
    static recalled(actor: IFEntity, subject: EntityId, world: WorldModel): RecalledMemory | undefined;
    /**
     * Whether a memory an actor holds has a mark: they have seen it, examined
     * it, been in it.
     *
     * @param actor who is asked about
     * @param subject the thing, person or room
     * @param mark the mark
     * @param world the world
     * @returns false when the memory is not held
     */
    static hasMark(actor: IFEntity, subject: EntityId, mark: MemoryMark, world: WorldModel): boolean;
    /**
     * Where an actor last perceived a subject.
     *
     * @param actor who is asked about
     * @param subject the thing, person or room
     * @param world the world
     * @returns the place, or null when the memory is not held or gives none
     */
    static lastPlace(actor: IFEntity, subject: EntityId, world: WorldModel): EntityId | null;
    /**
     * Everything an actor remembers now.
     *
     * @param actor who is asked about
     * @param world the world
     * @returns each held memory, in the order they were formed or brought back
     */
    static heldBy(actor: IFEntity, world: WorldModel): readonly RecalledMemory[];
    private static isHeld;
}
```

### world/FeelingBehavior

```typescript
/**
 * FeelingBehavior: what does this person feel toward that, now? (ADR-423 D12)
 *
 * The one home for that question, a system under ADR-379. A feeling comes from
 * one of three places: a plain line or `make`, which the character model
 * keeps; a line with a `while`, which holds while its condition does; and an
 * influence, which gives it for as long as it is on the person. This puts the
 * three together, and where two give the same feeling the stronger counts. It
 * changes nothing: the model's own `feel` and `stopFeeling` change the first,
 * and nothing can end the other two but their cause.
 *
 * Public interface: FeelingBehavior, FeelingReader, HeldFeeling,
 * ConditionalFeeling.
 * Owner context: `@sharpee/world-model`, the character model.
 */
import type { IFEntity } from '../entities/if-entity.js';
import { type FeelingStrength, type FeelingWord } from '../traits/character-model/character-vocabulary.js';
import type { CharacterModelTrait } from '../traits/character-model/characterModelTrait.js';
import type { WorldModel } from './WorldModel.js';
/** One feeling a person has toward a target, and its strength. */
export interface HeldFeeling {
    readonly feeling: FeelingWord;
    readonly strength: FeelingStrength;
}
/** A feeling a person has only while its condition holds. */
export interface ConditionalFeeling extends HeldFeeling {
    /** An entity id, or `eventFeelingTarget(topic)` for an event. */
    readonly target: string;
    /** Whether the condition holds now. It is asked each time, and never kept. */
    readonly holds: () => boolean;
}
/** One person's feelings, for a reader that has no world. */
export interface FeelingReader {
    /** Whether they have a feeling toward a target, at any strength. */
    has(target: string, feeling: FeelingWord): boolean;
    /** Every feeling toward a target; empty when they are neutral. */
    toward(target: string): readonly HeldFeeling[];
    /** Everything they have a feeling about. */
    targets(): readonly string[];
}
export declare class FeelingBehavior {
    /**
     * Every feeling a person has toward a target now.
     *
     * @param person who feels it
     * @param target an entity id, or `eventFeelingTarget(topic)` for an event
     * @param world the world
     * @returns each feeling once, at its strongest; empty when they are neutral
     *   or have no character model
     */
    static toward(person: IFEntity, target: string, world: WorldModel): HeldFeeling[];
    /**
     * Whether a person has a feeling toward a target now, at any strength.
     *
     * @param person who is asked about
     * @param target as `toward` takes it
     * @param feeling the feeling asked about
     * @param world the world
     */
    static has(person: IFEntity, target: string, feeling: FeelingWord, world: WorldModel): boolean;
    /**
     * One person's feelings, for a reader that is handed no world.
     *
     * @param person who is asked about
     * @param world the world
     * @returns a reader that answers from the world as it is when asked
     */
    static of(person: IFEntity, world: WorldModel): FeelingReader;
    /**
     * Only what a plain line or a `make` gave, for a model that stands in no
     * world: a builder's output, or a test's.
     *
     * @param trait the model
     */
    static own(trait: CharacterModelTrait): FeelingReader;
    /** Everything that gives a person a feeling, whether or not it holds now. */
    private static given;
}
```

### world/TraversalBehavior

```typescript
/**
 * TraversalBehavior — the one answer to "may this mover take this way now?"
 *
 * A system in ADR-379's sense: one rule over the whole world, consulted by
 * every mover (the walking player, a steered vehicle, a pushed thing, an NPC)
 * from one place, so that a gate added here is a gate for all of them. Before
 * this module each mover carried its own copy of the gates and they
 * disagreed (ADR-379 Context).
 *
 * The gates, in order (ADR-378 D0, D3): the way exists (an exit hidden by its
 * `while` condition is absent); the way is not blocked (ADR-240's live key,
 * else the stamped map); any door on the way is open and unlocked; the
 * destination exists; the way admits the mover (ADR-366 D6 for a steered
 * vehicle, ADR-378 D6 for a pushed thing), read from the exit's own `admits`
 * field by field, else the destination room's.
 *
 * A computed way (ADR-295) has two halves and both live here. At validate
 * time `wayFor` refuses it when no candidate destination admits the mover;
 * at traversal time `resolveComputed` draws the destination once and
 * refuses it when the destination reached does not admit the mover. Every
 * mover takes a computed way through `resolveComputed`, so none re-checks
 * admittance against the candidates.
 *
 * Public interface: TraversalBehavior.wayFor, resolveComputed, exitOf,
 *   isExitHidden, isExitBlocked, blockedMessage, doorOf, doorRefusal,
 *   admitsMover; the key
 *   builders exitHiddenKey, exitBlockedKey, exitMessageKey; the types
 *   TraversalMover, Way, WayRefusal, ResolvedWay.
 * Owner context: world-model — traversal (the system's home).
 */
import { IFEntity } from '../entities/if-entity.js';
import { IExitInfo } from '../traits/room/roomTrait.js';
import { IComputedExitDeclaration } from '../traits/room/computedExitContract.js';
import type { ExitResolution, ExitResolverContext } from '../capabilities/exit-resolver-binding.js';
import type { ExitKey } from '../constants/directions.js';
import type { WorldModel } from './WorldModel.js';
/**
 * Who is trying to take the way: an actor on foot, a vehicle the actor
 * steers, or an NPC. A walker or a steered vehicle may push a thing along
 * the way with it (ADR-378 D6, D7); the way must admit both, so they are one
 * party asking once, and a computed way is drawn once for the two.
 */
export type TraversalMover = {
    kind: 'walker';
    entity: IFEntity;
    pushing?: IFEntity;
} | {
    kind: 'steered';
    vehicle: IFEntity;
    pushing?: IFEntity;
} | {
    kind: 'npc';
    entity: IFEntity;
};
/** Why a way refused. */
export type WayRefusal = 'hidden' | 'no_exit' | 'blocked' | 'door_closed' | 'door_locked' | 'destination_missing' | 'not_admitted' | 'pushing_not_admitted';
/** The query's answer. */
export type Way = {
    kind: 'exit';
    key: ExitKey;
    exit: IExitInfo;
    destination: IFEntity;
    door?: IFEntity;
} | {
    /** The way is a computed exit (ADR-295): its destination is drawn by the caller's one resolution. */
    kind: 'computed';
    key: ExitKey;
    declaration: IComputedExitDeclaration;
    exit: IExitInfo | null;
} | {
    kind: 'refused';
    key: ExitKey;
    reason: WayRefusal;
    message?: string;
    door?: IFEntity;
};
/**
 * A computed way taken (ADR-295 D5): the resolver's exit or block, passed
 * through, or traversal's own refusal of the destination it reached.
 */
export type ResolvedWay = NonNullable<ExitResolution> | {
    kind: 'refused';
    reason: WayRefusal;
};
/** Derived key: is this way hidden now? (ADR-378 D3; registered by the story's `while` on the exit line) */
export declare function exitHiddenKey(roomId: string, key: ExitKey): string;
/** Derived key: which of a direction's several exits is the way now? (ADR-423 change 20; registered by the story) */
export declare function exitLineKey(roomId: string, key: ExitKey): string;
/** Derived key: is this way blocked now? (ADR-240; registered by the story's `is blocked` line) */
export declare function exitBlockedKey(roomId: string, key: ExitKey): string;
/** Derived key: the blocked way's refusal message, resolved at refusal time (ADR-240). */
export declare function exitMessageKey(roomId: string, key: ExitKey): string;
export declare class TraversalBehavior {
    /**
     * Whether the way is hidden: its `while` condition is registered and false.
     * With nothing registered the way is not hidden.
     *
     * @param world - The live world
     * @param room - The room the way leaves
     * @param key - The way
     */
    static isExitHidden(world: WorldModel, room: IFEntity, key: ExitKey): boolean;
    /**
     * The exit written for a way, hidden or not. Where a room has several in
     * one direction (ADR-423 change 20), the story says which is the way now,
     * with its own door and admittance; with none to say, the room's own data
     * answers.
     *
     * @param world - The live world
     * @param room - The room the way leaves
     * @param key - The way
     */
    static lineOf(world: WorldModel, room: IFEntity, key: ExitKey): IExitInfo | null;
    /**
     * The exit for a way, or null when there is none or it is hidden (ADR-378 D3).
     *
     * @param world - The live world
     * @param room - The room the way leaves
     * @param key - The way
     */
    static exitOf(world: WorldModel, room: IFEntity, key: ExitKey): IExitInfo | null;
    /**
     * Whether the way is blocked: a registered evaluator is authoritative;
     * with none, the stamped `RoomTrait.blockedExits` map applies.
     *
     * @param world - The live world
     * @param room - The room the way leaves
     * @param key - The way
     */
    static isExitBlocked(world: WorldModel, room: IFEntity, key: ExitKey): boolean;
    /**
     * The blocked way's message: the registered evaluator first, the trait map as fallback.
     *
     * @param world - The live world
     * @param room - The room the way leaves
     * @param key - The way
     */
    static blockedMessage(world: WorldModel, room: IFEntity, key: ExitKey): string | undefined;
    /**
     * The door on a way: the static exit's, else the computed way's own (a
     * vehicle's hatch, ADR-366 D7). Undefined when the way has none.
     *
     * @param world - The live world
     * @param room - The room the way leaves
     * @param key - The way
     */
    static doorOf(world: WorldModel, room: IFEntity, key: ExitKey): IFEntity | undefined;
    /**
     * Whether a door bars a way, and how: locked before closed. The door gate
     * every traversal reads, in either direction through the door.
     *
     * @param door - The door on the way
     * @returns `door_locked`, `door_closed`, or undefined when it lets one through
     */
    static doorRefusal(door: IFEntity): 'door_locked' | 'door_closed' | undefined;
    /**
     * Whether a way admits a mover: each field of the exit's own `admits`
     * when it has it, else the destination room's (ADR-366 D6, ADR-378 D6).
     * A walker and an NPC need no admitting; a steered vehicle does, and so
     * does a thing pushed along with either.
     *
     * @param exit - The exit being taken; null for a computed way with no static exit
     * @param destination - The room it leads to
     * @param mover - Who is taking it
     */
    static admitsMover(exit: IExitInfo | null, destination: IFEntity, mover: TraversalMover): boolean;
    /**
     * Why a way does not admit a mover, or null when it does: `not_admitted`
     * for a steered vehicle it does not name, `pushing_not_admitted` for a
     * pushed thing it does not admit. The vehicle is asked first.
     */
    private static admittanceRefusal;
    /**
     * Take a computed way (ADR-295 D5): draw its destination once and refuse
     * it when that destination does not admit the mover (ADR-366 D6). A
     * resolver that defers hands the way to its static exit, admitted the
     * same way. Calls the resolver, which may draw, so a caller calls this
     * exactly once per traversal.
     *
     * @param world - The live world
     * @param room - The room the way leaves
     * @param key - The way
     * @param mover - Who is taking it
     * @param ctx - The resolver's context (world, actor, random service)
     * @returns The resolved way, or undefined when the way is not computed
     */
    static resolveComputed(world: WorldModel, room: IFEntity, key: ExitKey, mover: TraversalMover, ctx: ExitResolverContext): ResolvedWay | undefined;
    /**
     * The way for a mover out of a room by a key, or the refusal (ADR-378 D0).
     *
     * @param world - The live world
     * @param room - The room the way leaves (must carry RoomTrait)
     * @param key - The way: a compass direction or a passage key
     * @param mover - Who is taking it
     * @returns The exit and its destination; a computed declaration for the
     *   caller to resolve once; or the refusal with its reason
     */
    static wayFor(world: WorldModel, room: IFEntity, key: ExitKey, mover: TraversalMover): Way;
}
```

### world/SmellBehavior

```typescript
/**
 * SmellBehavior — the one answer to "can this actor smell that thing?"
 *
 * A system in ADR-379's sense: one rule over the whole world, asked by the
 * scope resolver and the smelling action.
 *
 * The rule:
 * - A declared scent, food, a person and a lit light source can be smelled.
 * - In the actor's own room it is smelled unless a closed container is
 *   around it. Only a `strong` declared scent gets out of one (ADR-392 D5).
 * - From another room it is smelled only through an open door between the
 *   two rooms.
 *
 * Every function reads the world and changes nothing.
 *
 * Public interface: SmellBehavior.canSmell, isNear, isTooFar.
 * Owner context: `@sharpee/world-model` — smell (the system's home).
 */
import { IFEntity } from '../entities/if-entity.js';
import type { WorldModel } from './WorldModel.js';
export declare class SmellBehavior {
    /**
     * Whether an actor can smell a thing from where it stands.
     *
     * @param actor - Who might smell it
     * @param thing - What they might smell
     * @param world - The live world
     * @returns false when either of them is in no room
     */
    static canSmell(actor: IFEntity, thing: IFEntity, world: WorldModel): boolean;
    /**
     * Whether a thing is in the actor's own room, which is all a bare `smell`
     * describes.
     *
     * @param actor - Who smells
     * @param thing - The thing asked about
     * @param world - The live world
     */
    static isNear(actor: IFEntity, thing: IFEntity, world: WorldModel): boolean;
    /**
     * Whether a thing is in a different room from the actor, too far for
     * `smell <thing>`. A thing in no room at all is not too far.
     *
     * @param actor - Who smells
     * @param thing - The thing asked about
     * @param world - The live world
     */
    static isTooFar(actor: IFEntity, thing: IFEntity, world: WorldModel): boolean;
    /** Whether a thing has a smell at all. */
    private static hasScent;
    /** Whether a closed container is anywhere around a thing. */
    private static isShutIn;
    /**
     * Whether the door joining two rooms is open. A door with nothing to open
     * counts as open. With two such doors, one standing in the actor's room
     * is asked first.
     */
    private static openDoorBetween;
}
```

### world/HearingBehavior

```typescript
/**
 * HearingBehavior — the one answer to "does this sound reach this hearer,
 * and how clearly?"
 *
 * A system in ADR-379's sense: one rule over the whole world, asked by
 * everything that needs to know what someone hears.
 *
 * The rule (ADR-401 D1):
 * - The player, a carrier of `ListenerTrait` and a carrier of
 *   `AcuteHearingTrait` are hearers. Nobody else hears.
 * - A sound is heard in its own room. It leaves the room by an exit marked
 *   `audible` or a wall with an `AcousticTrait`, and passes through as many
 *   of them as its loudness allows. For an acute hearer it leaves by every
 *   exit and wall.
 * - An exit hidden by its `while` condition carries nothing. A blocked exit
 *   still carries sound, and a door sets the cost by being open or closed.
 *   A computed exit carries nothing, because it has no fixed destination.
 * - A thing in a closed container is heard only at `raised` or louder,
 *   unless the hearer is in that container too.
 * - Clarity is the loudness budget less the cost of the path (ADR-172).
 *
 * Every function reads the world and changes nothing.
 *
 * Public interface: HearingBehavior.isHearer, hearers, hearersInReach, hear, canHear, carry, clarityToTier;
 *   the types SoundSource, Hearing, HearingWays.
 * Owner context: `@sharpee/world-model` — hearing (the system's home).
 */
import type { EntityId } from '@sharpee/core';
import { type AudibilityTier, type VolumeTier } from '@sharpee/if-domain';
import { IFEntity } from '../entities/if-entity.js';
import type { WorldModel } from './WorldModel.js';
/** A sound to ask about: where it is made, how loud, and what makes it. */
export interface SoundSource {
    /** The room the sound is made in. */
    roomId: EntityId;
    /** How loud it is, on ADR-172's scale. */
    tier: VolumeTier;
    /** The thing that makes it. When given, a closed container around it counts. */
    thingId?: EntityId;
}
/** What reached a hearer. */
export interface Hearing {
    /** How clearly it was heard. */
    tier: Exclude<AudibilityTier, 'silent'>;
    /** The room the hearer is in. */
    hearerRoomId: EntityId;
    /** The wall the sound came through, when its path crossed exactly one. */
    wallId?: EntityId;
}
/** Which ways carry sound: those the story marked, or every exit and wall. */
export type HearingWays = 'audible' | 'every';
export declare class HearingBehavior {
    /**
     * Whether an entity hears at all: the player, a listener, or an actor with
     * acute hearing.
     *
     * @param entity - The entity asked about
     * @param world - The live world
     */
    static isHearer(entity: IFEntity, world: WorldModel): boolean;
    /**
     * Everyone who hears at all, wherever they are.
     *
     * @param world - The live world
     * @returns The hearers, sorted by entity id
     */
    static hearers(world: WorldModel): IFEntity[];
    /**
     * The hearers a sound made in a room could reach, however loud it is: those
     * in the room, those joined to it by ways that carry sound, and acute
     * hearers joined to it by any exit or wall.
     *
     * @param roomId - The room the sound is made in
     * @param world - The live world
     * @returns The hearers, sorted by entity id
     */
    static hearersInReach(roomId: EntityId, world: WorldModel): IFEntity[];
    /**
     * What a hearer hears of a sound, by the authored rule.
     *
     * @param source - The sound
     * @param hearer - Who might hear it
     * @param world - The live world
     * @returns How it was heard, or null when the entity is not a hearer or
     *   the sound does not reach it
     */
    static hear(source: SoundSource, hearer: IFEntity, world: WorldModel): Hearing | null;
    /**
     * Whether someone can hear a thing where it is now, at the thing's own
     * loudness: its `SoundingTrait` tier, or `normal` when it has none
     * (ADR-401 D5). A door or a backdrop is heard from any room it is
     * present at.
     *
     * @param hearer - Who might hear it
     * @param thing - What they might hear; a room stands for itself
     * @param world - The live world
     * @returns false when the hearer hears nothing at all, or the thing is nowhere
     */
    static canHear(hearer: IFEntity, thing: IFEntity, world: WorldModel): boolean;
    /**
     * Whether a thing's sound reaches someone fully, so that they know what
     * makes it.
     *
     * @param hearer - Who might hear it
     * @param thing - What they might hear
     * @param world - The live world
     * @returns false when it does not reach them, or arrives fainter
     */
    static hearsFully(hearer: IFEntity, thing: IFEntity, world: WorldModel): boolean;
    /** How a thing's sound reaches a hearer from each room the thing is present in. */
    private static hearingsOf;
    /**
     * How clearly a sound arrives where an entity is, over the given ways,
     * without asking whether the entity is a hearer. Use `hear` for what
     * someone hears.
     *
     * @param source - The sound
     * @param hearer - The entity it would reach
     * @param ways - Which exits and walls carry it
     * @param world - The live world
     * @returns How it arrives, or null when it does not or the entity is in no room
     */
    static carry(source: SoundSource, hearer: IFEntity, ways: HearingWays, world: WorldModel): Hearing | null;
    /**
     * How clearly a sound is heard, by ADR-172's table.
     *
     * @param clarity - The loudness budget less the cost of the path
     */
    static clarityToTier(clarity: number): AudibilityTier;
    /**
     * Whether a thing's sound gets out of the closed containers around it: it
     * is `raised` or louder, or each of them holds the hearer too (ADR-392 D5,
     * ADR-401 D5 as amended 2026-12-24).
     */
    private static escapesContainers;
    /** Everything an entity is in or on, from the inside out, up to its room. */
    private static holdersOf;
    /** The ways that carry sound to a hearer. */
    private static waysFor;
    /** The room an entity is in, or is. */
    private static roomOf;
    /** Every room a sound could get to from a room, itself included. */
    private static roomsJoinedTo;
    /** The ways a sound can leave a room, with their costs. */
    private static edgesFrom;
    /** An open passage or door costs 1, a closed door 4 (ADR-172). */
    private static exitCost;
    /**
     * A wall's own cost plus what stands against either side of it, never
     * below 0: a hole in a wall does not make a sound louder.
     */
    private static wallCost;
    /**
     * The cheapest path between two rooms (Dijkstra). It costs the sum of its
     * edges, plus 1 for each room passed through on the way.
     */
    private static cheapestPath;
}
```

### world/LocationHeadingBehavior

```typescript
/**
 * @file The location heading, projected per turn (ADR-349 D3, D11, D16a).
 *
 * The heading a player reads above a room description, and the one the status
 * line shows, are the same fact. This is the single function that computes it,
 * and both surfaces call it — the room block in the engine's prose pipeline and
 * the `location` channel producer in stdlib — so there is no second derivation
 * for them to disagree with (D3). It lives here because `world-model` is the one
 * package both can reach: engine depends on stdlib and not the reverse, and
 * `getDescribableLocation`, whose answer this builds on, is already next door.
 *
 * It returns *parts*, never a joined string. Who joins them, and with what
 * punctuation, is the locale's authority (D13 — the English Assembler), and a
 * projection that pre-joined them would take that from the component the platform
 * names as its owner.
 *
 * Public interface: `LocationHeadingBehavior.resolve`, `HeadingPart`.
 * Owner context: `@sharpee/world-model` — world / projections.
 */
import type { HeadingPart } from '@sharpee/if-domain';
import { IFEntity } from '../entities/if-entity.js';
import { WorldModel } from './WorldModel.js';
/**
 * One contributor's text for the current heading. A heading is an ordered list
 * of these; an empty list means no contributor spoke (D16a), which is the
 * consumer's signal to render what it renders today.
 *
 * Declared in `@sharpee/if-domain` and re-exported here, not re-declared: it is
 * both this projection's return shape and the `location` channel's wire payload,
 * and those two sit in packages that cannot import each other. A mirrored
 * interface would let the projection and the wire drift apart silently.
 */
export type { HeadingPart };
/**
 * The location heading, as the ordered parts its contributors supplied.
 *
 * INVARIANT: the place is resolved through `getDescribableLocation` and never
 * through `getContainingRoom` (D4a) — the latter walks past an opaque vehicle to
 * the room around it, which is the divergence between the heading and the status
 * line that this projection exists to end (GH #468).
 */
export declare class LocationHeadingBehavior {
    /**
     * Compute the observer's location heading for this turn.
     *
     * Contributors, in the order their parts are emitted: the place, then at most
     * one enclosure. A region contributes nothing (ADR-360 D6, superseding
     * ADR-349 D16a's region parts). A contributor with no registered `room name`,
     * or whose arms all fail, supplies nothing and is simply absent from the result.
     *
     * @param observer the entity whose location is being named — the player
     * @param world the world to read the observer's location from
     * @returns the parts in emission order; empty when no contributor spoke, which
     *   under D16a is when the consumer falls back to the entity's own name
     */
    static resolve(observer: IFEntity, world: WorldModel): ReadonlyArray<HeadingPart>;
}
```

### world/AuthorModel

```typescript
/**
 * The author's view of the live world: unrestricted access for world
 * construction and setup. Creating an entity and moving it bypass the
 * validation the runtime applies, so a closed container can be filled at
 * load; a move is always allowed; three helpers make setup terse. Everything
 * else is the live WorldModel itself. The view is a Proxy over that one
 * instance, so a registration made through the view (a capability, an
 * interceptor, an event handler) lands where the engine reads it, and a new
 * world method reaches the view with no edit here.
 *
 * Why a Proxy and not Object.create(world) with a few overrides: a world
 * method that writes `this.field` would land the field on the derived object
 * and shadow the world's own on the next read. The proxy binds every method
 * to the world, so a write reaches the one instance. A bound method is
 * cached per member per view; a non-function member is read through live, so
 * the view never holds a copy of world state.
 *
 * Public interface: AuthorModel (the type, and a constructor taking the
 *   shared data store and the world so `new AuthorModel(store, world)` stays
 *   a working spelling), createAuthorModel, AuthorHelpers, IDataStore,
 *   IItemSpec.
 * Owner context: packages/world-model — world.
 *
 * References:
 *   ADR-016 — the author model bypasses rules during setup, emitting no events.
 *   ADR-338 D1 — a view of the live world, not a copy of its surface.
 *   docs/work/archive/refactoring-survey/assessment-20260907-umbrella.md — the cached bind, and canMoveEntity kept.
 */
import { IFEntity } from '../entities/if-entity.js';
import type { SpatialIndex } from './SpatialIndex.js';
import type { ITrait } from '../traits/trait.js';
import type { TraitType } from '../traits/trait-types.js';
import type { ICapabilityStore } from './capabilities.js';
import type { WorldModel, IWorldModel } from './WorldModel.js';
/**
 * Data store shared between WorldModel and AuthorModel.
 */
export interface IDataStore {
    entities: Map<string, IFEntity>;
    spatialIndex: SpatialIndex;
    state: Record<string, any>;
    relationships: Map<string, Map<string, Set<string>>>;
    idCounters: Map<string, number>;
    capabilities: ICapabilityStore;
}
/**
 * Item specification for bulk creation.
 */
export interface IItemSpec {
    name: string;
    type?: string;
    attributes?: Record<string, any>;
    traits?: TraitType[];
}
/** The three setup conveniences the author's view adds to the world. */
export interface AuthorHelpers {
    /** Move multiple entities to a container in one operation. */
    populate(containerId: string, entityIds: string[]): void;
    /** Add a trait to an entity. */
    addTrait(entityId: string, trait: ITrait): void;
    /** Remove a trait from an entity. */
    removeTrait(entityId: string, traitType: TraitType): void;
}
/** The author's view: the live world plus the author helpers. */
export type AuthorModel = WorldModel & AuthorHelpers;
/**
 * Create the author's view of a world.
 *
 * @param worldModel - The live world; the view forwards to this one instance
 * @returns A Proxy over the world carrying the two bypasses and the three helpers
 */
export declare function createAuthorModel(worldModel: IWorldModel): AuthorModel;
/**
 * The constructor spelling: `new AuthorModel(world.getDataStore(), world)`
 * returns the same view createAuthorModel returns. The data store argument is
 * accepted for the callers that pass it and is not read; the view takes the
 * live store from the world.
 */
export declare const AuthorModel: {
    new (dataStore: IDataStore, worldModel: IWorldModel): AuthorModel;
};
```

### world/wall-creation

```typescript
import { IFEntity } from '../entities/if-entity.js';
import { WallEntity, IWallSpec, IWallsSpec } from '../entities/wall-entity.js';
/**
 * The narrow world surface required for wall creation. Implemented by
 * `WorldModel`; not part of the public IWorldModel interface.
 */
export interface IWallCreationWorld {
    getEntity(id: string): IFEntity | undefined;
    getLocation(entityId: string): string | undefined;
    generateWallId(): string;
    registerWall(wall: WallEntity): void;
}
/**
 * Creates a single wall between exactly two distinct rooms (ADR-173).
 *
 * Validates the spec (cardinality, per-side adjectives, per-room
 * adjective uniqueness, obstructor resolution), builds a `WallEntity`
 * carrying any whole-wall traits and per-side data, registers it in
 * the world, and pushes its id into both rooms' `RoomTrait.walls`
 * collections.
 *
 * @throws Error on any validation failure (see `validateWallSpec`).
 */
export declare function createWall(world: IWallCreationWorld, spec: IWallSpec): WallEntity;
/**
 * Convenience helper that fans out into N walls between `from` and
 * each room in `to` (ADR-173 §Authoring API). Each underlying wall is
 * created with the supplied whole-wall traits (cloned per call to
 * avoid sharing trait instances across walls) and per-side data
 * produced by the `sides` callback.
 *
 * Walls are created sequentially. If validation fails on the K-th
 * pair, walls 0..K-1 are already in the world — author is expected
 * to fix the offending pair and re-run only the bad declaration, in
 * keeping with ADR-173's load-time-failure model.
 */
export declare function createWalls(world: IWallCreationWorld, spec: IWallsSpec): WallEntity[];
```

### world/wall-validation

```typescript
/**
 * World-load validation for wall specifications (ADR-173).
 *
 * Implements the Rejection rules from ADR-173 §"Rejection rules":
 * cardinality (exactly two distinct rooms), per-side adjective
 * presence/non-emptiness, per-room adjective uniqueness, and
 * `obstructedBy` resolution against the world's current entity map.
 *
 * Public interface: `validateWallSpec`. Pure validation — no mutation.
 * Throws `Error` with a descriptive message on the first violation
 * detected; never returns a structured error object (the validator is
 * a precondition gate at the createWall boundary, not a recoverable
 * subsystem).
 *
 * Owner context: `@sharpee/world-model` — world / spatial primitives.
 */
import { type EntityId } from '@sharpee/core';
import { IFEntity } from '../entities/if-entity.js';
import { IWallSpec } from '../entities/wall-entity.js';
/**
 * Read-only world surface this validator depends on. Limited to the
 * methods required so the validator can be invoked from tests with a
 * minimal stand-in if desired (and so it does not creep into mutation
 * APIs by accident).
 */
export interface IWallValidationWorld {
    getEntity(id: string): IFEntity | undefined;
    getLocation(entityId: string): string | undefined;
}
/**
 * Validates a wall specification before mutation.
 *
 * @param spec - The author-supplied wall specification.
 * @param world - Read-only view of the world for entity/location lookups.
 * @throws Error if cardinality, adjective presence, per-room adjective
 *   uniqueness, or `obstructedBy` resolution fails. The first failure
 *   detected aborts validation; no partial state escapes.
 */
export declare function validateWallSpec(spec: IWallSpec, world: IWallValidationWorld): {
    roomAId: EntityId;
    roomBId: EntityId;
    roomA: IFEntity;
    roomB: IFEntity;
};
```

### world/capabilities

```typescript
/**
 * Capability system types for Sharpee IF Platform
 *
 * Capabilities store game state that doesn't naturally fit in the entity-relationship model
 */
export interface ICapabilityData {
    [key: string]: any;
}
export interface ICapabilitySchema {
    [field: string]: {
        type: 'string' | 'number' | 'boolean' | 'array' | 'object';
        default?: any;
        required?: boolean;
    };
}
export interface ICapabilityStore {
    [capabilityName: string]: {
        data: ICapabilityData;
        schema?: ICapabilitySchema;
    };
}
export interface ICapabilityRegistration {
    name: string;
    schema: ICapabilitySchema;
    initialData?: ICapabilityData;
}
export declare const StandardCapabilities: {
    readonly SCORING: 'scoring';
    readonly SAVE_RESTORE: 'saveRestore';
    readonly CONVERSATION: 'conversation';
    readonly GAME_META: 'gameMeta';
    readonly COMMAND_HISTORY: 'commandHistory';
    readonly DEBUG: 'debug';
    /**
     * Persistent per-`(entityId, messageKey)` text-state counters backing
     * deterministic `Choice` variation (ADR-196). Data shape:
     * `{ [entityId]: { [messageKey]: number } }`. Serializes with the world so
     * cycling/first-time positions survive save/restore.
     */
    readonly TEXT_STATE: 'textState';
};
export type StandardCapabilityName = typeof StandardCapabilities[keyof typeof StandardCapabilities];
```

### scope/scope-rule

```typescript
/**
 * @file Scope Rule Interface
 * @description Defines rules for entity visibility and interaction scope
 */
/**
 * Context provided to scope rules for evaluation
 */
export interface IScopeContext {
    /** The world model instance */
    world: any;
    /** ID of the actor performing the action */
    actorId: string;
    /** ID of the action being performed (optional) */
    actionId?: string;
    /** Actor's current location ID */
    currentLocation: string;
}
/**
 * A rule that defines scope (what entities are available) in specific contexts
 */
export interface IScopeRule {
    /** Unique identifier for this rule */
    id: string;
    /** Location IDs where this rule applies, or '*' for all */
    fromLocations: string[] | '*';
    /** Entity IDs to include, or function to compute them */
    includeEntities: string[] | ((context: IScopeContext) => string[]);
    /** Location IDs whose contents become visible (optional) */
    includeLocations?: string[];
    /** Action IDs this rule applies to, or '*' for all (optional) */
    forActions?: string[] | '*';
    /** Condition that must be true for rule to apply (optional) */
    condition?: (context: IScopeContext) => boolean;
    /** Message to display when this rule grants visibility (optional) */
    message?: string | ((entityId: string, actionId: string) => string);
    /** Priority for rule ordering (higher = evaluated first) */
    priority?: number;
    /** Whether this rule is enabled */
    enabled?: boolean;
    /** Source of this rule (core, story, extension) */
    source?: string;
}
/**
 * Result of evaluating a scope rule
 */
export interface IScopeRuleResult {
    /** The rule that was evaluated */
    rule: IScopeRule;
    /** Entity IDs included by this rule */
    includedEntities: string[];
    /** Whether the rule's condition passed */
    conditionMet: boolean;
    /** Optional message from the rule */
    message?: string;
}
/**
 * Options for scope evaluation
 */
export interface IScopeEvaluationOptions {
    /** Whether to include debug information */
    debug?: boolean;
    /** Maximum number of rules to evaluate */
    maxRules?: number;
    /** Whether to cache results */
    cache?: boolean;
    /** Custom rule filter */
    ruleFilter?: (rule: IScopeRule) => boolean;
}
/**
 * Result of scope evaluation
 */
export interface IScopeEvaluationResult {
    /** All entity IDs in scope */
    entityIds: Set<string>;
    /** Rules that contributed entities */
    appliedRules: IScopeRuleResult[];
    /** Rules that were skipped due to conditions */
    skippedRules?: IScopeRule[];
    /** Performance metrics */
    metrics?: {
        rulesEvaluated: number;
        totalTime: number;
        cacheHits?: number;
    };
}
```

### scope/scope-registry

```typescript
/**
 * @file Scope Registry
 * @description Manages scope rules and provides registration/lookup
 */
import { IScopeRule, IScopeContext } from './scope-rule.js';
/**
 * Registry for managing scope rules
 */
export declare class ScopeRegistry {
    private rules;
    private rulesByLocation;
    private rulesByAction;
    private globalRules;
    /**
     * Add a scope rule to the registry
     */
    addRule(rule: IScopeRule): void;
    /**
     * Remove a scope rule
     */
    removeRule(ruleId: string): boolean;
    /**
     * Get a rule by ID
     */
    getRule(ruleId: string): IScopeRule | undefined;
    /**
     * Get all rules
     */
    getAllRules(): IScopeRule[];
    /**
     * Get rules applicable to a context
     */
    getApplicableRules(context: IScopeContext): IScopeRule[];
    /**
     * Enable or disable a rule
     */
    setRuleEnabled(ruleId: string, enabled: boolean): boolean;
    /**
     * Clear all rules
     */
    clear(): void;
    /**
     * Get rules by source
     */
    getRulesBySource(source: string): IScopeRule[];
    /**
     * Get statistics about registered rules
     */
    getStats(): {
        totalRules: number;
        enabledRules: number;
        disabledRules: number;
        globalRules: number;
        locationSpecificRules: number;
        actionSpecificRules: number;
        rulesBySource: Map<string, number>;
    };
}
```

### scope/scope-evaluator

```typescript
/**
 * @file Rule-Based Scope Evaluator
 * @description Evaluates scope rules to determine which entities are "in scope"
 * for a given actor at a given location.
 *
 * Pipeline role: answers WorldModel.evaluateScope() — which entities an actor
 * may refer to. Entity names are not parser vocabulary (ADR-385, ADR-387 D4):
 * the noun matcher resolves them over the world. Stories can add/remove rules
 * via world.addScopeRule() / world.removeScopeRule().
 *
 * NOT the same as the parser's GrammarScopeResolver (grammar constraint
 * evaluation) or the stdlib's StandardScopeResolver (validation-phase entity
 * resolution with disambiguation).
 */
import { IScopeRule, IScopeContext, IScopeEvaluationOptions, IScopeEvaluationResult } from './scope-rule.js';
import { ScopeRegistry } from './scope-registry.js';
/**
 * Evaluates scope rules to determine what entities are in scope
 */
export declare class RuleScopeEvaluator {
    private registry;
    private cache;
    constructor(registry: ScopeRegistry);
    /**
     * Evaluate scope for a given context
     */
    evaluate(context: IScopeContext, options?: IScopeEvaluationOptions): IScopeEvaluationResult;
    /**
     * Evaluate a single rule
     */
    private evaluateRule;
    /**
     * Get entities in a location
     */
    private getEntitiesInLocation;
    /**
     * Generate cache key for a context
     */
    private getCacheKey;
    /**
     * Clear the cache
     */
    clearCache(): void;
    /**
     * Get standard scope (visible entities) for backward compatibility
     */
    getVisibleEntities(context: IScopeContext): string[];
    /**
     * Get touchable entities for backward compatibility.
     *
     * ADR-273 D4 (one-definition discipline): physical reachability is owned
     * by ReachabilityBehavior via WorldModel.getReachable — this delegates
     * rather than keeping a second live `touchable` definition ("touchable =
     * visible") beside the real one.
     */
    getTouchableEntities(context: IScopeContext): string[];
    /**
     * Check if a specific entity is in scope
     */
    isEntityInScope(entityId: string, context: IScopeContext): boolean;
    /**
     * Get scope with detailed rule information
     */
    getScopeWithDetails(context: IScopeContext): {
        entities: string[];
        ruleDetails: Map<string, {
            rule: IScopeRule;
            entities: string[];
            message?: string;
        }>;
    };
}
```

### events/types

```typescript
/**
 * Event types for the world-model event system
 *
 * Entity `on` handler types were removed in ISSUE-068.
 * For ADR-075 effect-returning story handlers, use StoryEventHandler
 * from @sharpee/event-processor.
 */
import type { ISemanticEvent } from '@sharpee/core';
/**
 * Game event that can be handled by the story
 */
export interface IGameEvent extends ISemanticEvent {
    type: string;
    data: Record<string, any>;
}
/**
 * Simple event handler that receives an event and optionally returns reaction events.
 *
 * Used by the engine's EventEmitter for story-level daemons and event listeners.
 */
export type SimpleEventHandler = (event: IGameEvent) => void | ISemanticEvent[];
```

### capabilities/types

```typescript
/**
 * Capability dispatch types (ADR-090)
 *
 * Types for entity-centric action dispatch where traits declare
 * which verbs/actions they respond to.
 */
/**
 * Result from capability behavior validation.
 * Mirrors stdlib's ValidationResult for consistency.
 */
export interface CapabilityValidationResult {
    /** Whether the behavior can execute */
    valid: boolean;
    /** Error code if validation failed (for message lookup) */
    error?: string;
    /** Additional context for error messages */
    params?: Record<string, any>;
    /** Data to pass to execute/report phases */
    data?: Record<string, any>;
}
/**
 * Effect returned by capability behaviors.
 * Simplified version - actual emit() is in event-processor.
 */
export interface CapabilityEffect {
    /** Event type (e.g., 'if.event.lowered', 'action.blocked') */
    type: string;
    /** Event payload */
    payload: Record<string, any>;
    /**
     * Attribution override: the entity this event is ABOUT, when it is not
     * the acting player. The re-mint sites (applyInterceptorReportResult /
     * applyInterceptorBlockedResult, and the engine's capability-dispatch
     * effectsToEvents) stamp the action context's entities onto every
     * effect — actor = the player — which misattributes NPC-originated
     * events (character-model author events flattened through this
     * envelope lost their `entities.actor` before this field existed).
     * When set, the re-minted event's `entities.actor` is this id; the
     * context's target/location stamps are preserved.
     */
    actor?: string;
}
/**
 * Helper to create effects (mirrors event-processor's emit)
 */
export declare function createEffect(type: string, payload: Record<string, any>, actor?: string): CapabilityEffect;
```

### capabilities/capability-behavior

```typescript
/**
 * Capability Behavior interface (ADR-090)
 *
 * Standard interface for behaviors that handle capability dispatch.
 * Follows the same 4-phase pattern as stdlib actions for consistency.
 */
import { IFEntity } from '../entities/index.js';
import { WorldModel } from '../world/index.js';
import { CapabilityValidationResult, CapabilityEffect } from './types.js';
/**
 * Shared data object for passing data between behavior phases.
 * Mirrors ActionContext.sharedData pattern from stdlib.
 */
export type CapabilitySharedData = Record<string, any>;
/**
 * Standard interface for capability behaviors.
 *
 * Behaviors implement this interface to handle specific capabilities
 * (action IDs) declared by traits. When a trait declares a capability,
 * a corresponding behavior must be registered to handle it.
 *
 * The 4-phase pattern mirrors stdlib actions:
 * 1. validate - Check if the action can be performed
 * 2. execute - Perform mutations (no events)
 * 3. report - Generate success events
 * 4. blocked - Generate failure events
 *
 * @example
 * ```typescript
 * const BasketLoweringBehavior: CapabilityBehavior = {
 *   validate(entity, world, actorId, sharedData) {
 *     const trait = entity.get(BasketElevatorTrait);
 *     if (trait.position === 'bottom') {
 *       return { valid: false, error: 'dungeo.basket.already_down' };
 *     }
 *     return { valid: true };
 *   },
 *
 *   execute(entity, world, actorId, sharedData) {
 *     const trait = entity.get(BasketElevatorTrait);
 *     trait.position = 'bottom';
 *     world.moveEntity(entity.id, trait.bottomRoomId);
 *     sharedData.playerTransported = true; // Pass data to report()
 *   },
 *
 *   report(entity, world, actorId, sharedData) {
 *     const transported = sharedData.playerTransported;
 *     return [createEffect('if.event.lowered', { target: entity.id })];
 *   },
 *
 *   blocked(entity, world, actorId, error, sharedData) {
 *     return [createEffect('if.event.lower_blocked', { messageId: error })];
 *   }
 * };
 * ```
 */
export interface CapabilityBehavior {
    /**
     * Phase 1: Validate whether the action can be performed.
     *
     * Check preconditions, state, and constraints. Return validation
     * result with error code if action cannot proceed.
     *
     * @param entity - The entity being acted upon
     * @param world - The world model for querying state
     * @param actorId - ID of the actor performing the action
     * @param sharedData - Mutable object for passing data between phases
     * @returns Validation result with optional error info
     */
    validate(entity: IFEntity, world: WorldModel, actorId: string, sharedData: CapabilitySharedData): CapabilityValidationResult;
    /**
     * Phase 2: Execute mutations.
     *
     * Perform all state changes. Do NOT emit events here - that's
     * the report phase's job. This separation enables clean rollback
     * and consistent event generation.
     *
     * @param entity - The entity being acted upon
     * @param world - The world model for mutations
     * @param actorId - ID of the actor performing the action
     * @param sharedData - Mutable object for passing data between phases
     */
    execute(entity: IFEntity, world: WorldModel, actorId: string, sharedData: CapabilitySharedData): void;
    /**
     * Phase 3: Report success.
     *
     * Generate effects describing what happened. Called after
     * execute() succeeds. Return events with appropriate message IDs.
     *
     * @param entity - The entity that was acted upon
     * @param world - The world model (post-mutation state)
     * @param actorId - ID of the actor who performed the action
     * @param sharedData - Mutable object for passing data between phases
     * @returns Array of effects to emit
     */
    report(entity: IFEntity, world: WorldModel, actorId: string, sharedData: CapabilitySharedData): CapabilityEffect[];
    /**
     * Phase 4: Report failure.
     *
     * Generate effects for when validation fails. Called instead
     * of execute()/report() when validate() returns invalid.
     *
     * @param entity - The entity that couldn't be acted upon
     * @param world - The world model
     * @param actorId - ID of the actor who attempted the action
     * @param error - Error code from validation result
     * @param sharedData - Mutable object for passing data between phases
     * @returns Array of effects to emit
     */
    blocked(entity: IFEntity, world: WorldModel, actorId: string, error: string, sharedData: CapabilitySharedData): CapabilityEffect[];
}
```

### capabilities/capability-binding

```typescript
/**
 * Capability binding types (ADR-090, ADR-207).
 *
 * A binding associates a trait type + capability (action ID) with a behavior
 * definition. Per ADR-207, a binding is per-game state: it is scoped to one
 * running `WorldModel` instance, not process-global. The behavior definition
 * it points at stays a shareable, stateless strategy (ADR-090); only the
 * *binding* (which behavior a given world has wired up for a given
 * trait+capability) is per-world.
 *
 * Public interface: `TraitBehaviorBinding`, `BehaviorRegistrationOptions`.
 * Owner: world-model (capability dispatch storage, ADR-090/ADR-207).
 */
import { ITrait } from '../traits/trait.js';
import type { CapabilityBehavior } from './capability-behavior.js';
import type { CapabilityResolution, CapabilityMode } from './capability-defaults.js';
/**
 * Options for registering a capability behavior on a `WorldModel`.
 */
export interface BehaviorRegistrationOptions<T extends ITrait = ITrait> {
    /** Priority for resolution (higher = checked first). Default: 0 */
    priority?: number;
    /** Override global resolution strategy for this binding */
    resolution?: CapabilityResolution;
    /** Override global mode for this binding */
    mode?: CapabilityMode;
    /** Optional runtime validation */
    validateBinding?: (trait: T) => boolean;
}
/**
 * Binding between a trait type, capability, and behavior — scoped to one
 * running game (owned by the `WorldModel` instance that registered it,
 * ADR-207). Two `WorldModel` instances may legitimately bind the same
 * `(traitType, capability)` key to different behaviors.
 */
export interface TraitBehaviorBinding<T extends ITrait = ITrait> {
    /** Trait type identifier */
    traitType: string;
    /** Action ID (capability) this binding handles */
    capability: string;
    /** The behavior that handles this trait+capability */
    behavior: CapabilityBehavior;
    /** Priority for resolution (higher = checked first) */
    priority: number;
    /** Override resolution strategy (undefined = use global default) */
    resolution?: CapabilityResolution;
    /** Override mode (undefined = use global default) */
    mode?: CapabilityMode;
    /** Optional runtime validation */
    validateBinding?: (trait: T) => boolean;
}
/**
 * Generate the binding-map key for a trait+capability combination.
 * Shared by `WorldModel`'s registration/lookup methods so the key format
 * stays in one place.
 */
export declare function capabilityBindingKey(traitType: string, capability: string): string;
```

### capabilities/capability-defaults

```typescript
/**
 * Capability Defaults (ADR-090 Extension)
 *
 * Global configuration for how capabilities are resolved when multiple
 * entities claim the same capability. Stories can override per-registration.
 */
/**
 * Resolution strategy when multiple entities claim the same capability.
 */
export type CapabilityResolution = 'first-wins' | 'any-blocks' | 'all-must-pass' | 'highest-priority';
/**
 * How the capability validation result affects the action.
 */
export type CapabilityMode = 'blocking' | 'advisory' | 'chain';
/**
 * Configuration for a capability.
 */
export interface CapabilityConfig {
    /** How to resolve multiple entities claiming this capability */
    resolution: CapabilityResolution;
    /** How validation result affects the action */
    mode: CapabilityMode;
}
/**
 * Define default configuration for a capability.
 *
 * Called during platform or story initialization to set how a capability
 * should behave when multiple entities claim it.
 *
 * @param capabilityId - The capability ID (e.g., 'if.scope.visible', 'if.action.taking')
 * @param config - Partial config, missing values use defaults
 *
 * @example
 * ```typescript
 * // Visibility should block if ANY entity says it's hidden
 * defineCapabilityDefaults('if.scope.visible', {
 *   resolution: 'any-blocks',
 *   mode: 'blocking'
 * });
 * ```
 */
export declare function defineCapabilityDefaults(capabilityId: string, config: Partial<CapabilityConfig>): void;
/**
 * Get configuration for a capability.
 *
 * Returns the registered config or defaults if not registered.
 *
 * @param capabilityId - The capability ID
 * @returns The capability configuration
 */
export declare function getCapabilityConfig(capabilityId: string): CapabilityConfig;
/**
 * Check if a capability has explicit defaults defined.
 *
 * @param capabilityId - The capability ID
 * @returns true if defaults have been defined
 */
export declare function hasCapabilityDefaults(capabilityId: string): boolean;
/**
 * Clear all capability defaults (for testing).
 */
export declare function clearCapabilityDefaults(): void;
/**
 * Get all defined capability defaults (for debugging/introspection).
 */
export declare function getAllCapabilityDefaults(): Map<string, CapabilityConfig>;
```

### capabilities/capability-helpers

```typescript
/**
 * Capability Helpers (ADR-090)
 *
 * Helper functions for working with trait capabilities.
 * Used by capability-dispatch actions to find and check capabilities.
 */
import { ITrait } from '../traits/trait.js';
import { IFEntity } from '../entities/index.js';
/**
 * Find a trait on the entity that declares the given capability.
 *
 * Entity resolution (which entity "lower X" refers to) is handled
 * by the parser using scope math. Once resolved to a specific entity,
 * this function finds the trait that handles the action.
 *
 * @param entity - The entity to search
 * @param actionId - The action ID (capability) to find
 * @returns The trait that claims the capability, or undefined
 *
 * @example
 * ```typescript
 * const trait = findTraitWithCapability(basket, 'if.action.lowering');
 * if (trait) {
 *   const behavior = getBehaviorForCapability(trait, 'if.action.lowering');
 *   // ... dispatch to behavior
 * }
 * ```
 */
export declare function findTraitWithCapability(entity: IFEntity, actionId: string): ITrait | undefined;
/**
 * Check if an entity has any trait claiming a capability.
 *
 * @param entity - The entity to check
 * @param actionId - The action ID (capability) to check for
 * @returns True if entity has a trait with this capability
 *
 * @example
 * ```typescript
 * if (hasCapability(entity, 'if.action.lowering')) {
 *   // Entity can be lowered
 * }
 * ```
 */
export declare function hasCapability(entity: IFEntity, actionId: string): boolean;
/**
 * Get all capabilities declared by an entity's traits.
 *
 * @param entity - The entity to inspect
 * @returns Array of action IDs the entity can handle
 */
export declare function getEntityCapabilities(entity: IFEntity): string[];
/**
 * Type guard to check if a trait has a specific capability.
 *
 * @param trait - The trait to check
 * @param actionId - The action ID to check for
 * @param traitType - Optional: specific trait class to narrow to
 * @returns True if trait has the capability (and is of specified type)
 *
 * @example
 * ```typescript
 * if (traitHasCapability(trait, 'if.action.lowering', BasketElevatorTrait)) {
 *   // trait is narrowed to BasketElevatorTrait
 *   console.log(trait.position);
 * }
 * ```
 */
export declare function traitHasCapability<T extends ITrait>(trait: ITrait, actionId: string, traitType?: new (...args: any[]) => T): trait is T;
/**
 * Find all traits on an entity that have capabilities.
 *
 * @param entity - The entity to inspect
 * @returns Array of traits that declare at least one capability
 */
export declare function getCapableTraits(entity: IFEntity): ITrait[];
```

### capabilities/entity-builder

```typescript
/**
 * Type-Safe Entity Builder (ADR-090)
 *
 * Builder pattern for creating entities with compile-time capability
 * conflict detection. When two traits claim the same capability,
 * TypeScript will error (and runtime will throw as backup).
 */
import { IFEntity } from '../entities/index.js';
import { ITrait } from '../traits/trait.js';
/**
 * Type-safe entity builder that tracks claimed capabilities.
 *
 * Provides runtime checks for capability conflicts. TypeScript's
 * type system can catch conflicts at compile time when traits
 * declare capabilities with `as const`.
 *
 * @example
 * ```typescript
 * const basket = new EntityBuilder(entity)
 *   .add(new IdentityTrait({ name: 'basket' }))
 *   .add(new ContainerTrait())
 *   .add(new BasketElevatorTrait({ ... }))  // claims: lowering, raising
 *   .build();
 *
 * // Runtime error - duplicate capability:
 * const bad = new EntityBuilder(entity)
 *   .add(new BasketElevatorTrait({ ... }))  // claims: lowering
 *   .add(new MirrorPoleTrait({ ... }))      // also claims: lowering
 *   .build();  // throws!
 * ```
 */
export declare class EntityBuilder {
    private entity;
    private claimedCaps;
    constructor(entity: IFEntity);
    /**
     * Add a trait to the entity.
     *
     * Checks for capability conflicts at runtime. If two traits
     * claim the same capability, throws an error.
     *
     * @param trait - The trait to add
     * @returns This builder for chaining
     * @throws Error if capability conflict detected
     */
    add<T extends ITrait>(trait: T): this;
    /**
     * Build and return the entity.
     */
    build(): IFEntity;
    /**
     * Get all capabilities claimed so far.
     */
    getClaimedCapabilities(): string[];
    /**
     * Find which trait claimed a capability.
     */
    private findTraitWithCapability;
}
/**
 * Create an entity builder for type-safe trait composition.
 *
 * This is a convenience function that wraps an existing entity
 * in a builder. Use when you want capability conflict checking.
 *
 * @param entity - The entity to wrap
 * @returns A new EntityBuilder
 *
 * @example
 * ```typescript
 * const basket = buildEntity(world.createEntity('basket', EntityType.CONTAINER))
 *   .add(new IdentityTrait({ name: 'rusty iron basket' }))
 *   .add(new ContainerTrait({ capacity: { maxItems: 10 } }))
 *   .add(new BasketElevatorTrait({ ... }))
 *   .build();
 * ```
 */
export declare function buildEntity(entity: IFEntity): EntityBuilder;
```

### capabilities/action-interceptor

```typescript
/**
 * Action Interceptor interface (ADR-118)
 *
 * Interceptors allow entities to hook into stdlib action phases
 * without replacing standard logic. This is the "Before/After" pattern
 * from Inform 6/7, complementing the full delegation pattern in
 * capability behaviors.
 *
 * Key difference from CapabilityBehavior:
 * - CapabilityBehavior: Full delegation, trait owns ALL logic (LOWER, RAISE)
 * - ActionInterceptor: Hooks into phases, action owns core logic (ENTER, PUT)
 */
import { type ISemanticEvent, type RandomService } from '@sharpee/core';
import { IFEntity } from '../entities/index.js';
import { WorldModel } from '../world/index.js';
import { CapabilityEffect } from './types.js';
/**
 * Shared data object for passing data between interceptor phases.
 * Mirrors CapabilitySharedData pattern from capability-behavior.ts.
 *
 * Interceptors can store data here during earlier phases (e.g., postValidate)
 * and access it in later phases (e.g., postExecute, postReport).
 */
export type InterceptorSharedData = Record<string, unknown>;
/**
 * Result from interceptor validation hooks.
 * Returning null means "continue with standard logic".
 * Returning a result blocks or modifies the action.
 */
export interface InterceptorResult {
    /** Whether the action can proceed */
    valid: boolean;
    /** Error code if validation failed (for message lookup) */
    error?: string;
    /** Additional context for error messages */
    params?: Record<string, unknown>;
}
/**
 * Result returned by `ActionInterceptor.postReport` (ISSUE-074).
 *
 * Distinguishes two semantically different intents that the old
 * entity-`on` system collapsed onto a single `Effect[]` shape:
 *
 * 1. `override` — replace the primary domain event's `messageId`
 *    (and optional params). Use when the interceptor's narration
 *    *substitutes* for the action's standard message. Example: rug push
 *    reveals the trap door — the rug-reveal text replaces the generic
 *    "you give the rug a push" line.
 *
 * 2. `emit` — additional events to render alongside the action's
 *    standard ones. Use for side-channel narration (multi-line
 *    consequences) or events that are not message overrides.
 *
 * Both fields are optional and independent. Return `{}` (or simply
 * an empty object literal) when the interceptor has nothing to do.
 *
 * Mirrors the override semantic that `event-processor.invokeEntityHandlers()`
 * applies to single `game.message` reactions from story-level handlers
 * (ADR-106), making the same intent explicit at the interceptor contract.
 *
 * @see applyInterceptorReportResult
 */
export interface InterceptorReportResult {
    /** Override the primary domain event's messageId (and optional params/text).
     *
     *  - `messageId`: replaces the primary event's `data.messageId`.
     *  - `params` (optional): replaces the primary event's `data.params`.
     *  - `text` (optional): replaces the primary event's `data.text`. Used
     *    when the interceptor has a pre-rendered string and wants the
     *    text-service to fall back to it if `messageId` doesn't resolve
     *    to a language template (mirrors the inline-text fallback in
     *    `event-processor.ts`'s entity-handler override path).
     *
     *  When multiple interceptors return `override` for one action, the
     *  first in consultation order wins and later overrides are dropped
     *  (GH #340) — slots consult before the actor, so a target's own clause
     *  outranks an actor bare-head. The former hard error mirrored ADR-106's
     *  "multiple game.message reactions" rule but punished two individually
     *  legal declarations. */
    override?: {
        messageId: string;
        params?: Record<string, unknown>;
        text?: string;
    };
    /** Emit additional events alongside the action's standard events. */
    emit?: CapabilityEffect[];
}
/**
 * Result returned by `ActionInterceptor.onBlocked` (ADR-228, D2).
 *
 * Structurally symmetric with `InterceptorReportResult` so the whole
 * interceptor API is teachable as one pattern:
 *
 * 1. `override` — swap the standard blocked event's `messageId` (and
 *    optional params/text). The blocked event's **type survives intact**
 *    (`if.event.take_blocked` etc.), so tests and state machines keyed on
 *    blocked events keep working while the interceptor controls the
 *    refusal's presentation.
 *
 * 2. `emit` — additional effects appended after the standard blocked
 *    event (side-channel narration, death events, etc.).
 *
 * Returning `null` or `{}` means standard blocked handling.
 *
 * The bare `CapabilityEffect[]` form (replace-the-event, with `[]`
 * silently suppressing it) is retired: the standard blocked event is the
 * machine-readable record of the refusal and can no longer be eaten.
 * Note the primary custom-refusal path is unchanged and does not go
 * through onBlocked at all: a pre/postValidate hook returning
 * `{valid: false, error: customMessageId}` renders that message on the
 * blocked event (the white-hot-axe pattern).
 *
 * @see applyInterceptorBlockedResult
 */
export interface InterceptorBlockedResult {
    /** Override the standard blocked event's messageId (and optional params/text).
     *  The event type is preserved. */
    override?: {
        messageId: string;
        params?: Record<string, unknown>;
        text?: string;
    };
    /** Emit additional effects after the standard blocked event. */
    emit?: CapabilityEffect[];
}
/**
 * Minimal context shape required by `applyInterceptorReportResult`.
 *
 * Real action contexts (both the engine's closure-based factory and
 * stdlib's class-based `InternalActionContext`) satisfy this structurally
 * by exposing `event(type, data)`. Passing the *context object* — rather
 * than an unbound `context.event` callback — preserves `this` for the
 * class-based implementation, which would otherwise crash inside
 * `createEventInternal`. Callers cannot forget to bind because there is
 * nothing to bind.
 */
export interface InterceptorEventContext {
    event(type: string, data: Record<string, any>): ISemanticEvent;
}
/**
 * Apply an interceptor's `postReport` result to an action's emitted events.
 *
 * - If `result.override` is set, copies `messageId` (and optional `params`/`text`)
 *   onto the data of the event whose type matches `primaryEventType`.
 * - If `result.emit` is set, converts each effect to an `ISemanticEvent`
 *   via `context.event(...)` and appends to `events`.
 *
 * The action's `report()` phase is responsible for calling this helper
 * with the events array it has built so far, the event type that
 * carries the standard message (e.g. `'if.event.pushed'`), and the
 * action context whose `event(...)` method produces events with proper
 * entity bindings.
 *
 * @param events - The action's events array; mutated in place.
 * @param primaryEventType - The event type whose `messageId` an `override`
 *                           should replace (e.g. `'if.event.pushed'`).
 * @param result - The value returned from `interceptor.postReport`.
 * @param context - The action context (any object exposing
 *                  `event(type, data)`).
 * @param options - `searchFrom`: index in `events` from which override
 *                  targeting searches (default 0). Per-item applications
 *                  in multi-object commands (ADR-228 D4) pass the index
 *                  where the item's report began so the override lands on
 *                  that item's event, not an earlier item's.
 *
 * @example
 * ```typescript
 * // In the pushing action's report() phase, after pushing the standard
 * // if.event.pushed onto events:
 * if (interceptor?.postReport) {
 *   const result = interceptor.postReport(target, world, actorId, interceptorData);
 *   applyInterceptorReportResult(events, 'if.event.pushed', result, context);
 * }
 * ```
 */
export declare function applyInterceptorReportResult(events: ISemanticEvent[], primaryEventType: string, result: InterceptorReportResult, context: InterceptorEventContext, options?: {
    searchFrom?: number;
}): void;
/**
 * Apply an interceptor's `onBlocked` result to an action's blocked events.
 *
 * - If `result.override` is set, copies `messageId` (and optional `params`/`text`)
 *   onto the data of the event whose type matches `blockedEventType`. The
 *   event itself — the machine-readable record of the refusal — survives.
 * - If `result.emit` is set, converts each effect to an `ISemanticEvent`
 *   via `context.event(...)` and appends to `events`.
 *
 * The action's `blocked()` phase calls this helper with the events array
 * it has built (containing the standard blocked event), the blocked event
 * type (e.g. `'if.event.take_blocked'`), and the action context.
 *
 * @param events - The action's blocked events array; mutated in place.
 * @param blockedEventType - The event type whose `messageId` an `override`
 *                           should replace (e.g. `'if.event.take_blocked'`).
 * @param result - The value returned from `interceptor.onBlocked`.
 * @param context - The action context (any object exposing
 *                  `event(type, data)`).
 * @param options - `searchFrom`: index in `events` from which override
 *                  targeting searches (default 0). See
 *                  `applyInterceptorReportResult` for the ADR-228 D4
 *                  per-item rationale.
 */
export declare function applyInterceptorBlockedResult(events: ISemanticEvent[], blockedEventType: string, result: InterceptorBlockedResult, context: InterceptorEventContext, options?: {
    searchFrom?: number;
}): void;
/**
 * Action interceptor interface.
 *
 * Interceptors hook into stdlib action phases to customize behavior
 * without reimplementing standard logic. All hooks are optional.
 *
 * Phase order:
 * 1. preValidate - Before standard validation
 * 2. (standard validation runs)
 * 3. postValidate - After standard validation passes
 * 4. (standard execute runs)
 * 5. postExecute - After standard execution
 * 6. (standard report runs)
 * 7. postReport - Additional effects after standard report
 *
 * If validation fails at any point:
 * - onBlocked - Called instead of execute/report phases
 *
 * @example
 * ```typescript
 * // Boat puncture interceptor - checks for sharp objects when entering
 * const InflatableEnteringInterceptor: ActionInterceptor = {
 *   postValidate(entity, world, actorId, sharedData) {
 *     const inventory = world.getContents(actorId);
 *     const sharpObject = inventory.find(item => item.puncturesBoat);
 *     if (sharpObject) {
 *       sharedData.willPuncture = true;
 *       sharedData.punctureItem = sharpObject.name;
 *     }
 *     return null; // Allow entering to proceed
 *   },
 *
 *   postExecute(entity, world, actorId, sharedData) {
 *     if (!sharedData.willPuncture) return;
 *     // Deflate the boat, eject player
 *     const trait = entity.get(InflatableTrait);
 *     trait.isInflated = false;
 *     world.moveEntity(actorId, world.getLocation(entity.id));
 *   },
 *
 *   postReport(entity, world, actorId, sharedData) {
 *     if (!sharedData.willPuncture) return [];
 *     return [createEffect('dungeo.boat.punctured', { item: sharedData.punctureItem })];
 *   }
 * };
 * ```
 *
 * Randomness (ADR-293): every hook receives the session's `RandomService` as
 * its trailing parameter. Interceptors that draw MUST use it with a declared
 * `ChoicePoint` — never construct their own stream (D6) and never
 * `Math.random()`. The parameter is optional only so bare test harnesses can
 * omit it; the stdlib lifecycle engine always passes it.
 */
export interface ActionInterceptor {
    /**
     * Called BEFORE standard validation.
     *
     * Use this to block actions early based on entity-specific conditions.
     * Return an InterceptorResult to block the action.
     * Return null to continue with standard validation.
     *
     * @example
     * // Troll blocks entering the Troll Room
     * preValidate(entity, world, actorId, sharedData) {
     *   if (trollIsAlive(world)) {
     *     return { valid: false, error: 'dungeo.troll.blocks_path' };
     *   }
     *   return null;
     * }
     */
    preValidate?(entity: IFEntity, world: WorldModel, actorId: string, sharedData: InterceptorSharedData, random?: RandomService): InterceptorResult | null;
    /**
     * Called AFTER standard validation passes.
     *
     * Use this to add entity-specific conditions that should block
     * an otherwise valid action, or to set up data for postExecute.
     * Return an InterceptorResult to block the action.
     * Return null to continue with execution.
     *
     * @example
     * // Check if player is carrying something that will puncture the boat
     * postValidate(entity, world, actorId, sharedData) {
     *   const sharp = findSharpObject(world, actorId);
     *   if (sharp) {
     *     sharedData.willPuncture = true;
     *     sharedData.punctureItem = sharp.name;
     *   }
     *   return null; // Still allow entering
     * }
     */
    postValidate?(entity: IFEntity, world: WorldModel, actorId: string, sharedData: InterceptorSharedData, random?: RandomService): InterceptorResult | null;
    /**
     * Called AFTER standard execution completes.
     *
     * Use this to perform additional mutations based on the action.
     * Cannot prevent the action (use postValidate for that).
     * Access data stored in sharedData during validation phases.
     *
     * @example
     * // Glacier melts when torch is thrown at it
     * postExecute(entity, world, actorId, sharedData) {
     *   if (!sharedData.willMelt) return;
     *   meltGlacier(world, entity.id);
     *   openPassage(world, 'glacier-passage');
     * }
     */
    postExecute?(entity: IFEntity, world: WorldModel, actorId: string, sharedData: InterceptorSharedData, random?: RandomService): void;
    /**
     * Called AFTER standard report.
     *
     * Return an `InterceptorReportResult` that declares either:
     * - `override`: replace the primary domain event's `messageId` (so the
     *   interceptor's narration *substitutes* for the standard message), or
     * - `emit`: additional events to render alongside the standard ones, or
     * - both, or neither (return `{}` for no-op).
     *
     * Use `override` when the interceptor's message should *replace* the
     * action's default text. Use `emit` for side-channel narration or
     * non-message events.
     *
     * The action's `report()` phase applies the result via
     * `applyInterceptorReportResult` (see helper below).
     *
     * @example
     * // Override: rug push reveals trap door — the rug-reveal text
     * // replaces the generic "you give the rug a push" message.
     * postReport(entity, world, actorId, sharedData) {
     *   if (!sharedData.rugRevealed) return {};
     *   return { override: { messageId: 'dungeo.rug.moved.reveal_trapdoor' } };
     * }
     *
     * @example
     * // Emit: ghost ritual narrates two consecutive lines.
     * postReport(entity, world, actorId, sharedData) {
     *   if (!sharedData.ritualCompleted) return {};
     *   return {
     *     emit: [
     *       createEffect('game.message', { messageId: 'dungeo.ghost.appears' }),
     *       createEffect('game.message', { messageId: 'dungeo.ghost.canvas_spawns' })
     *     ]
     *   };
     * }
     */
    postReport?(entity: IFEntity, world: WorldModel, actorId: string, sharedData: InterceptorSharedData, random?: RandomService): InterceptorReportResult;
    /**
     * Called when action is blocked (validation failed).
     *
     * Return an `InterceptorBlockedResult` (ADR-228, D2) that declares either:
     * - `override`: swap the standard blocked event's `messageId` — the event
     *   type survives as the machine-readable record of the refusal, or
     * - `emit`: additional effects appended after the standard blocked event
     *   (side-channel narration, death events), or
     * - both, or `null`/`{}` for standard blocked handling.
     *
     * The action's `blocked()` phase applies the result via
     * `applyInterceptorBlockedResult`.
     *
     * @example
     * // Override: richer refusal presentation, record event intact
     * onBlocked(entity, world, actorId, error, sharedData) {
     *   if (error === 'dungeo.troll.blocks_path') {
     *     return { override: { messageId: 'dungeo.troll.snarls' } };
     *   }
     *   return null; // Use standard blocked handling
     * }
     *
     * @example
     * // Emit: refusal has side effects (poison death on blocked take)
     * onBlocked(entity, world, actorId, error, sharedData) {
     *   if (!sharedData.poisonDeath) return null;
     *   killPlayer(world, world.playerCharacter, { cause: 'poison', terminal: true });
     *   return { emit: [createEffect(PLAYER_DIED_EVENT, { cause: 'poison', terminal: true })] };
     * }
     */
    onBlocked?(entity: IFEntity, world: WorldModel, actorId: string, error: string, sharedData: InterceptorSharedData, random?: RandomService): InterceptorBlockedResult | null;
    /**
     * Whether this interceptor implements the action for this entity
     * (ADR-371 D1a). An implementation-dispatching action (turning, cutting,
     * lowering, …) counts an interceptor as the entity's implementation only
     * when this answers true. One interceptor registered on a shared marker
     * trait can serve many entities and implement the action for only some;
     * absent means it implements the action for every entity that carries it.
     *
     * @param entity - The entity the action targets
     * @returns true when this interceptor owns the action's outcome for it
     */
    claims?(entity: IFEntity): boolean;
}
```

### capabilities/interceptor-binding

```typescript
/**
 * Interceptor binding types (ADR-118, ADR-208).
 *
 * A binding associates a trait type + action ID with an interceptor
 * definition. Per ADR-208, a binding is per-game state: it is scoped to one
 * running `WorldModel` instance, not process-global. The interceptor
 * definition it points at stays a shareable, stateless hook object
 * (ADR-118); only the *binding* (which interceptor a given world has wired
 * up for a given trait+action) is per-world.
 *
 * Public interface: `TraitInterceptorBinding`, `InterceptorRegistrationOptions`,
 * `InterceptorLookupResult`.
 * Owner: world-model (action-interceptor storage, ADR-118/ADR-208).
 */
import { ITrait } from '../traits/trait.js';
import type { ActionInterceptor } from './action-interceptor.js';
/**
 * Options for registering an action interceptor on a `WorldModel`.
 */
export interface InterceptorRegistrationOptions {
    /** Priority for resolution (higher = checked first). Default: 0 */
    priority?: number;
}
/**
 * Binding between a trait type, action, and interceptor — scoped to one
 * running game (owned by the `WorldModel` instance that registered it,
 * ADR-208). Two `WorldModel` instances may legitimately bind the same
 * `(traitType, actionId)` key to different interceptors.
 */
export interface TraitInterceptorBinding {
    /** Trait type identifier */
    traitType: string;
    /** Action ID this interceptor handles */
    actionId: string;
    /** The interceptor that handles this trait+action */
    interceptor: ActionInterceptor;
    /** Priority for resolution (higher = checked first) */
    priority: number;
}
/**
 * Result from looking up an interceptor for an entity+action.
 */
export interface InterceptorLookupResult {
    /** The interceptor */
    interceptor: ActionInterceptor;
    /** The trait that declared this interceptor */
    trait: ITrait;
    /** The binding metadata */
    binding: TraitInterceptorBinding;
}
/**
 * Generate the binding-map key for a trait+action combination.
 * Shared by `WorldModel`'s registration/lookup methods so the key format
 * stays in one place.
 */
export declare function interceptorBindingKey(traitType: string, actionId: string): string;
```

### capabilities/exit-resolver-binding

```typescript
/**
 * Exit-resolver binding types (ADR-295 computed exits).
 *
 * An exit resolver is the traversal-time half of a computed exit: the
 * declaration (which directions exist, with what candidate destinations)
 * is serialized trait data (`IComputedExitDeclaration`, traits/room/), while
 * the resolver is code bound per-world through this registry. Same ownership
 * model as capability behaviors (ADR-207) and action interceptors (ADR-208):
 * scoped to one running `WorldModel`, idempotent last-wins, never
 * serialized — registrars re-register on every story load.
 *
 * Public interface: `ExitResolver`, `ExitResolution`, `ExitResolverContext`.
 * Owner: world-model (computed-exit storage, ADR-295 D4).
 */
import type { ISemanticEvent, EntityId, RandomService } from '@sharpee/core';
import type { IFEntity } from '../entities/if-entity.js';
import type { ITrait } from '../traits/trait.js';
import type { WorldModel } from '../world/WorldModel.js';
import type { ExitKey } from '../constants/directions.js';
import type { IExitInfo } from '../traits/room/roomTrait.js';
/**
 * Context handed to an exit resolver at traversal time (ADR-295 D4).
 *
 * The `RandomService` is injected by the caller (the going action's
 * `context.random`); world-model never constructs randomness (ADR-293 D6).
 */
export interface ExitResolverContext {
    /** The live world the traversal is happening in. */
    world: WorldModel;
    /** The actor performing the traversal. */
    actorId: EntityId;
    /** The session random service — resolvers draw on their named points. */
    random: RandomService;
}
/**
 * A resolver's answer for one traversal (ADR-295 D4 — the CEXIT-shaped union).
 *
 * - `kind: 'exit'` — traverse to `destination`; optional narration `events`
 *   (messageId-bearing, forwarded verbatim by the going action ahead of the
 *   arrival description).
 * - `kind: 'blocked'` — the traversal does not happen; scoped to conditions
 *   knowable only at resolution time. Pure, pre-known blocking belongs on
 *   the existing blocked-exit surfaces instead.
 * - `undefined` — defer to static topology.
 */
export type ExitResolution = {
    kind: 'exit';
    destination: string;
    via?: string;
    events?: ISemanticEvent[];
} | {
    kind: 'blocked';
    messageId: string;
    params?: Record<string, unknown>;
} | undefined;
/**
 * Traversal-time destination resolution for a computed exit (ADR-295 D4).
 *
 * Called exactly once per traversal by `RoomBehavior.resolveExit`. May draw
 * on `ctx.random`; a `kind: 'exit'` destination is expected to come from the
 * declaring trait's candidate set (off-candidate returns are warned and
 * honored, D3).
 *
 * @param room - The room being exited
 * @param trait - The declaring trait instance (its data parameterizes the resolver)
 * @param direction - The direction of travel
 * @param staticExit - The static exit for this direction, if any
 * @param ctx - Live world, actor, and injected random service
 * @returns The resolution, or `undefined` to defer to static topology
 */
export type ExitResolver = (room: IFEntity, trait: ITrait, direction: ExitKey, staticExit: IExitInfo | null, ctx: ExitResolverContext) => ExitResolution;
```

### capabilities/dialogue-selector-binding

```typescript
/**
 * Dialogue-selector binding types (ADR-310 D15; contracts.md §5).
 *
 * The dialogue selector is the conversation half of the character model's
 * stdlib integration: ASK/TELL/SAY/TALK TO consult the world's registered
 * selector when the addressed NPC carries a `CharacterModelTrait`, and a
 * `undefined` result falls through to the action's default behavior
 * (ADR-310 D7: no model, no change). Same ownership model as capability
 * behaviors (ADR-207), action interceptors (ADR-208), and exit resolvers
 * (ADR-295): scoped to one running `WorldModel`, idempotent last-wins,
 * never serialized — registrars re-register on every story load.
 *
 * Every signature here is platform-internal (contracts.md §7) — NOT
 * author-facing compatibility surface; revisable at refactor cost.
 *
 * Public interface: `DialogueSelector`, `DialogueSelectorRegistration`,
 *   `ConversationIntent`, `DialogueSelectionContext`,
 *   `DialogueSelectionResult`, `SceneDirective`.
 * Owner: world-model (per-world wiring surface).
 */
import type { EntityId, ISemanticEvent } from '@sharpee/core';
import type { IFEntity } from '../entities/if-entity.js';
import type { WorldModel } from '../world/WorldModel.js';
import type { ConversationSceneState, ExchangeState, SceneBoundaryKind } from '../traits/character-model/conversation-scene.js';
import type { SceneWireEvent, SceneOpeningUtterance } from './scene-wire.js';
/**
 * What the player is doing conversationally (the four D15 verbs).
 * `text` is the raw topic/speech text (ADR-231 D4's first-class topic);
 * `topicEntityId` is set when that text quietly resolved to an in-scope
 * entity.
 */
export interface ConversationIntent {
    type: 'ask' | 'tell' | 'say' | 'talk-to';
    text?: string;
    topicEntityId?: EntityId;
}
/**
 * Context handed to the selector at consultation time. Deliberately
 * turn-less: the turn counter is engine state the actions cannot reach;
 * a selector needing it closes over its own turn source at wiring time
 * (the character subsystem's existing `getTurn` idiom).
 */
export interface DialogueSelectionContext {
    /** The live world the conversation is happening in. */
    world: WorldModel;
    /** The conversing actor (the player). */
    speakerId: EntityId;
    /**
     * The scene the addressed NPC is in, if any (ADR-320 D4; adr-320
     * contracts.md §4). An exchange-aware selector reads the open exchange
     * off it for the overlay-before-table rule (ADR-310 D16 innermost-wins).
     * Absent until the Phase 6 dispatch integration wires it — existing
     * registrants and the zero-registrant default are unaffected.
     */
    scene?: ConversationSceneState;
}
/**
 * A scene lifecycle change the selection asks the scene runtime to
 * perform (ADR-320 D4; adr-320 contracts.md §4). The directive shape
 * keeps the selector pure (the arbiter discipline: it computes, the
 * runtime mutates) — a selector never writes scene state itself.
 */
export type SceneDirective = {
    kind: 'open-exchange';
    exchange: ExchangeState;
} | {
    kind: 'close-exchange';
} | {
    kind: 'set-floor';
    holderId: EntityId | null;
} | {
    kind: 'close-scene';
    boundary: SceneBoundaryKind;
    /**
     * Who is leaving, for an `exit` boundary (ADR-320 D8): the dispatch
     * layer checks the leaver's exit legality against the world before
     * applying — a restrained, cornered, or blocked NPC cannot take it.
     * Absent = a mutual/narrative close, never legality-checked.
     */
    leaverId?: EntityId;
};
/**
 * A selector's answer: the message the action's report phase should emit
 * in place of its default. `handled: false` (or an `undefined` return)
 * falls through to the action's default behavior.
 */
export interface DialogueSelectionResult {
    handled: boolean;
    /** Message ID for the action to emit via the reporting phase. */
    messageId?: string;
    /** Parameters for the language layer message. */
    params?: Record<string, unknown>;
    /**
     * Author-channel events the selection produced (ADR-318 D11: ledger
     * mints, pressure deposits, band transitions, paralysis warnings).
     * The consulting action appends them to its report events so the
     * `character` channel can project them. They carry no message ID and
     * never render as player prose (ADR-310 D12).
     */
    authorEvents?: ISemanticEvent[];
    /**
     * Scene lifecycle the selection asks the runtime to perform (ADR-320
     * D4; adr-320 contracts.md §4). Absent from every pre-scene selector —
     * the consulting action ignores the field until Phase 6 wires it.
     */
    sceneDirectives?: SceneDirective[];
    /**
     * D12 wire events this selection produced, for the channel layer
     * (ADR-320 D12; adr-320 contracts.md §3). Author-channel visibility
     * only — never player prose (ADR-310 D12).
     */
    wireEvents?: SceneWireEvent[];
    /**
     * The delivery this selection speaks when no scene exists yet (GH #710):
     * a greeting on the firing that opens the scene. The consulting action
     * opens the scene, stamps its id, and emits this as the `utterance` wire
     * event. Never set alongside a scene the selector was handed.
     */
    openingUtterance?: SceneOpeningUtterance;
}
/**
 * The world's dialogue selector (ADR-310 D15 — built by the character
 * subsystem, consulted by stdlib's conversation actions).
 *
 * @param npc - The addressed NPC (carries `CharacterModelTrait` — the
 *   actions only consult for modeled NPCs)
 * @param intent - What the player is conversationally doing
 * @param ctx - Live world, speaker, and turn
 * @returns The selection, or `undefined` to fall through to the default
 */
export type DialogueSelector = (npc: IFEntity, intent: ConversationIntent, ctx: DialogueSelectionContext) => DialogueSelectionResult | undefined;
/**
 * The registered selector surface (ADR-320 D16; adr-320 contracts.md §4
 * as amended for Phase 6): the mutating report-time selection plus an
 * optional PURE probe the conversation actions consult during validation.
 * When the addressed NPC's open exchange claims the input, the firing is
 * exchange-gripped — the innermost active context wins outright, so the
 * remaining interceptor phases (the topic table's dispatch path) are
 * skipped and no table bookkeeping runs. The probe must not mutate:
 * validation can be re-entered, and only `select` runs in the mutating
 * report phase.
 */
export interface DialogueSelectorRegistration {
    /** The report-time selection (may mutate trait state by design). */
    select: DialogueSelector;
    /**
     * Pure (D16): does the addressed NPC's open exchange claim this input?
     * Absent = no exchange overlay (every firing takes today's path).
     */
    exchangeClaims?: (npc: IFEntity, intent: ConversationIntent, ctx: DialogueSelectionContext) => boolean;
    /**
     * Pure (ADR-320 D14): does a conversation thread claim this input?
     * True when the pair's ACTIVE thread will serve it (an on-filter
     * advance, a blocking off-topic refusal, or an assertive protest with
     * an authored `on parting` row), or when no thread is active and a
     * parked thread resumes / an unopened thread activates on the matching
     * filter. The dispatch precedence extends D16's innermost-wins: open
     * exchange > active thread > parked-thread resume > topic table.
     * Absent = no threads declared (every firing takes today's path).
     */
    threadClaims?: (npc: IFEntity, intent: ConversationIntent, ctx: DialogueSelectionContext) => boolean;
}
```

### capabilities/scene-runtime-binding

```typescript
/**
 * Scene-runtime binding types (ADR-320 D4/D7/D10; adr-320 contracts.md
 * §4–§5 as amended for Phase 6)
 *
 * The scene half of the conversation dispatch integration: stdlib's
 * conversation actions drive scene lifecycle — open on first address,
 * stamp moves, apply a selection's directives, resolve an open floor —
 * through a binding the character subsystem registers per world, because
 * the runtime that owns the mutations lives above stdlib in the package
 * graph. Same ownership model as capability behaviors (ADR-207), action
 * interceptors (ADR-208), exit resolvers (ADR-295), and the dialogue
 * selector (ADR-310 D15): scoped to one running `WorldModel`, idempotent
 * last-wins, never serialized — registrars re-register on every story
 * load.
 *
 * Every signature here is platform-internal (contracts.md §7) — NOT
 * author-facing compatibility surface; revisable at refactor cost.
 *
 * Public interface: `SceneRuntimeBinding`, `SceneOccasion`, `FloorBid`,
 *   `FloorDecision`, `InterruptionOutcome`, `InitiativeSeizure`,
 *   `ChosenPhrase`, `LineChoice`, `SaidPendingLine`.
 * Owner: world-model (per-world wiring surface).
 */
import type { EntityId, ISemanticEvent } from '@sharpee/core';
import type { VolumeTier } from '@sharpee/if-domain';
import type { ConversationSceneState, ExchangeState, SceneOpenedBy } from '../traits/character-model/conversation-scene.js';
import type { ForceReading, PendingLine, PendingLineSource } from '../traits/character-model/character-vocabulary.js';
import type { DialogueSelectionResult, SceneDirective } from './dialogue-selector-binding.js';
import type { SceneWireEvent } from './scene-wire.js';
/**
 * An occasion a disposition can seize (ADR-320 D7): a witnessed event, a
 * goal step arriving, an open floor, a silence, or a noticed subject
 * change (D9's third exposure). Occasions are plumbing — never
 * author-facing; disposition-under-circumstance decides whether this
 * character seizes this one.
 */
export type SceneOccasion = {
    kind: 'open-floor';
    sceneId: string;
} | {
    kind: 'witnessed-event';
    eventId: string;
} | {
    kind: 'goal-step';
    goalId: string;
} | {
    kind: 'silence';
    sceneId: string;
} | {
    kind: 'subject-change';
    sceneId: string;
    abandonedTopicId: string;
};
/**
 * One participant's bid for the floor (ADR-320 D7/D10): disposition-
 * under-circumstance expressed as arbiter force readings, whose feeds
 * carry author-channel attribution as everywhere in the character layer.
 */
export interface FloorBid {
    /** The bidding participant. */
    participantId: string;
    /** The occasion this bid answers. */
    occasion: SceneOccasion;
    /** Disposition-under-circumstance, as force readings (the ADR-318 idiom). */
    readings: ForceReading[];
    /**
     * An authored row forcing or suppressing the moment always wins over
     * disposition (D7 most-specific-wins). Absent = disposition decides.
     */
    authored?: 'forces' | 'suppresses';
}
/**
 * A resolved floor contest (ADR-320 D10): one winner — or none, when
 * nobody seizes the moment — with every bid retained so non-speakers'
 * manner can still react (one speaker, many tells).
 */
export interface FloorDecision {
    /** The floor winner, or null when nobody seizes the moment. */
    winnerId: string | null;
    /** Every bid considered, losers included (their manner beats still emit). */
    bids: FloorBid[];
}
/**
 * How a scene answers an interruption challenge (ADR-320 D10): `passive`
 * yields, `assertive` protests then yields, `blocking` blocks — except
 * world events and acts, which break any grip (D8's exemption). Declared
 * here (Phase 8 amendment) because stdlib consults intrusion across the
 * package boundary; `@sharpee/character` aliases it (the §7 idiom).
 */
export type InterruptionOutcome = 'yields' | 'protests' | 'blocks';
/**
 * What running an authored row or a thread's beat produced (ADR-320 D7, D14):
 * its statements have run, once, and its words are handed back unsaid
 * (ADR-421 D4).
 */
export interface InitiativeSeizure {
    /** The row or the thread that ran. */
    source: PendingLineSource;
    /** Events the body produced (author channel and report events). */
    events: ISemanticEvent[];
    /**
     * The body's line, not said yet: the caller keeps it until it can be said.
     * Its question, its `leave` and its claims come with it, through
     * `sayPendingLine`. Absent when no phrase applied as the body ran.
     */
    line?: {
        say: PendingLine['say'];
        /** The phrase the body picked as it ran, which is the one said if it is said this turn. */
        choice: ChosenPhrase;
        question?: string;
        priority: PendingLine['priority'];
        /** The topic row a `deflect to` in the body took the line from. */
        deflection?: PendingLine['deflection'];
    };
    /**
     * The exchange a `then asks`/`then invites` opens when the body has no line
     * (#273; ADR-320 Phase 10.3): applied by the tick caller, and only against a
     * scene that includes the player, because an exchange targets the player.
     * An NPC↔NPC seizure drops it (no-op), never throws.
     */
    openExchange?: ExchangeState;
    /**
     * The body had no line and carried a `leave` (GH #349): the speaker
     * ends the conversation on their own turn. Built by the seize runner,
     * applied by the tick caller as a `close-scene` (`exit`) directive against
     * the scene the seizure ran in — the floor-turn counterpart of the
     * dispatch path's `leave`.
     */
    leaves?: boolean;
    /** The opening word (`asks`/`invites`) for the author channel, when `openExchange` is set. */
    openWord?: string;
}
/** The phrase a line says, with the values its template takes when the choice settled them. */
export interface ChosenPhrase {
    messageId: string;
    params?: Record<string, unknown>;
}
/** What a line's list comes to when it is read: a phrase, or saying nothing and letting the line go. */
export type LineChoice = ChosenPhrase | 'hold-tongue';
/** A pending line at the moment it is said (ADR-421 D4). */
export interface SaidPendingLine {
    messageId: string;
    params: Record<string, unknown>;
    /** What saying it recorded: its claims, for the author channel. */
    events: ISemanticEvent[];
    /** The exchange its question opens. */
    openExchange?: ExchangeState;
    /** The opening word (`asks`/`invites`), when `openExchange` is set. */
    openWord?: string;
    /** The speaker leaves the conversation after it. */
    leaves?: boolean;
    /** The topic row the line came from, by every key it has, the canonical one first; present when the partner perceives the line. */
    steersTo?: {
        topics: string[];
        partnerId: EntityId;
    };
}
/**
 * The world's scene runtime (ADR-320 D4 — implemented by the character
 * subsystem over its scene store, consulted by stdlib's conversation
 * actions and the character-model tick phase). The selector computes,
 * this runtime mutates (the arbiter discipline): every scene-state write
 * the dispatch layer needs goes through here.
 */
export interface SceneRuntimeBinding {
    /**
     * Open a scene for a conversational address (openedBy `address`), the
     * opener holding the floor.
     *
     * @param participantIds - Everyone in the scene, PC included (at least two)
     * @param openedBy - How the scene opened
     * @returns The opened scene and its wire events
     */
    openScene(participantIds: string[], openedBy: SceneOpenedBy): {
        scene: ConversationSceneState;
        wireEvents: SceneWireEvent[];
    };
    /**
     * Stamp an on-floor move (utterance, act, or event — one vocabulary):
     * resets the scene's silence-decay clock.
     *
     * @param sceneId - The scene the move landed in
     */
    recordMove(sceneId: string): void;
    /**
     * Apply a selection's scene directives, in order (the selector stays
     * pure; this runtime performs the lifecycle it asked for).
     *
     * @param sceneId - The scene the directives target
     * @param directives - The selection's directives
     * @returns Wire events the directives produced
     */
    applyDirectives(sceneId: string, directives: SceneDirective[]): SceneWireEvent[];
    /**
     * Resolve an open floor (ADR-320 D10): bids built from each scene
     * participant's disposition-under-circumstance and scored by the Phase 5
     * floor scoring. Pure — routing the winner is the caller's.
     *
     * @param sceneId - The scene whose floor is open
     * @param occasion - The occasion seeking a speaker
     * @returns The decision, losers' bids included
     */
    floorWinnerFor(sceneId: string, occasion: SceneOccasion): FloorDecision;
    /**
     * Resolve — and apply — an outsider's challenge to a live scene
     * (ADR-320 D10; Phase 8): the scene's grip answers per the strength
     * words, a world act breaks any grip (D8's exemption). On `yields` or
     * `protests` the scene closes on the `exit` boundary (memory folded);
     * on `blocks` nothing mutates. The caller routes what follows (opening
     * the interrupter's own scene, rendering the refusal).
     *
     * @param sceneId - The challenged scene
     * @param interrupterId - The would-be interrupter (the PC included)
     * @param worldAct - True for world events and acts (breaks `blocking`)
     * @returns The outcome word and the wire events the challenge produced
     */
    resolveIntrusion(sceneId: string, interrupterId: EntityId, worldAct: boolean): {
        outcome: InterruptionOutcome;
        wireEvents: SceneWireEvent[];
    };
    /**
     * How loudly a character says a line (ADR-401 D6). Absent when the
     * registrar gave no reader; a line is then said at `normal`.
     *
     * @param speakerId - Who says it (world id)
     * @returns The volume tier of the speech sound the line makes
     */
    loudnessOf?(speakerId: EntityId): VolumeTier;
    /**
     * The params a character's own line is printed with (GH #1031, #1028): the
     * speaker, and whatever the phrase's template needs bound, which is its
     * variants or its verbatim text. Absent when the registrar bound no reader
     * (builder-authored stories).
     *
     * @param speakerId - Who says it (world id)
     * @param messageId - The phrase's key
     * @returns The params, `speaker` among them
     */
    lineParams?(speakerId: EntityId, messageId: string): Record<string, unknown>;
    /**
     * Run an authored initiative seizure (ADR-320 D7; Phase 8): the
     * registrar's row runner — the loader binds compiled `define initiative`
     * row bodies here. Returns undefined when no forcing row answers the
     * occasion (disposition alone never seizes a content-bearing occasion).
     * Absent when the registrar bound no runner (builder-authored stories).
     *
     * @param participantId - The character whose rows answer
     * @param occasion - The live occasion
     * @param witnessedAction - For witnessed-event occasions, the committed action id
     * @param audienceId - The occasion's principal (claims bookkeeping), when known
     * @returns The seizure, or undefined when nothing forces
     */
    seizeInitiative?(participantId: EntityId, occasion: SceneOccasion, witnessedAction?: string, audienceId?: EntityId): InitiativeSeizure | undefined;
    /**
     * Pure probe for `seizeInitiative` (ADR-421 D7): would one of this
     * character's rows answer the occasion with a line? Asked before facts are
     * passed, when no row has run. Absent alongside `seizeInitiative`.
     *
     * @param participantId - The character whose rows answer
     * @param occasion - The live occasion
     * @param witnessedAction - For witnessed-event occasions, the committed action id
     * @param audienceId - The occasion's principal, whom a `deflect to` would steer
     * @returns The row's priority when a matching row would say a phrase; otherwise undefined
     */
    reactionReady?(participantId: EntityId, occasion: SceneOccasion, witnessedAction?: string, audienceId?: EntityId): PendingLine['priority'] | undefined;
    /**
     * Choose again what a reaction's or a beat's line says (ADR-421 D4), for a
     * line that was not said on the turn its body ran. Changes nothing but the
     * story's random stream, so the tick asks once a turn. Absent when the
     * registrar bound no rows or threads.
     *
     * @param speakerId - Who would say it (world id)
     * @param line - The pending line
     * @param asked - The player has asked for it, which `is asked` reads
     * @returns The choice, or undefined when nothing applies now, or when its
     *   thread cannot go on now; the line then stays as it is
     */
    chooseLine?(speakerId: EntityId, line: PendingLine, asked?: boolean): LineChoice | undefined;
    /**
     * Whether the player would be given a held line of this character's by
     * asking for it now (ADR-421 D5). Changes nothing. A conversation that
     * would refuse the player, or one of the player's own that will not yield
     * to a line that needs one with them, leaves nothing to give. Absent when
     * the registrar gave no character registry.
     *
     * @param speakerId - Who holds the line (world id)
     * @param askerId - Who asks; only the player is given one
     * @returns The line's priority, or undefined when there is none to give
     */
    heldLineReady?(speakerId: EntityId, askerId: EntityId): PendingLine['priority'] | undefined;
    /**
     * Give the player the held line they asked for (ADR-421 D5): the phrase is
     * chosen with `is asked` true, and the line's goal, reaction or thread moves
     * on, unless the line was meant for somebody else who did not perceive it.
     * Then it is no longer held, and is still to be said to them. A line whose
     * list comes to `hold their tongue` is let go, and the next one is tried.
     *
     * @param speakerId - Who holds the line (world id)
     * @param askerId - Who asks; only the player is given one
     * @returns What is said; `handled: false` when lines were let go and none
     *   was given; undefined when there was nothing to give
     */
    giveLine?(speakerId: EntityId, askerId: EntityId): DialogueSelectionResult | undefined;
    /**
     * Turn a line into what is said (ADR-421 D4), at the moment it is said: its
     * params, its question, and whether the speaker leaves. Records the claims
     * it makes, so it is called only for a line that is about to be said. Absent
     * when the registrar bound none (builder-authored stories): the phrase is
     * said with the speaker as its param.
     *
     * @param speakerId - Who says it (world id)
     * @param line - The line
     * @param choice - The phrase chosen for it
     * @returns What is said
     */
    sayPendingLine?(speakerId: EntityId, line: PendingLine, choice: ChosenPhrase): SaidPendingLine;
    /**
     * Run the owner's ready thread move (ADR-320 D14, ADR-421 D4): a beat, the
     * conclusion, or `on resuming`. Its statements run once and its line comes
     * back unsaid; the thread does not move. Absent when no threads are
     * declared.
     *
     * @param ownerId - The thread owner (world id)
     * @param partnerId - The conversation partner (world id — the player)
     * @param sceneId - The pair's live scene when the line is about to be said;
     *   absent when the owner is interrupted
     * @returns What ran, or undefined when nothing claims the moment, or the
     *   thread already moved this turn cycle (one beat per turn on every path)
     */
    runBeat?(ownerId: EntityId, partnerId: EntityId, sceneId?: string): InitiativeSeizure | undefined;
    /**
     * Move a thread past the part that has run, once its line is said or it had
     * none: open or resume it as needed, then step to the next beat or conclude
     * it. The beat's own gate is not read again. Absent alongside `runBeat`.
     *
     * @param source - The thread, as `runBeat` named it
     * @param ownerId - The thread owner (world id)
     * @param sceneId - The scene it moves in
     * @returns The lifecycle's events
     */
    advanceThread?(source: Extract<PendingLineSource, {
        kind: 'thread';
    }>, ownerId: EntityId, sceneId: string): ISemanticEvent[];
    /**
     * Pure probe for `runBeat`: would the owner's thread have something to run
     * toward this partner now? A beat that has run and waits is not one.
     *
     * @param ownerId - The thread owner (world id)
     * @param partnerId - The conversation partner (world id)
     * @returns The thread's priority when a move is ready; otherwise undefined
     */
    threadTurnReady?(ownerId: EntityId, partnerId: EntityId): PendingLine['priority'] | undefined;
    /**
     * Deliver a parked thread's authored `on parting` line (ADR-320 D10a,
     * 2026-09-02): the registrar's row runner executes the body for its
     * effects and hands back the spoken line, or undefined when the thread
     * authors none. Consulted by every park-on-close path — interruption,
     * exit, silence — so parting renders wherever the park happens. Absent
     * when the registrar bound no runner.
     *
     * @param ownerId - The thread owner (world id)
     * @param partnerId - The conversation partner (world id)
     * @param threadKey - The `define conversation` key
     * @returns The line to render, or undefined
     */
    partingLine?(ownerId: EntityId, partnerId: EntityId, threadKey: string): {
        messageId: string;
        params: Record<string, unknown>;
    } | undefined;
}
```

### capabilities/scene-wire

```typescript
/**
 * Scene wire schema (ADR-320 D12; adr-320 contracts.md §3)
 *
 * The presentation-agnostic conversation wire: a scene emits structured
 * events — speaker, addressee, phrase, manner beats, floor changes,
 * interruptions, rendered silences — and an open exchange advertises its
 * available responses as data. Carried as channel data under the ADR-163
 * discipline (data only, clients render); parser prose and chat bubbles
 * are two renderings of one stream. Scene internals reach the author
 * channel only — the player-facing build sees rendered prose alone
 * (ADR-320 AC11, the ADR-310 D12/AC8 isolation).
 *
 * Runtime-free data shapes, importable by character, stdlib, and
 * platform-browser/devkit without duplication (the co-located wire-type
 * rule). Every shape is platform-internal (contracts.md §7).
 *
 * Public interface: SceneWireEvent, SceneOpeningUtterance, AffordanceTopic, ResponseAffordance,
 * ExchangeAffordances, ThreadContinuability.
 * Owner context: world-model (per-world wiring surface)
 */
import type { EntityId } from '@sharpee/core';
import type { SceneOpenedBy, SceneBoundaryKind } from '../traits/character-model/conversation-scene.js';
/**
 * One structured scene event on the wire (ADR-320 D12). `beats` carry
 * manner beat message ids (D5) — authored text, resolved by the language
 * layer, never platform-generated prose (ADR-310 D12).
 */
export type SceneWireEvent = {
    kind: 'scene-opened';
    sceneId: string;
    participantIds: EntityId[];
    openedBy: SceneOpenedBy;
} | {
    kind: 'scene-closed';
    sceneId: string;
    boundary: SceneBoundaryKind;
} | {
    kind: 'utterance';
    /** Absent for a line said outside any scene (ADR-401's plan, Q18). */
    sceneId?: string;
    speakerId: EntityId;
    addresseeId?: EntityId;
    messageId: string;
    beats: string[];
} | {
    kind: 'floor-change';
    sceneId: string;
    holderId: EntityId | null;
} | {
    kind: 'interruption';
    sceneId: string;
    interrupterId: EntityId;
    outcome: 'yields' | 'protests' | 'blocks';
} | {
    kind: 'rendered-silence';
    sceneId: string;
    speakerId: EntityId;
    beats: string[];
} | {
    kind: 'thread-opened';
    sceneId: string;
    ownerId: EntityId;
    threadKey: string;
} | {
    kind: 'thread-beat';
    sceneId: string;
    ownerId: EntityId;
    threadKey: string;
    beatIndex: number;
} | {
    kind: 'thread-parked';
    sceneId: string;
    ownerId: EntityId;
    /** The pair's other side (ADR-320 D10a, 2026-09-02): tooling and the parting render need it. */
    partnerId: EntityId;
    threadKey: string;
    beatCursor: number;
} | {
    kind: 'thread-parting';
    sceneId: string;
    ownerId: EntityId;
    partnerId: EntityId;
    threadKey: string;
    messageId: string;
    params: Record<string, unknown>;
} | {
    kind: 'thread-resumed';
    sceneId: string;
    ownerId: EntityId;
    threadKey: string;
    beatCursor: number;
} | {
    kind: 'thread-concluded';
    sceneId: string;
    ownerId: EntityId;
    threadKey: string;
};
/**
 * A delivery spoken on the firing that opens its scene (GH #710): the
 * `utterance` a selector could not build, because the scene it belongs to
 * does not exist until the consulting action opens it. The action stamps
 * the opened scene's id and puts it on the wire as an ordinary utterance,
 * so a greeting carries its manner beat like any later line.
 */
export type SceneOpeningUtterance = Omit<Extract<SceneWireEvent, {
    kind: 'utterance';
}>, 'kind' | 'sceneId'>;
/**
 * What input a verbal exchange row matches (ADR-320 D12): an entity
 * reference, or a text phrase with its aliases. Mirrors the compiled
 * Chord row's topic filter — the enumerable "what could the player say
 * here?" is the filter itself, resolved topic text, not a message id
 * (amended 2026-08-17, Phase 9: the Phase 1 sketch's `messageId` had no
 * counterpart in the compiled row; the response body is statements,
 * resolved only when spoken).
 */
export type AffordanceTopic = {
    kind: 'entity';
    id: string;
} | {
    kind: 'text';
    primary: string;
    aliases: string[];
};
/**
 * One advertised response on an open exchange (ADR-320 D12): a verbal row,
 * an act/event row, or silence — silence is always available (D8, the
 * inalienable move). A chat client renders these as reply choices (`topic`
 * `primary` is the chip text); the parser client may ignore them; the
 * testing surface consumes them for coverage and recording. `rowId` is
 * minted as `<exchangeId>#<row-index>` at load time.
 */
export type ResponseAffordance = {
    kind: 'verbal';
    rowId: string;
    topic: AffordanceTopic;
} | {
    kind: 'act';
    rowId: string;
    actionId: string;
} | {
    kind: 'silence';
};
/**
 * The full advertised-response set of an open exchange (ADR-320 D12) —
 * part of the wire schema from first release; exchange rows are
 * declarative and therefore enumerable.
 */
export interface ExchangeAffordances {
    sceneId: string;
    exchangeId: string;
    responses: ResponseAffordance[];
}
/**
 * An active thread's continuability (ADR-320 D14, additive to the D12
 * affordance surface): whether the owner has a next beat ready — the
 * "Kemp has more to say" a chat client renders as a continue chip and
 * the testing surface consumes for coverage. `continuable` is false
 * while the next beat's hold-gate is unmet (the thread waits for its
 * world) and the record disappears entirely when no thread is active
 * (never stale, the exchange-affordances discipline).
 */
export interface ThreadContinuability {
    sceneId: string;
    ownerId: EntityId;
    threadKey: string;
    /** Beats already served (the cursor position the next beat would advance). */
    beatCursor: number;
    /** True when the next beat (or the conclusion) is ready to serve. */
    continuable: boolean;
}
```

### capabilities/spoken-line

```typescript
/**
 * spoken-line.ts — who said a line in a conversation, where, and to whom.
 *
 * A line can come out as the answer to a command or on the speaker's own
 * turn, and three places put it on the scene wire. Each stamps the wire's
 * event with what this module works out, so a line is the same located
 * event, done by its speaker, whichever way it came, with the same sound
 * for whoever cannot see the speaker.
 *
 * Public interface: spokenLineEntities, spokenLineOf, spokenLineSound,
 * SPOKEN_LINE_EVENTS, TIERS_WITH_WORDS, SpokenLine.
 * Owner context: world-model (per-world wiring surface).
 *
 * References: ADR-400 D12 as amended 2026-12-24; ADR-320 D12 (the wire);
 * ADR-401 D6 (a line's sound side).
 */
import type { ISemanticEvent } from '@sharpee/core';
import { type AudibilityTier, type ISound, type VolumeTier } from '@sharpee/if-domain';
import type { WorldModel } from '../world/WorldModel.js';
import type { SceneWireEvent } from './scene-wire.js';
/** The wire events that carry a line somebody said. A thread's parting line is one. */
export declare const SPOKEN_LINE_EVENTS: readonly string[];
/** The clearness at which the words of a line arrive (ADR-401 D6). */
export declare const TIERS_WITH_WORDS: readonly AudibilityTier[];
/** A line said in a conversation, read from its event. */
export interface SpokenLine {
    /** The key of the phrase that was said. */
    phraseKey: string;
    speakerId: string;
    /** Everyone else in the conversation. */
    others: readonly string[];
}
/**
 * The entities of a wire event that carries a line: the speaker as its
 * actor, the speaker's room, and the others in the conversation.
 *
 * @param world the live world, as the line is said
 * @param wire the wire event
 * @returns the entities, or undefined for a wire event that carries no line
 */
export declare function spokenLineEntities(world: WorldModel, wire: SceneWireEvent): ISemanticEvent['entities'] | undefined;
/**
 * Read a spoken line back from its event. Who it was said to is read from
 * the line's own data as well as from the event's entities: a line that
 * travels as an interceptor's effect keeps only its speaker there.
 *
 * @param event any event
 * @returns the line, or undefined when the event carries none
 */
export declare function spokenLineOf(event: ISemanticEvent): SpokenLine | undefined;
/**
 * The sound side of a spoken line (ADR-401 D6): what someone who cannot see
 * the speaker gets of it.
 *
 * @param event the wire event that carries the line
 * @param volumeTier how loudly it was said
 * @param heard the phrase's params, and who has already read the words elsewhere
 * @returns the sound, or undefined when the event carries no line or its
 *   speaker is in no room
 */
export declare function spokenLineSound(event: ISemanticEvent, volumeTier: VolumeTier, heard?: {
    params?: Record<string, unknown>;
    toldTo?: string;
}): ISound | undefined;
```

### capabilities/interceptor-helpers

```typescript
/**
 * Interceptor Helpers (ADR-118)
 *
 * Helper functions for working with trait interceptors.
 * Mirrors capability-helpers.ts pattern but for interceptors.
 */
import { ITrait } from '../traits/trait.js';
import { IFEntity } from '../entities/index.js';
/**
 * Find a trait on the entity that has an interceptor registered for the given action.
 *
 * Note: This checks both the static `interceptors` declaration on the trait class
 * AND the registry. Use this when you need the trait instance.
 *
 * @param entity - The entity to search
 * @param actionId - The action ID to find
 * @returns The trait that has an interceptor registered, or undefined
 *
 * @example
 * ```typescript
 * const trait = findTraitWithInterceptor(boat, 'if.action.entering');
 * if (trait) {
 *   // Entity has an interceptor for entering
 * }
 * ```
 */
export declare function findTraitWithInterceptor(entity: IFEntity, actionId: string): ITrait | undefined;
/**
 * Check if an entity has any trait declaring an interceptor for an action.
 *
 * @param entity - The entity to check
 * @param actionId - The action ID to check for
 * @returns True if entity has a trait with this interceptor
 *
 * @example
 * ```typescript
 * if (hasInterceptor(entity, 'if.action.entering')) {
 *   // Entity can intercept entering actions
 * }
 * ```
 */
export declare function hasInterceptor(entity: IFEntity, actionId: string): boolean;
/**
 * Get all interceptor action IDs declared by an entity's traits.
 *
 * @param entity - The entity to inspect
 * @returns Array of action IDs the entity intercepts
 */
export declare function getEntityInterceptors(entity: IFEntity): string[];
/**
 * Type guard to check if a trait declares a specific interceptor.
 *
 * @param trait - The trait to check
 * @param actionId - The action ID to check for
 * @param traitType - Optional: specific trait class to narrow to
 * @returns True if trait has the interceptor (and is of specified type)
 *
 * @example
 * ```typescript
 * if (traitHasInterceptor(trait, 'if.action.entering', InflatableTrait)) {
 *   // trait is narrowed to InflatableTrait
 *   console.log(trait.isInflated);
 * }
 * ```
 */
export declare function traitHasInterceptor<T extends ITrait>(trait: ITrait, actionId: string, traitType?: new (...args: unknown[]) => T): trait is T;
/**
 * Find all traits on an entity that have interceptors.
 *
 * @param entity - The entity to inspect
 * @returns Array of traits that declare at least one interceptor
 */
export declare function getInterceptorTraits(entity: IFEntity): ITrait[];
```

### annotations/types

```typescript
/**
 * Entity Annotations (ADR-124)
 *
 * Presentation metadata attached to entities. Annotations are separate from
 * traits — they carry UI hints that the engine ignores and clients interpret.
 */
/**
 * A single annotation on an entity.
 * Annotations are keyed by kind (e.g., 'illustration', 'portrait', 'voice').
 */
export interface Annotation {
    /** The annotation kind — groups annotations by purpose */
    kind: string;
    /** Unique identifier within entity+kind */
    id: string;
    /** Kind-specific payload (clients interpret this) */
    data: Record<string, unknown>;
    /** Optional condition — when absent, annotation is always active */
    condition?: AnnotationCondition;
}
/**
 * Pure-data condition evaluated against trait state.
 * No callbacks — serializable and evaluable at any time.
 */
export interface AnnotationCondition {
    /** Trait type to check (e.g., 'switchable', 'custom') */
    trait: string;
    /** Property name on the trait */
    property: string;
    /** Expected value (strict equality) */
    value: unknown;
    /** Which entity to check: self (default), player, or location */
    scope?: 'self' | 'player' | 'location';
}
```
