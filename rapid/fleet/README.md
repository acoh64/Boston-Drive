# Orange and Blue Line trains

`createFleet(mat, path)` returns a Three.js group and `step(trains, watch, dt, indoor)`. The Red Line's material system, rail conventions and crowd rig carry over. All model geometry, graphics, advertisements and instruments are made locally. The reference photographs supply visual information only. No remote asset loads are needed.

## Sources and dimensions

- [MBTA Red and Orange vehicle specification, table 2-1](https://bc.mbta.com/business_center/bidding_solicitations/pdf/MBTA%20RO%20Technical%20Specification%20October%2022%202013.pdf#page=38) supplies Orange car spacing of 19.914 m, maximum width of 2.819 m, 14.173 m between truck centres, wheel diameter of 711.2 mm, side openings of 1.626 m, and nominal 1.118 m threshold and 1.137 m floor heights above rail.
- [MBTA Blue Book, 2010 equipment inventory](https://www.cambridgema.gov/-/media/files/cdd/factsandmaps/transdata/mbta_bluebook_2010.pdf#page=18) lists the Siemens No. 5 East Boston series 0700–0793, 48 ft 10 in over couplers, 111 in wide, with 35 seats. The [Blue Line equipment history](https://www.nycsubway.org/wiki/MBTA_Blue_Line) describes the two door pairs per side and change of electrical supply at Airport.
- [Orange Line fleet roster](https://thembtaloop.com/roster?line=orange) distinguishes the 41-seat even-numbered A cars from the 44-seat odd-numbered B cars. The [earlier MBTA layout presentation](https://www.cambridgema.gov/-/media/files/cdd/transportation/transitcommittee/2013/12dec/usability_through_accessibility_presentation_mbta_20131204.pdf#page=22) illustrates the paired cars and accessible seating. The simulated consists put the third pair in reverse to give each train an operating cab at both ends.
- [Wellington exterior](https://photos.greatrails.net/s/?p=254011), [Chinatown exterior](https://commons.wikimedia.org/wiki/File:Northbound_MBTA_Orange_Line_train_at_Chinatown_station.jpg), [Orange interior](https://www.wbur.org/news/2025/05/27/mbta-transit-crrc-contract-massachusetts-red-orange-line) and [Orange handrails](https://commons.wikimedia.org/wiki/File:New_Orange_Line_Train_Interior_04.jpg) informed the cab surround, destination panels, colored seats, yellow poles and hanging grips.
- [Airport exterior](https://milesintransit.com/2015/03/01/airpor/) and [0700 interior](https://photos.nerail.org/s/?p=150766) informed the blue livery, stainless fittings, blue seating and fluorescent lights.

The train numbers and pairings are illustrative. Door centres, seat placement, Blue truck spacing and door width, window surrounds, controls and roof hardware are visual approximations. Both fleets use the game's 1.12 m platform datum. Blue contact strips rise to the 4.69 m game wire at Airport. Route diagrams show the real lines including stations beyond the playable track.

## Rendering and regression tests

No model or atlas is allocated until a train becomes visible. Two six-car consists share instanced shells, door leaves and glass. A single detailed interior follows the active car, including its cab or second vestibule. The instrument and next-stop textures update when their displayed values change. Door selection uses train order, including when the body is reversed. A false entry in `train.doorMask` inhibits both the leaves and lamps for that car.

From Boston-Drive run `node rapid/fleet/fleet.test.js` and `node rapid/lines/routes.test.js`. The checks cover both directions, actual station marks, the Bowdoin short platform, camera rays, opening clearance, cab changes, pantograph travel, partial consists, and geometry budgets.
