"""What the model is shown at each spot: the ground, its colour, and what is there now. Never where it is."""
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy import ndimage as nd
from prep import BANDS

def see(D, ys, xs, where, say=print):
    """where: indices into the flattened ys x xs lattice. Returns (names, spots x things)."""
    load = lambda n: np.load(f"{D}/grid/{n}.npy", mmap_mode="r")
    pick = np.ix_(ys, xs); take = lambda a: a[pick].ravel()[where].astype("float32"); F = {}
    box = lambda a, r: nd.uniform_filter(a, 2 * r + 1, mode="nearest")
    dem = np.array(load("dem")); M = dict(zip((1, 3, 6, 12, 25, 50), ThreadPoolExecutor(3).map(lambda r: take(box(dem, r)), (1, 3, 6, 12, 25, 50))))
    for a, b in ((1, 6), (1, 25), (1, 50), (3, 12), (3, 25), (3, 50), (6, 25), (6, 50), (12, 50)): F[f"up{a}_{b}"] = M[a] - M[b]
    def rough(r): b = dem - 20; return f"rough{r}", np.sqrt(np.maximum(take(box(b * b, r)) - take(box(b, r)) ** 2, 0))
    def top(r): return f"top{r}", take(nd.maximum_filter(dem, 2 * r + 1)) - M[25]
    def low(r): return f"low{r}", take(nd.minimum_filter(dem, 2 * r + 1)) - M[25]
    def bend(s):
        g = nd.gaussian_filter(dem, s, truncate=3); yy, xx, xy = (take(np.gradient(np.gradient(g, axis=i), axis=j)) for i, j in ((0, 0), (1, 1), (0, 1))); m, q = (xx + yy) / 2, np.sqrt(((xx - yy) / 2) ** 2 + xy ** 2); return [(f"bendA{s}", m + q), (f"bendB{s}", m - q)]
    for k, v in ThreadPoolExecutor(2).map(lambda q: q[0](q[1]), [(rough, 3), (rough, 6), (rough, 12), (rough, 25), (top, 6), (low, 6)]): F[k] = v
    for r in (bend(3), bend(7)): F.update(r)
    del dem; say("ground done")
    B = {}
    def image(n):
        a = np.array(load(n), dtype="float32"); m3, m6, m25, m50 = (take(box(a, r)) for r in (2, 6, 25, 50)); s = np.sqrt(np.maximum(take(box(a * a, 6)) - m6 ** 2, 0)); return n, m3, m25, {f"{n}": m3, f"{n}_25": m3 - m25, f"{n}_50": m6 - m50, f"{n}_rough": s}
    for n, m3, m25, f in ThreadPoolExecutor(2).map(image, BANDS): B[n] = (m3, m25); F.update(f)
    nd_ = lambda a, b, i: (B[a][i] - B[b][i]) / (B[a][i] + B[b][i] + 1); F["green"] = nd_("nir", "red", 0); F["green_25"] = F["green"] - nd_("nir", "red", 1); F["clay"] = nd_("swir16", "nir", 0); F["clay_25"] = F["clay"] - nd_("swir16", "nir", 1); say("images done")
    lc = load("lc")
    def cover(q): c, r = q; return f"lc{c}_{r}", take(box((np.asarray(lc) == c).astype("float32"), r))
    for k, v in ThreadPoolExecutor(3).map(cover, [(c, r) for c in (20, 30, 40, 50, 60, 80) for r in (5, 25)]): F[k] = v
    names = list(F); X = np.column_stack([F.pop(k) for k in names]); say(X.shape[1], "things seen per spot")
    return names, X
