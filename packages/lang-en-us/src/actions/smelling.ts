/**
 * Language content for smelling action
 */

export const smellingLanguage = {
  actionId: 'if.action.smelling',
  
  patterns: [
    'smell',
    'smell [something]',
    'sniff [something]',
    'sniff',
    'inhale'
  ],
  
  messages: {
    // Error messages
    'too_far': "{capitalize the target} {verb:is target} too far away to smell.",

    // Success messages - environment
    'no_scent': "{You} {don't} smell anything unusual.",
    'food_nearby': "{You} {smell} food nearby.",
    'smoke_detected': "{You} {detect} a faint smell of smoke.",
    'scents_nearby': "{You} {smell} {sources}.",

    // Success messages - specific targets
    'no_particular_scent': "{capitalize the target} {verb:has target} no particular smell.",
    'food_scent': "{capitalize the target} smells delicious.",
    'drink_scent': "{capitalize the target} {verb:has target} a pleasant aroma.",
    'burning_scent': "{capitalize the target} gives off a smoky smell.",
    'container_food_scent': "{You} {smell} food inside {the target}.",
    'declared_scent': "{capitalize the target} {verb:has target} a distinct smell.",
  },
  
  help: {
    description: 'Smell objects or detect scents in your current location.',
    examples: 'smell, smell flower, sniff wine, inhale',
    summary: 'SMELL/SNIFF - Smell objects or detect scents in your current location. Example: SMELL FLOWER'
  }
};
