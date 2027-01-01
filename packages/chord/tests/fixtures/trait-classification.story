story
  title: Treasure Hunt
  authors:
    Sharpee Platform
  id: trait-classification
  story-version: 0.0.1

define condition loose-treasure: it is a treasure and it is not in the vault
define condition plain-thing: it is a thing and it is not a treasure and it is in the hall

define trait treasure
  phrases en-US
    already-safe:
      That is already in the vault.
    polished:
      It shines.

  on the player polishing while it is in the vault
    refuse already-safe

  on the player polishing while it is not in the vault
    phrase polished

define trait cursed
  on every turn
    phrase whisper when one chance in 1000

  phrases en-US
    whisper:
      Something whispers.

define trait sweepable
  phrases en-US
    swept:
      Swept clean.

  on the player sweeping
    each loose-treasure
      move the match to the vault
    phrase swept

define action appraising
  grammar
    appraise the item
  phrases en-US
    worthless:
      Worthless.
    priceless:
      Priceless.

  on the player appraising while the item is not a treasure
    refuse worthless

  on the player appraising while the item is a treasure
    phrase priceless

define action sweeping
  grammar
    sweep the place

  phrases en-US
    nothing-loose:
      Every treasure is already in the vault.

  on the player sweeping while no loose-treasure
    refuse nothing-loose

define action polishing
  grammar
    polish the item

create the hall
  a room
  sweepable

  A long hall.

create the vault
  a room

  A vault.

create Alex
  a person
  playable
  in the hall

  You.

create a gold coin
  a thing, singular
  treasure
  in the hall

  A gold coin.

create a clay pot
  a thing, singular
  in the hall

  A clay pot.

create a jewel box
  a container, singular
  treasure
  in the hall

  A jewel box.

create an idol
  a thing, singular
  treasure
  cursed while the idol is in the vault
  in the hall

  An idol.

before the game starts
  change the player to Alex
