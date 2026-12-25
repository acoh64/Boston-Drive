# Southie Skid School

Start [the course](https://acoh64.github.io/Boston-Drive/#play=school) or press **B**, choose **Extra miles** and pick **Southie Skid School**. The fictional 340 m course fits a surveyed stretch of the convention center’s South Lot. Its position and orientation follow [OpenStreetMap way 325738674](https://www.openstreetmap.org/way/325738674) and the [venue parking diagram](https://cdn2.hubspot.net/hubfs/146726/BCEC_South_Parking_Lot_map_1.pdf#page=1). The cones, fresh snow, flag markings and two-minute competition are original to the game.

* Use **W** for the run-up. The precision bonus peaks at 30 mph as you cross the checkered stripe.
* Hit **S** at the stripe. The gauge predicts roughly where a straight stop will end if you brake now. Release S as you stop or the transmission will shift into reverse. Use **Space** to stay still. A full stop with all four corners of the Highlander inside the blue rectangle earns up to 400 points. The closer to the center, the better.
* Take the left hairpin at about 15 mph. Use brief steering inputs with **A** and **D**, then lift off a bit for the slalom. All six numbered gates must be passed in order.
* Stop in the second box before time runs out. Hitting a cone costs 1.5 seconds. If you miss a gate, **E** puts you back on course for four seconds. **R** restarts the full challenge.

The exercise uses the normal Highlander, hill data, tire model, suspension and snow settings. The braking gauge estimates stopping distance from the current speed, pitch and available grip. Sliding sideways and braking while turning can carry the car beyond that estimate. The lesson and driving model are for play.

Run `node jobs/school/school.test.js` to drive the course on the real map with the game’s steering, pedal and handbrake inputs. It also checks the gate order, recovery, penalties, incorrect stops, running out of time, and finish times at 20 to 120 frames per second.
