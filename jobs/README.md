# City challenges

The challenge selector groups four cards per set. The left and right arrows change sets. Press 1 through 4 for the matching card. B returns to the picker, R retries, and quitting restores the previous Highlander position or walk.

## Storrowed

`#play=storrow` starts three linked rescues. Each rental has already taken a wrong turn. Follow the exit instruction, cross the amber gate and continue to the checkered finish. Save all three roofs in 155 seconds. Hitting another vehicle or a wall costs 2.5 seconds. Reaching a low structure ends the run.

The box height follows the [rental company's published dimensions](https://www.uhaul.com/Tips/overhead-clearance-height-for-a-26-ft-u-haul-moving-truck-33248/). An equal limit counts as no clearance. The [parkway references](../tools/river/README.md) describe the street data. These are fictional game scenarios with simplified heights and road geometry. Never use the game for navigation.

[Driving simulations](../tools/jobs/storrow.test.js) check the exits with and without traffic, a deliberate missed exit at each location and all 15 conflict points including the separate road levels above the tunnel.

## The Big Dig

`#play=dig` dispatches the Highlander on three runs through the O’Neill Tunnel. Stay out of the orange-barrel tapers (six seconds per incursion) and follow the changing exit instructions. A missed fork costs ten seconds and returns the car to its approach. Wall and vehicle hits cost two seconds. A clean work site earns a bonus. Each retry chooses new assignments and lane closures.

Both main lines and five ramps work in free drive. [MassDOT's project overview](https://www.mass.gov/info-details/the-big-dig-tunnels-and-bridges) gives the limits of the underground section. The [Boston MPO diagram](https://www.ctps.org/pub/Express_Highway_Count_Locations/30_I93_Central_Artery.pdf) and [MassDOT's current exit numbering](https://www.mass.gov/doc/exit-renumbering-i-93/download) informed the destinations. [Centerlines](../arteryLines.js) are adapted from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The game uses a four-lane through section, simplified ramp forks and adjusted mouth positions to clear surface roads. Additional ramps, lane changes, grades and maintenance conditions are approximations. [Simulations](../tools/jobs/dig.test.js) check all seven paths in both directions, verify that navigation uses the correct level and run the dispatches through the game physics.

## The Airport Run

`#play=airport` starts on Congress Street. Race a passenger to one of six fictional flights. The cyan route uses I-90 and the Ted Williams Tunnel. Passes in the tunnel earn 1.5 seconds and impacts cost four seconds. Slow down before the daylight at the far end. Turn right and stay right for the upper road. If you go under the deck, press E for a ten-second recovery. Stop in the blue rectangle at the assigned terminal door and press E to unload. Press C and drag to look over at the passenger. F enables sound, with subtitles available either way.

The [Massport map](https://maps.massport.com/) and a [Terminal B guide](https://www.bluenilelivery.com/bos-terminal-b-arrival-dropoff-guide/) informed the upper road and airline areas. Street View provided references for the [garage entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.363735%2C-71.019295&heading=166.4&pitch=0&fov=79), [west curb](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.362952%2C-71.019039&heading=210.5&pitch=0&fov=79), [turnaround](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.361404%2C-71.018201&heading=72.8&pitch=0&fov=79) and [east curb](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.362268%2C-71.018189&heading=356.6&pitch=0&fov=79). Road lines derived from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL 1.0 are in [departureLines.js](../departureLines.js). The model simplifies the garage, grades, guardrails, door intervals and airline assignments. [Tests](../tools/jobs/airport.test.js) drive every dispatch using player physics and check the curb and camera clearance on both levels. The automated drives exclude live traffic.

## Snow Emergency

`#play=snow` gives you 144 seconds to find one open space on East Fourth through East Seventh in South Boston. Press E to cycle the four leads. Get within 95 feet to check one. Stop inside the blue box, within 9° of the curb, for just over a second. Eight work trucks clear two overlapping routes. A plow strike costs 13 seconds, a space saver costs 12 and other collisions cost five. The game accepts either orientation in the indicated bay. It temporarily sets the weather to a snowstorm with blowing snow and low traction.

The search draws from the [City's description of space savers](https://www.boston.gov/departments/311/what-do-your-car-when-it-snows) and [South Boston photographs](https://www.boston.com/uncategorized/noprimarytagmatch/2013/02/11/southies-creative-winter-parking-spot-saving-tradition-2/), including a folding chair on East Fifth and an ironing board. Spaces, fines in seconds and routes are fictional. [Checks](../tools/jobs/snow.test.js) cover the road connections, all 24 reverse parks using steering and pedals on the actual grades, both plow loops, reserved bays, scoring and timeout.

## Dunkin’ Run

`#play=coffee` starts at the Prudential Center. Carry six iced coffees down Boylston, turn by the Public Garden and continue along Beacon to Fenway Park. Pull into each blue box, stop and press E. Finish all handoffs within 344 seconds. If any undelivered drink falls below 50%, the run ends. The liquids respond continuously to acceleration, steering and sudden changes in speed. Avoid hard hits to keep the lids on. Look over at the passenger seat in the driver camera to see the actual drinks. The carrier and gauge use the same levels. The fictional customers react to the amount left at their stop.

[The test route](../tools/jobs/coffee.test.js) uses the live road graph with moving traffic omitted. It tests all six deliveries with the actual steering, throttle, brake and spill simulation, checks the Ring Road crossing and separately verifies loss by collision.

## Moving Day Pro

`#play=pro` leaves [844 Main Street, Cambridge](https://www.uhaul.com/Locations/Truck-Rentals-near-Cambridge-MA-02139/837051/) in a 26-foot truck. Stop in the bays on Pearl, Putnam, Pleasant and Green. Press E to open the truck. Move each item with the arrow keys or WASD, rotate with Q, then press E or Space to strap it in. X undoes the last placement. H repacks the existing load and suggests a spot for the current item, costing 15 seconds. Watch the turning radius and the truck's growing weight. At Harvard Street stop and press E to unload before 8 minutes 15 seconds have passed.

The [street model](../mainStreet.js) is drawn from the [marquee](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.36333%2C-71.098211&heading=224.4&pitch=0&fov=79), [drive-in](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.363357%2C-71.098539&heading=181.6&pitch=0&fov=79), [lot](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.363312%2C-71.097968&heading=201.4&pitch=0&fov=79) and [metal warehouse](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.363375%2C-71.09883&heading=183.5&pitch=0&fov=79) views. All graphics are original. Equipment, weights, layouts, bay sizes and moves are fictional. The [driving test](../tools/jobs/pro.test.js) takes all five legs on the street graph with traffic disabled, loads all eight pieces using the keyboard interface, checks overlaps, undo, weight, assists and delivery, then runs a timeout.

## Last Call

`#play=last` starts on Hanover Street after midnight. Pick up Des at the Bell in Hand, Danno at the Harp, Becca at the old Beacon Hill Pub, then Sully at the Hong Kong in Harvard Square. Bring them to Tasty Burger in Central Square. Each leg has its own deadline in addition to the whole-run clock. Stop in the marked bay and press E. The friends, closing time, dialogue and visits are fictional. They do not represent real patrons, staff or the current operating hours of any business.

Harsh turns, skids, collisions and high speeds raise the queasiness gauge. Ease off or pull over and use X to pass out water. Press J while stopped to look at the passengers. J returns to the road, as does accelerating. F toggles audio. The four fictional adults have 72 original captioned lines, including four alternating conversations. Replies only start once the relevant people are on board. The [test](../tools/jobs/last.test.js) completes all five legs using steering and pedals without traffic and covers late arrival, a water break, nausea, the order of replies and the pickup camera.

## The Pothole Challenge

`#play=cake` starts with a fictional wedding order on the passenger seat near Mike’s Pastry on Hanover. Deliver it outside the Lenox on Boylston within 6 minutes and 30 seconds. The gold rings and damaged asphalt indicate fictional potholes. The little tire diagram tracks the nearest one ahead in your path. Straddle it, change lanes or slow to 10 mph or less before your tires reach the mark. Braking in a hole can still put the back tires through at speed. Avoid hard turns and collisions. Press J while stopped to see the swans and the condition of each tier. Press E when stationary in the delivery zone.

The [chassis](../suspension.js) computes four contact heights from the [same surface marks](../potholes.js) that get drawn under the wheels. The regular pits, asphalt repairs and curbs affect free drive too. These impressions and the game-specific yellow rings are synthetic. They do not report road conditions. The [test drive](../tools/jobs/cake.test.js) verifies independent wheel hits, damping, slide clearance, safe speed, failure, a full delivery using steering and pedals without traffic and cleanup.
