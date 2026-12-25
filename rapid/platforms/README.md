# Orange and Blue Line platforms

Try the Blue Line at [Aquarium](https://acoh64.github.io/Boston-Drive/#blue=aqucl) and the Orange Line at [Chinatown](https://acoh64.github.io/Boston-Drive/#orange=chncl/north) on the local preview. Look along the rails before the train arrives, then check the walls from a window seat.

Each of the 12 underground stops has two independently positioned boarding edges. [The route model](../lines/routes.js) supplies their centres, extents, side of travel and local elevations. The renderer supplies the running rails, third rail, rolling stock and crowd animation. Each station adds its architecture to the same batch as its track bed. It also uses a 1024 px graphic sheet and a small canvas shared by all its departure clocks. State’s Orange Line passage uses a strip of the clock canvas to animate its ceiling lights.

## What to look for

| Line and stop | Details and drawing references |
| --- | --- |
| Orange · North Station | An inbound island with another curb for the trolley, steel columns, hanging lights and Garden signs. See the [platform layout](https://en.wikipedia.org/wiki/North_Station_(subway)) and [northbound view](https://commons.wikimedia.org/wiki/File:Northbound_Orange_Line_train_at_North_Station,_December_2022.jpg). |
| Orange · Haymarket | Low beams, brick, exposed pipes and large metal columns, informed by [station photographs](https://chaddavis.photography/haymarket-station-orange-line-platform/) and the [platform tour](https://milesintransit.com/2014/11/28/haymarke/). |
| Orange · State | The old Milk and State platforms are offset on two levels. Look for the passage above the other track and its coloured fins with slowly changing light. See [State’s layout and installation history](https://en.wikipedia.org/wiki/State_station) and [Milk station in 1909](https://wardmaps.com/products/btc-report-15-1909-plate-05-milk-station-platform). |
| Orange · Downtown Crossing | Staggered platforms, steel framing, glazed tile and Washington tablets recall the [different eras of the station](https://en.wikipedia.org/wiki/Downtown_Crossing_station). |
| Orange · Chinatown | Forty-four folded panels form a shifting field of colour near the Oak Grove track. The source dimensions come from the [Smithsonian inventory](https://siris-artinventories.si.edu/ipac20/ipac.jsp?index=.AW&limit=Lo01+%3D+ias&term=%22Katayama%2C+Toshihiro%22) and the panel count from the [station history](https://en.wikipedia.org/wiki/Chinatown_station_(MBTA)). |
| Orange · Tufts Medical Center | Brick walls, deep beams and pleated metal at the platform ends. See the [platform tour](https://milesintransit.com/2015/04/20/tufts-medical-center/) and [Southwest Corridor arts program](https://en.wikipedia.org/wiki/Arts_in_Transit). |
| Orange · Back Bay | The island has an elevator, commuter rail and Amtrak signs, dark tile and high ventilation grilles. See the [March 2025 platform](https://commons.wikimedia.org/wiki/File:Back_Bay_MBTA_Orange_Line_Platform,_March_2025.jpg). |
| Blue · Maverick | A broad island under ribs and bright, smooth metal columns, based on the [renovated station](https://photos.cityrails.net/showpic/?2009082911581024905.jpg). |
| Blue · Aquarium | Look up at the curved metal canopy and across at the geometric ceramic panels. See the [architect’s project](https://www.ellenzweig.com/our-projects/massachusetts-bay-transportation-authority-blue-line-aquarium-station/) and [platform walk-through](https://milesintransit.com/2014/04/11/aquariu/). |
| Blue · State | White and blue tiled piers, history panels for the Old State House and Orange Line transfer signs, informed by the [station design work](https://www.rollbarresi.com/work/mbta-state-street). |
| Blue · Government Center | Scollay Under tablets, white walls and steel risers with red valves. See the [historic tile report](https://www.boston.com/news/local-news/2014/04/07/scollay-under-sign-uncovered-at-construction-site-of-government-center-mbta-station/) and the [renovated platform](https://commons.wikimedia.org/wiki/File:Government_Center_MBTA_Blue_Line_Platform,_November_2024.jpg). |
| Blue · Bowdoin | The tracks spread apart around a ramp, raised fare lobby, fare gates and short outbound platform. Only the first four cars open toward Wonderland. See the [floor plan and finishes](https://en.wikipedia.org/wiki/Bowdoin_station) and [the earlier tour](https://milesintransit.com/2013/04/26/bowdoin/). |

The artwork, illustrations and signs were built for this game. Dimensions of rooms and fittings, precise colours and positions of art and the structures beyond the stair landings are estimates. The boarding strips are walkable. Corridors, the adjoining Green Line track, stairs and fare equipment are scenery. Route signs can show the full line’s destination beyond the playable map. The clocks show simulated service.

## Checks

Run `node rapid/platforms/platforms.test.js` from the game folder. The test checks both train and pedestrian clearances, the 368 opening door positions across the 24 platforms, the four closed door positions at Bowdoin, waiting passengers, headroom, platform support, seams between staggered tracks and the passage over the lower train at State. It also checks the geometry budget, texture updates and materials.
