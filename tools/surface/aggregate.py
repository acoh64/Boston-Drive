"""Deterministic scalar material fields for the road shader.

The first two planes are diffuse reflectance and relief on a 1.536 m
square. The remaining three planes describe the depth of fissures in a
12.8 m square, wheel-track fatigue and the seam of a rubberized seal.
No photographic source data is used.
"""
from pathlib import Path
import math
import gzip
import numpy as np
from scipy.ndimage import gaussian_filter, distance_transform_edt
from scipy.spatial import cKDTree

rng = np.random.default_rng(4421841)
uniform = rng.uniform
clip = lambda x: np.clip(x, 0., 1.)


def noise(n, radius):
    v = gaussian_filter(rng.standard_normal((n, n)), radius, mode='wrap')
    return v/v.std()


def cells(n, sites, warp):
    # Euclidean distance to a randomly fractured nearest edge, with
    # per-stone identity, face direction and surface normals.
    P = uniform(0, n, (sites, 2))
    tree = cKDTree(P, boxsize=n)
    pos = np.moveaxis(np.indices((n, n)).astype(float), 0, -1)
    for k in [0, 1]:
        for size, strength in warp:
            pos[:, :, k] += noise(n, size)*strength
    d, i = tree.query(pos, k=2)
    offset = (pos - P[i[:, :, 0]] + n*.5) % n - n*.5
    return d[:, :, 0], d[:, :, 1]-d[:, :, 0], i[:, :, 0], offset


def asphalt(n):
    # Mixed angular crushed stone in a finer binder. Elevations in mm.
    d, gap, index, delta = cells(n, 25827, [(.45, .122), (1.16, .238)])
    stone = clip(1.067*gap-.117)*clip(uniform(2.085, 5.6, 25827)[index]-d)
    sand = noise(n, .417)
    binder = noise(n, 4.375)
    tilt = np.sum(delta*uniform(-.182, .182, (25827, 2))[index], axis=2)
    shine = rng.beta(1.03, 2.073, 25827)[index]
    tint = np.where(rng.random(25827)[index] < .046, 1.24, 0.)
    albedo = (.652 + .074*binder + .183*sand)
    albedo += stone*(.283 + .876*shine + tilt*.242 + .117*noise(n, .14) + tint)
    albedo += rng.random((n, n))**24 * .76
    h = .093*sand+.134*binder+stone*(.563+tilt+.431*shine)
    h += uniform(-.095, .095, (n, n))
    brightness = np.rint(clip((albedo-.023)/2.29)*127).astype('u1')*2
    height = np.rint(clip((h+.736)/2.322)*63).astype('u1')*4
    return brightness, height


def lines(n, tar=False):
    strokes = []
    def branch(x, y, a, length, width, depth):
        if length < 4:
            return
        count = max(3, int(length/uniform(4.5, 14.1)))
        aim = a
        for i in range(count):
            length1 = length/count
            aim += uniform(-.184, .184)
            a += uniform(-.532, .532) + (aim-a)*.271
            if depth and i > 1 and uniform() < (.083 if tar else .157):
                b = a+rng.choice([-1, 1])*uniform(.461, 1.31)
                branch(x, y, b, min(133, length*uniform(.124, .421)), width*.677, depth-1)
            X = x + length1*math.cos(a)
            Y = y + length1*math.sin(a)
            r = width*(.316+.838*math.sin(math.pi*(i+.5)/count))
            strokes.append((x, y, X, Y, r))
            x, y = X, Y
    for i in range(14 if tar else 117):
        x, y = uniform(0, n, 2)
        branch(x, y, uniform(-math.pi, math.pi), uniform(109, 464) if tar else 23+349*uniform()**2,
               uniform(1.91, 4.11) if tar else uniform(.417, 1.58), 1 if tar else 3)
    surface = np.zeros((n, n))
    rough = noise(n, .56)
    for x, y, X, Y, r in strokes:
        u, v = X-x, Y-y
        a, b = int(min(x, X)-r-2), int(min(y, Y)-r-2)
        F, H = np.ogrid[a:int(max(x, X)+r+3), b:int(max(y, Y)+r+3)]
        t = clip(((F-x)*u+(H-y)*v)/(u*u+v*v))
        E = np.hypot(F-x-u*t, H-y-v*t)
        p = (F % n, H % n)
        f = clip(r + .45 - E + rough[p]*.237)*min(1., r*1.61)
        surface[p] = np.maximum(surface[p], f)
    return surface


def fissures(n):
    p = lines(n)
    seal = lines(n, True)
    d, gap, i, delta = cells(n, 3627, [(.58, .32), (2.97, 1.01), (11.8, 2.66)])
    stress = clip(.654 + .249*noise(n, 27.6) + .133*noise(n, 7.6))
    fractures = clip(1.716-gap*1.07) * stress
    joint = .664*gaussian_filter(p, .521, mode='wrap')+.319*p
    joint += .181*gaussian_filter(p, 2.05, mode='wrap')
    seal *= .942+.042*noise(n, .923)
    return [np.rint(63*clip(f)).astype('u1')*4 for f in (joint, fractures, seal)]


if __name__ == '__main__':
    fields = [*asphalt(768), *fissures(1024)]
    payload = gzip.compress(b''.join(a.tobytes() for a in fields), compresslevel=9, mtime=0)
    (Path(__file__).resolve().parents[2]/'dist'/'aggregate.bin').write_bytes(payload)
    print('Reflectance, mm relief, fractures, fatigue, seams',
          [round(x.mean(), 1) for x in fields], len(payload), 'bytes')
