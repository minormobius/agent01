"""Scan the whole map with a model trained on all surveyed ground. Scores Maysan, which no model was trained on,
and lists spots nobody has listed.  python scan.py <work-dir> <shapefiles>   (after find.py)
Candidates go to <work-dir> only: this repo is public, and looters read maps."""
import csv, json, os, sys, time
import numpy as np
from scipy.spatial import cKDTree
from rasterio.features import rasterize
from sklearn.ensemble import HistGradientBoostingClassifier as GB
from prep import W, E, S, N, K, H, V, T
from see import see
import shapefile
D, SHP = sys.argv[1:3]; HERE = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(11); KX = np.array([94.6, 110.9]); t0 = time.time(); say = lambda *a: print(f"[{time.time() - t0:4.0f}s]", *a, flush=True)
ys, xs = np.arange(60, H - 60, 5), np.arange(60, V - 60, 6); lat, lon = N - (ys + .5) / K, W + (xs + .5) / K; names, X = see(D, ys, xs, np.arange(len(ys) * len(xs)), say); LON, LAT = (q.ravel() for q in np.meshgrid(lon, lat)); xy = np.c_[LON, LAT] * KX
z = np.load(f"{D}/scores.npz"); tx = np.load(f"{D}/X.npy"); lab, clear = z["label"], z["clear"]; on = np.bincount(lab[lab >= 0]); p = np.flatnonzero(lab >= 0); q = rng.choice(np.flatnonzero((lab < 0) & clear), 250000, False); i = np.r_[p, q]; w = np.r_[1 / on[lab[p]], np.ones(len(q))]; w[:len(p)] *= .5 / w[:len(p)].sum(); w[len(p):] *= .5 / len(q)
m = GB(max_iter=300, learning_rate=.06, max_leaf_nodes=31, min_samples_leaf=60, l2_regularization=1, random_state=0, early_stopping=False).fit(tx[i], lab[i] >= 0, sample_weight=w * len(i)); score = m.predict_proba(X)[:, 1]; say("scanned", len(score), "spots")
def read(f): r = shapefile.Reader(f"{SHP}/{f}", encoding="utf-8", encodingErrors="replace"); return [s for s in r.iterShapes() if s.points]
mid = lambda s: ((s.bbox[0] + s.bbox[2]) / 2, (s.bbox[1] + s.bbox[3]) / 2)
def burn(gs): return rasterize([(g, k + 1) for k, g in enumerate(gs)], out_shape=(H, V), transform=T, all_touched=True, dtype="int32")[np.ix_(ys, xs)].ravel()
may, area = read("Maysan RS sites/RS Survey Maysan.shp"), read("Maysan survey area/survey area.shp"); inside = np.flatnonzero(burn([area[0].__geo_interface__]) > 0); C = np.array([mid(s) for s in may])
def found(gs, C, s, cut=.05):
    l = burn(gs)[inside]; d, n = cKDTree(C * KX).query(xy[inside]); l = np.where(l > 0, l - 1, np.where(d <= .15, n, -1)); r = np.argsort(np.argsort(-s[inside])) / len(inside); b = np.ones(len(C)); np.minimum.at(b, l[l >= 0], r[l >= 0]); u = np.bincount(l[l >= 0], minlength=len(C)) > 0; return round(float((b[u] < cut).mean()), 3), int(u.sum())
a, far = rng.uniform(0, 2 * np.pi, len(C)), rng.uniform(1.5, 2.5, len(C)); off = np.c_[np.cos(a) * far, np.sin(a) * far] / KX; f = lambda g, o: {"type": "Polygon", "coordinates": [[(x + o[0], y + o[1]) for x, y, *_ in g.points]]}
res = {"maysan": dict(zip(("found", "of"), found([s.__geo_interface__ for s in may], C, score))), "luck": found([f(s, o) for s, o in zip(may, off)], C + off, score)[0], "height": max(found([s.__geo_interface__ for s in may], C, X[:, k])[0] for k, n in enumerate(names) if n.startswith(("up", "top")))}; say(json.dumps(res)); json.dump(res, open(f"{HERE}/data/maysan.json", "w"), indent=1)
# ---- spots nobody has listed ----
sites = read("site_shape/vw_site_survey_poly.shp"); known = burn([s.__geo_interface__ for s in sites + may]) > 0; from scipy import ndimage as nd
kd = cKDTree(xy[known]).query(xy, distance_upper_bound=.6, workers=4)[0]; free = (kd > .5) & (X[:, names.index("lc50_5")] < .15) & (X[:, names.index("lc80_5")] < .1)
ground = cKDTree(np.array([mid(s) for s in sites]) * KX).query(xy, workers=4)[0] <= 4; honest = np.full(len(score), np.nan); k = cKDTree(np.c_[z["lon"], z["lat"]] * KX).query(xy, distance_upper_bound=.01, workers=4); hit = np.isfinite(k[0]); honest[hit] = z["score"][k[1][hit]]; use = np.where(np.isfinite(honest), honest, score)
np.savez(f"{D}/scan.npz", lat=lat, lon=lon, use=use.astype("float32"), free=free, known=kd <= .15, ground=ground, usable=(X[:, names.index("lc50_5")] < .15) & (X[:, names.index("lc80_5")] < .1))  # for tiles.py
def pick(mask, n, gap=.8):
    out = []; 
    for j in np.flatnonzero(mask)[np.argsort(-use[mask])]:
        if all(np.hypot(*(xy[j] - xy[o])) > gap for o in out): out.append(j)
        if len(out) == n: break
    return out
for tag, mask in (("surveyed", free & ground), ("beyond", free & ~ground)):
    J = pick(mask, 150); csv.writer(open(f"{D}/candidates-{tag}.csv", "w")).writerows([f"{tag[0].upper()}{n + 1} {use[j]:.2f}", round(LON[j], 5), round(LAT[j], 5), round(float(X[j, names.index('up1_25')]), 1)] for n, j in enumerate(J)); say(tag, "spots above 0.9:", int((use[mask] > .9).sum()), "top score", round(float(use[J[0]]), 3), "150th", round(float(use[J[-1]]), 3))
# a yardstick for the eye: listed mounds and random ground, mixed and unlabelled
g = np.flatnonzero(ground); ok = [mid(s) for s in sites if W + .1 < mid(s)[0] < E - .1 and S + .1 < mid(s)[1] < N - .1]; A = [(*ok[j], "mound") for j in rng.choice(len(ok), 12, False)] + [(LON[j], LAT[j], "ground") for j in rng.choice(g[(kd[g] > .5)], 12, False)]; rng.shuffle(A := [list(map(str, v)) for v in A]); csv.writer(open(f"{D}/blind.csv", "w")).writerows([f"Q{n + 1}", v[0], v[1]] for n, v in enumerate(A)); csv.writer(open(f"{D}/blind-key.csv", "w")).writerows([f"Q{n + 1}", v[2]] for n, v in enumerate(A))
