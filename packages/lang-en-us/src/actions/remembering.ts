/**
 * Language content for the remembering action (ADR-418 D8)
 */

export const rememberingLanguage = {
  actionId: 'if.action.remembering',

  patterns: [
    'remember',
    'remember places',
    'remember things',
    'remember people',
    'remember [something]'
  ],

  messages: {
    // The bare command
    'what': "What do {you} want to remember: {kinds}?",
    'nothing': "Nothing comes to mind.",

    // The lists
    'listed': "{You} {remember} {items}.",
    'none_of_those': "Nothing like that comes to mind.",

    // One thing, person or place
    'remembered': "{You} {remember} {the target}.",
    'no_memory': "{You} {don't} remember any such thing."
  },

  help: {
    description: 'Call to mind the places, things and people you have come across.',
    examples: 'remember, remember places, remember the brass key',
    summary: 'REMEMBER - Call to mind a place, a thing or a person. Example: REMEMBER THE BRASS KEY'
  }
};
