story
  title: Minds
  id: il-minds
  story-version: 0.0.1
  authors:
    Test Story
  description: Moods, feelings, knowledge, gossip, influence, and what each lets a player see.

define mood wistful like sad, but stiller
define mood gloomy like sad

define profile hollowed
  belief-formation resistant
end profile

define topic Vera steals as vera-theft

create the Hall
  a room
  north to the Study

  A hall.

create the Study
  a room

  A study.

create Rook
  a person, proper
  pronouns he
  in the Hall
  mood calm
  feels wary of Ives
  knows the-tide, told, believes
  spreads the-tide to anyone

  A keeper.

  on the player touching
    change mood to angry
    phrase rook-touched
  end on

  on the player pushing
    change mood to wistful
    phrase rook-waved
  end on

  on the player pulling
    change mood to gloomy
    phrase rook-pulled
  end on

  on the player kissing
    change feeling toward Ives to likes
    phrase rook-kissed
  end on

create Tess
  a person, proper
  pronouns she
  in the Hall
  mood content

  A cook.

create Nan
  a person, proper
  pronouns she
  in the Hall
  mood content
  spreads nothing

  A nurse.

define topics for Nan
  about "the tide", "the-tide":
    phrase nan-heard when Nan knows the-tide
    phrase nan-blank when not Nan knows the-tide
end topics

create Vera
  a person, proper
  pronouns she
  in the Study
  mood calm
  influence glare, passive, room
    makes mood nervous
    phrase vera-glares on witnessed
    phrase vera-shrugged on resisted
  end influence

  A stern woman.

create Hugh
  a person, proper
  pronouns he
  in the Study
  mood content
  resists glare
  honor before anyone
  protects Vera
  cognitive-profile hollowed

  A butler.

create Wilf
  a person, proper
  pronouns he
  in the Study
  mood content

  A page.

define topics for Rook
  about "mood":
    phrase rook-angry when Rook is angry
    phrase rook-wistful when Rook is wistful
    phrase rook-calm when Rook is calm
    phrase rook-gloomy when Rook is gloomy
    phrase rook-other when not Rook is angry and not Rook is wistful and not Rook is calm and not Rook is gloomy
  about "me":
    phrase rook-likes when Rook feels likes Ives
    phrase rook-wary when Rook feels wary of Ives
end topics

define topics for Tess
  about "the tide", "the-tide":
    phrase tess-heard when Tess knows the-tide
    phrase tess-blank when not Tess knows the-tide
end topics

define topics for Wilf
  about "mood":
    phrase wilf-nervous when Wilf is nervous
    phrase wilf-content when Wilf is content
    phrase wilf-other when not Wilf is nervous and not Wilf is content
end topics

define topics for Hugh
  about "mood":
    phrase hugh-nervous when Hugh is nervous
    phrase hugh-content when Hugh is content
end topics

create Ives
  a person, proper
  playable
  in the Hall

  You.

define phrases en-US
  rook-touched:
    Rook jerks his arm away.
  rook-waved:
    Rook looks out to sea.
  rook-kissed:
    Rook turns pink.
  rook-pulled:
    Rook sits down heavily.
  rook-gloomy:
    "Gloomy," says Rook.
  rook-angry:
    "Angry," says Rook.
  rook-wistful:
    "Wistful," says Rook.
  rook-calm:
    "Calm," says Rook.
  rook-other:
    "None of those," says Rook.
  rook-likes:
    "I like you," says Rook.
  rook-wary:
    "I am not sure of you," says Rook.
  tess-heard:
    "Rook told me about the tide," says Tess.
  tess-blank:
    "What tide?" says Tess.
  nan-heard:
    "I heard about the tide," says Nan.
  nan-blank:
    "What tide?" says Nan.
  vera-glares:
    Vera's stare goes round the room.
  vera-shrugged:
    Hugh does not seem to notice.
  wilf-nervous:
    "She frightens me," says Wilf.
  wilf-content:
    "All is well," says Wilf.
  wilf-other:
    "None of those," says Wilf.
  hugh-nervous:
    "She frightens me," says Hugh.
  hugh-content:
    "All is well," says Hugh.

before the game starts
  change the player to Ives
end before
