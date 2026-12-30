"""Test boundary accounting on all masks and all full one-rings in the saved patches."""

import json
import sys
import math
from fractions import Fraction as F
from itertools import product
from pathlib import Path
import numpy as np


def changed(a):
    return sum(x != y for x, y in zip(a, a[1:] + a[:1]))


def charge(f):
    k = sum(f)
    return 0 if k == 7 else F(5 * k, 7) + F(changed(f), 2)


words = list(product((0, 1), repeat=7))
assert max(map(charge, words)) == F(41, 7)
assert max(changed(w) for w in words) == 6
assert F(41, 7) * F(22, 7) < F(7, 1000) * 2630
assert sum(all(a or b for a, b in zip(w, w[1:] + w[:1])) for w in words) > 0
print("128 face masks, max open edges 6, max charge 41 pi / 7, pressure constant < 2630")
for level in (4, 5, 6):
    d = json.loads((Path(sys.argv[1]) / f"outward_{level}.json").read_text())
    P = np.array(d["P"])
    V = np.array(d["U"]) * np.exp(np.array(d["logU"]))[:, None]
    T = np.array(d["T"])
    rates = np.linalg.norm(V, axis=1)
    full = np.bincount(T.ravel()) == 7
    corners = np.flatnonzero(full)
    # A consists of the full neighbors of a center with a full second ring.
    vtx = [set() for _ in P]
    for f in T:
        for i in f:
            vtx[i].update(set(f) - {i})
    center = next(i for i in corners if all(full[v] for v in vtx[i]))
    A = vtx[center]
    assert center not in A and len(A) == 7
    included = [t for t in T if center in t and A.intersection(t)]
    assert len(included) == 7
    # Independent expression for interior angle and edge residuals, via determinants and oriented angles.
    angle = np.zeros(len(P))
    ed = {}
    for a, b, c in T:
        for i, j, k in ((a, b, c), (b, c, a), (c, a, b)):
            u = V[i] / rates[i]
            e = P[j] - P[i]
            f = P[k] - P[i]
            N = np.cross(e, f)
            N /= np.linalg.norm(N)
            angle[i] += math.atan2(u @ np.cross(e, f), e @ f - (e @ u) * (f @ u))
            y = np.cross(N, e)

            def lean(v):
                return math.atan2(y @ v, N @ v)

            ax = e @ V[i]
            assert abs(e @ (V[i] - V[j])) < 1e-7 * max(rates[i], rates[j])
            ed[i, j] = (lean(V[i]) - lean(V[j]), ax)
    assert np.max(abs(angle[full] - 2 * math.pi)) < 1e-7
    pairs = [(i, j) for i, j in ed if i < j and (j, i) in ed]
    assert max(abs(ed[i, j][0] - ed[j, i][0]) for i, j in pairs) < 1e-7
    print(
        "patch",
        level,
        "full vertices",
        len(corners),
        "double edges",
        len(pairs),
        "excluded center",
        center,
        "has 7 included faces, angular and lean errors < 1e-7",
    )
