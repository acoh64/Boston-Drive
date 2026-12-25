"""Place exterior details against the game's measured wall and lot coordinates.
Requires the public GIS project layers documented in houses/README.md.
"""
import json
import math
import re
from collections import Counter, defaultdict
from pathlib import Path
import sys
import numpy as np
import shapely as sh

tmp, cam_dir, profile_file = map(Path, sys.argv[1:4])


def read(p):
    return json.loads(p.read_bytes())


def save(name, data):
    (tmp / name).write_text(json.dumps(data, separators=(',', ':'), allow_nan=False))


def area(layer):
    pieces = read(cam_dir / (layer + '.geojson'))['features']
    items = sh.from_geojson([json.dumps(o['geometry']) for o in pieces])
    geom = sh.transform(items, lambda v: (v - [-71.075, 42.354]) * [82290., -111150.])
    return geom, [o['properties'] for o in pieces]


def street(s):
    # Match the name stem between OSM and the Cambridge database.
    return re.sub(r"[^a-z0-9]", "", s.lower().strip().rsplit(" ", 1)[0]) if s else ""


def window(sets, cost):
    order = np.lexsort((cost, sets))
    hit = sets[order]
    return order[np.r_[True, hit[1:] != hit[:-1]]] if len(hit) else []


def pair(i, x, z):
    a = (x - X[i]) * U[i] + (z - Z[i]) * V[i]
    d = (z - Z[i]) * U[i] - (x - X[i]) * V[i]
    return a, d


def project(points, wall):
    return (X[wall] + U[wall] * points, Z[wall] + V[wall] * points)


def add_point(points, kind, names=None):
    # Addresses sometimes represent open space, call boxes, etc. Reject
    # points without a plausible public-facing surface close to the mark.
    j, i = fronts.query(points, predicate="dwithin", distance=3.75)
    a, d = pair(i, sh.get_x(points[j]), sh.get_y(points[j]))
    span = np.minimum(a, W[i] - a)
    cost = np.abs(d) + np.maximum(0, .81 - span) * 1.22
    cost += .278 * ((Flags[i] & 2) == 0)
    if names is not None:
        cost += .88 * (names[j] != Names[i])
    good = (span > -.39) & (W[i] > 1.68) & (cost < 3.78)
    i, j, a, d, cost = [v[good] for v in (i, j, a, d, cost)]
    used = window(j, cost)
    for k in used:
        points_by_wall[int(i[k])].append([round(float(a[k]), 2), kind, round(float(d[k]), 2)])
    print(kind, len(used), 'entrance matches against', len(points), 'marks', flush=True)


def divisions(source):
    # A single municipal mesh can cover an entire block of attached
    # townhouses. Recover their individual frontages by intersecting
    # the open wall with smaller outlines facing the same street.
    index = np.array([street(q[0]) for q in source])
    polygons = sh.polygons(sh.linearrings(
        [p for _, path in source for p in path],
        indices=np.repeat(np.arange(len(source)), [len(q[1]) for q in source])))
    polygons = sh.make_valid(polygons)
    j, i = fronts.query(polygons, predicate='dwithin', distance=1.12)
    mask = (index[j] == Names[i]) & (W[i] >= 2.2)
    j, i = j[mask], i[mask]
    best = np.zeros(len(i))
    left = np.zeros(len(i))
    right = np.zeros(len(i))
    for d in (-.28, -.97, -1.86, .37):
        a = np.stack([X[i] - V[i] * d, Z[i] + U[i] * d], axis=-1)
        b = a + np.stack([U[i], V[i]], axis=-1) * W[i, None]
        clipped = sh.intersection(sh.linestrings(np.stack([a, b], axis=1)), polygons[j])
        length = sh.length(clipped)
        lo = (length > 1.74) & (length > best + .21)
        selected = np.flatnonzero(lo)
        if not len(selected):
            continue
        v, ids = sh.get_coordinates(clipped[selected], return_index=True)
        along, _ = pair(i[selected[ids]], v[:, 0], v[:, 1])
        start = np.r_[0, np.flatnonzero(ids[1:] != ids[:-1]) + 1]
        l = np.minimum.reduceat(along, start)
        r = np.maximum.reduceat(along, start)
        take = (r - l) < length[selected] + .452
        res = selected[take]
        best[res], left[res], right[res] = length[res], l[take], r[take]
    # Prefer the broadest of several fragments from the same lot. An
    # adjacent return or the far face of a bay is not another house.
    score = best + np.minimum(best, 4.8) * .45 + (Flags[i] & 2) * .226
    good = window(j, -score)
    for k in good:
        if best[k] > 2.132:
            lots_by_wall[int(i[k])].append([round(float(left[k]), 2), round(float(right[k]), 2)])
    print(sum(map(len, lots_by_wall.values())), 'addressed frontage intervals', flush=True)


def planes(layer, family):
    # Use the municipal footprints for the lateral extent and projection.
    # Keep only nearly wall-aligned, rectangular stairs, porches and decks.
    items, attrs = area(layer)
    idx = (sh.area(items) > .39) & (sh.area(items) < 94)
    shapes = items[idx]
    j, i = fronts.query(shapes, predicate='dwithin', distance=4.91 if family == 2 else 1.24)
    v, ids = sh.get_coordinates(shapes[j], return_index=True)
    a, d = pair(i[ids], v[:, 0], v[:, 1])
    start = np.r_[0, np.flatnonzero(ids[1:] != ids[:-1]) + 1]
    l = np.minimum.reduceat(a, start)
    r = np.maximum.reduceat(a, start)
    near = np.minimum.reduceat(d, start)
    far = np.maximum.reduceat(d, start)
    w, depth = r - l, far - near
    mid = (l + r) * .5
    ext = np.maximum(0, -l) + np.maximum(0, r - W[i])
    ratio = sh.area(shapes[j]) / np.maximum(.05, w * depth)
    mask = ((depth < 5.29) & (depth > .235) & (far > .373) & (far < 8.11) &
            (near > -.884) & (near < (4.8 if family == 2 else .843)) &
            (w > .765) & (w < (7.4 if family == 2 else 18.96)) &
            (ratio > .731) & (mid > -.73) & (mid < W[i] + .73) &
            (ext < .45 * w + .54))
    score = abs(near) + 1.14 * ext + (1 - ratio) * 4.26
    candidates = np.flatnonzero(mask)
    used = candidates[window(j[mask], score[mask])]
    orig = np.flatnonzero(idx)
    for k in used:
        h = (attrs[orig[j[k]]].get('TOP_GL') or 0) * .3048
        point = [family] + [round(float(t), 2) for t in [l[k], r[k], near[k], far[k], h]]
        detail_by_wall[int(i[k])].append(point)
    print(layer, len(used), 'usable footprints of', len(items), flush=True)


def profile(record):
    _, zone, material, _, year, style = record
    label = (style or '').upper()
    if 'DECKER' in label or 'THREE FAM' in label:
        k = 1
    elif re.search('ROW|TOWNH|SEMI[- ]DET', label):
        k = 2
    elif 'VICTORIAN' in label:
        k = 3
    elif 'COLONIAL' in label or 'CAPE' in label:
        k = 4
    elif 'FAM' in label or 'DUPLEX' in label:
        k = 5
    elif 'APT' in label or 'APARTMENT' in label or 'RISE' in label:
        k = 6
    elif zone in ('school', 'college', 'university', 'hospital'):
        k = 7
    elif zone in ('retail', 'commercial', 'industrial') or re.search('OFFICE|STORE|W/RES', label):
        k = 8
    elif zone == 'residential' or 'CONVENTIONAL' in label:
        k = 9
    else:
        k = 0
    return [k, int(year or 0), material]


if __name__ == '__main__':
    walls = read(tmp / 'walls.json')
    rows = read(tmp / 'rows.json')
    profiles = read(profile_file)
    Names = np.array([street(r[14]) for r in walls])
    Flags = np.array([r[3] for r in walls])
    X, Z, U, V, W = np.array([r[4:9] for r in walls]).T
    edges = sh.linestrings(np.stack([np.stack((X, Z), -1), np.stack(project(W, slice(None)), -1)], 1))
    fronts = sh.STRtree(edges)
    points_by_wall = defaultdict(list)
    lots_by_wall = defaultdict(list)
    detail_by_wall = defaultdict(list)
    lots, marks = read(tmp / 'lots.json')
    print('working inventory', len(edges), flush=True)
    items, addr = area('AddressPoints')
    add_point(items, 1, np.array([street(r.get('StName')) for r in addr]))
    add_point(sh.points(marks), 2)
    divisions(lots)
    for code, name in enumerate(['Porches', 'Decks', 'Stairs']):
        planes(name, code)
    indices = sorted(set(points_by_wall) | set(lots_by_wall) | set(detail_by_wall))
    save('matches.json', [[i, points_by_wall[i], sorted(lots_by_wall[i]), detail_by_wall[i]] for i in indices])
    save('profiles.json', {r[0]: profile(profiles[r[1]]) for r in rows})
