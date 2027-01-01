"""Picture sheets of spots: satellite colour on the left, shaded ground on the right.
python look.py <work-dir> <list.csv: name,lon,lat> <out.png> [half-width km]   Nothing from this goes in the repo."""
import csv, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from prep import W, N, K
D, L, OUT = sys.argv[1:4]; R = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0; PX = 220
g = {n: np.load(f"{D}/grid/{n}.npy", mmap_mode="r") for n in ("red", "green", "blue", "dem")}; rows = list(csv.reader(open(L)))
fit = lambda a: np.asarray(Image.fromarray(np.clip(a * 255, 0, 255).astype("uint8")).resize((PX, PX), Image.BICUBIC))
def pair(x, y):
    i, j, a, b = int((N - y) * K), int((x - W) * K), int(R / 110.9 * K), int(R / 94.6 * K); cut = lambda n, m=0: np.asarray(g[n][i - a - m:i + a + m, j - b - m:j + b + m], "float32")
    c = np.dstack([cut(n) for n in ("red", "green", "blue")]); lo, hi = np.percentile(c, [2, 98]); z = nd.gaussian_filter(cut("dem", 30), 1); z = z - nd.uniform_filter(z, 61); z = z[30:-30, 30:-30]; gy, gx = np.gradient(z); s = .5 + .9 * (gy - gx) / 1.4; t = np.clip((z + 2) / 6, 0, 1)
    return np.hstack([fit((c - lo) / (hi - lo + 1)), fit(np.dstack([s * .5 + t * .5, s * .5 + t * .35, s * .5 + .1]))]), float(z[a - 4:a + 4, b - 4:b + 4].max())
COL = 3; sheet = Image.new("RGB", (COL * (2 * PX + 10), ((len(rows) + COL - 1) // COL) * (PX + 24)), "white"); d = ImageDraw.Draw(sheet)
for k, (n, x, y, *_) in enumerate(rows):
    a, top = pair(float(x), float(y)); X, Y = k % COL * (2 * PX + 10), k // COL * (PX + 24); sheet.paste(Image.fromarray(a), (X, Y + 18)); d.text((X + 2, Y + 3), f"{n}  rises {top:.1f} m", fill="black")
    for q in (0, PX): d.ellipse([X + q + PX / 2 - 30, Y + 18 + PX / 2 - 30, X + q + PX / 2 + 30, Y + 18 + PX / 2 + 30], outline="yellow")
sheet.save(OUT)
