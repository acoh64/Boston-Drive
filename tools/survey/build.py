"""Build game survey layers from City of Cambridge GIS (PDDL) and MassGIS.

Use Python 3.12, numpy 2, shapely >=2.1 with GEOS >=3.10, pyproj 3 and pyshp 3.
  python tools/survey/build.py --source /tmp/boston-gis --download
Omit --download to use cached <layer>.geojson and MASSGIS_ROADS.zip files.
Pass --source multiple times to read split caches. Run after generating
dist/city.json to match road names.
"""

import argparse
from collections import defaultdict
import gzip
from io import BytesIO
import json
import math
from pathlib import Path
import struct
from urllib.request import urlopen
from zipfile import ZipFile

import numpy as np
import shapely as sh

DIST = Path(__file__).resolve().parents[2] / "dist"
REVISION = "ffae9d5cc55c6fa295abd7a7a83ee7f1b8853c91"
SOURCE = f"https://raw.githubusercontent.com/cambridgegis/cambridgegis_data/{REVISION}"
LAYERS = {
    "Signals": "Traffic/Traffic_Signals/TRAFFIC_Signals",
    "BikeRacks": "Recreation/Bike_Racks/RECREATION_BikeRacks",
    "StreetTrees": "Environmental/Trees/ENVIRONMENTAL_StreetTrees",
    "Fences": "Basemap/Fences/BASEMAP_Fences",
    "PavementMarkings": "Traffic/Pavement_Markings/TRAFFIC_PavementMarkings",
    "ParkingLots": "Basemap/Parking_Lots/BASEMAP_ParkingLots",
    "StreetLights": "Infra/Street_Lights/INFRA_StreetLights",
    "ParkBenches": "Infra/Park_Benches/INFRA_ParkBenches",
    "UtilityPoles": "Infra/Utility_Poles/INFRA_UtilityPoles",
    "MeteredParkingSpaces": "Traffic/Metered_Parking_Spaces/TRAFFIC_MeteredParkingSpaces",
    "SubwayHeadhouses": "Trans/Subway_Headhouses/TRANS_SubwayHeadhouses",
    "Hydrants": "Infra/Hydrants/INFRA_Hydrants",
    "Sidewalks": "Basemap/Sidewalks/BASEMAP_Sidewalks",
    "Roads": "Basemap/Roads/BASEMAP_Roads",
    "Centerlines": "Trans/Street_Centerlines/TRANS_Centerlines",
}


def local(lon, lat):
    return (lon + 71.075) * 82290, (42.354 - lat) * 111150


def layer(name, sources):
    path = next((d / f"{name}.geojson" for d in sources if (d / f"{name}.geojson").exists()), None)
    if path is None:
        raise FileNotFoundError(f"Missing {name}.geojson. Provide a cache or pass --download.")
    rows = json.loads(path.read_bytes())["features"]
    geometry = sh.from_geojson([json.dumps(row["geometry"]) for row in rows], on_invalid="ignore")
    geometry = sh.transform(geometry, local, interleaved=False)
    keep = ~(sh.is_missing(geometry) | sh.is_empty(geometry))
    return geometry[keep], np.array([row["properties"] for row in rows], dtype=object)[keep]


def typed(name, sources):
    geometry, properties = layer(name, sources)
    return geometry, np.array([p.get("TYPE") or "" for p in properties])


def polygons(geometries):
    parts = sh.get_parts(geometries)
    return parts[sh.get_type_id(parts) == 3]


def pavement(sources):
    # Material IDs match the palette and height table in civic.js.
    triangles = []

    def fill(geometry, material, tolerance):
        parts = polygons(sh.make_valid(sh.simplify(polygons(geometry), tolerance)))
        if len(parts):
            faces = sh.get_parts(sh.constrained_delaunay_triangles(parts))
            coords = sh.get_coordinates(faces).reshape(-1, 4, 2)[:, :3, :].copy()
            triangles.append((coords, material))

    def stroke(lines, material, width):
        if not len(lines):
            return
        coords, ids = sh.get_coordinates(lines, return_index=True)
        valid = ids[:-1] == ids[1:]
        a, b = coords[:-1][valid], coords[1:][valid]
        n = (b - a)[:, ::-1] * [-1, 1]
        n *= width * .5 / np.maximum(.001, np.linalg.norm(n, axis=1)[:, None])
        quads = np.stack((a-n, b-n, b+n, a-n, b+n, a+n), axis=1)
        triangles.append((quads.reshape(-1, 3, 2), material))

    roads, kind = typed("Roads", sources)
    active = np.isin(kind, ["RD-PAVED", "RD-ALLEY", "RD-BRIDGE", "RD-UNPAVED"])
    surface = sh.union_all(polygons(sh.make_valid(roads[active])))
    sh.prepare(surface)
    # Split the citywide asphalt polygon before triangulation. Derive grid
    # extents from the data so Alewife and the city limits are fully covered.
    x0, z0, x1, z1 = surface.bounds
    def cells(lo, hi):
        return range(175 * math.floor(lo / 175), math.ceil(hi), 175)

    grid = [sh.box(x, z, x+175, z+175) for x in cells(x0, x1) for z in cells(z0, z1)]
    fill(sh.intersection(surface, grid), 1, .08)
    fill(roads[kind == "RD-TRAF-ISLAND"], 2, .09)

    walks, kind = typed("Sidewalks", sources)
    for typ, code in [("SW-CONCRETE", 2), ("SW-BRICK", 3), ("SW-BITMINOUS", 4), ("TREE-WELL", 5)]:
        fill(walks[kind == typ], code, .18 if code == 5 else .12)
    fill(layer("ParkingLots", sources)[0], 4, .18)

    # Paint is surveyed as both closed outlines (e.g. arrows) and strokes.
    markings, kind = typed("PavementMarkings", sources)
    lines, src = sh.get_parts(markings, return_index=True)
    kind = kind[src]
    widths = {"PM-CROSSWALK": .37, "PM-DIRECTIONAL": .1, "PM-BIKE": .11, "PM-STOPLINE": .35,
              "PM-TEXT": .09, "PM-YIELD": .11, "PM-PARKING": .08, "PM-BUFFER": .12, "PM-PARKING-OS": .08}
    keep = np.isin(kind, [*widths, "PM-LANEMARKER", "PM-HANDICAPPED", "PM-RAISE-CW"])
    lines, kind = sh.simplify(lines[keep], .054), kind[keep]
    rings = sh.is_ring(lines) & (sh.get_num_coordinates(lines) > 3)
    outlines = lines[rings & ~np.isin(kind, ["PM-PARKING-OS", "PM-PARKING"])]
    shapes = polygons(sh.build_area(outlines))
    area = sh.area(shapes)
    fill(shapes[(area < 40) & (area > .018)], 6, .035)
    lines, kind = lines[~rings], kind[~rings]
    for typ, width in widths.items():
        subset = lines[kind == typ]
        if typ == "PM-PARKING-OS":
            subset = subset[sh.contains(surface, sh.centroid(subset))]
        stroke(subset, 6, width)

    # Paired lines are typically yellow centerlines. Singles are white lanes.
    lanes = lines[kind == "PM-LANEMARKER"]
    centers = sh.line_interpolate_point(lanes, .5, normalized=True)
    i, j = sh.STRtree(lanes).query(centers, predicate="dwithin", distance=.48)
    yellow = np.zeros(len(lanes), dtype=bool)
    yellow[i[i != j]] = True
    stroke(lanes[yellow], 7, .103)
    stroke(lanes[~yellow], 6, .11)

    # Group by 200 m tile, then write triangle vertices as signed 16-bit
    # centimetre offsets and a per-vertex material for the GPU buffer.
    coords = np.concatenate([q for q, k in triangles])
    materials = np.concatenate([np.full(len(q), k) for q, k in triangles])
    origins = np.floor(coords.mean(axis=1) / 200).astype(int)
    keys = origins[:, 0] * 1000 + origins[:, 1]
    order = np.argsort(keys, kind="stable")
    groups, starts = np.unique(keys[order], return_index=True)
    output = BytesIO()
    output.write(struct.pack("<I", len(groups)))
    for indices in np.split(order, starts[1:]):
        x, z = origins[indices[0]] * 200 + 100
        offset = np.rint((coords[indices] - [x, z]) * 100)
        if not np.isfinite(offset).all() or np.abs(offset).max() > 32767:
            raise ValueError(f"Out-of-range offset in tile {x}, {z}")
        data = np.empty((len(indices), 3, 3), dtype="<i2")
        data[:, :, :2] = offset
        data[:, :, 2] = materials[indices, None]
        output.write(struct.pack("<hhI", x, z, len(indices)))
        output.write(data.tobytes())
    print(f"{len(groups)} pavement tiles with {len(coords)} triangles")
    return output.getvalue()


SUFFIX = {
    "St": "Street", "Ave": "Avenue", "Pl": "Place", "Dr": "Drive", "Rd": "Road",
    "Ct": "Court", "Ter": "Terrace", "Hwy": "Highway", "Pk": "Park", "Blvd": "Boulevard",
    "Cir": "Circle", "Sq": "Square", "Ln": "Lane", "Aly": "Alley", "Pkwy": "Parkway",
    "Tpk": "Turnpike", "St N": "Street North", "Ext": "Extension",
}

# Municipal centerline labels use abbreviations and older street names.
# Still require the corresponding road to pass the proximity check below.
ALIASES = {
    "Monsignor OBrien Highway": "Monsignor O'Brien Highway",
    "Elm Street North": "Elm Street",
    "JFK Street": "John F. Kennedy Street",
    "Gerrys Landing Road": "Gerry's Landing Road",
    "Land Boulevard": "Edwin H. Land Boulevard",
    "St Johns Road": "Saint John's Road",
    "Normandy Terrace Extension": "Normandy Terrace",
    "Acorn Park": "Acorn Park Drive",
    "Education St Street": "Education Street",
    "Galilei Way": "Galileo Galilei Way",
    "Kelley Street": "RC Kelley Street",
    "Sedgwick Road": "Sedgewick Road",
    "South_William Way": "South William Way",
}


def address_ranges(sources, city):
    # Avoid associating a block with a distant same-name street in another city.
    by_name = defaultdict(list)
    for road in city["roads"]:
        if road.get("n"):
            by_name[road["n"]].append(sh.LineString(road["p"]))
    ranges = defaultdict(list)
    for line, attrs in zip(*layer("Centerlines", sources)):
        suffix = attrs.get("Street_Type") or ""
        name = ((attrs.get("Street_Name") or "") + " " + SUFFIX.get(suffix, suffix)).strip()
        name = ALIASES.get(name, name)
        if name.startswith("Mt "):
            name = "Mount " + name[3:]
        elif name.startswith("St "):
            name = "Saint " + name[3:]
        if name not in by_name or line.length < 10:
            continue
        numbers = [int(attrs.get(k) or -1) for k in ("L_From", "L_To", "R_From", "R_To")]
        if max(numbers) < 1:
            continue
        if not any(sh.dwithin(line, road, 18) for road in by_name[name]):
            continue
        if line.geom_type == "MultiLineString":
            line = sh.line_merge(line)
            if line.geom_type != "LineString":
                continue
        path = np.round(sh.get_coordinates(sh.simplify(line, 1.7)), 1).flatten().tolist()
        ranges[name].append(numbers + path)
    return ranges


# MassGIS Roads (September 2026). This public centerline product includes
# ranges by side, separate from any individual parcel or residence records.
# https://www.mass.gov/info-details/massgis-data-massgis-roads
MASSGIS_URL = ("https://s3.dualstack.us-east-1.amazonaws.com/"
               "download.massgis.digital.mass.gov/shapefiles/state/MASSGIS_ROADS.zip")


def massgis(archive):
    import pyproj
    import shapefile

    fields = ["ST_NAME_ST", "L_FROM", "L_TO", "PARITY_L", "R_FROM", "R_TO", "PARITY_R",
              "MUNI_L", "MUNI_R", "ROAD_CLASS"]
    with ZipFile(archive) as package, package.open("MASSGIS_ROADS.dbf") as dbf, package.open("MASSGIS_ROADS.shp") as shp:
        crs = pyproj.CRS.from_wkt(package.read("MASSGIS_ROADS.prj").decode())
        transform = pyproj.Transformer.from_crs(crs, "EPSG:4326", always_xy=True)
        roads = shapefile.Reader(dbf=dbf, shp=shp)
        for record in roads.iterRecords(fields=fields):
            if not ({record.MUNI_L, record.MUNI_R} & {"SOMERVILLE", "BOSTON"}):
                continue
            if record.ROAD_CLASS in {"7", "8"}:
                continue
            if not (record.L_FROM.isdigit() or record.R_FROM.isdigit()):
                continue
            shape = roads.shape(record.oid)
            if len(shape.parts) != 1 or len(shape.points) < 2:
                continue
            x, z = local(*transform.transform(*np.array(shape.points).T))
            yield record.as_dict(), np.column_stack([x, z]).tolist()


# Map common spelling differences to names used by the driving graph.
STREET_ALIASES = {
    "ANTHONY RIP VALENTI WAY": "Valenti Way",
    "SOUTH BOSTON HAUL ROAD": "Haul Road",
    "REV RICHARD A BURKE STREET": "Reverend Burke Street",
    "REV NAZARENO PROPERZI WAY": "Properzi Way",
    "PIER 4 BOULEVARD": "Pier Four Boulevard",
    "CHARLES RIVER DAM": "Charles River Dam Road",
    "NEW RUTHERFORD AVENUE": "Rutherford Avenue",
}


def street_key(name):
    return "".join(c for c in name.upper().replace("ALLEY NO ", "ALLEY ") if c.isalnum())


def regional_ranges(city, archive):
    regions = {name: defaultdict(list) for name in ("Somerville", "South Boston", "Boston")}
    south = next(sh.Polygon(row["p"]) for row in city["districts"] if row["name"] == "South Boston")
    sh.prepare(south)
    streets = [r for r in city["roads"] if r.get("n")]
    index = sh.STRtree([sh.LineString(r["p"]) for r in streets])
    keys = [street_key(r["n"]) for r in streets]
    for attrs, coords in massgis(archive):
        line = sh.LineString(coords)
        mid = line.interpolate(.5, normalized=True)
        label = attrs["ST_NAME_ST"]
        key = street_key(STREET_ALIASES.get(label, label))
        # A name alone can identify several streets or parallel service roads.
        # Require the surveyed midpoint to be close to a matching playable road.
        nearby = index.query(mid, predicate="dwithin", distance=18)
        match = min((i for i in nearby if keys[i] == key),
                    key=lambda i: index.geometries[i].distance(mid), default=None)
        if match is None:
            continue
        street = streets[match]["n"]
        for town in ("BOSTON", "SOMERVILLE"):
            # Some boundary roads have different ranges in each municipality.
            numbers = [-1] * 4
            for offset, side in [(0, "L"), (2, "R")]:
                if attrs[f"MUNI_{side}"] != town:
                    continue
                first, last = attrs[f"{side}_FROM"], attrs[f"{side}_TO"]
                if not first.isdigit() or not last.isdigit():
                    continue
                a, b = int(first), int(last)
                if min(a, b) < 1 or attrs[f"PARITY_{side}"] not in ("E", "O"):
                    continue
                numbers[offset:offset+2] = [a, b]
            if max(numbers) <= 0:
                continue
            area = town.title()
            if town == "BOSTON" and south.covers(mid):
                area = "South Boston"
            path = np.round(sh.get_coordinates(sh.simplify(line, 1.7)), 1).flatten().tolist()
            regions[area][street].append(numbers + path)
    return regions


def fixtures(sources, city_path):
    output = {}

    def points(layer_name, key, orient=False):
        items = output[key] = []
        for geometry, attrs in zip(*layer(layer_name, sources)):
            x, z = geometry.centroid.coords[0][:2]
            row = [round(x, 1), round(z, 1)]
            if orient:
                edges = np.diff(sh.get_coordinates(geometry), axis=0)
                dx, dz = edges[np.argmax(np.linalg.norm(edges, axis=1))] if len(edges) else (0., 0.)
                row.append(round(math.atan2(-dx, -dz), 3))
            # Unclassified supports in plazas include groups spaced every
            # 2-3 m, for example outside Central Station. They are not
            # evidence of a run of overhead utility wires.
            if key == "poles" and attrs.get("TYPE") != "UTILITY-POLE":
                continue
            if key == "trees":
                kind = attrs.get("SpeciesShort")
                if not kind:
                    continue
                if kind in ("Maple", "Cherry", "Sweetgum"):
                    species = 1
                elif kind in ("Honeylocust", "Ginkgo", "Linden"):
                    species = 2
                elif kind in ("Pine", "Spruce", "Fir", "Cedar"):
                    species = 3
                else:
                    species = 0
                row += [min(55, int(float(attrs.get("diameter") or 9))), species]
            if key == "lamps":
                description = attrs.get("Description") or ""
                if description.startswith("Ornamental") or description in ("Acorn", "1907"):
                    output["period"].append(row)
                    continue
            items.append(row)

    output["period"] = []
    points("StreetTrees", "trees")
    points("Hydrants", "hydrants")
    points("ParkBenches", "benches", True)
    points("BikeRacks", "racks")
    points("StreetLights", "lamps")
    points("Signals", "signals")
    points("SubwayHeadhouses", "subway", True)
    points("MeteredParkingSpaces", "parking", True)
    points("UtilityPoles", "poles")
    lines, kinds = typed("Fences", sources)
    fences, src = sh.get_parts(sh.simplify(lines, .3), return_index=True)
    output["fences"] = [
        [{"HEDGE": 1, "GUARDRAIL": 2}.get(kinds[i], 0), *np.round(sh.get_coordinates(line), 1).flatten().tolist()]
        for i, line in zip(src, fences) if line.length >= 2.5
    ]
    city = json.loads(city_path.read_bytes())
    archive = next((d / "MASSGIS_ROADS.zip" for d in sources if (d / "MASSGIS_ROADS.zip").exists()), None)
    if archive is None:
        raise FileNotFoundError("Missing MASSGIS_ROADS.zip. Provide a cache or pass --download.")
    output["ranges"] = address_ranges(sources, city)
    output["addressRanges"] = regional_ranges(city, archive)
    print({key: len(value) for key, value in output.items()})
    for area, ranges in {"Cambridge": output["ranges"], **output["addressRanges"]}.items():
        print(area, len(ranges), "streets,", sum(map(len, ranges.values())), "address ranges")
    return json.dumps(output, separators=(",", ":"), allow_nan=False).encode()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, action="append", required=True)
    parser.add_argument("--download", action="store_true", help="Fetch missing public GIS data")
    parser.add_argument("--output", type=Path, default=DIST)
    parser.add_argument("--city", type=Path, default=DIST / "city.json")
    parser.add_argument("--only", choices=["asphalt", "details"])
    args = parser.parse_args()
    if args.download:
        args.source[0].mkdir(parents=True, exist_ok=True)
        for name, suffix in LAYERS.items():
            filename = f"{name}.geojson"
            if any((d / filename).exists() for d in args.source):
                continue
            with urlopen(f"{SOURCE}/{suffix}.geojson", timeout=90) as response:
                payload = response.read()
            if json.loads(payload).get("type") != "FeatureCollection":
                raise ValueError(f"Invalid GIS response for {name}")
            (args.source[0] / filename).write_bytes(payload)
        if args.only != "asphalt" and not any((d / "MASSGIS_ROADS.zip").exists() for d in args.source):
            with urlopen(MASSGIS_URL, timeout=120) as response:
                (args.source[0] / "MASSGIS_ROADS.zip").write_bytes(response.read())
    args.output.mkdir(parents=True, exist_ok=True)
    if args.only != "details":
        data = pavement(args.source)
        (args.output / "asphalt.bin").write_bytes(gzip.compress(data, compresslevel=7, mtime=0))
    if args.only != "asphalt":
        data = fixtures(args.source, args.city)
        (args.output / "details.bin").write_bytes(gzip.compress(data, compresslevel=8, mtime=0))


if __name__ == "__main__":
    main()
