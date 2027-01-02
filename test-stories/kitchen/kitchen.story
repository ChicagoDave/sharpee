## The Kitchen: feelings and moods (ADR-423 changes 30 and 31), and what
## changes a feeling (D12). One room and five people. What it has to let the
## tests prove is in kitchen.test-set.md.

story
  title: The Kitchen
  authors:
    The Sharpee test suite
  id: kitchen
  story-version: 1.0.0

create the Kitchen
  a room, dark while the shutters are shut

  Copper pans, a long table, and a slate by the door.

create Alex
  a person, night-vision
  playable
  in the Kitchen
  carries the silver spoon

  You are here to help.

before the game starts
  change Hale's mood to sad
  change the player to Alex

define sequence morning
  at turn 3
    change Hale's mood to cheerful
    phrase hale-whistles

create the silver spoon
  a thing, singular

  Good silver.

create Bram
  a person
  in the Kitchen
  mood calm
  is wary of Tansy
  somewhat likes Tansy
  strongly dislikes the broth
  knows the-fire, witnessed, certain
  hates the-fire
  trusts the player
  is wary of Hale while the kitchen lamp is not lit

  The pot boy.

  after seeing anyone taking the silver spoon
    make Bram stop trusting the one who acts
    phrase bram-frowns

  after seeing Tansy giving anything to the player
    make Bram trust Tansy

  phrase detail while Bram trusts Tansy:
    He has kept a chair free beside him.

  phrase detail while Bram does not trust Tansy:
    He watches the door.

create Tansy
  a person
  in the Kitchen
  mood calm
  carries the currant bun

  goal share-the-bun, high, once
    active when the crock is open
    give the currant bun to Alex

  She has flour to the elbows.

  on the player touching
    make Bram trust Tansy
    phrase tansy-thanks

create Hale
  a person
  in the Kitchen
  mood calm
  states, reversible: unarmed, armed

  influence menace, passive, room while Hale is armed
    makes them dislike Hale
    phrase bram-stiffens on witnessed

  He brings the coal.

  on the player touching while Hale is sad
    phrase hale-sighs

  on the player touching while Hale is not sad
    make Bram neutral toward Tansy
    phrase hale-gossips

create Merneb
  a person
  in the Kitchen
  mood calm

  He sleeps by the range.

create the cook
  a person
  in the Kitchen
  mood calm
  is wary of Alex

  She runs the place.

  on the player touching
    phrase cook-wary when the cook is wary of Alex
    phrase cook-likes when the cook likes Alex
    phrase cook-tansy when the cook is neutral toward Tansy

create the broth
  a thing, singular, scenery
  in the Kitchen

  Grey, with a skin on it.

  on the player touching
    make Bram stop disliking the broth
    make Bram stop being wary of Tansy
    phrase broth-stirred

create the brass bell
  a thing, singular, scenery
  in the Kitchen

  For the servants.

  on the player touching
    change Merneb's mood to angry
    phrase bell-rings
    phrase merneb-angry when Merneb is angry
    phrase merneb-calm when Merneb is calm

create the slate
  a thing, singular, scenery
  in the Kitchen

  on the player examining
    phrase slate-head
    phrase slate-wary when Bram is wary of Tansy
    phrase slate-likes when Bram likes Tansy
    phrase slate-trusts when Bram trusts Tansy
    phrase slate-nothing when Bram is neutral toward Tansy
    phrase slate-broth when Bram dislikes the broth
    phrase slate-fire when Bram hates the-fire

create the currant bun
  a thing, singular

  Still warm.

create the kitchen lamp
  a thing, singular, scenery, light-source, switchable
  in the Kitchen

  It hangs over the table.

create the shutters
  a thing, plural, scenery
  in the Kitchen
  states, reversible: folded, shut

  on the player touching while the shutters are folded
    change the shutters to shut
    phrase shutters-shut

  on the player touching while the shutters are shut
    change the shutters to folded
    phrase shutters-folded

create the poker
  a thing, singular, scenery
  in the Kitchen

  on the player touching while Hale is unarmed
    change Hale to armed
    phrase hale-takes-poker

  on the player touching while Hale is armed
    change Hale to unarmed
    phrase hale-puts-poker

create the crock
  a container, singular, scenery, openable
  in the Kitchen

create the ledger
  a thing, singular, scenery
  in the Kitchen

  on the player examining
    phrase ledger-head
    phrase ledger-wary when Bram is wary of Hale
    phrase ledger-easy when Bram is not wary of Hale
    phrase ledger-dislikes when Bram dislikes Hale
    phrase ledger-trusts when Bram trusts the player
    phrase ledger-doubts when Bram does not trust the player

define phrases en-US
  bram-frowns:
    Bram frowns at the spoon.
  bram-stiffens:
    Backs stiffen all around the table.
  shutters-shut:
    The shutters bang to, and the kitchen is black.
  shutters-folded:
    The shutters fold back.
  hale-takes-poker:
    Hale takes up the poker.
  hale-puts-poker:
    Hale puts the poker down.
  ledger-head:
    Bram's own page.
  ledger-wary:
    Watch Hale in this light.
  ledger-easy:
    Hale is all right.
  ledger-dislikes:
    Do not care for Hale.
  ledger-trusts:
    Alex is honest.
  ledger-doubts:
    Count the spoons after Alex.
  tansy-thanks:
    "You tell Bram I don't bite," says Tansy. Bram has heard.
  hale-sighs:
    Hale only sighs.
  hale-gossips:
    "Him and Tansy? They hardly know each other now," says Hale.
  hale-whistles:
    Hale begins to whistle.
  cook-wary:
    The cook keeps the knives on her side of the table.
  cook-likes:
    The cook pats your hand.
  cook-tansy:
    She has no opinion of Tansy.
  broth-stirred:
    Tansy has salted it, and now it smells of dinner. Bram takes a second look at both of them.
  bell-rings:
    The bell clangs.
  merneb-angry:
    Merneb sits up and swears.
  merneb-calm:
    Merneb sleeps on.
  slate-head:
    Somebody has chalked up what Bram thinks.
  slate-wary:
    Wary of Tansy.
  slate-likes:
    Likes Tansy.
  slate-trusts:
    Trusts Tansy.
  slate-nothing:
    Nothing about Tansy.
  slate-broth:
    Dislikes the broth.
  slate-fire:
    Hates the fire.
