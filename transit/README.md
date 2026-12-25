# Riding the Green Line

Use **Shift + R → Green Line** in Ride the T to open the platform picker. Enter follows a train or returns to its platform. C changes direction on the platform. Once aboard, C cycles through the front, follow, aisle and window views. Drag to look around. X switches sides at the window. J skips ahead to the next approach and R returns to the Highlander near the last stop. The short link `#green=amory` starts a few seconds before an outbound B train stops. Append `/in` for the other direction and `/ride` for the cab view. Use `/follow`, `/inside` or `/window` for another seat. Sharing a window view saves the chosen side as `/window-left` or `/window-right`. Try `#green=kencl/b/ride` for the Commonwealth Avenue incline, `#green=boyls/d/in` for the historic cars or `#green=spmnl/e/ride` to cross the Charles. The picker includes 28 surface stops and 11 underground stations. Tap the route letter to change branches at shared stops.

Press **M** and select **The T** to map stations. Select B, C, D or E for the branch in stop order. Solid lines are surface tracks and dashes indicate the subway. Choose a stop and visit its platform directly or drive to a street near it. On foot, move away from the Highlander and press E at the platform prompt. Nearby stations have a green T on the driving map.

Press E or choose Street while on a platform to step outside on foot. E near the entrance brings you back. From a moving car, E first returns you to the platform. Try `#stairs=pktrm/in` for the Park Street entrance. The switch between the street and the platform skips the concourses. The 49 downtown access points in doors.js use the MBTA feed’s station entrances and directed paths to distinguish exit-only doors and single-direction platforms.

## Drive a Green Line trolley

On desktop, open **Shift + R → Green Line**, choose a platform and select **Drive train**. Use **C** on the platform to pick the other direction. At an endpoint the trolley faces back into the city. Each run covers up to three stops on one branch.

| Start | Route |
| --- | --- |
| [Science Park on the E](../dist/index.html#green=spmnl/e/drive) | Cross the Charles and serve Lechmere, East Somerville and Gilman Square. |
| [Science Park toward downtown](../dist/index.html#green=spmnl/e/in/drive) | Descend into North Station and continue to Haymarket and Government Center. |
| [Kenmore on the B](../dist/index.html#green=kencl/b/drive) | Climb out onto Commonwealth Avenue alongside cross traffic. |
| [Coolidge Corner on the C](../dist/index.html#green=cool/c/drive) | Try a short shift along Beacon Street. |
| [Fenway on the D](../dist/index.html#green=fenwy/d/in/drive) | Run through Kenmore and Hynes Convention Center to Copley. |

**E** closes the doors. Wait for the countdown, then hold **W** or **↑** for power. Release to coast, use **S** or **↓** for a service stop and **Space** for full braking. The gold mark shows the suggested speed. In the last 58 metres, the white dot shows your position relative to the green stopping zone. Stop within 4.8 metres and press **E** to open up. The doors stay interlocked while passengers board. Press **E** again when prompted to depart.

Press **F** to hear station announcements and the door warning. The Highlander's engine and horn stay quiet while you're on the T.

Each stop earns up to 1,000 points for accuracy, passenger comfort and pace. Overshooting the platform sends you back to the approach with a 190-point penalty. **C** changes views, **Restart** replays from the original platform, and **R** returns to the Highlander near the last stop. At the end, compare the stops, replay or step onto the platform. A shared link restarts the shift at its original station.

The player controls one articulated pair. The simulation reserves the shared running track and the end switches during a shift. Opposing trains keep running on their own track, and crossing traffic responds to the driven trolley.

### In the cab

Try [Park Street on the D](../dist/index.html#green=pktrm/d/drive). Watch the left door switch light up, then follow the bend toward Boylston. The speedometer and master controller follow the train. The green monitor repeats the speed limit, destination and next station. In [rain at Science Park](../dist/index.html?weather=rain#green=spmnl/e/in/drive), the windshield wipers sweep until you enter the tunnel or the weather clears. Press **C** to cycle through follow, aisle, window and cab views.

Shifts put the low-floor Type 8 at the front. The articulated passenger car and ordinary ride cameras remain available. The inclined console, split glass, left-hand controller, brake gauge, microphone and radio use the descriptions of figures 3–6 in the [NTSB Green Line operations report](https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=pdf&FileName=Green+Line+Trolley+Operations+Factual+Report_%28Post-Tech%29-Rel.pdf&ID=13391016#page=6) as a visual reference. The geometry, instrument scales, readouts, simulated brake pressure and controls are interpretations for gameplay.

Run `node transit/operator.test.js` to check controls, interlocks, approaches, results, replay, camera clearance and instruments. With Chrome installed, `node transit/operatorPreview.mjs --station --single` renders a private Park Street frame in an isolated browser profile. Omit `--single` to include the passenger views. This check loads rail scenery only, so open-air samples omit the street map and city buildings.

## Geometry and service

The desktop network adds 14.73 km of paired track to the existing 1.66 km North Station portal and Charles River crossing. Track stationing increases away from downtown. U and M are internal identifiers for the northern ends of the D and E branches. Their negative distances reuse the same track geometry past Lechmere. The Medford and Union Square turnbacks share a 116 second dispatch cycle with returns staggered on the viaduct. The frequency, speeds, dwell times, announcements and vertical profiles are for the game. There is no live service feed.

The B, C, D and E sections stop at the edge of the existing city. Route signs still show the full destinations. The D and E run through downtown and across the river without changing trains. The B and C originate and terminate at Government Center. A short offline layover stands in for the loop. Four-track stations use representative track assignments. The two Orange Line levels at North Station are suggested by transfer signage and the adjoining southbound track. Desktop rendering uses a shared articulated train pool and separate, bounded pools of waiting riders on the surface and below ground. The touch build retains the original river section.

Subway paths use a shared coordinate increasing from the Canal Street portal toward the western branches. Each train keeps one service number through changes in coordinate system. The two ends of each articulated car use that same global path on both sides of a portal. Sections and station halls are built around the rider, reusing GPU materials. Deep inside, an independent scene replaces the street render. It keeps the regular postprocessing and can start without the surface lighting textures. Arrivals show game time, including the few seconds spent actually boarding.

## Drawing references

- [MBTA GTFS](https://cdn.mbta.com/MBTA_GTFS.zip) and [feed specification](https://github.com/mbta/gtfs-documentation/blob/master/reference/gtfs.md) provided route identifiers, station names and stop order. The alignments in survey.js follow paired ways and platform polygons from the local [OpenStreetMap](https://www.openstreetmap.org/copyright) extract, in the same local metre coordinates as city.json. Short platform offsets and crossings were fitted to the street mesh. The distance pairs are where the middle of each two-car train stops.
- [B branch station consolidation](https://www.mbta.com/news/2021-11-16/mbta-celebrates-completion-two-new-green-line-stations), [Northeastern University](https://milesintransit.com/2016/06/01/northeastern-university/), [Green Line Extension](https://www.somervillema.gov/departments/green-line-extension) and [Gilman Square steelwork](https://www.americansteelfab.com/pastprojects/mbta-green-line-stations) informed the canopy styles, platforms and steel supports. The graphics are original illustrations. The stations are approximations of their real counterparts.

- The subway follows the local OpenStreetMap alignment in bore.js. Platform layouts and finishes are based on published photos and diagrams, including [Park Street](https://subwaynut.com/mbta/green_line/parkst/index.php), [Haymarket](https://subwaynut.com/mbta/green_line/haymarket/index.php), [Government Center](https://milesintransit.com/2016/03/22/government-center/), [North Station](https://milesintransit.com/2015/01/12/north-station/), [Hynes](https://rs.locationshub.com/Home/LocationDetail?rsLocationId=065-10126020), [Prudential](https://subwaynut.com/mbta/green_line/prudential/index.php) and [the two vintage streetcars at Boylston](https://www.atlasobscura.com/places/pcc-car-no-3295-type-5-car-no-5734). Track profiles, structures and platform furnishings are original in-game approximations. Advertisements are original art based on places in the game. Signs describe the model and are unsuitable for trip planning.

- The [Breda Type 8 passenger compartment](https://www.flickr.com/photos/ck4049/5470910473) informed the bench layout, floor levels, grab poles, doors and ceiling. The passenger view uses its own articulated model for the selected Type 8 unit. On a mixed pair with a Type 7 leading, this puts the passenger in the trailing car. The platform and carriage doors follow the same clock. Riders get out before the next group boards.

- The high-floor cars reference [the Type 7 profile](https://ceramembersblog.files.wordpress.com/2014/08/p1020287.jpg) and the [MBTA operating report](https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=pdf&FileName=RRD25FR007+Operations+Factual+Report+for+Release-Rel.pdf&ID=19426597#page=12). Each runs alongside a low-floor car. The fleet numbers and mix of consists are illustrative.

- The extension stops reference [Ball Square](https://images.squarespace-cdn.com/content/v1/64739b71009b607aa4a47938/1690335976517-DDC5H1IZRILMS0KD8EVB/Ball_Square_MBTA_Station_Platform%2C_December_2022.jpg), [the MBTA’s Magoun Square photo](https://cdn.mbta.com/sites/default/files/styles/max_2600x2600/public/media/2022-12/2022-12-09-magoun-square-station-facing-north.jpg?itok=A73jBCyM), [Medford/Tufts signs](https://commons.wikimedia.org/wiki/File:Medford-Tufts_MBTA_station_sign.jpg) and the [Union Square approach](https://commons.wikimedia.org/wiki/File:Train_arriving_at_Union_Square_station,_March_2022.JPG). Graphics in station cases are original compositions. The walls, elevator structures and access routes are scenic approximations.

- The street models use the [Park Street buildings](https://sah-archipedia.org/buildings/MA-01-BD1), [station plaza](https://kubrick.htvapps.com/htv-prod-media.s3.amazonaws.com/images/crowd-outside-park-street-mbta-station-66c0f60640e43.jpg), [Boylston entrances](https://milesintransit.com/2015/08/21/boylston/), [HDR’s glass pavilion at Government Center](https://www.hdrinc.com/portfolio/mbta-government-center-station) and [Kenmore busway](https://upload.wikimedia.org/wikipedia/commons/7/73/MBTA_route_57A_and_60_buses_at_Kenmore%2C_April_2016.jpg) as architectural references.

Run `node tools/greenLine.test.js` for geometry, boarding, traffic and collision checks. Run `node tools/subway.test.js` for underground scene isolation, end-to-end rides, dispatch spacing and transitions at the portals.
