/**
 * Language content for restoring action
 */

export const restoringLanguage = {
  actionId: 'if.action.restoring',
  
  patterns: [
    'restore',
    'restore [name]',
    'load',
    'load [name]',
    'load game',
    'restore game'
  ],
  
  messages: {
    // Error messages
    'no_saves': "No saved games found.",
    'restore_not_allowed': "{You} cannot restore a game at this time.",
  },
  
  help: {
    description: 'Restore a previously saved game.',
    examples: 'restore, load, restore mysave, load "Chapter 2"',
    summary: 'RESTORE/LOAD - Restore a previously saved game. Example: RESTORE'
  }
};
