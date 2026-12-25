# Street traffic

`spec.js` is the source of dimensions for the physics and the panel builder. The front of the car is local −Z. Tire spindles, fender apertures, driver seat and roof belong to that same frame. `pools.js` gives each style two distances, with a few metres of hysteresis. The closer models have transparent glass with a separate driver’s window. The static variant in parking challenges uses the same silhouette.

The scratch, roll, indicator, door and impact controls travel as instance attributes. Wheels and the two strongest collision sites are evaluated in `finish.js`. Only other drivers’ vehicles enter this pipeline. Parked cars have no driver and no running lights. The Highlander keeps its own drivetrain and materials, with no damage applied.

`drivers.js` blends between two jointly built poses. The window drops before the arm raises and rises after it retracts. When the player gets a spoken response, desktop can frame the same driver in a second small viewport. The viewport uses the same body buffers and animation time. Disable it under **Pause → Driver close-ups**. It defaults off with reduced motion.

The reference for the low-floor bus is a [route 1 bus in Cambridge](https://commons.wikimedia.org/wiki/File:MBTA_route_1_bus_south_of_Lafayette_Square,_July_2021.jpg). The modeled doors, mirrors, wheel hardware, fascia, interior and roof use original geometry. The ads, fictional number plates and headsign artwork are drawn at runtime.

## Inspection

Run `node tools/traffic/fleet.test.js` to check dimensions, attachment ranges, lights and instance resets. For the optional isolated lighting test, bundle `tools/traffic/lot.js` with esbuild as a browser script in a local HTML body. The hash fields select kind (0–5), camera azimuth, camera height, distance, elapsed time of gesture and hexadecimal paint. For example, `#1,-1.52,1.53,2.87,1.23,284466` checks a close driver view. The inspection scene is excluded from dist.

## Ride the bus on desktop

Use **Pause → Ride the 1** or get out near a yellow stop flag. Try [Route 1 at MIT](../dist/index.html#bus=1) or [Route 47 at Magazine Street](../dist/index.html#bus=47). **J** cycles destinations on a shared flag. **E** calls that bus. Wait for it, walk away to cancel, or skip the wait with **J**. On board, change seats with **C**, request a stop or step off through open doors with **E**, or jump to the next stop with **J**. **R** returns to the Highlander. Sharing remembers the platform and the selected branch.

The desktop game includes 790 platforms, 1,032 boarding choices and 209 runs. The simulation runs on continuous portions that fit in the driving map. A bus can carry riders between stops on 52 routes. Other short fragments appear in traffic. Printed destinations represent the actual route direction. The last accessible platform in this game can be earlier. The headways, waiting passengers and service interruptions are fictional. Selected stops on the 1 and 47 have recorded announcements.

At [Kenmore](../dist/index.html#kenmore), [the 57](../dist/index.html#bus=57) stops at Bay A. The [8](../dist/index.html#bus=8/899) and [19](../dist/index.html#bus=19/899) share Bay C. Step away from the flag toward the Green Line entrance and press **E** to transfer. The 60 sign at Bay B is scenery. The platform positions, stop numbers and loop in kenmore.js follow the [MBTA feed](https://cdn.mbta.com/MBTA_GTFS.zip). The outbound 57 now shows Watertown, and the playable segment ends in Allston. The hotel side of Commonwealth Avenue keeps the Highlander clear of the turning loop. Run `node tools/traffic/kenmore.test.js` to check six rush-hour trips and the transfers.

[Bus paths and platforms](../dist/bus.json) derive from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via the [Massachusetts extract](https://download.geofabrik.de/north-america/us/massachusetts.html), distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Rebuild from the project root with Python and osmium, then Node. The stop ids are OSM nodes, path ids are relations and horizontal coordinates are decimetres. The generator clips at incompatible roads, matches curbs to Cambridge pavement, fits a continuous lane and culls unsafe stops.

```sh
python3 tools/traffic/extract.py massachusetts-latest.osm.pbf > /tmp/transit.json
node tools/traffic/services.js /tmp/transit.json
node tools/traffic/transit.test.js
```

The service builder uses the current curb profiles. For a new base map, pass the new [street outlines](../streets/README.md#paving) after the output filename. The tests check the flag locations after rounding to decimetres. Each platform keeps its source node ID.

The entry to [MIT Building 9](https://capitalprojects.mit.edu/node/49) and the [Mass Ave stop](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.359371%2C-71.093863&heading=59.6) use hand-built geometry and drawn signs.

## The Masshole Meter

Press **I** for a trip report. **New trip** starts both the score and the statistics over, leaving the car where it is. You can hide the small readout in the report. Only the display preference is stored. The meter, current location and event history stay in memory for this drive.

The meter reacts to actual contact impulses and driver interactions. An overtake only counts after the other car clears the rear bumper, a one-way violation needs sustained opposing travel, and a red requires a forward crossing on the same street level. Honk repeatedly and the same button gets more expensive. Steady driving, stopping for red and waiting for green cool things down. A clean half mile earns extra relief. Higher scores shorten nearby drivers’ patience, extend their horns and change which lines they reach for first. Challenge outcomes remain independent.

**T** tunes in The Rotary. **Y** skips to the next discussion. There are 125 local segments, including 60 different discussions and call-ins. **Shift + T** selects the 32 new Patriots conversations or returns to all sports. Regular programming alternates between the football and all-sports lists. The station samples current conditions between segments and suppresses repeated reports. The callers, hosts and sponsors are fictional. The score, callbacks and rotation have tests in `tools/traffic/conduct.test.js` and `tools/radio.test.js`.

## Double parking

On the desktop build, select **O**, then **9** in road events or start at `#pickups`. **F** enables audio and **H** honks. [Pickup traffic](pickups.js) tests a second row alongside existing curb parking, avoids junctions and transit conflicts, and admits a car only when it has a departure path. The vehicles flash amber on both sides and other drivers slow or pass them. A horn prompts an excuse and can shorten the wait for a safe merge. Scripted challenges keep their own traffic.

Where the curb is clear, a restaurant runner meets a customer behind the stopped car. Watch for the customer checking a phone and the paper order changing hands. Both return to the sidewalk before the turn signal comes on. A blocked curb or cycle lane can rule out the handoff. These background characters never affect traffic, player controls or collisions.

Run `node tools/pickups.test.js` for the multi-street checks and `node traffic/takeout.test.js` for the handoff. Add `--desktop` to the latter command to repeat the Newbury preview with the full street inventory, moving cyclists and pedestrians.

## Tire grip and collisions

For a burnout, hold **W + Space** at rest and release **Space** to launch. At speed, hold the same pair during a turn for a powered slide. Lift off the handbrake and steer the other way to recover. A slide that ends at rest cannot start a burnout unless you release and press a key again. The five-speed automatic is an arcade approximation of the [2004 V6](https://www.auto-brochures.com/makes/Toyota/Highlander/Toyota_US%20Highlander_2004.pdf#page=4). It uses the model’s tire dimensions and separate shift and kick-down thresholds. Revs and load drive the cluster and a six-pulse synthetic engine. A standing burnout spins the front pair and holds the rears.

Separate tire paths follow the elevation of the road, including the active bridge or tunnel. Rain and packed snow change their appearance and lifetime. The two strongest damage sites on other vehicles affect light emission, lens glow and light cast on the pavement. Hard hits can release wheel covers, trim and lens fragments. The Highlander takes impulses but never deforms. Reduced motion turns off the impact jolt and fragment shower. See `tools/traffic/handling.test.js`.

## Rush hour

On desktop press **V → Rush** to jump to 5:15 p.m. or drag the clock to the morning commute around 8:15 a.m. A running clock varies demand without reloading. Morning and evening demand, timing, driver temperament and queueing are simulated. Challenges keep their own difficulty and traffic limits. The radio gets the same peak signal that drivers use.

Cambridge lanes follow transverse measurements of the public pavement and markings in the game. The routing graph and curb can be several metres apart. Rebuild `dist/sections.bin` with `node tools/traffic/sections.js` after a pavement update. Other streets use the centerline, road class, width, parking and bridge or tunnel geometry.

The regular test includes four continuous passenger trips. To ride to the next station from every boarding choice in evening traffic, run `node tools/traffic/rush.test.js --every`. It checks boarding, the stop request, travel time and alighting, with no skip commands. Like the rest of the fleet, a stalled bus can take priority through a jam after a wait on green. Overlapping ambient traffic is culled in its favor as a last resort.

## Emergency traffic

In desktop free drive, fire engines, ambulances and patrol utilities answer simulated calls. Pull over when you hear one. Yielding can lower a high meter by eight points. Press **F** to turn on audio. The synthesized sirens have a different pattern for each service, with Doppler shift, occlusion, direction, cabin filtering and two delayed returns. Reduced motion holds warning lamps steady and turns off the tracking shot.

| Start | Service | Street |
| --- | --- | --- |
| `#event=fire` | Engine 33 | Boylston Street |
| `#event=police` | Boston Police | Massachusetts Avenue in Back Bay |
| `#event=ems` | Pro EMS | Central Square |
| `#event=cambridge` | Engine 1 | Massachusetts Avenue at MIT |
| `#event=somerville` | Engine 2 | Broadway |

The shared starts reserve a path before adding ambient traffic. The camera follows the approach until you drive or drag it. Regular calls leave the camera alone. Dispatch follows contiguous roads and respects direction, curve radius, water, road width, parking and buildings. Traffic signals a move toward the curb or brakes clear of the intersection. The rig can pass a stopped player if the lane is wide enough. Challenges, active bus pickups, bridge decks and tunnels take priority.

The vehicles and calls are original approximations. Visual references include [Boston Engine 33](https://bostonfirehistory.org/fire-companies/engine-co-fire-companies/7134-2/), [Cambridge Fire Department](https://www.cambridgema.gov/cfd/aboutus/firehousesandapparatus/headquarters/engine1) and [Boston EMS](https://www.flickr.com/photos/emergency_vehicles/25097555208).

## Delivery stops

In daylight a double-parked step van can appear ahead at a curb with both a parked car and space to pass. The driver unloads two parcels, passes them to a worker at the storefront, closes the roll-up door and signals for a gap in traffic. Local drivers signal before passing on the left and yield for the van to pull out. Use `#event=delivery` to visit one on Boylston. The courier company is fictional.

## Road work

Start at `#event=closure` for the Exeter Street road crew. In this scenario the signed detour goes right on Newbury, left on Gloucester, then back via Boylston to the Boston Public Library block. Amber bars appear on the radar and map. The opening at each end of a closure remains accessible, but directions may require backtracking.

In free drive the planner checks width, junctions, existing traffic, nearby starts, transit, road direction and a legal diversion before choosing a block. Street crews and the schedule are fictional. The work area blocks vehicles and pedestrians, while the sidewalks and cross street stay open. Leaving the area or resetting the simulation clears it.

## City events

**O** opens [City events](../dist/index.html#events) in desktop free drive. Pick a start with the mouse or 1–8. City sound follows F and the radio follows T. The same scenarios can occur during ordinary driving.

[Game day](../dist/index.html?season=summer&time=17.6#event=baseball) stages a home game in any weather. The fictional free-drive schedule uses game time and local weekday, optionally set with `?day=0` (Sunday) through `?day=6` (Saturday). V changes the hour. Wednesday and Sunday are matinees. The crowd walks toward the ballpark before the game and reverses after the late innings. Winter, snow and thunderstorms cancel automatic games.

The two ticket lines on Jersey and the rail at Arthur’s Way divert cars while people can walk through. Navigation redirects a closed destination to the street outside the nearer gate. A change of time won't box in the player. Challenges use their normal traffic rules.

## Sidewalks

On desktop, `pedestrians.js` and `crowd/routes.js` place people at measured curb offsets, join split polylines, check every near-corner connector, and plan passes. A crossing still needs a real junction, a clear destination and a gap in traffic. The Highlander retains manual braking. At a blocked corner the walker retraces the connector on foot. Time, neighborhood and season affect the crowd. At Copley Square watch tourists raise their cameras to their eyes. Walk along Mass Ave to see college colors. In rain some people open umbrellas.

`crowd/pose.js` reserves one extra transform for a camera or a court racquet. The camera uses both arms with a two-link solve. A separate animal rig uses the same instance layout with four independently phased legs, a wagging tail, a collar attached at the neck and nine coat patterns. Each lead curves from the transformed wrist to the transformed collar. A dog tries single file if two abreast won't fit.

Run `node tools/traffic/walkers.test.js` for six multi-block samples with active rush traffic. Bundle `tools/traffic/sidewalk.js` like the traffic check above to inspect outfits 1–8. The fields after the outfit select azimuth, camera height, range, pose time, season index, focal height, outfit variant, forward offset, lateral offset and geometry distance. The check never runs in the published game.

## Between the banks

The bike-lane stripe in `decks.js` governs both the paint in `spans.js` and motor vehicle clearance. The BU bridge has a displaced double yellow. Longfellow has a variable-width rail reservation. On Harvard Bridge the striped area is a buffer. The bus runs keep the curb platform positions, with extra samples at the bridge approaches so the bus takes the right elevation.

`crowd/tracks.js` and `crowd/promenades.js` bring the elevated footways, six directional bike lanes, Esplanade, Public Garden and longer park paths to life. The cyclists use the same two-link joint solve as the tennis players. Each bicycle has an independent steering head, wheel rotation, crank and pedals. Both styles have lights and a two-strike bell. In the sidewalk inspection scene, 9 selects the shared bike and 10 the lighter road bike. The time field sets the pedal phase in radians. Run `node tools/traffic/bridges.test.js` to check the crossing levels and painted clearances with both motor and park traffic active.
