"""Turn the whole-map scan into squares coarse enough to publish.  python tiles.py <work-dir> [out.json]   (after scan.py)
Squares are about 10 km across, and split into 5 km and 2.5 km ones for a closer look. Each carries two counts: spots that look like
a mound, and how many of those are on the survey list. Nothing finer than 2.5 km leaves the work folder: looters read maps."""
import json, os, sys
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from rasterio.features import rasterize
from rasterio.transform import from_origin
from prep import W, E, S, N, K
D, OUT = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else None); KX = np.array([94.6, 110.9]); STEP, GAP = .1, .8
z = np.load(f"{D}/scan.npz"); lat, lon, use = z["lat"], z["lon"], z["use"]; shape = (len(lat), len(lon)); free, known, ground, usable = (z[k] for k in ("free", "known", "ground", "usable"))
# Hills make bumps of their own. Keep only ground as flat as the ground that was surveyed: height range within 2.5 km.
dem = np.array(np.load(f"{D}/grid/dem.npy", mmap_mode="r")[::5, ::5]); q = 16; hi, lo = nd.percentile_filter(dem, 90, q), nd.percentile_filter(dem, 10, q); i = np.clip(np.round((N - lat) * K - .5).astype(int) // 5, 0, dem.shape[0] - 1); j = np.clip(np.round((lon - W) * K - .5).astype(int) // 5, 0, dem.shape[1] - 1); relief = (hi - lo)[np.ix_(i, j)].ravel(); flat = relief <= np.percentile(relief[ground], 99)
LON, LAT = (v.ravel() for v in np.meshgrid(lon, lat)); xy = np.c_[LON, LAT] * KX
def picks(mask, least):
    """best spot first, each at least 800 m from the last"""
    c = np.flatnonzero(mask & (use >= least)); c = c[np.argsort(-use[c], kind="stable")]; near = cKDTree(xy[c]); gone = np.zeros(len(c), bool); out = []
    for a in range(len(c)):
        if not gone[a]: out.append(c[a]); gone[near.query_ball_point(xy[c[a]], GAP)] = True
    return np.array(out)
base = usable & flat; P = picks(base, .9); g = P[ground[P]]; good = np.cumsum(known[g]) / np.arange(1, len(g) + 1)
n = int(np.flatnonzero(good >= .5).max()); CUT = float(use[g[n]]); P = P[use[P] >= CUT]  # of the spots this good on ground it was tested on, half are listed mounds
nx, ny = round((E - W) / STEP), round((N - S) / STEP); fine = lambda i, f=1: (((N - LAT[i]) / STEP * 4).astype(int) // f, ((LON[i] - W) / STEP * 4).astype(int) // f); sq = lambda i: fine(i, 4); grid = lambda i: np.bincount(np.ravel_multi_index(sq(i), (ny, nx)), minlength=ny * nx).reshape(ny, nx)
spots, listed, seen, size = grid(P), grid(P[known[P]]), grid(np.flatnonzero(base)), grid(np.arange(len(LAT))); surveyed = grid(np.flatnonzero(ground)) / np.maximum(size, 1); lakes = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../ur/data/land.json")))["lakes"]; wet = rasterize([{"type": "Polygon", "coordinates": [[(r[i], r[i + 1]) for i in range(0, len(r), 2)] + [(r[0], r[1])] for r in p]} for p in lakes], out_shape=(ny * 20, nx * 20), transform=from_origin(W, N, STEP / 20, STEP / 20)).reshape(ny, 20, nx, 20).mean((1, 3)) if lakes else 0
blank = (seen < size * .35) | (wet > .25)  # mostly hills, water or town, or a lake bed that has dried out since: nothing to say
spots[blank], listed[blank] = 0, 0; shown = ~blank[sq(P)]; G = P[shown & ground[P]]; out = {"west": W, "north": N, "step": STEP, "w": nx, "h": ny, "spots": np.where(blank, -1, spots).ravel().tolist(), "listed": np.where(blank, 0, listed).ravel().tolist(), "surveyed": [int(v) for v in np.round(100 * surveyed).ravel()], "total": int(spots.sum()), "right": round(float(known[G].mean()), 3)}
print(f"cut {CUT:.3f}: {len(P)} spots, {int(ground[P].sum())} on surveyed ground, {known[P][ground[P]].mean():.0%} of those listed; {len(P) - int(known[P].sum())} unlisted; squares: {int((~blank).sum())} shown, {int(blank.sum())} blank, most in one {spots.max()}")
Z = P[shown]; out["fine"] = []
for f in (2, 1):  # 5 km, then 2.5 km: only the squares with something in them, and each one sits inside its parent
    at = np.ravel_multi_index(fine(Z, f), (ny * 4 // f, nx * 4 // f)); u, where = np.unique(at, return_inverse=True); out["fine"].append({"split": 4 // f, "at": np.diff(u, prepend=0).tolist(), "spots": np.bincount(where).tolist(), "listed": np.bincount(where, weights=known[Z]).astype(int).tolist()}); print(f"{STEP * f / 4:.3f} degrees: {len(u)} squares of {ny * nx * (4 // f) ** 2}, counts", np.bincount(np.bincount(where)).tolist())
if OUT: json.dump(out, open(OUT, "w"), separators=(",", ":"))
