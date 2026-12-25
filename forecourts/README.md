# Greater Boston fuel stops

The desktop game has **54 fuel stops** in the playable area, including 43 custom shops or garages. The station roster covers 28 mapped nodes, 23 ways and 3 multipolygon relations in the December 19, 2026 Massachusetts snapshot. Some sites have two banks of islands. The 59 banks comprise 56 canopies and three open-air installations, with 114 islands and 197 dispensers in all. The 378 drive-up positions allow room for a Highlander. A face that is too close to a wall or curb has no stop.

## Places to try

Append one of these fragments to the game URL. For the illuminated Cambridge sign, use the night setting and look west from the entrance to the lot.

| Link fragment | Location | Details |
| --- | --- | --- |
| `?night=1#fuel=w29902309` | 187 Magazine Street, Cambridge | Open steel trusses, illuminated Shell sign, brick service garage |
| `#fuel=n7711828654` | 1250 Boylston Street, Boston | Original Fenway dispensers with a two-sided price cabinet |
| `#fuel=r13500843` | 45 Transportation Way, Logan Airport | Bronze fascia, two banks, seven islands and the Nouria shop |
| `#fuel=n9826872460` | 434 Cambridge Street, Allston | Irving pumps at the end of a private driveway around the wash |
| `#fuel=n2377575147` | 510 Main Street, Medford | Island and dispensers seated separately on sloping ground |
| `#fuel=w29634843` | 1725 Massachusetts Avenue, Cambridge | Small independent garage with an uncovered island |

The original 1933 Cambridge Shell display moved to Magazine Street in 1944. Its steel frame, red lettering and amber channels follow the [Cambridge Historical Commission survey](https://www.cambridgema.gov/~/media/files/historicalcommission/pdf/landmark_reports/l27_final_report_2010.pdf#page=6). The [National Register nomination](https://npgallery.nps.gov/GetAsset/55ed815d-3012-441f-b4cf-6ea2995b20a1#page=5) describes the 14-second lighting cycle. In the game the letters and rim light during the first seven seconds, the 13 ribs fill over the next two and the display blinks once and holds for the final five. Reduced motion keeps the entire sign lit at night.

## Map and rendering

[Station rows](lots.js) use stable OpenStreetMap IDs. The prefixes `n`, `w` and `r` mean node, way and relation. The local origin is 42.354° N, 71.075° W. Convert longitude and latitude to metres with `x = (lon + 71.075) × 82290` and `z = (42.354 − lat) × 111150`. The first pad is a survey anchor. The [pavement outlines](aprons.js) are offsets from that anchor, fitted to the game’s roads, pumps, adjoining buildings and driveway space. A station point sometimes describes an entire property or shop. Roof and island locations use nearby mapped canopy footprints when available. The game estimates individual pump positions, entrances, driveway widths, branding, materials, signs and equipment. Service labels and prices are fictional gameplay details. Businesses can change or close.

1. On desktop call `reserveForecourts(data, blocks)` before `graph(data)`. The city retains building indices, enclosed shop footprints and routing streets. The open canopies lose their solid walls. A merged shop and canopy gets a separate collision outline.
2. Call `createForecourts(scene, g, mat, data, detail)` after the custom storefronts and before street furniture, grass and lighting. It registers the raised islands, bollards and freestanding signs with `g.addPost`, reserves the paving in `g.pavedPlazas` and leaves the Magazine Beach driveway clear of a survey fence. The original [Fenway model](../shops/fenway.js) still owns the Boylston canopy and pumps.
3. Read `stations` for the preferred drive-up position, heading, name, address, fictional price per gallon and secondary `bays`. Headings are radians, with zero facing north and positive looking left. `near(x, z, radius = 6)` finds the station by its closest usable bay and returns null on an elevated or underground road. `blocks(x, z, radius)` queries individual station fixtures. The [fuel stop interaction](../pitStop.js) handles the meter and controls separately.
4. Call `step(x, z, dt)` with elapsed seconds. Structure and close-up groups load within 421 and 135 metres and unload beyond 498 and 165 metres. The historic display has its own longer visibility range. One shared sign sheet supplies the price boards, logos and pump graphics. Two instanced draws supply all nearby detailed pump hardware. Ground markings and concrete pads follow the same elevation triangles as the streets.

## Checks

From the game directory run `node forecourts/test.js` with the existing desktop survey files in `dist`. The test covers city mesh replacement, headless geometry generation, collisions, grass exclusions, parked vehicles, lamps, street furniture, bike docks, sign orientation, animation and resource disposal. Use `node forecourts/test.js --drive` to additionally search for a paved exit from every default parking position. It samples forward and reversing turns with three vehicle probes, allowing the small transition at the street edge. This checks static geometry. Moving traffic, lighting and the final rendered appearance still need a playthrough.

For an independent roster check, run `python forecourts/audit.py /path/to/mass.osm.pbf` with the Python packages osmium and Shapely installed. The script reads mapped fuel points and areas, checks them against `dist/harbor.json` and compares their IDs and canopy offsets with the game. The source file used here has a replication timestamp of `2026-12-19T21:20:56Z`. The largest point or area-centre offset to a first or secondary canopy was 20.1 metres. No extract or location service is required at runtime.

## Attribution and references

The modified map data in [lots.js](lots.js) and [aprons.js](aprons.js) is distributed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Credit [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), the [Geofabrik Massachusetts extract](https://download.geofabrik.de/north-america/us/massachusetts.html), [OpenMapTiles](https://openmaptiles.org/) and [OpenFreeMap](https://openfreemap.org/). The installed city also uses [Boston Planning and Cambridge GIS / CyberCity 3D building data](../tools/metro/README.md), [municipal surveys](../README.md) and the [USGS 3DEP terrain model](../tools/terrain/README.md).

Representative site checks include [Shell on Memorial Drive](https://find.shell.com/us/fuel/10009322-820-memorial-dr/en_US), [Sunoco on Harvard Street](https://www.sunoco.com/locations/store/454-harvard-st-brookline-ma-0424311903), [Gulf on Dorchester Avenue](https://www.gulfinc.com/great-auto-service-inc), [Mobil on Southampton Street](https://www.exxonmobilfuels.com/en/find-gas-station/200304269), [Irving in Allston](https://www.irvingoil.com/location/irving-oil-27121), [Allston Car Wash](https://allstoncarwash.com/hours-directions/), [Cumberland Farms in Somerville](https://cumberlandfarms.com/stores-directory/ma/somerville/701-somerville-ave/003531/) and [Nouria at Logan](https://nouria.com/locations/MA/Boston-MA-1011/).

[Logan project photography](https://josephferraro.com/news-updates/nouriaenergy), [the bronze canopy cladding](https://www.mortarr.com/photo/view/images/project_gallery_images/logan-airport-gas-station-gotham-patina-old-dirty-bronze-parisian-rust-custom-flush-reveal-8/38246) and [a street view of the Cambridge Shell display](https://www.fuzzygalore.com/2022/10/shell-oil-spectacular-vintage-sign-cambridge-massachusetts/) informed the architectural details. The geometry, lettering, simplified brand marks and pump screens are drawn in code. No reference photographs, remote textures or third-party 3D assets ship with this layer. Names and marks belong to their respective owners. No affiliation or endorsement is implied.
