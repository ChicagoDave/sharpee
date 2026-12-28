/**
 * English language content for the inventory action
 */

export const inventoryLanguage = {
  actionId: 'if.action.inventory',
  
  patterns: [
    'inventory',
    'i',
    'inv',
    'take inventory',
    'check inventory'
  ],
  
  messages: {
    'inventory_empty': "{You} aren't carrying anything.",
    'nothing_at_all': "{You} aren't carrying anything at all.",
    'hands_empty': "{Your} hands are empty.",
    'pockets_empty': "{Your} pockets are empty.",
    'carrying': "{You} {be} carrying:",
    'wearing': "{You} {be} wearing:",
    'carrying_and_wearing': "{You} {be} carrying and wearing:",
    // ADR-158 exception: inventory list-line pattern. Each {item} is a
    // list entry under the carrying/wearing header, not an in-sentence
    // reference. Articling ("  the sword") would look wrong in a list.
    'holding_list': "  {items}",
    'worn_list': "  {items} (worn)",
  },
  
  help: {
    description: 'Check what you are carrying and wearing.',
    examples: 'inventory, i, inv',
    summary: 'INVENTORY/I - Check what you are carrying and wearing. Example: I'
  }
};