"""Build anonymous block divisions from an OpenStreetMap region extract.

python lots.py massachusetts-latest.osm.pbf work-directory
"""
import json
import sys
from pathlib import Path

import osmium as osm


def in_map(p):
    return p.valid() and 42.316 < p.lat < 42.425 and -71.168 < p.lon < -71.001


def map_point(p):
    return [round((p.lon + 71.075) * 82290, 2), round((42.354 - p.lat) * 111150, 2)]


def collect(src, tmp):
    stream = osm.FileProcessor(src, osm.osm.NODE | osm.osm.WAY)
    stream = stream.with_locations('flex_mem').with_filter(osm.filter.KeyFilter('building', 'entrance'))
    lots, openings = [], []
    for feature in stream:
        tag = feature.tags
        if feature.is_node():
            if tag.get('entrance') in ('main', 'home', 'entrance', 'yes', 'staircase', 'shop'):
                if in_map(feature.location) and tag.get('indoor') != 'yes':
                    openings.append(map_point(feature.location))
            continue
        if not feature.is_closed() or len(feature.nodes) < 4 or not in_map(feature.nodes[0].location):
            continue
        street = tag.get('addr:street')
        shape = tag.get('building')
        if street and shape and shape not in ('roof', 'garages', 'garage', 'shed', 'service'):
            p = [map_point(k.location) for k in feature.nodes if k.location.valid()]
            if len(p) > 3:
                # No house number, business name, unit, resident, identifier, etc.
                lots.append([street, p])
    print(len(lots), 'addressed outlines,', len(openings), 'mapped entrances')
    (tmp / 'lots.json').write_text(json.dumps([lots, openings], separators=(',', ':')))


if __name__ == '__main__':
    collect(sys.argv[1], Path(sys.argv[2]))
