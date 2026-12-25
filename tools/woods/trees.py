"""Export nearby OpenStreetMap tree points and species tags in game metres."""
from pathlib import Path
import json
import csv
import sys
import osmium as osm

path = Path(sys.argv[2])
points = []
for node in osm.FileProcessor(sys.argv[1], osm.osm.NODE).with_filter(osm.filter.TagFilter(("natural", "tree"))):
    site = node.location
    if not site.valid() or not (42.316 < site.lat < 42.425 and -71.168 < site.lon < -71.001):
        continue
    x = round((site.lon + 71.075) * 82290, 2)
    z = round((42.354 - site.lat) * 111150, 2)
    name = node.tags.get("genus") or node.tags.get("species") or node.tags.get("leaf_type") or ""
    points.append([x, z, name, node.tags.get("diameter", "")])

path.joinpath("natural.json").write_text(json.dumps(points))
print(len(points), "mapped trees")

# The public Somerville snapshot includes stumps, vacant wells and
# site management fields. Keep just the four relevant measurements.
audit = []
with path.joinpath("2018-somerville-trees.csv").open(encoding="utf-8-sig", newline="") as stream:
    for row in csv.DictReader(stream):
        genus = row["Species"].split("(")[-1].split(" ")[0].rstrip(")")
        size = float(row["DBH"] or 0)
        if genus.lower() in ["stump", "vacant", "do", "unknown"] or not size:
            continue
        x = round((float(row["Longitude"]) + 71.075) * 82290, 2)
        z = round((42.354 - float(row["Latitude"])) * 111150, 2)
        audit.append([x, z, genus, size, row["Park Name"] != "N/A"])

path.joinpath("somTrees.json").write_text(json.dumps(audit))
print(len(audit), "Somerville records")


# Masks for sports fields, hardscapes, aviation land and denser stands.
land = []
for way in osm.FileProcessor(sys.argv[1], osm.osm.NODE | osm.osm.WAY).with_locations("flex_mem").with_filter(
        osm.filter.KeyFilter("leisure", "aeroway", "natural", "landuse", "amenity", "highway", "railway")):
    if not way.is_way() or len(way.nodes) < 4 or not way.is_closed():
        continue
    k = way.tags
    kinds = {
        "field": k.get("leisure") in ["pitch", "swimming_pool", "playground", "bleachers", "outdoor_seating", "track"],
        "hard": k.get("aeroway") in ["runway", "helipad", "taxiway", "apron", "aerodrome"] or
            k.get("landuse") in ["construction", "railway"] or k.get("amenity") == "parking" or
            k.get("highway") == "pedestrian" or k.get("railway") == "platform",
        "wood": k.get("natural") in ["wood", "scrub"] or k.get("landuse") == "forest",
    }
    kind = next((t for t, v in kinds.items() if v), None)
    if not kind:
        continue
    p = way.nodes[0].location
    if not p.valid() or not (42.31 < p.lat < 42.436 and -71.175 < p.lon < -70.99):
        continue
    ring = [[round((n.location.lon + 71.075) * 82290, 2),
             round((42.354 - n.location.lat) * 111150, 2)] for n in way.nodes if n.location.valid()]
    if len(ring) > 3:
        land.append([kind, ring[:-1]])
path.joinpath("habitat.json").write_text(json.dumps(land))
print(len(land), "land use boundaries")
