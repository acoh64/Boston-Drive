"""Spatial join of Cambridge and Beacon Hill architecture onto Boston Drive."""
import argparse
from collections import Counter, defaultdict
import csv
import gzip
import json
from pathlib import Path

import numpy as np
import shapely as sh


HERE = Path(__file__).resolve().parent
DIST = HERE.parents[1] / 'dist'
ROOFS = {'flat', 'gable', 'hip', 'mansard', 'shed', 'gambrel'}
WALLS = {'brick', 'clapboard', 'vinyl', 'stucco', 'glass', 'stone',
         'shingle', 'concrete', 'metal', 'block'}


def valid(g):
    bad = ~sh.is_valid(g)
    g[bad] = sh.make_valid(g[bad])
    return g


def load(cache, name):
    features = json.loads((cache/(name+'.geojson')).read_text())['features']
    g = sh.from_geojson([json.dumps(f['geometry']) for f in features])
    g = sh.transform(g, lambda x, y: ((x+71.075)*82290, (42.354-y)*111150),
                     interleaved=False)
    return valid(g), [f['properties'] for f in features]


def overlap(left, right):
    """Descending overlap areas in square metres, dropping boundary slivers."""
    i, j = sh.STRtree(right).query(left, predicate='intersects')
    areas = sh.area(sh.intersection(left[i], right[j]))
    table = defaultdict(list)
    for k in np.argsort(-areas):
        if areas[k] <= 1:
            break
        table[int(i[k])].append((int(j[k]), float(areas[k])))
    return table


def num(value, low, high):
    v = float(str(value or '').strip() or 0)
    if not low <= v <= high:
        return 0
    return int(v) if v.is_integer() else round(v, 2)


def metres(feet):
    return num(float(feet or 0)*.3048, 1.8, 120)


def mode(items, default=''):
    cnt = Counter(x for x in items if x)
    return min(cnt, key=lambda x: (-cnt[x], x)) if cnt else default


def compatible(n, height):
    return not n or not height or (2.15*n-1.5 <= height <= 5*n+3)


def cam_wall(source):
    for token, value in [('BRICK','brick'), ('CLAP','clapboard'), ('VINYL','vinyl'),
                         ('STUCCO','stucco'), ('BLOCK','block'), ('PANEL','concrete'),
                         ('GLASS','glass'), ('STONE','stone'), ('SH','shingle'),
                         ('METAL','metal')]:
        if token in source.upper():
            return value
    return ''


def cam_records(path):
    records, years = defaultdict(list), defaultdict(list)
    with path.open() as src:
        for row in csv.DictReader(src):
            key = row['map_lot']
            epoch = num(row['condition_yearbuilt'], 1600, 2026)
            if epoch:
                years['-'.join(key.split('-')[:2])].append(epoch)
            # A condo unit's own number of floors is not the building's.
            if key.count('-') != 1 or row['propertyclass'] in ('CONDOMINIUM', 'CNDO LUX'):
                continue
            n = num(row['exterior_numstories'], 1, 40)
            style = row['exterior_style'].upper()
            material = cam_wall(row['exterior_walltype'])
            roof = row['exterior_rooftype'].lower()
            if n or material or roof:
                records[key].append((material, n, roof if roof in ROOFS else '', epoch, style))
    return records, years


def cambridge(cache, game):
    b, t = load(cache, 'Buildings')
    p, lots = load(cache, 'ParcelsFY2027')
    parcels = overlap(b, p)
    attrs, years = cam_records(cache/'Cambridge.csv')
    for i, parts in overlap(game, b).items():
        j, area = parts[0]
        item = t[j]
        if area < .65*game[i].area or item['TYPE'] not in ('BLDG','OUTBLDG','CONSTRUCT','GAS-STATION'):
            continue
        eave = metres(item.get('ELEV_GL'))
        peak = metres(item.get('TOP_GL'))
        if peak and eave > peak:
            # Discard impossible measurements. Ignore decimetre rounding noise.
            if eave - peak <= .35:
                eave = peak
            else:
                eave = 0
        if peak and eave and peak - eave > max(10, .65*peak):
            eave = 0
        wall = roof = style = ''
        stories = year = 0
        if item['TYPE'] != 'OUTBLDG':
            for k, coverage in parcels[j]:
                if coverage < .13*b[j].area:
                    break
                key = lots[k]['ML']
                if key == '---':
                    continue
                target = (eave+peak)/2 if eave and peak else peak or eave
                def fit(rec):
                    height = rec[1]*3.36
                    return abs(height-target) if target and height else 99
                if attrs[key]:
                    wall, stories, roof, year, style = min(attrs[key], key=fit)
                    if not compatible(stories, target):
                        stories = 0
                year = year or mode(years[key], 0)
                break
        values = [wall, stories, roof, eave, peak, year, style]
        if any(values):
            yield i, ['c', *values, 0, []]


def boston_assessment(rows):
    # Fold duplicate parcel geometries (e.g. multiple apartments).
    def dominant(key):
        return mode(r[key] for r in rows)
    wall = {'B':'brick', 'V':'brick', '01':'brick', '02':'stone', '03':'concrete',
            '06':'glass', '05':'glass', 'F':'clapboard', 'M':'vinyl',
            'S':'stucco', 'C':'clapboard'}.get(dominant('ext_fnished').split(' - ')[0], '')
    roof = dominant('roof_structure').split(' - ')[-1].lower()
    year = num(dominant('yr_built'), 1600, 2026)
    code = dominant('bldg_type').split(' - ')[0]
    style = {'RM':'ROW', 'RE':'ROW-END', 'MR':'MID RISE', 'LR':'LOW RISE',
             'HR':'HIGH RISE', 'TH':'TOWNHOUSE', 'CV':'CONVENTIONAL',
             'SD':'SEMIDETACHED', 'FS':'FREE STANDING',
             '111':'APARTMENT', '112':'APARTMENT', '113':'APARTMENT',
             '114':'APARTMENT'}.get(code, '')
    floors = num(rows[0]['res_floor'], 1, 40) if len(rows)==1 else 0
    return [wall, floors, roof if roof in ROOFS else '', 0, 0, year, style]


def boston_features(item, assessment):
    wall, fallback, roof, _, _, year, style = assessment
    n = num(item['part_floors'], 1, 40) or fallback
    eave, peak, previous, part = [metres(item[k]) for k in (
        'elevation_ground_level','top_ground_level','building_height_2010','part_height')]
    # Boston's eave and peak readings can be shared by a whole block on a
    # hillside, including towers. Prefer a credible local height in that case.
    local = next((h for h in [previous, part] if h and compatible(n,h)), 0)
    if eave and peak and eave > peak:
        peak = 0
    if local and (not eave or abs(eave-local) > max(2.2, local*.17)):
        eave = local
    if not compatible(n,eave or peak):
        if eave and previous and abs(eave-previous) < 2:
            n = 0
        else:
            eave = peak = 0
    if peak and (not compatible(n,peak) or (eave and not eave <= peak <= eave+6)):
        peak = 0
    return [wall, n, roof, eave, peak, year, style]


def representative(parts):
    """Weighted median for floors and heights, plurality for categorical data."""
    result = []
    for col in range(7):
        counts = Counter()
        for area, values in parts:
            if values[col]:
                counts[values[col]] += area
        if col in (0,2,6):
            result.append(counts.most_common(1)[0][0] if counts else '')
        else:
            half = counts.total()/2
            v = 0
            for v in sorted(counts):
                half -= counts[v]
                if half <= 0:
                    break
            result.append(v)
    if result[4] and (result[4]<result[3] or result[4]>result[3]+6):
        result[4] = 0
    if not compatible(result[1], result[3]):
        result[1] = 0
    return result


def frontage_count(g, homes):
    """Count distinct house centres along the long side of an attached block."""
    if len(homes) < 2:
        return 0
    # GEOS can emit divide warnings while testing parallel hull edges.
    with np.errstate(divide='ignore', invalid='ignore'):
        ring = sh.get_coordinates(sh.oriented_envelope(g))
    if len(ring) != 5 or not np.isfinite(ring).all():
        return 0
    dirs = np.diff(ring, axis=0)
    lengths = np.linalg.norm(dirs, axis=1)
    if max(lengths) < 10 or min(lengths) < 4:
        return 0
    axis = dirs[lengths.argmax()] / max(lengths)
    pts = np.array([h[:2] for h in homes])
    # For a pair of attached houses the long dimension may be their depth.
    if len(homes)==2:
        return 2 if np.linalg.norm(pts[0]-pts[1])>=4 else 0
    projected = sorted(pts @ axis)
    starts = [projected[0]]
    for t in projected[1:]:
        if t-starts[-1] >= 4:
            starts.append(t)
    n = len(starts)
    return n if n>=2 and 4 <= max(lengths)/n <= 15 else 0


def beacon(cache, game):
    b, data = load(cache, 'Boston')
    p, parcel_records = load(cache, 'Assess')
    boundary = max(load(cache, 'Beacon')[0][0].geoms, key=lambda g:g.area)
    outline = [[round(x,1),round(z,1)] for x,z in boundary.exterior.coords[:-1]]
    if not sh.Polygon(outline).is_valid:
        raise ValueError('Invalid neighborhood boundary')
    (HERE/'beaconBoundary.json').write_text(json.dumps(outline,separators=(',',':'))+'\n')
    keys = np.where(sh.contains(boundary, sh.point_on_surface(game)))[0]
    grouped = defaultdict(list)
    for polygon, values in zip(p, parcel_records):
        grouped[polygon].append(values)
    parcels = np.array(list(grouped))
    attrs = [boston_assessment(rows) for rows in grouped.values()]
    links = overlap(b, parcels)
    empty = ['',0,'',0,0,0,'']
    projected = []
    for j, item in enumerate(data):
        parcel = links[j][0][0] if links[j] and links[j][0][1] >= .3*b[j].area else None
        values = boston_features(item, attrs[parcel] if parcel is not None else empty)
        projected.append((parcel, values))
    for i, matches in overlap(game[keys], b).items():
        idx = int(keys[i])
        g = game[idx]
        if sum(s for j,s in matches) < .45*g.area:
            continue
        parts, homes, seen = [], [], set()
        for j, area in matches:
            if data[j]['iel_type'] != 'BLDG' or area < 9:
                continue
            parcel, values = projected[j]
            parts.append((area, values))
            if parcel in seen or area < max(.35*b[j].area, 29) or b[j].area > 380:
                continue
            if (values[1] and values[1]<2) or values[1]>7:
                continue
            if parcel is not None:
                seen.add(parcel)
            c = b[j].intersection(g).centroid
            homes.append([round(c.x,1),round(c.y,1),*values])
        if not parts:
            continue
        values = representative(parts)
        count = frontage_count(g, homes)
        if any(values):
            yield idx, ['b', *values, count, homes if count else []]


def verify(city, rows):
    seen = set()
    for row in rows:
        i, x, z, n, district, wall, stories, roof, eave, peak, year, style, count, parts = row
        p = city[i]['p']
        assert i not in seen and p[0]==[x,z] and len(p)==n
        assert district in ('b','c') and count<=len(parts)
        seen.add(i)
        for w, s, r, e, h, y, t in [row[5:12], *[part[2:] for part in parts]]:
            assert (not w or w in WALLS) and (not r or r in ROOFS)
            assert 0 <= s <= 40 and (not y or 1600 <= y <= 2026)
            assert 0<=e<=120 and 0<=h<=120 and (not h or h>=e)
            assert isinstance(t, str) and len(t)<32
    for district, minimum in [('c',13000),('b',450)]:
        group = [row for row in rows if row[4]==district]
        print(district, len(group), 'buildings')
        for col, label in enumerate('wall stories roof eave peak year style divided centres'.split(), 5):
            print(' ', label, sum(bool(row[col]) for row in group))
        print('  house centres', sum(len(row[13]) for row in group))
        print('  walls', Counter(row[5] for row in group))
        print('  roofs', Counter(row[7] for row in group))
        if len(group)<minimum:
            raise ValueError('Low coverage, check the source geometry')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    city = json.loads((DIST/'city.json').read_text())['buildings']
    path = DIST/'facades.bin'
    if args.check:
        verify(city,json.loads(gzip.decompress(path.read_bytes())))
        return
    if not args.cache:
        parser.error('Provide --cache or --check')
    game = valid(np.array([sh.Polygon(b['p']) for b in city]))
    rows = []
    for join in [cambridge, beacon]:
        for i, features in join(args.cache, game):
            p = city[i]['p']
            rows.append([i,*p[0],len(p),*features])
    rows.sort()
    verify(city, rows)
    payload = json.dumps(rows,separators=(',',':'),allow_nan=False).encode()
    path.write_bytes(gzip.compress(payload,mtime=0))
    print(len(payload), 'bytes plain,', path.stat().st_size, 'compressed')


if __name__ == '__main__':
    main()
