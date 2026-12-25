# Intersection hardware

A desktop drive through [Central Square](../dist/index.html#-2406.56,-1303.87,-2.247) faces Massachusetts Avenue southeast toward Prospect. Press **C** once for the windshield. The hand, countdown, LED faces and traffic share an elapsed simulation clock. Pausing freezes the countdown. Incoming traffic has an individual stop plane on each approach. The trip report registers rolling stops and red lights. Driver mistakes, waits and signal timing are fictional.

The street inventory covers 5,701 junctions including 1,143 with traffic lights. Some real junctions occupy multiple nodes. Sources include the [City of Cambridge](https://www.cambridgema.gov/gis/gisdatadictionary/traffic/traffic_signals), [Boston's signal inventory](https://gisportal.boston.gov/arcgis/rest/services/Infrastructure/OpenData/MapServer/12) and [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The [derived map](../dist/corners.bin) is distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

Positions are fitted to the game map. Cambridge includes street-level survey pavement. Elsewhere the fitter uses game widths, crosswalk paint and the curb model. Where stop control is missing, side street priority is inferred from road class and the continuing street. Sign names and arrows follow game data. The poles and their hardware are original scaled approximations. Boston blades follow the [city's street name spec](https://www.boston.gov/sites/default/files/document-file-03-2017/street_sign_name_9_in.pdf) with some exaggeration for screen legibility.

Visual checks used Google Street View at [Mass and Prospect](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3655128%2C-71.1039832&heading=129&pitch=3&fov=79), [Magazine and Franklin](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3646206%2C-71.105036&heading=255&pitch=4&fov=79), [Charles Circle](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.360937%2C-71.070795&heading=170&pitch=5&fov=79) and [Davis Square](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.396305%2C-71.121916&heading=279&pitch=5&fov=79). All of the signs, LED patterns, brackets, visors, supports, wires and decorations render locally from code.

## Rebuild the map

Supply a [Massachusetts extract](https://download.geofabrik.de/north-america/us/massachusetts.html) and two GeoJSON files in a scratch directory. Use the [Boston infrastructure service](https://gisportal.boston.gov/arcgis/rest/services/Infrastructure/OpenData/MapServer) with WGS84 output, a geographic envelope of `-71.162,42.317,-71.001,42.41` and standard result type. Save layer 12 as `boston12` and layer 9 with the `meter_state` field as `meters`. Extract the [bus routes](../traffic/README.md#ride-the-bus-on-desktop) into `/tmp/transit.json` before the street build. The survey builder retains only confirmed utility poles for the overhead lines. Python requires osmium.

```sh
python3 tools/streets/inventory.py massachusetts-latest.osm.pbf /tmp/street-map
```

The packed survey uses decimetres for road coordinates and stop distances, centimetres for foundations and milliradians for yaw. It contains no live traffic feed. Updating it requires no additional server endpoints.

## Central Square

[Look down the double staircase](../dist/index.html?day=6&season=summer&time=17.6#-2357.104,-1249.745,-1.2,-2.236,-.17,74) beside CVS. The station is an exterior, with working upward escalators and walking commuters. The game models the tops of the stairs down to the landings. The lifts are scenery. Both bus shelters serve the existing bus simulation.

The six stair wells use Cambridge GIS footprints. [MBTA plans and condition photos](https://www.cambridgema.gov/-/media/files/cdd/transportation/transitcommittee/2023/11nov/20231102_tac_a_mbtacentralsquareaccessibility.pdf) and the [architectural history](https://sah-archipedia.org/buildings/MA-02-017-0001) informed the shape of the canopies, granite and curved metal rails. We used Google Street View for the [main stairs and elevator](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3652404%2C-71.1034983&heading=242&pitch=0&fov=79), [entrances across Prospect](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3657138%2C-71.1041687&heading=48&pitch=0&fov=79), [outbound entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3654787%2C-71.1037747&heading=17&pitch=0&fov=79) and [colored glass near Pearl](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3648908%2C-71.1029267&heading=154&pitch=0&fov=79). The two existing elevator houses differ. The project drawings also show proposed buildings which aren't included here.

Run `node tools/streets/central.test.js` to check the subway openings, collision geometry and riders.

## Paving

The wheels climb sloped curb faces and react to raised granite. The tire height falls away at ramps. Explore [Boylston at Massachusetts Avenue](../dist/index.html?time=17.6&season=summer#-1061.87,750.76,-1.205), [Tremont](../dist/index.html?time=17.6&season=summer#859.6,181,-1.2,-1.083,-.133,67) and [Broadway](../dist/index.html?time=17.6&season=summer#-2418.9,-4819.4,-1.2,1.68,-.133,67).

* Cambridge uses municipal [curb lines](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_curbs), [ramps](https://www.cambridgema.gov/gis/gisdatadictionary/dpw/dpw_pedestrianramps), sidewalks and [catch basins](https://www.cambridgema.gov/gis/gisdatadictionary/infra/infra_catchbasin) registered to the existing city asphalt survey.
* The Boston [curb lines](https://gisportal.boston.gov/arcgis/rest/services/Infrastructure/OpenData/MapServer/6) determine the two edges of 1,842 road segments over 106.94 km. The fitter accepts paired edges with consistent tangents and fits an independently sloping line at left and right. The traffic, parking, passenger stops, stoops and surface checks use those profiles. The driving graph stays connected at its original nodes. Streets without a usable pair and streets in Somerville use the mapped game widths. Boston's [sidewalk inventory](https://gisportal.boston.gov/arcgis/rest/services/Infrastructure/OpenData/MapServer/0) also informs surfacing. The fitter merges overlapping roads and finds room for crossing markings, stop bars and warning plates. It draws in missing ramps, clips the white edge lines at divided streets and moves obstructions apart. The corner radii and inferred features are approximate.

The [derived plan](../dist/curbs.bin) follows the same ODbL terms as the junctions above. It contains 142,905 runs, 30,288 warning plates and 5,597 Cambridge grates. The lane and signal plan includes 13,726 crossings and 4,180 stop bars outside Cambridge. Some narrow and offset junctions have insufficient space for a full set.

To rebuild, save Cambridge [data at this revision](https://github.com/cambridgegis/cambridgegis_data/tree/ffae9d5cc55c6fa295abd7a7a83ee7f1b8853c91) as `Curbs.geojson`, `Roads.geojson`, `Sidewalks.geojson` (Basemap), `PedestrianRamps.geojson` (DPW) and `Catchbasin.geojson` (Infra) in the same scratch directory. Fetch the Boston layers above ordered by objectid with the same envelope. Use the following batch starts, with each file ending just before the next batch.

| Layer | Fields | Files |
| --- | --- | --- |
| 6 | type | edges0, edges7600, edges15200, edges22800 |
| 3 | matl | access0 |
| 0 | material, curb_type | walks0, walks4000, walks7400, walks11400 |

Use NumPy, Shapely 2.1+ and Node. After the inventory, make the base plan, fit the bus service, then place signals before crossing markings. Version 3 of the binary keeps the v2 striping records. A 65534 tag identifies a fitted section with four signed curb offsets in cm.

```sh
node tools/streets/outlines.js /tmp/street-map
python3 tools/streets/curbs.py /tmp/street-map
node tools/traffic/services.js /tmp/transit.json dist/bus.json /tmp/street-map/outlines.json
node tools/streets/plan.js /tmp/street-map/fixtures.json dist/corners.bin /tmp/street-map/outlines.json
node tools/streets/stripes.js /tmp/street-map
node tools/streets/signals.test.js
node tools/streets/alignment.test.js
node tools/traffic/rush.test.js --every
node tools/streets/paving.test.js
```
## Curb hardware and collisions

Desktop has 37,579 placements in [fittings.bin](../dist/fittings.bin), a derived map under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). 26,431 come from surveys, nine were aligned at street level and the other 11,139 are inferred dressing, primarily regulation signs. The game approximates hardware, timing and placement. Parking rules, infrastructure and traffic are fictional.

Try [the bike rings on Boylston](../dist/index.html#-1104.209,770.764,-1.2,-3.086,-.363,64) or [the Prospect Street carts](../dist/index.html#-2368.462,-1315.614,-1.2,-2.259,-.146,62) on foot. The desktop player vehicle can knock over 19 types of street furniture. Some are bolted down and resist a slow nudge. A falling object spins and bounces with a sound for each hard impact. Hydrants have a pressure surge, wind drift and surface runoff. The water and scattered items fade. The bodies reset out of sight or with **R** in free drive. Reduced motion suppresses the debris and reduces pressure. The Highlander has no persistent damage.

Sources include [OpenStreetMap](https://www.openstreetmap.org/copyright), Cambridge GIS for [hydrants](https://www.cambridgema.gov/water/engineering/hydrantsmap), [paint](https://www.cambridgema.gov/news/detail?path=/sitecore/content/home/cfd/news/2025/07/hydrantcolorcoding) and [litter barrels](https://www.cambridgema.gov/gis/gisdatadictionary/dpw/dpw_litterbarrels), [Boston meters](https://gisportal.boston.gov/arcgis/rest/services/Infrastructure/OpenData/MapServer/9), the [2019 Boston hydrant inventory](https://data.boston.gov/dataset/fire-hydrants), [Somerville hydrants](https://gisserver.cambridgema.gov/arcgis/rest/services/PublicEye/MapServer/2), [meters](https://data.somervillema.gov/GIS-Data/Parking-Meters/jich-f4v9) and [bins](https://data.somervillema.gov/d/bpsf-vg2d). The [Prospect storefronts](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3658182%2C-71.1037975&heading=118&pitch=6&fov=90) and [Boylston near Mass Ave](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3471209%2C-71.0883815&heading=340&pitch=-6&fov=78) were checked visually in Google Street View. The signs, prints, sounds and objects are made in code.

Use the inventory and curb steps above. Keep the original Cambridge `Hydrants`, `BikeRacks` and `MeteredParkingSpaces` GeoJSONs from the base model in `cambridge-data`. The order must match the point arrays in `details.bin`. Put these source files next to `fixtures.json` in `/tmp/street-map`.

- [barrels.geojson](https://raw.githubusercontent.com/cambridgegis/cambridgegis_data/ffae9d5cc55c6fa295abd7a7a83ee7f1b8853c91/DPW/Litter_Barrels/DPW_LitterBarrels.geojson)
- [somPosts.geojson](https://gisserver.cambridgema.gov/arcgis/rest/services/PublicEye/MapServer/2/query?where=1%3D1&returnGeometry=true&outSR=4326&geometryPrecision=7&f=geojson)
- [somMeters.zip](https://data.somervillema.gov/download/jich-f4v9/application%2Fzip)
- [somTrash.zip](https://data.somervillema.gov/download/bpsf-vg2d/application%2Fzip)
- [bosPosts.geojson](https://data.boston.gov/dataset/1f43041c-e2ff-4784-b537-3ecb7ceae066/resource/1ce1845b-ab8e-4a82-a297-b8b00083a4ca/download/fire_hydrants.geojson)

Run with pyshp, pyproj and Node.

```sh
python3 tools/streets/somerville.py /tmp/street-map
node tools/streets/setout.js /tmp/street-map cambridge-data
node tools/streets/fittings.test.js
```

## Street lights

Drive [Boylston at night](../dist/index.html?night=1#-1099.8,767.37,-1.22) or look up at [Second Street](../dist/index.html?time=17.6&season=summer#-375.48525,-1387.59119,-1.2,1.9727,0.282,58). Both levels of detail share the lamps' position, color and power with the lighting and reflections. Each cable hangs from the insulators on its own pair of poles, with sag, a slight wind response and coverage based on screen size.

The derived desktop [lighting map](../dist/lighting.bin) contains 30,255 potential supports and 3,650 spans. The fittings in custom plazas, mature trees and hand-built features have priority. The file includes 6,838 sites from Cambridge and utility data, 1,499 additional OpenStreetMap lamp sites, four hand-fitted posts and 21,914 positions inferred from the street layout. The 22 designs, dimensions, unrecorded lamps, hardware and overhead connections are visual interpretations, not a utility survey. The [Cambridge street lights](https://www.cambridgema.gov/gis/gisdatadictionary/infra/infra_streetlights) and wood pole data use the existing inventory under [PDDL](https://opendatacommons.org/licenses/pddl/1-0/). The modified database also contains data from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and is distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

Visual references include the [Cambridge lighting study](https://www.cambridgema.gov/~/media/files/cdd/climate/lightingstudy/lighting_study_2010.pdf#page=10), [Boston Complete Streets](https://www.boston.gov/sites/default/files/file/2020/09/02%20CHAPTER%202%20-%20SIDEWALKS.pdf#page=78) and Street View of [Boylston](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3470873%2C-71.0883797&heading=340&pitch=8&fov=79), [Beacon Hill](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3589373%2C-71.0703275&heading=192&pitch=7&fov=79), [Charles](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3590676%2C-71.070741&heading=174&pitch=8&fov=79), [Huntington](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3458905%2C-71.0809841&heading=246&pitch=6&fov=79), [Broadway in Somerville](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.39751%2C-71.1050934&heading=145&pitch=11&fov=79) and [Mass Ave](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3624716%2C-71.0987153&heading=303&pitch=8&fov=79). All meshes and textures are made in code.

After the curb hardware pass, include the original Cambridge `StreetLights.geojson` in `cambridge-data`. The script uses the filtered `UtilityPoles` points from `details.bin` and reads, without changing, `fittings.bin`.

```sh
node tools/streets/lightPlan.js /tmp/street-map cambridge-data
node tools/streets/lighting.test.js
```

## Cambridge thresholds

The sidewalk survey ends at the public boundary. In the desktop game the
base ground in Cambridge is grass. Where a surveyed shop door stands back
from the end of the sidewalk, a short private apron continues the adjacent
brick or concrete right up to the wall. This is an estimate of the surface
finish. It uses the same coordinates and lighting as the municipal survey.
The specific infill at Mass Ave and Pearl Street follows the entire storefront
behind the bus shelter. Paving over a subway stair is clipped by the same cut
as the main sidewalk.

Run `python tools/survey/aprons.py` after changing the shop, ground or city
survey. It uses NumPy and Shapely 2.1 or newer. The generator checks rounded
triangles against roads, paint, tree wells, parking, parks and water.
`node streets/thresholds.test.js` checks the original survey buffers, material
and elevation codes and the walking approach behind the shelter.
