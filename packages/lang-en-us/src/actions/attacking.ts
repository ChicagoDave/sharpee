/**
 * Language content for attacking action
 */

export const attackingLanguage = {
  actionId: 'if.action.attacking',
  
  patterns: [
    'attack [something]',
    'attack [something] with [weapon]',
    'hit [something]',
    'hit [something] with [weapon]',
    'strike [something]',
    'strike [something] with [weapon]',
    'fight [something]',
    'kill [something]',
    'break [something]',
    'destroy [something]',
    'smash [something]'
  ],
  
  messages: {
    // Error messages
    'no_target': "Attack what?",
    'not_visible': "{You} {can't} see {the target}.",
    'not_reachable': "{You} {can't} reach {the target}.",
    'self': "Violence against {yourself} isn't the answer.",
    'attack_ineffective': "{Your} attack has no effect on {the target}.",
    // Per-reason ineffective-attack refusals (platform-issue-sweep Phase 3c):
    // world-model emits reason CODES (requires_weapon | wrong_weapon_type |
    // invulnerable | no_effect), never English; stdlib maps each to one of
    // these templates.
    'attack_requires_weapon': "{You} {need} a weapon to damage {the target}.",
    'attack_wrong_weapon_type': "That weapon won't work on {the target}.",
    'attack_invulnerable': "{capitalize the target} cannot be damaged.",

    // Combat validation errors
    'already_dead': "{capitalize the target} {verb:is target} already dead.",
    'violence_not_the_answer': "Violence is not the answer.",
    // ADR-158: combat.* templates use the formatter chain via the
    // {target} EntityInfo param; CombatService and the attacking action
    // also pass {targetName} (bare string) on the same params block for
    // handler / event-sourcing consumption.
    'combat.cannot_attack': "{You} {can't} attack {the target}.",
    'combat.already_dead': "{capitalize the target} {verb:is target} already dead.",

    // Combat attack outcomes (ADR-072 CombatService)
    'combat.attack.missed': "{You} {swing} at {the target} but miss!",
    'combat.attack.hit': "{You} {hit} {the target} for {damage} damage.",
    'combat.attack.hit_light': "{You} {graze} {the target}, doing {damage} damage.",
    'combat.attack.hit_heavy': "{You} {land} a solid blow on {the target}, dealing {damage} damage!",
    'combat.attack.knocked_out': "{capitalize the target} collapses, unconscious!",
    'combat.attack.killed': "{You} {have} slain {the target}!",

    // Health status descriptions (ADR-072 CombatService)
    'combat.health.healthy': "{capitalize the target} appears uninjured.",
    'combat.health.wounded': "{capitalize the target} {verb:has target} been wounded.",
    'combat.health.badly_wounded': "{capitalize the target} {verb:is target} badly wounded.",
    'combat.health.near_death': "{capitalize the target} {verb:is target} barely clinging to life!",
    'combat.health.unconscious': "{capitalize the target} lies unconscious.",
    'combat.health.dead': "{capitalize the target} {verb:is target} dead.",

    // Special weapon effects (ADR-072 CombatService)
    'combat.special.blessed_weapon': "{Your} blessed weapon burns the undead!",

    // Combat state (ADR-072 CombatService)
    'combat.player_died': "{You} {have} been slain!",

    // Success messages - combat
    'attacked': "{You} {attack} {the target}.",
    'hit_target': "{You} {hit} {the target}.",
    'hit_with': "{You} {hit} {the target} with {the weapon}.",

    // Success messages - breaking/destroying
    'target_broke': "{capitalize the target} breaks!",
    'broke': "{You} {break} {the target}!",
    'target_destroyed': "{capitalize the target} {verb:is target} utterly destroyed!",
    'destroyed': "{You} {destroy} {the target}!",
    'target_damaged': "{capitalize the target} shows signs of damage. ({damage} damage dealt)",

    // Success messages - killing
    'killed_target': "{You} {have} defeated {the target}!",

    // Environmental results
    'items_spilled': "{capitalize the target}'s possessions spill onto the ground.",
  },
  
  help: {
    description: 'Attack creatures or attempt to break objects.',
    examples: 'attack troll, hit goblin with sword, break window, smash vase',
    summary: 'ATTACK/HIT/FIGHT - Attack creatures or attempt to break objects. Example: ATTACK TROLL'
  }
};
