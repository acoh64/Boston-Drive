import json
import sys
from pathlib import Path
from urllib.parse import urlencode

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "facades"))
from fetch import BOSTON, request


def tiles(folder, ids, url):
    root = Path(folder)
    root.mkdir(exist_ok=True)
    for k in ids.split():
        dest = root / (k + ".zip")
        if dest.exists():
            continue
        print("Fetching", dest, flush=True)
        b = request(url.format(*k))
        if not b.startswith(b"PK"):
            raise ValueError(dest)
        dest.write_bytes(b)


tiles(
    "survey",
    "D3 D4 D5 E3 E4 E5 F4 F5 F6 G2 G4 G5 G6 H2 H3 H4 H5 H6 H7 I2 I3 I4 I5 I6 I7 J2 J3 J4 J5 J6 K3 K4 K5 K6",
    "https://maps.bostonplans.org/3d/Bos3d_BldgModels_20260624_OBJ/BOS_{}_{}_BldgModels_OBJ.zip",
)
tiles(
    "camb",
    "E4 F4 G4 C3 D3 E3 F3 G3 H3 C2 D2 E2 F2 C1 D1 E1",
    "https://cambmagisdata.blob.core.windows.net/camb3d/Camb3D_{}-{}_2023_Bulding_Models_OBJ.zip",
)
for label, service, fields in [
    ("parts", "DOIT_buildings/MapServer/2", "part_floors,part_height"),
    (
        "year",
        "PROPERTY_ASSESSMENT_PARCEL_JOIN_FY26/MapServer/0",
        "bldg_type,res_floor,yr_built,roof_structure,ext_fnished",
    ),
]:
    page = 1800
    for offset in range(0, 160000, page):
        path = Path(f"survey/{label}{offset}.json")
        if not path.exists():
            params = dict(
                geometry="-71.145,42.317,-71.017,42.383",
                geometryType="esriGeometryEnvelope",
                inSR=4326,
                outFields="objectid," + fields,
                outSR=4326,
                f="geojson",
                orderByFields="objectid",
                resultOffset=offset,
                resultRecordCount=page,
                geometryPrecision=7,
            )
            url = BOSTON + "Assessing/" + service + "/query?" + urlencode(params)
            b = request(url)
            if "features" not in json.loads(b):
                raise ValueError(b[:200])
            path.write_bytes(b)
        d = json.loads(path.read_bytes())
        print(path, len(d["features"]), flush=True)
        if len(d["features"]) < page and not d.get("exceededTransferLimit"):
            break
