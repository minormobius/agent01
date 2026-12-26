"""Direct dyadic polar controls and a second integer checker for all angular leaves."""

from pathlib import Path
import sys
import gzip
import json
from itertools import combinations, product
from math import isqrt
from fractions import Fraction
from collections import Counter
from functools import lru_cache

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-a695565ce474c"))
from motions import (
    build,
    pack,
    work,
    adj,
    faces,
    B,
    sub,
    cross,
    dot,
    norm,
    speed,
    mag,
    minus,
    load,
    R,
)
from interval import evaluate

D = 10**26
folder = pack / "lab/refit/fanlimit"
inner = set(range(617))
tri = {tuple(sorted(t)) for t in faces}


def shape(i):
    a, b = sorted(adj[i] & set(range(617, 1002)))
    (j,) = adj[i] - inner - {a, b}
    (left_label,) = (adj[a] & inner) - {i}
    (r,) = (adj[b] & inner) - {i}
    (u,) = adj[i] & adj[left_label] & inner
    (v,) = adj[i] & adj[r] & inner
    for t in [(i, left_label, u), (i, r, v), (i, left_label, a), (i, r, b), (i, j, a), (i, j, b)]:
        assert tuple(sorted(t)) in tri
    return a, b, j, left_label, r, u, v


def size(p):
    return isqrt(norm(p)) + 1


def add(a, b):
    return tuple(i + j for i, j in zip(a, b))


@lru_cache(65536)
def sign(a, b, c, d):
    points = [a, b, c, d]
    p, q, r, s = (x for x, _ in points)
    val = dot(cross(sub(q, p), sub(r, p)), sub(s, p))
    err = 0
    for i, (_, ra) in enumerate(points):
        (x, A), (y, C), (z, E) = points[:i] + points[i + 1 :]
        err += ra * size(cross(sub(x, y), sub(x, z))) + A * C * E
        for j in range(i):
            f, g = [points[k][0] for k in range(4) if k != i and k != j]
            err += ra * points[j][1] * size(sub(f, g))
    return (val > err) - (val < -err)


def turn(origin, L, U, w, p, q):
    if p == w and not q:
        return U
    o, e = origin
    neighbor, f = L
    u, g = U
    mid = add(o, neighbor)
    ray = sub(add(u, u), mid)
    perp = cross(sub(neighbor, o), ray)
    x = tuple(((w * a + p * b) * D + q * c) // (2 * w * D) for a, b, c in zip(mid, ray, perp))
    trans = abs(w - p) * (e + f) + 2 * abs(p) * g
    rot = (e + f) * size(ray) + D * (2 * g + e + f)
    return x, (D * trans + abs(q) * rot) // (2 * w * D) + 3


def arc(origin, L, U):
    @lru_cache(None)
    def controls(section):
        k, h, m = section
        out = []
        for x, y in [(h, h), (h, h + 1), (h + 1, h + 1)]:
            w = m * m + x * y
            p, q = m * m - x * y, m * (x + y)
            for _ in range(k):
                p, q = -q, p
            out.append((turn(origin, L, U, w, p, q), p == w and q == 0))
        return out

    return controls


def solve(origin, A, C):
    o, r = origin
    terms = []
    for (a, x), (c, y) in product(A, C):
        p, q = sub(a, o), sub(c, o)
        e, f = x + r, y + r
        uncertainty = e * size(q) + f * size(p) + e * f
        h = D**2 + dot(p, q)
        terms.append((h, uncertainty, add(p, q), cross(p, q), e + f))
    lo = min(h - d for h, d, *_ in terms)
    hi = max(h + d for h, d, *_ in terms)
    if 2 * hi < D**2:
        return None
    assert 0 < lo <= hi < 2 * D**2

    def k(h):
        return isqrt(max(0, 4 * h - 2 * D * D) * D * D // (2 * D**2 - h))

    ends = k(lo), k(hi) + 1
    result = []
    for side in [1, -1]:
        balls = []
        for (h, d, v, n, e), z in product(terms, ends):
            num = [D * D * a + side * z * b for a, b in zip(v, n)]
            pt = tuple(a // (2 * h) for a in num)
            # Use the numerator norm directly, before center rounding.
            err = ((e * D**2 + z * d) * h + d * size(num)) // (2 * h * (h - d)) + 3
            balls.append((pt, err))
        center = tuple(sum(t) // len(balls) for t in zip(*(x for x, _ in balls)))
        result.append((add(o, center), r + max(size(sub(x, center)) + e for x, e in balls)))
    return result


def cover(i, X, trees, count):
    a, b, j, left_label, r, u, v = shape(i)
    left = arc(X[i], X[left_label], X[u])
    right = arc(X[i], X[r], X[v])
    used = {i, left_label, r, u, v}

    def contact(proofs, A, C, J=None):
        missing = []
        for side, skip, *labels in proofs:
            assert side in (-1, 1) and len(set(labels)) == len(labels) == 5
            assert labels[0] in adj[labels[1]] and tuple(sorted(labels[2:])) in tri
            assert set(labels) <= inner | {a, b, j} and (j not in labels or J is not None)
            used.update(inner & set(labels))
            for h, coeff in enumerate((1, -1, -1, 1, -1)):
                ids = labels[:h] + labels[h + 1 :]
                if h == skip:
                    inv = sum(p > q for p, q in combinations(ids, 2))
                    missing.append((sorted(ids), side * coeff * (-1) ** inv))
                    continue

                def choices(t):
                    if t == a:
                        return [x for x, z in A if not z or u not in ids]
                    if t == b:
                        return [x for x, z in C if not z or v not in ids]
                    return [J if t == j else X[t]]

                groups = list(map(choices, ids))
                assert all(groups)
                for args in product(*groups):
                    assert sign(*args) == side * coeff, (i, ids)
        if len(proofs) == 1:
            assert not missing
        else:
            assert len(proofs) == 2 and len(missing) == 2
            assert missing[0] == (missing[1][0], -missing[1][1])
            count["paired"] += 1

    stack = [
        ((q, 0, 1), (w, 0, 1), t)
        for (q, w), t in zip(product(range(4), repeat=2), trees, strict=True)
    ]
    while stack:
        x, y, (tag, *args) = stack.pop()
        if tag in (0, 1):
            assert len(args) == 2
            q, h, m = (x, y)[tag]
            for k, t in enumerate(args):
                part = q, 2 * h + k, 2 * m
                stack.append((x, part, t) if tag else (part, y, t))
            continue
        A, C = left(x), right(y)
        count[tag] += 1
        if tag == 2:
            (pf,) = args
            contact(pf, A, C)
        else:
            roots = solve(X[i], [t for t, _ in A], [t for t, _ in C])
            if tag == 3:
                assert not args and roots is None
            else:
                assert tag == 4 and roots is not None
                for w, pf in zip(roots, args, strict=True):
                    contact(pf, A, C, w)
    return used


def allpaths(maps, n):
    paths = [load(work, k) for k in range(1, 10)]
    return [[p[maps[n][i]] for i in range(617)] for p in paths]


def enclosures(paths, budget):
    ref = paths[0]
    ratio = D // R
    drift = [max(mag(minus(c[i], p)) for c in paths) + budget for i, p in enumerate(ref)]
    slope = list(map(speed, ref))
    full = [
        max(mag([[a[0] - b[0], *a[1:]] for a, b in zip(c[i], p)]) for c in paths) + budget
        for i, p in enumerate(ref)
    ]

    def get(k, m, eps=0):
        pad = D * eps // 10**6
        if not m:
            assert not k
            return {
                i: (tuple(a[0] * ratio for a in p), full[i] * ratio + pad)
                for i, p in enumerate(ref)
            }
        return {
            i: (
                tuple(x * ratio // m**31 for x in evaluate(p, k, m)),
                pad + 3 + drift[i] * ratio + slope[i] * ratio // m,
            )
            for i, p in enumerate(ref)
        }

    return get


def run(stage, maps, Y):
    file = {272: "angles", 324: "rebuilt", 325: "rebuilt", 338: "gate297"}[stage]
    doc = json.loads(gzip.decompress((folder / (file + ".json.gz")).read_bytes()))
    paths = allpaths(maps, stage)
    balls = enclosures(paths, 6 * 10**10 if stage == 338 else 2 * 10**13)
    todo = []
    if stage == 338:
        for m, pad in enumerate([750, 10]):
            X = {
                i: (tuple(v * D // B for v in Y[m][maps[stage][i]]), 3 + pad * D // 10**6)
                for i in inner
            }
            assert len(cover(297, X, doc["AB"[m]], Counter())) == 23
        for pad, end in [(500, 16), (300, 8), (100, 4)]:
            todo.append((297, pad, doc[str(pad)], Fraction(1, end)))
    else:
        for i, (eps, ts) in doc.items():
            if stage == 325 and i == "286":
                continue
            todo.append((int(i), eps, ts, Fraction(1)))
    total = Counter()
    used = {}
    for i, pad, items, right in todo:
        t = Fraction()
        c = Counter()
        g = set()
        for k, m, tree in items:
            assert m >= 0 and t == Fraction(1, 2) + Fraction(k - 1, 2 * (m or 1))
            t += Fraction(1, m or 1)
            g.update(cover(i, balls(k, m, pad), tree, c))
        assert t == right
        print(stage, i, pad, len(items), len(g), dict(c), flush=True)
        used[i] = g
        total.update(c)
    if stage == 272:
        assert used[327].isdisjoint(used[352])
        assert all((a & b).isdisjoint(range(232, 617)) for a, b in combinations(used.values(), 2))
        assert (total[2], total[3], total[4]) == (62384, 514, 74593)
    print("total", stage, dict(total), flush=True)


if __name__ == "__main__":
    stages = list(map(int, sys.argv[3:]))
    if stages == [272]:
        maps = {272: dict(enumerate(range(617)))}
        Y = None
    else:
        maps, Y, *_ = build(False)
    for stage in stages:
        run(stage, maps, Y)
