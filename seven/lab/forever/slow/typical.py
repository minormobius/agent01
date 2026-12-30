"""In a finished sheet, which corners could move outwards, looking 1, 2 or 3 steps around them? See README.md, section 2.
   python3 typical.py SHEET.json ...      (P: corners, T: triangles, as in ../../sheets; numpy, scipy; about half a minute for seven layers)
A corner counts as blocked only with a numerical certificate. At n steps it takes the corners whose n-step neighbourhood is complete, at most 300 of them at random."""
import collections, json, os, sys
import numpy as np
from check import certificate


def sheet(path):
    d = json.load(open(path)); X = np.array(d['P'], float); T = np.array(d['T']); nb = collections.defaultdict(set); at = collections.defaultdict(list)
    for i, t in enumerate(T.tolist()):
        for a in t: nb[a] |= set(t) - {a}; at[a].append(i)
    full = {a for a in at if len(at[a]) == 7 and len(nb[a]) == 7}; err = max(abs(np.linalg.norm(X[a] - X[b]) - 1) for a in nb for b in nb[a])

    def ball(o, n):
        ids, far = [o], {o: 0}
        for v in ids:
            if far[v] < n:
                if v not in full: return None
                for w in sorted(nb[v]):
                    if w not in far: far[w] = far[v] + 1; ids.append(w)
        m = {v: i for i, v in enumerate(ids)}; F = sorted({i for v in ids if far[v] < n for i in at[v]}); return X[ids], np.array([[m[v] for v in T[i].tolist()] for i in F])
    rng = np.random.default_rng(1); out = []
    for n in (1, 2, 3):
        c = [o for o in sorted(full) if ball(o, n) is not None]; c = c if len(c) <= 300 else rng.choice(c, 300, replace=False); out.append('%d of %d' % (sum(certificate(*ball(int(o), n)) is None for o in c), len(c)))
    print('%s: edges right to %.0e; not blocked at 1, 2, 3 steps: %s' % (os.path.basename(path), err, ', '.join(out)), flush=True)


for p in sys.argv[1:]: sheet(p)
