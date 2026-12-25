# Boston Drive terrain

`dist/relief.bin` contains 1,024 rows of 1,200 unsigned little-endian 16-bit samples, without a header. Divide by 100 for metres. The top left sample is at local x = −7,872 and z = −7,920. Columns run east and rows south at 12 m spacing. The runtime clamps the outermost samples and interpolates on two triangles per cell divided by the diagonal from northeast to southwest.

The [USGS 3DEP bare-earth elevation model](https://data.usgs.gov/datacatalog/data/USGS%3A3a81321b-c153-416f-98b7-cc8e5f0e17c3) is public domain. The input is [tile n43w072, 23 March 2026](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/historical/n43w072/USGS_13_n43w072_20260323.tif) at one third of an arcsecond, in metres relative to NAVD88. Roads and water from `city.json` are derived from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the ODbL.

The builder reprojects the raster, floors negative elevations at zero and levels larger water polygons to their median elevation. It smooths shorelines and bridge approaches. A slope filter reduces sharp changes across the pavement while preserving the shape of long climbs. The game uses one surface per location, so bridges follow the blended water level and stacked roads do not have separate elevations. Small retaining walls and sharp cuttings soften. Centimetres are a storage unit only. The model is approximate.

## Rebuild or validate

From the repository root with Python 3.12 and Pillow with libtiff support, run the following commands. The builder fetches about 11 MB of checksum-verified byte ranges and keeps them in the supplied cache directory. The check runs offline.

```sh
python3 -m pip install numpy scipy pillow 'shapely>=2'
python3 tools/terrain/build.py --cache /tmp/boston-drive-usgs
python3 tools/terrain/build.py --check
```

The check evaluates 292,598 road samples spaced at most 4 m apart. The 99th percentile of absolute grade is 8.49%, with a maximum of 14.42%.

| Model location | x | z | Surface (m) |
|---|---:|---:|---:|
| Mount Vernon Street, west end | 193 | −366 | 2.25 |
| Mount Vernon at Joy Street, Beacon Hill | 817 | −483 | 29.21 |
| Prospect Hill | −1596 | −3228 | 31.05 |
| Harvard Square | −3741 | −2151 | 5.44 |
| Davis Square | −3952 | −4776 | 7.99 |
| Mount Auburn Street | −6066 | −2334 | 10.40 |
| Fresh Pond | −6108 | −3372 | 1.08 |
| Harvard Bridge midpoint | −1338 | −51 | 0.01 |
| Longfellow Bridge midpoint | −55 | −839 | 0.01 |
| Dorchester Heights | 2400 | 2340 | 38.64 |
