story
  title: Zugzwang
  id: e010-snowbound-chess-club
  story-version: 1.0.0
  ifid: AE0BAD4E-E70B-4CB2-BD79-519168DCB7D4
  authors:
    The Hotel Sankt Verena
  description: A death at board one, and two hours to the evening round.
  prologue:
    January 1964. Snow has closed the road below the Hotel Sankt Verena, and the winter tournament has gone on without the world. At four in the afternoon Grandmaster Casimir Roth bends over his board, thinks for forty minutes, and does not straighten up again.

    You are the arbiter. The players have been sent out of the hall. The evening round is at six, and the hotel will not hear of cancelling it.

  on every turn
    lower minutes-left by 1

  on every turn while minutes-left is at most 60, once
    phrase gong-five

  on every turn while minutes-left is at most 15, once
    phrase gong-quarter

  on every turn while minutes-left is at most 0, once
    lose second-game when not Teodor Vas is warned
    phrase round-without-him when Teodor Vas is warned

define counter minutes-left starts 120

define counter chill

define condition case-complete: Teodor Vas is warned and the official scoresheet is matched and the player has the agreement and the player has the vial

define condition case-has-a-hole: not case-complete

define condition adjournment-over: Teodor Vas is free or Teodor Vas is warned

## The arbiter's own verbs.

define action comparing
  grammar
    compare the first with or to or and the second
  the first must be held
  the second must be held
  default responses
    no answer:
      phrase nothing-to-compare

## Every sheet that Ilse Brandt wrote, whatever name it carries.

define trait brandt-written
  on the player comparing while the second is not a brandt-written
    refuse two-hands

  on the player comparing while not the player has the magnifying glass
    refuse only-a-suspicion

  on the player comparing while the player has the magnifying glass
    change the official scoresheet to matched
    phrase one-hand

define trait honest-sheet
  on the player comparing
    phrase two-hands

define action following
  grammar
    follow the sheet
  the sheet must be held
  default responses
    no answer:
      phrase follow-what

define trait square-list
  on the player following while the cellar plan is not studied
    refuse squares-and-no-board

  on the player following while the player is not in the Vaults
    refuse no-squares-here

  on the player following while the player is in the Vaults
    phrase walk-ends when the player is in Vault f5
    move the player to Vault f5 when the player is in Vault f4
    move the player to Vault f4 when the player is in Vault e3
    move the player to Vault e3 when the player is in Vault e2
    move the player to Vault e2 when the player is in Vault d2
    move the player to Vault d2 when the player is in Vault d1

define action dialling
  grammar
    turn or set or spin [the] dial to the square
    dial the square
  the square takes the rest of the line

  on the player dialling while the player is not in the Manager's Office
    refuse no-dial-here

  on the player dialling while the safe dial is released
    refuse dial-is-done

  on the player dialling while the safe dial is not released
    select on the safe dial's state
      when at-rest
        change the safe dial to one-set when the square is "h5"
        phrase dial-clicks when the square is "h5"
        phrase dial-spins-back when not the square is "h5"
      when one-set
        change the safe dial to two-set when the square is "d1"
        phrase dial-clicks when the square is "d1"
        change the safe dial to at-rest when not the square is "d1"
        phrase dial-spins-back when not the square is "d1"
      when two-set
        change the safe dial to released when the square is "g7"
        phrase dial-falls-home when the square is "g7"
        change the safe dial to at-rest when not the square is "g7"
        phrase dial-spins-back when not the square is "g7"

define action comforting
  grammar
    comfort or console the mourner
    condole with the mourner
  the mourner must be reachable
  default responses
    no answer:
      phrase no-comfort-wanted

define trait bereaved
  on the player comforting
    change it to open-hearted
    phrase lena-comforted

define action warning
  grammar
    warn the target
  the target must be reachable
  default responses
    no answer:
      phrase warn-whom

define trait unthreatened
  on the player warning
    phrase warned-the-wrong-one

define trait next-victim
  on the player warning while it is thinking
    refuse teodor-will-not-speak

  on the player warning while not the player has the vial
    refuse warning-without-proof

  on the player warning while the player has the vial
    change it to warned
    phrase teodor-believes

define action accusing
  grammar
    accuse the suspect
  the suspect must be reachable
  default responses
    no answer:
      phrase accuse-whom

define trait guiltless
  on the player accusing
    lose wrong-mate

define trait guilty
  on the player accusing while case-has-a-hole
    refuse ilse-takes-you-apart

  on the player accusing while not case-has-a-hole
    win mate
    phrase lena-coda when Lena Roth is open-hearted

## The ground floor.

create the Playing Hall
  a room
  west to the Front Hall
  north to the Office
  east to the Winter Garden

  The hotel's ballroom, given over to chess. Eight tables stand in two rows under the chandeliers, and seven of them have been cleared. At board one, by the tall window, Casimir Roth sits with his chin on his chest. The front hall is west, your office north, and the winter garden east.

create a first board aka board one, board, position
  a supporter, singular, scenery
  in the Playing Hall
  holds 6

  White is a pawn ahead and in no danger at all. It was not a position to die over.

create an official scoresheet aka official sheet, Roth scoresheet
  a thing, singular of official scoresheets, brandt-written
  on the first board
  states: unexamined, matched

  The top copy, for the tournament's files. It carries Roth's name and forty tidy moves. The sevens are crossed.

create some chandeliers aka tall window, window, tables
  a thing, plural, scenery
  in the Playing Hall

  All very fine, and no help.

create Casimir Roth aka body, dead man, grandmaster
  a thing, singular, scenery
  in the Playing Hall

  A big man in a grey suit with a pen still in his fingers. His lips are blue. There is ink on the side of his left hand, as there is when a man writes on a sheet with a carbon under it.

create a board-one clock aka clock, tournament clock
  a thing, singular, scenery
  in the Playing Hall
  states: running, halted

  A wooden clock with two dials. The right-hand one is the dead man's.

  phrase detail while the board-one clock is running:
    It is still running. His flag has eleven minutes to fall.

  phrase detail while the board-one clock is halted:
    You have stopped it with eleven minutes left to him.

  on the player pushing while the board-one clock is halted
    refuse clock-already-stopped

  on the player pushing while the board-one clock is not halted
    change the board-one clock to halted
    phrase clock-stops

extend action examining
  grammar
    read the target

extend action pushing
  grammar
    stop the target
    start the target

create a tea glass aka glass, tea
  a thing, singular of tea glasses, drinkable
  on the first board
  states: unremarked, suspect

  A tea glass in a silver holder, a third full and quite cold.

  on the player smelling
    change the tea glass to suspect
    phrase tea-smells

  on the player drinking
    lose tea-drunk

  after the player showing the tea glass to Herr Amsler
    phrase amsler-cold-tea when not the tea glass is suspect
    phrase amsler-gives-key when the tea glass is suspect
    move the pass key to the player when the tea glass is suspect

create a pocket watch aka watch
  a thing, singular

  A steel watch that has timed eleven championships.

  on the player examining
    phrase watch-face with left = minutes-left

create the arbiter aka me, myself
  a person
  playable
  starts in the Playing Hall
  carries the pocket watch

  You, in a dark suit with the federation's pin in the lapel.

create the Front Hall aka hall, foyer
  a room
  northwest to the Manager's Office
  north to the Salon, audible
  west to the Dining Room
  south to the Terrace
  up to the Landing

  Black and white marble under your shoes, and a stag's head over a dead fire. Corridors lead off to the salon in the north, the dining room in the west and the playing hall in the east. The manager's office is a glass door to the northwest, the terrace doors are south, and the great staircase goes up.

create a stag's head aka stag, dead fire, fireplace, marble
  a thing, singular, scenery
  in the Front Hall

  It has looked down on fifty winter tournaments and never offered an opinion.

create a great staircase aka staircase, stairs
  a thing, singular, scenery
  in the Front Hall

  Up, in two flights, to the bedrooms.

create the Office aka arbiter's office
  a room

  A cloakroom with a desk in it. The tournament's papers are in a wire tray, and its clocks stand in a cupboard with numbered shelves. The playing hall is south.

create a wire tray aka tray
  a supporter, singular, scenery
  in the Office
  holds 6

  The sheets from this afternoon, handed in and signed.

create a Brandt scoresheet aka Brandt sheet
  a thing, singular, brandt-written
  on the wire tray

  Ilse Brandt won in thirty-one moves and wrote them down in a small upright hand. She crosses her sevens.

create a Vas scoresheet aka Vas sheet
  a thing, singular, honest-sheet
  on the wire tray

  Teodor Vas writes like a man falling downstairs. The game is adjourned, and it is his move.

create a magnifying glass aka magnifier, lens
  a thing, singular of magnifying glasses
  in the Office

  For reading what a player says he wrote.

create a rule book aka rules, handbook
  a thing, singular
  in the Office

  The federation's rules, 1961. A page is turned down. Article 14. A player on the move may not converse. Only the arbiter may start the clocks of an adjourned game.

create a clock cupboard aka cupboard, shelves, desk
  a thing, singular, scenery
  in the Office

  Twelve numbered places and eleven clocks. Number nine is gone.

create the Winter Garden
  a room

  Palms in tubs, wicker chairs, and glass on three sides with the snow pressed against it. One small table stands apart from the rest, with a position set up on it. The playing hall is west.

create a chess clock aka clock, adjournment clock
  a thing, singular, scenery
  in the Winter Garden

  A tournament clock beside the adjourned position.

  phrase detail while Teodor Vas is thinking:
    Neither side is running. Nobody has started it since the adjournment, and nobody may but you.

  on the player pushing while adjournment-over
    refuse clock-has-done-its-work

  on the player pushing while not adjournment-over
    phrase adjournment-starts

create some palms aka chairs, glass wall
  a thing, plural, scenery
  in the Winter Garden

  Green things that have never been cold.

define machine adjournment
  role timepiece is the chess clock
  starts waiting

  state waiting
    when pushing the timepiece: resumed

  state resumed, terminal
    on enter
      change Teodor Vas to free
      phrase teodor-moves

create the Terrace
  a room
  west to the Ski Room

  Snow to the knee, and a wind that comes straight off the glacier. The village lights are somewhere under it, four miles down. A shed door stands to the west; the hotel is north.

  after the player entering
    set chill to 0

  on every turn while the player is in the Terrace
    raise chill by 1
    phrase cold-bites when chill is 2
    phrase cold-drives-you-in when chill is at least 4
    move the player to the Front Hall when chill is at least 4

create a snow aka glacier, village lights, lights
  a thing, singular, scenery
  in the Terrace

  There is no way down before morning, for you or for anyone.

create the Ski Room
  a room

  A plank shed that smells of wax and wet wool. Skis stand along the wall like a fence. The terrace is east.

create some skis
  a thing, plural of ski, scenery
  in the Ski Room

  Eleven pairs, all dry. Nobody has come or gone today.

create a tin of wax aka wax, tin
  a thing, singular of tins of wax
  in the Ski Room

  Blue wax, for hard cold.

create the Salon
  a room
  west to the Bar, audible
  north to the Library, audible

  Yellow silk, gilt chairs, and a concert grand with its lid propped. The bar is west, the library north, and the front hall south.

create a piano aka concert grand, lid, grand
  a thing, singular of pianos, scenery
  in the Salon

  It was tuned for the tournament.

create some gilt chairs aka silk, yellow silk
  a thing, plural, scenery
  in the Salon

  Arranged for an audience that is snowed in elsewhere.

create the Library
  a room

  Eight hundred books on chess and a ladder to reach them. Two frames hang where the shelves stop: a plan and a game. The salon is south.

create a cellar plan aka plan, frame
  a thing, singular, scenery
  in the Library
  states: framed, studied

  on the player examining
    change the cellar plan to studied
    phrase plan-text

create a framed game aka game, score, Glass Rook Game
  a thing, singular, scenery
  in the Library

  on the player examining
    phrase game-text

create some books aka ladder, shelves
  a thing, plural, scenery
  in the Library

  Openings on the left, endings on the right.

create the Bar
  a room

  Red leather and brass, with the shutters closed against the storm. The barman has gone to help with the snow. The salon is east.

create some shutters aka bottles, leather, brass
  a thing, plural, scenery
  in the Bar

  Closed, polished, and no use to you.

create a pocket set aka little board, pawns, pieces
  a thing, singular, scenery
  in the Bar

  White to move, and nothing White can do that is not a mistake.

create the Dining Room
  a room
  north to the Kitchen

  Thirty tables laid for a dinner that will be served to eleven. The kitchen is through a swing door to the north, and the front hall is east.

create some place cards aka cards, tables
  a thing, plural, scenery
  in the Dining Room

  Roth and Vas were to sit together, as they have at every tournament since 1952. Somebody has moved Vas's card to the far end.

create the Kitchen
  a room
  down to Vault d1

  Copper pans and a range the size of a locomotive, with a single kettle murmuring on it. A stone stair goes down to the cellars. The dining room is south.

create a kettle aka range, pans, copper pans
  a thing, singular, scenery
  in the Kitchen

  Tea is made here for the players and carried up by whoever is thirsty.

create the Manager's Office
  a room

  A small room with a very large desk. An iron safe is let into the wall behind it. The front hall is southeast.

create an iron safe aka safe
  a container, singular of iron safes, scenery, openable, starts closed
  in the Manager's Office

  Older than the hotel's electricity. In place of numbers, its dial has the sixty-four squares of a chessboard.

  on the player opening while the safe dial is not released
    refuse safe-is-shut

create a safe dial aka dial
  a thing, singular, scenery
  in the Manager's Office
  states, reversible: at-rest, one-set, two-set, released

  Sixty-four squares in a ring, from a1 to h8. You could turn the dial to any of them.

create an agreement aka contract, paper
  a thing, singular
  in the iron safe

  One page, typed, dated 9 March 1952. Casimir Roth is to lose the last game of the match, for four thousand francs. It is signed by both parties. The other party is Ilse Brandt.

  after the player showing the agreement to Ilse Brandt
    raise Ilse Brandt's pressure by 1
    phrase ilse-sees-agreement

create a register aka hotel register, large desk, desk
  a thing, singular, scenery
  in the Manager's Office

  Room 21, Herr and Frau Moser, honeymoon. Room 22, Dr Keel, not to be disturbed. Room 23, not let.

create the Landing
  a room
  east to the Gallery
  west to the West Corridor
  north to the Grandmaster's Room
  south to the Linen Room

  The stairs come up under a skylight blind with snow. The gallery is east and the west corridor west. Roth's room is the door to the north, and there is a linen room to the south.

create a skylight aka stairs, blind
  a thing, singular, scenery
  in the Landing

  Grey, and getting greyer.

create the Gallery
  a room

  A narrow balcony over the playing hall, where the paying public stands. The landing is west.

create a balcony rail aka rail, balcony
  a thing, singular, scenery
  in the Gallery

  From here you can see every board, and who walks past it. The gallery was closed this afternoon. The ticket girl says Fräulein Brandt asked for that.

create the West Corridor aka corridor
  a room
  north to Room 23 through door 23

  A long carpet, a window full of snow, and three doors in a row on the north side: 21, 22 and 23. The landing is east.

create a corridor window aka window, carpet
  a thing, singular, scenery
  in the West Corridor

  Snow to the top pane.

define trait occupied
  on the player opening while it is unlocked
    refuse guest-has-bolted

  on the player unlocking
    lower minutes-left by 10
    phrase disturbs-guest

create door 21
  a thing, singular, scenery, occupied, openable, lockable with the pass key, starts locked
  in the West Corridor

  A white door with a brass 21.

  on the player listening
    phrase snoring

  phrase disturbs-guest:
    The key turns, somebody screams, and Herr Moser wants your name, your employer and an apology. It takes ten minutes to give him all three.

create door 22
  a thing, singular, scenery, occupied, openable, lockable with the pass key, starts locked
  in the West Corridor

  A white door with a brass 22.

  on the player listening
    phrase dripping

  phrase disturbs-guest:
    Dr Keel is in the bath. He is slow to anger and slower to finish. It takes ten minutes.

create door 23
  a door, singular, openable, lockable with the pass key, starts locked

  A white door with a brass 23.

  on the player listening
    phrase ticking

create a pass key aka key
  a thing, singular

  A brass key on a wooden pear.

create Room 23 aka twenty-three
  a room

  A stripped bed under a dust sheet. Somebody has used the washstand as a bench. The corridor is south.

create a dust sheet aka stripped bed, bed
  a thing, singular, scenery
  in the Room 23

  Nobody has slept here since the autumn.

create a washstand
  a supporter, singular, scenery
  in the Room 23
  holds 6

  Marble, with a green stain that has been wiped but not washed.

create a missing clock aka clock, number nine
  a thing, singular
  on the washstand

  Tournament clock number nine. Its alarm flag is set for six.

create a vial aka bottle, blue bottle
  a thing, singular
  on the washstand

  Blue glass with a chemist's label: tincture of monkshood, external use only. It was full once, and it is now a little more than half full. There was enough for two.

  after the player showing the vial to Teodor Vas
    change Teodor Vas to warned when Teodor Vas is free
    phrase teodor-believes when Teodor Vas is warned
    phrase teodor-will-not-speak when Teodor Vas is thinking

  after the player showing the vial to Ilse Brandt
    raise Ilse Brandt's pressure by 1
    phrase ilse-sees-vial

create an order card aka card, order
  a thing, singular
  on the washstand

  A kitchen order, filled in and not yet sent. Board one, six o'clock. Tea with lemon, no sugar, for T. Vas.

create the Grandmaster's Room aka Roth's room
  a room

  A made bed, a travelling board on the blanket, and a view of nothing. The landing is south.

create a travelling board aka bed, blanket
  a thing, singular, scenery
  in the Grandmaster's Room

  A pocket set with pegs. The white king has been taken off its square and stood on f5, among the enemy.

create a photograph aka photo, picture
  a thing, singular
  in the Grandmaster's Room

  Four people in front of this hotel, March 1952: Roth, with Vas beside him as his second; Ilse Brandt, holding a cup; and a small girl on Roth's shoulders.

create the Linen Room
  a room

  Sheets to the ceiling, and one bare bulb. The landing is north.

## The cellars: a chessboard of vaults. One path is right, and every other arch leads back.

create some sheets aka linen, bulb
  a thing, plural, scenery
  in the Linen Room

  A chambermaid's rota is pinned to the shelf. Nobody is down to clean 23.

create the Vaults
  a region

create some arches aka arch, slab, paving, racks, broken chairs
  a thing, plural of arch, scenery
  in the Vaults

  Every arch is like every other. The slabs in the floor are black and white by turns.

create Vault d1 aka foot of the stair, vault
  a room
  in the Vaults
  north to Vault d2
  exits, one-way: east to Among the Arches, west to Among the Arches, northeast to Among the Arches, northwest to Among the Arches
  room name while the cellar plan is framed:
    The Foot of the Stair

  A square vault with an arch in every wall and one in every corner, and more of the same beyond each. The paving is one black slab, polished by casks. The stair goes up to the kitchen.

create Vault d2 aka vault
  a room
  in the Vaults
  east to Vault e2
  exits, one-way: north to Among the Arches, west to Among the Arches, northeast to Among the Arches, northwest to Among the Arches, southeast to Among the Arches
  room name while the cellar plan is framed:
    A Vault

  A white slab underfoot, and arches on every side. Empty wine racks stand between them.

create Vault e2 aka vault
  a room
  in the Vaults
  north to Vault e3
  exits, one-way: east to Among the Arches, south to Among the Arches, northeast to Among the Arches, northwest to Among the Arches, southeast to Among the Arches
  room name while the cellar plan is framed:
    A Vault

  A black slab, and arches on every side. Somebody has stacked broken chairs here.

create Vault e3 aka vault
  a room
  in the Vaults
  northeast to Vault f4
  exits, one-way: north to Among the Arches, east to Among the Arches, west to Among the Arches, northwest to Among the Arches, southeast to Among the Arches
  room name while the cellar plan is framed:
    A Vault

  A white slab, and arches on every side. The air is colder.

create Vault f4 aka vault
  a room
  in the Vaults
  north to Vault f5
  exits, one-way: east to Among the Arches, south to Among the Arches, west to Among the Arches, northeast to Among the Arches, northwest to Among the Arches
  room name while the cellar plan is framed:
    A Vault

  A black slab with frost in the cracks, and arches on every side.

create Vault f5 aka ice room, vault
  a room
  in the Vaults

  The ice room. Blocks cut from the lake in December are stacked to the roof under straw, and the only arch is the one you came by, to the south.

create Among the Arches
  a room

  You turn, and turn again, and lose count of the arches. When you stop you are at the bottom of the kitchen stair.

  after the player entering
    move the player to Vault d1

create some ice aka blocks, straw
  a thing, plural of ice block, scenery
  in the Vault f5

  Lake ice, green in the middle. The straw has been pushed aside at one corner.

create a letter aka envelope
  a thing, singular
  in the Vault f5

  An envelope addressed to the arbiter, in a large untidy hand. "If you can read this you can read a board, so you will know what to do with it. In 1952 I took money to lose to Ilse Brandt. The paper is in the safe upstairs. Set it where the queen was given, where the rook waited, and where the king fell. Teodor knows. Look after him, and look after Lena. C. R."

## The people.

create Ilse Brandt aka Brandt, Fräulein Brandt
  a person, very vain, cunning, guilty, unthreatened
  pronouns she
  in the Bar
  mood calm
  temperament desire over honor
  knows the-poisoning, witnessed, certain
  counter pressure

  A straight-backed woman of forty in grey wool, with a pocket set open in front of her. She is playing both sides and despises one of them.

  phrase detail while Ilse Brandt's pressure is at least 3:
    The hand on the pieces is not quite steady.

  goal see-to-the-tea, high
    active when minutes-left is at most 30
    move to the Kitchen
    act ilse-at-the-kettle
    move to the Bar

  when Ilse Brandt moves
    phrase ilse-passes when Ilse Brandt is here

define topics for Ilse Brandt
  about "roth", "casimir roth", "casimir":
    raise Ilse Brandt's pressure by 1
    phrase ilse-slips when Ilse Brandt's pressure is at least 3
    phrase ilse-on-roth when Ilse Brandt's pressure is less than 3
  about "the bar", "the afternoon", "alibi", "this afternoon":
    phrase ilse-lies
  about "vas", "teodor", "teodor vas":
    phrase ilse-on-vas
  about "1952", "the title", "the match":
    raise Ilse Brandt's pressure by 1
    phrase ilse-on-1952

define manner for Ilse Brandt
  when Ilse Brandt is calm:
    beat "She moves a black pawn without looking at it."
    beat "She turns the little board round and considers the other side."

create Teodor Vas aka Vas, Teodor
  a person, honest, stubborn, guiltless, next-victim
  pronouns he
  in the Winter Garden
  mood calm
  temperament honor over fear
  never lies
  states: thinking, free, warned

  An old man in a cardigan with his fists against his temples.

  phrase detail while Teodor Vas is thinking:
    It is his move, and he has not looked up.

  on the player asking or telling Teodor Vas about anything while Teodor Vas is thinking
    refuse teodor-will-not-speak

  on the player talking while Teodor Vas is thinking
    refuse teodor-will-not-speak

define topics for Teodor Vas
  about "roth", "casimir roth", "casimir" while Teodor Vas is thinking:
    refuse teodor-will-not-speak
  about "roth", "casimir roth", "casimir" while Teodor Vas is not thinking:
    phrase teodor-on-roth
  about "1952", "the match", "the money" while Teodor Vas is thinking:
    refuse teodor-will-not-speak
  about "1952", "the match", "the money" while Teodor Vas is not thinking:
    phrase teodor-on-1952
  about "brandt", "ilse", "ilse brandt" while Teodor Vas is thinking:
    refuse teodor-will-not-speak
  about "brandt", "ilse", "ilse brandt" while Teodor Vas is not thinking:
    phrase teodor-on-ilse
  about "tea", "poison", "monkshood" while Teodor Vas is thinking:
    refuse teodor-will-not-speak
  about "tea", "poison", "monkshood" while Teodor Vas is not thinking:
    phrase teodor-on-tea

create Mr Okafor aka Okafor, journalist
  a person, curious, guiltless, unthreatened, patrol with wait-turns 5 and announces-movement true
  route
    the Front Hall
    the Salon
    the Dining Room
  pronouns he
  in the Front Hall
  mood cheerful
  states: hungry, fed

  A journalist in a good tweed jacket and quite the wrong shoes, with a notebook he does not hide.

define greetings for Mr Okafor
  first time: phrase okafor-hello
  on return: phrase okafor-again

define conversation gossip for Mr Okafor, assertive
  opens when Mr Okafor is hungry
  beat:
    phrase okafor-offers
    Mr Okafor asks a-trade
  conclusion:
    phrase okafor-done when Mr Okafor is fed
    phrase okafor-gives-up when Mr Okafor is hungry

define exchange a-trade for Mr Okafor
  answer "poison", "poisoned", "murder", "monkshood", "he was poisoned":
    change Mr Okafor to fed when the tea glass is suspect
    phrase okafor-tells when the tea glass is suspect
    phrase okafor-wants-proof when not the tea glass is suspect
  answer "no", "nothing":
    phrase okafor-shrugs
  on leaving:
    phrase okafor-calls-after

define topics for Mr Okafor
  about "poison", "murder", "monkshood", "roth":
    change Mr Okafor to fed when the tea glass is suspect
    phrase okafor-tells when the tea glass is suspect
    phrase okafor-wants-proof when not the tea glass is suspect
  about "brandt", "ilse", "ilse brandt":
    phrase okafor-on-ilse

create Lena Roth aka Lena, pianist, daughter
  a person, bereaved, guiltless, unthreatened
  pronouns she
  in the Salon
  mood resigned
  feels devoted to Casimir Roth
  carries the carbon copy
  states, reversible: numb, open-hearted, shut-away

  A woman of twenty in a black dress that was meant for concerts.

  phrase detail while Lena Roth is numb:
    She is playing one note with one finger, and listening to it stop.

  phrase detail while Lena Roth is open-hearted:
    She is playing properly now, something slow in a minor key. Her eyes are wet.

  phrase detail while Lena Roth is shut-away:
    The lid is down and her hands are in her lap.

  on every turn while Lena Roth is numb and one chance in 4
    play sound one-note

  on every turn while Lena Roth is open-hearted and one chance in 4
    play sound nocturne

define topics for Lena Roth
  about "her father", "father", "your father", "roth", "casimir":
    change Lena Roth to open-hearted when Lena Roth is numb
    phrase lena-on-father when not Lena Roth is shut-away
    phrase lena-turned-away when Lena Roth is shut-away
  about "poison", "murder", "monkshood", "the truth":
    select on Lena Roth's state
      when numb
        change Lena Roth to shut-away
        phrase lena-shuts-the-lid
      when shut-away
        phrase lena-turned-away
      when open-hearted
        phrase lena-needs-certainty when not the tea glass is suspect
        phrase lena-gives-copy when the tea glass is suspect
        move the carbon copy to the player when the tea glass is suspect
  about "brandt", "ilse", "ilse brandt":
    phrase lena-on-ilse

create a carbon copy aka carbon, carbon scoresheet, copy
  a thing, singular, honest-sheet, square-list

  The carbon of Roth's sheet, in his own large untidy hand. After move forty the chess stops making sense. [em:Kd1. Kd2. Ke2. Ke3. Kf4. Kf5.] The white king walks out alone among the enemy pieces, and no opponent answers.

define sound one-note
  heard: Lena presses one key and listens until it has quite gone.
  heard from afar: From the salon comes one piano note, the same one as before.

define sound nocturne
  heard: The slow piece turns a corner and goes on.
  heard from afar: From the salon comes a slow piece in a minor key, properly played.

create Herr Amsler aka Amsler, manager
  a person, guiltless, unthreatened
  pronouns he
  in the Front Hall
  mood nervous
  carries the pass key

  The manager, in a morning coat, doing sums behind his eyes.

define topics for Herr Amsler
  about "the round", "the evening round", "roth":
    phrase amsler-on-the-round
  about "key", "pass key", "room 23", "23":
    phrase amsler-on-keys
  about "safe":
    phrase amsler-on-the-safe

define phrases en-US
  round-without-him:
    The gong. Six o'clock. The clocks are started, and at board one a glass of tea with lemon stands untouched beside an empty chair. The whole hotel is waiting for you to say a name.
  second-game:
    The gong. Six o'clock. You are still looking for a name when you hear the chair go over in the playing hall. Teodor Vas had taken one swallow of his tea. Two games, two grandmasters, and the road still closed.
  nothing-to-compare:
    There is nothing to be learned by comparing those.
  two-hands:
    You lay them side by side. Two different people wrote these.
  only-a-suspicion:
    The sevens are crossed on both, and the fours lean the same way. You would not swear to it with the naked eye.
  one-hand:
    Under the glass there is no doubt. The same crossed sevens, the same pen lifted at the same point in every K. Ilse Brandt wrote her own scoresheet, and she wrote the one that carries Casimir Roth's name.
  follow-what:
    That does not lead anywhere.
  squares-and-no-board:
    It is a list of squares, and you have no board to put them on.
  no-squares-here:
    The squares on the sheet are not in this part of the hotel.
  walk-ends:
    Kf5 is the last move on the sheet. This is where he stopped.
  no-dial-here:
    There is no dial here.
  dial-is-done:
    The bolts are already drawn.
  dial-clicks:
    Something behind the dial drops, softly, and stays down.
  dial-spins-back:
    The dial runs back to its mark. Whatever had fallen into place has lifted again.
  dial-falls-home:
    The third one falls, and the bolts draw back with a sound like a cleared throat.
  safe-is-shut:
    The bolts are home. It wants three squares.
  no-comfort-wanted:
    That is not somebody who needs comforting.
  lena-comforted:
    You say that you are sorry, and that he was the only player who ever thanked you for a ruling. Lena's hand stops over the key. "He said you were fair," she says. Then she starts to play, properly this time.
  warn-whom:
    That is in no danger.
  warned-the-wrong-one:
    "Is that a threat or a joke?" It is taken as an insult either way, and you have got the wrong person.
  warning-without-proof:
    "People have been telling me to be careful since 1919," says Vas. "Bring me something I can hold in my hand."
  teodor-will-not-speak:
    Teodor Vas raises one finger without looking up. It is his move. He will not say a word until he has made it.
  teodor-believes:
    Vas holds the vial to the light for a long time. "Enough for two," he says. "I was his second. Yes. I see." He takes the lemon out of his saucer and puts it in the palm pot. "I shall drink water tonight."
  accuse-whom:
    You would look foolish.
  wrong-mate:
    You say the name in front of them all. There is an outcry, then a key turned in the linen room door, and the round begins on time. By seven o'clock there is another dead man, and the person you locked up is the only one in the hotel who cannot have done it.
  ilse-takes-you-apart:
    "Show me," says Ilse Brandt, and holds out her hand. You do not have all of it: the handwriting, the poison, the reason, and a living witness. She finds the missing piece at once and is very polite about it. The game goes on.
  mate:
    You put them on the bar in front of her one at a time: the two sheets, the vial, the agreement. Teodor Vas comes in and stands beside you, alive. Ilse Brandt looks at the little board, and then at yours. There is no move that does not make it worse. After a time she lays down her king.

  lena-coda:
    From the salon comes the nocturne her father liked, played right through to the end.
  adjournment-starts:
    You press the lever, and Teodor Vas's clock begins to run.
  clock-has-done-its-work:
    He has made his move. The clock is running for a dead man now.
  teodor-moves:
    At once Vas picks up his bishop, puts it down on b7, presses the clock, and breathes out. "Thank you," he says. "Three hours I have been waiting to do that. Now we can talk."
  plan-text:
    The architect's plan of the cellars, 1908. He was fond of a joke: the vaults are laid out as a chessboard. The letters a to h run from west to east, the numbers 1 to 8 from south to north. The kitchen stair comes down on d1.
  game-text:
    [strong:The Glass Rook Game], played in this hotel in 1911. White gives up the queen on h5. The white rook waits on d1 for nineteen moves and does nothing, and everyone asks why. The black king falls on g7, and then they see.
  snoring:
    Someone is snoring behind 21, in two different keys.
  dripping:
    A tap is dripping behind 22. It is nearly regular. Then it misses one.
  ticking:
    Behind 23 there is a clock, and not a household one. Two hands on one spring: a tournament clock.
  disturbs-guest:
    You wake somebody, and the apologies take ten minutes.
  guest-has-bolted:
    It has been bolted from the inside, with feeling.
  ilse-at-the-kettle:
    Ilse Brandt sets a glass by the kettle, slices a lemon very thin, and takes her time over it.
  ilse-passes:
    Ilse Brandt goes by with her back very straight, and does not see you.
  ilse-on-roth:
    "He was a drawing master," says Ilse. "Now he has the last draw. I am sorry, naturally."
  ilse-slips:
    "Must we go on about Roth? If he had only drunk it at the start like a sensible man, instead of letting it get cold—" She stops. It is the first unfinished sentence you have ever heard from her.
  ilse-lies:
    "I finished at three and came here. I have not left the bar since. Ask the barman, when he is back from his snow."
  ilse-on-vas:
    "Poor Teodor. He remembers too much and understands none of it."
  ilse-on-1952:
    "I won in 1952. It is in the books."
  ilse-sees-vial:
    Ilse looks at the vial for exactly as long as an innocent person would. "How horrid," she says.
  ilse-sees-agreement:
    "A typed page," says Ilse. "Anyone may type." She has gone white along the jaw.
  teodor-on-roth:
    "He played like a man paying a debt. This week he meant to pay it."
  teodor-on-1952:
    "I was his second. I will not tell you a thing I cannot prove, and I will not tell you there is nothing to prove."
  teodor-on-ilse:
    "I have an opinion. An opinion is not a move."
  teodor-on-tea:
    "Lemon, no sugar. Every round since the war. The whole world knows it."
  okafor-hello:
    "The arbiter! Okafor, of the [em:Lagos Courier]. I came for the chess and I seem to have got the other thing."
  okafor-again:
    "Still snowing," says Okafor, "and still nothing I can print."
  okafor-offers:
    Mr Okafor falls in beside you. "I don't give gossip and I don't sell it. I swap. How did the old man die?"
  okafor-tells:
    Okafor stops writing. "Poisoned. All right. Then here is yours, and it is a good one. Somebody walks about at night in the west corridor, in a room nobody has rented. I have the room below. And something in there [em:ticks]."
  okafor-wants-proof:
    "You think so, or you know so?" says Okafor. "I only swap for things people know."
  okafor-shrugs:
    "Then I have nothing either," says Okafor, quite kindly.
  okafor-calls-after:
    "The offer stands!" Okafor calls.
  okafor-done:
    "A pleasure doing business," says Okafor.
  okafor-gives-up:
    "Well, if you hear anything about poison or worse, come and tell me," says Okafor. "I'll have something for you."
  okafor-on-ilse:
    "She doesn't talk to the press. She corrects it."
  lena-on-father:
    "He was teaching me not to be afraid of endings," says Lena. "He put his carbon in my hand after the last round and told me to keep it. He never did that before. Will you tell me the truth, when you know it?"
  lena-shuts-the-lid:
    You say the word as you would say it in a report. Lena closes the lid of the piano and turns her back.
  lena-turned-away:
    She does not turn round.
  lena-needs-certainty:
    "Do you know that," says Lena, "or do you only think it?"
  lena-gives-copy:
    You tell her: the glass, the lemon, the smell of monkshood. She plays to the end of the line before she stops. "Then he knew," she says, and gives you a folded sheet, blue on the back. "That is his carbon. It goes wrong at the end. He never went wrong at the end."
  lena-on-ilse:
    "She sent flowers to my first recital. White ones, with no card. I knew her writing from the envelope: she crosses her sevens."
  amsler-on-the-round:
    "A heart attack," says Amsler. "A very sad heart attack. The round is at six."
  amsler-on-keys:
    "I do not hand my pass key to people on a suspicion. Show me something."
  amsler-on-the-safe:
    "Herr Roth put a paper in it on Monday and set the dial himself. It is a hotel for chess players, we let them. I do not have the squares."
  amsler-cold-tea:
    "It is a glass of cold tea," says Amsler. "I am sorry it was cold."
  amsler-gives-key:
    Amsler sniffs, and goes the colour of his collar. He grew up here; he knows that smell. "Take it," he says, and unhooks the pass key from his chain. "Anything that is locked. Only be quiet about it. And the round is still at six."
  gong-five:
    Somewhere in the hotel a gong is struck once. Five o'clock.
  gong-quarter:
    The gong again, twice. A quarter to six. The players will be thinking of their seats.
  cold-bites:
    You cannot feel your ears.
  cold-drives-you-in:
    Another minute of this and there would be two bodies. You stamp back into the hotel.
  clock-already-stopped:
    It has stopped. You did that much for him.
  clock-stops:
    You press the lever down and the ticking ends. It is the only thing left in the hall that was moving.
  tea-smells:
    Lemon, and under the lemon something green and rank, like a crushed stem. You know it from summer walks above the tree line: monkshood.
  tea-drunk:
    It is cold and very bitter. You have time to think that forty minutes is generous.
  watch-face:
    It is {number:left} minutes to six.

before the game starts
  change the player to the arbiter
