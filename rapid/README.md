# Ride the T

The desktop city has 64 stations across four colors. **Shift + R** opens the station selector and [trip planner](planner/README.md). **M** shows the transit map, with a single pin for each interchange. Choose [Green Line](../transit/README.md) in Ride the T to select its branch or platform. For a trip ending at a club, shop or museum, open **L** and [travel to a Place](outing/README.md).

| Line | Playable section | Try this URL fragment |
| --- | --- | --- |
| Red | Alewife to JFK/UMass via Cambridge and downtown | `#red=knncl/cab` for the Longfellow Bridge |
| Green | In-map sections of B, C, D and E, including the extensions to Union Square and Medford/Tufts | `#green=spmnl/e/window` over the Charles |
| Orange | Assembly to Ruggles | `#orange=astao/cab` for the open approach to Sullivan Square |
| Blue | Airport to Bowdoin | `#blue=bomnl/east/cab` for the eastbound trip |

Head signs can name destinations beyond the city. The model uses game time and approximate grades, platforms and station layouts. It skips some concourses and uses a short transition between street and platform. Orange and Blue trains display station names and play onboard sounds and door announcements. Their station names do not have separate voice recordings.

## On foot and on board

At a station door, **E** takes the indicated line. When a second line is available, use the **Enter** prompt to choose it. At a platform, **C** switches direction where possible. **Enter** boards or returns to the platform and **E** at the platform goes outside. Follow the transfer and walk buttons on a [planned trip](planner/README.md). **J** advances a passenger ride to the next approach.

On the Red, Orange and Blue lines, **C** cycles through cab, aisle, seat, window and follow views. In an aisle, **W** and **S** let you move. **[** and **]** change cars from the aisle, seat or window. **X** changes the window side or turns you around. On all four lines, **R** returns you to the Highlander near the current station.

## Operate a train

Open **Shift + R → Green Line** and select **Drive train** at a platform to drive a B, C, D or E trolley. Start with `#green=spmnl/e/drive` across the viaduct to Lechmere or `#green=kencl/b/drive` out of the tunnel at Kenmore. Watch the speed limit on curves. Follow the stop marker and open the doors with **E**. Give riders time to board before closing the doors. **C** changes the camera. **R** ends the shift.

Use `#play=operator` for a Red Line shift from Kendall/MIT. Try `#orange=astao/drive` or `#blue=bomnl/east/drive` to run a different line. Press **E** to close the doors, **W** for power, **S** for service braking and **Space** for full braking. Ease up to the six-car marker and press **E** once the train is stopped within 4.8 m. After boarding, close the doors and start the next leg. The shift covers up to three stops. Precision, speed and smooth braking all count.

## Building and checking the network

The [Orange and Blue survey](../tools/metro/route_data.py) uses [MBTA GTFS](https://www.mbta.com/developers/gtfs) and [OpenStreetMap](https://www.openstreetmap.org/copyright). Departure tables are generated locally. See the separate notes on [Red Line stations](entrances/README.md), [JFK/UMass](jfk/README.md), [underground entrances](headhouses/README.md), [outdoor stations](sunlit/README.md), [Orange and Blue platforms](platforms/README.md), [Red cars](cars/README.md), [Orange and Blue cars](fleet/README.md) and [weather](weather/README.md).

Run `node rapid/multi.test.js` to verify the four-line map, transfers, street starts, vehicle links and sound cues. The smaller `rapid/chart.test.js` also checks the map with just Red and Green loaded. `node rapid/planner/planner.test.js` exercises all 4,032 station pairs and the available boarding directions.
