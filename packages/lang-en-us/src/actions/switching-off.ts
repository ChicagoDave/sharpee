/**
 * Language content for switching off action
 */

export const switchingOffLanguage = {
  actionId: 'if.action.switching_off',
  
  patterns: [
    'switch off [something]',
    'switch [something] off',
    'turn off [something]',
    'turn [something] off',
    'deactivate [something]',
    'stop [something]',
    'power off [something]',
    'power [something] off'
  ],
  
  messages: {
    // Error messages
    'no_target': "Switch off what?",
    'not_visible': "{You} {can't} see {the target}.",
    'not_reachable': "{You} {can't} reach {the target}.",
    'not_switchable': "{capitalize the target} isn't something {you} can switch off.",
    'already_off': "{capitalize the target} {verb:is target} already off.",

    // Success messages
    'switched_off': "{You} {switch} off {the target}.",
    'light_off': "{You} {switch} off {the target}, plunging the area into darkness.",
    'light_off_still_lit': "{You} {switch} off {the target}.",
    'device_stops': "{capitalize the target} powers down with a soft whir.",
    'silence_falls': "{You} {switch} off {the target}. Silence falls.",
    'with_sound': "{You} {switch} off {the target}. {verbatim:sound}",
    'door_closes': "{capitalize the target} switches off and closes.",
    'was_temporary': "{capitalize the target} switches off (it had {remainingTime} seconds left)."
  },
  
  help: {
    description: 'Turn off devices, lights, and other switchable objects.',
    examples: 'turn off lamp, switch radio off, deactivate alarm, stop machine',
    summary: 'TURN OFF/SWITCH OFF - Turn off devices, lights, and other switchable objects. Example: TURN OFF RADIO'
  }
};
