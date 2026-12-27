"""Bake ground-level openings where mapped roads cross the resort massing.
Run with Python 3 and Shapely 2. Roof outlines and heights are untouched.
"""
import json
from pathlib import Path
from shapely import LineString, Polygon, STRtree, union_all

assets = Path(__file__).resolve().parents[1] / 'vegas' / 'assets'
city = json.loads((assets / 'city.json').read_text())

def pairs(path):
    return list(zip(path[::2], path[1::2]))

lanes = [LineString(pairs(w)).buffer(d/2 + 1.05, quad_segs=3)
         for d,w in city['roads'] if d not in (4,6)]
index = STRtree(lanes)

def cut(path):
    polygon = Polygon(pairs(path)).buffer(0)
    hits = index.query(polygon, predicate='intersects')
    if not len(hits):
        return None
    floor = polygon.difference(union_all([lanes[i] for i in hits])).simplify(.25)
    result = []
    for part in getattr(floor, 'geoms', [floor]):
        if part.area < 3:
            continue
        for ring in [part.exterior, *part.interiors]:
            result.append([round(v, 1) for p in list(ring.coords)[:-1] for v in p])
    return result

data = {}
for i,(_,path) in enumerate(city['buildings']):
    floor = cut(path)
    if floor is not None:
        data[i] = floor
print(len(data), 'building outlines with street clearances')
water = []
for path in city['water']:
    floor = cut(path)
    water.extend([path] if floor is None else floor)
(assets / 'clearance.json').write_text(json.dumps({'floors':data,'water':water}, separators=(',',':'))+'\n')
