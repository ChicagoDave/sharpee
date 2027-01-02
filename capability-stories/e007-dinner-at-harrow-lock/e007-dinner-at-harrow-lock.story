story
  title: Dinner at Harrow Lock
  id: e007-dinner-at-harrow-lock
  story-version: 0.1.0
  ifid: 47551BBA-203C-4381-8CC8-7B735A9CEE2D
  states: searching, gathered
  on every turn while the player is in the Canal and one chance in 9
    phrase canal-fog
  on every turn while the player is in the Yard Side and one chance in 9
    phrase yard-fog
  authors:
    The Elegance Corpus
  description: A drowned lock keeper, a locked door, and what everybody remembers.
  prologue:
    November 1926. Fog has shut the canal, and you have been tied up below
    Harrow Lock since half past six with your hatch closed. At a quarter
    past nine they found Edmund Vane, the keeper, drowned in his own wash
    house. The door was locked, and the key was in his waistcoat pocket.

    You are the only soul here who was not at the house, so you are the one
    his widow has asked. "Find out what they remember, pilot. All of them.
    When you know, ring the gong." The launch comes at first light.

import "canal"
import "house"
import "yard"

## ---- What is being worked out ----

define condition case-complete: the yellow oilskin is disowned and the coal shed key is proven and Jory is calm and the passage board is settled

define condition waiting-witness: it is a witness and it is waiting
define condition heard-witness: it is a witness and it is heard

define trait witness
  witness states: waiting, heard

define action reviewing
  grammar
    review [my] notes
    notes
  phrase notes-head
  each heard-witness
    phrase notes-heard with person = the match
  each waiting-witness
    phrase notes-waiting with person = the match
  phrase notes-coat when the yellow oilskin is disowned
  phrase notes-door when the coal shed key is proven
  phrase notes-boy when Jory is calm
  phrase notes-board when the passage board is settled

## ---- The passage board ----

## Each card tells one thing that happened. The board is right when the cards
## hang from the first peg to the fifth in the order things happened.

define condition on-first: it is a passage-card and it is on the first peg
define condition on-second: it is a passage-card and it is on the second peg
define condition on-third: it is a passage-card and it is on the third peg
define condition on-fourth: it is a passage-card and it is on the fourth peg
define condition on-fifth: it is a passage-card and it is on the fifth peg

define condition board-full: any on-first and any on-second and any on-third and any on-fourth and any on-fifth
define condition board-right: the supper card is on the first peg and the pump card is on the second peg and the tray card is on the third peg and the yard card is on the fourth peg and the chair card is on the fifth peg
define condition board-wrong: board-full and not board-right
define condition board-gap: not board-full

define trait passage-card
  after the player putting the passage board
    move it to the fifth peg when any on-first and any on-second and any on-third and any on-fourth
    move it to the fourth peg when any on-first and any on-second and any on-third and no on-fourth
    move it to the third peg when any on-first and any on-second and no on-third
    move it to the second peg when any on-first and no on-second
    move it to the first peg when no on-first
    phrase card-hung

define machine the-verdict
  starts reading

  state reading
    when board-right: settled
    when board-wrong: muddled

  state muddled
    on enter
      phrase muddle-supper when the supper card is not on the first peg
      phrase muddle-pump when the supper card is on the first peg and the pump card is not on the second peg
      phrase muddle-tray when the supper card is on the first peg and the pump card is on the second peg and the tray card is not on the third peg
      phrase muddle-yard when the supper card is on the first peg and the pump card is on the second peg and the tray card is on the third peg
    when board-gap: reading

  state settled, terminal
    on enter
      change the passage board to settled
      phrase alibi-broken

create a supper card
  a thing, singular, passage-card

  In your own hand: EDMUND LEAVES THE TABLE.

create a pump card
  a thing, singular, passage-card

  In your own hand: THE WASH HOUSE PUMP RUNS.

create a tray card
  a thing, singular, passage-card

  In your own hand: NAN LEAVES THE COFFEE. NOBODY IN THE PARLOUR.

create a yard card
  a thing, singular, passage-card

  In your own hand: THE OILSKIN CROSSES THE YARD.

create a chair card
  a thing, singular, passage-card

  In your own hand: THE DOCTOR IN HIS CHAIR. COFFEE COLD.

## ---- The gong, and naming a name ----

define condition absent-guest: it is a witness and it is not in the Dining Room

define trait soundable
  on the player sounding
    change the story to gathered
    each absent-guest
      move the match to the Dining Room
    move Jory to the Dining Room when Jory is calm
    phrase gong-sounds
    phrase gong-jory when Jory is calm
    phrase gong-no-jory when Jory is not calm

define action sounding
  grammar
    ring or sound or bang the target
  the target must be reachable
  default responses
    no answer:
      phrase no-sound

define action accusing
  grammar
    accuse the suspect
  the suspect must be visible
  default responses
    no answer:
      phrase not-a-suspect

define trait blameless
  on the player accusing while the story is not gathered
    refuse not-gathered

  on the player accusing while the story is gathered
    lose wrong-launch

define trait culprit
  on the player accusing while the story is not gathered
    refuse not-gathered

  on the player accusing while the story is gathered
    win the-fog-lifts when case-complete
    phrase amory-unpicks when not case-complete

## ---- Hester ----

create Hester Vane aka hester, mrs vane, widow
  a person, witness, blameless, very honest
  pronouns she
  in the Dining Room
  carries the wash house key
  mood calm

  A tall, straight woman in grey silk. She has not taken off her rings or
  raised her voice.

  on the player showing the wedding photograph
    change mood to grieving
    change the wedding photograph to shared
    phrase hester-grieves

  default responses
    no answer:
      phrase hester-did-not-see

define greetings for Hester Vane
  first time: phrase hester-greets
  on return: phrase hester-nods

define topics for Hester Vane
  about "the evening", "tonight", "dinner", "supper":
    move the supper card to the player when Hester Vane is waiting
    move the pump card to the player when Hester Vane is waiting
    phrase hester-evening when Hester Vane is waiting
    phrase hester-evening-again when Hester Vane is heard and the wedding photograph is not shared
    phrase hester-evening-soft when Hester Vane is heard and the wedding photograph is shared
    change Hester Vane to heard
  about the wash house key: phrase hester-key
  about "edmund", "her husband", "mr vane":
    phrase hester-edmund when the wedding photograph is not shared
    phrase hester-edmund-soft when the wedding photograph is shared
  about "dr amory", "amory", "the doctor", "lyle amory": phrase hester-doctor

create a wash house key
  a thing, singular

  A plain iron key stamped with the Company's number.

## ---- The doctor ----

create Dr Amory aka amory, doctor, lyle, lyle amory
  a person, witness, culprit, very vain, cunning, slightly remorseful
  temperament desire over fear
  pronouns he
  in the Parlour
  mood calm
  knows edmunds-end, witnessed, certain
  burdened by edmunds-end

  A tall man with beautiful hands and a good opinion of them. His cuffs are
  damp, and he has turned them back as if it were a fashion.

  goal make-conversation, low
    active when searching and Dr Amory is here
    say amory-on-himself to the player
    say amory-on-patients to the player

  default responses
    no answer:
      phrase amory-changes-subject

  on the player showing the cachou tin
    phrase amory-tin

define topics for Dr Amory
  about "the evening", "tonight", "dinner", "supper":
    phrase amory-evening when Dr Amory is waiting
    phrase amory-evening-again when Dr Amory is heard
    change Dr Amory to heard
  about "coffee", "the tray": phrase amory-coffee
  about "edmund", "mr vane", "the keeper":
    first time
      phrase amory-edmund-smooth
    second time
      phrase amory-edmund-slips
    third time
      phrase amory-changes-subject

define initiative for Dr Amory
  on silence:
    phrase amory-fills-silence

## ---- Nan ----

create Nan Tockett aka nan, maid
  a person, witness, blameless
  pronouns she
  in the Kitchen
  mood nervous
  remembers for 40 turns

  Twenty, quick, and never without something in her hands.

  default responses
    no answer:
      phrase nan-did-not-see

  on the player showing the cachou tin
    phrase nan-tin

  on every turn while Nan Tockett can see Jory
    move the last sighting to Jory's location

  when Nan Tockett moves while Nan Tockett is here
    phrase nan-passes

  on every turn while searching
    select cycling
      phrase nan-works
    or
      Nan Tockett goes south
    or
      Nan Tockett goes east
    or
      phrase nan-works
    or
      Nan Tockett goes west
    or
      Nan Tockett goes west
    or
      phrase nan-works
    or
      Nan Tockett goes east
    or
      Nan Tockett goes up
    or
      phrase nan-works
    or
      Nan Tockett goes down
    or
      Nan Tockett goes north
    or
      Nan Tockett goes north
    or
      Nan Tockett goes east
    or
      phrase nan-works
    or
      Nan Tockett goes west
    or
      Nan Tockett goes south

define topics for Nan Tockett
  about "the evening", "tonight", "dinner", "supper":
    move the tray card to the player when Nan Tockett is waiting
    move the chair card to the player when Nan Tockett is waiting
    phrase nan-evening when Nan Tockett is waiting
    phrase nan-evening-again when Nan Tockett is heard
    change Nan Tockett to heard
  about "coffee", "the tray", "dr amory", "amory", "the doctor": phrase nan-coffee
  about "jory", "the boy", "the lad", "the lock boy":
    phrase nan-saw-jory with place = the last sighting's location when Nan Tockett has seen Jory
    phrase nan-no-jory when not Nan Tockett has seen Jory

## ---- Captain Rook ----

create Captain Rook aka rook, captain
  a person, witness, blameless, very stubborn
  pronouns he
  in the Kitchen
  mood calm
  feels devoted to Hester Vane
  feels dislikes toward Dr Amory

  A coasting captain, retired, planted at the window with a cold pipe.

  default responses
    no answer:
      phrase rook-did-not-see

  on the player showing the yellow oilskin
    phrase rook-coat when the yellow oilskin is not disowned
    phrase rook-coat-now when the yellow oilskin is disowned

  on the player showing the wedding photograph
    phrase rook-photo-alone when not Captain Rook has seen the yellow oilskin
    phrase rook-corrected when Captain Rook has seen the yellow oilskin
    change the yellow oilskin to disowned when Captain Rook has seen the yellow oilskin
    change feeling toward the pilot to trusts when the yellow oilskin is disowned

define topics for Captain Rook
  about "the evening", "tonight", "dinner", "supper":
    move the yard card to the player when Captain Rook is waiting
    phrase rook-evening when Captain Rook is waiting
    phrase rook-evening-again when Captain Rook is heard
    change Captain Rook to heard
  about "the coat", "the oilskin", "the yellow oilskin":
    phrase rook-coat when the yellow oilskin is not disowned
    phrase rook-coat-now when the yellow oilskin is disowned
  about "hester", "hester vane", "mrs vane", "the widow": phrase rook-hester
  about "edmund", "mr vane", "vane": phrase rook-edmund
  about "dr amory", "amory", "the doctor", "lyle amory":
    phrase rook-doctor when not Captain Rook feels trusts toward the pilot
    phrase rook-doctor-free when Captain Rook feels trusts toward the pilot

## ---- Jory ----

## Where Nan last saw the boy. It stays behind when he runs.

create a last sighting
  a thing, singular, scenery, concealed

define trait skittish
  skittish states: frightened, warmed, heartened, calm

  on the player reassuring while it is calm
    refuse jory-is-calm

  on the player reassuring while it is heartened
    refuse jory-needs-warmth

  on the player reassuring while it is not heartened
    phrase jory-heartened when it is frightened
    phrase jory-calms when it is warmed
    change it to calm when it is warmed
    change it to heartened when it is frightened

define action reassuring
  grammar
    reassure or comfort or calm the target
  the target must be reachable
  default responses
    no answer:
      phrase needs-no-comfort

create Jory aka boy, lad, lock boy
  a person, blameless, skittish, very cowardly
  pronouns he
  in the Stable
  mood anxious
  temperament fear over duty

  About fourteen, all wrists, in a man's cut-down jacket.

  default responses
    no answer:
      phrase jory-bolts when Jory is not calm
      select cycling
        move Jory to the Hayloft when Jory is not calm
      or
        move Jory to the Boathouse when Jory is not calm
      or
        move Jory to the Stable when Jory is not calm
      phrase jory-said-it when Jory is calm

  on the player giving the tin mug while the tin mug is not filled
    refuse jory-empty-mug

  on the player giving the tin mug while the tin mug's heat is 0
    refuse jory-cold-mug

  on the player giving the tin mug while the tin mug's heat is not 0
    phrase jory-warmed when Jory is frightened
    phrase jory-calms when Jory is heartened
    change Jory to calm when Jory is heartened
    change Jory to warmed when Jory is frightened

  goal tell-it, critical
    active when Jory is calm
    say jory-tells to the player

## ---- Cocoa ----

define trait fillable
  on the player filling while the player is not in the Kitchen
    refuse no-cocoa-here

  on the player filling while not the player holds the tin mug
    refuse mug-not-held

  on the player filling while the player holds the tin mug
    change it to filled
    set the tin mug's heat to 16
    phrase mug-filled

define action filling
  grammar
    fill the target
    fill the target from or at [the] pan
    fill the target with cocoa
  the target must be reachable
  default responses
    no answer:
      phrase not-fillable

## ---- The player ----

create the pilot
  a person
  playable
  pronouns they
  starts in the Barge Cabin

  Coal dust to the elbows, and a clean collar.

before the game starts
  change the player to the pilot

override message going-too-dark
  It is black in there, and full of things to fall over. {You} {need} a
  light.

define phrases en-US
  fog-turns-you:
    You walk west until there is no west. You put out a hand for the bank
    and find an iron ring, and the ring is your own.
  canal-fog:
    Somewhere out on the river a bell rings twice and is swallowed.
  yard-fog:
    The fog shifts. Somewhere close by, water drips twice and stops.
  two-doors-one-key:
    You try the coal shed key in the wash house door, not expecting much. It
    turns as if it had been cut for it. Two doors, one pattern: anyone who
    knew that could lock this door from out here and leave the other key in
    a dead man's pocket.
  tin-found:
    In the pocket is a flat tin of violet cachous.
  notes-head:
    You go over what you have.
  notes-heard:
    {capitalize the person}: heard.
  notes-waiting:
    {capitalize the person}: not yet asked about the evening.
  notes-coat:
    The coat: worn by somebody taller than Edmund Vane.
  notes-door:
    The door: locked from outside with the coal shed key.
  notes-boy:
    The boy: heard.
  notes-board:
    The order of things: settled, and the doctor's story does not fit it.
  card-hung:
    It takes the highest empty peg.
  muddle-supper:
    You read it down and it falls over at once. Nothing on this board could
    happen until Edmund had left the table.
  muddle-pump:
    You read it down. Edmund leaves the table, and then, by what Hester
    heard, the pump ought to come next. It does not.
  muddle-tray:
    You read it down. The pump runs and stops, and Nan said she took the
    tray in the moment it stopped. She is not next.
  muddle-yard:
    You read it down. It is good as far as the coffee. But the Captain had
    the oilskin past his window before the clock struck, and Nan found the
    doctor as it was striking.
  alibi-broken:
    You read it down. Edmund goes out. The pump runs. Nan sets the coffee
    down in an empty room. The oilskin crosses the yard. And only then is
    the doctor in his chair, beside a cup gone cold. He never left it, he
    said. He was not in it when it mattered.
  gong-sounds:
    The gong goes through the house like a wave. Doors open. One after
    another they come into the dining room and find the places they had at
    dinner.
  gong-jory:
    Jory comes last, and stands by the door, but he comes.
  gong-no-jory:
    The boy does not come.
  no-sound:
    That makes no noise worth hearing.
  not-a-suspect:
    You may as well accuse the furniture.
  not-gathered:
    Not like this, one to one in a corner. If you are going to say it, say it
    at the table with everyone there. There is a gong in the hall.
  wrong-launch:
    Nobody shouts. The Captain writes it down, because somebody must. When
    the launch comes at first light it takes away a person who did nothing,
    and Dr Amory lends them his rug for the journey.
  the-fog-lifts:
    You lay it out in order. The empty chair. The coat on a man too tall for
    it. The key that fits two doors. Then Jory, from beside the door, says
    what he saw, and his voice does not shake. The doctor looks round the
    table for somebody who still admires him. "He was going to write to the
    Company," he says at last. "Over a few crates. I did ask him not to."
    Nobody answers. Hester gets up and draws back the curtain. The lock is
    there, and the gates, and the far bank with a tree on it.
  amory-unpicks:
    "May I?" says the doctor, and takes your case apart as gently as a
    dressing. There is a piece missing, and he puts his finger through the
    hole. "You are tired, pilot. We all are." Nobody
    gets up. You had better look at your notes.
  hester-greets:
    "Sit, if you like. Ask me about the evening. I shall not faint."
  hester-nods:
    "Yes, pilot?"
  hester-grieves:
    She takes it from you, looks, and gives it back. "He would stand on that
    step," she says. "I told him it made no difference." It is a while
    before she lifts her head.
  hester-evening:
    "Edmund left the table at ten minutes past eight. He said he had a word
    to say to someone. At twenty past I heard the wash house pump begin, and
    it ran for ten minutes. We found him at a quarter past nine. I looked at
    the clock each time. I always do." You make out two passage cards, one
    for the table and one for the pump.
  hester-evening-again:
    "Ten past, the table. Twenty past, the pump. It has not changed."
  hester-evening-soft:
    "Ten past," she says quietly. "Twenty past. I keep hearing it."
  hester-key:
    "The wash house key stays with me until the constable comes. I am sorry.
    There is only the one."
  hester-edmund:
    "A just man. It made him enemies, but polite ones."
  hester-edmund-soft:
    "He put things back where they belonged," she says. "Thirty years. I
    shall never find anything again."
  hester-doctor:
    "Dr Amory has been most attentive. I did not ask him to be."
  hester-did-not-see:
    "I did not see, so I shall not say."
  amory-on-himself:
    "They tell me I have a calming presence," the doctor remarks to the fire.
  amory-on-patients:
    "I have never lost a patient who took my advice," the doctor says.
  amory-fills-silence:
    "One should never let a silence settle," says the doctor. "It is bad for
    the circulation."
  amory-changes-subject:
    "I really couldn't say. Did I tell you I once treated a bishop?"
  amory-tin:
    "Is that where it got to?" says the doctor, and then, a moment too late,
    "I must have dropped it at dinner."
  nan-tin:
    "Them's the doctor's. He's never without. You can smell him on the
    stairs."
  nan-coffee:
    "Full as when I poured it. He says he thanked me? There was only the
    chairs to thank me."
  rook-edmund:
    "Small man. Straight as a plumb line."
  amory-evening:
    "I was in this chair from the cheese until they cried out. Never stirred.
    The girl brought me my coffee, and I thanked her. I believe she blushed.
    And Rook saw poor Vane alive at a quarter to nine, so there we are."
  amory-evening-again:
    "In this chair. The whole time. I do wish people would write things
    down."
  amory-coffee:
    "Excellent coffee. I said so at the time."
  amory-edmund-smooth:
    "Poor fellow. A faint, I expect, and the trough so near. I would have
    saved him if I had been called."
  amory-edmund-slips:
    "He went down so easily," says the doctor, and stops. "So I imagine. A
    man of that size."
  nan-evening:
    "I took the doctor's tray in the minute that pump left off, and there
    was nobody there to take it to. So I set it down. And when the clock was
    striking nine I went back for the cup and there he was, sat, and it
    stone cold beside him." You make out two passage cards, one for the tray
    and one for the chair.
  nan-evening-again:
    "Pump stops, I take the tray in, nobody there. Clock strikes, there he
    is. I'd not forget that. It's only little things go out of my head."
  nan-saw-jory:
    "Jory? Last I saw he was in {the place}."
  nan-no-jory:
    "I've not seen him, not since the washing up. Not that I'd remember. I
    see that many people."
  nan-did-not-see:
    "I didn't see, and that's the truth. I'm in and out."
  rook-did-not-see:
    "Didn't see it. Won't say I did."
  nan-passes:
    Nan comes in with something in her hands.
  nan-works:
    Nan straightens something that was straight already.
  rook-evening:
    "Saw Vane with my own eyes. Yellow oilskin, straight across the yard,
    after the girl had gone by with her tray and before the clock struck
    nine. Hat hit the lamp and set it swinging. So he was alive then." You
    make out a passage card for the yard.
  rook-evening-again:
    "After the tray. Before the clock. A yellow oilskin. Told you."
  rook-coat:
    "Yellow oilskin. That's Vane's coat, so that was Vane in it. Hat clipped
    the lamp as he went under."
  rook-coat-now:
    "Vane's coat," says the Captain, "and never Vane."
  rook-photo-alone:
    "Handsome woman," says the Captain. "What of it?"
  rook-corrected:
    He looks from the little man on the step to the coat, and then out at
    the lamp, seven feet up. "Vane couldn't have hit that with a broom," he
    says slowly. "I saw a coat. God forgive me, I saw a coat and I said a
    man."
  rook-hester:
    "Finest woman on this water," says the Captain, to the window.
  rook-doctor:
    "I don't care for scent on a man. That's not evidence."
  rook-doctor-free:
    "Ask yourself who here is tall enough, pilot. I have. There's Mrs Vane,
    who I'd swear for, and there's one other."
  jory-bolts:
    "I never," says Jory, and he is past you and gone.
  jory-said-it:
    "I told you all of it," says Jory.
  jory-is-calm:
    He is steady enough now.
  jory-needs-warmth:
    He is listening to you, but his teeth are chattering. He wants something
    hot inside him.
  jory-heartened:
    You tell him nobody thinks he did it. He looks at you properly for the
    first time. He is shaking with cold.
  jory-calms:
    His shoulders come down. He stops looking at the door.
  jory-empty-mug:
    He looks into the empty mug, and then at you.
  jory-cold-mug:
    He touches the mug and takes his hand away. It is stone cold.
  jory-warmed:
    He takes the mug in both hands and gets his face down into the steam. He
    still will not look at you.
  jory-tells:
    "I saw him come out," says Jory. "Out of the wash house, backwards. He
    locked it, and he put the mister's coat on, and he walked across slow,
    under the lamp, like he wanted looking at. He'd town shoes on. I should
    have shouted."
  needs-no-comfort:
    That does not need comforting.
  no-cocoa-here:
    The cocoa is on the range in the kitchen.
  mug-not-held:
    You would want the mug in your hand.
  mug-filled:
    You fill the mug from the pan. It steams.
  not-fillable:
    There is nothing to fill that with.
