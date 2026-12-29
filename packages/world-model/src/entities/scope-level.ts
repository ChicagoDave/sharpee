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
export enum ScopeLevel {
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
