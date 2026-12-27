"""Integer interval replay of a doubly infinite screw strip. Run with Python 3.10+."""

import json
from functools import cache
from math import isqrt
from pathlib import Path

from strip import build, extend, shifted, topology

Q = 10**120
G = 10**15
here = Path(__file__).resolve().parent


class I:
    """[lo/Q,hi/Q] with outward rounding."""

    __slots__ = ("hi", "lo")

    def __init__(self, lo, hi):
        assert lo <= hi
        self.lo, self.hi = lo, hi

    def __neg__(self):
        return I(-self.hi, -self.lo)

    def __add__(a, b):
        return I(a.lo + b.lo, a.hi + b.hi)

    def __sub__(a, b):
        return a + (-b)

    def __mul__(a, b):
        z = [a.lo * b.lo, a.lo * b.hi, a.hi * b.lo, a.hi * b.hi]
        return I(min(z) // Q, -(-max(z) // Q))

    def inv(a):
        assert a.lo > 0
        return I(Q * Q // a.hi, -(-Q * Q // a.lo))

    def root(a):
        assert a.lo > 0
        return I(isqrt(a.lo * Q), isqrt(a.hi * Q) + 1)

    def grid(a):
        # Verify the entire interval within one unit of this grid integer.
        t = (a.lo + a.hi) * G // (2 * Q)
        assert (t - 1) * Q <= a.lo * G and a.hi * G <= (t + 1) * Q
        return t


def rat(a, b=1):
    assert isinstance(a, int) and isinstance(b, int) and b > 0
    return I(a * Q // b, -(-a * Q // b))


def add(x, y):
    return tuple(a + b for a, b in zip(x, y))


def sub(x, y):
    return tuple(a - b for a, b in zip(x, y))


def scale(x, r):
    return tuple(a * r for a in x)


def dot(x, y):
    return x[0] * y[0] + x[1] * y[1] + x[2] * y[2]


def cross(a, b):
    x, y, z = a
    u, v, w = b
    return (y * w - z * v, z * u - x * w, x * v - y * u)


def norm2(a):
    return dot(a, a)


one, two = rat(1), rat(2)


def step(h):
    t = h * h
    assert h.lo > 0
    c = -(one + two * t) * (two * (one - t)).inv()
    s = (one - c * c).root()
    q = (-(one - t) * rat(1, 2), -(one - t) * rat(3).root() * rat(1, 6), rat(0))

    @cache
    def turn(k):
        # Binary powers avoid the interval inflation of many small turns.
        if k == 0:
            return one, rat(0)
        if k == 1:
            return c, s
        a, b = turn(k // 2)
        r, t = a * a - b * b, two * a * b
        if k % 2:
            return r * c - t * s, r * s + t * c
        return r, t

    def move(p, k):
        x, y, z = p
        a, b = turn(abs(k))
        if k < 0:
            b = -b
        return (a * x - b * y, b * x + a * y, z + h * rat(k))

    return q, move


def choose(neighbors, choice, den):
    a, b = neighbors[:2]
    u = sub(b, a)
    if len(neighbors) == 2:
        assert len(choice) == 3
        mid = scale(add(a, b), rat(1, 2))
        w = sub(tuple(rat(x, den) for x in choice), mid)
        t = norm2(u)
        y = sub(w, scale(u, dot(w, u) * t.inv()))
        r = (one - t * rat(1, 4)).root()
        return add(mid, scale(y, r * norm2(y).root().inv()))
    assert len(neighbors) == 3 and choice in (-1, 1)
    v = sub(neighbors[2], a)
    n = cross(u, v)
    z = norm2(n)
    m = scale(
        add(scale(cross(v, n), norm2(u)), scale(cross(n, u), norm2(v))), (two * z).inv()
    )
    r = ((one - norm2(m)) * z.inv()).root()
    return add(a, add(m, scale(n, r * rat(choice))))


def realize(data):
    k = data["rings"]
    selected = data.get("extra", [])
    block, parents = extend(k, selected) if selected else build(k)
    return reconstruct(data, block, parents)


def reconstruct(data, block, parents):
    k = data["rings"]
    selected = data.get("extra", [])
    dist = topology(k, block, parents, selected)
    h = rat(*data["rise"])
    q, move = step(h)
    X = [q]
    assert len(data["choices"]) == len(parents) - 1
    for v, choice in enumerate(data["choices"], 1):
        a = [move(X[t], i) for t, i in parents[v]]
        p = choose(a, choice, data["grid"])
        for y in a:
            d = norm2(sub(p, y))
            assert d.lo <= Q <= d.hi
        X.append(p)
    return X, dist, block, move, h


def edges(a):
    return [sub(p, q) for i, p in enumerate(a) for q in a[:i]]


def separate(a, b):
    def gap(n):
        s = [dot(p, n) for p in a]
        t = [dot(p, n) for p in b]
        return max(min(s) - max(t), min(t) - max(s)) > 2 * sum(map(abs, n))

    u, v = edges(a), edges(b)
    for group in (u, v):
        if len(group) == 3 and gap(cross(group[0], group[1])):
            return True
    for x in u:
        for y in v:
            if gap(cross(x, y)):
                return True
    for p in a:
        for q in b:
            d = sub(p, q)
            if gap(d):
                return True
            for x in u + v:
                if gap(cross(x, cross(d, x))):
                    return True
    return False


def all_pairs(X, block, move, h):
    # Build the faces at offset zero, then move them as a group.
    points = {(t, i): move(X[t], i) for f in block for t, i in f}
    low = min(v[2].lo for v in points.values())
    high = max(v[2].hi for v in points.values())
    last = (high - low) // h.lo
    assert low + (last + 1) * h.lo > high

    def boxes(d):
        p = {k: tuple(y.grid() for y in move(x, d)) for k, x in points.items()}
        for f in block:
            tri = [p[k] for k in f]
            x, y, z = zip(*tri)
            yield (
                min(x) - 1,
                max(x) + 1,
                min(y) - 1,
                max(y) + 1,
                min(z) - 1,
                max(z) + 1,
                tri,
            )

    first = list(boxes(0))
    tests = [0, 0, 0]
    pairs = 0
    for d in range(last + 1):
        for i, (l, r, b, u, m, n, t) in enumerate(boxes(d)):
            if d == 0:
                stop = i
            else:
                stop = len(first)
            pairs += stop
            for j, (L, R, B, U, M, N, T) in enumerate(first[:stop]):
                if l > R or L > r or b > U or B > u or m > N or M > n:
                    continue
                f = shifted(block[i], d)
                g = block[j]
                both = sorted(set(f) & set(g))
                assert len(both) < 3
                tests[len(both)] += 1
                for mask in range(1 << len(both)):
                    drop = {v for k, v in enumerate(both) if mask >> k & 1}
                    a = [p for v, p in zip(f, t) if v not in drop]
                    c = [p for v, p in zip(g, T) if v not in set(both) - drop]
                    assert separate(a, c), (i, j, d, mask)
    z = len(block)
    assert pairs == z * (z - 1) // 2 + last * z * z
    print(
        "last offset", last, "pair representatives", pairs, "overlapping boxes", tests
    )


def run(path):
    data = json.loads(path.read_text())
    k = data["rings"]
    X, dist, block, move, h = realize(data)
    print(
        k,
        "rings, rise",
        data["rise"],
        "vertices by layer",
        [dist.count(i) for i in range(max(dist) + 1)],
        "faces per step",
        len(block),
        flush=True,
    )
    all_pairs(X, block, move, h)
    print("PASS", path.name, flush=True)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    import sys

    files = list(map(Path, sys.argv[1:])) or [
        here / name for name in ("width3.json", "width4.json", "partial.json")
    ]
    for path in files:
        run(path)
