# Street entrances and row-house detail

Desktop preview views include [Revere at Myrtle](../dist/index.html?season=summer#440,-609,-1.2,-.932,.117,59), [Brookline Street](../dist/index.html?season=summer#-2484,-675,-1.2,-2.336,.019,63) and a [fanlight at night](../dist/index.html?night=1#447.479,-536.92,-1.2,.207,.014,52).

The hand-built [Revere Street row](../dist/index.html?season=summer#471.848,-611.302,-1.2,.164,.324,83) has splayed window reveals, fanlights, recessed doors and a rear mansard terrace. The masonry and vegetation use visual cues from [Revere looking north](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3595111%2C-71.0692747&heading=351&pitch=14&fov=90) and [the alley](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=42.3595092%2C-71.0693937&heading=35&pitch=1&fov=90). Depths, rear elevations and fine details are estimates. The street-facing corners move about 1.2 metres to leave a walkway beside the fitted curb. Near-field rowhouses query the surface road footprint across each set of steps and the registered doorways use the compiled street profiles.

The surface registration pass finds 5,396 pairs of wall fragments with a common diagonal and nearly identical plane. It preserves every surveyed vertex. The [desktop survey](../tools/metro/README.md) retains the original resolution, roofs and far silhouettes. This pass works around custom scenery, shops and playable rooms. Each cut has a dark sealed backing in the street-distance mesh and a fitted door at close range. New doors on private buildings are scenery. Their raised landings and stairs have collision shapes. The addresses that open into actual venues are in the Places menu.

There are 29,303 fitted openings across 23,195 models, including 3,630 porch and deck assemblies. Each opening has one source code.

| Source | Count | Interpretation |
| --- | ---: | --- |
| 0 | 12 | Visual adjustments near Revere and Myrtle |
| 1 | 10,675 | Cambridge address points near street-facing walls |
| 2 | 223 | OpenStreetMap entrances |
| 3 or 4 | 1,133 | Cambridge stair or porch projection |
| 5 | 10,726 | Inferred position within the street side of a mapped building outline |
| 6 or 7 | 6,534 | Estimated from building type, available space and wall geometry |

Some records represent several units, and the real doors can be on another side of the building. Door colors, styles, bays, fire escapes, shutters, planters, stairs and porch elevations are interpretations. Some façades have hand adjustments from [Google Street View on Revere](https://www.google.com/maps/@42.3594583,-71.0697415,3a,86y,63h,90t/data=!3m4!1e1!3m2!1sn9uFLNH9lrgl8ZMNDmil7Q!2e0), [Brookline near Valentine](https://www.google.com/maps/@42.3600469,-71.1051947,3a,79y,128.2h,104t/data=!3m4!1e1!3m2!1spDwUw2c5tIZ2BSd0PzDkVw!2e0) and [the opposite side of Brookline](https://www.google.com/maps/@42.3598354,-71.1054208,3a,80y,308h,96t/data=!3m4!1e1!3m2!1sixrDXjrq4w4oWZ2qPU9SmQ!2e0). Everything is drawn locally. No photographs, individual address labels, household information or private associations appear in this layer.

## Rebuilding the layer

[Cambridge address points](https://www.cambridgema.gov/gis/gisdatadictionary/address/address_addresspoints), [porches](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_porches) and related layers are from the [Cambridge GIS public data](https://github.com/cambridgegis/cambridgegis_data) under [PDDL](https://opendatacommons.org/licenses/pddl/1-0/). The [derived data](../dist/houses.bin) incorporates [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The source surveys span several years.

The game only needs the checked-in binary. For the optional rebuild, use the original [metro](../tools/metro/README.md) profile in model order and a [Geofabrik Massachusetts extract](https://download.geofabrik.de/north-america/us/massachusetts.html). In a scratch folder, use AddressPoints.geojson, Decks.geojson, Porches.geojson and Stairs.geojson from the Cambridge repository. Install Python packages osmium, numpy and shapely 2.1 or later. Set WORK to a temporary directory and GIS, REGION and PROFILE to those data paths. Run the following from the project root.

```sh
node tools/houses/scan.js "$WORK"
python3 tools/houses/lots.py "$REGION" "$WORK"
python3 tools/houses/survey.py "$WORK" "$GIS" "$PROFILE"
node tools/houses/doors.js "$WORK"
node tools/houses/fronts.test.js
```

The test checks every opening, window suppression, landing dimensions, clearance, blocking, custom-store exclusion and triangle indexes. It also drives the camera between neighborhoods and checks that the close geometry releases its buffers.

## Roof equipment and cameras

The desktop build registers Cambridge [mechanical equipment](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_rooftopmechanicals) and [solar footprints](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_rooftopsolarpanels) with the highest triangle at each test point. These layers use the same Cambridge GIS source as the entrances. The roof plane supplies the slopes of the long and short sides of a rack. The packer checks the corners, centre and intermediate supports **after** quantizing the plan. It rejects tall steps, overhangs and overlapping units. It can shrink an array on its existing axes to keep it on the roof. The shipped model fits 7,869 surveyed installations, including 1,223 arrays. The geometry, fans, brackets and colours are interpretations. Fields 0–3 in the type column denote measured vents, enclosures, generators and panels. Types 4–8 are estimated chimneys, air handlers, flues, antennas and stair towers. The latter add variety, especially in Boston where this build lacks an equipment survey.

For the optional rebuild, place RooftopMechanicals.geojson and RooftopSolarPanels.geojson alongside the other Cambridge layers, keep the scratch data from the openings pass and run

```sh
python3 tools/houses/plants.py "$WORK" "$GIS" "$PROFILE"
node tools/houses/vents.js "$WORK"
node tools/houses/sky.test.js
```

The [packed data](../dist/roofs.bin) is gzip JSON. Each row holds model ID, type, X, Z, elevation, angle, width, depth, height, footing depth and two rack gradients. Distances use centimetres, angle uses 0.0001 radians and gradients use parts per thousand.

In free drive, stop and press Q. The car stays put while traffic and time continue. Use WASD to pan horizontally, Space to rise and Shift to descend. Drag or use the arrows to look around. Roll the wheel or use + and − for zoom. H hides the controls and K saves a PNG of the rendered frame. [ and ] move around the 16-stop tour. Use P for a link to the camera and car, or Q to resume driving. Camera clearance uses the footprint height, so a stepped roof can stop a descent earlier than the visible surface. Tour shots are available as `#sky=1` through `#sky=16`.
