# Orange and Blue Line street entrances

On the desktop map, walk up to a T sign and follow the **E** prompt. At a transfer station, **Enter** selects the connecting line. Look for the yellow dot on a route diagram. The boards use each line’s simulated departures. The gold clock on the east end of the Old State House follows the city’s time of day.

For a quick tour, append one of these fragments to the game URL.

| Start at | Fragment |
| --- | --- |
| Old State House, Devonshire Street side | `#orange=state/street` or `#blue=state/street` |
| North Station, Causeway and Haverhill | `#orange=north/street` |
| Chinatown, Boylston or Essex side | `#orange=chncl/street` or `#orange=chncl/north/street` |
| Long Wharf glass pavilion | `#blue=aqucl/street` |
| Maverick Square | `#blue=mvbcl/east/street` |

## Coverage

There are 47 street locations at 11 underground stations. Counting the seven locations at State once for Orange and once for Blue gives 54 line-specific entrances. Downtown Crossing shares ten doors with the [Red Line models](../entrances/README.md). Government Center keeps the existing [Green Line pavilion](../../streets/green/pavilions.js). North Station and Haymarket also connect to Green. The station prompt takes the player between the street and the platform. The visible lobbies, lifts, escalators and stairs are scenery.

The [source doors](../lines/doors.js) come from [MBTA GTFS stops and pathways](https://www.mbta.com/developers/gtfs). Exit-only records are excluded. [Layout](layout.js) fits each threshold to the desktop survey mesh, terrain, shops and sidewalks. Positive X points right when facing the doors and positive Z points out to the street, in metres.

Four doors move more than 10 m from the original transit point. At North Station, the `crcanal`, `crcauseway` and `crnashua` points fall within the arena or concourse footprint. Their public approaches are about 59, 13 and 25 m away. At Tufts, the Washington Street door sits about 20 m from its transit point at the street edge of the hospital block. Source coordinates remain available on each route. The adjustments apply to the game’s walking targets.

## Architectural references

These are original models based on the game’s survey and public descriptions and photos from different years. The game draws the meshes, signs, maps and ornament locally. Details such as the small sculptures, surrounding storefronts and construction barriers are interpretations. Station access reflects gameplay and can differ from current MBTA conditions.

* **North Station** combines the [Causeway and Valenti entries](https://milesintransit.com/2015/01/12/north-station/) with wayfinding for the [Garden connection](https://www.bostonmagazine.com/news/2019/01/07/north-station-tunnel-mbta/). Two signs flank the existing [Legends Way concourse](../../places/gardenGate.js).
* **Haymarket** has a glazed lobby in the [Boston Public Market](https://bostonpublicmarket.org/visit/parking/) building and a construction-era stair at the [former garage and busway](https://en.wikipedia.org/wiki/Haymarket_station_%28MBTA%29). Both are playable.
* **State** has [six entrance complexes](https://en.wikipedia.org/wiki/State_station), including two opposing basement doors in the Old State House. The [Boston Landmarks Commission study, section 2](https://www.cityofboston.gov/images_documents/Old%20State%20House%20-%20Study%20Report%20Amended%20175.A_tcm3-45870.pdf#page=8) informed its eleven long bays, stepped gables, dormers, tiered tower, east balcony, Willard clock, lion and unicorn. The west end depicts the [eagle returned to the roof in 2024](https://revolutionaryspaces.org/discover/preservation-of-the-old-state-house/), with its [eight-foot wingspan](https://revolutionaryspaces.org/revolutionary-spaces-unveils-restored-eagle-statue-re-installed-on-the-old-state-houses-west-facade/) and a simplified [Commonwealth shield](https://www.sec.state.ma.us/divisions/cis/ciskid/state-seal.htm).
* **Downtown Crossing** adds Orange Line countdowns on Summer Street to the shared [entrances around the shopping district](https://milesintransit.com/2017/11/27/downtown-crossing/).
* **Chinatown** keeps [separate platform entrances](https://en.wikipedia.org/wiki/Chinatown_station_%28MBTA%29) and direction-specific signs. On Washington near Essex, the inside jambs of the Dunkin’ and Bank of America windows move apart to make room for the northbound stairs.
* **Tufts Medical Center** uses the [Tremont staircase and Washington Street hospital entrance](https://milesintransit.com/2015/04/20/tufts-medical-center/) for its openings, piers and ventilation stacks.
* **Back Bay** connects to the existing [Dartmouth Street hall](../../places/dartmouth.js). The [station walkthrough](https://milesintransit.com/2015/04/11/back-bay-very-in-depth-look/) informed the glazed busway doors, timber ribs and Copley Place connection.
* **Maverick** has a glass vault on the [bus island](https://milesintransit.com/2013/12/30/maverick/) and a smaller [Lewis Mall entrance](https://en.wikipedia.org/wiki/Maverick_station).
* **Aquarium** follows [Ellenzweig’s design](https://www.ellenzweig.com/our-projects/massachusetts-bay-transportation-authority-blue-line-aquarium-station/) with two glass pavilions linked by steel columns at Long Wharf, plus separate McKinley Square entrances.
* **Government Center** adds transfer signs and Blue Line maps to the [glass entrance on City Hall Plaza](https://www.wbur.org/news/2016/02/08/government-center-mbta-station-renovation).
* **Bowdoin** has a single [wedge-shaped concrete entrance](https://milesintransit.com/2013/04/26/bowdoin/) and an eastbound departure board.

## Integration and checks

1. Call `prepareUnderground(data,blocks,stores)` after `reserveLines` and before `graph`. It replaces nine survey rows while preserving their IDs, cuts 20 lobby openings and registers the solid footprints.
2. Call `reserveUnderground(g,detail)` after creating the routes and reserving the Red Line entrances. It sets the gate targets, registers 19 stair openings and reserves the approaches before terrain and sidewalks load.
3. Call `buildUnderground(scene,g,mat)` after the shared entrances and venues. The two networks draw the State architecture once and update their own departure indicators.
4. With the desktop data built, run `node rapid/headhouses/headhouses.test.js` from the game directory. The test loads the city, checks collision and interaction clearance, samples the stair descents, validates every door and transfer, checks 24 station approaches and verifies the 23 departing directions, landmark clock, mesh integrity and distance culling.
