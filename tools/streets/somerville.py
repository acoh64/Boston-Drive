"""Extract position, meter head count and bin style from the public surveys."""
from pathlib import Path
import json
import sys
import shapefile
from pyproj import Transformer

folder = Path(sys.argv[1])
convert = Transformer.from_crs(2249, 4326, always_xy=True).transform
def read(name):
    with shapefile.Reader(str(folder / (name + '.zip'))) as layer:
        for p in layer.iterShapeRecords():
            lon, lat = convert(*p.shape.points[0][:2])
            yield round((lon + 71.075) * 82290, 2), round((42.354 - lat) * 111150, 2), p.record

places = dict(
    meters=[[x,z,r.POLETYPE == 'Double'] for x,z,r in read('somMeters') if r.STATUS == 'Active'],
    bins=[[x,z,r.Type] for x,z,r in read('somTrash')]
)
(folder/'somerville.json').write_text(json.dumps(places))
print(len(places['meters']), 'active meter poles and', len(places['bins']), 'receptacles')
