"""Take the finder's best spots, 800 m apart, on ground it was never trained on. How many are listed mounds?
python picks.py <work-dir>   (after find.py). Not in the plan: thought of afterwards."""
import json, os, sys
import numpy as np
from scipy.spatial import cKDTree
D = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); z = np.load(f"{D}/scores.npz"); P = np.c_[z["lon"], z["lat"]] * (94.6, 110.9); X = np.load(f"{D}/X.npy", mmap_mode="r"); names = json.load(open(f"{D}/names.json")); col = lambda n: np.asarray(X[:, names.index(n)])
idx = np.flatnonzero((col("lc50_5") < .15) & (col("lc80_5") < .1)); dist = cKDTree(P[z["label"] >= 0]).query(P, workers=4)[0]; out = {}  # not in a village, not in water
def best(order, n=400, gap=.8):
    o = []
    for j in order:
        if not o or np.hypot(*(P[o] - P[j]).T).min() > gap: o.append(j)
        if len(o) == n: return np.array(o)
ups = [n for n in names if n.startswith(("up", "top"))]; share = lambda o: {str(k): round(float((dist[o[:k]] <= .15).mean()), 3) for k in (50, 150, 400)}
out["model"] = share(best(idx[np.argsort(-z["score"][idx])])); h = {n: share(best(idx[np.argsort(-col(n)[idx])])) for n in ups}; b = max(h, key=lambda n: h[n]["150"]); out["height"] = dict(h[b], rule=b); out["random"] = share(best(np.random.default_rng(3).permutation(idx)))
print(json.dumps(out, indent=1)); json.dump(out, open(f"{HERE}/data/picks.json", "w"), indent=1)
