"""Download public municipal geometry and architecture attributes to a local cache."""
import argparse
import csv
from io import StringIO
import json
from pathlib import Path
import subprocess
from urllib.parse import urlencode


BOSTON = 'https://gis.boston.gov/arcgis/rest/services/'
GITHUB = ('https://raw.githubusercontent.com/cambridgegis/cambridgegis_data/'
          'ffae9d5cc55c6fa295abd7a7a83ee7f1b8853c91/')
SODA = 'https://data.cambridgema.gov/resource/4xjz-zvc9.csv?'
FIELDS = ('map_lot,bldgnum,propertyclass,exterior_style,exterior_numstories,'
          'exterior_walltype,exterior_wallheight,exterior_rooftype,'
          'exterior_roofmaterial,condition_yearbuilt')


def request(url):
    return subprocess.check_output(['curl', '--retry', '2', '--max-time', '90', '-fsSL', url])


def boston(service, fields, **options):
    rows = {}
    page = 1800
    for offset in range(0, 100000, page):
        query = dict(outFields='objectid,' + fields, outSR=4326, f='geojson',
                     orderByFields='objectid', resultOffset=offset, resultRecordCount=page,
                     **options)
        url = BOSTON + service + '/query?' + urlencode(query)
        data = json.loads(request(url))
        if 'features' not in data:
            raise ValueError(data.get('error', service))
        batch = data['features']
        for record in batch:
            key = record['properties']['objectid']
            if key in rows:
                raise ValueError('Repeated record across pages')
            rows[key] = record
        if len(batch) < page and not data.get('exceededTransferLimit'):
            break
    if not rows:
        raise ValueError(service)
    return json.dumps(dict(type='FeatureCollection', features=list(rows.values())),
                      separators=(',', ':')).encode()


def cambridge():
    data = request(SODA + urlencode({'$select': FIELDS, '$limit': 50000}))
    if not 20000 < len(list(csv.DictReader(StringIO(data.decode())))) < 50000:
        raise ValueError('Check Cambridge coverage or pagination')
    return data


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--cache', type=Path, required=True)
    cache = cli.parse_args().cache
    cache.mkdir(parents=True, exist_ok=True)
    area = dict(geometry='-71.0737,42.3555,-71.061,42.3625',
                geometryType='esriGeometryEnvelope', inSR=4326)
    for filename, fetch in [
        ('Buildings.geojson', lambda: request(GITHUB+'Basemap/Buildings/BASEMAP_Buildings.geojson')),
        ('ParcelsFY2027.geojson', lambda: request(GITHUB+'Assessing/FY2027/FY2027_Parcels/'
                                                'ASSESSING_ParcelsFY2027.geojson')),
        ('Cambridge.csv', cambridge),
        ('Boston.geojson', lambda: boston('Assessing/DOIT_buildings/MapServer/2',
            'part_height,part_floors,building_height_2010,elevation_ground_level,'
            'top_ground_level,iel_type', **area)),
        ('Assess.geojson', lambda: boston('Assessing/PROPERTY_ASSESSMENT_PARCEL_JOIN_FY26/MapServer/0',
            'bldg_type,res_floor,yr_built,roof_structure,roof_cover,ext_fnished', **area)),
        ('Beacon.geojson', lambda: boston('Basemaps/basemap_IPS/MapServer/17',
            'name', where="name='Beacon Hill'")),
    ]:
        path = cache / filename
        if not path.exists():
            path.write_bytes(fetch())
        print(filename, path.stat().st_size, flush=True)


if __name__ == '__main__':
    main()
