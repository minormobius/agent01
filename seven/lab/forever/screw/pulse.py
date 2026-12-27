"""Replay the traveling pulse proof in pulse.md with python3 -S pulse.py."""

import json
from collections import Counter
from functools import lru_cache

from check import (
    G,
    I,
    Q,
    add,
    all_pairs,
    cross,
    dot,
    edges,
    here,
    norm2,
    one,
    rat,
    realize,
    scale,
    sub,
    two,
)
from crossing import sign
from order import twist
from strip import extend, shifted

# t_{i+3} >= t_i - DROP / 1000
DROP = 242
DIAL = 74
ZERO = I(0, 0)


class Jet:
    """Value at the midpoint, derivative enclosure in normalized time, range."""

    def __init__(self, c, d=ZERO):
        self.c, self.d = c, d
        self.r = c + I(-Q, Q) * d

    def __add__(self, x):
        return Jet(self.c + x.c, self.d + x.d)

    def __neg__(self):
        return Jet(-self.c, -self.d)

    def __sub__(self, x):
        return self + -x

    def __mul__(self, x):
        return Jet(self.c * x.c, self.d * x.r + self.r * x.d)

    def inv(self):
        v = self.r.inv()
        return Jet(self.c.inv(), -self.d * v * v)

    def root(self):
        return Jet(self.c.root(), self.d * (two * self.r.root()).inv())


def joint(nb, sgn, guide):
    a, b = nb[:2]
    u = sub(b, a)
    if len(nb) == 2:
        m = scale(add(a, b), Jet(rat(1, 2)))
        v = sub(guide, m)
        v = sub(v, scale(u, dot(u, v) * norm2(u).inv()))
        return add(
            m,
            scale(v, ((Jet(one) - norm2(u) * Jet(rat(1, 4))) * norm2(v).inv()).root()),
        )
    v = sub(nb[2], a)
    n = cross(u, v)
    z = norm2(n)
    m = scale(
        add(scale(cross(v, n), norm2(u)), scale(cross(n, u), norm2(v))),
        (Jet(two) * z).inv(),
    )
    return add(
        a, add(m, scale(n, Jet(rat(sgn)) * ((Jet(one) - norm2(m)) * z.inv()).root()))
    )


def test(a, b):
    def gap(n):
        def low(p):
            return dot(n, p[0]) - dot(ab, p[1])

        def high(p):
            return dot(n, p[0]) + dot(ab, p[1])

        ab = tuple(map(abs, n))
        return min(map(low, a)) > max(map(high, b)) or min(map(low, b)) > max(
            map(high, a)
        )

    u, v = edges([p for p, r in a]), edges([p for p, r in b])
    for group in u, v:
        if len(group) == 3 and gap(cross(group[0], group[1])):
            return True
    for x in u:
        for y in v:
            if gap(cross(x, y)):
                return True
    for p, _ in a:
        for q, _ in b:
            d = sub(p, q)
            if gap(d):
                return True
            for x in u + v:
                if gap(cross(x, cross(d, x))):
                    return True
    return False


def box(p):
    coords = tuple(((x.lo + x.hi) * G) // (2 * Q) for x in p)
    errors = tuple(
        (max(x.hi * G - y * Q, y * Q - x.lo * G) + Q - 1) // Q
        for x, y in zip(p, coords)
    )
    return coords, errors


def bounds(T):
    return tuple(
        (min(p[i] - r[i] for p, r in T), max(p[i] + r[i] for p, r in T))
        for i in range(3)
    )


def clear(a, b):
    return any(l > R or L > r for (l, r), (L, R) in zip(a, b))


def cert(f, g, a, b):
    both = sorted(set(f) & set(g))
    for mask in range(1 << len(both)):
        drop = {v for k, v in enumerate(both) if mask >> k & 1}
        x = [p for v, p in zip(f, a) if v not in drop]
        y = [p for v, p in zip(g, b) if v not in set(both) - drop]
        if not test(x, y):
            return False
    return True


def pose(data, num, den):
    """Exact pose at a rational parameter, via the original construction."""
    new = dict(data)
    new["choices"] = [
        [x * den for x in v] if isinstance(v, list) else v for v in data["choices"]
    ]
    new["grid"] = data["grid"] * den
    new["choices"][DIAL - 1] = [
        x * (den - num) + y * num
        for x, y in zip(data["choices"][DIAL - 1], data["target"])
    ]
    return realize(new)[0]


def endpoints(data, X, B, move, h):
    w = twist(h)
    # One determinant reverses. The normal used here is not normalized.
    for num in (0, 667, 668, 1000):
        Y = pose(data, num, 1000)
        for i, f in enumerate(B[1:], 1):
            p, q, r = (move(Y[v], j) for v, j in f)
            n = cross(sub(q, p), sub(r, p))
            for k, (x, y, z) in enumerate((p, q, r)):
                val = dot(n, (-w * y, w * x, one))
                if i == 141 and k == 0 and num >= 668:
                    assert val.hi < 0
                else:
                    assert val.lo > 0
    # A drop of 243/1000 fails, even with all other blocks at zero.
    assert B[142] == ((48, 0), (104, 0), (75, 0))
    assert B[141] == ((48, 0), (103, 0), (104, 0))
    Y = pose(data, 243, 1000)
    a, b, c = (Y[t] for t in (48, 104, 75))
    p, q = move(X[104], 3), move(X[48], 3)
    assert [sign(a, b, c, x) for x in (p, q)] == [-1, 1]
    assert [sign(p, q, x, y) for x, y in ((a, b), (b, c), (c, a))] == [1, 1, 1]
    print("Sign reversal bracketed. Strict piercing at drop 243/1000.", flush=True)


def solve():
    data = json.loads((here / "pulse.json").read_text())
    t, guide = DIAL, data["target"]
    k, extra = data["rings"], data["extra"]
    assert k == 4 and len(extra) == 18 and data["rise"] == [1, 500]
    assert isinstance(data["choices"][t - 1], list) and len(guide) == 3
    X, levels, B, move, h = realize(data)
    _, P = extend(k, extra)
    assert len(B) == 146 and [levels.count(i) for i in range(6)] == [
        1,
        2,
        5,
        13,
        34,
        52,
    ]
    endpoints(data, X, B, move, h)
    # This covers all pairs untouched by the motion.
    all_pairs(X, B, move, h)
    changing = {t}
    for u, par in enumerate(P):
        if any(v in changing for v, j in par):
            changing.add(u)
    changed = sorted(changing)
    for u in changed:
        assert all(j == 0 for v, j in P[u] if v in changing)
    dynamic = [i for i, f in enumerate(B) if any(v in changing for v, j in f)]
    assert all(j == 0 for f in B for v, j in f if v in changing)
    print("moving", changed, dynamic, flush=True)
    assert changed == [74, 102, 103, 104] and dynamic == [95, 138, 139, 140, 141, 142]

    @lru_cache(512)
    def jets(c):
        # On the closed cell [lo/den,hi/den], the normalized parameter runs from -1 to 1.
        lo, hi, den = c
        M = {}
        for u in changed:
            par = [
                M[v] if v in changing else tuple(map(Jet, move(X[v], j)))
                for v, j in P[u]
            ]
            choice = data["choices"][u - 1]
            vector = None
            if isinstance(choice, list):
                target = guide if u == t else choice
                vector = tuple(
                    Jet(
                        rat(2 * den * x + (lo + hi) * (y - x), 2 * den * data["grid"]),
                        rat((hi - lo) * (y - x), 2 * den * data["grid"]),
                    )
                    for x, y in zip(choice, target)
                )
            M[u] = joint(par, choice, vector)
        return M

    @lru_cache(None)
    def positions(c):
        return {u: tuple(v.r for v in p) for u, p in jets(c).items()}

    # Bound the derivative of each corner determinant on the changing faces.
    w = Jet(twist(h))

    def certify_turn(c):
        D = jets(c)
        for i in dynamic:
            p, q, r = (
                D[v] if v in D else tuple(map(Jet, move(X[v], j))) for v, j in B[i]
            )
            n = cross(sub(q, p), sub(r, p))
            for k, (x, y, z) in enumerate((p, q, r)):
                value = dot(n, (-w * y, w * x, Jet(one)))
                ok = value.d.hi < 0 if (i, k) == (141, 0) else value.r.lo > 0
                if not ok:
                    assert c[2] < 2**12, (i, k)
                    return sum(certify_turn(part) for part in children(c))
        return 1

    @lru_cache(8192)
    def tri(i, d, c):
        M = positions(c)
        return tuple(box(move(M.get(v, X[v]), j + d)) for v, j in B[i])

    def children(c):
        a, b, d = c
        return ((2 * a, a + b, 2 * d), (a + b, 2 * b, 2 * d))

    # Use the enclosure of the entire motion for the offset cutoff.
    root = (0, 1, 1)
    print(
        "Reversal and all remaining signs certified on",
        certify_turn(root),
        "cells",
        flush=True,
    )
    whole = [bounds(tri(i, 0, root)) for i in range(len(B))]
    low = min(bb[2][0] for bb in whole)
    high = max(bb[2][1] for bb in whole)
    last = (high - low) * Q // (h.lo * G)
    assert (last + 1) * h.lo * G > (high - low) * Q
    stats = Counter()

    def prove(i, j, d, c, e):
        # i is later than j by d steps for two moving faces.
        # Omit only rectangles entirely forbidden by the slope rule.
        if d > 0 and d % 3 == 0 and j in dynamic:
            min_drop_num = e[0] * c[2] - c[1] * e[2]
            if min_drop_num * 1000 > c[2] * e[2] * (d // 3) * DROP:
                stats["omitted"] += 1
                return
        stats["checks"] += 1
        a = tri(i, d, c)
        b = tri(j, 0, e)
        if clear(bounds(a), bounds(b)) or cert(shifted(B[i], d), B[j], a, b):
            return
        assert max(c[2], e[2]) < 2**26, (i, j, d, c, e)
        stats["splits"] += 1
        if d == 0 and j in dynamic:
            assert c == e
            for part in children(c):
                prove(i, j, d, part, part)
        elif j not in dynamic or c[2] <= e[2]:
            for part in children(c):
                prove(i, j, d, part, e)
        else:
            for part in children(e):
                prove(i, j, d, c, part)

    # Put a moving face at shift and the other at zero. For two
    # moving faces keep just positive shifts and the same-block diagonal.
    for d in range(last + 1):
        for shift in (d, -d) if d else (0,):
            for i in dynamic:
                b = bounds(tri(i, shift, root))
                for j, a in enumerate(whole):
                    if j in dynamic and (shift < 0 or (shift == 0 and j <= i)):
                        continue
                    stats["pairs"] += 1
                    if not clear(a, b):
                        prove(i, j, shift, root, root)
    f = len(B)
    s = f - len(dynamic)
    assert stats["pairs"] == f * (f - 1) // 2 - s * (s - 1) // 2 + last * (
        f * f - s * s
    )
    print("Last offset", last, dict(stats))
    print("PASS for every sequence with drop at most", DROP, "/ 1000")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    solve()
