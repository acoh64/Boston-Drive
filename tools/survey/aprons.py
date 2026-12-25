"""Close short gaps between retail thresholds and Cambridge's sidewalk layer.

Run python tools/survey/aprons.py at the game root. Uses numpy and Shapely
2.1+. The survey in dist/asphalt.bin remains the authority for roads, paving
and tree pits. This adds a thin layer on the private side of the boundary.
"""
from collections import defaultdict
import gzip
import json
from pathlib import Path
import struct

import numpy as np
import shapely as sh

DIST = Path('dist')


def parts(geom):
    if geom.is_empty:
        return
    if geom.geom_type == 'Polygon':
        yield geom
    elif hasattr(geom, 'geoms'):
        for child in geom.geoms:
            yield from parts(child)


def survey():
    raw = gzip.decompress((DIST / 'asphalt.bin').read_bytes())
    offset = 4
    batches = []
    for i in range(struct.unpack_from('<I', raw)[0]):
        x, z, n = struct.unpack_from('<hhI', raw, offset)
        offset += 8
        a = np.frombuffer(raw, '<i2', 9*n, offset).reshape(-1, 3, 3).astype(float)
        offset += 18*n
        a[:, :, 0] = x+a[:, :, 0]/100
        a[:, :, 1] = z+a[:, :, 1]/100
        batches.append(a)
    assert offset == len(raw)
    tiles = np.vstack(batches)
    polys = sh.polygons(tiles[:, :, :2])
    ok = sh.is_valid(polys) & (sh.area(polys) > 1e-6)
    return polys[ok], tiles[ok, 0, 2].astype(int)


def front(row, buildings):
    _, _, _, id, x, z, X, Z = row[:8]
    a, b = np.array([x, z]), np.array([X, Z])
    length = np.linalg.norm(b-a)
    if length < 1.5:
        return
    d = (b-a)/length
    n = np.array([-d[1], d[0]])
    # Include adjacent bays along the very same wall. Some tenants have a
    # much shorter sign than the shop. At Pearl the covered bus stop runs
    # behind the metro stairs, across the join between these two walls.
    if id < len(buildings) and buildings[id]:
        pts = np.array(buildings[id]['p'])
        for u, v in zip(pts, np.roll(pts, -1, axis=0)):
            if max(abs((u-a)@n), abs((v-a)@n)) > .42:
                continue
            lo, hi = sorted(((u-a)@d, (v-a)@d))
            if min(hi, length)-max(lo, 0) < min(2, length*.82):
                continue
            extra = 18 if id in (1357, 1361) else 2.45
            if id in (1357, 1361):
                a, b = sorted([u, v], key=lambda p: p@d)
            else:
                a = a+d*max(-extra, min(0., lo))
                b = b+d*min(extra, max(0., hi-length))
            break
    cap = .96 if id in (1357, 1361) else .08
    a, b = a-d*cap-n*.09, b+d*cap-n*.09
    return sh.LineString([a, b]), sh.Polygon([a, b, b+n*3.55, a+n*3.55])


def build():
    base = json.loads((DIST / 'city.json').read_text())
    catalog = json.loads((DIST / 'storefronts.json').read_text())
    tiles, kind = survey()
    index = sh.STRtree(tiles)
    natural = sh.STRtree([sh.make_valid(sh.Polygon(p)) for p in base['parks']+base['water'] if len(p) > 2])
    infill = {2: [], 3: []}
    fronts = set()
    for row in catalog['rows']:
        frame = front(row, base['buildings'])
        if not frame:
            continue
        wall, reach = frame
        indices = index.query(reach, predicate='intersects')
        walks = indices[np.isin(kind[indices], [2, 3])]
        if len(walks) == 0:
            continue
        # Preserve every surveyed tree pit, lane, lot, stripe, garden and
        # shoreline. A 4 cm guard covers integer rounding and simplification.
        block = indices[~np.isin(kind[indices], [2, 3])]
        protect = list(tiles[block])
        protect.extend(natural.geometries.take(natural.query(reach, predicate='intersects')))
        paved = sh.union_all(tiles[walks], grid_size=.01)
        blank = reach.difference(sh.union_all(protect).buffer(.04, quad_segs=2))
        # Extend just under the survey by 2 cm to avoid daylight seams.
        blank = blank.difference(paved.buffer(-.02, quad_segs=2))
        for gap in parts(blank):
            if gap.area < .33 or gap.distance(wall) > .22 or gap.distance(paved) > .025:
                continue
            adjacent = gap.buffer(.19, quad_segs=1)
            lengths = sh.area(sh.intersection(tiles[walks], adjacent))
            if lengths.sum() < .11:
                continue
            # Use whichever surface has the longest common border.
            k = 3 if lengths[kind[walks] == 3].sum() > .5*lengths.sum() else 2
            infill[k].append(gap)
            fronts.add((row[3], row[0]))
    additions, source = finish(infill, len(fronts))
    # Check *rounded* output against survey triangles. The 2 cm seam
    # allowance only applies to brick and concrete.
    i, j = index.query(additions, predicate='intersects')
    assert set(kind[j]) == {2, 3}, 'Threshold spilling onto a protected surface'
    i, j = natural.query(additions, predicate='intersects')
    assert len(i) == 0, 'Threshold spilling into park land or water'
    Path('streets/aprons.js').write_text(source)


def finish(infill, shops):
    tiles, total, count = defaultdict(list), 0, 0
    used = sh.Polygon()
    additions = []
    for k in [3, 2]:
        part = sh.union_all(infill[k], grid_size=.01).difference(used)
        part = sh.set_precision(part.simplify(.012), .01)
        used = used.union(part)
        for shape in parts(part):
            if shape.area < .2:
                continue
            total += shape.area
            for tri in sh.get_parts(sh.constrained_delaunay_triangles(shape)):
                if tri.area < .00015:
                    continue
                p = sh.get_coordinates(tri)[:3]
                additions.append(tri)
                origin = np.floor(p.mean(axis=0)/200).astype(int)*200+100
                d = np.rint((p-origin)*100).astype(int)
                assert np.abs(d).max() < 32768
                tiles[tuple(origin)].append([k+6, *d.ravel().tolist()])
                count += 1
    print(f'{shops} frontages, {len(tiles)} tiles, {count} triangles, {total:.1f} m²')
    result = ['// Private shop thresholds. Generated by tools/survey/aprons.py.',
              '// [tile x, tile z, [material, ax, az, bx, bz, cx, cz, ...]] in cm relative to tile.',
              'export const aprons=[']
    for (x, z), rows in sorted(tiles.items()):
        result.append(f' [{x},{z},[')
        for r in sorted(rows):
            result.append('  '+','.join(map(str, r))+',')
        result.append(' ]],')
    result.append(']')
    return additions, '\n'.join(result)+'\n'


if __name__ == '__main__':
    build()
