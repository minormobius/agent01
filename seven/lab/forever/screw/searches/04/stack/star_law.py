"""How many faces of the minority sign does each closed star have?   python3 -B -S star_law.py FILE...

Exact J signs (balance_check.signs) on every noncentral face, gathered round each vertex whose star is closed.
The three central faces at a corner of type 0 are images of one face, turned over at every second step; their signs are
read off that face. (Until 30 December they were assumed to give one minority face. Astra's audit found that wrong.)
The law (README, "The star law", and one_star/) says: as the rise goes to 0 every count tends to 0 or 1.
"""
import json
import sys
from collections import Counter
from pathlib import Path

H = Path(__file__).resolve()
sys.path.insert(0, str(H.parents[4] / "balanced"))
from balance_check import signs  # noqa: E402
from check import cross, dot, one, realize, sub  # noqa: E402
from order import twist  # noqa: E402

for path in map(Path, sys.argv[1:]):
    d = json.loads(path.read_text())
    X, D, B, move, h = realize(d)
    kind = [k for _, k, _ in signs(X, D, B, move, h)]
    star = {t: [] for t in range(len(X))}
    for f, k in zip(B[1:], kind):
        for t, s in f:
            star[t].append(k)
    w, (p, q, r) = twist(h), (move(X[t], j) for t, j in B[0])
    n = cross(sub(q, p), sub(r, p))
    v = [dot(n, (-w * y, w * x, one)) for x, y, _ in (p, q, r)]
    assert all(a.lo > 0 or a.hi < 0 for a in v)
    c = "-" if all(a.hi < 0 for a in v) else "+" if all(a.lo > 0 for a in v) else "m"
    for t, j in B[0]:
        star[t].append({"+": "-", "-": "+", "m": "m"}[c] if j % 2 else c)
    hist, turned = Counter(), []
    for t, ks in star.items():
        up, down, mixed = ks.count("+"), ks.count("-"), ks.count("m")
        if len(ks) != 7:
            assert t
            continue
        lo, hi = min(up, down), min(3, min(up, down) + mixed)
        if down >= 4:
            turned.append(f"{t}({down})")
        hist[str(lo) if lo == hi else f"{lo}-{hi}"] += 1
    print(f"{d['rise'][0] / d['rise'][1]:.4f} {path.name:24s} rings {d['rings']} closed stars {sum(hist.values()):3d}  "
          + "  ".join(f"{k}: {v}" for k, v in sorted(hist.items()))
          + ("  mostly reversed: " + " ".join(turned) if turned else ""), flush=True)
