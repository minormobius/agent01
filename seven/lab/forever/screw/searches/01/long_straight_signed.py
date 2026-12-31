"""Check the signed seven-star classification. Only the standard library is needed."""

import json
from collections import Counter
from functools import cache, lru_cache
from itertools import islice, product
from pathlib import Path

from long_straight_catalogue import (
    V,
    edge,
    marks,
    tr,
    forbid,
    sat,
    signs,
    initial,
    hamilton,
    constraints,
    star,
    test_star,
    realized,
)
from long_straight_words import T, chords
from check import Q, rat, add, sub, scale, dot, cross, norm2

pairs = sorted(chords)
turns = tuple(tr((i - 1) % 7, i, (i + 1) % 7) for i in V)
assert all(i > 0 for i in turns)


def orbit_signed(L, h):
    for k, d in product(V, (-1, 1)):
        P = tuple(sorted(edge((d * (a - k)) % 7, (d * (b - k)) % 7) for a, b in L))
        for s in (-1, 1):
            yield P, tuple(s * h[(k + i * d) % 7] for i in V)


def key(L, h):
    return min((P, H) for P, H in orbit_signed(L, h) if H[0] == 1)


def fold_sign(p, i):
    a = dot(p[i - 1], cross(p[i], p[(i + 1) % 7]))
    return 1 if a.lo > 0 else -1 if a.hi < 0 else 0


def regular(guides, sg):
    p = star(guides, sg)
    h = tuple(fold_sign(p, i) for i in V)
    assert all(h)
    return key(test_star(p), h)


def disjoint(a, b, c, d):
    # A separating linear functional can also handle arcs in one great circle.
    pts = (a, b, scale(c, rat(-1)), scale(d, rat(-1)))

    def good(n):
        return all(dot(z, n).lo > 0 for z in pts)

    if good(add(add(*pts[:2]), add(*pts[2:]))):
        return True
    # Search small integer directions, checking each with intervals.
    g = [tuple(t.grid() for t in z) for z in pts]
    for n in product(range(-10, 11), repeat=3):
        if all(dot(v, n) > 0 for v in g) and good(tuple(map(rat, n))):
            return True
    return False


def lune(num, den, j, d, h):
    # Exact construction and identification of the flat turns in the note.
    assert -den < num < den and j in (3, 4) and d in (-1, 1)
    assert len(h) == 7 and set(h) <= {-1, 1}
    c = rat(num, den)
    s = -(rat(1) - c * c).root()
    r = rat(3, 4).root()
    z = rat(0)
    a = rat(1, 2)
    p = [
        (z, z, rat(1)),
        (r * c, r * s, a),
        (r * c, r * s, -a),
        (z, z, rat(-1)),
        (r, z, -a),
        (r, z, a),
    ]
    b, e = p[j : j + 2]
    p.insert(
        j + 1,
        scale(add(add(b, e), scale(cross(b, e), rat(d) * rat(8).root())), rat(1, 3)),
    )
    flats = {1, 2, 6} if j == 3 else {1, 2}
    for i in V:
        for v in (p[i], sub(p[i], p[i - 1])):
            y = norm2(v)
            assert y.lo <= Q <= y.hi and y.hi - y.lo < 10**20
        assert fold_sign(p, i) == (0 if i in flats else h[i])
    L = []
    for i, k in pairs:
        y = norm2(sub(p[i], p[k]))
        assert y.lo > 0
        if (i, k) == (j, j + 2):
            assert y.lo <= Q <= y.hi
        elif y.lo > Q:
            L.append((i, k))
        else:
            assert y.hi < Q
        assert disjoint(p[i], p[(i + 1) % 7], p[k], p[(k + 1) % 7])
    return key(L, h)


def examples(data):
    base = {regular(g, sg) for sg, g in data["examples"]}
    ties = {lune(*r) for r in data["lunes"]}
    assert len(base) == len(data["examples"]) == 233
    assert len(ties) == len(data["lunes"]) == 9 and ties.isdisjoint(base)
    return base, ties


def read():
    return json.loads(Path(__file__).with_suffix(".json").read_text())


@cache
def forced(L, h, n):
    # Sign of triple n (one based) forced by the old oriented constraints.
    if n == turns[0]:
        return 1
    C = list(forbid(L)) + [("set", (turns[0], -h[i] * turns[i])) for i in range(1, 7)]
    options = [a for a in (-1, 1) if sat(C + [("test", (turns[0], -a * n))])]
    assert options
    return sum(options)


def basic(L, h, D):
    limit = 21 + 32 * sum(h[i] == h[i - 1] for i in V)
    yield from islice(constraints(L, h, D), limit)
    corners = list(product(*D))
    for i in V:
        j = (i + 1) % 7
        if h[i] != h[j] or (i in marks(L)) == (j in marks(L)):
            continue
        u, v = (i, j) if i in marks(L) else (j, i)
        a, b = 1 << (6 - u), 1 << (6 - v)
        for k in range(128):
            if k & (a | b):
                continue
            row = [0] * 128
            for m in (k, k | a, k | b, k | a | b):
                (C, S), (E, F) = corners[m][u], corners[m][v]
                row[m] = 131 * abs(S) * E + 50 * C * abs(F) - 180 * C * E
            yield row


@lru_cache(maxsize=30000)
def insert(w, idx):
    if not w:
        return 1, 0, 0, 0
    k = len(w) - 1
    a = insert(w[:-1], idx)
    if k in idx:
        # Multiply on the right by the pure quaternion sqrt(2) i.
        a = (-2 * a[1], a[0], a[3], -2 * a[2])
    C, S = w[-1]
    b = (S, C, C, -S)
    out = [0] * 4
    for i, j, l, t in hamilton[k % 2]:
        out[l] += t * a[i] * b[j]
    return tuple(out)


def extras(L, h, D, sign, against=0):
    corners = list(product(*D))

    def e(idx):
        return [sign * insert(w, idx)[0] for w in corners]

    R = e(())

    # Returns the row and whether positivity is strict.
    def row(i):
        assert 0 <= i < 64
        if i == 0:
            return R, True
        if i <= 14:
            pair = pairs[i - 1]
            v = 1 if pair in L else -1
            return [v * (a + b) for a, b in zip(R, e(pair))], v == 1
        if i <= 49:
            n = i - 14
            v = -1 if n == against else 1 if n == -against else forced(L, h, n)
            strict = n != abs(against) and n in turns and turns.index(n) not in marks(L)
            return [-v * a for a in e(T[n - 1])], strict and v != 0
        return [2 * a + b for a, b in zip(R, e(pairs[i - 50]))], True

    return row


def leaf(L, h, D, sign, proof, against=0, nonflat=None):
    rows = list(basic(L, h, D))
    if sign:
        extra = extras(L, h, D, sign, against)
    y = [0] * 128
    strict = False
    for j, m in proof:
        assert type(j) is int and type(m) is int and j >= 0 and (j < 21 or m > 0)
        if j < len(rows):
            row = rows[j]
        else:
            assert sign
            i = j - len(rows)
            row, positive = extra(i)
            if nonflat is not None and i == 14 + turns[nonflat]:
                assert forced(L, h, turns[nonflat]) == h[nonflat]
                positive = True
            strict |= positive
        for k, x in enumerate(row):
            y[k] += x * m
    assert max(y) <= 0 and (strict or y[-1] < 0), (L, h, sign, max(y), y[-1])
    return 1


def projection(L, h, sign, a, skip, proof):
    # Return the two endpoints of the forced unit shortcut.
    assert a in V and skip in (4, 5, 6) and len(proof) == 2
    b, c, d = [(a + j) % 7 for j in range(1, 4)]
    e, g = [(a + j) % 7 for j in range(4, 7) if j != skip]
    assert (a + skip) % 7 not in marks(L)
    assert h[b] == h[c]
    side = -h[b]
    for r in (tr(c, d, e), tr(g, a, b)):
        assert forced(L, h, abs(r)) == side * (1 if r > 0 else -1)
    for t, z in zip((e, g), proof):
        leaf(L, h, initial(L, h), sign, z, against=side * tr(b, c, t))
    return edge((a + skip - 1) % 7, (a + skip + 1) % 7)


def check(L, h, D, p, sign=None):
    if isinstance(p, list):
        return leaf(L, h, D, sign, p)
    if "split" in p:
        i = p["split"]
        assert i in V
        l, r = D[i]
        m = tuple(a + b for a, b in zip(l, r))
        P, R = p["parts"]
        return check(L, h, D[:i] + ((l, m),) + D[i + 1 :], P, sign) + check(
            L, h, D[:i] + ((m, r),) + D[i + 1 :], R, sign
        )
    if "real" in p:
        assert sign is None
        P, R = p["real"]
        return check(L, h, D, P, 1) + check(L, h, D, R, -1)
    assert sign and D == initial(L, h)
    if "flats" in p:
        # Antipodal argument. The two cases are shifts of each other.
        i = p["flats"][0][0]
        assert len(p["flats"]) == 2 and i in (1, 2)
        a, b, c, d, e, f, g = [(i - 1 + k) % 7 for k in V]
        assert edge(d, f) not in L
        assert (edge(b, g) in L) != (edge(c, f) in L)
        for k, (j, z) in enumerate(p["flats"]):
            assert j == i + k and j in marks(L)
            leaf(L, h, D, sign, z, nonflat=j)
            D = D[:j] + ((D[j][1],) * 2,) + D[j + 1 :]
        return 2
    assert "plane" in p and len(p["plane"]) == 2
    assert (1, 5) in L and (2, 5) not in L
    assert projection(L, h, sign, 0, 5, p["plane"]) == (4, 6)
    return 2


def verify():
    data = read()
    base, ties = examples(data)
    hits = base | ties
    allowed = {key(L, h) for L in realized() for h in signs(L)}
    certs = {(tuple(map(tuple, L)), tuple(h)): p for L, h, p in data["excluded"]}
    assert hits <= allowed and set(certs) == allowed - hits
    assert len(certs) == len(data["excluded"]) == 268
    print("candidates, excluded, realized", len(allowed), len(certs), len(hits))
    leaves = sum(check(L, h, initial(L, h), p) for (L, h), p in certs.items())
    assert leaves == 304
    print("integer leaves", leaves)
    labeled = {w for L, h in hits for w in orbit_signed(L, h)}
    assert len(labeled) == 6174
    count = Counter(len(L) for L, h in labeled)
    print("long, strict examples, additional ties, labeled including both signs")
    for k in sorted(count):
        print(
            k,
            sum(len(L) == k for L, h in base),
            sum(len(L) == k for L, h in ties),
            count[k],
        )
    print("total", len(base), len(ties), len(labeled))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
