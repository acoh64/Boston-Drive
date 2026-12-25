"""Read public OSM bus lines and platforms. No driver or rider data.

python extract.py massachusetts-latest.osm.pbf > /tmp/transit.json
node services.js /tmp/transit.json
"""
import json
import math
import sys
import osmium as osm

def project(loc):
    return [round((loc.lon + 71.075)*82290, 2), round((42.354-loc.lat)*111150, 2)]

def inside(loc):
    return loc.valid() and 42.306 < loc.lat < 42.44 and -71.186 < loc.lon < -71.000

lines, stops, roads = [], {}, {}
for r in osm.FileProcessor(sys.argv[1], osm.osm.RELATION).with_filter(osm.filter.TagFilter(('route', 'bus'))):
    tags = dict(r.tags)
    if 'MBTA' not in str(tags) or 'ref' not in tags:
        continue
    platforms, ways = [], []
    for m in r.members:
        if m.type == 'w' and 'platform' not in m.role and 'stop' not in m.role:
            ways.append(m.ref)
            roads[m.ref] = None
        elif m.type == 'n' and ('platform' in m.role or 'stop' in m.role):
            platforms.append(m.ref)
            stops[m.ref] = None
    if ways and platforms:
        lines.append((r.id, tags, ways, platforms))

part = osm.FileProcessor(sys.argv[1], osm.osm.NODE | osm.osm.WAY).with_locations('flex_mem')
for i in part.with_filter(osm.filter.IdFilter(list(stops)+list(roads))):
    if i.is_node() and i.id in stops and inside(i.location):
        t = i.tags
        stops[i.id] = [i.id, t.get('name', ''), *project(i.location), t.get('shelter')=='yes', t.get('bench')=='yes']
    if i.is_way() and i.id in roads and any(inside(n.location) for n in i.nodes):
        roads[i.id] = [project(k.location) for k in i.nodes if k.location.valid()]

def stitch(order):
    # Route relations order their members, but a street can be traversed
    # in either direction. Use its connected end, breaking at actual gaps.
    paths = []
    for j, ref in enumerate(order):
        way = roads.get(ref)
        if not way or len(way)<2:
            continue
        path = paths[-1] if paths else []
        if not path or min(math.dist(path[-1], k) for k in (way[0],way[-1])) > 8:
            following = j+1 < len(order) and roads.get(order[j+1])
            if following and way[0] in (following[0],following[-1]) and way[-1] not in following:
                way = way[::-1]
            paths.append(way.copy())
        else:
            if math.dist(path[-1], way[-1]) < math.dist(path[-1],way[0]):
                way = way[::-1]
            path.extend(way[1:] if path[-1] == way[0] else way)
    return [p for p in paths if len(p)>1]

output = []
for rel, tags, ways, platforms in lines:
    points = [stops[k] for k in platforms if stops.get(k) and stops[k][1]]
    if len(points)<2 or 'to' not in tags:
        continue
    for path in stitch(ways):
        if len(path)>2:
            output.append(dict(id=rel,name=tags.get('name',''),ref=tags['ref'],dest=tags['to'],path=path,stops=points))
json.dump(output, sys.stdout, separators=(',',':'),ensure_ascii=False)
