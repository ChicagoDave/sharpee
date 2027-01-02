## The Guild Hall: goals, influences, losing face and a burden (ADR-423
## changes 32, 33, 34 and 37). What it has to let the tests prove is in
## guild-hall.test-set.md.

story
  title: The Guild Hall
  authors:
    The Sharpee test suite
  id: guild-hall
  story-version: 1.0.0

create the Guild Hall
  a room
  south to the Courtyard
  down to the Cellar

  A long room with banners, and a draught.

create the Courtyard
  a room
  north to the Guild Hall

  Cobbles and a pump.

create the Cellar
  a room
  up to the Guild Hall

  Barrels, and somebody's breath.

create the Treasure Room
  a room

  No door that anyone admits to.

create Alex
  a person
  playable
  in the Guild Hall

  You are here to listen.

before the game starts
  change the player to Alex

define fact the name
  dunn
  laird

## ---- a goal that changes something, and runs once

create the gong
  a thing, singular, scenery
  in the Guild Hall
  states, reversible: quiet, struck

  on the player touching while the gong is quiet
    change the gong to struck
    phrase gong-booms

  on the player touching while the gong is struck
    change the gong to quiet
    phrase gong-stilled

create the factor
  a person
  in the Courtyard
  mood calm
  states: biding, grumbling

  He counts water skins.

  goal turn-us-back, high, once
    active when the gong is struck
    seek Zaynab
    say factor-complains to Zaynab
    change the factor to grumbling
    make the factor dislike Zaynab

  goal go-back, medium
    active when the gong is quiet and the factor is grumbling
    move to the Courtyard

  phrase detail while the factor is grumbling:
    He is grumbling.

  phrase detail while the factor dislikes Zaynab:
    He will not look at Zaynab.

create Zaynab
  a person
  in the Guild Hall
  mood calm

  She has the map.

## ---- a goal that works for a result

create the fan
  a thing, singular, scenery
  in the Guild Hall
  states, reversible: shut, spread

  on the player touching while the fan is shut
    change the fan to spread
    phrase fan-opens

  on the player touching while the fan is spread
    change the fan to shut
    phrase fan-closes

create the ribbon
  a thing, singular, scenery
  in the Guild Hall

  on the player touching while not Priya trusts Lionel
    make Priya trust Lionel
    phrase priya-softens

  on the player touching while Priya trusts Lionel
    make Priya stop trusting Lionel
    phrase priya-hardens

create Lionel
  a person
  in the Guild Hall
  mood calm

  goal win-priya-over, medium, repeating while not Priya trusts Lionel
    active when the fan is spread
    act lionel-leans
    act lionel-sighs when Priya is wary of Lionel
    act lionel-straightens

create Priya
  a person
  in the Guild Hall
  mood calm

  on the player touching
    make Priya wary of Lionel
    phrase priya-stiffens

## ---- a goal that puts somebody somewhere

create the silver spoon
  a thing, singular
  in the Guild Hall

create the thief
  a person
  in the Cellar
  mood calm

  goal stash-the-loot, high
    active when the thief has the silver spoon
    move the thief to the Treasure Room
    drop the silver spoon

  after the player giving the silver spoon to the thief
    phrase thief-grins

## ---- an influence that holds while something is so

create the letter
  a thing, singular, scenery
  in the Guild Hall

  on the player touching while Vivian is accused
    change Vivian to cleared
    phrase letter-clears

  on the player touching while Vivian is cleared
    change Vivian to accused
    phrase letter-damns

create Vivian
  a person
  in the Guild Hall
  mood calm
  states, reversible: cleared, accused

  influence misery, passive, room while Vivian is accused
    makes mood sad
    phrase vivian-misery on witnessed
    phrase vivian-brightens on expired

## ---- losing face

create the ledger
  a thing, singular, scenery
  in the Guild Hall

  on the player touching
    make Ansgar know the-debt
    phrase ledger-read

create Ansgar
  a person
  in the Guild Hall
  mood calm

  goal settle-the-debt, high
    active when Ansgar knows the-debt
    say ansgar-owns-up to Brite
    Ansgar admits fault

  on the player touching
    Ansgar backs down
    phrase ansgar-steps-back

create Brite
  a person
  in the Guild Hall
  mood calm

  She has red hands.

  phrase detail while Brite knows ansgars-fault:
    She has not taken her eyes off him since.

  phrase detail while Brite knows ansgars-climbdown:
    She saw him step back.

define topic Ansgar admits fault as ansgars-fault

define topic Ansgar backs down as ansgars-climbdown

## ---- a burden

create Dunn
  a person, very remorseful
  in the Guild Hall
  mood calm
  thinks the name is laird, certain, witnessed
  knows secret, witnessed, certain
  burdened by secret

define topics for Dunn
  about "the secret", "his name":
    phrase dunn-lies when Dunn is clear
    phrase dunn-lies-again when Dunn is burdened
    phrase dunn-breaks when Dunn is breaking

define phrase dunn-lies, claims the name is dunn
  "Dunn," he says, pat.

define phrase dunn-lies-again, claims the name is dunn
  "Dunn. I told you."

define phrase dunn-breaks, claims the name is laird
  "Laird," he says. "It's Laird."

define phrases en-US
  gong-booms:
    The gong booms.
  gong-stilled:
    You lay a hand on the gong, and it is still.
  factor-complains:
    "We have to turn back," the factor tells Zaynab.
  fan-opens:
    The fan is open.
  fan-closes:
    The fan is shut.
  priya-softens:
    Priya ties the ribbon, and smiles at Lionel.
  priya-hardens:
    Priya takes the ribbon off.
  priya-stiffens:
    Priya stiffens.
  lionel-leans:
    Lionel leans on the back of Priya's chair.
  lionel-sighs:
    Lionel sighs at the back of her head.
  lionel-straightens:
    Lionel straightens his cuffs.
  thief-grins:
    The thief grins.
  letter-clears:
    The letter clears Vivian.
  letter-damns:
    The letter will not do. Vivian stands accused.
  vivian-misery:
    Vivian's misery fills the hall.
  vivian-brightens:
    The air in the hall is lighter.
  ledger-read:
    You read the debt out.
  ansgar-owns-up:
    "It was me," says Ansgar.
  ansgar-steps-back:
    You put a hand on his arm.
