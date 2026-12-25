# Storefront survey

December 2026. The game uses local coordinates in metres east and south of 42.354° N, 71.075° W. The frontage database, the input candidates and their map geometry are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) with credit to [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [OpenMapTiles](https://openmaptiles.org/) and [OpenFreeMap](https://openfreemap.org/).

## Rebuild the database

From the repository root, with Python 3 and Shapely 2.1 or later installed, run `python3 tools/shops/build.py` and then `npm run build && npm test`. The checked-in snapshot is sufficient to rebuild offline. No Python step is required to play or deploy the game.

* `candidates.json` contains 3,857 public business points. The source was the December 14 [OpenFreeMap](https://openfreemap.org/) point layer matched by OSM object type, ID and name to the December 18 [Geofabrik Massachusetts](https://download.geofabrik.de/north-america/us/massachusetts.html) extract. The exported fields cover name, category, position, OpenFreeMap feature ID and optional street, number and brand. Filtering removed tagged indoor, inaccessible, disused and off-ground-floor premises and nearby duplicates.
* `build.py` ranks exterior spans of the containing or nearest building using the named road, distance, outward direction, setbacks and obstruction by other buildings. It partitions shared walls in projection order and rejects conflicting or implausibly narrow bays. Surveyed walls in `fabric.json` take priority over the city footprint. A short exclusion list records closures and relocations.
* `dist/storefronts.json` contains footprint signatures and rows in name, category, number, building index, start X/Z, end X/Z, detail flag, street order. Spans read from left to right from the street. The flag is 1 for the manual Central Square placements, 0 for ordinary shops and −1 for tight sidewalks. The Target entrance at Pearl is part of its own curved mesh. The renderer checks building signatures before attaching displays.
* To change a Central Square bay, adjust the split in `avenue()` calls in `build.py`. The splits are metres along Massachusetts Avenue toward Harvard. A blank name reserves the space. After changing map geometry, recheck these indices and the special models.
* `check.js` checks the attachment and separation of bays, name and address searches, camera aim, road starts and representative directions. Inspect the result in the browser for foliage, poles, shadows and local details. The checks do not verify occupancy or current business status.

## Local favorites

The [13-stop tour](favorites.md) covers six blocks in Cambridge and Boston, including shared buildings with more than one tenant. The [Beacon Hill Pub reconstruction](beaconHillPub.md) on Charles Street includes a street view and three viewpoints inside the former pub. These models are applied after the two square surveys at startup.

## Additional street references

The two square modules apply adjustments to the base catalog at startup. The optional field after the street selects a high-detail shop (`true`) or a searchable entrance built into a separate model (`custom`). A final optional pair of local coordinates picks a clearer view around obstructions. [Harvard](harvard.md) and [Davis](somerville.md) describe the individual blocks. Run `node tools/shops/squares.js` to test both together, including their entrances and sightlines. The game uses locally drawn materials and signs. Google Street View was consulted visually, and no reference images ship in the game.

| Selected street view | Details modeled |
| --- | --- |
| [Inman Square, Cambridge Street](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.373430%2C-71.098465&heading=10&pitch=3&fov=96) | Christina’s lavender trim, green bays, sunbursts, the paired entry and the neighboring Quick Food Mart. |
| [Porter Square, Massachusetts Avenue](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.387233%2C-71.119094&heading=88&pitch=0&fov=95) | Pale brick façade, recessed glazing, twin Porter Square Books signs and shades. |
| [Kendall Square, Third Street](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.364981%2C-71.082831&heading=113&pitch=5&fov=92) | Projecting upper cladding, glazed bays and sidewalk planters at Tatte. |
| [Charles Street](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.357368%2C-71.070062&heading=249&pitch=7&fov=98) and [the Sevens](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.358279%2C-71.070573&heading=68&pitch=0&fov=95) | The Paramount’s angled windows and red umbrellas, dark fascia, gold window graphics and ironwork. |
| [Mount Vernon Street](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.358159%2C-71.06751&heading=350&pitch=2&fov=92) and [Louisburg Square](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.358002%2C-71.068687&heading=79&pitch=5&fov=85) | Granite retaining walls, elevated gardens, fences, brick paving and residential entrances. |

## Central Square references

Municipal [address points](https://github.com/cambridgegis/cambridgegis_data/tree/main/Address/Address_Points), [3D survey models](https://www.cambridgema.gov/gis/3d/3ddata), [district directory](https://www.centralsq.org/shopping), [dining directory](https://www.centralsq.org/eat-drink) and the [city retail map](https://www.cambridgema.gov/-/media/files/cdd/econdev/smallbusiness/smallbizsaturday2024/centralsquareretailandrestaurantmap2024.pdf) informed the street sequence. The city map predates several moves. Selected [Google Maps street panoramas](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.365195%2C-71.103343&heading=218&pitch=0&fov=79) and aerial views were visual checks. No photographs or third-party map tiles are shipped.

| Location | Visual reference and interpretation |
| --- | --- |
| Lafayette Square | [CBT, Market Central](https://cbtarchitects.com/project/market-central) for the glazed tower and brick wings above the low shop podium |
| Middle East | [Venue](https://www.mideastoffers.com/tm-venue/middle-east-zuzu/) and [district photo](https://www.centralsq.org/media/pages/members/the-middle-east/24c3de811c-1642118578/180400_1331906.jpg.1500x999_q95_crop-smart_upscale.jpg) for the plum and ochre trim |
| The Phoenix Landing | [Pub exterior](https://www.centralsq.org/media/pages/members/phoenix-landing/e161074c27-1642118166/Phoenix-landing-OUTSIDE.jpg) for the dark frame, gold trim and red lettering |
| Cheapo Records | [Store photo](https://www.centralsq.org/media/pages/members/cheapo-records/2fedb83b70-1642118603/images1.jpg) and [store directory](https://cheaporecords.com/) for the projecting record, striped awning and album window |
| 5 Spices House | [Restaurant](https://5spiceshouse.com/) for the Cambridge location. Lettering and secondary text are stylized |
| Boomerangs | [More Than Words](https://shop.mtwyouth.org/pages/boomerangscambridgestore) and [reopening coverage](https://www.thebostoncalendar.com/events/boomerangs-by-more-than-words-returning-to-cambridge-s-central-square) for the pale surround, coral lettering and vertical district sign |
| Target | [District photograph](https://www.centralsq.org/media/pages/members/target/aff0f840d0-1642118436/screen-shot-2019-12-17-at-9.52.53-pm.jpg) and [store listing](https://www.target.com/sl/cambridge-central-square/3222) for the curved entrance, masonry, upper windows and awnings |
| Mido Matcha | [Current operator](https://www.midomatchacambridge.com/) for the name at 605 Mass Ave |
| Central station | [Society of Architectural Historians](https://sah-archipedia.org/buildings/MA-02-017-0001) and [photograph](https://thumbnails.thecrimson.com/photos/2024/08/21/084428_1372383.jpg.2000x1333_q95_crop-smart_upscale.jpg) for the two stairways, railings and route signs. Shaded treads suggest a descent, with level collision geometry |

Additional storefront palettes are documented for [Harvard and Kendall](harvard.md), [Davis and Union](somerville.md) and [South Boston and Seaport](southie.md). Chain branches may reuse lettering. Generic windows and display contents are illustrative. The game is independent of the businesses depicted.
