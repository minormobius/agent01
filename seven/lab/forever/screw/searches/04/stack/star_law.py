"""How many faces of the minority sign does each closed star have?   python3 -B -S star_law.py FILE...

Exact J signs (balance_check.signs) on every noncentral face, gathered round each vertex whose star is closed.
The three central faces at a corner of type 0 alternate in sign, so they count as one minority face there.
The law (README, "The star law") says: as the rise goes to 0 every count tends to 0, 1 or 2, never 3.
"""
import json
import sys
from collections import Counter
from pathlib import Path

H = Path(__file__).resolve()
sys.path.insert(0, str(H.parents[4] / "balanced"))
from balance_check import signs  # noqa: E402
from check import realize  # noqa: E402

for path in map(Path, sys.argv[1:]):
    d = json.loads(path.read_text())
    X, D, B, move, h = realize(d)
    kind = [k for _, k, _ in signs(X, D, B, move, h)]
    star = {t: [] for t in range(len(X))}
    for f, k in zip(B[1:], kind):
        for t, s in f:
            star[t].append(k)
    hist, turned = Counter(), []
    for t, ks in star.items():
        up, down, mixed = ks.count("+"), ks.count("-"), ks.count("m")
        if t == 0:
            assert len(ks) == 4
            lo, hi = 1 + min(up, down), 1 + min(up, down) + mixed
        elif len(ks) == 7:
            lo, hi = min(up, down), min(3, min(up, down) + mixed)
            if down >= 4:
                turned.append(f"{t}({down})")
        else:
            continue
        hist[str(lo) if lo == hi else f"{lo}-{hi}"] += 1
    print(f"{d['rise'][0] / d['rise'][1]:.4f} {path.name:24s} rings {d['rings']} closed stars {sum(hist.values()):3d}  "
          + "  ".join(f"{k}: {v}" for k, v in sorted(hist.items()))
          + ("  mostly reversed: " + " ".join(turned) if turned else ""), flush=True)
