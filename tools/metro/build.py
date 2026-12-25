"""Read public municipal OBJ tiles and build the desktop layer, offline.

Use a new working directory containing survey/ and camb/ (see README.md).
No catalog names, addresses or individual assessment records go in the game.
"""

import json
import math
import re
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
import shapely as sh
from shapely.geometry import LineString, Point, Polygon, box

app = Path(__file__).resolve().parents[2]
dist = app / "dist"


def read(name):
    return json.loads((dist / name).read_text())


data = read("city.json")
shops = read("storefronts.json")
eb = read("eastBoston.json")
building = data["buildings"] + eb["buildings"]
roads = data["roads"] + eb["roads"]


def fmt(v):
    return json.dumps(v, separators=(",", ":"), ensure_ascii=False)


def bnd(l):
    return tuple(int(i) for i in l.bounds)


def grid(lon, lat):
    return round((lon + 71.075) * 82290, 2), round((42.354 - lat) * 111150, 2)


def gps(x, z):
    return round(x / 82290 - 71.075, 6), round(42.354 - z / 111150, 6)


def nodes(p):
    return [[round(x, 1), round(z, 1)] for x, z in p.coords]


def ring(p):
    return nodes(p.exterior)[:-1]


def parts(g, k="Polygon"):
    if g.is_empty:
        return
    if g.geom_type == k:
        yield g
    elif hasattr(g, "geoms"):
        for a in g.geoms:
            yield from parts(a, k)


def roadsBy(street, clip):
    return [
        (i, LineString(o["p"]))
        for i, o in enumerate(roads)
        if o["n"] == street and clip.contains(LineString(o["p"]).centroid)
    ]


more = read("harbor.json")
building += more["buildings"]
roads += more["roads"]


# objtools
import csv
import functools
import io
import zipfile


@functools.cache
def tile(k):
    return zipfile.ZipFile("survey/" + k + ".zip")


def rows(k):
    a = tile(k)
    text = a.read("catalog.csv").decode("utf-8-sig", errors="ignore")
    yield from csv.DictReader(text.splitlines())


def raw(m):
    a = tile(m["Tile_ID"][4:].replace("_", ""))
    id = m["Model_ID"]
    return zipfile.ZipFile(io.BytesIO(a.read("objz/" + id + "_OBJ.zip")))


def obj(m):
    b = raw(m)
    return b.read(next(k for k in b.namelist() if k.endswith(".obj"))).decode(
        "utf8", errors="ignore"
    )


from pyproj import Transformer

prj = Transformer.from_crs(2249, 4326, always_xy=True)


def coords(x, y):
    a, b = prj.transform(x + 731099.825, y + 2902903.158)
    return (a + 71.075) * 82290, (42.354 - b) * 111150


heightData = np.fromfile(dist / "relief.bin", dtype=np.uint16).reshape(1024, 1200)


def height(x, z):
    x = np.clip(x / 12 + 656, 0, 1198.99999)
    z = np.clip(z / 12 + 660, 0, 1022.99999)
    i, j = np.array(x).astype(int), np.array(z).astype(int)
    u, v = x - i, z - j
    return 0.01 * np.where(
        u + v <= 1,
        heightData[j, i] * (1 - u - v) + heightData[j, i + 1] * u + heightData[j + 1, i] * v,
        heightData[j + 1, i + 1] * (u + v - 1)
        + heightData[j + 1, i] * (1 - u)
        + heightData[j, i + 1] * (1 - v),
    )


def pxy(r):
    return coords(float(r["Centr_X_Ft"]), float(r["Centr_Y_Ft"]))


def vertices(m):
    text = obj(m)
    v = np.fromstring(" ".join(re.findall("^v ([^\\r\\n]+)", text, re.M)), sep=" ").reshape(-1, 3)
    x, z = coords(v[:, 0], v[:, 1])
    v[:, 0] = x
    v[:, 1] = z
    v[:, 2] *= 0.30480061
    if "/ " in text:
        st = re.sub("(/[0-9]*){1,2}(?=[ \\r\\n])", "", text)
    else:
        st = re.sub("/[0-9]*/[0-9]+", "", text)
    f = (
        np.fromstring(
            " ".join(re.findall("^f ([^\\r\\n]+)", st, re.M)), sep=" ", dtype=np.int32
        ).reshape(-1, 3)
        - 1
    )
    if not len(f) or f.min() < 0 or f.max() >= len(v):
        raise ValueError(m["Model_ID"])
    return v, f


def norm(v, f):
    return np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])


import pickle
import time


def flat(g):
    if g.geom_type == "Polygon":
        return g
    if not g.is_valid:
        g = sh.make_valid(g)
    items = list(parts(g))
    if not items:
        return Polygon()
    return sh.union_all(items)


def outline(v, f):
    n = norm(v, f)
    up = n[:, 2] < -0.006

    def shape(tris):
        if not len(tris):
            return Polygon()
        # Discard triangle artifacts below 1 cm. Snap once at the end when possible.
        p = sh.polygons(v[tris, :2])
        try:
            w = sh.unary_union(p, grid_size=0.04)
            return flat(
                w.buffer(0.045, join_style=2, mitre_limit=2)
                .buffer(-0.045, join_style=2, mitre_limit=2)
                .simplify(0.11)
            )
        except Exception:
            return flat(sh.unary_union(p).buffer(0.05).simplify(0.13))

    g = shape(f[up])
    if not g.is_empty and g.area > 2:
        return g
    return shape(f[n[:, 2] > 0.006])


def cache(k, clip):
    start = time.time()
    allm = []
    dest = Path("survey/" + k + ".pkl")
    if dest.exists() and dest.stat().st_mtime > Path(__file__).stat().st_mtime:
        return
    for p in rows(k):
        if p["StructType"] != "Building" or p["Status"] not in [
            "Current",
            "Approved Demo",
            "Complete",
            "Under Construction",
        ]:
            continue
        x, z = pxy(p)
        if not clip.contains(Point(x, z)) or (x > 3975 and -2790 < z < -196):
            continue
        try:
            v, f = vertices(p)
            if v[:, 2].max() - height(x, z) < 2.24:
                continue
            a = outline(v, f)
            if a.is_empty or a.area < 10:
                continue
            allm.append(
                (p["Model_ID"], p["Name"], v.astype("f8"), f, a, p["Status"], p["Model_LOD"])
            )
        except (ValueError, IndexError, KeyError, sh.errors.GEOSException) as e:
            print(k, p["Model_ID"], str(e)[:122])
    print(
        k,
        len(allm),
        sum(len(t[3]) for t in allm),
        "triangles in",
        round(time.time() - start, 1),
        "secs",
        flush=True,
    )
    with open(dest, "wb") as w:
        pickle.dump(allm, w, protocol=5)


def allmodels():
    for k in sorted(Path("survey").glob("??.pkl")):
        yield from pickle.load(k.open("rb"))


# census
from shapely.ops import split

focus = [
    ("boy", box(-2400, 90, 1100, 1290), "Boylston Street"),
    ("cha", box(252, -1060, 731, 627), "Charles Street"),
    ("cs", box(252, -1060, 731, 627), "Charles Street South"),
    ("bos", box(605, 2050, 1501, 3810), "Boston Street"),
]
focusroads = {key: sh.union_all([l for j, l in roadsBy(name, area)]) for key, area, name in focus}
focusroads["boy"] = focusroads["boy"].union(
    sh.union_all(
        [
            LineString(r["p"])
            for r in roads
            if r["n"] == "Massachusetts Avenue"
            and -1300 < r["p"][0][0] <= -1047
            and 744 <= r["p"][0][1] < r["p"][-1][1]
        ]
    )
)
focusarea = sh.union_all(list(focusroads.values()))
reserved = {
    17797,
    5356,
    13196,
    2710,
    5369,
    16316,
    5362,
    5363,
    13189,
    13072,
    4889,
    5152,
    11317,
    51330,
}
for m in json.loads((app / "special.json").read_text())["keys"]:
    reserved.update(
        [i for i, b in enumerate(building) if b["p"][0] == m[:2] and len(b["p"]) == m[2]]
    )
roadsurf = [
    LineString(r["p"]).buffer(max(1.85, r["w"] / 2 - 0.68), quad_segs=3)
    for r in roads
    if not r.get("subway")
]
roadidx = sh.STRtree(roadsurf)
nearRoad = [LineString(r["p"]) for r in roads if not r.get("subway")]
left = Polygon(more["driveArea"]).buffer(12)
current = [Polygon(b["p"]) for b in building]
oldidx = sh.STRtree(current)


def clipcheck(p):
    return sum(p.intersection(roadsurf[i]).area for i in roadidx.query(p, predicate="intersects"))


def overlaps(p):
    return sorted(
        (
            (p.intersection(current[i]).area, int(i))
            for i in oldidx.query(p, predicate="intersects")
        ),
        reverse=True,
    )


def closer(pos):
    return {
        key: round(l.distance(pos), 1) for key, l in focusroads.items() if l.distance(pos) < 90
    }


# select3d
"""Reconcile Boston Planning's surveyed 3D models with current street geometry.
The MBTA stop is handled separately. Exclude proposed/demolished and obstructed
models. Do not remove an OSM building unless a 3D replacement was accepted.
"""

import gzip

from shapely.ops import polygonize

signatures = {i: tuple(building[i]["p"][0]) for i in reserved}
surveys = {r[0]: r for r in json.loads(gzip.decompress((dist / "facades.bin").read_bytes()))}


def slice_floor(v, f, a):
    # A horizontal section 1.5 m above ground gives a setback for shop fronts
    # even where a projecting bay or balcony has been mapped into the footprint.
    if len(f) < 20:
        return a
    h = v[:, 2] - height(v[:, 0], v[:, 1])
    lines = []
    for k in range(3):
        p, q = f[:, k], f[:, (k + 1) % 3]
        cross = (h[p] > 1.55) != (h[q] > 1.55)
        if not np.any(cross):
            continue
        p1 = p[cross]
        q1 = q[cross]
        r = f[cross, (k + 2) % 3]
        # one edge per triangle starts below, taking the other intersection from r
        good = h[p1] <= 1.55
        if not np.any(good):
            continue
        x, y, z = p1[good], q1[good], r[good]

        def between(i, j):
            return v[i, :2] + ((1.55 - h[i]) / (h[j] - h[i]))[:, None] * (v[j, :2] - v[i, :2])

        l = between(x, y)
        u = between(z, np.where(h[z] > 1.55, x, y))
        lines.append(np.stack([l, u], axis=1))
    if not lines:
        return a
    try:
        lines = sh.linestrings(np.concatenate(lines, axis=0).round(2))
        pp = list(polygonize(sh.unary_union(lines, grid_size=0.03)))
        if not pp:
            return a
        g = sh.union_all(pp).simplify(0.14)
        if a.area * 0.58 < g.area < a.area * 1.09:
            return g
    except Exception:
        pass
    return a


def allowed(m):
    id, name, v, f, shape, status, lod = m
    center = shape.representative_point()
    if not left.contains(center):
        return None
    if not shape.is_valid or shape.area < 13:
        return None
    x, z = center.x, center.y
    if x > 3770 and -2790 < z < -130:
        return None
    if "MBTA-MGH" in name:
        return None
    if re.search("footbridge|garage ramp|skybridge|skyway", name, re.I):
        return None
    high = v[:, 2].max()
    if high < height(x, z) + 2.3:
        return None
    # Do not replace older reconstructions, special interiors or high-detail
    # models with portions of a combined city block from a different epoch.
    near = closer(shape)
    focus = bool(near)
    p = shape
    if focus or p.area > 1000:
        p = slice_floor(v, f, p)
    if p.area < 10 or p.length > 3 * p.area:
        return None
    linked = overlaps(p)
    for m, i in linked:
        if (i in reserved or building[i].get("terminal")) and m > min(current[i].area * 0.14, 12):
            return None
    # Keep detailed Federal-row entrances on side streets. Improve those
    # frontages separately while replacing the main Charles Street corridor.
    if (
        not focus
        and any(
            surveys.get(i, [0] * 5)[4] == "b" and m > min(50, p.area * 0.22) for m, i in linked
        )
        and (high - height(x, z)) < 32
    ):
        return None
    if abs(x - 640) < 230 and abs(z + 460) < 192 and p.area < 3000 and not focus:
        return None
    if clipcheck(p) > max(5, p.area * 0.05):
        return None
    if not linked and not focus and p.area > 85 and p.distance(Polygon(more["coverage"])) > 1:
        return None
    return id, name, v, f, p, status, lod


def duplicate(m, idx, shapes, index):
    id, name, v, f, p, st, lod = m
    for j in idx.query(p, predicate="intersects"):
        if j < index and p.intersection(shapes[j]).area > p.area * 0.69:
            return True
    return False


def priority(m):
    id, name, v, f, p, st, lod = m
    return (
        0 if st == "Complete" else 1 if st == "Current" else 2,
        -float(lod or 1),
        -int(p.area),
        -len(f),
        id,
    )


def select3d():
    t = time.time()
    rows = []
    for m in allmodels():
        a = allowed(m)
        if a:
            rows.append(a)
    print("valid", len(rows), "in", round(time.time() - t, 1), flush=True)
    rows.sort(key=priority)
    shapes = [r[4] for r in rows]
    idx = sh.STRtree(shapes)
    out = []
    for j, m in enumerate(rows):
        if not duplicate(m, idx, shapes, j):
            out.append(m)
    shapes = [r[4] for r in out]
    idx = sh.STRtree(shapes)
    old = set()
    masks = set()
    extras = []
    for j, m in enumerate(out):
        p = m[4]
        for i in oldidx.query(p, predicate="intersects"):
            masks.add(int(i))
    for i in sorted(masks - reserved):
        p = current[i]
        if building[i].get("terminal"):
            continue
        intersect = [
            shapes[j]
            for j in idx.query(p, predicate="intersects")
            if p.intersection(shapes[j]).area > 0.05
        ]
        if not intersect:
            continue
        allshapes = intersect[0] if len(intersect) == 1 else sh.union_all(intersect)
        overlap = p.intersection(allshapes).area
        if overlap < min(6, p.area * 0.22):
            continue
        if overlap < min(44, p.area * 0.18) and not allshapes.contains(p.representative_point()):
            continue
        old.add(i)
        if overlap / p.area < 0.47 and p.area > 38:
            rem = p.difference(allshapes.buffer(0.14, quad_segs=2))
            for poly in parts(rem):
                if poly.area > max(28, p.area * 0.18) and poly.area / poly.length > 1.04:
                    extras.append((i, poly.simplify(0.24)))
    print(
        "retire",
        len(old),
        "supplement",
        len(extras),
        "new",
        len(out),
        "triangles",
        sum(len(r[3]) for r in out),
        "verts",
        sum(len(r[2]) for r in out),
        flush=True,
    )
    print("moved shops", sum(1 for r in shops["rows"] if r[3] in old))
    with open("survey/selected.pkl", "wb") as w:
        pickle.dump((out, old, extras), w, protocol=5)


def selected():
    return pickle.load(open("survey/selected.pkl", "rb"))


# walls
"""Wall extraction for the downtown city survey. Positions in local E/S/up metres."""

import struct
import zlib


def floor_rings(p):
    if p.is_empty:
        return
    if not p.interiors:
        yield p
        return
    hole = Polygon(p.interiors[0])
    x, y = hole.representative_point().coords[0]
    for blade in [
        LineString([(x + 0.003, -9000), (x + 0.003, 6000)]),
        LineString([(-8500, y + 0.003), (7200, y + 0.003)]),
    ]:
        cells = list(parts(split(p, blade)))
        if len(cells) > 1:
            for c in cells:
                yield from floor_rings(c)
            return
    for g in sh.get_parts(sh.constrained_delaunay_triangles(p)):
        yield g


def rings(p):
    for g in parts(sh.set_precision(p, 0.1)):
        for piece in floor_rings(g):
            for s in parts(sh.set_precision(piece, 0.1)):
                if s.area > 1 and s.is_valid and not s.interiors:
                    yield ring(s)


def cliproads(g):
    cuts = [
        roadsurf[i]
        for i in roadidx.query(g, predicate="intersects")
        if g.intersection(roadsurf[i]).area > 0.06
    ]
    if not cuts:
        return g
    return g.difference(sh.union_all(cuts).buffer(0.18, quad_segs=3)).simplify(0.08)


def quantized(model):
    k, name, v, f, p, st, lod = model
    lo, hi = v.min(0), v.max(0)
    x, z = np.round((lo[:2] + hi[:2]) * 0.5).astype(int)
    v = v.copy()
    # Eliminate a gap at the plinth. Only stretch the very bottom course of
    # wall, retaining absolute surveyed heights for cornices, dormers and roofs.
    ground = height(v[:, 0], v[:, 1])
    dy = lo[2] - ground.min()
    if dy > 4.5 and v[:, 2].max() - lo[2] > 4:
        v[:, 2] -= min(dy - 0.38, 14)
    low = v[:, 2].min()
    base = v[:, 2] <= low + 0.58
    v[base, 2] = np.minimum(v[base, 2], ground[base] - 0.88)
    # Snap all survey points onto a 2 cm grid, remove degenerate faces.
    code = np.rint((v[:, [0, 2, 1]] - [x, 0, z]) * 50).astype("i4")
    assert code.max() < 32767 and code.min() > -32768, (k, x, z)
    verts, idx = np.unique(code, axis=0, return_inverse=True)
    idx = idx.reshape(-1)
    f = idx[f]
    pts = verts[:, [0, 2, 1]] * 0.02 + [x, z, 0]
    n = -norm(pts, f)
    keep = (np.sum(n * n, axis=1) > 0.00000081) & (pts[f, 2].max(1) > ground.min() - 0.9)
    f = f[keep]
    n = n[keep]
    # Below-grade decorative parts are irrelevant to a surface camera.
    used, idx = np.unique(f.reshape(-1), return_inverse=True)
    f = idx.reshape(-1, 3).astype("i4")
    return int(x), int(z), verts[used].astype("<i2"), pts[used], f, n


def wallplanes(x, z, v, f, n):
    # Rows with coplanar normals and a shared baseline. Tiny discrepancies in
    # the photogrammetry are absorbed by the snap rather than splitting a bay.
    faces = np.zeros(len(f), dtype="<u2")
    h = np.hypot(n[:, 0], n[:, 1])
    ok = (np.abs(n[:, 2]) < h * 0.076) & (h > 0.08)
    ids = np.nonzero(ok)[0]
    if not len(ids):
        return [], faces
    verts = v[f[ids]]
    nz = n[ids, 1] / h[ids]
    nx = n[ids, 0] / h[ids]
    angle = np.round(np.arctan2(-nx, nz) * 125).astype(int)
    d = (verts[:, 0, 0] - x) * (-np.sin(angle / 125)) + (verts[:, 0, 1] - z) * np.cos(angle / 125)
    q = np.rint(d * 6).astype(int) + angle * 65536
    groups = defaultdict(list)
    for j, k in enumerate(q):
        groups[int(k)].append(j)
    walls = []
    for g in groups.values():
        # Align the plane with a long edge of the best triangle, robust on
        # triangulated lintels with very small projected widths.
        if len(g) == 1:
            a = g[0]
            vv = verts[a]
        else:
            a = max(g, key=lambda i: h[ids[i]])
            vv = verts[g].reshape(-1, 3)
        Y = vv[:, 2]
        l = Y.min()
        r = Y.max()
        if r - l < 1.61:
            continue
        u, vv1 = nz[a], -nx[a]
        ax, az = verts[a, 0, :2]
        along = (vv[:, 0] - ax) * u + (vv[:, 1] - az) * vv1
        a0, a1 = along.min(), along.max()
        if a1 - a0 < 0.90:
            continue
        walls.append([ax + a0 * u, az + a0 * vv1, ax + a1 * u, az + a1 * vv1, l, r])
        faces[ids[g]] = len(walls)
    return walls, faces


def prepare(out, output="survey/walls.pkl"):
    t = time.time()
    layers = []
    total = 0
    poly = 0
    firstid = len(building)
    for j, m in enumerate(out):
        k, name, v, f, p, st, lod = m
        x, z, xyz, vs, tris, n = quantized(m)
        walls, faces = wallplanes(x, z, vs, tris, n)
        ground = height(*p.representative_point().coords[0])
        p1 = cliproads(p)
        polys = list(rings(p1))
        if not polys:
            raise ValueError(k)
        layers.append(
            (
                firstid,
                x,
                z,
                float(ground),
                float(vs[:, 2].max()),
                polys,
                xyz,
                tris,
                faces,
                np.array(walls).reshape(-1, 6),
            )
        )
        firstid += len(polys)
        total += len(walls)
        poly += sum(map(len, polys))
        if j % 3000 == 0:
            print(j, total, round(time.time() - t, 1), flush=True)
    print(
        "layers",
        len(layers),
        "vertices",
        sum(len(r[6]) for r in layers),
        "tri",
        sum(len(r[7]) for r in layers),
        "walls",
        total,
        "rings",
        firstid - len(building),
        "polypts",
        poly,
        "in",
        round(time.time() - t, 1),
    )
    with open(output, "wb") as w:
        pickle.dump(layers, w, protocol=5)


def wallinfo():
    return pickle.load(open("survey/walls.pkl", "rb"))


# camb
def getCam():
    for b in sorted(Path("camb").glob("??.zip")):
        z = zipfile.ZipFile(b)
        dest = b.with_suffix(".pkl")
        if dest.exists():
            yield from pickle.load(dest.open("rb"))
            continue
        objindex = {
            k.split("/")[-1].split("_OBJ.")[0]: k for k in z.namelist() if k.endswith(".obj")
        }
        tile = []
        for m in csv.DictReader(
            z.read("catalog/catalog.csv").decode("utf-8-sig", errors="ignore").splitlines()
        ):
            k = m["Model_ID"]
            name = m["Name"]
            kind = m["POI_Type"].strip()
            if k not in objindex or (
                "Bridge" in kind or kind in ["Wall", "Overpass", "Tunnel", "Highway"]
            ):
                continue
            text = z.read(objindex[k]).decode("utf8", errors="ignore")
            v = np.fromstring(
                " ".join(re.findall("^v ([^\\r\\n]+)", text, re.M)), sep=" "
            ).reshape(-1, 3)
            if not len(v):
                continue
            x, zs = coords(v[:, 0], v[:, 1])
            v[:, 0] = x
            v[:, 1] = zs
            v[:, 2] *= 0.30480061
            if v[:, 2].max() - height(x.mean(), zs.mean()) < 2.63:
                continue
            raw3d = re.findall("^f ([^\\r\\n]+)", text, re.M)
            st = re.sub("/[0-9]*/[0-9]+", "", " ".join(raw3d))
            try:
                f = np.fromstring(st, sep=" ", dtype=np.int32).reshape(-1, 3) - 1
            except Exception:
                continue
            if not len(f) or f.min() < 0 or f.max() >= len(v):
                continue
            p = outline(v, f)
            if p.area < 15:
                continue
            tile.append((k, name, v, f, p, "Current", "2"))
        print(b.stem, len(tile), sum(len(m[3]) for m in tile), flush=True)
        with open(dest, "wb") as w:
            pickle.dump(tile, w, protocol=5)
        yield from tile


def merge():
    out, old, extras = selected()
    preserve = set(reserved) | {330, 2797, 1987, 17848, 1262, 3077, 7115, 9925, 517}
    preserve.update(int(k) for k in json.loads((app / "harvardSurvey.json").read_text()))
    preserve.update(
        int(k)
        for k in re.findall(
            r"(\d+):",
            (app / "storefronts.js").read_text().split("const cornice={")[1].split("}")[0],
        )
    )
    preserve.update(
        r[3] for r in shops["rows"] if r[8] == 1 or (len(r) > 10 and r[10] == "custom")
    )
    keys = {tuple(r[0]) for r in json.loads((app / "fabric.json").read_text())}
    keys.add((-2505.7, -1084.9, 33))
    preserve.update(i for i, b in enumerate(building) if (*b["p"][0], len(b["p"])) in keys)
    print("reserved", len(preserve), "retired", preserve & old)
    shape = Polygon(next(r["p"] for r in data["districts"] if r["name"] == "Cambridge")).buffer(2)
    sh.prepare(shape)
    accepted = []
    for m in getCam():
        k, name, v, f, p, st, lod = m
        if not shape.contains(p.representative_point()) or not p.is_valid:
            continue
        if p.area > 950 and p.area < 15500:
            p = slice_floor(v, f, p)
            m = (k, name, v, f, p, st, lod)
        found = overlaps(p)
        if any(i in preserve and n > min(6, current[i].area * 0.11) for n, i in found):
            continue
        if any(i in old and n > 20 for n, i in found):
            continue
        if clipcheck(p) > max(4.3, 0.034 * p.area):
            continue
        if not found and p.area > 9500:
            continue
        accepted.append(m)
    accepted.sort(key=priority)
    a = [m[4] for m in accepted]
    idx = sh.STRtree(a)
    accepted = [m for j, m in enumerate(accepted) if not duplicate(m, idx, a, j)]
    a = [m[4] for m in accepted]
    idx = sh.STRtree(a)
    involved = {int(i) for p in a for i in oldidx.query(p, predicate="intersects")}
    for i in sorted(involved - preserve - old):
        p = current[i]
        intersect = [
            a[j] for j in idx.query(p, predicate="intersects") if p.intersection(a[j]).area > 0.06
        ]
        if not intersect:
            continue
        q = sh.union_all(intersect)
        o = q.intersection(p).area
        if (
            o < min(7, p.area * 0.17)
            or o < min(45, p.area * 0.18)
            and not q.contains(p.representative_point())
        ):
            continue
        old.add(i)
        if o / p.area < 0.48 and p.area > 42:
            for poly in parts(p.difference(q.buffer(0.17, quad_segs=2))):
                if poly.area > max(29, p.area * 0.19) and poly.area / poly.length > 1.06:
                    extras.append((i, poly.simplify(0.23)))
    print(
        "Cambridge",
        len(accepted),
        sum(len(r[3]) for r in accepted),
        "old",
        len(old),
        "extras",
        len(extras),
        "shops",
        sum(1 for r in shops["rows"] if r[3] in old),
    )
    with open("survey/all.pkl", "wb") as w:
        pickle.dump((out + accepted, old, extras), w, protocol=5)
    return accepted


def both():
    return pickle.load(open("survey/all.pkl", "rb"))


# nearwall
def frames():
    return pickle.load(open("survey/frames.pkl", "rb"))


def facade(layers, out, old):
    a = np.concatenate([r[9] for r in layers])
    owners = np.repeat(np.arange(len(layers)), [len(r[9]) for r in layers])
    center = (a[:, 2:4] + a[:, :2]) * 0.5
    ground = height(center[:, 0], center[:, 1])
    delta = a[:, 2:4] - a[:, :2]
    width = np.linalg.norm(delta, axis=1)
    normal = np.stack([-delta[:, 1], delta[:, 0]], axis=1) / width[:, None]
    y = a[:, 4] - ground
    h = a[:, 5] - ground
    valid = (width > 1.31) & (y < 8) & (h > 2.27) & (h - y > 2)
    ri = sh.STRtree(nearRoad)
    l = np.where(valid)[0]
    rays = sh.linestrings(
        np.stack([center[l] + normal[l] * 0.95, center[l] + normal[l] * 36], axis=1)
    )
    i, j = ri.query(rays, predicate="intersects")
    u = l[i]
    dist = sh.distance(sh.points(center[u]), ri.geometries.take(j))
    # A perpendicular sightline must reach open street, not a party wall.
    track = np.full(len(a), 100, dtype=float)
    np.minimum.at(track, u, dist)
    take = (track < 36) & (track > 2)
    print("seen", len(a), len(l), take.sum(), flush=True)
    p = sh.STRtree([r[4] for r in out] + [p for i, p in enumerate(current) if i not in old])
    candidates = np.where(take)[0]
    for chunk in np.array_split(candidates, 32):
        start = center[chunk] + normal[chunk] * 1.14
        end = center[chunk] + normal[chunk] * (np.maximum(1.16, track[chunk] - 2.5)[:, None])
        m, n = p.query(sh.linestrings(np.stack([start, end], axis=1)), predicate="intersects")
        take[chunk[m]] = False
    # Pick a real walk-up elevation as the primary entrance, preferring a
    # setback for stairs. No procedural stoop should cross a driving lane.
    score = np.where(
        take & (y < 1.26) & (h > 2.77) & (width > 2.84),
        np.minimum(width, 10) - track * 0.19 + np.minimum(h, 10) * 0.1,
        -999.0,
    )
    best = np.full(len(layers), -999.0)
    np.maximum.at(best, owners, score)
    entry = (score > -998.0) & (best[owners] == score)
    flags = take.astype("i2") + entry * 2
    print("facades", int(take.sum()), int(entry.sum()), flush=True)
    np.savez(
        "survey/facing.npz",
        flags=flags,
        track=track.astype("f4"),
        ground=ground.astype("f4"),
        owners=owners.astype("i4"),
    )


# assess
def construction(label):
    path = Path("survey/" + label + ".pkl")
    if path.exists():
        return pickle.loads(path.read_bytes())
    # Same building may have many price records. Use architecture fields only.
    a = []
    seen = set()
    for f in sorted(Path("survey").glob(label + "[0-9]*.json")):
        d = json.loads(f.read_bytes())
        for feat in d["features"]:
            g = feat["geometry"]
            if not g:
                continue
            s = fmt(g)
            t = feat["properties"]
            if s in seen:
                continue
            seen.add(s)
            try:
                p = sh.from_geojson(s)
            except Exception:
                continue
            p = sh.transform(p, lambda xy: (xy + [71.075, -42.354]) * [82290, -111150])
            if not p.is_valid:
                p = sh.make_valid(p)
            if p.area > 2:
                a.append((p, t))
    print(label, len(a), flush=True)
    path.write_bytes(pickle.dumps(a, protocol=5))
    return a


def nearby(a):
    shapes = [r[0] for r in a]
    tree = sh.STRtree(shapes)

    def lookup(p):
        i = tree.query(p, predicate="intersects")
        if not len(i):
            return {}
        if len(i) == 1:
            return a[i[0]][1] if p.intersection(a[i[0]][0]).area > min(p.area * 0.25, 45) else {}
        best = max(((p.intersection(a[j][0]).area, j) for j in i))
        return a[best[1]][1] if best[0] > min(p.area * 0.175, 67) else {}

    return lookup


def asnum(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0


def profiles(out):
    p2 = nearby(construction("parts"))
    pr = nearby(construction("year"))
    a = []
    for k, n, v, f, p, _, _ in out:
        links = overlaps(p)
        i = links[0][1] if links and links[0][0] > min(30, p.area * 0.16) else None
        b = building[i] if i != None else {}
        zone = b.get("c", "")
        wall = ""
        level = 0
        year = 0
        style = ""
        s = surveys.get(i, [])
        if s:
            wall, level, year, style = s[5], s[6], s[10], s[11]
        if k.startswith("BOS"):
            c = p2(p)
            r = pr(p)
            year = asnum(r.get("yr_built")) or year
            level = asnum(c.get("part_floors")) or asnum(r.get("res_floor")) or level
            code = (r.get("ext_fnished") or "").split(" - ")[0]
            wall = {
                "B": "brick",
                "V": "brick",
                "01": "brick",
                "02": "stone",
                "03": "concrete",
                "06": "glass",
                "05": "glass",
                "F": "clapboard",
                "M": "vinyl",
                "S": "stucco",
                "C": "clapboard",
                "G": "glass",
                "W": "shingle",
                "K": "concrete",
                "09": "clapboard",
                "10": "vinyl",
                "12": "block",
                "U": "metal",
                "A": "shingle",
                "P": "shingle",
            }.get(code, wall)
            style = (r.get("bldg_type") or "").split(" - ")[-1] or style
        a.append((i, zone, wall, level, year, style))
    print(
        "architecture fields",
        len(a),
        "available",
        sum(1 for r in a if r[2]),
        sum(1 for r in a if r[3]),
        sum(1 for r in a if r[4]),
        flush=True,
    )
    Path("survey/profile.json").write_text(fmt(a))
    return a


# fit
def side(a):
    x, z, X, Z = a[:4]
    w = math.hypot(X - x, Z - z)
    return (x, z, (X - x) / w, (Z - z) / w, w)


class Frontages:
    def __init__(self, layers, out, old, extras):
        a = np.concatenate([r[9] for r in layers])
        near = np.load("survey/facing.npz")
        who = near["owners"]
        g = near["ground"]
        flags = near["flags"]
        width = np.linalg.norm(a[:, 2:4] - a[:, :2], axis=1)
        ok = (a[:, 4] - g < 1.32) & (a[:, 5] - g > 2.12) & (width >= 2.18)
        self.segments = []
        self.owners = []
        self.wallids = []
        self.flags = []
        self.edges = []
        self.solid = []
        for j in np.where(ok)[0]:
            wall = a[j]
            q = who[j]
            self.segments.append(side(wall))
            self.owners.append(layers[q][0])
            self.wallids.append(int(j))
            self.flags.append(int(flags[j]))
            self.edges.append(wall[:4].reshape(2, 2))
        self.firstextra = layers[-1][0] + len(layers[-1][5])
        self.extra = []
        for i, p in extras:
            for pts in rings(cliproads(p)):
                self.extra.append(dict(p=pts, h=building[i]["h"], c=building[i].get("c", "")))
        for j, b in enumerate(self.extra):
            p = sh.orient_polygons(Polygon(b["p"]), exterior_cw=True)
            for (x, z), (X, Z) in zip(p.exterior.coords, list(p.exterior.coords)[1:]):
                if math.hypot(X - x, Z - z) < 2.2:
                    continue
                self.segments.append(side([x, z, X, Z]))
                self.owners.append(self.firstextra + j)
                self.flags.append(0)
                self.wallids.append(-1)
                self.edges.append([[x, z], [X, Z]])
        self.edges = sh.linestrings(np.asarray(self.edges))
        self.idx = sh.STRtree(self.edges)
        self.solid = sh.STRtree([r[4] for r in out])
        self.used = defaultdict(list)
        self.layers = layers
        self.old = old

    def candidates(self, row, dist=24, allowed=None):
        a, b, c, d = row[4:8]
        x, z = (a + c) * 0.5, (b + d) * 0.5
        w = math.hypot(c - a, d - b)
        u = (c - a) / w
        v = (d - b) / w
        for j in self.idx.query(Point(x, z), predicate="dwithin", distance=dist):
            if allowed is not None and int(j) not in allowed:
                continue
            X, Z, U, V, L = self.segments[j]
            dot = U * u + V * v
            if dot < 0.57:
                continue
            q = (x - X) * U + (z - Z) * V
            depth = -(x - X) * V + (z - Z) * U
            width = min(w, L - 0.055)
            miss = max(0, -q, q - L)
            score = (
                abs(depth) * 1.6
                + miss * 1.8
                + (1 - dot) * 24
                + 0.48 * (w - width)
                + max(0, 2.58 - width) * 3.5
            )
            bx = X + max(0.33, min(q, L - 0.33)) * U
            bz = Z + max(0.33, min(q, L - 0.33)) * V
            if len(self.solid.query(Point(bx - V * 0.78, bz + U * 0.78), predicate="within")):
                score += 9.0
            score += 0 if self.flags[j] & 1 else 1.8
            limits = [(0.024, L - 0.024)]
            for l, r in self.used[j]:
                limits = [
                    (p, h)
                    for m, n in limits
                    for p, h in [(m, min(n, l - 0.04)), (max(m, r + 0.04), n)]
                    if h - p >= 2.01
                ]
            for p, h in limits:
                fw = min(w, h - p)
                at = max(p + fw / 2, min(q, h - fw / 2))
                yield (
                    score + abs(q - at) * 0.93 + 0.44 * (width - fw) + max(0, 3.85 - fw) * 1.5,
                    int(j),
                    at,
                    fw,
                )

    def fit(self, row, dist=24, allowed=None):
        best = min(self.candidates(row, dist, allowed), default=None)
        if not best:
            return
        score, j, t, w = best
        X, Z, U, V, L = self.segments[j]
        l = t - w * 0.5
        r = t + w * 0.5
        ax, az, bx, bz = [round(float(c), 3) for c in [X + l * U, Z + l * V, X + r * U, Z + r * V]]
        self.used[j].append([l, r])
        return [self.owners[j], ax, az, bx, bz], score, j


def catalogue(out, old, extra, layers):
    s = Frontages(layers, out, old, extra)
    remapped = []
    miss = []
    d = []
    for i, r in enumerate(shops["rows"]):
        if r[3] not in old:
            continue
        match = s.fit(r)
        if not match:
            match = s.fit(r, 43)
        if not match:
            miss.append([i, r])
            continue
        change, weight, j = match
        ax, az, bx, bz = change[1:]
        disp = round(math.hypot((bx + ax - r[6] - r[4]) * 0.5, (az + bz - r[5] - r[7]) * 0.5), 2)
        d.append((disp, round(weight, 2), r[0], i, change, r[3:8]))
        remapped.append([i, *change])
    print(
        "store fits",
        len(remapped),
        "miss",
        len(miss),
        "displaced",
        np.percentile([r[0] for r in d], [50, 90, 99, 100]),
    )
    print([r[1][0] for r in miss][:15])
    print("farthest", [(r[2], r[0]) for r in sorted(d, reverse=True)[:9]])
    print("extras", len(s.extra), "first", s.firstextra)
    Path("survey/fit.json").write_text(fmt([remapped, s.extra]))
    Path("survey/issues.json").write_text(fmt([miss, sorted(d, reverse=True)]))


# pack
"""Convert city geometry into an indexed, streaming representation.
No catalog fields identifying people, addresses or owners are emitted.
"""

styles = {
    "BOS-SVW9N": 18,
    "BOS-2TDFM": 19,
    "BOS-UKVLD": 20,
    "BOS-P65JM": 21,
    "BOS-KBIA4": 22,
    "BOS-1WKHX": 23,
    "BOS-73AP7": 24,
    "BOS-MFQR8": 25,
    "BOS-1O3AX": 14,
    "BOS-1WFBY": 14,
    "BOS-P19FP": 14,
    "BOS-TFWV6": 3,
    "BOS-O0J6Z": 10,
    "BOS-S6ZGT": 11,
    "BOS-G7KSM": 12,
    "BOS-P7Y4F": 12,
    "BOS-168OQ": 11,
    "BOS-HSLJV": 9,
    "BOS-CTMOR": 3,
    "BOS-EV5N9": 9,
    "BOS-EWCFB": 11,
    "BOS-NQ2QS": 9,
    "BOS-CEB1L": 9,
    "BOS-PRY80": 9,
    "BOS-DF4OD": 12,
    "BOS-2ZWRN": 10,
}


def character(k, n, x, z, h, a, meta, seed):
    if k[:9] in styles:
        return styles[k[:9]]
    i, c, wall, level, year, style = meta
    cam = k.startswith("CAM")
    wood = wall in ("clapboard", "shingle", "vinyl")
    if i != None and building[i].get("n"):
        n += " " + building[i]["n"]
    old = year and year < 1935
    brick = wall == "brick"
    if h < 5.4 and a < 81 or c == "garage" and h < 6:
        return 17
    if (
        re.search(r"church(?! (?:st|street))|cathedral|parish|chapel|temple |synagogue", n, re.I)
        and h > 8
        and a > 135
    ):
        return 15 if seed % 3 else 14
    if c == "garage" and a > 220 or "GARAGE" in style and h < 35:
        return 16
    if c == "stadium":
        return 24
    if wall == "glass" and h > 14 and not old:
        return 11 + seed % 2
    if h > 92:
        if old:
            return 3
        return 9 + seed % 4 if year < 1996 else 11 + seed % 2
    if a > 1800 and h < 15 and (c == "industrial" or z > 2010 or x < -4880):
        return 13
    if 290 < x < 1100 and -785 < z < -228 and h < 26:
        if wood:
            return 6
        if wall in ("stone", "concrete", "stucco"):
            return 3
        return 0 if seed % 3 else 1
    if h > 38:
        if old:
            return 3 if wall == "stone" or seed % 3 else 4
        if brick:
            return 4
        if year >= 2002:
            return [11, 12, 9][seed % 3]
        return 9 + seed % 2
    if wood:
        return 6 + int(wall == "shingle")
    if c == "industrial":
        return 4 if brick or old else 13
    if c in ["university", "school", "hospital", "college"]:
        if brick or old:
            return 4 if seed % 3 else 0
        if year >= 1990:
            return 11 + seed % 2
        if h > 19:
            return [4, 9, 3, 4][seed % 4]
        return 0 if seed % 2 else 3
    if wall == "stone":
        return 3 if h > 17 else 2
    if wall == "stucco":
        return 8
    if wall in ("block", "concrete"):
        return 9 if h > 14 else 8
    if -1580 < x < 410 and -300 < z < 1420 and h < 27:
        if brick:
            return [0, 1, 1, 4][seed % 4]
        if a < 320:
            return [0, 1, 2, 5, 0, 2][seed % 6]
        if h > 20 and not old:
            return [3, 4, 9, 10][seed % 4]
        return [0, 1, 2, 3, 4, 5][seed % 6]
    if brick and h < 23 and a < 440:
        return 0 if seed % 3 else 1
    if brick:
        return 4
    if a > 500 and h > 18 and year >= 1990:
        return 9 + seed % 4
    if (cam or z > 2010 or x < -2850 or z < -1520) and a < 285 and h < 15.8:
        return [6, 6, 6, 7, 0, 6, 7, 6, 6, 8][seed % 10]
    if a > 950 and h < 9:
        return 13
    if a < 480 and h < 19:
        return [0, 0, 1, 1, 4, 5, 3][seed % 7]
    return [3, 4, 4, 9][seed % 4]


def attributes(m, r, profile, gg):
    k, n, _, _, p, *_ = m
    fid, x, z, g, high, poly, verts, F, ids, planes = r
    key = zlib.crc32(k.encode())
    h = high - g
    a = p.area
    t = character(k, n, x, z, h, a, profile, key)
    n = profile[3]
    # The height of the street wall usually excludes dormers, water tanks,
    # cupolas and antennae. Choose the longest continuous rise on this address.
    eave = h
    if len(planes):
        spans = planes[:, 5] - gg
        base = planes[:, 4] - gg
        w = np.hypot(planes[:, 2] - planes[:, 0], planes[:, 3] - planes[:, 1])
        ok = (base < 1.7) & (spans > h * 0.56)
        if ok.any():
            idx = np.where(ok)[0]
            eave = spans[idx[np.argmax(w[idx] * np.minimum(spans[idx], h * 0.94))]]
    target = (
        3.21
        if t in (0, 1, 5, 6, 7)
        else 3.67
        if t in (2, 3, 4, 8)
        else 3.04
        if t == 16
        else 4.11
        if t in (10, 11, 12, 13)
        else 3.81
    )
    # Inferred levels are only accepted when their pitch fits the wall.
    if not n or n > 70 or eave / n < 2.61 or eave / n > 4.7 or h > 38:
        n = max(1, round((eave - 0.28) / target))
    else:
        n = round(n)
    step = round(max(2.72, min(4.83, (eave - 0.22) / max(1, n))), 2)
    special = {
        18: 7.01,
        19: 6.39,
        20: 7.2,
        21: 4.04,
        22: 4.25,
        23: 5.66,
        24: 5.87,
        25: 4.23,
        14: 5.96,
        15: 5.54,
    }
    return t, int(special.get(t, step) * 100 + 0.5), int(key % 32000)


def pack():
    t0 = time.time()
    out, old, extras = both()
    layers = frames()
    remapped, extra = json.loads(Path("survey/fit.json").read_bytes())
    profiles = (
        json.loads(Path("survey/profile.json").read_bytes())
        if Path("survey/profile.json").exists()
        else [(None, "", "", 0, 0, "")] * len(out)
    )
    f = np.load("survey/facing.npz")
    flags = f["flags"]
    gg = f["ground"]
    g = io.BytesIO()
    meta = fmt(
        dict(
            v=4,
            original=len(building),
            retired=sorted(old),
            count=len(out),
            extra=extra,
            shops=remapped,
        )
    ).encode()
    g.write(struct.pack("<I", len(meta)))
    g.write(meta)
    g.write(b" " * (len(meta) % 2))
    base = 0
    stats = Counter()
    look = {}
    for j, (m, r, profile) in enumerate(zip(out, layers, profiles)):
        k = m[0]
        fid, x, z, ground, high, poly, verts, F, ids, planes = r
        t, space, seed = attributes(m, r, profile, gg[base : base + len(planes)])
        stats[t] += 1
        nv = len(verts)
        nf = len(F)
        nw = len(planes)
        look[k[:9]] = [j, fid, t, space, x, z]
        g.write(
            struct.pack(
                "<hhhhhHHHHHHH",
                x,
                z,
                round(ground * 100),
                round(high * 100),
                space,
                t,
                seed,
                nv,
                nf,
                nw,
                len(poly),
                0,
            )
        )
        g.write(verts.astype("<i2").tobytes())
        g.write(F.astype("u1" if nv <= 256 else "<u2").tobytes())
        if g.tell() % 2:
            g.write(b"\0")
        g.write(ids.astype("u1" if nw < 256 else "<u2").tobytes())
        if g.tell() % 2:
            g.write(b"\0")
        if nw:
            walls = np.empty((nw, 8), dtype="<i2")
            walls[:, :6] = np.rint((planes - [x, z, x, z, 0, 0]) * 50)
            walls[:, 6] = np.rint(gg[base : base + nw] * 100)
            walls[:, 7] = flags[base : base + nw]
            base += nw
            g.write(walls.tobytes())
        for ps in poly:
            pts = np.rint((np.asarray(ps) - [x, z]) * 10).astype("<i2")
            g.write(struct.pack("<H", len(pts)))
            g.write(pts.tobytes())
    print("size", g.tell(), "stats", stats, "in", round(time.time() - t0, 1), flush=True)
    Path("survey/lookup.json").write_text(fmt(look))
    dest = Path("intermediate.bin")
    dest.write_bytes(gzip.compress(g.getvalue(), compresslevel=5, mtime=0))
    print(dest, dest.stat().st_size, "in", round(time.time() - t0, 1), flush=True)


def build():
    clip = Polygon(more["driveArea"]).buffer(56)
    sh.prepare(clip)
    for path in sorted(Path("survey").glob("??.zip")):
        cache(path.stem, clip)
    select3d()
    merge()
    out, old, extra = both()
    prepare(out, "survey/frames.pkl")
    layers = frames()
    facade(layers, out, old)
    profiles(out)
    catalogue(out, old, extra, layers)
    pack()


if __name__ == "__main__":
    build()
