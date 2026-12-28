/**
 * Language content for saving action
 */

export const savingLanguage = {
  actionId: 'if.action.saving',
  
  patterns: [
    'save',
    'save game',
    'save [name]',
    'store',
    'store game'
  ],
  
  messages: {
    // Error messages
    'invalid_save_name': "'{verbatim:saveName}' is not a valid save name.",
    'save_not_allowed': "{You} cannot save the game at this time.",
    'save_in_progress': "Another save is already in progress.",
  },
  
  help: {
    description: 'Save your current game progress.',
    examples: 'save, save game, save mysave, save as "Chapter 2"',
    summary: 'SAVE - Save your current game progress. Example: SAVE'
  }
};
