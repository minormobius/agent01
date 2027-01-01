"""The ground the map stands on: slopes, heights, coasts and rivers of the Near East.

  terrain  AWS Terrain Tiles (Terrarium, zoom 7): SRTM, GMTED2010, ETOPO1 (public domain sources, courtesy of Mapzen/Tilezen)
  vectors  Natural Earth 1:10m land, rivers, lakes (public domain)

  python3 ur/tools/build-land.py --tiles <dir of 7_x_y.png> --ne <dir of the three zips>

Writes ur/data/slope.webp (west-east slope over north-south slope, one grey picture), height.webp, land.json.
Slopes, not heights, so the page can move the light. Web Mercator throughout.
"""
import argparse, json, math, os, zipfile, io
import numpy as np
from PIL import Image
import shapefile
from shapely.geometry import shape, box, LineString
from shapely.ops import unary_union
a = argparse.ArgumentParser(); a.add_argument('--tiles', required=True); a.add_argument('--ne', required=True); A = a.parse_args()
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
X0, X1, Y0, Y1 = 73, 86, 47, 57  # tile range, end exclusive
H = np.zeros(((Y1 - Y0) * 256, (X1 - X0) * 256), np.float32)
for x in range(X0, X1):
    for y in range(Y0, Y1):
        t = np.asarray(Image.open(f'{A.tiles}/7_{x}_{y}.png').convert('RGB')).astype(np.float32)
        H[(y - Y0) * 256:(y - Y0 + 1) * 256, (x - X0) * 256:(x - X0 + 1) * 256] = t[..., 0] * 256 + t[..., 1] + t[..., 2] / 256 - 32768
lon = lambda tx: tx / 128 * 360 - 180
lat = lambda ty: math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * ty / 128))))
W = 1792; h = round(W * H.shape[0] / H.shape[1])
small = np.asarray(Image.fromarray(H).resize((W, h), Image.LANCZOS))
# two lights' worth of relief: the mountains as they are, and the plain (canals, levees, scarps) pulled up so it is not a blank
fine = small - np.asarray(Image.fromarray(small).resize((W // 24, h // 24), Image.BOX).resize((W, h), Image.BICUBIC))
land = np.maximum(small, -20)
gy, gx = np.gradient(land)
fy, fx = np.gradient(np.clip(fine, -30, 30)); flat = np.exp(-np.maximum(land, 0) / 260)
sx, sy = gx / 120 + fx * flat / 26, gy / 120 + fy * flat / 26
enc = lambda s: np.clip(np.tanh(s * 1.1) * 127 + 128, 0, 255).astype(np.uint8)
Image.fromarray(np.vstack([enc(sx), enc(sy)])).save(f'{OUT}/slope.webp', quality=52, method=6)
e = np.clip(np.sqrt(np.maximum(small, 0) / 4500) * 255, 0, 255).astype(np.uint8)
Image.fromarray(e).resize((1024, h // 2), Image.LANCZOS).save(f'{OUT}/height.webp', quality=78, method=6)
bounds = [lon(X0), lat(Y1), lon(X1), lat(Y0)]; B = box(*bounds)
def read(z):
    f = zipfile.ZipFile(f'{A.ne}/{z}.zip'); n = [x[:-4] for x in f.namelist() if x.endswith('.shp')][0]
    return shapefile.Reader(shp=io.BytesIO(f.read(n + '.shp')), dbf=io.BytesIO(f.read(n + '.dbf')), shx=io.BytesIO(f.read(n + '.shx')), encoding='utf-8')
r3 = lambda c: [v for p in c for v in (round(p[0], 3), round(p[1], 3))]
polys = lambda g: [g] if g.geom_type == 'Polygon' else [p for p in getattr(g, 'geoms', []) if p.geom_type == 'Polygon']
L = unary_union([shape(s.__geo_interface__).buffer(0).intersection(B) for s in read('land').shapes() if box(*s.bbox).intersects(B)]).simplify(.008)
land_rings = [[r3(p.exterior.coords), *[r3(i.coords) for i in p.interiors]] for p in polys(L) if p.area > .0015]
lakes = [[r3(p.exterior.coords), *[r3(i.coords) for i in p.interiors]] for s in read('lakes').shapes() if box(*s.bbox).intersects(B) for p in polys(shape(s.__geo_interface__).buffer(0).intersection(B).simplify(.006)) if p.area > .004]
rivers = []
for s in read('rivers').iterShapeRecords():
    if not s.shape.points or not box(*s.shape.bbox).intersects(B): continue
    g = shape(s.shape.__geo_interface__).intersection(B).simplify(.006); d = s.record.as_dict(); rank = d.get('scalerank', 9); name = d.get('name_en') or d.get('name') or ''
    for l in ([g] if g.geom_type == 'LineString' else getattr(g, 'geoms', [])):
        if l.geom_type == 'LineString' and l.length > .05: rivers.append([name, rank, r3(l.coords)])
json.dump({'bounds': [round(v, 5) for v in bounds], 'land': land_rings, 'lakes': lakes, 'rivers': rivers}, open(f'{OUT}/land.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('bounds', bounds, 'size', W, h, {f: os.path.getsize(f'{OUT}/{f}') for f in ('slope.webp', 'height.webp', 'land.json')}, 'rivers', len(rivers), sorted({r[0] for r in rivers if r[1] < 6}))
