"""Clip the original OSM extract once. Bundled terrain.json is ready to use."""
import json,sys
from pathlib import Path
from shapely import make_valid
from shapely.geometry import Polygon, LineString

source=Path(sys.argv[1])
d=json.loads(source.read_text(encoding="utf-8-sig"))
site=Polygon(d["bound"])
assert site.is_valid
def parts(geom,kind):
    if geom.is_empty: return
    if geom.geom_type==kind:
        if kind=="Polygon":
            assert not geom.interiors
            if geom.area<.25: return
            pts=list(geom.exterior.coords)[:-1]
        else:
            if geom.length<.1: return
            pts=list(geom.coords)
        yield [[round(x,5),round(z,5)] for x,z in pts]
    elif hasattr(geom,"geoms"):
        for sub in geom.geoms: yield from parts(sub,kind)

def areas(p):
    yield from parts(make_valid(Polygon(p)).intersection(site),"Polygon")

d["buildings"]=[b for b in d["buildings"] if b[3] and site.covers(Polygon(b[-1]))]
assert len(d["buildings"])==51, "Review source footprint changes"
d["lakes"]=[[i,q] for i,p in d["lakes"] for q in areas(p)]
d["parks"]=[q for p in d["parks"] for q in areas(p)]
d["roads"]=[[i,t,b,q] for i,t,b,p in d["roads"] for q in parts(LineString(p).intersection(site),"LineString")]
d.pop("houhu",None)
print({k:len(v) for k,v in d.items() if isinstance(v,list)})
Path(__file__).with_name("terrain.json").write_text(json.dumps(d,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
