"""Relate roof equipment and solar plan outlines to city-model surfaces.

The profile of each roof is evaluated from the runtime mesh in vents.js.
Run after survey.py with the same arguments.
"""
import numpy as np
import shapely as sh
from survey import tmp, area, read, save


def boxes(name, targets, rows, labels, out):
    geos, info = area(name)
    geos = sh.make_valid(geos)
    box = sh.minimum_rotated_rectangle(geos)
    centroid = sh.centroid(box)
    radius = sh.area(geos)
    use = np.flatnonzero((radius > .09) & (radius < 582.) &
                         (radius > .64 * sh.area(box)) & (sh.get_type_id(box) == 3))
    verts = sh.get_coordinates(box[use]).reshape((-1, 5, 2))
    along, back = (verts[:, 1]-verts[:, 0]), (verts[:, 2]-verts[:, 1])
    swap = np.linalg.norm(along, axis=1) < np.linalg.norm(back, axis=1)
    dx = np.where(swap[:, None], back, along)
    dz = np.where(swap[:, None], along, back)
    length, width = np.linalg.norm(dx, axis=1), np.linalg.norm(dz, axis=1)
    ang = np.arctan2(dx[:, 1], dx[:, 0])
    ij = targets.query(centroid[use], predicate='within')
    # When two roof outlines overlap, prefer the model closest to
    # the surveyed height and able to hold the full mounting frame.
    best = {}
    for i, k in ij.T:
        ix = use[i]
        props = info[ix]
        code = props.get('TYPE') or 'PANELS'
        tag = ('ROOF-TOP-FAN', 'ROOF-TOP-STRUCTURE', 'ROOF-TOP-GENERATOR', 'PANELS').index(code)
        t = float(props.get('TOP_GL') or 0) * .3048
        u = float(props.get('ELEV_GL') or 0) * .3048
        model = labels[k]
        rec = rows[model]
        h = rec[7]-rec[6]
        x, z = centroid[ix].x, centroid[ix].y
        err = abs(t-h)*.18 + max(0., t - h - 6.)*.71
        if ix in best and err >= best[ix][0]:
            continue
        best[ix] = (err, [model, tag] + [round(float(q), 4) for q in (x, z, ang[i], length[i], width[i], t, u)])
    out.extend(r for err, r in best.values())
    print(name, len(geos), 'outline records,', len(best), 'roof matches')


def match():
    rows = {r[0]: r for r in read(tmp/'rows.json') if not r[9]}
    polygons, labels = [], []
    for id_, r in rows.items():
        for ring in r[-1]:
            if len(ring) < 3:
                continue
            polygons.append(sh.Polygon(ring))
            labels.append(id_)
    grid = sh.STRtree(sh.make_valid(polygons))
    features = []
    for layer in ['RooftopMechanicals', 'RooftopSolarPanels']:
        boxes(layer, grid, rows, labels, features)
    save('machines.json', sorted(features))


if __name__ == '__main__':
    match()
