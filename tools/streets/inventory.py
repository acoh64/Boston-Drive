"""Collect public street fixtures in local metres. Only street furniture and traffic controls.

python inventory.py massachusetts-latest.osm.pbf working-directory
"""
import json
from pathlib import Path
import sys
import osmium as osm

dest = Path(sys.argv[2])
items = {}
def collect(k, x, z):
    items.setdefault(k, []).append([round(x, 2), round(z, 2)])

def project(lon, lat):
    return (lon + 71.075) * 82290, (42.354 - lat) * 111150

keep = {
    'amenity': {'post_box': 'mail', 'waste_basket': 'bins', 'drinking_water': 'drink',
                'bicycle_parking': 'rack', 'vending_machine': 'news',
                'bicycle_repair_station': 'pump', 'bench': 'bench', 'recycling': 'recycle'},
    'highway': {'stop': 'stop', 'give_way': 'yield', 'street_lamp': 'lamp'},
    'emergency': {'fire_hydrant': 'hydrant', 'fire_alarm_box': 'alarm'},
    'power': {'pole': 'utility'},
    'man_made': {'utility_pole': 'utility', 'street_cabinet': 'cabinet'},
}
nodes = osm.FileProcessor(sys.argv[1], osm.osm.NODE)
for item in nodes.with_filter(osm.filter.KeyFilter(*keep)):
    loc = item.location
    if not loc.valid() or not (42.316 < loc.lat < 42.425 and -71.168 < loc.lon < -71.001):
        continue
    p = project(loc.lon, loc.lat)
    t = item.tags
    if t.get('highway') == 'traffic_signals' and t.get('traffic_signals') in (None, 'signal', 'traffic_lights'):
        collect('signal', *p)
    elif t.get('highway') == 'crossing' and t.get('crossing') == 'traffic_signals':
        collect('crosswalk', *p)
    if t.get('access') in ('private', 'no') or t.get('indoor') == 'yes':
        continue
    for k, table in keep.items():
        key = table.get(t.get(k))
        if not key or key == 'hydrant' and t.get('fire_hydrant:type') in ('pipe', 'wall'):
            continue
        if key == 'recycle' and t.get('recycling_type') != 'container':
            continue
        if key == 'news' and t.get('vending') not in ('newspapers', 'newspaper'):
            continue
        if key == 'rack' and (t.get('bicycle_parking') in ('building', 'lockers', 'shed') or t.get('covered') == 'yes'):
            continue
        collect(key, *p)

for filename, key in [('boston12', 'traffic'), ('meters', 'meter')]:
    source = json.loads((dest / filename).read_text())
    for feature in source['features']:
        geo = feature.get('geometry')
        if not geo or key == 'meter' and feature['properties'].get('meter_state') != 'ACTIVE':
            continue
        collect(key, *project(*geo['coordinates'][:2]))
print({k:len(v) for k,v in items.items()})
(dest / 'fixtures.json').write_text(json.dumps(items, separators=(',', ':')))
