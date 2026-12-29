"""Project the library surroundings into a local, metre-based XZ plane.
Usage: python art/campus/extract_site.py [saved OSM map.json]
"""
import json
import math
from pathlib import Path
import sys
import urllib.request
from shapely.geometry import LineString, Polygon, box

SOURCE = "https://api.openstreetmap.org/api/0.6/map.json?bbox=112.9352,28.1505,112.9414,28.1551"
if len(sys.argv) > 1:
    data = json.loads(Path(sys.argv[1]).read_bytes())
else:
    req = urllib.request.Request(SOURCE, headers={"User-Agent": "Xiaoxiang3D-local/0.1"})
    with urllib.request.urlopen(req, timeout=40) as resp:
        data = json.load(resp)

lat, lon = 28.152985, 112.938710
e2 = 0.00669437999014
r = 6378137
f = 1 - e2*math.sin(math.radians(lat))**2
north = r*(1-e2)/f**1.5
east = r*math.cos(math.radians(lat))/math.sqrt(f)
points = {n['id']: (math.radians(lat-n['lat'])*north, math.radians(lon-n['lon'])*east)
          for n in data['elements'] if n['type'] == 'node'}
ways = {w['id']: w for w in data['elements'] if w['type'] == 'way'}
area = box(-168, -145, 182, 170)
features = []


def add(kind, ids, closed=True):
    for key in ids:
        way = ways[key]
        xy = [points[i] for i in way['nodes']]
        shape = (Polygon if closed else LineString)(xy).intersection(area)
        for piece in getattr(shape, 'geoms', [shape]):
            if piece.is_empty:
                continue
            coords = piece.exterior.coords if closed else piece.coords
            features.append(dict(kind=kind, way=key, version=way['version'],
                                 points=[[round(x, 2), round(z, 2)] for x, z in coords]))


add('library', [272333087])
add('park', [382796824, 382796825, 983566666, 1026484208, 1026539897, 1026539903,
             1026922049, 1028640404, 1026958191, 1026922036, *range(1026922042,1026922046)])
add('water', [382863603, 382863560, 1026539904])
add('bicycles', [601858255])
add('street', [382804977, 1026958181, 382863577, 382863584, 382809343, 1025796094], False)
add('bridge', [382807524, 1026958182], False)
add('service', [382816118, 382816117, 382863596, 382863597], False)
add('walk', [382883589, 404079949, 382884732, 382884735, 382884736, 382885966,
             382885967, 1026539905], False)
site = dict(credit="© OpenStreetMap contributors", license="ODbL 1.0",
            source=SOURCE, origin=[lat,lon], x="south", z="west", unit="m", features=features)
out = Path(__file__).resolve().parents[2] / 'src/world/site.json'
out.write_text(json.dumps(site, separators=(',', ':'), ensure_ascii=False)+'\n', encoding='utf8', newline='\n')
