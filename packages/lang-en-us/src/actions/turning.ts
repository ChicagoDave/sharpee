/**
 * Language content for turning action
 */

export const turningLanguage = {
  actionId: 'if.action.turning',
  
  patterns: [
    'turn [something]',
    'rotate [something]',
    'twist [something]'
  ],
  
  messages: {
    // Error messages
    'no_target': "Turn what?",
    'cant_turn_that': "{capitalize the target} isn't something {you} can turn.",

    // Success messages - general
    'turned': "{You} {turn} {the target}.",
  },
  
  help: {
    description: 'Turn dials, knobs, wheels, cranks, or keys to operate mechanisms.',
    examples: 'turn dial to 11, rotate wheel clockwise, twist knob left, crank handle',
    summary: 'TURN/ROTATE - Turn dials, knobs, wheels, cranks, or keys to operate mechanisms. Example: TURN DIAL TO 5'
  }
};
