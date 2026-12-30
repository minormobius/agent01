"""Rebuild the force matrices at the pinned proposed frames. Validate new SVD inverses in integers."""

import json
import sys
from fractions import Fraction as Q
from itertools import combinations
import numpy as np
import contextlib
import io
from pathlib import Path

src = Path(sys.argv[1])
sys.path.insert(0, str(src))
import joins as j  # noqa: E402
import chain as c  # noqa: E402

H = j.H
S = 10**10
stats = []


def sub(a, b):
    return [x - y for x, y in zip(a, b)]


def cross(a, b):
    return [a[i] * b[k] - a[k] * b[i] for i, k in [(1, 2), (2, 0), (0, 1)]]


def dual(p, t, data):
    support, w = data
    ids = {v: 3 * i for i, v in enumerate(support)}
    n = 3 * len(ids)
    bars = sorted(
        {tuple(sorted(e)) for f in t for e in combinations(f, 2) if all(x in ids for x in e)}
    )
    cols = []
    for x, y in bars:
        col = [0] * n
        g = [H * d for d in sub(p[x], p[y])]
        col[ids[x] : ids[x] + 3] = g
        col[ids[y] : ids[y] + 3] = [-a for a in g]
        cols.append(col)
    normals = {}
    for f in t:
        if not any(x in ids for x in f):
            continue
        a, b, d = (p[x] for x in f)
        u = cross(sub(b, a), sub(d, a))
        for v in f:
            if v in ids:
                col = [0] * n
                col[ids[v] : ids[v] + 3] = u
                cols.append(col)
        for x, y in combinations(f, 2):
            key = tuple(sorted((x, y)))
            if key in normals:
                assert sum((a + b) ** 2 for a, b in zip(u, normals[key])) * 10**8 > H**4
            normals[key] = u
    assert len(cols) == len(w)
    assert min(w[len(bars) :]) >= 9 * 10**7
    assert sum(abs(x) for x in w) < 120000 * 10**8
    rows = list(zip(*cols))
    err = Q(sum(abs(sum(a * b for a, b in zip(row, w))) for row in rows), H**2 * 10**8)
    assert err < Q(1, 100000)
    # C is a proposed right inverse stored transposed.
    C = np.rint(np.linalg.pinv(np.array(rows, float) / H**2).T * S).astype(np.int64).tolist()
    defect = max(
        sum(
            abs(sum(x * y for x, y in zip(row, b)) - int(i == k) * S * H**2)
            for i, row in enumerate(rows)
        )
        for k, b in enumerate(C)
    )
    assert defect * 10**6 < S * H**2
    bound = Q(max(sum(map(abs, b)) for b in C) * H**2, S * H**2 - defect)
    assert bound < 100
    stats.append((bound, err))


# The callbacks invoke the original verifier and a separate calculation on the same matrices.
original = j.block


def capture(p, t, data):
    original(p, t, data)
    dual(p, t, data)


j.block = c.block = capture
data = json.loads((src / "joins.json").read_text())
with contextlib.redirect_stdout(io.StringIO()):
    for name in "CD":
        x, v, t, *_ = j.check(name, data[name])
        if name == "D":
            for step in c.STEPS[name][:2]:
                c.extend(x, v, t, *step)
            anchor = [x[i] for i in (888, 1702, 2163, 1441)] + [v[888]]
            c.extend(x, v, t, *c.STEPS[name][2])
            c.stop(x, t)
assert len(stats) == 39
print(
    len(stats),
    "force matrices, all residuals below 1e-5, induced inverse 1-norm below",
    1 + int(max(b for b, e in stats)),
)
Path(sys.argv[2]).write_text(json.dumps([j.Q, anchor]))
