"""Extract visible street treatments, bicycle lanes and rights of way.

python source.py massachusetts-latest.osm.pbf work-directory
"""
import json
import sys
from pathlib import Path
import osmium as osm
from collections import Counter


def point(x, y):
    return [round((x + 71.075) * 82290, 2), round((42.354 - y) * 111150, 2)]


def roads(src):
    stream = osm.FileProcessor(src, osm.osm.NODE | osm.osm.WAY)
    stream = stream.with_locations('flex_mem').with_filter(osm.filter.KeyFilter('highway'))
    for w in stream:
        if not w.is_way() or len(w.nodes) < 2:
            continue
        a = w.nodes[0].location
        if not a.valid() or not 42.316 < a.lat < 42.425 or not -71.168 < a.lon < -71.001:
            continue
        t = w.tags
        if t['highway'] not in ('primary', 'secondary', 'tertiary', 'unclassified', 'motorway',
                                'residential', 'trunk', 'cycleway', 'service', 'living_street',
                                'primary_link', 'secondary_link', 'tertiary_link', 'trunk_link', 'motorway_link'):
            continue
        tag = {k: v for k, v in t if k.startswith(('cycleway', 'parking:', 'busway', 'bicycle:'))
               or k in ('name', 'highway', 'lanes', 'oneway', 'surface', 'surface:date', 'smoothness',
                        'width', 'bridge', 'tunnel', 'layer', 'bus:lanes', 'sidewalk', 'lanes:forward')}
        if not any(k in tag for k in ['name', 'surface']) and t['highway'] != 'cycleway':
            continue
        p = [point(k.lon, k.lat) for k in w.nodes if k.location.valid()]
        if len(p) > 1:
            yield [tag, p]


def cambridge(tmp):
    src = json.loads((tmp / 'bicycles.geojson').read_bytes())
    for f in src['features']:
        p = f['properties']
        code = p.get('ExistingFacility')
        if not code or int(code) in (500, 700):
            continue
        geo = f['geometry']
        lines = geo['coordinates']
        if geo['type'] == 'LineString':
            lines = [lines]
        for line in lines:
            yield [{'name': p.get('STREET'), 'type': int(code), 'year': int(p.get('YearAdded') or 0)},
                   [point(x, y) for x, y, *_ in line]]


if __name__ == '__main__':
    folder = Path(sys.argv[2])
    road, bike = list(roads(sys.argv[1])), list(cambridge(folder))
    print('Highway sections', len(road), 'existing city paths', len(bike))
    print(Counter(k for t, _ in road for k in t if k.startswith('cycleway')).most_common(22))
    print(Counter(t['type'] for t, _ in bike))
    (folder / 'sources.json').write_text(json.dumps([road, bike], separators=(',', ':')))
