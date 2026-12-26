// A station opening is a measure of interest. A visit, a replay inside
// the station, a menu click and a completed challenge are different events.
// Keep the dashboard labels independent of the live UI and players' choices.
const coffee = {order:'Order coffee', shift:'Morning rush', run:'Dunkin’ Run', seat:'Sit down'}
const stations = {
  tasty:['Tasty Burger, Central Square', {
    order:'Order at the counter', pickup:'Pick up', booth:'Grab a booth',
    pool:'Pool', tv:'Watch TV', box:'Jukebox'
  }],
  jfk:['Tasty Burger, Harvard Square', {order:'Order at the counter', pool:'Downstairs pool', seat:'Window seat'}],
  backbay:['Tasty Burger, Back Bay', {order:'Order to go', view:'Window seat', tv:'Catch the game'}],
  van:['Tasty Burger, Fenway', {order:'Order at the bar', tv:'Watch sports', window:'Corner table'}],
  ross:['Tasty Take Out, Fenway', {order:'Pick up a burger'}],
  jersey:['Fenway Park, Tasty Burger', {order:'Burgers and shakes'}],
  dunkin:['Dunkin’, Back Bay', coffee],
  pru:['Dunkin’, Prudential', {...coffee, look:'Atrium'}],
  central:['Dunkin’, Central Square', coffee],
  dot:['Dunkin’, Dorchester', coffee],
  regina:['Pizzeria Regina', {
    order:'Order pizza', oven:'Oven shift', tv:'Watch the game', box:'Jukebox', booth:'Window seat'
  }],
  santarpios:['Santarpio’s Pizza', {
    grill:'Charcoal grill', order:'Order pizza', bar:'Sit at the bar', phone:'Pay phone',
    booth:'Back room', gallery:'Sports wall'
  }],
  kong:['Hong Kong', {
    order:'Order food', fortune:'Fortune cookie', window:'Street view', bowl:'Scorpion bowl',
    bar:'Mix punch', karaoke:'Karaoke', booth:'Upstairs booth'
  }],
  burren:['The Burren', {
    session:'Irish session', drum:'Join on drums', order:'Pub kitchen', seat:'Window seat',
    trivia:'Pub trivia', back:'Backroom set'
  }],
  pub:['Beacon Hill Pub', {
    darts:'Darts', hoops:'Hoops', golf:'Arcade golf', foosball:'Foosball', punch:'Punch bag', karaoke:'Karaoke'
  }],
  fenway:['Fenway Park', {
    bat:'Home run derby', view:'Find a seat', third:'Third base deck', big:'Big concourse', history:'1912 ticket booth'
  }],
  north:['North Station', {
    skater:'Flying goal', steps:'Garden escalator', show:'Big Night Live', trains:'Departures', plaza:'Causeway view'
  }],
  harp:['The Harp', {
    tv:'Watch the game', shoot:'Hockey shootout', fan:'Meet the fan', quiz:'Sports trivia',
    window:'Causeway view', dj:'DJ booth', party:'Dance floor'
  }],
  quincy:['Quincy Market', {
    directory:'Food hall', chowda:'Chowder', lunch:'Lunch rush', rotunda:'Rotunda', east:'East end', view:'Balcony',
    'food-bakey':'Bakey Babka', 'food-pokeworks':'Pokeworks', 'food-cookies':'The Boston Chipyard',
    'food-pasta':'DalMoros', 'food-pastry':'West End Strollers', 'food-shake':'Monkey Bar',
    'food-fish':'Boston & Maine Fish Co.', 'food-gyro':'Steve’s Greek Cuisine', 'food-wok':'Jen Lai',
    'food-chowda':'Boston Chowda', 'food-pizza':'Regina Pizzeria', 'food-berry':'The Berry Twist',
    'food-mona':'Mona Sweets', 'food-gelato':'Joey’s Gelateria', 'food-bakery':'North End Bakery',
    'food-azul':'Azul Mexican Kitchen', 'food-tea':'ViVi Bubble Tea', 'food-kongdog':'KongDog',
    'food-sushi':'Ueno Sushi', 'food-paso':'El Paso Enchiladas', 'food-lobsta':'Wicked Lobsta',
    'food-curry':'The Maharaja', 'food-smash':'Smashed by BRED', 'food-oyster':'Oyster Bar',
    'food-dog':'The Dog House', 'food-megumi':'Megumi', 'food-prime':'The Prime Shoppe',
    'food-waffle':'Naughty Waffle', 'food-scoops':'Boston Scoops'
  }],
  infinite:['MIT Infinite Corridor', {
    lobby:'Lobby 7', clubs:'Club fair', memorial:'Lobby 10', eight:'Building 8',
    gallery:'Third floor', planets:'Space walk', henge:'MIThenge'
  }],
  tennis:['MIT Club Tennis', {tiebreak:'Singles tiebreak', rally:'Rally practice', watch:'Watch courts', club:'Meet the team'}],
  sinclair:['The Sinclair', {
    show:'See the band', mix:'Run sound', merch:'Merch table', lobby:'Lobby bar',
    club:'Club', balcony:'Mezzanine', roof:'Rooftop patio'
  }],
  spice:['5 Spices House', {drypot:'Order dry pot', counter:'At the counter', window:'Window seat', banquet:'Lazy Susan'}],
  berry:['BerryLine', {sundae:'Build a cup', shift:'Work the line', view:'Window seat'}],
  library:['Boston Public Library', {
    bates:'Bates Hall', hunt:'Lost Volumes', lions:'Marble lions', read:'Read a book', clock:'Oak clocks', mosaic:'Zodiac floor'
  }],
  aquarium:['New England Aquarium', {photo:'Reef photo safari', penguins:'African penguins', top:'Tank overlook', jellies:'Sea jellies'}],
  manray:['ManRay', {decks:'DJ booth', dance:'Mirror memory game', lounge:'Dominion Lounge'}],
  sojuba:['SOJUba', {pour:'Tower pour', wings:'Window seats', neon:'Neon booth'}],
  phoenix:['The Phoenix Landing', {penalties:'Save penalties', wall:'Reds wall', kitchen:'Pub kitchen', late:'Club night'}],
  brothers:['Brothers Marketplace', {
    flowers:'Flower stand', produce:'Fresh produce', bakery:'Bakery & coffee', pantry:'Grocery aisle',
    kitchen:'Prepared foods', mural:'Cambridge mural', checkout:'Self-checkout', cafe:'Window seat'
  }],
  brattle:['Brattle Book Shop', {
    browse:'Browse books', maps:'Maps and prints', rare:'Rare books', lot:'Outdoor carts', three:'$3 cart', one:'$1 cart'
  }]
}

export const rooms = Object.freeze(Object.fromEntries(
  Object.entries(stations).flatMap(([venue, [name, options]]) =>
    Object.entries(options).map(([station, label]) => [venue+'-'+station, name+' · '+label]))
))

export function recordOpen(counts, venue, station) {
  if (!counts || typeof venue !== 'string' || typeof station !== 'string') return
  if (!Object.hasOwn(stations, venue) || !Object.hasOwn(stations[venue][1], station)) return
  // Pass a single public key. Never pass the plan, an order, song, or score.
  try { counts.open?.(venue+'-'+station) } catch { /* Optional metrics must not interrupt play. */ }
}
