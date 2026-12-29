"""Project the Xiaoxiang campus into a local, metre-based XZ plane.
Usage: python art/campus/extract_site.py [saved OSM map.json]
"""
import json
import math
import random
from pathlib import Path
import sys
import urllib.request
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from shapely import affinity, prepare

SOURCE = "https://api.openstreetmap.org/api/0.6/map.json?bbox=112.9251,28.149,112.946,28.1665"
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
def line(way):
    return LineString([points[i] for i in way['nodes']])


area = Polygon(line(ways[966198402]))
main = {272333087, 382786880, 382796822, 382796818, 381902395, 1253896187, 1253896188}
features, blocks, exclude, parks, crossings = [], [], [], [], []
levels = {382863583: 5, 382863581: 6, 381902403: 5, 382873097: 6, 1051625136: 4,
          1051625135: 3, 1253865411: 1, 1546451604: 3, 382873118: 2, 1304083515: 3}


def coords(shape):
    return [[round(x, 2), round(z, 2)] for x, z in shape.coords]


def record(kind, way, shape):
    features.append(dict(kind=kind, way=way['id'], version=way['version'],
                         points=coords(shape.exterior if shape.geom_type == 'Polygon' else shape)))


def roof_rows(shape):
    # Follow each building's own long axis. Concave notches and courts stay open.
    corners = shape.minimum_rotated_rectangle.exterior.coords
    a, b = max(zip(corners, corners[1:]), key=lambda pair: math.dist(*pair))
    angle = math.atan2(b[1]-a[1], b[0]-a[0])
    flat = affinity.rotate(shape, -angle, origin=(0, 0), use_radians=True)
    x0, z0, x1, z1 = flat.bounds
    rows = math.ceil((z1-z0)/3)
    depth = (z1-z0)/rows
    for i in range(rows):
        z = z0 + (i+.5)*depth
        cut = LineString([(x0-1, z), (x1+1, z)]).intersection(flat)
        for piece in getattr(cut, 'geoms', [cut]):
            if piece.length < .25:
                continue
            segment = affinity.rotate(piece, angle, origin=(0, 0), use_radians=True)
            yield [*coords(segment)[0], *coords(segment)[-1], round(depth, 3)]


for key, way in sorted(ways.items()):
    t = way.get('tags')
    if not t:
        continue
    path = line(way)
    if not area.intersects(path):
        continue
    if key == 966198402:
        record('boundary', way, area)
    elif 'building' in t and area.contains(path.centroid):
        poly = Polygon(path).buffer(0)
        exclude.append(poly.buffer(4))
        if key in main:
            record('library' if key == 272333087 else 'teaching', way, poly)
            continue
        record('building', way, poly)
        floors = int(t.get('building:levels', levels.get(key, 2 if poly.area < 800 else 5)))
        height = float(t.get('height', floors*3.9))
        blocks.append(dict(way=key, name=t.get('name', ''), floors=floors, height=height,
                           roof=list(roof_rows(poly))))
    elif 'highway' in t:
        if t['highway'] in ('primary', 'secondary'):
            continue
        bridge = t.get('bridge') == 'yes'
        kind = ('bridge' if bridge else 'walk' if t['highway'] in ('path','footway') else
                'service' if t['highway'] == 'service' else 'street')
        for piece in getattr(clipped := path.intersection(area), 'geoms', [clipped]):
            if piece.length < .2:
                continue
            record(kind, way, piece)
            exclude.append(piece.buffer(4 if kind == 'walk' else 6))
            if bridge:
                crossings.append(piece.buffer(5))
    elif path.is_ring:
        shape = Polygon(path)
        if t.get('natural') == 'water':
            record('water', way, shape)
            exclude.append(shape.buffer(2))
        elif t.get('sport'):
            record(t['sport'], way, shape)
            exclude.append(shape.buffer(2))
        elif t.get('amenity') in ('parking', 'bicycle_parking'):
            record('bicycles' if t['amenity']=='bicycle_parking' else 'parking', way, shape)
            exclude.append(shape.buffer(1))
        elif t.get('landuse') in ('grass','forest','meadow') or t.get('leisure') == 'park':
            for piece in getattr(clipped := shape.intersection(area), 'geoms', [clipped]):
                if piece.area > 1:
                    record('park', way, piece)
                    parks.append(piece)
        elif key == 1253896546:
            record('plaza', way, shape)

# The stadium is a multipolygon. Its west stand is also mapped separately
# as way 1304083515. Sample the two boundaries along the same radial lines.
stadium = next(r for r in data['elements'] if r['type']=='relation' and r['id']==17880215)
rings = {m['role']: ways[m['ref']] for m in stadium['members']}
sections = []
for role, way in rings.items():
    record('stadium-'+role, way, line(way))
outer, inner = line(rings['outer']), line(rings['inner'])
exclude.append(Polygon(outer).buffer(3))
exclude.append(Polygon(line(ways[1184141286])).buffer(9))
for i in range(96):
    angle = math.tau*i/96
    ray = LineString([(-419,987),(-419+180*math.cos(angle),987+180*math.sin(angle))])
    cuts = [ray.intersection(edge) for edge in (inner, outer)]
    # At concave corners the same ray can enter, leave, then enter again.
    sections.append([v for cut in cuts for v in coords(min(getattr(cut, 'geoms', [cut]), key=ray.project))[0]])

# Preserve the actual shoreline except at the mapped bridge mouths.
clearance = unary_union(crossings)
for feature in list(features):
    if feature['kind'] == 'water':
        curb = LineString(feature['points']).difference(clearance)
        for piece in getattr(curb, 'geoms', [curb]):
            if piece.length > .2:
                record('bank', ways[feature['way']], piece)

# Seeded planting is scenic infill, never an inventory of real trees.
exclude.extend([box(-145,-94,135,137),box(-145,140,189,380)])
plantable = area.buffer(-4).difference(unary_union(exclude))
prepare(plantable)
rng = random.Random(1229)
trees = []
for park in parks + [area]:
    x0,z0,x1,z1 = park.bounds
    step = 9 if park is not area else 21
    for x in range(math.ceil(x0),math.floor(x1),step):
        for z in range(math.ceil(z0),math.floor(z1),step):
            p = Point(x+rng.uniform(-3,3),z+rng.uniform(-3,3))
            if plantable.contains(p) and park.contains(p):
                trees.append([round(p.x,1),round(p.y,1)])

site = dict(credit="© OpenStreetMap contributors", license="ODbL 1.0",
            source=SOURCE, origin=[lat,lon], x="south", z="west", unit="m",
            features=features, blocks=blocks, trees=trees,
            stadium=dict(relation=stadium['id'],version=stadium['version'],sections=sections))
out = Path(__file__).resolve().parents[2] / 'src/world/site.json'
out.write_text(json.dumps(site, separators=(',', ':'), ensure_ascii=False)+'\n', encoding='utf8', newline='\n')
