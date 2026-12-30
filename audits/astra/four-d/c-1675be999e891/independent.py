"""Compute oriented star histograms, including the central orbit explicitly."""

from pathlib import Path
import os
import json
import sys
from itertools import product
from collections import defaultdict
from fractions import Fraction

sys.path.insert(0, os.path.abspath("balanced"))
from check import realize, cross, sub, dot, one
from order import twist


def classify(v):
    return "+" if 1 <= v.lo else "-" if v.hi <= -1 else "?"


def kind(w):
    if len(set(w)) > 1:
        return "m"
    return w[0]


def invert(w):
    return {"+": "-", "-": "+", "m": "m"}[w]


results = defaultdict(list)
folder = Path("screw/searches/04")
total = 0
for path in sorted(list(Path("balanced").glob("*.json")) + list(folder.rglob("*.json"))):
    data = json.loads(path.read_text())
    X, D, B, move, h = realize(data)
    w = twist(h)
    star = defaultdict(list)
    for i, f in enumerate(B):
        p, q, r = [move(X[t], k) for t, k in f]
        N = cross(sub(q, p), sub(r, p))
        signs = [classify(dot(N, (-w * y, w * x, one))) for x, y, _ in (p, q, r)]
        assert "?" not in signs
        face = kind(signs)
        for v, k in f:
            star[v].append(invert(face) if i == 0 and k % 2 else face)
    lo = hi = 0
    for v, t in star.items():
        if len(t) != 7:
            continue
        total += 1
        a, b = sorted((t.count("+"), t.count("-")))
        lo = max(lo, a)
        hi = max(hi, min(3, a + t.count("m")))
        if v == 0:
            u = star[v][3:]
            if a != 1 + min(u.count("+"), u.count("-")):
                print("central lower count differs", path.name, "".join(t), a)
    results[Fraction(*data["rise"]) >= Fraction(16, 100)].append((path.name, lo, hi))
print("closed stars", total)
for high, lst in sorted(results.items()):
    print(
        "high" if high else "low",
        len(lst),
        "definite splits",
        sum(a >= 3 for _, a, _ in lst),
        "possible splits",
        sum(b >= 3 for _, _, b in lst),
    )
    print("exceptions", sorted(n for n, a, b in lst if (a < 3 if high else b >= 3)))


# All sign words for the cancellation count and for a single-minority seam.
def residuals(w):
    if len(set(w)) == 1:
        return {len(w)}
    sizes = set()
    for i in range(len(w)):
        z = w[i:] + w[:i]
        if z[0] != z[1]:
            sizes |= residuals(z[2:])
    return sizes


for word in product((0, 1), repeat=7):
    assert residuals(word) == {abs(sum(word) * 2 - 7)}
print("128 cyclic words, every deletion sequence leaves the absolute sign imbalance")
