# JFK/UMass and Columbia Junction

The desktop game follows the Ashmont pair through Columbia Junction. JFK/UMass is the last complete station within this map. The Braintree tracks, Old Colony commuter platform, Route 8 bus and track beyond the station are scenery. Station access uses the game's street and platform transfers. The ramps, lifts, fare lobby and stairs show the connections between them.

## Layout and references

- The alignment follows the game's Red Line survey. The offsets for the junction use [Ashmont outbound](https://www.openstreetmap.org/relation/1600292), [Ashmont inbound](https://www.openstreetmap.org/relation/7874284), [Braintree outbound](https://www.openstreetmap.org/relation/7874285) and [Braintree inbound](https://www.openstreetmap.org/relation/7874286). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). [The Red Line field guide](https://www.nycsubway.org/wiki/MBTA_Red_Line) describes the branch split and flying junction.
- The municipal building survey packaged with Boston Drive supplies the roof footprints. [MBTA GTFS](https://www.mbta.com/developers/gtfs) stop and pathway data informed the entry and landing locations. Deck grades, structural dimensions, ramp turns and fixtures are approximations for the game.
- The [LocationsHub station survey](https://rs.locationshub.com/Home/LocationDetail?rsLocationId=065-10126018) informed the brick tower, T disc, Columbia lettering, teal supports, translucent corridors and louvered exterior. The [MBTA platform view](https://www.mbta.com/pass-program/perq/perq-employers) and [SubwayNut’s station photographs](https://subwaynut.com/mbta/red_line/jfk_umass/p2.php) informed the canopies, suspended signs, yellow edges, benches and glazing. [Commuter rail photos](https://subwaynut.com/mbta/commuter_rail/jfk_umass/p2.php) show the separate Old Colony facilities.
- [UMass Boston’s transportation guide](https://www.umb.edu/transportation/mbta/) covers the campus shuttle and connections. [Harvard’s Longwood transit guide](https://campusplanning.hms.harvard.edu/campus-services/parking-commuter-services/lma-bus-shuttle-information) gives the Route 8 destination. The [MBTA busway gallery](https://www.mbta.com/winter/winter-storm-photos-january-4-6-2018) and [JFK/UMass bus bridge photograph](https://commons.wikimedia.org/wiki/File:Bus_Bridge_at_JFK-UMass_Station,_August_2015.jpg) informed the shelters and bus livery.

All meshes, sign faces, route diagrams, historical illustrations and the bus are drawn locally by the game. No reference photographs or network requests are used during play.

## Integration and checks

1. Run `reserveJFK(data,blocks)` before building the road graph. It removes the two survey models that fill the space under the station and commuter ramp roofs. The six underlying footprint indices stay in place.
2. Run `decksJFK(g,data)` before `riverDecks(g)`. Run `cutJFK(g)` after the Red Line terrain cuts and before terrain generation.
3. Run `buildJFK(scene,g,mat)` after crossings are built. Four distance-controlled groups cover the structures. The arrival boards read the shared service clock and redraw when the displayed message changes.
4. After building the desktop map, run `node rapid/jfk/jfk.test.js` from the game directory. It checks survey replacement, loaded terrain, door and platform gaps, train and camera clearance, street approaches, ramp transitions, passenger positions, culling and clock updates.

For a visual check, use `#red=jfk/street` for the busway, `#red=jfk/north` for the platform and `#red=jfk/north/follow` to follow the inbound train toward Andrew.
