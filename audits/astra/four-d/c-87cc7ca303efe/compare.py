"""Check the scope of the refit in both the grids and the predictors."""

from pathlib import Path
from math import isqrt
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-3f07296400705"))
from interval import load  # noqa: E402
from annuli import grids, B, sub, norm  # noqa: E402

old = grids(False)[0]
new, _, ids = grids(True)
v = min(max(norm(sub(y[i], z[i])) for y, z in zip(old, new)) for i in ids)
assert len(ids) == 20 and v * 10**10 > B * B
print("smallest refit over sites using maximum over marks, floor x1e12", isqrt(v) * 10**12 // B)
for k in range(1, 10):
    x, y = (load(p, k) for p in sys.argv[2:])
    assert {i for i in range(617) if x[i] != y[i]} == ids
print("all nine identical outside these sites through ring five")
