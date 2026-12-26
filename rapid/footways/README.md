# T stations and bus stops to public doors

These desktop walks cover all 29 Places. Fenway Gate A and Ross Way have their own targets, bringing the total to 31. There are 46 approaches from rail and 11 from buses. These are routes in the game only.

## Rail

| Station | Line | Exit key | Destinations |
| --- | --- | --- | --- |
| Davis | Red | busway | The Burren |
| Harvard | Red | brattle | Tasty Burger on JFK, The Sinclair |
| Harvard | Red | square | Hong Kong, BerryLine |
| Central | Red | ibmass / obmass | Dunkin’, ManRay, Tasty Burger |
| Central | Red | pearl / essex | 5 Spices House, The Phoenix Landing |
| Kendall/MIT | Red | sbmain / nbmain | MIT Infinite Corridor, MIT Club Tennis, Brothers Marketplace |
| Charles/MGH | Red | main | Beacon Hill Pub |
| Downtown Crossing | Red, Orange | temple | Brattle Book Shop |
| Copley | Green | church / bpl | Boston Public Library, both Boylston Dunkin’ locations |
| Kenmore | Green | elevator948 | Fenway Park, Gate A, Tasty Burger Van Ness, Ross Way, SOJUba |
| North Station | Green, Orange | tdgarden / causeways / valenti | North Station, The Harp, Pizzeria Regina respectively |
| Back Bay | Orange | dartms | Tasty Burger |
| State | Orange, Blue | congress | Quincy Market |
| Aquarium | Blue | atlanticelev | New England Aquarium |
| Maverick | Blue | square | Santarpio’s Pizza |

The route to Santarpio’s starts at Maverick to avoid the Airport ramps. The BerryLine walk approaches Arrow Street from the east to avoid blocked sidewalks at the queue. Longer trips follow the actual street and campus paths, including the Linde and Amherst Alley approach to the tennis courts.

## Bus

Dorchester Dunkin’ (`dot`) is served exclusively by bus because walks from JFK/UMass and Andrew both encounter I-93 lanes or ramps without a verified separate walking level. The 8 or 41 rider stays on the same sidewalk from Columbia Road to the door. From the 16 or 17 there are two painted crossings at Sexton Court and Boston Street.

| Route | Arrival flag | Destinations | Walk |
| --- | --- | --- | --- |
| 8, 41 | Columbia Rd opp Pond St · 1399779821 | Dorchester Dunkin’ | 207 m |
| 16, 17 | Boston St opp Mayhew St · 1399776914 | Dorchester Dunkin’ | 173 m |
| 1 | 77 Massachusetts Ave · 1399811978 | MIT Infinite Corridor | 51 m |
| 1 | Massachusetts Ave @ Prospect St · 11951116477 | Dunkin’, ManRay, Tasty Burger | 46–167 m |
| 1, 70 | Massachusetts Ave @ Pearl St · 981381484 | 5 Spices House, The Phoenix Landing | 64–109 m |
| 47 | Brookline St @ Green St · 1399777767 | 5 Spices House, The Phoenix Landing | 125–169 m |
| 57 | Kenmore · Bay A · 897 | Fenway Park | 556 m |

## How the routes work

The offline survey used the game’s X/Z grid, actual station exits, street edges, Cambridge paving triangles, sidewalks, public paths, crosswalk markings and collision geometry. Search each sidewalk leg separately and join the legs at approved curb pairs. Inspect every turn before storing the resulting points as integer centimetres in `paths.js` or `byBus.js`. Shared sections are stored once. The browser only unpacks these points and checks the selected route against the current scene.

`walksFrom(station, line, dir)` filters `walkLinks`. Bus walks live separately in `busPaths`, with a numeric `stop` and a first point within four metres of the flag. Exit direction 0 accepts both platforms. `footRoute(g, car, link, start?)` returns a start pose, points, crossings, length in metres and goal, or `null` for a blocked route. Each crossing’s `index` and `end` identify the near and far curb points. Live traffic can change after launch. The player has to check each crossing and the normal walking collision tests still apply.

On the west sidewalk of Brookline Avenue, `reserveFootways(g)` moves two generated signs and one hydrant 31–38 cm toward the curb within their original spatial grid cells. Call it immediately after street object placement, before rendering or caching fixture heights.

## Verification

Run these from the game root with the desktop map assets in `dist/`.

```sh
node rapid/footways/footways.test.js
node rapid/footways/byBus.test.js
node rapid/outing/outing.test.js
```

The first suite builds the street and station scene, checks 114 platform and branch combinations and samples 15.3 km of paths at intervals no larger than 36 mm. It checks parked cars, fixtures, doors, collision margins, tracks, highways, grade changes, water and crossing paint. Of 111 curb pairs, 107 are marked. The other four are the same short Reif Innovation Corridor driveway on the MIT walks. It also follows every route through that scene at 7 and 12 Hz. The bus suite uses the same scene with stopped buses, every upstream parking location and 13 marked crossings. The outing suite tests the planner and guidance through 144 Hz.
