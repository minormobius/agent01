"""PLAN-TRAVEL.md part 1: how far does walking time depart from a straight line?  python walk.py
Langmuir's rule over Copernicus GLO-90, averaged to ~3 km, read from the public bucket."""
import json, os, sys
import numpy as np, rasterio
from rasterio.enums import Resampling
from concurrent.futures import ThreadPoolExecutor
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif")
HERE = os.path.dirname(os.path.abspath(__file__)); C = 36  # cells per degree: about 3.1 km north-south
ANATOLIA = {"Hattus": (34.61, 40.021), "Kanes": (35.633, 38.85), "Karahna": (36.1, 40), "Tapaggas": (35.762, 40.148), "Hanaknak": (35.817, 40), "Hurama": (37.114, 38.261), "Malitta": (33.787, 39.363), "Mamma": (36.933, 37.583), "Salatuwar": (31.994, 39.655), "Samuha": (36.528, 39.619), "Timelkiya": (38.234, 38.027), "Ulama": (33.834, 38.411), "Unipsum": (36.503, 38.021), "Wahsusana": (33.418, 39.584), "Zimishuna": (35.65, 40.461)}  # Barjamovic et al. 2019, online appendix table 1
def tile(a):
    n, e = a; u = f"/vsicurl/https://copernicus-dem-90m.s3.amazonaws.com/Copernicus_DSM_COG_30_N{n:02d}_00_E{e:03d}_00_DEM/Copernicus_DSM_COG_30_N{n:02d}_00_E{e:03d}_00_DEM.tif"
    with rasterio.open(u) as d: return n, e, d.read(1, out_shape=(C, C), resampling=Resampling.average)
def study(name, P):
    x0, x1 = int(min(v[0] for v in P.values())) - 1, int(max(v[0] for v in P.values())) + 2; y0, y1 = int(min(v[1] for v in P.values())) - 1, int(max(v[1] for v in P.values())) + 2
    Z = np.zeros(((y1 - y0) * C, (x1 - x0) * C))
    with ThreadPoolExecutor(8) as ex:
        for n, e, a in ex.map(tile, [(n, e) for n in range(y0, y1) for e in range(x0, x1)]): r = (y1 - 1 - n) * C; c = (e - x0) * C; Z[r:r + C, c:c + C] = a
    h, w = Z.shape; idx = np.arange(h * w).reshape(h, w); lat = y1 - (np.arange(h) + .5) / C; I, J, t, f = [], [], [], []
    for dy, dx in [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]:
        r0, r1, c0, c1 = max(0, -dy), h - max(0, dy), max(0, -dx), w - max(0, dx); a, b = idx[r0:r1, c0:c1], idx[r0 + dy:r1 + dy, c0 + dx:c1 + dx]
        dist = np.hypot(dy * 110900 / C, dx * 111320 / C * np.cos(np.radians(lat[r0:r1])))[:, None] * np.ones(a.shape); up = Z.ravel()[b] - Z.ravel()[a]; s = up / dist
        sec = .72 * dist + np.where(up > 0, 6 * up, np.where(s >= -.2125, 2 * up, -2 * up)); I.append(a.ravel()); J.append(b.ravel()); t.append(sec.ravel()); f.append(.72 * dist.ravel())
    I, J = np.concatenate(I), np.concatenate(J); g = lambda v: coo_matrix((np.concatenate(v), (I, J)), (h * w, h * w)).tocsr(); K = list(P); at = [idx[int((y1 - P[k][1]) * C), int((P[k][0] - x0) * C)] for k in K]
    A, B = dijkstra(g(t), indices=at)[:, at], dijkstra(g(f), indices=at)[:, at]; A = (A + A.T) / 2; u = np.triu_indices(len(K), 1); q = A[u] / B[u]
    r = {"towns": len(K), "extra_time_median_pct": round(100 * (float(np.median(q)) - 1), 1), "extra_time_range_pct": [round(100 * (float(v) - 1), 1) for v in (q.min(), q.max())], "spread_after_scaling_pct": round(100 * float(np.std(q / np.median(q))), 1)}
    print(name, json.dumps(r), flush=True); return r
if __name__ == "__main__":
    E = json.load(open(f"{HERE}/data/evidence.json")); out = {"iraq": study("southern Iraq", {k: tuple(v) for k, v in E["at"].items()}), "anatolia": study("Anatolia", ANATOLIA)}
    json.dump(out, open(f"{HERE}/data/walk.json", "w"), indent=1); open(f"{HERE}/data/walk.json", "a").write("\n")
