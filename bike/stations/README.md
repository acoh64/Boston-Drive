# Bluebikes in Boston Drive

Desktop players can borrow and return a bicycle at 309 stations. The neighborhood maps on the kiosks use the game’s own roads, shorelines, parks and nearby stations. Distances on the map are straight-line estimates. The signs and bikes are drawn in code. This is an independent simulation. It provides no rentals or live availability information.

## Locations and credits

Station locations, identifiers and map labels in [plan.js](plan.js) derive from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The modified station database is distributed under that same license. Keep the in-game OpenStreetMap credit and license link with the map.

The Massachusetts extract used for this pass has an OSM replication timestamp of 2026-12-19 21:20:56 UTC. The survey selects bicycle rental nodes and ways identified by their network, operator, brand or [network relation 4013559](https://www.openstreetmap.org/relation/4013559). It retains no rider, trip, account or contact data. No Bluebikes GBFS feed is bundled or queried. This subset has 313 records inside the playable boundary. [labels.js](tools/labels.js) combines four likely duplicate junctions, supplies local names for unnamed pins and shortens long labels for the kiosk signs. Real stations can move or close.

The modeled hardware follows [Boston’s station component photographs and footprint diagrams](https://www.boston.gov/sites/default/files/embed/file/2018-10/blue_bikes.pdf) and [Cambridge’s explanation of the bike share system](https://www.cambridgema.gov/cdd/transportation/gettingaroundcambridge/bikesincambridge/bikeshare). The classic single row is six feet deep with four locks per ten-foot module. A 19-slot installation measures about 52 feet long. The simulation uses shorter rows where a full station would block the street or nearby buildings. Capacity and the initial 2,998 parked bicycles across 5,225 slots are gameplay choices. After repeated one-way trips, the game automatically rebalances stations to keep a bike and a return space available.

## Fitting and checking the map

From the game root, use Python with osmium, a [Massachusetts OSM extract](https://download.geofabrik.de/north-america/us/massachusetts.html) and the existing desktop survey layers. To preview a new fit without changing the packaged plan, supply a third argument after the script and input filename pointing to a scratch JS file.

```sh
python3 bike/stations/tools/extract.py massachusetts-latest.osm.pbf > /tmp/boston-docks.json
node bike/stations/tools/fit.js /tmp/boston-docks.json
node bike/stations/stations.test.js
```

The extractor projects WGS84 coordinates into game metres using `x = (lon + 71.075) × 82290` and `z = (42.354 − lat) × 111150`. The fitter samples modeled curbs and adjacent plazas. It compares each rack and launch strip with the road surface, Cambridge pavement survey, buildings, water, home entrances, modeled trees, utility poles, transit stops, street fixtures and a static parking plan. Distances from the OSM pin to the center of the fitted row have a median of 1.0 m, a 90th percentile of 4.05 m and a maximum of 16.26 m. The placement checks cover modeled collision geometry. Crowds, parked vehicles and individual decorative details can differ at runtime.

Each plan entry stores the typed OSM ID, display name, center X and Z, row angle, number of locks, two launch offsets and optional flags for reverse travel and a paved pickup apron. X runs along the row and local Z points toward the bikes’ rear tires. The automated test checks the entire sampled row, at least 4.6 m of clear forward travel, a connection to street level, occupancy changes, stream limits and the MIT start beside Massachusetts Avenue.

At runtime the game streams a fixed pool of shared geometry. Near and distant bikes use the same wheelbase as the rideable model. A green pulse follows the individual slot when a bicycle is borrowed or returned. Only the nearest kiosks need a detailed local map.
