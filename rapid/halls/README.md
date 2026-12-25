# Red Line platforms

`stationHall(B, path, stop, group)` builds one underground stop when its section enters view. All eleven stops share the coordinate system in [red.js](../red.js). The station spans 71 metres each way from the stop. Heights start at the appropriate railhead on each deck. The platform edge sits 1.615 m from the track centre and 1.18 m above the rail. [wayside.js](../wayside.js) owns the rails, ties, third rail and approaches.

The shared lining batch holds the architecture. Printed signs use one 1024-pixel square sheet per stop. Both platforms' arrival clocks share a smaller canvas that changes with simulated service. At Alewife this canvas also animates the hanging lights. Only Kendall adds another draw call for its swinging mallets. The renderer owns the meshes and canvas lifetimes and dresses the passengers returned by the station.

## Where to look

* At Alewife, look across the island as a train approaches. The overhead fins light up in sequence. At Davis, look for the artwork opposite the elevator and a short original line of verse in the paving.
* At Porter, board southbound for the upper level. At Harvard, board northbound for the upper level. From either upper platform, walk about 25 m from the middle and look over the railing opposite the boarding edge. The lower train can pass beneath the balcony.
* At Central, look across for tile mosaics. At Kendall/MIT the hanging chimes run between the two tracks at the middle of the platform. Their hammers swing farther when a train arrives.
* Park Street has three platforms beneath paired vaults and the low roof under the Green Line. Downtown Crossing has clusters of granite seats on the Alewife side. South Station has a dark divider, airport transfer signs and blue name tablets.
* Look for small tool illustrations at Broadway and a bank of steel keepsake boxes at Andrew.

The station forms, art, posters and maps are original game scenery. Gallery proportions, lighting, artwork locations and stairways are approximations. The concourse beyond each landing is implied. Printed signs may show the full line's destinations while the clocks follow the game's service. The animated installations are visual interpretations. They do not report the condition of the real artwork or live trains.

## Drawing references

* The [Red Line station guide](https://www.nycsubway.org/wiki/MBTA_Red_Line) describes the track layouts, split levels, historical tablet colours, individual station construction and extensions.
* [Alewife Station and Garage](https://sah-archipedia.org/buildings/MA-01-NC5) describes the public art program. The [Alewife platform](https://commons.wikimedia.org/wiki/File:Alewife_MBTA_Red_Line_Station,_April_2024.jpg) and [Davis platform](https://commons.wikimedia.org/wiki/File:MBTA_Davis_Station_Platform,_August_2021.jpg) informed the platform finishes. [Stanford's Davis Square article](https://archaeolog.stanford.edu/2008/04/10/history-on-the-line-davis-square/) documents the elevator history panels, poetry and walkway.
* Photos of [Porter's platforms](https://commons.wikimedia.org/wiki/Category:Red_Line_platforms_at_Porter_station) and [Harvard from the mezzanine](https://commons.wikimedia.org/wiki/File:Harvard_station_platforms_from_above_August_2024.jpg) informed the two different stacked stations.
* [Central](https://milesintransit.com/2014/12/25/centra/) shows the waiting-area mosaics. The [Kendall platform](https://commons.wikimedia.org/wiki/File:MBTA_Kendall_MIT_Station_Platform,_August_2021.jpg) and [Paul Matisse's account of Kendall Band](https://www.paulmatisse.com/kendall-band/) informed the crossbeams and the idea of suspended instruments.
* [Park Street](https://milesintransit.com/2017/10/31/park-stree/), the [Downtown Crossing granite seats](https://www.bostonglobe.com/2023/06/25/metro/mbta-red-line-granite-seat/) and [South Station](https://milesintransit.com/2018/01/19/south-station/) informed the downtown stations.
* [Broadway's Arts on the Line projects](https://en.wikipedia.org/wiki/Broadway_station_(MBTA)), the [Andrew platform](https://commons.wikimedia.org/wiki/File:MBTA_Andrew_Station,_Inbound_Train,_August_2021.jpg) and [Ross Miller's time capsule](https://www.rossmiller.com/timecapsule) inspired the final two indoor stops.

Run `node rapid/halls/halls.test.js` from the game directory. It checks mesh data, end boundaries, both train clearances, walkable height, all six cars' doorway gaps, passenger placement, open galleries, draw counts, board updates and mallet motion.
