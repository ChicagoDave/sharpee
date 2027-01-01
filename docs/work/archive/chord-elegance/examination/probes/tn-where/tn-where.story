story
  title: Where
  id: tn-where
  story-version: 0.0.1
  authors:
    Test Story
  description: What the story says a thing is in, and what the player can do about it.

create the Yard
  a room
  north to the Shed

  A yard.

create the Shed
  a room

  A shed.

create the coin
  a thing, singular
  in the Yard

  A coin.

create the tin
  a container, singular, openable
  in the Yard

  A tin.

create the pin
  a thing, singular, concealed
  in the tin

  A pin.

create the pouch
  a container, singular, openable, starts open
  in the Yard

  A pouch.

create the letter
  a thing, singular
  in the pouch

  A letter.

create the bench
  a supporter, singular, scenery
  holds 2
  in the Yard

  A bench.

create the dish
  a thing, singular, scenery
  on the bench

  A dish.

create the crumb
  a thing, singular, unlisted
  in the Yard

  A crumb.

create the voice
  a person, unlisted
  in the Yard

  A voice.

create the locket
  a thing, singular
  in the Shed

  A locket.

create the bee
  a thing, singular, concealed
  in the ivy

  A bee.

create the ivy
  a thing, singular of ivies, scenery
  in the Yard and the Shed

  Ivy, everywhere.

create Dagny
  a person, proper
  in the Yard
  carries the locket

  Dagny.

create Ives
  a person, proper
  playable
  starts in the Yard

  You.

create the lever
  a thing, singular, scenery, pullable
  in the Yard

  A lever.

  after the player pulling
    move the coin to the tin
  end after

define action asking-where
  grammar
    where
  phrase coin-yard when the coin is in the Yard
  phrase coin-held when the player has the coin
  phrase coin-tin when the coin is in the tin
  phrase letter-held when the player has the letter
  phrase letter-seen when the player can see the letter
  phrase letter-pouch when the letter is in the pouch
  phrase locket-shed when the locket is in the Shed
  phrase locket-dagny when Dagny has the locket
  phrase dish-in when the dish is in the bench
  phrase asked

define phrases en-US
  coin-yard:
    The coin is in the Yard.
  coin-held:
    The player has the coin.
  coin-tin:
    The coin is in the tin.
  letter-held:
    The player has the letter.
  letter-seen:
    The player can see the letter.
  letter-pouch:
    The letter is in the pouch.
  locket-shed:
    The locket is in the Shed.
  locket-dagny:
    Dagny has the locket.
  dish-in:
    The dish is in the bench.
  asked:
    That is all.

before the game starts
  change the player to Ives
end before
