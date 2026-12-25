/**
 * English (US) lines for the sounds of the standard actions: what the player
 * reads of an act by someone they cannot see, in a story that says
 * `use action-sounds`.
 *
 * Each action that makes a sound has a line at each of the four tiers. A line
 * never says who acted. The `presence-only` line says there was a noise, and
 * not what the act was. David approved the wording on 2026-12-24
 * (`docs/work/hearing-is-authored/heard-lines-draft.md`).
 *
 * Public interface: actionSoundMessages.
 * Owner context: `@sharpee/lang-en-us` — sound prose.
 *
 * References: ADR-401 D3 (each sounding action has its own lines).
 */

export const actionSoundMessages: Readonly<Record<string, string>> = {
  // taking
  'sound.heard.if.action.taking.full': '{You} {hear} something being picked up.',
  'sound.heard.if.action.taking.muffled': '{You} {hear} something being picked up, not clearly.',
  'sound.heard.if.action.taking.fragments': '{You} {hear} a small scrape.',
  'sound.heard.if.action.taking.presence-only': '{You} {hear} a small movement.',

  // dropping
  'sound.heard.if.action.dropping.full': '{You} {hear} something being put down.',
  'sound.heard.if.action.dropping.muffled': '{You} {hear} a dull knock.',
  'sound.heard.if.action.dropping.fragments': '{You} {hear} a soft knock.',
  'sound.heard.if.action.dropping.presence-only': '{You} {hear} a small knock.',

  // putting
  'sound.heard.if.action.putting.full': '{You} {hear} something being set in place.',
  'sound.heard.if.action.putting.muffled': '{You} {hear} something being set down, not clearly.',
  'sound.heard.if.action.putting.fragments': '{You} {hear} a soft knock.',
  'sound.heard.if.action.putting.presence-only': '{You} {hear} a small knock.',

  // inserting
  'sound.heard.if.action.inserting.full': '{You} {hear} something being slid into place.',
  'sound.heard.if.action.inserting.muffled': '{You} {hear} something sliding, not clearly.',
  'sound.heard.if.action.inserting.fragments': '{You} {hear} a short scrape.',
  'sound.heard.if.action.inserting.presence-only': '{You} {hear} a small scrape.',

  // removing
  'sound.heard.if.action.removing.full': '{You} {hear} something being drawn out.',
  'sound.heard.if.action.removing.muffled': '{You} {hear} something sliding, not clearly.',
  'sound.heard.if.action.removing.fragments': '{You} {hear} a short scrape.',
  'sound.heard.if.action.removing.presence-only': '{You} {hear} a small scrape.',

  // giving
  'sound.heard.if.action.giving.full': '{You} {hear} something passing from hand to hand.',
  'sound.heard.if.action.giving.muffled': '{You} {hear} a muffled rustle.',
  'sound.heard.if.action.giving.fragments': '{You} {hear} a brief rustle.',
  'sound.heard.if.action.giving.presence-only': '{You} {hear} a small movement.',

  // wearing
  'sound.heard.if.action.wearing.full': '{You} {hear} clothing being put on.',
  'sound.heard.if.action.wearing.muffled': '{You} {hear} a muffled rustle of cloth.',
  'sound.heard.if.action.wearing.fragments': '{You} {hear} a brief rustle of cloth.',
  'sound.heard.if.action.wearing.presence-only': '{You} {hear} a faint rustle.',

  // taking off
  'sound.heard.if.action.taking_off.full': '{You} {hear} clothing being taken off.',
  'sound.heard.if.action.taking_off.muffled': '{You} {hear} a muffled rustle of cloth.',
  'sound.heard.if.action.taking_off.fragments': '{You} {hear} a brief rustle of cloth.',
  'sound.heard.if.action.taking_off.presence-only': '{You} {hear} a faint rustle.',

  // eating
  'sound.heard.if.action.eating.full': '{You} {hear} chewing.',
  'sound.heard.if.action.eating.muffled': '{You} {hear} muffled chewing.',
  'sound.heard.if.action.eating.fragments': '{You} {hear} a soft crunch.',
  'sound.heard.if.action.eating.presence-only': '{You} {hear} a small wet sound.',

  // drinking
  'sound.heard.if.action.drinking.full': '{You} {hear} swallowing.',
  'sound.heard.if.action.drinking.muffled': '{You} {hear} muffled swallowing.',
  'sound.heard.if.action.drinking.fragments': '{You} {hear} a single gulp.',
  'sound.heard.if.action.drinking.presence-only': '{You} {hear} a small wet sound.',

  // tying
  'sound.heard.if.action.tying.full': '{You} {hear} a knot being pulled tight.',
  'sound.heard.if.action.tying.muffled': '{You} {hear} something being pulled tight, not clearly.',
  'sound.heard.if.action.tying.fragments': '{You} {hear} a short creak.',
  'sound.heard.if.action.tying.presence-only': '{You} {hear} a faint creak.',

  // untying
  'sound.heard.if.action.untying.full': '{You} {hear} a knot being worked loose.',
  'sound.heard.if.action.untying.muffled': '{You} {hear} something being worked loose, not clearly.',
  'sound.heard.if.action.untying.fragments': '{You} {hear} a short creak.',
  'sound.heard.if.action.untying.presence-only': '{You} {hear} a faint creak.',

  // lighting
  'sound.heard.if.action.lighting.full': '{You} {hear} a flame catching.',
  'sound.heard.if.action.lighting.muffled': '{You} {hear} a muffled hiss.',
  'sound.heard.if.action.lighting.fragments': '{You} {hear} a short hiss.',
  'sound.heard.if.action.lighting.presence-only': '{You} {hear} a faint hiss.',

  // extinguishing
  'sound.heard.if.action.extinguishing.full': '{You} {hear} a flame going out.',
  'sound.heard.if.action.extinguishing.muffled': '{You} {hear} a muffled hiss.',
  'sound.heard.if.action.extinguishing.fragments': '{You} {hear} a short hiss.',
  'sound.heard.if.action.extinguishing.presence-only': '{You} {hear} a faint hiss.',

  // switching on
  'sound.heard.if.action.switching_on.full': '{You} {hear} a switch being pressed.',
  'sound.heard.if.action.switching_on.muffled': '{You} {hear} a muffled click.',
  'sound.heard.if.action.switching_on.fragments': '{You} {hear} a click.',
  'sound.heard.if.action.switching_on.presence-only': '{You} {hear} a faint click.',

  // switching off
  'sound.heard.if.action.switching_off.full': '{You} {hear} a switch being pressed.',
  'sound.heard.if.action.switching_off.muffled': '{You} {hear} a muffled click.',
  'sound.heard.if.action.switching_off.fragments': '{You} {hear} a click.',
  'sound.heard.if.action.switching_off.presence-only': '{You} {hear} a faint click.',

  // locking
  'sound.heard.if.action.locking.full': '{You} {hear} a lock turning.',
  'sound.heard.if.action.locking.muffled': '{You} {hear} a muffled clunk.',
  'sound.heard.if.action.locking.fragments': '{You} {hear} a click of metal.',
  'sound.heard.if.action.locking.presence-only': '{You} {hear} a faint click.',

  // unlocking
  'sound.heard.if.action.unlocking.full': '{You} {hear} a lock turning.',
  'sound.heard.if.action.unlocking.muffled': '{You} {hear} a muffled clunk.',
  'sound.heard.if.action.unlocking.fragments': '{You} {hear} a click of metal.',
  'sound.heard.if.action.unlocking.presence-only': '{You} {hear} a faint click.',

  // buying
  'sound.heard.if.action.buying.full': '{You} {hear} a purchase being settled.',
  'sound.heard.if.action.buying.muffled': '{You} {hear} a muffled rustle.',
  'sound.heard.if.action.buying.fragments': '{You} {hear} a brief rustle.',
  'sound.heard.if.action.buying.presence-only': '{You} {hear} a small movement.',

  // emptying
  'sound.heard.if.action.emptying.full': '{You} {hear} something being emptied out.',
  'sound.heard.if.action.emptying.muffled': '{You} {hear} something spilling, not clearly.',
  'sound.heard.if.action.emptying.fragments': '{You} {hear} a brief patter.',
  'sound.heard.if.action.emptying.presence-only': '{You} {hear} a faint patter.',

  // going
  'sound.heard.if.action.going.full': '{You} {hear} footsteps moving away.',
  'sound.heard.if.action.going.muffled': '{You} {hear} muffled footsteps.',
  'sound.heard.if.action.going.fragments': '{You} {hear} a few footsteps.',
  'sound.heard.if.action.going.presence-only': '{You} {hear} a faint tread.',

  // entering
  'sound.heard.if.action.entering.full': '{You} {hear} someone getting in.',
  'sound.heard.if.action.entering.muffled': '{You} {hear} muffled movement.',
  'sound.heard.if.action.entering.fragments': '{You} {hear} a creak and a shuffle.',
  'sound.heard.if.action.entering.presence-only': '{You} {hear} a faint creak.',

  // exiting
  'sound.heard.if.action.exiting.full': '{You} {hear} someone getting out.',
  'sound.heard.if.action.exiting.muffled': '{You} {hear} muffled movement.',
  'sound.heard.if.action.exiting.fragments': '{You} {hear} a creak and a shuffle.',
  'sound.heard.if.action.exiting.presence-only': '{You} {hear} a faint creak.',

  // climbing
  'sound.heard.if.action.climbing.full': '{You} {hear} someone climbing.',
  'sound.heard.if.action.climbing.muffled': '{You} {hear} muffled scrabbling.',
  'sound.heard.if.action.climbing.fragments': '{You} {hear} a scrape and a pause.',
  'sound.heard.if.action.climbing.presence-only': '{You} {hear} a faint scrape.',

  // opening
  'sound.heard.if.action.opening.full': '{You} {hear} something being opened.',
  'sound.heard.if.action.opening.muffled': '{You} {hear} a muffled creak.',
  'sound.heard.if.action.opening.fragments': '{You} {hear} a creak.',
  'sound.heard.if.action.opening.presence-only': '{You} {hear} a faint creak.',

  // closing
  'sound.heard.if.action.closing.full': '{You} {hear} something being closed.',
  'sound.heard.if.action.closing.muffled': '{You} {hear} a muffled thud.',
  'sound.heard.if.action.closing.fragments': '{You} {hear} a soft thud.',
  'sound.heard.if.action.closing.presence-only': '{You} {hear} a faint thud.',

  // pushing
  'sound.heard.if.action.pushing.full': '{You} {hear} something heavy being pushed.',
  'sound.heard.if.action.pushing.muffled': '{You} {hear} a muffled scrape.',
  'sound.heard.if.action.pushing.fragments': '{You} {hear} a dragging scrape.',
  'sound.heard.if.action.pushing.presence-only': '{You} {hear} a faint scrape.',

  // pulling
  'sound.heard.if.action.pulling.full': '{You} {hear} something heavy being pulled.',
  'sound.heard.if.action.pulling.muffled': '{You} {hear} a muffled scrape.',
  'sound.heard.if.action.pulling.fragments': '{You} {hear} a dragging scrape.',
  'sound.heard.if.action.pulling.presence-only': '{You} {hear} a faint scrape.',

  // throwing
  'sound.heard.if.action.throwing.full': '{You} {hear} something landing hard.',
  'sound.heard.if.action.throwing.muffled': '{You} {hear} a muffled thump.',
  'sound.heard.if.action.throwing.fragments': '{You} {hear} a thump.',
  'sound.heard.if.action.throwing.presence-only': '{You} {hear} a faint thump.',

  // attacking
  'sound.heard.if.action.attacking.full': '{You} {hear} blows being struck.',
  'sound.heard.if.action.attacking.muffled': '{You} {hear} muffled blows.',
  'sound.heard.if.action.attacking.fragments': '{You} {hear} a thud, then another.',
  'sound.heard.if.action.attacking.presence-only': '{You} {hear} a dull thud.',

  // breaking
  'sound.heard.if.action.breaking.full': '{You} {hear} something breaking.',
  'sound.heard.if.action.breaking.muffled': '{You} {hear} a muffled crash.',
  'sound.heard.if.action.breaking.fragments': '{You} {hear} a crack.',
  'sound.heard.if.action.breaking.presence-only': '{You} {hear} a dull crack.',

  // jumping
  'sound.heard.if.action.jumping.full': '{You} {hear} someone landing on both feet.',
  'sound.heard.if.action.jumping.muffled': '{You} {hear} a muffled thump.',
  'sound.heard.if.action.jumping.fragments': '{You} {hear} a thump.',
  'sound.heard.if.action.jumping.presence-only': '{You} {hear} a dull thump.',
};
