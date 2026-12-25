# Cambridge and Beacon Hill building attributes

The game uses public municipal data to vary street façades on the existing map. A footprint match can supply some or all of the attributes. Architectural details such as paint, window spacing and doorway placement are interpretive.

| District | Game footprints with data | Wall material | Roof shape | Stories | Year built |
|---|---:|---:|---:|---:|---:|
| Cambridge | 15,887 | 9,973 | 7,209 | 9,682 | 13,196 |
| Beacon Hill | 544 | 529 | 375 | 508 | 529 |

## Sources and matching

- [Cambridge GIS](https://github.com/cambridgegis/cambridgegis_data) supplies building footprints, heights and FY2027 parcel geometry under the [PDDL](https://opendatacommons.org/licenses/pddl/1-0/). A building must cover at least 65% of the game's footprint. The parcel with greatest overlap links to the [Cambridge Property Database FY2027](https://data.cambridgema.gov/d/4xjz-zvc9). Where several buildings share a parcel, the nearest plausible story count to the measured height guides the match. Condominium unit floor counts are excluded. A common year can still be recovered from unit records. Outbuildings use heights only.
- [Boston's neighborhood boundary](https://gis.boston.gov/arcgis/rest/services/Basemaps/basemap_IPS/MapServer/17) limits the join to Beacon Hill. The largest exterior ring in game coordinates is saved in `beaconBoundary.json`. The municipal polygon also includes Boston Common. [DoIT footprints](https://gis.boston.gov/arcgis/rest/services/Assessing/DOIT_buildings/MapServer/2) provide building heights and floors. [Boston's FY26 parcel join](https://gisportal.boston.gov/arcgis/rest/services/Assessing/PROPERTY_ASSESSMENT_PARCEL_JOIN_FY26/MapServer) provides exterior and roof classes, construction years and style. Boston's combined brick/stone and veneer codes map to brick. Individual stone records remain stone. Heights are converted from feet to metres. Where a repeated block-wide elevation conflicts with the local structure, a plausible building-specific height from the 2010 or part-height field is used. Inconsistent peaks are omitted.
- Beacon Hill has many joined building outlines. At least 45% of the game footprint must overlap municipal buildings. Each part uses the dominant overlapping parcel, with repeated parcel geometries collapsed. Values across the block use area-weighted medians or dominant categories. On 249 combined footprints, the build also preserves 1,006 local building centres and their individual attributes. Projected centre spacing along the long axis gives an estimated frontage count. Corner blocks, rear wings and opposing rows can be ambiguous.
- The underlying game geometry includes data from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), distributed under the ODbL. The binary contains no address strings, ownership, financial records, parcel identifiers or unit identifiers.

## Format

`dist/facades.bin` is a gzip-compressed JSON array, sorted by building index. Units for x and z are local metres east and south. Heights are above local ground. Unknown numbers use zero, unknown categories use empty strings. Fractional story counts are preserved. A row has this layout.

```text
[index, firstX, firstZ, pointCount, district, wall, stories, roof,
 eaveM, peakM, year, style, frontageCount, parts]
```

The first four values guard against a mismatched version of `dist/city.json`. District is `c` for Cambridge or `b` for Beacon Hill. Parts is an array of `[x,z,wall,stories,roof,eaveM,peakM,year,style]` rows. It is empty for undivided buildings.

## Rebuild or verify

Use Python 3.12 and curl from the repository root. The fetch script reuses existing files. For a refresh, point it at a fresh cache outside the project. Boston and Cambridge assessor services may change over time.

```sh
python3 -m pip install numpy 'shapely>=2.1'
python3 tools/facades/fetch.py --cache /tmp/boston-drive-facades
python3 tools/facades/build.py --cache /tmp/boston-drive-facades
python3 tools/facades/build.py --check
```

The final command works offline. It validates each record's geometry signature, field ranges, support for known roof and material categories, centre count and coverage.
