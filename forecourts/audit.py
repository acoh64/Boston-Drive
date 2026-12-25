"""Optional offline check of the station roster against a Massachusetts .osm.pbf."""
import json
from pathlib import Path
from subprocess import check_output
import sys

import osmium
from shapely.geometry import Point, Polygon


def center(obj):
    def xy(loc):
        return (loc.lon + 71.075) * 82290, (42.354 - loc.lat) * 111150

    if obj.is_node():
        return "n" + str(obj.id), Point(xy(obj.location))
    if obj.is_way() and not obj.is_closed():
        coords = [xy(n.location) for n in obj.nodes if n.location.valid()]
        if coords:
            return "w" + str(obj.id), Point(coords[len(coords) // 2])
    if obj.is_area():
        parts = []
        for ring in obj.outer_rings():
            outer = [xy(n.location) for n in ring]
            holes = [[xy(n.location) for n in hole] for hole in obj.inner_rings(ring)]
            parts.append(Polygon(outer, holes))
        if parts:
            prefix = "w" if obj.from_way() else "r"
            return prefix + str(obj.orig_id()), max(parts, key=lambda p: p.area).centroid
    return None


def audit(source):
    root = Path(__file__).resolve().parent.parent
    boundary = Polygon(json.loads((root / "dist/harbor.json").read_text())["driveArea"])
    record = "import {lots} from './forecourts/lots.js'; console.log(JSON.stringify(lots))"
    lots = json.loads(check_output(["node", "--input-type=module", "-e", record], cwd=root))
    expected = {lot["id"]: lot["pads"] for lot in lots}
    with osmium.io.Reader(source) as reader:
        print("Map timestamp", reader.header().get("osmosis_replication_timestamp"))
    fuel = ("amenity", "fuel")
    stream = (osmium.FileProcessor(source).with_locations("flex_mem")
              .with_areas(osmium.filter.TagFilter(fuel))
              .with_filter(osmium.filter.TagFilter(fuel)))
    mapped = {}
    for obj in stream:
        pair = center(obj)
        if pair and boundary.contains(pair[1]):
            mapped[pair[0]] = pair[1]
    missing = sorted(mapped.keys() - expected.keys())
    extra = sorted(expected.keys() - mapped.keys())
    if missing or extra:
        raise ValueError(f"Missing from game {missing}, absent in extract {extra}")
    offsets = {k: min(p.distance(Point(*pad[:2])) for pad in expected[k]) for k, p in mapped.items()}
    if max(offsets.values()) > 27:
        raise ValueError(f"Review station alignment {max(offsets, key=offsets.get)}")
    print(f"{len(mapped)} stations covered, largest source-to-roof offset {max(offsets.values()):.1f} m")


if __name__ == "__main__":
    audit(sys.argv[1])
