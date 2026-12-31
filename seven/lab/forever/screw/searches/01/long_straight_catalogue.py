"""Exact classification of all long-chord patterns on a simple seven-star."""

from collections import Counter
from functools import lru_cache
from itertools import product
from math import isqrt
from pathlib import Path
import json

from long_straight_cap import retained
from long_straight_words import (
    V,
    edge,
    marks,
    tr,
    forbid,
    sat,
    catalogue,
    star,
    test_star,
    orbit,
    rep,
    name,
)


def signs(L):
    # A short three-step chord requires equal signs on its two interior folds.
    ids = [tr((i - 1) % 7, i, (i + 1) % 7) for i in V]
    equal = [(i, (i + 1) % 7) for i in V if edge((i - 1) % 7, (i + 2) % 7) not in L]
    rows = list(forbid(L)) + [("same", (ids[i], -ids[j])) for i, j in equal]

    def extend(h):
        if len(h) == 7:
            yield h
            return
        i = len(h)
        for y in (-1, 1):
            rows.append(("fold", (ids[0], -y * ids[i])))
            if sat(rows):
                yield from extend(h + (y,))
            rows.pop()

    yield from extend((1,))


def initial(L, h):
    return tuple(
        ((1, y), (0, y)) if i in marks(L) else ((1, 0), (1, y)) for i, y in enumerate(h)
    )


# A product of k factors has integer entries times these square roots.
radicals = [(1, 2, 6, 3), (3, 6, 2, 1)]


def radical_table(parity):
    coeff = []
    for i, a in enumerate(radicals[parity]):
        for j, b in enumerate(radicals[1]):
            k = i ^ j
            c = radicals[1 - parity][k]
            t = isqrt((a * b) // c)
            assert t * t * c == a * b
            negative = i and j and (i == j or (j - i) % 3 == 2)
            coeff.append((i, j, k, -t if negative else t))
    return coeff


hamilton = [radical_table(i) for i in (0, 1)]


@lru_cache(maxsize=40000)
def qprod(w):
    if not w:
        return (1, 0, 0, 0)
    a = qprod(w[:-1])
    C, S = w[-1]
    b = (S, C, C, -S)
    out = [0] * 4
    for i, j, k, t in hamilton[(len(w) - 1) % 2]:
        out[k] += t * a[i] * b[j]
    return tuple(out)


def constraints(L, h, D):
    corners = list(product(*D))
    # Row order 3i,3i+1,3i+2 for the imaginary parts starting at i.
    for i in V:
        yield from zip(*(qprod(w[i:] + w[:i])[1:] for w in corners))

    def lift(i, j, fun):
        # Fix the other five coordinates at one of their endpoint choices.
        # Its weight in a convex interpolation is nonnegative.
        a = 1 << (6 - i)
        b = 1 << (6 - j)
        for k in range(128):
            if k & (a | b):
                continue
            coeff = [0] * 128
            for l in (k, k | a, k | b, k | a | b):
                coeff[l] = fun(*corners[l][i], *corners[l][j])
            yield coeff

    for i in V:
        j = (i + 1) % 7
        if h[i] != h[j]:
            continue
        sign = 1 if edge((i - 1) % 7, (i + 2) % 7) in L else -1
        yield from lift(i, j, lambda C, S, E, T: sign * (S * T - 4 * C * E))

    if h[3] == h[4] == 1 and 3 in marks(L) and 4 not in marks(L):
        # Tangent at 9/10, homogenized independently in both arguments.
        yield from lift(3, 4, lambda C, S, E, T: 131 * S * E + 50 * C * T - 180 * C * E)


def certify(L, h, D, proof):
    if isinstance(proof, dict):
        i = proof["split"]
        l, r = D[i]
        m = tuple(u + v for u, v in zip(l, r))
        P, Q = proof["parts"]
        return certify(L, h, D[:i] + ((l, m),) + D[i + 1 :], P) + certify(
            L, h, D[:i] + ((m, r),) + D[i + 1 :], Q
        )
    rows = list(constraints(L, h, D))
    value = [0] * 128
    for j, mult in proof:
        assert type(j) is int and type(mult) is int and 0 <= j < len(rows)
        assert j < 21 or mult >= 0
        for k, u in enumerate(rows[j]):
            value[k] += mult * u
    assert max(value) <= 0 and value[-1] < 0, (L, h, max(value), value[-1])
    return 1


def realized():
    guides = json.loads(
        Path(__file__).with_name("long_straight_words.json").read_text()
    )
    return {rep(test_star(star(g, s))) for s, g in guides}


def verify():
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    certs = {tuple(map(tuple, L)): block for L, block in data}
    assert len(certs) == len(data) == 22
    hits = realized()
    before = set(catalogue())
    after = {L for L in before if retained(L)}
    assert hits <= after and set(certs) == after - hits
    assert (len(before), len(after), len(hits)) == (115, 108, 86)
    print("classes after sign and cap tests", len(before), len(after))
    n = leaves = 0
    for L, block in certs.items():
        keys = set()
        for h in signs(L):
            key = "".join("+" if t > 0 else "-" for t in h)
            keys.add(key)
            leaves += certify(L, h, initial(L, h), block[key])
        assert keys == set(block)
        n += len(keys)
    assert (n, leaves) == (80, 82)
    print("excluded classes, fold choices, boxes", len(certs), n, leaves)
    count = Counter(map(len, hits))
    labeled = {z for L in hits for z in orbit(L)}
    assert len(labeled) == 1037
    print("long, classes, labeled")
    for k in sorted(count):
        print(k, count[k], sum(len(z) == k for z in labeled))
    print("realized", len(hits), "labeled", len(labeled))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
