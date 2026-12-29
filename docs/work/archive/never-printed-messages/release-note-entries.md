# Release note entries from the plan for issue 1049

These entries are for the next release note.

## 275 phrase names are gone

Sharpee never printed these phrases, so an override of one did nothing. The names no longer exist, and a story that overrides one stops compiling with an unknown-name error. Take the override out: nothing the player sees changes.

- **About** (20): `about-about-header`, `about-game-info`, `about-game-info-simple`, `about-description`, `about-copyright`, `about-license`, `about-website`, `about-contact`, `about-credits-header`, `about-credits-list`, `about-special-thanks`, `about-dedication`, `about-acknowledgments`, `about-engine-info`, `about-technical-info`, `about-play-stats`, `about-session-info`, `about-about-footer`, `about-enjoy-game`, `about-about-compact`
- **Asking** (11): `asking-no-topic`, `asking-shrugs`, `asking-no-idea`, `asking-confused`, `asking-responds`, `asking-explains`, `asking-already-told`, `asking-remembers`, `asking-not-yet`, `asking-must-do-first`, `asking-earned-trust`
- **Attacking** (36): `attacking-not-holding-weapon`, `attacking-indestructible`, `attacking-need-weapon-to-damage`, `attacking-wrong-weapon-type`, `attacking-combat-not-hostile`, `attacking-combat-no-target`, `attacking-combat-target-unconscious`, `attacking-combat-need-weapon`, `attacking-combat-defend-blocked`, `attacking-combat-defend-parried`, `attacking-combat-defend-dodged`, `attacking-combat-special-sword-glows`, `attacking-combat-special-sword-stops-glowing`, `attacking-combat-started`, `attacking-combat-ended`, `attacking-combat-player-resurrected`, `attacking-attacked-with`, `attacking-hit-blindly`, `attacking-struck`, `attacking-struck-with`, `attacking-punched`, `attacking-kicked`, `attacking-unarmed-attack`, `attacking-target-shattered`, `attacking-smashed`, `attacking-shattered`, `attacking-killed-blindly`, `attacking-passage-revealed`, `attacking-debris-created`, `attacking-defends`, `attacking-dodges`, `attacking-retaliates`, `attacking-flees`, `attacking-peaceful-solution`, `attacking-no-fighting`, `attacking-unnecessary-violence`
- **Climbing** (5): `climbing-too-high`, `climbing-too-dangerous`, `climbing-need-equipment`, `climbing-too-slippery`, `climbing-nothing-to-climb`
- **Closing** (1): `closing-cant-reach`
- **Drinking** (3): `drinking-not-visible`, `drinking-not-reachable`, `drinking-some-remains`
- **Eating** (5): `eating-not-visible`, `eating-not-reachable`, `eating-eaten-portion`, `eating-satisfying`, `eating-tasted`
- **Entering** (5): `entering-too-full`, `entering-cant-enter`, `entering-not-here`, `entering-too-small`, `entering-occupied`
- **Examining** (10): `examining-not-visible`, `examining-cant-see`, `examining-description`, `examining-brief-description`, `examining-no-description`, `examining-container-open`, `examining-container-closed`, `examining-container-empty`, `examining-worn-by-you`, `examining-worn-by-other`
- **Exiting** (3): `exiting-cant-exit`, `exiting-exit-blocked`, `exiting-must-stand-first`
- **Giving** (5): `giving-not-holding`, `giving-recipient-not-visible`, `giving-recipient-not-reachable`, `giving-refuses`, `giving-accepts`
- **Going** (9): `going-room-description`, `going-contents-list`, `going-moved`, `going-cant-go-through`, `going-already-there`, `going-nowhere-to-go`, `going-need-light`, `going-went`, `going-arrived`
- **Help** (6): `help-unknown-topic`, `help-help-movement`, `help-help-objects`, `help-help-special`, `help-stuck-help`, `help-help-footer`
- **Inserting** (3): `inserting-not-held`, `inserting-not-insertable`, `inserting-wont-fit`
- **Inventory** (8): `inventory-empty`, `inventory-item-list`, `inventory-inventory-header`, `inventory-carrying-count`, `inventory-wearing-count`, `inventory-burden-light`, `inventory-burden-heavy`, `inventory-burden-overloaded`
- **Listening** (3): `listening-not-visible`, `listening-ambient-sounds`, `listening-listened-environment`
- **Locking** (1): `locking-cant-reach`
- **Looking** (1): `looking-you-see`
- **Opening** (2): `opening-revealing`, `opening-cant-reach`
- **Pulling** (2): `pulling-not-visible`, `pulling-not-reachable`
- **Pushing** (5): `pushing-not-visible`, `pushing-not-reachable`, `pushing-too-heavy`, `pushing-pushed-nudged`, `pushing-wont-budge`
- **Putting** (1): `putting-not-held`
- **Quitting** (4): `quitting-quit-and-saved`, `quitting-final-score`, `quitting-final-stats`, `quitting-achievements-earned`
- **Removing** (1): `removing-cant-reach`
- **Restarting** (3): `restarting-restart-requested`, `restarting-starting-over`, `restarting-new-game`
- **Restoring** (18): `restoring-game-restored`, `restoring-game-loaded`, `restoring-restore-successful`, `restoring-welcome-back`, `restoring-restore-details`, `restoring-quick-restore`, `restoring-resuming-game`, `restoring-restore-failed`, `restoring-save-not-found`, `restoring-corrupt-save`, `restoring-incompatible-save`, `restoring-confirm-restore`, `restoring-unsaved-progress`, `restoring-available-saves`, `restoring-no-saves-available`, `restoring-choose-save`, `restoring-import-save`, `restoring-save-imported`
- **Saving** (15): `saving-game-saved`, `saving-game-saved-as`, `saving-save-successful`, `saving-save-slot`, `saving-overwrite-save`, `saving-save-details`, `saving-quick-save`, `saving-auto-save`, `saving-save-failed`, `saving-no-save-slots`, `saving-confirm-overwrite`, `saving-save-reminder`, `saving-saved-locally`, `saving-saved-to-cloud`, `saving-save-exported`
- **Searching** (3): `searching-not-visible`, `searching-not-reachable`, `searching-found-items`
- **Showing** (2): `showing-not-carrying`, `showing-viewer-not-visible`
- **Sleeping** (13): `sleeping-slept`, `sleeping-dozed-off`, `sleeping-fell-asleep`, `sleeping-brief-nap`, `sleeping-deep-sleep`, `sleeping-slept-fitfully`, `sleeping-cant-sleep-here`, `sleeping-too-dangerous-to-sleep`, `sleeping-already-well-rested`, `sleeping-woke-refreshed`, `sleeping-disturbed-sleep`, `sleeping-nightmares`, `sleeping-peaceful-sleep`
- **Smelling** (6): `smelling-not-visible`, `smelling-room-scents`, `smelling-musty-scent`, `smelling-fresh-scent`, `smelling-smelled`, `smelling-smelled-environment`
- **Switching off** (3): `switching-off-not-visible`, `switching-off-not-reachable`, `switching-off-switched-off`
- **Switching on** (3): `switching-on-not-visible`, `switching-on-not-reachable`, `switching-on-switched-on`
- **Talking** (2): `talking-acknowledges`, `talking-greets-back`
- **Telling** (10): `telling-no-topic`, `telling-told`, `telling-informed`, `telling-interested`, `telling-very-interested`, `telling-grateful`, `telling-already-knew`, `telling-bored`, `telling-dismissive`, `telling-ignores`
- **Throwing** (3): `throwing-not-holding`, `throwing-target-not-visible`, `throwing-thrown-at`
- **Touching** (2): `touching-not-visible`, `touching-not-reachable`
- **Turning** (22): `turning-not-visible`, `turning-not-reachable`, `turning-wearing-it`, `turning-dial-turned`, `turning-dial-set`, `turning-dial-adjusted`, `turning-knob-turned`, `turning-knob-clicks`, `turning-knob-toggled`, `turning-wheel-turned`, `turning-crank-turned`, `turning-mechanism-grinds`, `turning-requires-more-turns`, `turning-mechanism-activated`, `turning-valve-opened`, `turning-valve-closed`, `turning-flow-changes`, `turning-key-needs-lock`, `turning-key-turned`, `turning-rotated`, `turning-spun`, `turning-nothing-happens`
- **Undoing** (4): `undoing-undo-success`, `undoing-undo-to-turn`, `undoing-undo-failed`, `undoing-nothing-to-undo`
- **Unlocking** (2): `unlocking-cant-reach`, `unlocking-still-locked`
- **Version** (1): `version-version-compact`
- **Waiting** (11): `waiting-waited`, `waiting-waited-patiently`, `waiting-nothing-happens`, `waiting-waited-in-vehicle`, `waiting-waited-for-event`, `waiting-waited-anxiously`, `waiting-waited-briefly`, `waiting-something-approaches`, `waiting-time-runs-out`, `waiting-patience-rewarded`, `waiting-grows-restless`
- **Wearing** (2): `wearing-not-held`, `wearing-hands-full`

## Some replies say more exactly what happened

- A verb Sharpee does not know is named: `I don't know the verb "xyzzy".` instead of `I don't understand that.` Its phrase is `parser-unknown-verb`. A story that overrides `parser-command-failed` to change this reply should override the new one too; `parser-command-failed` still prints for other lines that are not understood.
- INSERT COIN IN BOX prints `You insert the coin into the box.` (`inserting-inserted`). PUT COIN IN BOX still prints `putting-put-in`.
- Getting off a supporter prints `You get off the bench.` (`exiting-exited-from`) instead of `You get out of the bench.`
- NIBBLE, DEVOUR and MUNCH print a line of their own (`eating-nibbled`, `eating-devoured`, `eating-munched`) when no line about taste, servings or hunger applies.
- Spiritually blessed weapons announce hits against the undead (`attacking-combat-special-blessed-weapon`).
- When someone other than the player is killed and drops what they carried, a line says so (`attacking-items-spilled`).

## Chord Ava: the Language tab no longer marks phrases that never print

Every phrase in the list now prints somewhere, so the note "Sharpee never prints this phrase" is gone. The menu of which phrases to list has two choices, "All phrases" and "Overridden phrases".

When this ships, change the help page for the Language tab to match (`website/src/app/chord-writer/language/content.mdx`): take out the paragraph about the note, and two of the four choices in the menu.
