"""Fit masonry and drainage to the driving surface, offline.

Usage: node tools/streets/outlines.js /tmp/street-map
       python tools/streets/curbs.py /tmp/street-map
"""
import gzip
import json
import sys
from pathlib import Path
from collections import Counter
import numpy as np
import shapely as sh

folder = Path(sys.argv[1])
layout = json.loads((folder/'outlines.json').read_text())
city = sh.make_valid(sh.Polygon(layout['city']))
limit = sh.buffer(sh.make_valid(sh.Polygon(layout['limit'])), 8)
sh.prepare(limit)
sh.prepare(city)

def pavement():
    paths = np.asarray(layout['lines'])
    nodes = np.asarray(layout['nodes'])
    pts = sh.points(nodes[:, :2])
    lines = sh.linestrings(paths[:, :4].reshape(-1, 2, 2))
    disks = sh.buffer(pts, nodes[:, 2], quad_segs=3)
    # Work on the same four vertices as the rendered surface. Boston
    # curb pairs may shift sideways or form a tapered trapezoid.
    p, q = paths[:, :2], paths[:, 2:4]
    side = paths[:, 7:9][:, ::-1] * [-1., 1.]
    u = side * paths[:, 4:5]
    v = side * paths[:, 6:7]
    strips = sh.polygons(np.stack((p-u, p+u, q+v, q-v), axis=1))
    # A 12-gon at each junction and four sides per span, including
    # service cuts and ramps. Join small breaks around apron ends.
    area = sh.union_all(np.concatenate((strips, disks)), grid_size=.008)
    area = sh.buffer(sh.buffer(area, .218, quad_segs=2), -.216, quad_segs=2)
    area = sh.make_valid(sh.simplify(area, .078))
    print('Road area', sh.area(area), 'm², perimeter', sh.length(area), 'm', flush=True)
    return sh.orient_polygons(area, exterior_cw=True), paths, lines


def survey(keys):
    feed = []
    for k in keys:
        feed.extend(json.loads((folder/k).read_bytes())['features'])
    feed = [e for e in feed if e['geometry']]
    geom = sh.from_geojson([json.dumps(e['geometry']) for e in feed], on_invalid='ignore')
    def city_grid(lon, lat):
        return (lon + 71.075) * 82290, (42.354 - lat) * 111150
    geom = sh.transform(geom, city_grid, interleaved=False)
    return geom, [e['properties'] for e in feed]


def pieces(geom):
    geom = sh.get_parts(geom)
    xy, ids = sh.get_coordinates(geom, return_index=True)
    use = ids[:-1] == ids[1:]
    return np.stack((xy[:-1][use], xy[1:][use]), axis=1), ids[:-1][use]


def directions(q):
    delta = q[:, 1] - q[:, 0]
    size = np.linalg.norm(delta, axis=-1)
    tangent = delta / np.maximum(size[:, None], 1.e-5)
    normal = tangent[:, ::-1] * np.array([-1., 1.])
    return tangent, normal, size


def road_materials():
    flags, attrs = survey(['walks0','walks4000','walks7400','walks11400'])
    colors = {'BR': 2, 'CB': 3, 'BC': 4, 'GB': 5, 'BL': 5}
    kind = np.array([colors.get(e['material'], 1) for e in attrs], dtype=int)
    # The inventory varies in date. Use the nearest edge to choose materials,
    # not to place an obstruction on a newer or wider rendered road.
    grid = sh.STRtree(flags)
    lanes, _ = survey(['edges0','edges7600','edges15200','edges22800'])
    pairs, _ = pieces(sh.simplify(lanes, .108))
    curb = sh.STRtree(sh.linestrings(pairs))
    return grid, kind, curb


def strips(area, paths, lines, report=False):
    # Long runs need samples near changes of material and very short ones
    # need a common mitre. Preserve the union orientation, asphalt on left.
    rings = sh.get_rings(sh.get_parts(area))
    rings = rings[sh.length(rings) > 6.3]
    edges, rid = pieces(sh.segmentize(rings, 30.))
    tangent, normal, size = directions(edges)
    grid = sh.STRtree(lines)
    center = np.mean(edges, axis=1)
    sample = sh.points(center - normal * .728)
    # On a street with a wide mouth, compare edge clearance, not just
    # proximity to the centre line of the narrow intersecting street.
    i, j = grid.query(sample, predicate='dwithin', distance=14.)
    dist = sh.distance(lines[j], sh.points(center[i]))
    f = sh.line_locate_point(lines[j], sh.points(center[i]), normalized=True)
    score = np.abs(dist - paths[j, 4]*(1-f) - paths[j, 6]*f)
    sid = np.full(len(center), -1, dtype=int)
    order = np.argsort(-score)
    sid[i[order]] = j[order]
    part = paths[sid, 5].astype(int)
    ok = (part > 0) & (sid >= 0) & sh.contains_xy(limit, *center.T) & (size > .035)
    ok &= ~sh.contains_xy(city, *center.T)
    walk, material, official = road_materials()
    xy = sh.points(center)
    nearest, d = official.query_nearest(xy, max_distance=6.1, all_matches=False, return_distance=True)
    offset = np.full(len(xy), 99.)
    offset[nearest[0]] = d
    # Traffic-facing curb faces outside Cambridge. If the curb runs over
    # grass, trim to the lip of the paving. Supplement survey gaps with the
    # common surfaced sidewalk of the neighborhood.
    guess = sh.points(center + normal * 1.182)
    nearest, sep = walk.query_nearest(guess, max_distance=3.226, all_matches=False, return_distance=True)
    kinds = np.ones(len(center), dtype=int)
    kinds[nearest[0]] = material[nearest[1]]
    kinds[part == 3] = 2
    if report:
        keep = offset[ok & (part != 2)]
        print('Survey vs rendered road distance', np.percentile(keep[keep<6.], [5, 25, 50, 75, 90, 95]).round(3))
    print('City edges', len(edges), 'retained', int(ok.sum()), round(size[ok].sum()*.001, 2),
          'km by surface', Counter(kinds[ok]), 'with curb survey', int((ok & (offset < 4.)).sum()), flush=True)
    # Shorten the outer edge where the next road would cut a sidewalk,
    # notably on the small islands around Harvard and in the North End.
    width = np.where(part == 2, 2.08, np.where(part == 3, 2.323, 2.441))
    sh.prepare(area)
    for r in [2.46, 1.87, 1.23, .82, .33]:
        close = sh.contains_xy(area, *(center+normal*r).T)
        width[close] = r-.24
    return edges, rid, ok, kinds, width


def cambridge():
    curves, properties = survey(['Curbs.geojson'])
    use = [p.get('GRADE') != 'Above-Grade' and p.get('TYPE') == 'CURB' for p in properties]
    curves = sh.segmentize(sh.simplify(curves[use], .048), 30.)
    streets, properties = survey(['Roads.geojson'])
    use = [p['TYPE'] in ('RD-PAVED', 'RD-ALLEY','RD-UNPAVED') for p in properties]
    road = sh.union_all(sh.make_valid(streets[use]))
    sh.prepare(road)
    edges, rid = pieces(curves)
    tangent, normal, length = directions(edges)
    center = np.mean(edges, axis=1)
    sign = np.zeros(len(length))
    for r, weight in [(.129, 7), (.334, 4), (.788, 2), (1.591, 1)]:
        for side in [-1, 1]:
            sign -= side*weight*sh.contains_xy(road, *(center+normal*r*side).T)
    ok = sh.contains_xy(city, *center.T) & (length > .035) & (sign != 0)
    # Orient the strips consistently, including two curb halves recorded
    # in opposite directions. Normal now points toward the sidewalk.
    reverse = sign < 0
    edges[reverse] = edges[reverse, ::-1]
    print('Cambridge', len(edges), 'retained', int(ok.sum()), round(length[ok].sum()*.001, 2), 'km', flush=True)
    return edges, rid, ok, np.full(len(edges), 16), np.zeros(len(edges)), road


def connections(edges, ok):
    # Store tangent offsets to project the lip and facing onto an angle
    # bisector. This seals gaps around each rounded return and corner.
    t, n, length = directions(edges)
    a, b = {}, {}
    delta = np.zeros((len(edges), 2))
    for j in np.where(ok)[0]:
        v = edges[j]
        a[tuple(v[0])] = j
        b[tuple(v[1])] = j
    i, j = np.asarray([(b[x], a[x]) for x in b.keys() & a.keys()]).T
    dot = np.sum(t[i]*t[j], axis=1)
    offset = np.sum(t[i]*n[j], axis=1) / np.maximum(.01, 1+dot)
    # Keep very short faces on the same side of their cross section.
    offset = np.clip(offset, -1.26, 1.26)
    delta[i, 1] = offset
    delta[j, 0] = -offset
    return np.round(delta*99).astype(int)


def exterior_points(path, skip=None):
    entries, props = survey([path])
    return sh.get_coordinates(entries[[skip is None or not skip(q) for q in props]])


def fixtures(edges, ok, road=None):
    local = road is not None
    labels = np.where(ok)[0]
    network = sh.STRtree(sh.linestrings(edges[ok]))
    t, n, size = directions(edges)
    pts = exterior_points('PedestrianRamps.geojson' if local else 'access0',
                          None if local else lambda q: (q.get('matl') or '').startswith('NO'))
    (i, j), d = network.query_nearest(sh.points(pts), max_distance=2.649 if local else 4.016,
                                      all_matches=False, return_distance=True)
    j = labels[j]
    pos = np.sum((pts[i]-edges[j, 0])*t[j], axis=1).clip(0, size[j])
    ramps = edges[j, 0] + pos[:, None]*t[j]
    # Skip near twins in inventories that report both sides of a single apron.
    ix = sh.STRtree(sh.points(ramps))
    u, v = ix.query(sh.points(ramps), predicate='dwithin', distance=1.14)
    live = np.ones(len(j), dtype=bool)
    live[u[u>v]] = False
    ramps = np.column_stack((ramps[live], t[j[live]]))
    print('Ramps', len(ramps), 'of', len(pts), 'median offset', round(float(np.median(d)), 2), flush=True)
    grates = np.zeros((0, 4))
    if local:
        pos = exterior_points('Catchbasin.geojson', lambda q:q.get('LIFECYCLESTATUS') != 'IS')
        (i, j), d = network.query_nearest(sh.points(pos), max_distance=1.51, all_matches=False, return_distance=True)
        j = labels[j]
        a = np.sum((pos[i]-edges[j, 0])*t[j], axis=1).clip(0, size[j])
        normal = np.sum((pos[i]-edges[j, 0])*n[j], axis=1)
        xy = edges[j, 0]+a[:, None]*t[j]+np.clip(normal,-1.18,-.465)[:, None]*n[j]
        valid = sh.contains_xy(road, *xy.T)
        for r in (-.31,.31):
            valid &= sh.contains_xy(road, *(xy+t[j]*r+n[j]*.28).T)
        grates = np.column_stack((xy[valid],t[j[valid]]))
        print('Catch basin grates', len(grates), flush=True)
    return ramps, grates


def encode(items):
    # 160 m tiles, centimeter end points, two signed tangent offsets,
    # width and surface code. The renderer only expands nearby tiles.
    bins = {}
    def put(point, layer, packed):
        center = tuple((np.floor(point / 160).astype(int)*160+80).tolist())
        bins.setdefault(center, [[], [], []])[layer].append(packed(center))
    for edges, _, ok, k, width, *road in items:
        turns = connections(edges, ok)
        for i in np.where(ok)[0]:
            q = edges[i]
            if np.linalg.norm(q[0]-q[1]) < .045:
                continue
            put((q[0]+q[1])*.5, 0,
                lambda pt: (*np.round((q-pt)*100).ravel(), *turns[i], round(width[i]*100), k[i]))
        for layer, samples in enumerate(fixtures(edges, ok, *road), 1):
            for q in samples:
                put(q[:2], layer,
                    lambda pt: (*np.round((q[:2]-pt)*100), *np.round(q[2:]*32766)))
    out = bytearray(np.array([len(bins), 1], dtype='<u2').tobytes())
    for (x,z), (spans, ramps, grates) in sorted(bins.items()):
        out += np.asarray([x,z,len(spans),len(ramps),len(grates),0], dtype='<i2').tobytes()
        out += np.array(spans, dtype=[('x','<i2'),('z','<i2'),('a','<i2'),('b','<i2'),
                                      ('in','i1'),('out','i1'),('w','u1'),('type','u1')]).tobytes()
        out += np.array(ramps+grates, dtype='<i2').tobytes()
    return gzip.compress(bytes(out), compresslevel=9, mtime=0)


if __name__ == '__main__':
    area, paths, lines = pavement()
    out = encode((strips(area, paths, lines, report=True), cambridge()))
    dest = folder/'rim.bin'
    dest.write_bytes(out)
    print(len(out), 'bytes')
