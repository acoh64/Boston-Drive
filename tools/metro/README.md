# Boston and Cambridge 3D model

The desktop layer in [metro.bin](../../dist/metro.bin) uses 16,720 models from [Boston Planning's 3D city model](https://www.bostonplans.org/3d-data-maps/3d-smart-model/3d-data-download), June 24, 2026 release, and 14,508 from [Cambridge GIS and CyberCity 3D](https://www.cambridgema.gov/gis/3d/3ddata), 2023 series. Both cities make their models available as open data. The date of a release is different from the date of the aerial survey. Expect some older shapes and new construction. The map integration is derivative data under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), with credit to [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [OpenMapTiles](https://openmaptiles.org/) and [OpenFreeMap](https://openfreemap.org/). The game uses original materials, windows, ornament and signage.

Building characteristics use the [Cambridge and Beacon Hill survey](../facades/README.md), [Boston building parts](https://gis.boston.gov/arcgis/rest/services/Assessing/DOIT_buildings/MapServer/2) and [Boston FY26 building characteristics](https://gis.boston.gov/arcgis/rest/services/Assessing/PROPERTY_ASSESSMENT_PARCEL_JOIN_FY26/MapServer/0). The converter requests geometry and architectural fields. Only geometry, finish classes, a variation seed, layout and placement data are shipped. A building is often a whole parcel, sometimes several wings. The rendered finish, window count and entry positions are approximations even when the roof and wall measurements are known.

## Optional rebuild

Use Python 3.12 with NumPy, Shapely 2.1+ and pyproj. Run `npm ci` in the repository. A build or a deployment uses the checked-in file directly. To refresh the survey, run the following starting in the root of this repository. Use an empty temporary directory you control. The Python stages reuse their own local pickle caches. Keep those caches out of version control.

```sh
project="$PWD"
work="$(mktemp -d)"
cd "$work"
python3 "$project/tools/metro/fetch.py"
python3 "$project/tools/metro/build.py"
node "$project/tools/metro/compress.js" intermediate.bin final.bin
```

Check the selection totals and review `survey/issues.json` for shops that have moved. The sources evolve. Treat a new snapshot as a map change and recheck the shop and landmark placements. After putting the reviewed file in `dist/metro.bin`, run `npm run build` and `node tools/metro/test.js` from the project root. The renderer loads the geometry only for desktop to retain the existing low-memory mobile path.

## Format and rendering

* Each point is transformed from the downloadable local OBJ system to Massachusetts mainland US feet, then to WGS84, then to east and south metres in the game. The origin offset is 731099.825, 2902903.158 ft. Heights are absolute metres. The lowest course is extended under sloping ground where needed.
* Model selection excludes future and demolished buildings, large road conflicts and overlaps with handmade landmarks. The frontages are selected by open lines of sight to the street. The converter clips collision polygons against roads and splits holes to preserve courtyards. Existing building indices stay valid. Replacement polygons append after the Logan extension. Shops move along the most plausible wall with room for a frontage.
* The v5 gzip stream starts with a little-endian uint32 JSON byte count, then UTF-8 metadata and six byte arrays. The arrays hold per-building headers, positions, meshoptimizer triangle chunks, face-to-panel ids, wall intervals and collision rings. Fixed-width 16-bit arrays are byte-planar. Triangle chunks each reference up to 64,000 vertices, ordered by first use. The uncompressed intermediate stream uses the same information in model order before encoding.
* Each 144 m cell has a lightweight indexed skyline and a full near mesh. The same 2 cm geometry is used at both distances. A second near ring adds actual projections, steps, shutters, ironwork, sills and cornices. The window shader traces a ray into a shallow room, shades trim and blinds, and varies room lighting at night. Camera-distance hysteresis controls creation and GPU disposal. Daylight and wet surface effects are shared with the city.

### Copley Square

On desktop the city survey supplies the volumes for Trinity Church, Old South Church and both sections of Boston Public Library. The builder in `copley.js` works in metres along the Boylston axis. It opens the western portico of Trinity and replaces the three small outlines for the booth and station details. The default vehicle collision outlines stay in place. The following descriptions, plans and photographs informed the model. Signs, glass and decorative artwork are original.

* The [Trinity Church entrance](https://library.bc.edu/lafargeglass/items/show/108) and [architectural history](https://sah-archipedia.org/buildings/MA-01-BB37) informed the recessed arches, tilework and tower. [Old South photos](https://guia.melhoresdestinos.com.br/old-south-church-160-3885-l.html) informed the stone arcades, rose windows and campanile.
* The [library’s guide](https://www.bpl.org/central-library-points-of-interest/) and [archive photographs](https://www.digitalcommonwealth.org/search/commonwealth%3Ac821gx95t) informed the arcades, dedicatory lettering and entrances.
* The [city design plan](https://www.boston.gov/departments/parks-and-recreation/project/copley-square-park-improvements) and [Sasaki’s photographs of the completed park](https://www.sasaki.com/projects/copley-square-park/) informed the layout of the grove and raised plaza, the granite basin and the jets. OSM supplied the two basin outlines.
* [Copley station photos](https://milesintransit.com/2015/08/22/copley/), [ArtsBoston](https://www.artsboston.org/artsboston-booths/), [finish line photos](https://runnerspulse.jp/column250904) and [GBH’s account of the memorials](https://www.wgbh.org/news/local/2019-08-19/boston-marathon-bombing-memorial-complete) informed the other Boylston Street features.

Details such as the figures, cut stone, window tracery, tree spacing and number of fountain spouts are interpretations at driving scale. Glass, metal and lettering are drawn procedurally. The simulation turns the water off during winter or snow. No visitor or resident data is needed.
