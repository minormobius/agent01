"""Two independent, arbitrarily tight double folds and two rival extensions.

Run directly with Python 3.11+ and assertions enabled. Only the first
physical map from last_gap.py is used. See ACCORDION.md for the argument.
"""

from collections import Counter
from functools import lru_cache
from itertools import chain, combinations, pairwise, product

from fans import (
    D,
    arcs,
    circle,
    cross,
    dot,
    faces,
    halves,
    length,
    links,
    orientation,
    plus,
    prev,
    sub,
    third_balls,
)
from last17 import cuts

# isort: split
# fans puts Paper 22 and its clearance routines on the import path.
from carry import R, bound, evaluate, sample, speed
from clearance import separated

PADS = D // 100000
GAP = D // 500
SLOPE = D // 500
CASES = {
    566: (1493, 1494, 921, 567, 920, 1492, 347, 919),
    534: (1409, 1410, 869, 535, 868, 1408, 327, 867),
}


# Vector and scalar balls with unit D. Division rounds down in each coordinate.
def diff(a, b):
    return sub(a[0], b[0]), a[1] + b[1]


def add(a, b):
    return plus(a[0], b[0]), a[1] + b[1]


def mul(a, b):
    x, r = a
    y, s = b
    return x * y // D, (abs(x) * s + abs(y) * r + r * s) // D + 2


def times(a, b):
    x, r = a
    y, s = b
    return tuple(x * t // D for t in y), (abs(x) * s + length(y) * r + r * s) // D + 3


def bilinear(a, b, op):
    x, r = a
    y, s = b
    v = op(x, y)
    return (v // D if op is dot else tuple(t // D for t in v)), (
        length(x) * s + length(y) * r + r * s
    ) // D + 3


def ratio(a, b):
    x, r = a
    y, s = b
    assert y > s
    q = x * D // y
    return q, (D * r + (abs(q) + 1) * s) // (y - s) + 2


def tangent(o, p, a, b):
    # tan(angle/2) in the circle about o--p, from a to b.
    u = diff(p, o)
    d = diff(b, a)
    num = bilinear(bilinear(u, diff(a, o), cross), d, dot)
    v, r = bilinear(d, d, dot)
    return ratio(num, ((3 * D - v) // 2, r // 2 + 2))


def twist(o, p, a, q, t):
    # The new vertex is a+t*offset. Keep the offset even at t=0.
    z = mul(t, q)
    sq, rad = mul(z, z)
    u = diff(p, o)
    v = diff(a, o)
    twice = (2 * D, 0)
    w = add(times(twice, bilinear(u, v, cross)), times(z, diff(u, times(twice, v))))
    offset = times(ratio(q, (D + sq, rad)), w)
    return add(a, times(t, offset)), offset


def root(o, p, q, sign):
    # The dot product is strictly between -1/2 and 1. This proves
    # real, distinct roots throughout the box before choosing a sign.
    triple = o, p, q
    h, e = bilinear(diff(p, o), diff(q, o), dot)
    assert 2 * (h - e) > -D and h + e < D
    roots = third_balls(o, [p], [q])
    assert roots is not None
    z, r = roots[0 if sign > 0 else 1]
    # Refine using the exact unit equations at all three centers.
    w = [sub(z, a) for a, _ in triple]
    cof = [cross(w[i - 2], w[i - 1]) for i in range(3)]
    det = abs(dot(w[0], cof[0]))
    assert det
    for _ in range(4):
        err = [
            abs(D * D - dot(v, v)) + 2 * length(v) * s + (s + r) ** 2
            for v, (_, s) in zip(w, triple)
        ]
        t = sum(length(c) * e for c, e in zip(cof, err)) // (2 * det) + 1
        if t >= r:
            break
        r = t
    return z, r


def move(o, original, t):
    a, b, c, d, w, v, u, h = CASES[o]
    z = original
    left = tangent(z[o], z[b], z[c], z[a])
    right = tangent(z[o], z[c], z[d], z[b])
    B, db = twist(z[o], z[c], z[d], right, t)
    A, da = twist(z[o], B, z[c], left, t)
    W = root(z[o], z[u], A, 1)
    V = root(z[u], z[h], W, -1)
    return {a: A, b: B, w: W, v: V}, {a: da, b: db}, left, right


def balls(paths, index):
    # On [-1,1] use joint bounds for all nine time paths.
    scale = D // R
    assert scale * R == D

    @lru_cache(None)
    def data(v):
        i = index[v]
        p = paths[0][i]
        r = max(
            bound(
                [
                    [x - y for x, y in zip(a, b, strict=True)]
                    for a, b in zip(path[i], p, strict=True)
                ]
            )
            for path in paths
        )
        return p, r, speed(p)

    @lru_cache(None)
    def basis(k, m):
        return sample(k, m)

    @lru_cache(100000)
    def get(v, k, m):
        p, r, s = data(v)
        x = tuple(y * scale // m ** (len(p[0]) - 1) for y in evaluate(p, basis(k, m)))
        return x, scale * (r + (s + m - 1) // m) + PADS + 2

    return get


def neg(a):
    return tuple(-t for t in a[0]), a[1]


def unit(x):
    # A direction proposal only. It need not be an exact unit vector.
    r = length(x)
    return tuple(v * D // r for v in x)


def directions(rows):
    # Only a search for witnesses. Each candidate projection is checked exactly.
    rows = list(dict.fromkeys(rows))
    if not rows:
        return
    yield rows[0]
    yield tuple(map(sum, zip(*rows)))
    for a, b in combinations(rows, 2):
        yield plus(a, b)
    for a, b, c in combinations(rows, 3):
        n = cross(sub(b, a), sub(c, a))
        yield n if dot(a, n) > 0 else tuple(-i for i in n)


def contact(first, second, pts, delta, end, top, slope=SLOPE):
    # Divide the projections of coalescing pairs by t. If the limits
    # have a common edge, project normal to that actual edge as well.
    support = {end.get(i, i) for i in first} & {end.get(i, i) for i in second}
    assert len(support) in (1, 2)
    e = None
    if len(support) == 2:
        r, s = sorted(support)
        assert (s < len(links) and r in links[s]) or (r, s) == (921, 2422)
        e = diff(pts[r], pts[s])
    rows = []
    for i, j in product(first, second):
        l, r = end.get(i, i), end.get(j, j)
        if l in support and r in support:
            assert (i in delta) != (j in delta)
            u, radius = delta[i] if i in delta else neg(delta[j])
            gap = slope
        else:
            u, radius = diff(pts[i], pts[j])
            gap = slope * top // D + 1
        rows.append((u, radius + gap))
    rows = list(dict.fromkeys(rows))

    def proj(z):
        return diff(z, times(bilinear(z, e, dot), e)) if e else z

    units = [unit(proj((x, 0))[0]) for x, _ in rows]
    scaled = [tuple(t * D // y for t in proj((x, 0))[0]) for x, y in rows]

    def weighted():
        yield from scaled
        for a, b in combinations(scaled, 2):
            d = sub(b, a)
            yield cross(d, cross(a, d))
        for a, b, c in combinations(scaled, 3):
            n = cross(sub(b, a), sub(c, a))
            yield n if dot(a, n) > 0 else tuple(-i for i in n)

    for n in chain(directions(units), weighted()):
        y, r = proj((unit(n), 0))
        w = length(y)
        if w <= r:
            continue
        if all(dot(x, y) > w * s + r * (length(x) + s) for x, s in rows):
            return True
    return False


def split(a, b, end):
    # Maximal disjoint subfaces of a pair of distinct triangles.
    shared = sorted(set(a) & set(b))
    for keep in product((0, 1), repeat=len(shared)):
        pick = dict(zip(shared, keep))
        f = tuple(i for i in a if not pick.get(i, 0))
        g = tuple(j for j in b if pick.get(j, 1))
        hit = sorted({end.get(i, i) for i in f} & {end.get(j, j) for j in g})
        if hit:
            yield f, g, True
        # Also check all pairs that do not acquire a common vertex at t=0.
        for bits in product((0, 1), repeat=len(hit)):
            p = dict(zip(hit, bits))
            x = tuple(i for i in f if not p.get(end.get(i, i), 0))
            y = tuple(j for j in g if p.get(end.get(j, j), 1))
            if x and y:
                yield x, y, False


# A and B coincide with C and D only on the excluded edge t=0.
def folded(get, o, k, m, t):
    a, b, c, d, w, v, u, h = CASES[o]
    z = {i: get(i, k, m) for i in (o, a, b, c, d, w, v, u, h)}
    assert orientation(z[o], z[u], z[a], z[w]) == 1
    assert orientation(z[u], z[h], z[w], z[v]) == -1
    y, delta, _, _ = move(o, z, t)
    return z | y, delta


def grow(pts, delta, t, site):
    # Both alternatives are attached to the same edge B--C at R566.
    o, b, c, a = 566, 1494, 921, 1493
    p, s, q, r = 2421, 2422, 3922, 3923

    def rotate(x, y, z, n, d):
        return twist(pts[x], pts[y], pts[z], (n * D // d, 1), (D, 0))[0]

    if site == 1494:
        pts[s] = rotate(b, c, o, 11, 10)
        # Use P-S=t*dp exactly. Both rotations use the same angle,
        # with sine 220/221 and half of 1-cosine equal to 121/221.
        dp = add(
            times((220 * D // 221, 1), bilinear(delta[a], diff(pts[o], pts[b]), cross)),
            times((121 * D // 221, 1), delta[a]),
        )
        pts[p] = add(pts[s], times(t, dp))
        delta[p] = dp
        pts[q] = rotate(b, p, a, -1, 10)
        pts[r] = root(pts[b], pts[q], pts[s], 1)
    else:
        assert site == 921
        pts[s] = rotate(b, c, o, 32, 5)
        pts[2423] = rotate(c, 1495, 567, 1, 160)
        pts[3924] = root(pts[c], pts[2423], pts[s], 1)
    return pts, delta


# All possible piercings used after installing the R1494 extension.
WITNESSES = (
    (27, 48, 921, 1495, 2423),
    (48, 137, 921, 1495, 2423),
    (921, 3924, 1494, 2421, 3922),
    (1495, 2423, 566, 567, 921),
    (48, 138, 921, 2423, 3924),
    (28, 84, 921, 1495, 2423),
    (28, 48, 921, 1495, 2423),
    (81, 82, 921, 1495, 2423),
    (81, 223, 921, 1495, 2423),
    (48, 83, 921, 2423, 3924),
)


def blocked(pts, tri, allowed, radius):
    c, j, s, h, k = 921, 1495, 2422, 2423, 3924
    present = pts.keys() | {h, k}
    assert {t for t in tri if c in t and not set(t) <= pts.keys()} == {
        (c, j, h),
        (c, h, k),
        (c, s, k),
    }
    edges = {e for f in tri for e in combinations(f, 2)}
    for w in WITNESSES:
        assert len(set(w)) == 5 and set(w) <= present
        assert w[:2] in edges and w[2:] in tri
    assert (567, c, j) in tri
    support = {c, j, s, 567} | (set().union(*WITNESSES) - {h, k})
    assert len(support) == 18 and support <= pts.keys()
    # All other positions can be forgotten. Unit constraints on the
    # circle frame and on K remain necessary for the proposed refit.
    if allowed is None:
        allowed = support
    pts = {
        i: (x, r + (radius if i in allowed else 0))
        for i, (x, r) in pts.items()
        if i in support
    }
    control = circle(pts[c], pts[j], pts[567])

    def visit(arc, level):
        controls = [control(u)[0] for u in arc]
        mid = controls[1][0]
        rad = max(length(sub(x, mid)) + r for x, r in controls)
        trial = pts | {h: (mid, rad)}
        if any(cuts(trial, w) for w in WITNESSES if k not in w):
            return 1
        try:
            roots = third_balls(pts[c], controls, [pts[s]])
        except AssertionError:
            roots = ()
        if roots is None:
            return 1
        if roots and all(
            any(cuts(trial | {k: p}, w) for w in WITNESSES if k in w) for p in roots
        ):
            return 1
        assert level < 10
        return sum(visit(a, level + 1) for a in halves(arc))

    leaves = sum(visit(a, 0) for a in arcs)
    print(
        "R921 excluded. Sites",
        sorted(allowed),
        "radius in millionths",
        radius * 10**6 // D,
        "arc leaves",
        leaves,
    )


# Both outer hinge angles free. Retain only the first two new faces
# B-A-P and B-P-Q from the R1494 placement. The proposed R921 star
# must provide S and L, then K. R3923 has no role.
SHARED_WITNESSES = (
    (81, 223, 921, 2422, 3924),
    (27, 48, 921, 2422, 3924),
    (1495, 2423, 27, 28, 48),
    (1494, 2422, 28, 48, 83),
    (84, 139, 921, 1494, 2422),
    (921, 2422, 84, 139, 230),
    (48, 227, 921, 1494, 2422),
    (1494, 2422, 48, 138, 227),
    (921, 2422, 48, 138, 227),
    (1494, 2422, 138, 227, 372),
    (84, 139, 921, 2423, 3924),
    (2422, 3924, 1493, 1494, 2421),
    (1495, 2423, 48, 82, 137),
    (921, 2423, 82, 137, 226),
    (1495, 2423, 81, 82, 136),
    (81, 136, 921, 1495, 2423),
    (1495, 2423, 47, 81, 135),
    (81, 224, 921, 1495, 2423),
    (921, 2423, 47, 81, 135),
    (921, 2423, 81, 223, 224),
    (921, 2423, 48, 82, 137),
    (1495, 2423, 566, 920, 1493),
    (1495, 2423, 566, 921, 1494),
    (921, 3924, 1494, 2421, 3922),
    (1494, 2422, 223, 366, 596),
    (921, 2422, 366, 596, 969),
    (921, 2422, 81, 223, 224),
    (1494, 2422, 566, 920, 1493),
    (921, 3924, 596, 1571, 1572),
    (566, 920, 921, 1494, 2422),
    (1495, 2423, 27, 81, 82),
    (921, 2422, 1494, 2421, 3922),
)


def hinge_cover(base, i, j, ref):
    control = circle(base[i], base[j], base[ref])

    @lru_cache(None)
    def cover(arc):
        pts = [control(z)[0] for z in arc]
        mid = pts[1][0]
        return pts, (mid, max(length(sub(x, mid)) + r for x, r in pts))

    return cover


def shared(pts, tri, pad=0):
    c, j, b, s, h, k = 921, 1495, 1494, 2422, 2423, 3924
    fixed = pts.keys() - {s, 3923}
    keep = fixed | {s, h, k}
    required = {f for f in tri if set(f) <= keep}
    assert {f for f in required if max(f) >= 1625} == {
        (1493, 1494, 2421),
        (1494, 2421, 3922),
        (921, 1494, 2422),
        (921, 1495, 2423),
        (921, 2423, 3924),
        (921, 2422, 3924),
    }
    assert (566, c, b) in required and (567, c, j) in required
    assert sum(c in f for f in required) == 7
    bars = {e for f in required for e in combinations(f, 2)}
    for w in SHARED_WITNESSES:
        assert len(set(w)) == 5 and w[:2] in bars and w[2:] in required
    base = {i: (x, r + pad) for i, (x, r) in pts.items() if i in fixed}

    left = hinge_cover(base, b, c, 566)
    right = hinge_cover(base, c, j, 567)

    def visit(a, d, depth):
        ca, sa = left(a)
        cb, sb = right(d)
        z = base | {s: sa, h: sb}
        if any(cuts(z, w) for w in SHARED_WITNESSES if k not in w):
            return 1
        try:
            roots = third_balls(z[c], cb, ca)
        except AssertionError:
            roots = ()
        if roots is None:
            return 1
        if roots and all(
            any(cuts(z | {k: p}, w) for w in SHARED_WITNESSES if k in w) for p in roots
        ):
            return 1
        assert depth < 20, (depth, a, d)
        if depth % 2:
            return sum(visit(a, y, depth + 1) for y in halves(d))
        return sum(visit(x, d, depth + 1) for x in halves(a))

    leaves = sum(visit(a, d, 0) for a, d in product(arcs, repeat=2))
    print(
        "R921 excluded with R2422 free. Angle boxes",
        leaves,
        "padding",
        pad * 10**6 // D,
        flush=True,
    )


# No prefix faces required. At the center C, rays in a common cone
# give intersections arbitrarily close to C, independent of clearance.
def cone_crossing(z, arc, beta, *, wider=False):
    c, j, o, b, d, l, s, k = 921, 1495, 566, 1494, 567, 2423, 2422, 3924
    factor = 3 if wider else 10
    if any(p < 0 or factor * abs(q) > h for h, p, q in arc):
        return False
    sign = 1 if all(q >= 0 for _, _, q in arc) else -1
    if any(sign * q < 0 for _, _, q in arc) or (sign == 1 and k not in z):
        return False
    # |tan(phi/2)| <= bound/D by positivity of the homogeneous weights.
    # At phi=0, L=D already contradicts embeddedness.
    bound = max(abs(q) * D // (h + p) + 1 for h, p, q in arc)
    _, gamma = twist(z[c], z[j], z[d], (sign * D, 0), (bound // 2, bound // 2 + 1))
    offsets = [gamma]
    zero = ((0, 0, 0), 0)

    def signs(ids, target, count):
        # For column i omit it and multiply the determinant by +,-,-,+.
        rays = [diff(z[i], z[c]) for i in ids]
        for i in range(count):
            cols = rays.copy()
            cols.pop(i)
            # When both the first and third column remain, replace
            # the third by its difference from the first. Test each
            # generator of that difference separately.
            choices = offsets if i in (1, 3) else [None]
            for shift in choices:
                if shift is not None:
                    cols[1 if i == 1 else 2] = shift
                try:
                    if orientation(zero, *cols) != target * (-1 if i in (1, 2) else 1):
                        return False
                except AssertionError:
                    return False
        return True

    if sign < 0:
        return signs([d, o, l, j], 1, 4)
    # L-B = |tan(phi/2)| gamma - t beta. The fourth minor is
    # identical for the two tests, so one of the cones must meet BS.
    offsets.append(diff(zero, beta))
    return signs([b, s, l, k], 1, 3) and signs([b, s, l, j], -1, 3)


ANGLE_WITNESSES = [w for w in SHARED_WITNESSES if not {2421, 3922}.intersection(w)] + [
    (48, 138, 921, 2423, 3924),
    (48, 227, 921, 2422, 3924),
    (2422, 3924, 48, 138, 227),
    (921, 3924, 48, 138, 227),
    (2423, 3924, 48, 138, 227),
    (2422, 3924, 138, 227, 372),
]


def angle_window(pts, tri, beta, *, neighborhood=False):
    """Necessary angular bounds even if no other ring-seven vertices are kept."""
    c, j, b, s, l, k = 921, 1495, 1494, 2422, 2423, 3924
    required = {f for f in tri if set(f) <= pts.keys() | {s, l, k}}
    assert {f for f in required if c in f} == {
        (566, 567, 921),
        (566, 921, 1494),
        (567, 921, 1495),
        (921, 1494, 2422),
        (921, 1495, 2423),
        (921, 2423, 3924),
        (921, 2422, 3924),
    }
    lo, hi, cap = (356, 420, 20) if neighborhood else (360, 417, 19)
    witnesses = ANGLE_WITNESSES
    bars = {e for f in required for e in combinations(f, 2)}
    for w in witnesses:
        assert len(set(w)) == 5 and w[:2] in bars and w[2:] in required
    base = {
        i: pts[i]
        for i in set(chain.from_iterable(witnesses)) | {566, 567, c, j, b}
        if i in pts
    }
    assert not base.keys() & {s, l, k, *CASES[534][:2], *CASES[534][4:6]}
    left = hinge_cover(base, b, c, 566)
    right = hinge_cover(base, c, j, 567)
    leaves = Counter()

    def trim(arc, depth=0):
        # Leave only the first cap dyadic pieces of quadrant one (of 1024).
        _, y = right(arc)
        z = base | {l: y}
        if cone_crossing(z, arc, beta, wider=neighborhood) or any(
            cuts(z, w) for w in witnesses if k not in w and s not in w
        ):
            leaves["second angle"] += 1
            return []
        if all(p > 0 and 0 <= 1024 * q <= cap * (h + p) for h, p, q in arc):
            return [arc]
        assert depth < 16
        return [v for part in halves(arc) for v in trim(part, depth + 1)]

    allowed = [v for arc in arcs for v in trim(arc)]
    assert allowed

    def pair(a, d, depth=0):
        aa, x = left(a)
        bb, y = right(d)
        z = base | {s: x, l: y}
        if any(cuts(z, w) for w in witnesses if k not in w):
            leaves["piercing"] += 1
            return
        try:
            roots = third_balls(z[c], bb, aa)
        except AssertionError:
            roots = ()
        if roots is None:
            leaves["no root"] += 1
            return
        if roots and all(
            cone_crossing(z | {k: p}, d, beta)
            or any(cuts(z | {k: p}, w) for w in witnesses if k in w)
            for p in roots
        ):
            leaves["both roots"] += 1
            return
        assert depth < 22, (a, d)
        if depth % 2:
            for child in halves(d):
                pair(a, child, depth + 1)
        else:
            for child in halves(a):
                pair(child, d, depth + 1)

    # In quadrant two a parameter x gives tan(theta/2)=(1+x)/(1-x).
    # Cover the closed complement of x in (lo/512,hi/512).
    def cover(arc, left_end, right_end):
        if right_end <= lo or left_end >= hi:
            for d in allowed:
                pair(arc, d)
        elif left_end < lo or right_end > hi:
            m = (left_end + right_end) // 2
            assert left_end < m < right_end
            a, b = halves(arc)
            cover(a, left_end, m)
            cover(b, m, right_end)

    assert arcs[1] == ((1, 0, 1), (1, -1, 1), (2, -2, 0))
    for i, arc in enumerate(arcs):
        if i == 1:
            cover(arc, 0, 512)
        else:
            for d in allowed:
                pair(arc, d)
    if neighborhood:
        return leaves
    print(
        "R921 requires 109/19 < tan(theta/2) < 929/95 and 0 < tan(phi/2) <= 19/1024",
        dict(leaves),
        flush=True,
    )


NEW = {
    1494: ((1493, 2421, 3922, 3923, 2422, 921), {2421, 3922, 3923, 2422}),
    921: ((1494, 2422, 3924, 2423, 1495), {2422, 3924, 2423}),
}


def check_one(get, index, o, site=None):
    """Check one double fold, or just the extra faces of one continuation."""
    a, b, c, d, w, v, u, h = CASES[o]
    end = {a: c, b: d}
    moving = {a, b, w, v}
    assert {o, *CASES[o]} <= index.keys()
    assert links[a] == {o, b, w} and links[b] == {a, c, o}
    assert links[w] == {o, u, v, a} and links[v] == {u, w, h}
    assert {u, c, d} <= links[o] and d in links[c] and h in links[u]
    avail = [f for f in sorted(faces) if set(f) <= index.keys()]
    changed = [f for f in avail if moving.intersection(f)]
    assert len(avail) == 2238 and len(changed) == 6
    den = 1
    slope = SLOPE
    if site:
        assert o == 566
        chain0, more = NEW[site]
        _, tri7, _ = prev.disk(7)
        tri = {tuple(sorted(f)) for f in tri7}
        keep = index.keys() | more
        assert not more & index.keys()
        changed = [tuple(sorted((site, i, j))) for i, j in pairwise(chain0)]
        assert {t for t in tri if set(t) <= keep} == set(avail) | set(changed)
        assert sum(site in t for t in avail + changed) == 7
        den = 16
        slope = D // 6250
        if site == 1494:
            end[2421] = 2422
    first = 32 if o == 534 else 1
    stats = Counter()

    @lru_cache(None)
    def data(k, m, j, n):
        stats["boxes"] += 1
        assert D % (2 * n * den) == 0
        r = D // (2 * n * den)
        t = ((2 * j + 1) * r, r)
        pts, delta = folded(get, o, k, m, t)
        if site:
            pts[1495] = get(1495, k, m)
            return grow(pts, delta, t, site)
        return pts, delta

    # These coarse boxes already verify existence, continuity of the
    # selected roots and uniform upper bounds on both closing chords.
    cells = [(k, first, 0, 1) for k in range(1 - first, first, 2)]
    wide = {i: get(i, 0, 1) for i in index if i not in moving}
    if site:
        wide.update(data(0, 1, 0, 1)[0])
    else:
        for cell in cells:
            _, delta = data(*cell)
            assert all(length(z) + r < D // 10 for z, r in delta.values())
            if o == 566:
                assert length(delta[a][0]) + delta[a][1] < D // 400
        for i in moving:
            y, _ = get(i, 0, 1)
            wide[i] = (
                y,
                max(length(sub(y, p)) + r for e in cells for p, r in [data(*e)[0][i]]),
            )

    @lru_cache(None)
    def bounds(f):
        return [
            (
                min(wide[i][0][j] - wide[i][1] for i in f),
                max(wide[i][0][j] + wide[i][1] for i in f),
            )
            for j in range(3)
        ]

    def visit(f, g, matched, k, m, j, n):
        stats["tests"] += 1
        stats["time"] = max(stats["time"], m)
        stats["scale"] = max(stats["scale"], n)
        part, delta = data(k, m, j, n)
        pts = {
            i: part[i] if i in part else get(i, k, m)
            for i in f + g + tuple(end.values())
        }
        if matched:
            if contact(f, g, pts, delta, end, D * (j + 1) // (den * n), slope):
                return
        else:
            threshold = GAP + sum(max(pts[i][1] for i in group) for group in (f, g))
            if separated([pts[i][0] for i in f], [pts[i][0] for i in g], threshold):
                return
        assert max(m, n) < 2048, (o, site, f, g, matched, k, m, j, n)
        if (o == 534 and m < 16 * n) or (o == 566 and m < n // 2):
            for dk in (-1, 1):
                visit(f, g, matched, 2 * k + dk, 2 * m, j, n)
        else:
            for dj in (0, 1):
                visit(f, g, matched, k, m, j * 2 + dj, 2 * n)

    pairs = set()
    for f in changed:
        x = bounds(f)
        for g in avail + (changed if site else []):
            if g in changed and g <= f:
                continue
            if any(j + GAP < p or q + GAP < i for (i, j), (p, q) in zip(x, bounds(g))):
                continue
            pairs.update(split(f, g, end))
    for f, g, matched in sorted(pairs, key=lambda r: (not r[2], r)):
        if matched:
            stats["contacts"] += 1
        if not matched:
            threshold = GAP + sum(max(wide[i][1] for i in group) for group in (f, g))
            if separated([wide[i][0] for i in f], [wide[i][0] for i in g], threshold):
                continue
        for cell in cells:
            visit(f, g, matched, *cell)
    print(f"Verified R{site or o}", len(pairs), "nearby pairs", dict(stats), flush=True)
    if site == 1494:
        blocked(wide, tri, set(), 0)
        blocked(wide, tri, None, D // 1000)
        blocked(wide, tri, {2421, 2422, 3922}, D // 50)
        blocked(wide, tri, {2422}, D // 20)
        shared(wide, tri, D // 20000)
        angle_window({i: wide[i] for i in index}, tri, data(0, 1, 0, 1)[1][b])
    return [wide[i] for f in changed for i in f]


def verify_folds(paths, index):
    assert len(paths) == 9 and set(index) == set(range(1625)) - {1490}
    get = balls(paths, index)
    left = check_one(get, index, 534)
    right = check_one(get, index, 566)
    for site in NEW:
        right.extend(check_one(get, index, 566, site))
    # Across patches the two fold parameters can be chosen independently.
    gap = min(x[0] - r for x, r in right) - max(x[0] + r for x, r in left)
    assert gap > D
    print("The two patches are separated by more than one edge along x.")


def replay(*, exchanges=False):
    from concurrent.futures import ProcessPoolExecutor

    import last_gap

    assert last_gap.ERROR * D <= PADS * R and D % 100000 == 0
    Y, Z, plan, normals, T, active, index = last_gap.build()
    if exchanges:
        Y, Z, plan, normals, active, maps = last_gap.variants(
            Y, Z, plan, normals, active, index
        )
    nine = last_gap.read("nine")
    with ProcessPoolExecutor(3) as pool:
        paths = list(
            pool.map(
                last_gap.lift,
                [(nine, row, Y, Z, plan, normals, active) for row in nine["paths"]],
            )
        )
    assert len(paths) == 9
    last_gap.check_tubes(paths, T, radius_limit=R // 100, individual=True)
    if exchanges:
        for row in maps:
            last_gap.check_exchange(paths, *row)
        return paths, index, maps
    return paths, index


if __name__ == "__main__":
    verify_folds(*replay())
