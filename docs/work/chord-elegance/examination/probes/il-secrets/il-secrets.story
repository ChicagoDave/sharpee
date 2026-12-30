story
  title: Secrets
  id: il-secrets
  story-version: 0.0.1
  authors:
    Test Story
  description: What a person will not say, and what it costs them to say something false.

define temperament steadfast
  duty over fear
end temperament

define code clerks-code
  never betrays a confidence
end code

define fact the ledger
  doctored, clean
end fact

create the Office
  a room

  An office.

create Abel
  a person, proper
  pronouns he
  in the Office
  mood panicked
  knows the-vault, witnessed, certain, confided
  never betrays a confidence
  temperament steadfast

  A clerk who keeps his word.

create Brock
  a person, proper
  pronouns he
  in the Office
  mood panicked
  knows the-vault, witnessed, certain, confided
  never betrays a confidence
  temperament fear over duty

  A clerk who is afraid.

create Corin
  a person, proper
  pronouns they
  in the Office
  mood calm
  knows the-vault, witnessed, certain, confided

  A clerk with no principles.

create Edda
  a person, proper
  pronouns she
  in the Office
  mood calm
  knows the-vault, witnessed, certain, confided
  code clerks-code

  A clerk with a code.

create Flint
  a person, proper
  pronouns he
  in the Office
  mood calm
  knows the-vault, witnessed, certain, confided
  never betrays a confidence
  answers honestly

  A clerk pulled two ways.

create Dunn
  a person, proper, very remorseful
  pronouns he
  in the Office
  mood calm
  thinks the ledger is doctored, certain, witnessed

  A bookkeeper.

create Gale
  a person, proper, very honest, very remorseful
  pronouns she
  in the Office
  mood calm
  knows the-fire, witnessed, certain
  burdened by the-fire

  A porter.

define topics for Abel
  about "the vault", "the-vault":
    phrase abel-tells
end topics

define topics for Brock
  about "the vault", "the-vault":
    phrase brock-tells
end topics

define topics for Corin
  about "the vault", "the-vault":
    phrase corin-tells
end topics

define topics for Edda
  about "the vault", "the-vault":
    phrase edda-tells
end topics

define topics for Flint
  about "the vault", "the-vault":
    phrase flint-tells
end topics

define topics for Dunn
  about "the ledger", "the books":
    phrase dunn-denies
  about "himself":
    phrase dunn-breaking when Dunn is breaking
    phrase dunn-burdened when Dunn is burdened
    phrase dunn-clear when Dunn is clear
end topics

define topics for Gale
  about "the fire", "the-fire":
    phrase gale-fire
  about "herself":
    phrase gale-breaking when Gale is breaking
    phrase gale-burdened when Gale is burdened
    phrase gale-clear when Gale is clear
end topics

define phrase dunn-denies, claims the ledger is clean
  "The books balance to the penny," says Dunn.
end phrase

create Ives
  a person, proper
  playable
  in the Office

  You.

define phrases en-US
  abel-tells:
    "It is under the stairs," says Abel.
  brock-tells:
    "Under the stairs! Under the stairs!" says Brock.
  corin-tells:
    "Under the stairs, I should think," says Corin.
  edda-tells:
    "Under the stairs," says Edda.
  flint-tells:
    "Under the stairs, since you ask," says Flint.
  dunn-clear:
    "Never better," says Dunn.
  dunn-burdened:
    "I sleep badly," says Dunn.
  dunn-breaking:
    "I doctored them. All of them," says Dunn.
  gale-fire:
    "I left the lamp lit," says Gale.
  gale-clear:
    "Never better," says Gale.
  gale-burdened:
    "I sleep badly," says Gale.
  gale-breaking:
    "It was my doing," says Gale.

before the game starts
  change the player to Ives
end before
