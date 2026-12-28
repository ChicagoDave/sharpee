/**
 * Language content for telling action
 */

export const tellingLanguage = {
  actionId: 'if.action.telling',
  
  patterns: [
    'tell [someone] about [topic]',
    'inform [someone] about [topic]'
  ],
  
  messages: {
    // Error messages
    'no_target': "Tell whom?",
    'not_visible': "{You} {can't} see {the target}.",
    'too_far': "{capitalize the target} {verb:is target} too far away.",
    'not_actor': "{You} can only tell things to people.",

    // Responses - not interested
    'not_interested': "{capitalize the target} doesn't seem interested.",
  },
  
  help: {
    description: 'Tell characters about topics or give them information.',
    examples: 'tell guard about thief, inform king about danger, notify wizard about discovery',
    summary: 'TELL ABOUT - Tell characters about topics or give them information. Example: TELL ALICE ABOUT KEY'
  }
};
