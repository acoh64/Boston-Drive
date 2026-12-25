# Street surfaces and bicycle traffic

The desktop build reads `streetbeds.bin` next to the existing elevation,
road, parking and curb data. It is tied to the same street segment signatures
as `sections.bin`. Each cross section stores the traffic edge, bicycle
space and curb or parking edge separately. The art, flex posts, moving cars
and parked vehicles use those same lines. Camera range changes the amount
of paint geometry in memory without moving the road or restarting traffic.

## Sources and scope

- [Cambridge bicycle facilities](https://www.cambridgema.gov/gis/gisdatadictionary/recreation/recreation_bikefacilities)
  and [the city's GIS release](https://github.com/cambridgegis/cambridgegis_data/tree/main/Recreation/Bike_Facilities).
  These take precedence on surveyed Cambridge streets.
- Surface, smoothness, traffic direction and cycling tags from
  [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
  Weathering is estimated where a tag is absent. Marking age, lane widths,
  pole spacing and parking choices outside measured sections are approximations.
- [Main Street plans](https://www.cambridgema.gov/-/media/files/traffic/2023/mainstreet/mainstreetsealedplans20250530.pdf),
  sheets 4–11, informed the dimensions and positions between Sidney Street and
  Portland Street. The game uses its own lane profiles, markings and stencils.
  Shifts, crossings and parking bays are fitted to the in-game curbs.
- [Main and Bishop Allen](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3633305%2C-71.0981505&heading=264&pitch=-8&fov=79),
  [853 Main](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.36334%2C-71.0987358&heading=6&pitch=9&fov=88)
  and [4 Bishop Allen](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3636072%2C-71.0985257&heading=198&pitch=15&fov=83).
  The exterior of [Fallow Kin](https://www.fallowkin.com/menu) follows
  those street views and Cambridge model 73837. Its street-facing dining
  room is an interpretation of [the tourism office photo on slide 20](https://cambridgeusa.org/wp-content/uploads/2026/05/New-Branding-COT-Tradeshow-Presentation-2026-1.pdf#page=20).
  Restaurant lighting, customers and moving shades are simulated. This
  storefront is for exterior viewing. No reference photos are bundled.

## Pavement

The desktop shader distinguishes bituminous pavement, jointed slabs,
stone setts, brick, gravel and irregular cobble. The local pass builds two
224 m square fields together. Each sample uses the same measured curb,
parking offset and lane selector as the traffic. The road shader reads
wheel wear, grit, engine drips, patches, seams, age and orientation there.
A second layer adds new, procedurally generated diffuse aggregate, surface
relief, fatigue cracks and sealant. Paint wears along the same paths.
The wet reflections and snow cover respond to the repaired surface.

The age values are art direction inputs. Real resurfacing can change
conditions. Individual patches and pothole locations are invented.

- [Cambridge's 2026 five-year plan](https://www.cambridgema.gov/-/media/files/publicworksdepartment/engineering/fiveyearplan2026/cambridge5yearplan2026pages1.pdf#page=15)
  supplies condition classes along about 174 km. The estimates use
  conservative color consensus along each centerline. About 28 km
  match completed construction on the second map, which takes priority.
- [Somerville's pavement program](https://www.somervillema.gov/departments/programs/pavement-and-sidewalk-management-program)
  contributes age ranges for another 40 km. Only the two categories
  describing prior paving count.
- [MassDOT's older condition inventory](https://www.arcgis.com/sharing/rest/content/items/1ff10ef0dd6d4a218c93a10404204751/info/metadata/metadata.xml?format=default&output=html)
  contributes a smaller weight on 165 km without a newer signal.
  The rest of the network uses OSM, street class and seeded variation.
- The amount of visible cracking was checked against
  [Magazine at Allston](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3596553%2C-71.1105115&heading=39&pitch=-13&fov=90)
  and the newer surface on Main Street.

## Rebuild

Use Python with osmium, Pillow, NumPy, SciPy and pypdf, a local Massachusetts
PBF and a work directory containing the bicycle file as `bicycles.geojson`,
[Somerville's historic paving](https://services7.arcgis.com/Tco18eJkayyK2DZU/arcgis/rest/services/FY24_Pavement_and_Sidewalk_Management_Program/FeatureServer/3/query?where=1%3D1&outFields=STREETNAME%2CPlannedPavingYear&returnGeometry=true&outSR=4326&f=geojson) as `somerville.geojson`,
and [state road conditions](https://gis.massdot.state.ma.us/arcgis/rest/services/Roads/PavementCondition/FeatureServer/1/query?geometry=-71.167%2C42.315%2C-71.001%2C42.425&geometryType=esriGeometryEnvelope&inSR=4326&outSR=4326&where=1%3D1&returnGeometry=true&f=geojson&outFields=St_Name,Condition,PSI,Yr_Lst_Imp) as `oldState.geojson`.
Download the 2026 Cambridge PDF linked above as `plan.pdf`. Keep raw
surveys and intermediate files outside the game.

```
python tools/surface/source.py massachusetts.osm.pbf work
node tools/surface/bands.js work axes
python tools/surface/condition.py plan.pdf work
python tools/surface/aggregate.py
node tools/surface/bands.js work
node tools/surface/paths.js
node tools/surface/asphalt.test.js
node tools/surface/bands.test.js
node tools/surface/riders.test.js
npm run build
```

The test samples rendered asphalt rather than assuming the bike track
matches routing width. It checks both driving directions, nearby vehicle
clearance, Cambridge sidewalk conflicts, the MIT entrance, Main Street
paint vertices and a collision with a flexible post.

## Riders

The lane graph pairs the closest continuing paths, rounds short transitions
and splits around obstacles before simplifying the result to 542 directional
trips. Together they cover 213 km, counting both directions. That is a
simulation distance, not a figure for the length of the municipal bike
network. In particular, this layer omits road bridges, unprotected shared
lanes, very short fragments and the separate recreational paths.

The commuter pass follows time of day and weather. Each rider leans, pedals,
brakes, sets a foot down, queues at a signal, yields to walkers and rings a
bell for a blocked lane. Turning vehicles check the bicycle lane against the
swept vehicle, including the rear of a turning bus. Five-legged intersections
include an upstream margin where a cycle path crosses ahead of the painted
stop bar. The driver remains in control of the Highlander. A deliberate
blockade can still back up other road users.

The traffic test includes a repeatable evening rush in Somerville and two
Cambridge blocks, vehicle clearances, crossing cyclists, wet-weather demand,
foot-down poses, a bell check, a bus turn and a reset. There are additional
checks against the Cambridge road polygons. The simulation streams nearby
trips and does not keep a persistent citywide count of people.

## Cast iron and road feel

On desktop, 5,597 surveyed Cambridge inlets have a cascade crossbar
pattern. The individual round covers are decorative. The layout generator
checks 30,941 positions against roads and the game's repair field. In
Cambridge it drops uncertain sections during the map build, sampling
the perimeter against the original civic paving. The eight castings use
a common relief and patina atlas. No survey of buried utilities is included.

The Boston lettering and grip use the proportions in
[the Commission's type A-2 drawing](https://www.bwsc.org/sites/default/files/2019-01/f1-d04_-_type_a-2_street_and_sidewalk_manhole_cover_-mater-sewer-drain.pdf).
Cambridge references include the [DPW standards](https://www.cambridgema.gov/-/media/files/publicworksdepartment/engineering/specifications/2022standarddetails/cambridgestandarddetails_all.pdf#page=64)
and [the recessed Works cover](https://commons.wikimedia.org/wiki/File%3AThe_Works_sewer_-_manhole_cover_-_Cambridge%2C_MA_-_DSC02711-001.jpg).
The markings are redrawn. The remaining designs are representative.

`rolling.js` excites the four existing springs at the wheel positions.
A seeded track supplies the different grain, block spacing and joint
pitch. Assembly contact includes the outer metal rim and a shallow
recess. The engagement and release sound depends on speed, side, axle
spacing and whether the listener is in the car. This never charges a
collision, spill or scored pothole. Check `node tools/surface/iron.test.js`
for the placement audit, shock displacement and stereo strike tests.
