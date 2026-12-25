# City canopy

Desktop uses a [derived planting plan](../dist/forest.bin) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The underlying observations have different survey dates. Expect differences from current planting and street construction.

- [City of Cambridge street trees](https://www.cambridgema.gov/gis/gisdatadictionary/environmental/environmental_streettrees) from the Cambridge GIS collection under [PDDL](https://opendatacommons.org/licenses/pddl/1-0/).
- [City of Boston public trees](https://data.boston.gov/dataset/e4c76e72-dcf1-40a0-b426-97c52214a9fe) from Analyze Boston, also under PDDL. See the [Urban Forest Plan](https://www.boston.gov/departments/parks-and-recreation/urban-forest-plan).
- [Somerville's 2017–18 snapshot](https://github.com/rahulbot/somerville-tree-scraper/blob/master/2018-somerville-trees.csv) of the city's public tree inventory. See the [city forestry program](https://www.somervillema.gov/departments/strategy-and-development/psuf/urban-forestry).
- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) for individual trees, recreation areas, woods, paved areas, paths and other underlying map features.

There are 84,686 potential trees. The fitting pass keeps 29,116 Cambridge, 22,537 Boston, 13,486 Somerville and 6,796 additional OpenStreetMap points, including 11,354 shifted at most about 3.55 m to fit a playable sidewalk. Another 12,751 fill unsurveyed streets, groves and woodland using spacing rules. Sources are recorded per point. Heights and crown widths are estimates. Twenty palettes and nine branch structures approximate common species. Smaller species groups share an appearance. Separate hand-built plazas, plantings, entrances, gardens, street fixtures and sightlines can replace or exclude nearby points at runtime. There are 27,580 candidate sidewalk beds before those checks.

Each trunk has tapered forks, branchlets and a root flare. Near trees add smaller tips. Leaf fall, spring blooms, wind, snowy conifers and canopy shadows follow the same weather state as the sky. Winter shadows retain the bare limbs. Pruning accounts for traffic heads and lamps. A camera-centered 120 m plot stores a grass mask, root and canopy shading, a deciduous density field and adjacent terrain heights. The closest clumps bend under the car. Autumn leaves and spring petals settle on the sidewalk and gutter using the local curb profile. Their small eddies follow the direction and speed of the Highlander. Reduced motion turns off their flight and wake. Moving to another part of the city reuses the buffers.

## Reproduce the plan

Use the [street furniture and lighting procedure](../streets/README.md) first. Keep the Cambridge `StreetTrees.geojson` alongside the other Cambridge sources. Place [BostonTrees.geojson](https://data.boston.gov/dataset/e4c76e72-dcf1-40a0-b426-97c52214a9fe/resource/2f575489-e721-45ec-865a-e98f10d2ee85/download/bprd_trees.geojson) and the Somerville `2018-somerville-trees.csv` in the working street-map folder. In a Python environment with osmium, run from the project root.

```sh
python3 tools/woods/trees.py mass.osm.pbf /tmp/street-map
node tools/woods/forest.js /tmp/street-map cambridge-data
node tools/woods/forest.test.js
npm run build
```

The binary is gzip-compressed, little endian. A 32-bit count precedes 16-byte records with centimetre x and z, angle in 0.0001 radians, well half-width in centimetres, palette, origin flags, crown radius in 33 mm units, height in 105 mm units and trunk radius in 2.6 mm units. Origins 1–5 correspond to the four sources above and contextual additions. Bit 3 marks park trees.

## Winter walks

Press O and use the arrow keys to switch between city events and walks. Use 1–8 to arrive on foot, K to save a clean PNG from the current view, R to return to the car. `#lights` opens the chooser. `#event=spruce`, `market`, `mall`, `gaslight`, `lagoon`, `harvard`, `central` and `davis` start the corresponding walks. Seasonal decorations also appear in free drive and in Snow Emergency.

The tall trees take cues from [Nova Scotia's 14 m white spruce](https://news.novascotia.ca/en/2026/11/06/tree-boston-donated-east-amherst-family) on [Boston Common](https://content.boston.gov/news/mayor-michelle-wu-host-84th-annual-boston-common-tree-lighting-december-4) and the [2025 Faneuil Hall Marketplace installation](https://faneuilhallmarketplace.com/do/arrival-of-2025-holiday-tree). Light strings follow the actual pruned limbs of nearby game trees. Reused buffers and localized spill light keep the per-frame workload bounded. Switching to winter while inside a fence waits for the player and vehicle to clear that display.

See the [Commonwealth Avenue Mall lights](https://friendsofthepublicgarden.org/holidaylights/), [Beacon Hill holiday tours](https://beaconhillcircletours.org/holiday-tours/), [Harvard Square White Lights](https://harvardsquare.com/news/white-lights-2026/) and [Boston holiday lights trail](https://www.meetboston.com/blog/post/bostons-holiday-lights-trail/). The designs combine several years. Individual fixtures, positions and additional illuminated squares are artistic interpretations. Artwork, branches, ornaments and lights are built in code.

The Esplanade and Cambridge shore use the same planting inventory from the opposite bank. Beyond the 258 m model radius, a single instanced draw projects the same nine sets of branches and leaf masses from four angles plus their reverse views. Separate wood and crown channels preserve bare twigs in winter. The main scene, side mirrors and reflected view share a boundary so trees remain visible across the water.
