story
  title: Traits
  id: tr-traits
  story-version: 0.0.1
  authors:
    Test Story
  description: A trait that several things share.

create the Yard
  a room

  A yard.

define trait wound
  data
    turns: number
    maker: name
  states, reversible: slack, tight

  on the player pulling
    phrase wind-turns with turns = its turns
    change it to tight
  end on

  phrases en-US
    wind-turns:
      It takes {number:turns} turns.
end trait

create the clock
  a thing, singular, scenery, pullable, wound with turns 3 and maker Tompion
  in the Yard

  A clock.

create the toy
  a thing, singular, scenery, pullable, wound with turns 9 and maker nobody
  in the Yard
  states: whole, dented

  A toy.

  after the player touching
    change the toy to dented
  end after

create Ives
  a person, proper
  playable
  in the Yard

  You.

define condition wound-up: it is a wound and it is tight

define action asking
  grammar
    ask all
  phrase clock-tight when the clock is tight
  phrase toy-tight when the toy is tight
  phrase toy-dented when the toy is dented
  phrase some-wound when any wound-up
  phrase done

define phrases en-US
  clock-tight:
    The clock is tight.
  toy-tight:
    The toy is tight.
  toy-dented:
    The toy is dented.
  some-wound:
    Something is wound up.
  done:
    That is all.

before the game starts
  change the player to Ives
end before
