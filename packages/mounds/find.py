"""The hidden-mound test of PLAN.md.  python find.py <work-dir> <.../shapefiles>   (run prep.py first)
Writes data/result.json here, and unlisted candidates to <work-dir>/candidates.csv only: they don't belong in a public repo."""
import json, os, sys, csv, time
import numpy as np, shapefile
from scipy import ndimage as nd
from rasterio.features import rasterize
from rasterio.transform import from_origin
from sklearn.ensemble import HistGradientBoostingClassifier as GB
from prep import W, E, S, N, K, H, V, T
from see import see
D, SHP = sys.argv[1], sys.argv[2]; HERE = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(7); t0 = time.time()
say = lambda *a: print(f"[{time.time() - t0:4.0f}s]", *a, flush=True)
KX = 94.6, 110.9  # km per degree here

def polygons(path):
    r = shapefile.Reader(path, encoding="utf-8", encodingErrors="replace"); out = []
    for s in r.iterShapeRecords():
        if not s.shape.points: continue
        b = s.shape.bbox; c = ((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)
        if W + .03 < c[0] < E - .03 and S + .03 < c[1] < N - .03: out.append({"g": s.shape.__geo_interface__, "c": c, "r": s.record.as_dict()})
    return out
def shift(g, dx, dy):
    f = lambda q: [f(z) for z in q] if isinstance(q[0], (list, tuple)) else (q[0] + dx, q[1] + dy)
    return {"type": g["type"], "coordinates": f(g["coordinates"])}
def outline(gs): return rasterize([(g, i + 1) for i, g in enumerate(gs)], out_shape=(H, V), transform=T, all_touched=True, dtype="int32")

sites = polygons(f"{SHP}/site_shape/vw_site_survey_poly.shp"); say(len(sites), "listed sites in the box")
ys, xs = np.arange(60, H - 60, 5), np.arange(60, V - 60, 6); lat, lon = N - (ys + .5) / K, W + (xs + .5) / K
ids = outline([s["g"] for s in sites]); C = np.array([s["c"] for s in sites])
def dist_to(C):  # km from every spot to the nearest centre
    from scipy.spatial import cKDTree
    X, Y = np.meshgrid(lon * KX[0], lat * KX[1]); return cKDTree(C * KX).query(np.c_[X.ravel(), Y.ravel()], workers=4)
d, near = dist_to(C); on = ids[np.ix_(ys, xs)].ravel(); ground = d <= 4; where = np.flatnonzero(ground); iy, ix = np.unravel_index(where, (len(ys), len(xs)))
label = np.where(on[where] > 0, on[where] - 1, np.where(d[where] <= .15, near[where], -1)); clear = nd.distance_transform_edt(ids == 0)[np.ix_(ys, xs)].ravel()[where] * .0285 > .5
P, Q = lon[ix], lat[iy]; say(len(where), "spots in surveyed ground,", int((label >= 0).sum()), "on a mound")

names, X = see(D, ys, xs, where, say)

# ---- hide a fifth of the squares at a time ---------------------------------------------------------------------
sq = lambda x, y: (np.floor((x - W) / .25) * 1000 + np.floor((y - S) / .25)).astype(int); allsq = np.unique(sq(P, Q)); fold = dict(zip(allsq, rng.permutation(len(allsq)) % 5)); G = np.vectorize(lambda v: fold.get(v, -1))
g = G(sq(P, Q)); edge = np.stack([G(sq(P + a, Q + b)) for a in (-.015, .015) for b in (-.015, .015)]); CX = C[:, 0], C[:, 1]; gs = G(sq(*CX))
n_on = np.bincount(label[label >= 0], minlength=len(sites))
def train(keep, seed=0):
    pos = np.flatnonzero((label >= 0) & keep); neg = np.flatnonzero((label < 0) & clear & keep); neg = rng.choice(neg, min(len(neg), 250000), False); i = np.r_[pos, neg]; w = np.r_[1 / n_on[label[pos]], np.full(len(neg), 1.0)]; w[:len(pos)] *= .5 / w[:len(pos)].sum(); w[len(pos):] *= .5 / len(neg)
    return GB(max_iter=300, learning_rate=.06, max_leaf_nodes=31, min_samples_leaf=60, l2_regularization=1, random_state=seed, early_stopping=False).fit(X[i], label[i] >= 0, sample_weight=w * len(i))
score = np.zeros(len(where), "float32")
for f in range(5): m = train((g != f) & (edge != f).all(0)); score[g == f] = m.predict_proba(X[g == f])[:, 1]; say("group", f, "hidden")
maysan = polygons(f"{SHP}/Maysan RS sites/RS Survey Maysan.shp"); may_c = np.array([s["c"] for s in maysan])

# ---- how many hidden mounds are in the top slice of ground? ----------------------------------------------------
ang, far = rng.uniform(0, 2 * np.pi, len(sites)), rng.uniform(1.5, 2.5, len(sites)); off = np.c_[np.cos(ang) * far / KX[0], np.sin(ang) * far / KX[1]]
on2 = outline([shift(s["g"], *o) for s, o in zip(sites, off)])[np.ix_(ys, xs)].ravel(); d2, near2 = dist_to(C + off); lab2 = np.where(on2[where] > 0, on2[where] - 1, np.where(d2[where] <= .15, near2[where], -1))
def rank(s): r = np.zeros(len(s), "float32");  [r.__setitem__(np.flatnonzero(g == f), np.argsort(np.argsort(-s[g == f])) / (g == f).sum()) for f in range(5)]; return r  # 0 = best spot of its group
def found(r, lab, cut, sub=None):
    best = np.ones(len(sites)); np.minimum.at(best, lab[lab >= 0], r[lab >= 0]); use = np.bincount(lab[lab >= 0], minlength=len(sites)) > 0
    if sub is not None: use &= sub
    return float((best[use] < cut).mean()), int(use.sum())
era = np.array(["UR3" in str(s["r"]["chronology"]).split(";") for s in sites]); ha = np.array([float(s["r"]["area"] or 0) for s in sites]); R = rank(score); ups = [n for n in names if n.startswith(("up", "top"))]; RH = {n: rank(X[:, names.index(n)]) for n in ups}
res = {"sites": len(sites), "spots": int(len(where)), "features": len(names), "curve": {}}
for cut in (.01, .02, .05, .1): res["curve"][str(cut)] = {"model": found(R, label, cut)[0], "luck": found(R, lab2, cut)[0], "height": max(found(RH[n], label, cut)[0] for n in ups)}
m = res["curve"]["0.05"]; best_h = max(ups, key=lambda n: found(RH[n], label, .05)[0]); res.update(height_rule=best_h, ur3=dict(zip(("found", "of"), found(R, label, .05, era))), ur3_luck=found(R, lab2, .05, era)[0], big=dict(zip(("found", "of"), found(R, label, .05, ha >= 4))), small=dict(zip(("found", "of"), found(R, label, .05, (ha < 1)))))
cen = np.full(len(sites), -1); order = np.argsort(d[where]); lab_o = label[order]; u, first = np.unique(lab_o, return_index=True); cen[u[u >= 0]] = order[first[u >= 0]]; pos = cen[cen >= 0]; neg = rng.choice(np.flatnonzero((label < 0) & clear), len(pos), False)
res["even_mix_accuracy"] = float((np.r_[score[pos] >= .5, score[neg] < .5]).mean()); res["even_mix_auc"] = float(np.mean(score[pos][:, None] > score[neg][None, :2000]))
res["pass"] = {"half": m["model"] >= .5, "three_times_luck": m["model"] >= 3 * m["luck"], "beats_height": m["model"] >= 1.25 * m["height"]}; res["passed"] = all(res["pass"].values())
say(json.dumps(res, indent=1)); os.makedirs(f"{HERE}/data", exist_ok=True); json.dump(res, open(f"{HERE}/data/result.json", "w"), indent=1)
np.savez_compressed(f"{D}/scores.npz", lon=P.astype("f4"), lat=Q.astype("f4"), score=score, rank=R, label=label, clear=clear, near=d[where].astype("f4")); np.save(f"{D}/X.npy", X); json.dump(names, open(f"{D}/names.json", "w")); say("saved")
