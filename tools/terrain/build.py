"""Resample public USGS 3DEP ground elevations for Boston Drive.

Use Python 3.12 with NumPy, SciPy, Pillow (libtiff) and Shapely 2.
See README.md for units, sources, surface assumptions and repro steps.
"""
import argparse
import hashlib
from io import BytesIO
import json
from pathlib import Path
import struct
from urllib.request import Request, urlopen

import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
import shapely as sh


DIST = Path(__file__).resolve().parents[2] / 'dist'
URL = ('https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/'
       'historical/n43w072/USGS_13_n43w072_20260323.tif')
# Only the header and three short runs of compressed tiles are needed.
CHECKSUMS = {
    'header.tif': 'c6794cb5d1da656a6e4361a2bc3893656f10ff0390b073e146511032512229a8',
    'row12.lzw': '9937bdcc22d15c5a75908c0c88a041316d616cea951c756bdbf84eefc1f19d5f',
    'row13.lzw': '71277665b6bd0ca50829e941d438062ed0981bd4cfaf4d6a3784af548a1c054b',
    'row14.lzw': 'b138d8269e67b794c2b4044c8f59ff7469ca39ac30c6a949fdbebb18dcb707be',
}
X0, Z0, SPACING, WIDTH, HEIGHT = -7872, -7920, 12, 1200, 1024


def part(cache, name, start, end):
    path = cache / name
    if path.exists():
        data = path.read_bytes()
    else:
        req = Request(URL, headers={'Range': f'bytes={start}-{end-1}'})
        with urlopen(req, timeout=90) as response:
            if response.status != 206:
                raise RuntimeError('Expected partial content from the USGS tile archive')
            data = response.read(end - start)
    if len(data) != end - start or hashlib.sha256(data).hexdigest() != CHECKSUMS[name]:
        raise ValueError(f'Unexpected USGS tile bytes in {path}')
    if not path.exists():
        path.write_bytes(data)
    return data


def decode(chunk):
    # Wrap this 512 x 512 tile as a one-strip float32 TIFF. Pillow/libtiff
    # decodes LZW and reverses horizontal floating-point differencing.
    fields = {256: 512, 257: 512, 258: 32, 259: 5, 262: 1, 273: 256, 277: 1,
              278: 512, 279: len(chunk), 284: 1, 317: 3, 339: 3}
    header = struct.pack('<2sHIH', b'II', 42, 8, len(fields))
    for key, value in fields.items():
        field_type = 4 if key in (273, 279) else 3
        header += struct.pack('<HHII', key, field_type, 1, value)
    with Image.open(BytesIO(header.ljust(256, b'\0') + chunk)) as image:
        return np.asarray(image, dtype=np.float64)


def ground(cache, x, z):
    cache.mkdir(parents=True, exist_ok=True)
    # The source is a 10812 x 10812 COG. The header is pinned above.
    # Read the directory only, then decode 15 tiles rather than the full raster.
    Image.MAX_IMAGE_PIXELS = 10812**2
    with Image.open(BytesIO(part(cache, 'header.tif', 0, 131072))) as source:
        tags = source.tag_v2
        lon, lat = tags[33922][3:5]
        dx, dy = tags[33550][:2]
        offsets, sizes = tags[324], tags[325]
        east = source.width - 17 * 512
    tiles = []
    for row in range(12, 15):
        first, last = 22*row + 17, 22*row + 21
        start = offsets[first]
        data = part(cache, f'row{row}.lzw', start, offsets[last] + sizes[last])
        strip = []
        for i in range(first, last+1):
            a = offsets[i] - start
            strip.append(decode(data[a:a+sizes[i]]))
        tiles.append(strip)
    raster = np.block(tiles)[:, :east]
    # Inverse of city.json's local projection, aligned to source pixel centres.
    u = (-71.075 + x / 82290 - lon) / dx - .5 - 17*512
    v = (lat - 42.354 + z / 111150) / dy - .5 - 12*512
    raw = ndi.map_coordinates(raster, [v, u], order=1, mode='nearest')
    raw[x >= 6050] = 0.0  # beyond the eastern map edge, in the harbor
    if not np.isfinite(raw).all() or raw.min() < -20 or raw.max() > 150:
        raise ValueError('Unexpected local elevation range')
    return np.maximum(0, raw)


def sample(h, x, z):
    ij = np.broadcast_arrays((np.asarray(z)-Z0)/SPACING, (np.asarray(x)-X0)/SPACING)
    return ndi.map_coordinates(h, ij, order=1, mode='nearest')


def road_points(city):
    """Sample centre lines every four metres or less, including short links."""
    roads = city['roads']
    segments = np.array([(i, *a, *b) for i, road in enumerate(roads)
                         for a, b in zip(road['p'], road['p'][1:]) if a != b])
    index, x, z, X, Z = segments.T
    length = np.hypot(X-x, Z-z)
    count = np.ceil(length / 4).astype(int)
    mask = np.repeat(np.arange(len(index)), count)
    t = np.concatenate([(np.arange(n)+.5)/n for n in count])
    sx, sz = (1-t)*x[mask] + t*X[mask], (1-t)*z[mask] + t*Z[mask]
    ux, uz = ((X-x)/length)[mask], ((Z-z)/length)[mask]
    rid = index[mask].astype(int)
    widths = np.array([r['w'] for r in roads])[rid]
    spans = np.array([r['b'] for r in roads], dtype=bool)[rid]
    return sx, sz, ux, uz, widths, spans


def shoreline(city, raw, x, z, road):
    wet = np.zeros_like(raw, dtype=bool)
    lakes = np.zeros_like(raw)
    for ring in city['water']:
        poly = sh.Polygon(ring)
        if poly.area < 1500:
            continue
        poly = sh.make_valid(poly)
        sh.prepare(poly)
        l, t, r, b = poly.bounds
        patch = np.s_[max(0, int(t-Z0)//SPACING):int(b-Z0)//SPACING+2,
                      max(0, int(l-X0)//SPACING):int(r-X0)//SPACING+2]
        mask = sh.contains_xy(poly, x[patch], z[patch])
        if mask.any():
            wet[patch] |= mask
            # Inland ponds can be much higher than the harbor.
            lakes[patch][mask] = np.median(raw[patch][mask])
    level = ndi.median_filter(np.where(wet, lakes, raw), size=3)
    level = ndi.gaussian_filter(level, 1.67)
    level[wet] = level[wet]*.2 + lakes[wet]*.8
    # Blend the first few cells at the shore without cutting terraces into
    # steep slopes or transferring a lake level across a retaining wall.
    dist, nearest = ndi.distance_transform_edt(~wet, return_indices=True)
    ramp = np.clip((dist-.15)/3.8, 0, 1)
    ramp = ramp*ramp*(3-2*ramp)
    delta = lakes[tuple(nearest)] - level
    level += delta*(1-ramp)*np.clip((6-np.abs(delta))/2, 0, 1)

    # One continuous sheet serves the road and water. Soften the approaches
    # to mapped river crossings, leaving the middle of broad channels level.
    sx, sz, _, _, _, spans = road
    cross = spans & (sample(dist, sx, sz) < 1.8)
    bridge = np.zeros_like(wet)
    bridge[np.rint((sz[cross]-Z0)/SPACING).astype(int),
           np.rint((sx[cross]-X0)/SPACING).astype(int)] = True
    corridor = ndi.distance_transform_edt(~bridge)
    weight = np.exp(-.5*(corridor/4)**2)
    return level*(1-weight) + ndi.gaussian_filter(level, 4.0)*weight


def fit(level, road):
    sx, sz, ux, uz, width, _ = road
    tree = cKDTree(np.column_stack([sx, sz]))
    # Regularize the difference along each grid edge and diagonal. The
    # target envelope is narrower across the road than along the incline.
    # Its influence tapers within 24 m of the nominal edge of pavement.
    along, across, field = .119, .042, .174
    gz, gx = np.gradient(level, SPACING)
    active = ndi.maximum_filter(np.hypot(gz, gx), size=11) > across
    active[[0,-1]] = False
    active[:,[0,-1]] = False
    row, col = np.where(active)
    i = row * WIDTH + col
    edges = []
    for dz, dx in [(0,1), (1,0), (1,-1), (1,1)]:
        j = i + dz*WIDTH + dx
        step = np.hypot(dx, dz)
        mid = np.column_stack([X0+(col+dx*.5)*SPACING, Z0+(row+dz*.5)*SPACING])
        d, k = tree.query(mid, distance_upper_bound=30)
        mask = d < 30
        limit = np.full(i.shape, field)
        ids = k[mask]
        tangent = (ux[ids]*dx + uz[ids]*dz) / step
        take = np.clip(1 - (d[mask]-width[ids]*.5-5)/19, 0, 1)
        target = np.sqrt((along**2-across**2)*tangent**2 + across**2)
        limit[mask] = (1-take)*field + take*target
        edges.append((i, j, limit*SPACING*step))
    h = level.ravel().copy()
    for _ in range(80):
        for a, b, limit in edges:
            diff = h[b] - h[a]
            sel = np.abs(diff) > limit
            correction = .46*np.sign(diff[sel])*(np.abs(diff[sel])-limit[sel])
            h[a[sel]] += correction
            h[b[sel]] -= correction
    return ndi.gaussian_filter(h.reshape(level.shape), 1.54)


def surface(h, x, z):
    """Match the two triangles per grid cell in relief.js."""
    u = np.clip((np.asarray(x)-X0)/SPACING, 0, WIDTH-1.000001)
    v = np.clip((np.asarray(z)-Z0)/SPACING, 0, HEIGHT-1.000001)
    i, j = u.astype(int), v.astype(int)
    u, v = u-i, v-j
    return np.where(u+v <= 1,
                    h[j,i]*(1-u-v) + h[j,i+1]*u + h[j+1,i]*v,
                    h[j+1,i+1]*(u+v-1) + h[j+1,i]*(1-u) + h[j,i+1]*(1-v))


def validate(h, road):
    sx, sz, ux, uz, _, _ = road
    heights = surface(h, sx, sz)
    gx = (surface(h, sx+1, sz) - surface(h, sx-1, sz))*.5
    gz = (surface(h, sx, sz+1) - surface(h, sx, sz-1))*.5
    pitch = 100*np.abs(gx*ux + gz*uz)
    camber = 100*np.abs(gx*uz - gz*ux)
    print(f'{len(sx):,} road samples, {heights.min():.1f} to {heights.max():.1f} m')
    for label, data in [('Grade', pitch), ('Crossfall', camber)]:
        print(label, 'percent, p50 / p95 / p99 / max', np.round(np.percentile(data, [50,95,99,100]), 2))
        if data.max() > 15.5:
            raise ValueError(f'Check excessive {label}')
    for place, x, z, low, high in [
            ('Mount Vernon, west end', 193, -366, 1, 4),
            ('Mount Vernon at Joy', 817, -483, 27, 31),
            ('Prospect Hill', -1596, -3228, 28, 34),
            ('Harvard Square', -3741, -2151, 4, 7),
            ('Davis Square', -3952, -4776, 6, 10),
            ('Mount Auburn Street', -6066, -2334, 9, 12),
            ('Fresh Pond', -6108, -3372, .5, 2),
            ('Harvard Bridge midpoint', -1338, -51, 0, .15),
            ('Longfellow Bridge midpoint', -55, -839, 0, .15),
            ('Dorchester Heights', 2400, 2340, 35, 42)]:
        height = surface(h, [x], [z])[0]
        print(f'{place}: {height:.2f} m')
        if not low <= height <= high:
            raise ValueError(f'Check elevation at {place}')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--cache', type=Path, help='USGS byte range cache, required to rebuild')
    cli.add_argument('--check', action='store_true', help='only validate the shipped grid')
    args = cli.parse_args()
    city = json.loads((DIST/'city.json').read_text())
    road = road_points(city)
    output = DIST/'relief.bin'
    if args.check:
        data = np.fromfile(output, dtype='<u2').reshape(HEIGHT, WIDTH)
    else:
        if not args.cache:
            cli.error('Supply --cache or --check')
        z, x = np.mgrid[:HEIGHT, :WIDTH]
        x, z = X0+x*SPACING, Z0+z*SPACING
        raw = ground(args.cache, x, z)
        h = fit(shoreline(city, raw, x, z, road), road)
        data = np.rint(h*100).astype('<u2')
    validate(data.astype(float)*.01, road)
    if not args.check:
        data.tofile(output)
    print('Grid SHA-256', hashlib.sha256(data.tobytes()).hexdigest())


if __name__ == '__main__':
    main()
