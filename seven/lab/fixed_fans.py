"""Certify that a particular patch admits no further two-step fans
with old vertices fixed. Run patch_exact.py first for existence.
"""

import json
import sys
from collections import Counter, defaultdict
from decimal import Decimal
from itertools import product
from math import isqrt
from pathlib import Path

from disk import disk
from patch_exact import G, certify_lengths, check, cross, dot, sub, topology


class Bound:
    """Outward-rounded interval [lo/G, hi/G]."""

    __slots__ = ("hi", "lo")

    def __init__(self, l, h):
        self.lo = l
        self.hi = h

    def __add__(a, b):
        return Bound(a.lo + b.lo, a.hi + b.hi)

    def __sub__(a, b):
        return Bound(a.lo - b.hi, a.hi - b.lo)

    def __mul__(a, b):
        e = a.lo * b.lo, a.lo * b.hi, a.hi * b.lo, a.hi * b.hi
        return Bound(min(e) // G, -(-max(e) // G))

    def reciprocal(a):
        check(a.lo > 0, "singular")
        return Bound(G * G // a.hi, -(-G * G // a.lo))

    def sqrt(a):
        check(a.lo >= 0, "negative")
        return Bound(isqrt(a.lo * G), isqrt(a.hi * G) + 1)

    def sign(a):
        return (a.lo > 0) - (a.hi < 0)


ONE = Bound(G, G)
TWO = ONE + ONE


def add(a, b):
    return tuple(x + y for x, y in zip(a, b))


def scale(a, t):
    return tuple(x * t for x in a)


def close(o, a, b):
    # The two outgoing link directions have unit length. A closing unit
    # direction has dot product 1/2 with both. See CONTINUATION.md.
    L, R = sub(a, o), sub(b, o)
    h = dot(L, R)
    if (ONE + TWO * h).hi < 0:
        return
    m = scale(add(L, R), (TWO * (ONE + h)).reciprocal())
    t = cross(L, R)
    u = scale(t, ((ONE - dot(m, m)) * dot(t, t).reciprocal()).sqrt())
    yield add(o, add(m, u))
    yield add(o, sub(m, u))


def hits(p, q, x, y, z):
    """Strict segment/triangle crossing by five orientation signs."""
    if p in (x, y, z) or q in (x, y, z):
        return False
    n = cross(sub(y, x), sub(z, x))
    if dot(n, sub(p, x)).sign() * dot(n, sub(q, x)).sign() != -1:
        return False

    def side(a, b):
        return dot(sub(q, p), cross(sub(a, p), sub(b, p))).sign()

    k = side(x, y)
    return k != 0 and k == side(y, z) == side(z, x)


def cuts(a, b):
    return any(hits(a[k - 1], a[k], *b) or hits(b[k - 1], b[k], *a) for k in range(3))


def collision(old, o, a, h, b):
    for t in [(o, a, h), (o, h, b)]:
        if any(
            max(x.hi for x in s) < min(x.lo for x in r)
            or max(x.hi for x in r) < min(x.lo for x in s)
            for s, r in zip(zip(*t), zip(*old))
        ):
            continue
        if cuts(old, t):
            return True
    return False


def verify(path):
    with open(path) as f:
        data = json.load(f, parse_float=Decimal)
    T = list(map(tuple, data["T"]))
    P = data["P"]
    X = certify_lengths(P, topology(len(P), T))
    X = [tuple(Bound(x - 2, x + 2) for x in p) for p in X]
    cut = len(disk(7)[1]) + disk(7)[0] - disk(6)[0]
    done = {t[0] for t in T[cut:]}
    fans = defaultdict(list)
    for f in disk(8)[1][cut:]:
        if f[0] not in done:
            fans[f[0]].append(f)
    cells = defaultdict(list)
    for i, t in enumerate(T):
        for k in t:
            cells[tuple(x.lo // G for x in X[k])].append(i)
    cnt = Counter()
    for v, fan in fans.items():
        if len(fan) != 2:
            continue
        o, a, b = X[v], X[fan[0][1]], X[fan[1][2]]
        near = {
            idx
            for key in product(*(range(z.lo // G - 2, z.lo // G + 3) for z in o))
            for idx in cells[key]
        }
        candidates = list(close(o, a, b))
        blockers = []
        for h in candidates:
            # This list is just a search accelerator. Only an explicit crossing
            # can eliminate a candidate. Failure to find one cannot certify it.
            hit = next(
                (
                    i
                    for i in sorted(near, reverse=True)
                    if collision(tuple(X[k] for k in T[i]), o, a, h, b)
                ),
                None,
            )
            blockers.append(hit)
        if None in blockers:
            cnt["unknown"] += 1
            print("unresolved vertex", v, "blocking faces", blockers)
        else:
            cnt["collision" if candidates else "angle"] += 1
    print(
        cnt["angle"],
        "blocked by angle,",
        cnt["collision"],
        "blocked by crossings,",
        cnt["unknown"],
        "unresolved",
    )
    check(not cnt["unknown"], "could not exclude every remaining two-step fan")
    print("PASS: every remaining two-step fan requires moving the patch")


if __name__ == "__main__":
    verify(
        sys.argv[1]
        if len(sys.argv) > 1
        else Path(__file__).with_name("sheets") / "hinged_8.json"
    )
