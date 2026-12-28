/**
 * Language content for sleeping action
 */

export const sleepingLanguage = {
  actionId: 'if.action.sleeping',

  patterns: [
    'sleep',
    'go to sleep',
    'go to bed',
    'lie down',
    'nap',
    'doze',
    'rest',
    'slumber'
  ],

  messages: {
    // The stock line (P-15, GH #362): sleeping is a signal action, and this
    // is what it says when no story reaction speaks in its place.
    'not_tired': "{You} aren't tired.",
  },

  help: {
    description: 'Try to sleep. Stories decide where and when it works.',
    examples: 'sleep, go to sleep, go to bed, lie down',
    summary: 'SLEEP/GO TO BED/LIE DOWN - Try to sleep. Stories decide where and when it works. Example: SLEEP'
  }
};
