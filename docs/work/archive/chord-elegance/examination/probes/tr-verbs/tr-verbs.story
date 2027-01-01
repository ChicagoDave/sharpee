story
  title: Verbs
  id: tr-verbs
  story-version: 0.0.1
  authors:
    Test Story
  description: Verbs of the story's own, and what answers them.

create the Yard
  a room, echoing
  north to the Shed

  A yard.

create the Shed
  a room

  A shed.

create the jar
  a thing, singular, pourable
  in the Yard

  A jar.

create the bowl
  a thing, singular, fillable
  in the Yard

  A bowl.

create Rook
  a person, proper
  pronouns ze
  in the Yard

  Rook.

create Ives
  a person, proper
  playable
  in the Yard

  You.

define trait pourable
  on the player pouring
    phrase jar-answers
  end on
end trait

define trait fillable
  on the player pouring
    phrase bowl-answers
  end on
end trait

define trait echoing
  on the player hooting
    phrase yard-answers
  end on
end trait

define action pouring
  grammar
    pour the item into the target
  the item must be reachable
  the target must be reachable
  otherwise refuse no-pour

define action hooting
  grammar
    hoot
  otherwise refuse no-echo

define action spinning
  grammar
    spin the direction
  directions
    left or l
    right or r
  phrase spun-left when the direction is left
  phrase spun-right when the direction is right

define action lurking
  grammar
    lurk under the target
      means position under
    lurk behind the target
      means position behind
  the target must be visible
  phrase lurks-under when the position is under
  phrase lurks-behind when the position is behind

define action whistling while the player is in the Shed
  grammar
    whistle
  phrase whistled

define action keying
  grammar
    key the code
  the code is a topic
  otherwise refuse wrong-code
  about "1234":
    phrase right-code

extend action taking
  grammar
    snag the item

remove from action taking
  get the item

define pronouns ze
  subject ze
  object zir
  possessive zir
  possessive-pronoun zirs
  reflexive zirself
end pronouns

define phrases en-US
  jar-answers:
    The jar gives up its water.
  bowl-answers:
    The bowl fills.
  yard-answers:
    The yard hoots back.
  no-pour:
    You can't pour that.
  no-echo:
    You hoot. Nothing.
  spun-left:
    You spin left.
  spun-right:
    You spin right.
  lurks-under:
    You lurk under it.
  lurks-behind:
    You lurk behind it.
  whistled:
    You whistle.
  wrong-code:
    Wrong.
  right-code:
    Click.

before the game starts
  change the player to Ives
end before
