"""Integer ball arithmetic for the free sixth-ring fan exclusion."""

from functools import lru_cache
from itertools import combinations, product
from math import isqrt
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parents[2] / "papers/p22"))
from double import arcs, halves
from verify22 import dot, norm2, sub, edges, prev
from fourth import cross
from remaining import D

n, triangles, level = prev.disk(6)
bars = set(edges(triangles))
faces = {tuple(sorted(t)) for t in triangles}
links = [set() for _ in range(n)]
for a, b in bars:
    links[a].add(b)
    links[b].add(a)


def length(a):
    return isqrt(norm2(a)) + 1


def plus(a, b):
    return tuple(x + y for x, y in zip(a, b, strict=True))


def shape(i):
    assert 232 <= i < 379
    a, b = sorted(k for k in links[i] if 617 <= k < 1002)
    (j,) = [k for k in links[i] if k >= 1002]
    (l,) = [k for k in links[a] if k < 617 and k != i]
    (r,) = [k for k in links[b] if k < 617 and k != i]
    (u,) = [k for k in links[i] & links[l] if k < 617]
    (v,) = [k for k in links[i] & links[r] if k < 617]
    for f in [(i, l, u), (i, r, v), (i, l, a), (i, r, b), (i, a, j), (i, b, j)]:
        assert tuple(sorted(f)) in faces
    return a, b, j, l, r, u, v


def circle(origin, other, third):
    o, ro = origin
    k, rk = other
    y, ry = third
    twice = plus(o, k)
    t = sub(plus(y, y), twice)
    w = cross(sub(k, o), t)
    e = ro + rk

    @lru_cache(None)
    def control(c):
        h, p, q = c
        assert h > 0 and abs(p) <= h and abs(q) <= h
        if p == h and q == 0:
            return third, True
        point = tuple(
            ((h * m + p * s) * D + q * z) // (2 * h * D)
            for m, s, z in zip(twice, t, w, strict=True)
        )
        radius = (
            (abs(h - p) * e + 2 * abs(p) * ry) * D
            + abs(q) * (length(t) * e + (2 * ry + e) * D)
        ) // (2 * h * D) + 3
        return (point, radius), False

    return control


def third_balls(origin, A, C):
    o, ro = origin
    pairs = []
    for (x, rx), (y, ry) in product(A, C):
        p, q = sub(x, o), sub(y, o)
        e, f = ro + rx, ro + ry
        h = D * D + dot(p, q)
        delta = e * length(q) + f * length(p) + e * f
        pairs.append((p, q, e, f, h, delta))
    lo = min(h - d for p, q, e, f, h, d in pairs)
    hi = max(h + d for p, q, e, f, h, d in pairs)
    if 2 * hi < D * D:
        return None
    assert lo > 0 and hi < 2 * D * D

    def scale(h):
        return isqrt(max(0, 4 * h - 2 * D * D) * D * D // (2 * D * D - h))

    span = (scale(lo), scale(hi) + 1)

    def ball(sign):
        pts = []
        for p, q, e, f, h, d in pairs:
            for k in span:
                w = tuple(
                    (D * D * s + sign * k * z) // (2 * h)
                    for s, z in zip(plus(p, q), cross(p, q))
                )
                margin = ((e + f) * D * D + k * d + 2 * (length(w) + 2) * d) // (
                    2 * (h - d)
                ) + 3
                pts.append((w, margin))
        center = tuple(sum(row) // len(pts) for row in zip(*(pt for pt, _ in pts)))
        rad = max(length(sub(pt, center)) + m for pt, m in pts)
        return plus(o, center), ro + rad

    return ball(1), ball(-1)


@lru_cache(65536)
def orientation(p, q, r, s):
    a, A = p
    b, B = q
    c, C = r
    d, E = s
    u, v, w = sub(b, a), sub(c, a), sub(d, a)
    y, z = sub(c, b), sub(d, b)
    vw = cross(v, w)
    error = (
        A * length(cross(y, z))
        + B * length(vw)
        + C * length(cross(u, w))
        + E * length(cross(u, v))
        + A * B * length(sub(d, c))
        + A * C * length(z)
        + A * E * length(y)
        + B * C * length(w)
        + B * E * length(v)
        + C * E * length(u)
        + A * B * (C + E)
        + (A + B) * C * E
    )
    value = dot(u, vw)
    assert abs(value) > error
    return 1 if value > 0 else -1


def cover(i, old, trees, stats):
    a, b, j, l, r, u, v = shape(i)
    left = circle(old[i], old[l], old[u])
    right = circle(old[i], old[r], old[v])
    support = {i, l, r, u, v}

    def check(A, C, proof, fifth=None):
        def witness(row):
            side, skip, *t = row
            assert len(t) == len(set(t)) == 5 and side in (-1, 1)
            assert tuple(sorted(t[:2])) in bars and tuple(sorted(t[2:])) in faces
            assert all(k in old or k in (a, b, j) for k in t)
            assert j not in t or fifth is not None
            support.update(k for k in t if k < 617)
            bad = None
            for d in range(5):
                ids = t[:d] + t[d + 1 :]
                sign = side * (-1) ** d * (1 if d < 2 else -1)
                if d == skip:
                    parity = sum(x > y for x, y in combinations(ids, 2))
                    bad = (sorted(ids), sign * (-1) ** parity)
                    continue
                choices = []
                for k in ids:
                    if k == a:
                        points = [point for point, zero in A if not (zero and u in ids)]
                    elif k == b:
                        points = [point for point, zero in C if not (zero and v in ids)]
                    else:
                        points = [fifth if k == j else old[k]]
                    assert points
                    choices.append(points)
                for z in product(*choices):
                    assert orientation(*z) == sign
            return bad

        if len(proof) == 1:
            assert witness(proof[0]) is None
            stats["direct"] += 1
        else:
            first, second = proof
            seq, s = witness(first)
            assert witness(second) == (seq, -s)
            stats["paired"] += 1

    def visit(A, C, tree):
        tag, *data = tree
        if tag in (0, 1):
            stats["splits"] += 1
            for arc, t in zip(halves(A if tag == 0 else C), data, strict=True):
                visit(arc, C, t) if tag == 0 else visit(A, arc, t)
            return
        U = [left(t) for t in A]
        V = [right(t) for t in C]
        if tag == 2:
            check(U, V, *data)
            stats["edge"] += 1
            return
        balls = third_balls(old[i], [p for p, _ in U], [p for p, _ in V])
        if tag == 3:
            assert not data and balls is None
            stats["length"] += 1
        else:
            assert tag == 4 and balls is not None
            for point, pf in zip(balls, data, strict=True):
                check(U, V, pf, point)
            stats["both"] += 1

    for (A, C), tree in zip(product(arcs, repeat=2), trees, strict=True):
        visit(A, C, tree)
    return support
