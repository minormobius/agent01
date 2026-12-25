"""Rendering data only. Use exact.py, balls.py and speeds.py for the proofs."""

import sys
import json
from pathlib import Path
from exact import offsets, row, alpha

here = Path(__file__).resolve().parent
z = json.loads((here.parent / "p15" / "rim32.json").read_text())
rays = json.loads((here / "all.json").read_text())
cycle = [85]
for _ in range(146):
    candidates = {k for t in z["T"] if cycle[-1] in t for k in t if k >= 85}
    cycle.append(min(candidates - set(cycle)))
assert sorted(cycle) == list(range(85, 232))
edges = [[rays[str(k)][0], k, len(rays[str(k)][2])] for k in cycle if str(k) in rays]
group = []
for k in offsets:
    c, D, _ = row(((k - 21) * alpha).frac())
    group.append([k, (c - len(D)) // 2, [k + j for j in D if k + j in offsets]])
samples = []
for line in (here / "balls.txt").read_text().splitlines():
    n, a, b, _, c, d, _ = line.split()
    samples.append(list(map(int, [n, a, b, c, d])))
data = dict(
    P=[[round(v / z["Q"], 10) for v in p] for p in z["X"]],
    T=z["T"],
    edges=edges,
    group=group,
    samples=samples,
)
out = json.dumps(data, separators=(",", ":")) + "\n"
if "--check" in sys.argv:
    if out != (here / "view.json").read_text():
        raise ValueError("Stale rendering data")
else:
    (here / "view.json").write_text(out)
