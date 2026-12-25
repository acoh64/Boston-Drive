# Red Line rolling stock

The desktop train models Bombardier No. 3 cars as three married pairs. The left and right pockets of each doorway open independently of the other side. The rear cab faces away from the leading cab. Read the yellow destination curtain outside, then the red next-stop display on either side of each overhead case. Inside, the controller, cab signals, simulated air gauge and door indicators follow the train. The hanging grips respond to acceleration and curves.

## Integration

- `createStock(mat)` returns `{root,step}`. Attach `root` to the active scene. Car-specific materials work without the outdoor shadow atlas. Call `step(trains,watch,dt,indoor)` once per simulation frame. Pass up to two trains and a time step in seconds. The renderer accepts null slots for cars behind a portal.
- `doorCenters` supplies the four longitudinal positions on either side. The game keeps its existing 21.175 m spacing and 1.18 m floor. Each clear opening is 1.3335 m wide. Set `train.side` to 1 for right, −1 for left, or 0 for both. Opening runs from 0 to 1. Speed and optional limit are in m/s. Negative power indicates braking.
- Pass `null` for the road scene. The first ride creates one detailed interior that moves between cars. For a platform, pass `{cam:'platform',id,x,z}` to detail the closest car within 18 m. From inside pass `{cam,id,index,window}`. The index is zero-based. Cab mode always selects the leading car.
- `stockView(cam,window)` gives eye coordinates and directions in the direction of travel, including for the reversed car of each pair. +X is forward, +Y up and +Z right. Positive yaw looks right and positive pitch looks up, both in radians. FOV is vertical in degrees. Walk the aisle between x = ±8.21 m with |z| ≤ .246 m.

Run `node rapid/cars/stock.test.js` from the project root for the rolling stock checks. They cover door alignment on reversed cars, both-side opening, six-car camera clearance, cab sightlines, display refresh, moving grips and platform detail.

## References and approximations

- The [MBTA Blue Book, fleet roster](https://www.cambridgema.gov/~/media/files/cdd/factsandmaps/transdata/mbta_bluebook_2009.pdf#page=21) identifies the steel 01800–01885 series. The [WMATA capacity comparison](https://www.wmata.com/content/dam/wmata-com/migrated-assets/initiatives/plans/upload/2015-metrorail-capacity-white-paper.pdf#page=30) lists four 52½-inch openings on each side, compared with three openings on the older Boston cars.
- [Berkovich et al.](https://lexciestuff.net/Papers/13-1639_Seating_20130308.pdf#page=11) describe the 2 + 3 + 2 pole spacing. The [saloon](https://commons.wikimedia.org/wiki/File:MBTA_01800_series_car_interior,_October_2016.jpg), [recovered seats](https://www.cobyungerdesign.com/work/mbta-seats/), [Charles/MGH exterior](https://bostonintransit.com/products/mbta-1800-series-red-line-train-march-15-2018) and [operating cab](https://commons.wikimedia.org/wiki/File:Close-up_of_1800_series_Cab.jpg) are visual references for the fleet. All geometry, textures and ad cards are generated in the game.
- Body details, car assignments, display layout and simulated instrument readings are illustrative. The cab combines game information with period-style controls. The route diagram shows the whole Red Line, including service outside the playable city. Doors between cars stay shut. Only the player's current car or a nearby platform car has the full interior. Other cars use lightweight benches and seated figures.
