/**
 * Language content for waiting action
 */

export const waitingLanguage = {
  actionId: 'if.action.waiting',
  
  patterns: [
    'wait',
    'z'
  ],
  
  messages: {
    // Success messages
    'time_passes': "Time passes...",
  },
  
  help: {
    description: 'Wait for time to pass without doing anything.',
    examples: 'wait, z',
    summary: 'WAIT/Z - Wait for time to pass without doing anything. Example: Z'
  }
};
