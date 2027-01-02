story
  title: Zoo Actions Fixture
  authors:
    Sharpee Platform
  id: zoo-actions
  story-version: 0.0.1
  description: design.md 3.4 + ownership package - dispatch actions, trait states, owner scores.
  use scoring

create the Petting Zoo
  a room

  A straw-floored yard full of amiable animals.

create Alex
  a person
  playable
  starts in the Petting Zoo

  You.

define action petting
  grammar
    pet the animal
    scratch the animal
  the animal must be reachable
  default responses
    nothing named:
      phrase pet-what
    no answer:
      phrase cant-pet

  phrases en-US
    pet-what:
      Pet what?
    cant-pet:
      {capitalize the animal} {verb:isn't animal} the sort of thing you can pet.

define action feeding
  grammar
    feed the animal
  the animal must be reachable
  default responses
    nothing named:
      phrase feed-what
    no answer:
      phrase not-hungry

  phrases en-US
    feed-what:
      Feed what?
    not-hungry:
      {capitalize the animal} {verb:doesn't animal} want feeding.

define trait pettable
  data
    kind: one of goats, rabbits, parrot, snake
  score petted worth 5

  phrases en-US
    pet-goats:
      The pygmy goats crowd around, bleating happily as you scratch behind their ears.
    pet-rabbits:
      Biscuit and Marmalade twitch their noses and lean into your hand. Soft!
    pet-parrot:
      The parrot tilts its head and lets you smooth its feathers, watching you sideways.
    glass-way:
      You press your hand to the glass. The snake regards you coolly from the other side.

  on the player petting while kind is snake
    refuse glass-way

  on the player petting while kind is not snake
    emit petted
    award petted
    select on kind
      when goats
        phrase pet-goats
      when rabbits
        phrase pet-rabbits
      when parrot
        phrase pet-parrot

define trait feedable
  data
    food: entity
  feedable states, reversible: hungry, content

  phrases en-US
    no-food:
      You have nothing {the animal} would want to eat.
    already-fed:
      {capitalize the animal} {verb:has animal} had quite enough already.
    fed:
      {capitalize the animal} eagerly gobbles up the feed.

  on the player feeding while not the actor has its food
    refuse no-food

  on the player feeding while it is not hungry
    refuse already-fed

  on the player feeding while it is hungry
    change it to content
    emit fed
    phrase fed

create some pygmy goats aka goats
  a thing, plural
  in the Petting Zoo
  pettable with kind goats
  feedable with food the handful of feed
  score fed worth 10
  phrase fed:
    The goats butt each other out of the way to get at the feed. Happy chaos.

  after the player feeding
    award fed

create a handful of feed aka feed
  a thing, singular of handfuls of feed
  in the Petting Zoo

  A waxy paper cone of pellets.

create a garden snake aka snake
  in the Petting Zoo
  a thing, singular, pettable with kind snake

  Coiled behind glass, radiating disdain.

before the game starts
  change the player to Alex
