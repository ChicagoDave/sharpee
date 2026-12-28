/**
 * Language content for about action
 */

export const aboutLanguage = {
  actionId: 'if.action.about',
  
  patterns: [
    'about',
    'info',
    'credits'
  ],
  
  messages: {
    // Default ABOUT output — key matches the messageId the stdlib about
    // action emits (if.action.about.success). The action pulls the params
    // (title, author, version, description, ...) from the game's
    // StoryInfoTrait, so this renders real story data with no story-side
    // setup. Stories override by registering the same fully-qualified id:
    // language.addMessage('if.action.about.success', ...).
    'success': "{verbatim:title}\nVersion {verbatim:version}\nBy {verbatim:author}\n\n{verbatim:description}",
  },
  
  help: {
    description: 'Display information about the game, including credits and version.',
    examples: 'about, info, credits',
    summary: 'ABOUT/INFO - Display information about the game, including credits and version. Example: ABOUT'
  }
};
