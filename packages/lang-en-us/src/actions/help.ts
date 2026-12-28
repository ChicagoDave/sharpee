/**
 * Language content for help action
 */

export const helpLanguage = {
  actionId: 'if.action.help',
  
  patterns: [
    'help',
    'help [topic]',
    '?',
    'commands',
    'h'
  ],
  
  messages: {
    // General help — key matches the messageId the stdlib help action emits
    // (if.action.help.general). Stories override by registering the same
    // fully-qualified id: language.addMessage('if.action.help.general', ...).
    'general': "Welcome to Interactive Fiction!\n\nBasic commands:\n- LOOK (L): Examine your surroundings\n- INVENTORY (I): List what you're carrying\n- EXAMINE (X) [object]: Look at something closely\n- TAKE/DROP [object]: Pick up or put down items\n- GO [direction] or just [direction]: Move around\n\nFor more help on a specific topic, type HELP [topic].",

    // Topic help headers — 'topic' matches if.action.help.topic
    'topic': "Help on {verbatim:topic}:",
    
    // First time help — key matches if.action.help.first_time
    'first_time': "New to Interactive Fiction? Try these commands to get started:\n- LOOK to see where you are\n- INVENTORY to see what you're carrying\n- EXAMINE interesting objects\n- Go in compass directions (NORTH, SOUTH, etc.)",
  },
  
  help: {
    description: 'Get help on game commands and topics.',
    examples: 'help, ?, help movement, help take, commands',
    summary: 'HELP - Get help on game commands and topics. Example: HELP MOVEMENT'
  }
};
