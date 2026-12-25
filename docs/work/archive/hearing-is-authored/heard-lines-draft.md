# Heard lines for the standard actions: a draft for David

**Date**: 2026-12-24, session 7b6656. **State**: approved by David on 2026-12-24 (session 7b6656: "b"): all 128 lines ship, as written here.

The player reads one of these when a story says `use action-sounds` and someone they cannot see does something in hearing.

## How to read the tables

- A line is "You hear" and the words in the table: "You hear a click of metal." It is written `{You} {hear} a click of metal.`, so it follows the story's person and tense.
- The line never says who acted. The player cannot see them.
- A `presence-only` line says that there was a noise, and not what the act was. ADR-401 D3 asks for that: a quiet act in the dark is heard as something.
- **Bold** marks a line that ADR-401's loudness table can produce. There are 50. The other 78 are never printed unless a story's own code makes the same sound louder.

## Whisper: `presence-only`, and only in the sound's own room

| Action | full | muffled | fragments | presence-only |
|---|---|---|---|---|
| taking | something being picked up | something being picked up, not clearly | a small scrape | **a small movement** |
| dropping | something being put down | a dull knock | a soft knock | **a small knock** |
| putting | something being set in place | something being set down, not clearly | a soft knock | **a small knock** |
| inserting | something being slid into place | something sliding, not clearly | a short scrape | **a small scrape** |
| removing | something being drawn out | something sliding, not clearly | a short scrape | **a small scrape** |
| giving | something passing from hand to hand | a muffled rustle | a brief rustle | **a small movement** |
| wearing | clothing being put on | a muffled rustle of cloth | a brief rustle of cloth | **a faint rustle** |
| taking off | clothing being taken off | a muffled rustle of cloth | a brief rustle of cloth | **a faint rustle** |
| eating | chewing | muffled chewing | a soft crunch | **a small wet sound** |
| drinking | swallowing | muffled swallowing | a single gulp | **a small wet sound** |
| tying | a knot being pulled tight | something being pulled tight, not clearly | a short creak | **a faint creak** |
| untying | a knot being worked loose | something being worked loose, not clearly | a short creak | **a faint creak** |
| lighting | a flame catching | a muffled hiss | a short hiss | **a faint hiss** |
| extinguishing | a flame going out | a muffled hiss | a short hiss | **a faint hiss** |
| switching on | a switch being pressed | a muffled click | a click | **a faint click** |
| switching off | a switch being pressed | a muffled click | a click | **a faint click** |
| locking | a lock turning | a muffled clunk | a click of metal | **a faint click** |
| unlocking | a lock turning | a muffled clunk | a click of metal | **a faint click** |
| buying | a purchase being settled | a muffled rustle | a brief rustle | **a small movement** |
| emptying | something being emptied out | something spilling, not clearly | a brief patter | **a faint patter** |

## Subdued: `fragments` in the same room, `presence-only` over an open audible way

| Action | full | muffled | fragments | presence-only |
|---|---|---|---|---|
| going | footsteps moving away | muffled footsteps | **a few footsteps** | **a faint tread** |
| entering | someone getting in | muffled movement | **a creak and a shuffle** | **a faint creak** |
| exiting | someone getting out | muffled movement | **a creak and a shuffle** | **a faint creak** |
| climbing | someone climbing | muffled scrabbling | **a scrape and a pause** | **a faint scrape** |
| opening | something being opened | a muffled creak | **a creak** | **a faint creak** |
| closing | something being closed | a muffled thud | **a soft thud** | **a faint thud** |
| pushing | something heavy being pushed | a muffled scrape | **a dragging scrape** | **a faint scrape** |
| pulling | something heavy being pulled | a muffled scrape | **a dragging scrape** | **a faint scrape** |
| throwing | something landing hard | a muffled thump | **a thump** | **a faint thump** |

## Normal: `full` in the same room and over an open audible way, `fragments` two rooms away, `presence-only` through a closed door

`muffled` needs a wall that carries sound, which only a TypeScript story can write.

| Action | full | muffled | fragments | presence-only |
|---|---|---|---|---|
| attacking | **blows being struck** | **muffled blows** | **a thud, then another** | **a dull thud** |
| breaking | **something breaking** | **a muffled crash** | **a crack** | **a dull crack** |
| jumping | **someone landing on both feet** | **a muffled thump** | **a thump** | **a dull thump** |

## Choices for David

1. **How many lines to ship.** (A) The 50 bold lines, and one shared line for the other 78, "You hear something close by.", so that no act prints its sound's id. (B) All 128. Claude would take (A): the 78 would be text no story prints.
2. **Same words for a pair.** Locking and unlocking share their lines, as do switching on and off, lighting and extinguishing, and pushing and pulling. By ear they are the same. Claude would keep that.
3. **The words themselves.** Any line can be changed here.
