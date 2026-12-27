"""Check the additional hypotheses in obstruction.md. Separate from embedding."""

import json
from fractions import Fraction

from check import I, Q, add, cross, dot, here, one, rat, realize, scale, sub, two
from strip import rim


def twist(h):
    # tan(theta - 2pi/3), then bounds via the alternating atan series.
    c = -(one + two * h * h) * (two * (one - h * h)).inv()
    s = (one - c * c).root()
    rt = rat(3).root()
    t = (-s - rt * c) * (-c + rt * s).inv()
    assert 0 < t.lo <= t.hi < Q
    assert c.hi < 0 and s.lo > 0
    term = t
    x = t
    for j in range(1, 12):
        term = -term * t * t
        a = x + term * rat(1, 2 * j + 1)
        xprev, x = x, a
    return I(x.lo, xprev.hi) * h.inv()


def det(p, q):
    return p[0] * q[1] - p[1] * q[0]


def prod(p, q):
    return p[0] * q[0] + p[1] * q[1]


def positive(p, q, w, beta):
    # Numerator of d(azimuth - w*z - beta*log r) along the straight edge.
    d = sub(q, p)

    def num(y):
        return det(y, d) - w * d[2] * prod(y, y) - beta * prod(y, d)

    def part(a, b, depth):
        left, right = num(a), num(b)
        assert left.lo > 0 and right.lo > 0
        mid = scale(add(a, b), rat(1, 2))
        control = two * num(mid) - rat(1, 2) * (left + right)
        if control.lo <= 0:
            assert depth > 0
            part(a, mid, depth - 1)
            part(mid, b, depth - 1)

    part(p, q, 8)


def ray(p, q):
    """Signed crossings of the positive x ray, with endpoints off the x axis."""
    for v in (p, q):
        assert v[1].lo > 0 or v[1].hi < 0
    if p[1].lo > 0 and q[1].hi < 0:
        return -ray(q, p)
    if p[1].hi < 0 and q[1].lo > 0:
        a = det(p, q)
        assert a.lo > 0 or a.hi < 0
        return int(a.lo > 0)
    return 0


def verify(name, beta):
    X, _, B, move, h = realize(json.loads((here / name).read_text()))
    w = twist(h)
    for f in B[1:]:
        p, q, r = (move(X[t], j) for t, j in f)
        n = cross(sub(q, p), sub(r, p))
        for x, y, _ in (p, q, r):
            assert dot(n, (-w * y, w * x, one)).lo > 0
    R = rim(B)
    start = t = min(R)
    seen = set()
    i = turns = 0
    for _ in range(len(R)):
        assert t not in seen
        seen.add(t)
        u, j = R[t]
        p = move(X[t], i)
        q = move(X[u], i + j)
        positive(p, q, w, beta)
        turns += ray(p, q)
        i += j
        t = u
    assert t == start and i == -2
    assert det(X[start], q).lo > 0
    assert turns + ray(q, X[start]) == 0
    print(name, "positive face directions and one ordered rim turn")


def bounds():
    targets = {
        9: "0.082",
        10: "0.0244",
        11: "0.0104",
        13: "0.00204",
        14: "0.000895",
        20: "0.00000554",
        30: "0.00000000081",
    }
    p, q, n = 1, 2, 0
    for k in range(1, 31):
        n += p + q
        p, q = q, 3 * q - p
        if k not in targets:
            continue
        R = k + Fraction(578, 1000)
        r = Fraction(289, 1000)
        B = 8 * Fraction(22, 7) * R * R / (3 * n)
        assert B * (R + r) < 1
        assert B * B < 3 * (1 - (B * (R + r)) ** 2) * Fraction(targets[k]) ** 2
        print("width", k, "outer faces", n, "rise <", targets[k])


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("enable assertions")
    for name in ["width3.json", "width4.json", "partial.json"]:
        verify(name, rat(-14, 100) if name == "partial.json" else rat(0))
    bounds()
