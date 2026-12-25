"""Rebuild Orange and Blue running alignments and station entrances.

Run with a Massachusetts OSM PBF snapshot and MBTA GTFS ZIP, in that
order. Requires pyosmium, shapely, scipy and numpy. Recheck stationing,
grade and approach coordinates before adopting a different snapshot.
"""
import csv
import io
import json
import sys
import zipfile
from collections import defaultdict
from pathlib import Path

import numpy as np
import osmium as osm
from scipy.ndimage import gaussian_filter1d
from shapely.geometry import Point, LineString

OUTPUT = Path(__file__).resolve().parents[2] / "rapid" / "lines"
ROUTES = {
    "orange": (1600276, 7874311, 4800, 13740,
               "astao sull ccmnl north haecl state dwnxg chncl tumnl bbsta masta rugg"),
    "blue": (4086916, 1600269, 5610, 9650, "aport mvbcl aqucl state gover bomnl"),
}


def point(lon, lat, places=3):
    return (round((float(lon) + 71.075) * 82290, places),
            round((42.354 - float(lat)) * 111150, places))


def collect(source):
    desired = {i for a, b, *_ in ROUTES.values() for i in (a, b)}
    relations = {}
    for r in osm.FileProcessor(source, osm.osm.RELATION):
        if r.id in desired:
            relations[r.id] = [(m.type, m.role, m.ref) for m in r.members]
    mids = {i for row in relations.values() for kind, role, i in row
            if kind == 'w' and not role}
    ways = {w.id: [n.ref for n in w.nodes]
            for w in osm.FileProcessor(source, osm.osm.WAY) if w.id in mids}
    nids = {i for row in ways.values() for i in row}
    nids.update(i for row in relations.values() for kind, role, i in row if kind == 'n')
    nodes = {n.id: point(n.location.lon, n.location.lat)
             for n in osm.FileProcessor(source, osm.osm.NODE) if n.id in nids}
    return relations, ways, nodes


def tracks(data, rid):
    relations, ways, nodes = data
    row = relations[rid]
    first = Point(nodes[next(i for kind, _, i in row if kind == 'n')])
    trace = []
    for kind, role, way in row:
        if kind != 'w' or role:
            continue
        pts = ways[way]
        if not trace:
            if first.distance(Point(nodes[pts[-1]])) < first.distance(Point(nodes[pts[0]])):
                pts = pts[::-1]
        elif trace[-1] == pts[-1]:
            pts = pts[::-1]
        elif trace[-1] != pts[0]:
            raise ValueError(f"Gap in running rail at OSM way {way}")
        trace.extend(pts)
    return LineString([nodes[n] for n in trace])


def sample(path, d):
    return np.array(path.interpolate(max(0, min(d, path.length))).coords[0])


# Give platform tangents a longer smoothing length. Least-squares
# regularisation uses metres, with light restraint elsewhere so that
# redistributing curvature does not erase the tight downtown turns.
PLATFORMS = {
    "orange": [(260, 400), (1193, 1334), (2549, 2690), (3847, 3989),
               (4261, 4403), (4620, 4762), (4842, 4984), (5013, 5256),
               (5435, 5648), (5832, 5974), (6789, 6931), (7862, 8004),
               (8563, 8705)],
    "blue": [(337, 448), (1396, 1508), (2882, 2995), (3274, 3386),
             (3598, 3710), (3831, 3943)],
}


def fair(name, line):
    from scipy.sparse import diags, eye
    from scipy.sparse.linalg import spsolve
    ds = np.linspace(0, line.length, int(line.length / 2) + 1)
    xy = np.asarray([line.interpolate(d).coords[0] for d in ds])
    n = len(xy)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(xy, axis=0), axis=1))]
    h = d[-1] / (n - 1)
    smooth = np.full(n, 15.0)
    for a, b in PLATFORMS[name]:
        edge = np.maximum(a - d, d - b)
        t = np.clip((edge - 5) / 27, 0, 1)
        top = 37
        smooth = np.maximum(smooth, 15 + (top - 15) * (1 - t*t*(3-2*t)))
    m = diags([1., -2., 1.], [0, 1, 2], shape=(n-2, n))
    curve = diags((smooth[1:-1] / h)**2) @ m
    result = spsolve((eye(n) + curve.T @ curve).tocsc(), xy)
    return LineString(result)


def midpoints(name, data, forward, reverse, start, end):
    a = tracks(data, forward)
    b = LineString(list(tracks(data, reverse).coords)[::-1])
    mid = []
    for d in np.arange(start - 30, end + 32, 2):
        p = sample(a, d)
        u = b.project(Point(p))
        q = sample(b, u)
        if u >= b.length - .01:
            axis = sample(b, u) - sample(b, u - 1)
            q = q + axis * ((p - q) @ axis)
        mid.append((p + q) / 2)
    # Keep turn geometry but suppress sub-truck-length OSM kinks.
    curve = LineString(gaussian_filter1d(np.array(mid), 4.3, axis=0)[15:-15])
    path = fair(name, curve).simplify(.009)
    return [(round(x, 3), round(z, 3)) for x, z in path.coords]


def exported(name, values, width):
    parts = [json.dumps(r, separators=(',', ':')) for r in values]
    body = ''.join(' ' + ','.join(parts[i:i+width]) + ',\n'
                   for i in range(0, len(parts), width))
    return 'export const ' + name + '=[\n' + body + ']\n'


def gates(z):
    def rows(name):
        stream = io.TextIOWrapper(z.open(name + '.txt'), 'utf-8-sig')
        return csv.DictReader(stream)
    stops = {r['stop_id']: r for r in rows('stops')}
    links, trips = defaultdict(set), {}
    services = defaultdict(set)
    for r in rows('pathways'):
        a, b = r['from_stop_id'], r['to_stop_id']
        links[a].add(b)
        if r['is_bidirectional'] == '1':
            links[b].add(a)
    for r in rows('trips'):
        key = r['route_id'].lower()
        if key in ROUTES and r['trip_id'].startswith('canonical'):
            trips[r['trip_id']] = (key, r['direction_id'])
    for r in rows('stop_times'):
        if r['trip_id'] in trips:
            services[trips[r['trip_id']]].add(r['stop_id'])
    for name, (*_, targets) in ROUTES.items():
        entries = []
        for sta in targets.split():
            for code, stop in stops.items():
                if stop['location_type'] != '2' or stop['parent_station'] != 'place-' + sta:
                    continue
                seen = {code}
                queue = [code]
                for u in queue:
                    for v in links[u] - seen:
                        seen.add(v)
                        queue.append(v)
                first = bool(seen & services[name, '0'])
                other = bool(seen & services[name, '1'])
                access = 0 if first and other else 1 if first else -1 if other else 2
                label = code.split('-')[-1] if code.startswith('door-') else code
                entries.append([sta, label, *point(stop['stop_lon'], stop['stop_lat'], 2), access])
        yield exported(name+'Gates', entries, 1)


def main(pbf, gtfs):
    data = collect(pbf)
    result = '// Smoothed midpoints of the two OSM running tracks in Boston Drive metres.\n'
    result += '// © OpenStreetMap contributors · ODbL 1.0. See rapid/README.md.\n'
    for name, (a, b, start, end, _) in ROUTES.items():
        result += exported(name+'Survey', midpoints(name, data, a, b, start, end), 6)
    (OUTPUT / 'survey.js').write_text(result)
    with zipfile.ZipFile(gtfs) as z:
        result = '// MBTA GTFS street doors. 0 both, 1 Forest Hills/Bowdoin, -1 Oak Grove/Wonderland, 2 exit only.\n'
        (OUTPUT / 'doors.js').write_text(result + ''.join(gates(z)))


if __name__ == '__main__':
    main(*sys.argv[1:])
