# Ride, visibility and tire feedback

The desktop suspension integrates vertical movement at four wheels plus the body’s heave, pitch and roll. [Toyota’s 2004 specifications](https://www.auto-brochures.com/makes/Toyota/Highlander/Toyota_US%20Highlander_2004.pdf#page=4) informed the axle spacing, track and independent strut layout. The [quarter-car equations](https://pymycar.readthedocs.io/en/stable/theory/vertical_models/quarter_car_model.html) are a useful starting point for one corner. This game couples all four corners through the body and the two anti-roll bars. The assumed masses, inertia, spring rates, damper bypasses, travel and tire stiffness are hand tuned. The camera response and driver assistance are also game effects.

Each tire follows local height, uneven curbs, potholes, asphalt, bricks, utility lids and a compressed layer of plowed snow. The terrain renderer already follows the best-fit plane, so the tire input preserves only the diagonal twist of the terrain samples. Each wheel can unload independently. Filtered contact loads feed [tire forces](../dynamics/README.md) on the next physics tick. The powertrain also accounts for grade. Trucks use their own longer-wheelbase controls.

Light steering assistance keeps keyboard taps usable. Brake dive, rearward squat and outward roll follow the simulated force. The chase camera eases toward the direction of travel on a slide. The driver’s seat shifts a few centimetres under load. Reduced motion turns off these additional camera movements. An amber symbol in the upper arc of the speedometer appears while slipping or receiving traction assistance. **ABS** indicates a brake intervention. Both disappear shortly after the tires recover.

## Snow

Use **V** to select Snow, or start with [a snowy drive](../dist/index.html?weather=snow#charles) on a local server. **N** switches between day and night. The city uses an original procedural material for the wheel ruts, salt, wet pavement and ice. Handled separately, the [plow berms](../winter/drifts.js) follow surveyed street edges and leave gaps at curb ramps. The mesh and tire resistance use the same sections. One wheel in a bank can pull the car to that side. Driving across a bank compacts the layer under the tire in the physics calculation. Ruts fade and the bank geometry is reusable. No street photos are included.

The tire spray and exhaust use bounded pools. Snow melts first over the engine and thins on the player’s roof at speed. The rear glass clears through the middle. The stream of passing vehicles leaves a bluish mist and a cue for depth under streetlights. The road mirror and tire marks keep using the measured lanes. Wet and dry lighting and steering remain available in the same game.

References for the winter appearance include [Charles Street in winter](https://wayneoxfordphotography.com/featured/winter-in-boston-charles-street-beacon-hill-toby-mcguire.html) and [Boston storm cleanup](https://www.boston.com/news/local-news/2013/02/11/boston-area-now-focusing-on-storm-cleanup/).

## Verification

- `node ride/struts.test.js` checks single and paired speed bumps, a pothole, grade and articulation at six rates.
- `node winter/drifts.test.js` covers curb cuts, streaming, snow contact, tire effects, traffic, camera movement and lights.
- `node dynamics/handling.test.js` covers four mapped runs, brake distances, recovery and all 24 Snow Emergency parks.
- `node dynamics/benchmark.js` prints the [measured driving trials](../dynamics/results.md).
- `node contacts/test.js --stress` and `node contacts/city.test.js` exercise the [impact solver](../contacts/README.md).
