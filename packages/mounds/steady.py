"""Does the result hold when the map is split differently? Which evidence does the work?
python steady.py <work-dir> <split seeds, e.g. 1,2,3 | ground | image>   (after find.py)"""
import json, sys
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier as GB
D, JOB = sys.argv[1:3]; z = np.load(f"{D}/scores.npz"); X = np.load(f"{D}/X.npy", mmap_mode="r"); names = json.load(open(f"{D}/names.json")); P, Q, label, clear = z["lon"], z["lat"], z["label"], z["clear"]; W, S = 43.5, 30.3
n = label.max() + 1; on = np.bincount(label[label >= 0], minlength=n); sq = lambda x, y: (np.floor((x - W) / .25) * 1000 + np.floor((y - S) / .25)).astype(int)
ground = [i for i, k in enumerate(names) if k.startswith(("up", "rough", "top", "low", "bend"))]; image = [i for i in range(len(names)) if i not in ground]
def train(keep, cols, rng):
    p = np.flatnonzero((label >= 0) & keep); q = np.flatnonzero((label < 0) & clear & keep); q = rng.choice(q, min(len(q), 250000), False); i = np.sort(np.r_[p, q]); y = label[i] >= 0; w = np.where(y, 1 / on[np.maximum(label[i], 0)], 1.0); w[y] *= .5 / w[y].sum(); w[~y] *= .5 / (~y).sum()
    return GB(max_iter=300, learning_rate=.06, max_leaf_nodes=31, min_samples_leaf=60, l2_regularization=1, random_state=0, early_stopping=False).fit(X[i][:, cols], y, sample_weight=w * len(i))
def split(seed, cols):
    rng = np.random.default_rng(seed); u = np.unique(sq(P, Q)); f = dict(zip(u, rng.permutation(len(u)) % 5)); G = lambda a, b: np.array([f.get(v, -1) for v in sq(a, b)]); g = G(P, Q); e = np.stack([G(P + a, Q + b) for a in (-.015, .015) for b in (-.015, .015)]); R = np.zeros(len(P)); H = np.zeros(len(P)); h = np.asarray(X[:, names.index("up1_6")])
    for k in range(5): m = train((g != k) & (e != k).all(0), cols, rng); t = g == k; r = lambda s: np.argsort(np.argsort(-s)) / t.sum(); R[t] = r(m.predict_proba(X[t][:, cols])[:, 1]); H[t] = r(h[t])
    out = []
    for r in (R, H): b = np.ones(n); np.minimum.at(b, label[label >= 0], r[label >= 0]); out.append(float((b[on > 0] < .05).mean()))
    return out
if JOB in ("ground", "image"): print(JOB, "only:", round(split(7, ground if JOB == "ground" else image)[0], 3), flush=True)
else:
    for s in map(int, JOB.split(",")): a, b = split(s, list(range(len(names)))); print(f"split {s}: model {a:.3f}, height {b:.3f}, {a / b:.2f} times", flush=True)
