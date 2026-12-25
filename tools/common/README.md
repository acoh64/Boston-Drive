# A walk through Boston Common

Open **P → Local picks** or use `#common=walks` for the ten starting views. Each fragment below starts on foot with the Highlander on a nearby street.

Press **M** to see the green landmark dots. Choose another stop and select **Walk there**. Hold **Space** to follow the route, add **Shift** to run or release the keys to steer for yourself. Press **E** on arrival for the landmark view. The × on the directions card cancels guidance. **Back to walk** closes the map at your current stop without moving the car.

The Public Garden, Swan Boats and Make Way for Ducklings remain west of Charles Street.

| Fragment | What to look for |
| --- | --- |
| `#common=pond` | Look across Frog Pond to the copper pavilion. Summer brings the tall flume, winter brings a smaller rink and 35 skaters. |
| `#common=carousel` | Walk around the west end of the pool to see the carousel horses on two rotating rows. |
| `#common=bandstand` | Follow the brick paths to Parkman Bandstand. Both curved stairs on its north side reach the stage. |
| `#common=monument` | Look up Flagstaff Hill to the Soldiers and Sailors Monument. |
| `#common=embrace` | Walk through The Embrace and across 1965 Freedom Plaza. |
| `#common=brewer` | See the two bowls of Brewer Fountain, the café seating and the State House farther uphill. |
| `#common=playground` | Start under the trees by the Tadpole gate. Turn around and follow the short path to the frogs by the water. |
| `#common=visitor` | Follow the red stripe from the Visitor Information Center to the Beacon Street side of the Common. |
| `#common=flour` | Pass the concession pavilion, then head southwest to the two ballfields or southeast to the red and green tennis courts. |
| `#common=state-house` | See the golden dome across Beacon Street. Walk up to the sidewalk and turn around to see the Shaw and 54th Regiment Memorial. |

## Reproduction and limits

Run these commands from the Boston Drive root after the normal data build.

```sh
node tools/common/common.test.js
node tools/streets/lighting.test.js
node tools/crowd.test.js
```

The first fixture uses the game’s real city map, building records, terrain samples, forest, light inventory and street furniture. It checks the ten starts, all 90 ordered walks, both flights of stairs, doors and nets, 36 crowd routes, water and ice, seasonal changes, possible duplicate lamps, and geometry bounds. The lighting and crowd fixtures cover the systems used across the whole city. To inspect a seasonal change visually, open the same view with `?season=summer#common=pond` and `?season=winter#common=pond` or change season in the game.

The reconstruction uses original geometry and painted details. Elevations are locally graded on the existing 12 m grid. Buildings and features follow mapped footprints where available. Roof heights, door details, furnishings and sculpture poses are visual approximations. The relief and monumental inscriptions are abbreviated. Seasonal scenes use the game's seasons. The Flour and garage pavilions, courts and playground equipment are exterior scenery. The in-game graphics and routes are intended for exploration in Boston Drive.

## Site and references

- The [City of Boston walking map](https://www.boston.gov/sites/default/files/file/2021/10/Boston%20Common%20-map.pdf) and [Boston Common Master Plan](https://www.boston.gov/sites/default/files/file/2023/05/BCMP_chapter2.pdf) guided the park layout. The plan’s existing conditions show the two ballfields and the present playground. Proposed reconfigurations are excluded.
- Survey coordinates, paths, mapped lights and footprints derive from [© OpenStreetMap contributors, ODbL 1.0](https://www.openstreetmap.org/copyright) using the Boston Drive regional extract. The map and the brick stripe share seven segments of [Freedom Trail relation 976514](https://www.openstreetmap.org/relation/976514). Coordinates use the game’s east and south metre axes. See `common/survey.js`, `common/lanterns.js` and `common/footways.js`.
- [Frog Pond Pavilion architect](https://www.2marchitects.com/projects/civic/frog-pavilion-boston-common.php), [Frog Pond spray pool](https://bostonfrogpond.com/events/spray-pool-opening-day/), [carousel](https://bostonfrogpond.com/2018/01/frog-pond-carousel-opens-for-season/) and [Tadpole Playground landscape architect](https://www.shoplicklandscapearchitecture.com/tadpoleplayground) inform the waterside buildings, summer water, entrance arch, bronze frog group and green play equipment.
- [Boston’s Parkman Bandstand reference drawings](https://www.boston.gov/sites/default/files/file/2026/10/BostonCommonProjects_Meeting1-Presentation_261027%20%281%29.pdf#page=47) and [the 1877 monument dedication](https://suvcw.org/sites/default/files/2025-02/MA_SuffolkCo_Boston_Commons_Soldiers_Monument.pdf#page=74) inform the bandstand and Soldiers and Sailors Monument.
- [The Embrace and 1965 Freedom Plaza](https://www.boston.gov/departments/arts-and-culture/project/embrace-and-1965-freedom-plaza-hank-willis-thomas-and-mass) by Hank Willis Thomas and MASS Design Group informed the bronze study and paving. See also [the city’s unveiling photographs](https://www.boston.gov/news/embrace-unveiled-boston).
- The [Friends of the Public Garden](https://friendsofthepublicgarden.org/what-we-do/capital-projects/brewer-fountain/) and [Brewer Fountain restoration team](https://www.deltafountains.com/portfolio/brewer-fountain-restoration/) document the granite basin, cast figures, tiers and Liberty Mall terrace.
- The [Massachusetts State House architectural history](https://www.sec.state.ma.us/divisions/cis/historical/state-house-today.htm) informed the marble wings around the shared Bulfinch model. [The National Park Service](https://www.nps.gov/places/robert-gould-shaw-massachusetts-54th-regiment-memorial.htm), [National Gallery of Art](https://www.nga.gov/artworks/102494-shaw-54th-regiment-memorial) and [memorial inscription record](https://www.hmdb.org/m.asp?m=20209) guided the relief study of Augustus Saint-Gaudens’s Shaw and 54th Regiment Memorial and the 62 lines on the reverse.
- [Visitor center and Freedom Trail starting point](https://www.thefreedomtrail.org/visit/directions-parking), [Flour’s opening on the Common](https://beaconhilltimes.com/2025/06/04/mayor-wu-and-parks-and-recreation-department-cut-ribbon-on-flour-bakery-on-the-common/), [public court photographs](https://www.bostonmagazine.com/arts-entertainment/2018/05/03/tennis-courts-boston/), [garage wayfinding designers](https://www.topdogdesignstudio.com/boston-common-garage) and [southeast garage headhouse photograph](https://commons.wikimedia.org/wiki/File%3ASoutheast_entrance_to_Boston_Common_parking_garage%2C_September_2022.JPG) helped identify colors, signage and roof forms.
