story
  title: Asks
  id: cn-asks
  story-version: 0.0.1
  authors:
    Test Story
  description: Every way of asking what is so.
  states: morning, evening

create the Yard
  a room
  north to the Shed

  A yard.

create the Shed
  a room, dark

  A shed.

create the coin
  a thing, singular, minted
  in the Yard
  states, reversible: dull, bright

  A coin.

create the medal
  a thing, singular, minted
  in the Yard

  A medal.

create the hat
  a thing, singular, wearable
  in the Yard

  A hat.

create the box
  a container, singular of boxes, openable
  in the Yard

  A box.

create the bell
  a thing, singular, loud
  in the Yard

  A bell.

create Rook
  a person, proper, listener
  in the Yard
  counter coins starts 3

  Rook.

create Ives
  a person, proper
  playable
  in the Yard

  You.

define trait minted
  data
    worth: optional number
end trait

define condition in-hand: it is a minted and the player has it
define condition ready: the player wears the hat and not (the coin is dull or the story is evening)

define action asking-all
  grammar
    ask all
  phrase coin-minted when the coin is a minted
  phrase coin-here when the coin is here
  phrase coin-dull when the coin is dull
  phrase box-closed when the box is closed
  phrase has-coin when the player has the coin
  phrase sees-coin when the player can see the coin
  phrase reaches-coin when the player can reach the coin
  phrase hears-bell when Rook can hear the bell
  phrase rook-rich when Rook's coins is at least 3
  phrase same-room when Rook is in the player's location
  phrase any-hand when any in-hand
  phrase no-hand when no in-hand
  phrase is-ready when ready
  phrase lucky when one chance in 1
  phrase done

define action shining
  grammar
    shine
  change the coin to bright

define phrases en-US
  coin-minted:
    The coin is minted.
  coin-here:
    The coin is here.
  coin-dull:
    The coin is dull.
  box-closed:
    The box is closed.
  has-coin:
    You have the coin.
  sees-coin:
    You can see the coin.
  reaches-coin:
    You can reach the coin.
  hears-bell:
    Rook can hear the bell.
  rook-rich:
    Rook has three coins.
  same-room:
    Rook is with you.
  any-hand:
    Something minted is in your hand.
  no-hand:
    Nothing minted is in your hand.
  is-ready:
    You are ready.
  lucky:
    You are lucky.
  done:
    That is all.

before the game starts
  change the player to Ives
end before
