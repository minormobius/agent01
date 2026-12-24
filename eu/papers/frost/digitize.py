"""Read numerical plot data from Lange et al., arXiv 2604.14374v2. No image products are exported."""
from pathlib import Path
from hashlib import sha256
from io import BytesIO
import json
import sys
import fitz
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

source = Path(sys.argv[1])
assert sha256(source.read_bytes()).hexdigest() == "729054aacddc07a761222f0a8101959eb7f80e4441f6589240c00b5e3cbfe927"
doc = fitz.open(source)
def read(ref):
    return np.asarray(Image.open(BytesIO(doc.extract_image(ref)["image"])), dtype=float)
def chroma(a):
    return a - a.mean(axis=-1, keepdims=True)
def grid(ref, top, bottom):
    # Two-degree bins. The overlay mixes the same color key at 70%
    # with a grayscale basemap. Remove common-mode brightness.
    key = read(1582)[:, 16]
    tree = cKDTree(chroma(key) * 0.70)
    field = read(ref)
    ny, nx = field.shape[:2]
    # Sample 12 by 12 subpixels in each bin. Exclude grayscale backgrounds
    # and reject large residuals from text, JPEG edges and outlines.
    ix = ((np.arange(2160) + .5) * nx / 2160).astype(int)
    iy = ((np.arange(1080) + .5) * ny / 1080).astype(int)
    colors = field[iy[:, None], ix]
    dist, index = tree.query(chroma(colors), distance_upper_bound=10)
    values = top + (bottom - top) * (index + .5) / len(key)
    ok = (np.ptp(colors, axis=-1) > 30) & np.isfinite(dist)
    cells = np.ma.array(values, mask=~ok).reshape(90,12,180,12).transpose(0,2,1,3).reshape(90,180,144)
    return np.ma.median(cells,axis=2).filled(0), cells.count(axis=2)
# Calibration from axis ticks on page 7, degrees west decrease to right.
a, na = grid(1581, .4+(293.97-73.9)/617.26, .4+(293.97-296.2)/617.26)
g, ng = grid(1583, 20+(553.08-333.5)/1.69762, 20+(553.08-555.8)/1.69762)
mask = (na >= 72) & (ng >= 72)
out = [[int(i), round(float(a.flat[i]), 3), round(float(g.flat[i]))] for i in np.flatnonzero(mask)]
print(len(out),a[mask].mean(),a[mask].std(),g[mask].mean(),g[mask].std())
# Figure 2a. Centers of red error bars relative to time and Kelvin ticks.
points = []
for d in doc[3].get_drawings():
    x,y,X,Y=d["rect"]
    if d["color"] == (1.,0.,0.) and 322<x<424 and x==X and abs(Y-y-3.3975)<.002:
        points.append([round((x-322.18)*24/(424.10-322.18),2), round(80+(152.22-y)*10/16.9875,1)])
print(points[:4])
assert len(points)==8
data = json.dumps(dict(cells=out,check=points[:4]),separators=(',',':'))+'\n'
dest = Path(__file__).resolve().parents[2]/'public/frost/galileo.json'
if '--check' in sys.argv:
    assert data == dest.read_text()
else:
    dest.write_text(data)
