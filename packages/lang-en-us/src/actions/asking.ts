/**
 * Language content for asking action
 */

export const askingLanguage = {
  actionId: 'if.action.asking',
  
  patterns: [
    'ask [someone] about [topic]',
    'question [someone] about [topic]',
    'inquire of [someone] about [topic]'
  ],
  
  messages: {
    // Error messages
    'no_target': "Ask whom?",
    'not_visible': "{You} {can't} see {the target}.",
    'too_far': "{capitalize the target} {verb:is target} too far away.",
    'not_actor': "{You} can only ask questions of people.",

    // Sentence-start NPC references use {capitalize the target} so proper-named
    // NPCs render without article ("Floyd", not "The Floyd").

    // Success messages - unknown topic
    'unknown_topic': "{capitalize the target} {verb:says target}, \"I don't know anything about {the topic}.\"",
  },
  
  help: {
    description: 'Ask characters about specific topics to gather information.',
    examples: 'ask guard about castle, ask wizard about magic, question merchant about prices',
    summary: 'ASK ABOUT - Ask characters about specific topics to gather information. Example: ASK GUARD ABOUT CASTLE'
  }
};
