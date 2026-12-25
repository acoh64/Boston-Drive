"""Read OpenStreetMap Bluebikes station nodes and ways in Boston Drive metres.

Usage: python extract.py massachusetts-latest.osm.pbf > survey.json
© OpenStreetMap contributors, https://opendatacommons.org/licenses/odbl/1-0/
"""
import json
import re
import sys

import osmium as osm


def point(p):
    return (p.lon + 71.075) * 82290, (42.354 - p.lat) * 111150


def center(i):
    if i.is_node():
        return point(i.location)
    ring = [point(n.location) for n in i.nodes if n.location.valid()]
    if not ring:
        return None
    xs, zs = zip(*ring)
    return (min(xs) + max(xs)) / 2, (min(zs) + max(zs)) / 2


def label(t):
    name = t.get('branch') or t.get('description') or t.get('name', '')
    return re.sub(r'^blue\s*bikes?\b[: –—-]*', '', name, flags=re.I).strip()


members = set()
for r in osm.FileProcessor(sys.argv[1], osm.osm.RELATION).with_filter(osm.filter.IdFilter([4013559])):
    members.update(f'{m.type}{m.ref}' for m in r.members if m.type in ('n', 'w'))

stations = []
source = osm.FileProcessor(sys.argv[1], osm.osm.NODE | osm.osm.WAY).with_locations('flex_mem')
for item in source.with_filter(osm.filter.TagFilter(('amenity', 'bicycle_rental'))):
    t = item.tags
    key = item.type_str() + str(item.id)
    network = (t.get('network') or t.get('brand') or t.get('operator', '')).replace(' ', '').casefold()
    if network not in ('bluebikes', 'bluebikesstation') and key not in members:
        continue
    pos = center(item)
    if not pos or abs(pos[0]) > 12000 or abs(pos[1]) > 12000:
        continue
    capacity = t.get('capacity', '')
    stations.append([key, *[round(v, 2) for v in pos], int(capacity) if capacity.isdecimal() else 0, label(t)])

json.dump(stations, sys.stdout, ensure_ascii=False)
