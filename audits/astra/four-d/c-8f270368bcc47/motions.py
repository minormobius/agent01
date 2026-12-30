"""Independent Jacobian, rigid motion and order checks on the two disks and strip."""

from fractions import Fraction as F
from itertools import combinations
import json
import sys
from pathlib import Path
import numpy as np


def dot(x, y):
    return sum(a * b for a, b in zip(x, y, strict=True))


def diff(x, y):
    return tuple(a - b for a, b in zip(x, y, strict=True))


def cross(x, y):
    return tuple(x[j] * y[k] - x[k] * y[j] for j, k in [(1, 2), (2, 0), (0, 1)])


def norm(x):
    return max(map(abs, x))


def certify(rows, n, q):
    """Use SVD only to propose an inverse. Check all row sums in integers."""
    scale = 10**11
    m = len(rows)
    mat = np.zeros((m, n))
    for i, r in enumerate(rows):
        for j, a in r.items():
            mat[i, j] = a / q
    cand = np.rint(np.linalg.pinv(mat) * scale).astype(np.int64).tolist()
    nr = max(sum(map(abs, r)) for r in cand)
    off = 0
    for i, r in enumerate(rows):
        error = [0] * m
        error[i] = -scale * q
        for j, a in r.items():
            if a:
                error = [old + a * b for old, b in zip(error, cand[j], strict=True)]
        off = max(off, sum(map(abs, error)))
    assert off * 10**5 < q * scale
    # integer strictly larger than norm of an exact right inverse
    return nr * q // (scale * q - off) + 1


def joint(d, edges):
    p, v, q = d["points"], d["tangents"], d["Q"]
    zig = d["zigzag"]
    cuts = {tuple(sorted(pair)) for pair in zip(zig, zig[1:])}
    base, flex, res = [], [], []
    n = len(p) * 3

    def row(a, b, u, start=0):
        return {start + 3 * i + j: s * x for i, s in ((a, 1), (b, -1)) for j, x in enumerate(u)}

    for a, b in edges:
        e = diff(p[a], p[b])
        base.append(row(a, b, e))
        res.append(F(abs(dot(e, e) - q * q), 2 * q * q))
        if (a, b) in cuts:
            for i in (a, b):
                r = row(a, b, v[i])
                r.update({n + 3 * i + j: x for j, x in enumerate(e)})
                flex.append(r)
                res.append(F(abs(dot(e, v[i])), q * q))
        else:
            w = diff(v[a], v[b])
            flex.append(row(a, b, w) | row(a, b, e, n))
            res.append(F(abs(dot(e, w)), q * q))
    full = certify(base + flex, 2 * n, q)
    linear = certify([{j - n: a for j, a in r.items() if j >= n} for r in flex], n, q)
    rho = F(1, 10**10)
    assert full * (max(res) + 12 * rho * rho) < rho and 24 * rho * full < 1
    assert 12 * rho * linear < F(1, 2)
    print(
        f"joint rows {len(base) + len(flex)}, tangent rows {len(flex)}, exact right inverse norms below {full} and {linear}, perturbation passes"
    )


def separate(d):
    p, v, q, t = d["points"], d["tangents"], d["Q"], d["faces"]
    normals = [cross(diff(p[j], p[i]), diff(p[k], p[i])) for i, j, k in t]
    speed = min(F(dot(normals[i], v[a]), q * q * norm(v[a])) for i, f in enumerate(t) for a in f)
    planes = {(i, j): u for i, j, *u in d["order"]}
    apart = {(i, j): u for i, j, *u in d["apart"]}
    touching = []
    gaps = []
    for i, j in combinations(range(len(t)), 2):
        f, g = set(t[i]), set(t[j])
        same = f & g
        if not same:
            r = apart[i, j]
            gaps.append(
                min(F(dot(r, diff(p[b], p[a])), q * sum(map(abs, r))) for a in f for b in g)
            )
            continue
        for m, n in ((i, j), (j, i)):
            r = planes[m, n]
            a = min(same)
            if len(same) == 2:
                e = diff(p[max(same)], p[a])
                r = diff([x * dot(e, e) for x in r], [x * dot(e, r) for x in e])
                assert dot(e, r) == 0
            level = dot(p[a], r)
            margins = [F(level - dot(p[b], r), q * norm(r)) for b in set(t[m]) - same]
            margins.extend(F(dot(p[b], r) - level, q * norm(r)) for b in set(t[n]) - same)
            margins.extend(F(dot(v[b], r), norm(v[b]) * norm(r)) for b in same)
            touching.append(min(margins))
    assert min(speed, min(touching), min(gaps)) > F(1, 100)
    print(
        f"minimum speed {float(speed):.10f}, {len(touching)} pair tests {float(min(touching)):.10f}, {len(gaps)} separated {float(min(gaps)):.10f}"
    )


def freedom(d, edges):
    q, p = d["Q"], d["points"]
    adj = [set() for _ in p]
    for a, b in edges:
        adj[a].add(b)
        adj[b].add(a)

    def minor(a, nn):
        if len(nn) > 3:
            return 0
        if len(nn) < 2:
            return q**3
        z = [diff(p[b], p[a]) for b in nn]
        c = cross(z[0], z[1])
        return norm(c) * q if len(nn) == 2 else abs(dot(c, z[2]))

    least = min(minor(a, nn) for a, ns in enumerate(adj) for nn in combinations(ns, 2))
    assert least * 10000 > q**3
    # Strip by parallel rounds, independently of the serial elimination in 09.
    used = q**3
    for e in edges:
        left = set(range(len(p)))
        while len(left) > 2:
            avail = {a: minor(a, adj[a] & left) for a in left.difference(e)}
            peel = {a for a, z in avail.items() if 200 * z >= q**3}
            assert peel
            for a in sorted(peel, reverse=True):
                z = minor(a, adj[a] & left)
                if 200 * z >= q**3:
                    used = min(used, z)
                    left.remove(a)
    # Two axes with normal (1,2,3). Test independence of their differences.
    u, w = (2, -1, 0), (3, 0, -1)
    axis = cross(u, w)
    lo = q * 100
    for a, b in edges:
        e = diff(p[b], p[a])
        lam = dot(axis, e)
        assert cross(cross(u, e), cross(w, e)) == tuple(lam * x for x in e)
        lo = min(lo, abs(lam))
    assert lo * 10**6 > q
    print(
        f"{len(edges)} starting edges, construction margin {used / q**3:.10f}, least cross component maximum {least / q**3:.10f}, least |(1,2,3) dot edge| {lo / q:.10f}"
    )


for file in sys.argv[1:]:
    d = json.loads(Path(file).read_text())
    print(Path(file).name)
    edges = sorted({tuple(sorted(e)) for t in d["faces"] for e in combinations(t, 2)})
    freedom(d, edges)
    if "zigzag" in d:
        joint(d, edges)
        separate(d)
