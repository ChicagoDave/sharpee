/**
 * Message constants for the inventory action
 *
 * These constants provide type safety for message IDs within stdlib.
 * The lang-en-us package uses matching string literals (stable, injected at runtime).
 */
export const InventoryMessages = {
  // Success messages
  INVENTORY_EMPTY: 'inventory_empty',
  CARRYING: 'carrying',
  WEARING: 'wearing',
  CARRYING_AND_WEARING: 'carrying_and_wearing',
  HOLDING_LIST: 'holding_list',
  WORN_LIST: 'worn_list',
  CHECKING_POCKETS: 'checking_pockets',
  RIFLING_THROUGH_BAG: 'rifling_through_bag',
  NOTHING_AT_ALL: 'nothing_at_all',
  HANDS_EMPTY: 'hands_empty',
  POCKETS_EMPTY: 'pockets_empty',
} as const;

export type InventoryMessageId = typeof InventoryMessages[keyof typeof InventoryMessages];
