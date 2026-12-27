"""No joint R1494 and R921 completion in the 40-site neighborhood.

Run with standard Python 3.11+ and assertions enabled. With --paths, also
reconstruct all nine paths, check inclusion and test the other two fits. See NEIGHBORS.md.
"""

import argparse
import json
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from itertools import combinations
from math import isqrt
from pathlib import Path

import accordion as ac
from fans import D, arcs, circle, halves, length, orientation, prev, sub
from last17 import cuts

A, B, C, O, E, J, H = 1493, 1494, 921, 566, 567, 1495, 920
P, Q, R, S, L, K = 2421, 3922, 3923, 2422, 2423, 3924
ORIGIN = ((0, 0, 0), 0)
ONE = (D, 0)
MINUS = (-D, 0)
U_MAX = 14 * D // 10000
V_MAX = 76 * D // 10000
DIVISIONS = 16

FIRST = [
    (1494, 2421, 223, 366, 596),
    (1493, 2421, 366, 596, 969),
    (1493, 2421, 81, 223, 224),
    (1494, 2421, 566, 920, 1493),
    (1494, 2421, 347, 566, 920),
    (566, 920, 1493, 1494, 2421),
]
OUTER = [
    (1494, 3922, 48, 137, 227),
    (2421, 3922, 48, 138, 227),
    (138, 228, 1494, 2421, 3922),
    (2421, 3922, 228, 373, 608),
    (228, 609, 1494, 2421, 3922),
    (1605, 1606, 1494, 2421, 3922),
    (223, 596, 1494, 2421, 3922),
    (366, 596, 1494, 2421, 3922),
    (1494, 3922, 48, 138, 227),
    (223, 595, 1494, 2421, 3922),
    (596, 969, 1494, 2421, 3922),
    (596, 1572, 1494, 2421, 3922),
    (969, 1572, 1494, 2421, 3922),
    (1494, 3922, 223, 366, 596),
    (2421, 3922, 228, 229, 374),
    (2421, 3922, 223, 365, 595),
]


def region():
    coords = json.loads(Path(__file__).with_name("neighbor_patch.json").read_text())
    assert len(coords) == 40 and D % 10**7 == 0
    return {
        int(i): (
            tuple(a * (D // 10**7) for a in x),
            (3500 if int(i) == H else 62) * D // 10**6,
        )
        for i, x in coords.items()
    }


def interval(lo, hi, den=1):
    low = lo * D // den
    high = (hi * D + den - 1) // den
    mid = (low + high) // 2
    return mid, high - mid


def negative(x):
    return ac.diff(ORIGIN, x)


def det(a, b, c):
    try:
        return orientation(ORIGIN, a, b, c)
    except AssertionError:
        return 0


def signs(center, points, shift=None):
    # Signed minors of four rays. If shift is supplied it is a
    # positive multiple of point 0 minus point 2.
    rays = [ac.diff(x, center) for x in points]
    out = []
    for i, multiplier in enumerate((1, -1, -1, 1)):
        cols = rays.copy()
        cols.pop(i)
        if i in (1, 3) and shift is not None:
            cols[0] = shift
        out.append(multiplier * det(*cols))
    return out


def cell(i, level, n):
    arc = arcs[i]
    assert 0 <= n < 2**level
    for k in reversed(range(level)):
        arc = halves(arc)[(n >> k) & 1]
    return arc


def on_circle(control, arc):
    points = [control(z)[0] for z in arc]
    x = points[1][0]
    return x, max(length(sub(y, x)) + r for y, r in points)


def check_witnesses(rows, faces):
    edges = {e for f in faces for e in combinations(f, 2)}
    for w in rows:
        assert len(set(w)) == 5 and w[:2] in edges and w[2:] in faces


def first_cones(z, p, alpha, choices):
    against_o = signs(z[B], [z[A], p, z[C], z[O]], alpha)
    if against_o == [1] * 4:
        return True
    if against_o[:3] != [1] * 3 and against_o[3] != -1:
        return False
    # The fourth minor is common. Equality puts the ray to C inside AP.
    return all(signs(z[B], [z[A], p, z[C], s], alpha)[:3] == [-1] * 3 for s in choices)


def near_zero(z, p, alpha, arc, i):
    if i not in (0, 3) or any(r <= 0 or 5 * abs(q) > h for h, r, q in arc):
        return False
    # P=O at zero is forbidden. Divide P-O by the absolute half tangent.
    bound = max(abs(q) * D // (h + r) + 1 for h, r, q in arc)
    _, shift = ac.twist(
        z[B], z[A], z[O], ONE if i == 0 else MINUS, (bound // 2, bound // 2 + 1)
    )
    if i == 0:
        a, _, c, o = [ac.diff(x, z[B]) for x in (z[A], p, z[C], z[O])]
        return [
            det(shift, c, o),
            -det(alpha, c, o),
            -det(a, shift, o),
            det(alpha, ac.diff(p, z[B]), c),
        ] == [1] * 4
    b, y, o, h = [ac.diff(x, z[A]) for x in (z[B], p, z[O], z[H])]
    return [det(shift, o, h), -det(b, o, h), -det(b, y, h), det(b, shift, o)] == [
        -1
    ] * 4


def first_arm(z, alpha):
    cp = circle(z[B], z[A], z[O])
    cs = circle(z[B], z[C], z[O])
    choices = [on_circle(cs, cell(1, 9, n)) for n in range(356, 420)]

    def visit(i, arc, depth):
        p = on_circle(cp, arc)
        obj = z | {P: p}
        if any(cuts(obj, w) for w in FIRST):
            return 1
        if i == 3 and signs(z[A], [z[B], p, z[O], z[H]]) == [-1] * 4:
            return 1
        if near_zero(z, p, alpha, arc, i) or first_cones(z, p, alpha, choices):
            return 1
        assert depth < 16, (i, arc)
        return sum(visit(i, x, depth + 1) for x in halves(arc))

    def cover(i, arc, j, n):
        if i != 1 or j + n <= 88 or j >= 105:
            return visit(i, arc, 0)
        if j >= 88 and j + n <= 105:
            return 0
        assert n > 1
        x, y = halves(arc)
        return cover(i, x, j, n // 2) + cover(i, y, j + n // 2, n // 2)

    return sum(cover(i, arc, 0, 128) for i, arc in enumerate(arcs))


def arm_limits(z, faces, site, tip, end):
    # In both arms retain x in [88/128,105/128]. S has a slightly
    # smaller interval. The second angle may survive in only two arcs.
    names = {P: tip, Q: end}
    rows = [tuple(names.get(i, i) for i in row) for row in OUTER]
    check_witnesses(rows, faces)
    cp = circle(z[B], z[site], z[O])

    @lru_cache(None)
    def setup(a):
        p = on_circle(cp, a)
        return p, circle(z[B], p, z[site])

    def visit(a, d, depth):
        p, f = setup(a)
        q = on_circle(f, d)
        obj = z | {tip: p, end: q}
        if any(cuts(obj, w) for w in rows):
            return 1
        assert depth < 20, (site, a, d)
        if depth % 2:
            return sum(visit(b, d, depth + 1) for b in halves(a))
        return sum(visit(a, b, depth + 1) for b in halves(d))

    outer = [cell(0, 4, n) for n in (4, 5, 6, 7, 14, 15)]
    outer.extend([arcs[1], arcs[2]])
    outer.extend(cell(3, 4, n) for n in range(13))
    return sum(visit(cell(1, 7, j), d, 0) for j in range(88, 105) for d in outer)


def constraints(slab):
    z = region()
    assert V_MAX % (2 * DIVISIONS) == 0 and U_MAX % 2 == 0
    radius = V_MAX // (2 * DIVISIONS)
    z[B], beta = ac.twist(z[O], z[C], z[E], ONE, ((2 * slab + 1) * radius, radius))
    z[A], alpha = ac.twist(z[B], z[O], z[C], ONE, (U_MAX // 2, U_MAX // 2))
    tri = {tuple(sorted(f)) for f in prev.disk(7)[1]}
    faces = {f for f in tri if set(f) <= z.keys() | {P, Q, R, S, L, K}}
    assert {f for f in faces if B in f} == {
        tuple(sorted((B, i, j)))
        for i, j in zip((O, A, P, Q, R, S, C), (A, P, Q, R, S, C, O), strict=True)
    }
    assert tuple(sorted((O, A, H))) in faces
    assert tuple(sorted((O, C, E))) in faces
    check_witnesses(FIRST, faces)
    stats = ac.angle_window(z, tri, beta, neighborhood=True)
    stats["first arm"] = first_arm(z, alpha)
    stats["left"] = arm_limits(z, faces, A, P, Q)
    stats["right"] = arm_limits(z, faces, C, S, R)
    return stats


def bisect(ball):
    x, r = ball
    h = (r + 1) // 2
    return ((x - h, h), (x + h, h))


def local_geometry():
    """Finish the calculation in the frame of the face BOC."""
    b = ORIGIN
    o = ((0, 0, D), 0)
    c = ((isqrt(3 * D * D) // 2, 0, D // 2), 1)
    u = interval(0, 1, 700)
    v = interval(0, 1, 130)
    assert 700 * U_MAX <= D and 130 * V_MAX <= D
    a, alpha = ac.twist(b, o, c, ONE, u)
    e, eta = ac.twist(o, c, b, MINUS, v)

    @lru_cache(None)
    def arm(site, x):
        # Quadrant two is a quarter turn followed by 2 atan(x).
        ref = ac.twist(b, site, o, ONE, ONE)[0]
        return ac.twist(b, site, ref, x, ONE)[0]

    @lru_cache(None)
    def tip(site, x, sign, h):
        p = arm(site, x)
        q, gamma = ac.twist(b, p, site, (sign * D, 0), h)
        return p, q, gamma

    def edge_cut(p, q, directions):
        # The five oriented minors for EC against BPQ, or EC against BSR.
        # E=v*eta. Each possible q-c lies in the cone of directions.
        return (
            det(eta, p, q) == 1
            and det(c, eta, p) == 1
            and all(
                det(negative(c), p, z) == 1
                and det(ac.diff(e, c), ac.diff(p, e), z) == 1
                and det(eta, c, z) == 1
                for z in directions
            )
        )

    def opposite(site, p, q, gamma, r):
        # AP against QR, or CS against RQ. Divide q-site by h>0.
        return [
            det(p, q, r),
            -det(site, gamma, r),
            -det(site, p, r),
            det(site, p, gamma),
        ] == [1] * 4

    def fork(p, q, r, z):
        # QR against CS or CO. z stands for a generator of q-c.
        return [det(r, c, p), -det(z, c, p), -det(q, r, p), det(z, r, c)]

    x_range = interval(88, 105, 128)
    y_range = interval(356, 420, 512)
    high = interval(4, 7, 8)
    low = interval(0, 1, 4)
    below = interval(0, 3, 29)
    stats = Counter()

    def run(name, test, initial, weights):
        def visit(box, depth):
            if test(*box):
                stats[name] += 1
                return
            assert depth < 32, (name, box)
            j = max(range(len(box)), key=lambda i: box[i][1] * weights[i])
            for part in bisect(box[j]):
                visit([*box[:j], part, *box[j + 1 :]], depth + 1)

        visit(initial, 0)

    def both_high(x, m, y, n):
        q = tip(a, x, 1, m)[1]
        r = tip(c, y, 1, n)[1]
        vec, err = ac.diff(q, r)
        return length(vec) + err < D

    # Both low gives |QR| <= sqrt(3)*(1/4 + 1/700 + 1/4) < 1.
    assert 3 * (175 + 1 + 175) ** 2 < 700**2
    run("both high", both_high, [x_range, high, y_range, high], [5, 1, 5, 1])

    def low_q(x, m, y, n):
        p, q, g = tip(a, x, -1, m)
        r = tip(c, y, 1, n)[1]
        return opposite(a, p, q, g, r)

    def low_r(y, n, x, m):
        s, r, g = tip(c, y, -1, n)
        q = tip(a, x, 1, m)[1]
        return opposite(c, s, r, g, q)

    run("Q negative", low_q, [x_range, below, y_range, high], [5, 1, 5, 2])
    run("R negative", low_r, [y_range, below, x_range, high], [5, 1, 5, 2])

    def r_positive(y, n):
        s, r, g = tip(c, y, 1, n)
        return edge_cut(s, r, [g])

    def q_small(x, m):
        # h>=u. Thus q-c=h*gamma + u*alpha.
        p, q, g = tip(a, x, 1, m)
        return edge_cut(p, q, [g, ac.add(g, alpha)])

    def q_large(x, m):
        # h>=1/60. Thus u/h<=60/700<1/10.
        p, q, g = tip(a, x, 1, m)
        return edge_cut(p, q, [g, ac.add(g, ac.times((D // 10, 0), alpha))])

    def q_tiny(x, y, n):
        # 0<h<=u. Split h/u at 3/4. Each signed minor is linear in z.
        _, q, g = tip(a, x, 1, u)
        s, r, _ = tip(c, y, 1, n)
        middle = ac.add(alpha, ac.times((3 * D // 4, 0), g))
        ends = (alpha, middle, ac.add(alpha, g))
        via_o = [fork(o, q, r, z) for z in ends]
        return (
            all(row == [1] * 4 for row in via_o[1:])
            and via_o[0][:3] == [1] * 3
            and all(fork(s, q, r, z)[:3] == [-1] * 3 for z in ends[:2])
        )

    assert D % 20 == 0
    run("R positive", r_positive, [y_range, low], [6, 1])
    run("u to 1/60", q_small, [x_range, interval(0, 1, 60)], [8, 2])
    run("1/60 to 1/4", q_large, [x_range, interval(1, 15, 60)], [6, 1])
    run("Q below u", q_tiny, [x_range, y_range, high], [3, 4, 1])
    return stats


def inclusion(paths, index):
    """Bind the local theorem to the moving disk, including its original pose."""
    get = ac.balls(paths, index)
    region0 = region()
    assert set(region0) <= index.keys()
    assert not set(region0) & {1409, 1410, 868, 1408}
    # R534 changes none of these positions.
    pad = D // 20000

    def inside(i, ball):
        x, r = ball
        y, bound = region0[i]
        assert length(sub(x, y)) + r + pad <= bound, i

    for i in region0.keys() - {H}:
        inside(i, get(i, 0, 1))
    base = {i: get(i, 0, 1) for i in (O, *ac.CASES[O])}
    left, err = ac.tangent(base[O], base[B], base[C], base[A])
    assert 0 < -left - err and -left + err <= U_MAX
    right, err = ac.tangent(base[O], base[C], base[E], base[B])
    assert 0 < right - err and right + err <= V_MAX
    # W=R920 is the only one of the 40 support labels moved at R566.
    for i in range(16):
        t = interval(i, i + 1, 16)
        moved = ac.move(O, base, t)[0]
        inside(H, moved[H])
    print("All nine paths and 0 < t <= 1 covered. Support padding 1/20000.", flush=True)


# A different local obstruction for the R567-open fit. Only the star
# at C is required, without any placement on the far side of B.
EAST = [
    (2422, 3924, 27, 28, 48),
    (921, 3924, 223, 366, 596),
    (921, 3924, 28, 48, 83),
    (921, 2422, 212, 347, 566),
    (1495, 2423, 223, 366, 596),
    (921, 2423, 223, 366, 596),
    (1495, 2423, 223, 224, 366),
    (921, 2422, 128, 347, 565),
    (921, 2423, 81, 135, 223),
    (1495, 2423, 81, 223, 224),
    (2423, 3924, 81, 135, 223),
    (921, 3924, 128, 212, 347),
    (1495, 2423, 566, 1493, 1494),
    (921, 2422, 13, 47, 80),
    (921, 2423, 27, 28, 48),
    (1495, 2423, 27, 28, 48),
    (921, 2423, 28, 48, 83),
    (921, 2423, 212, 566, 567),
    (1494, 2422, 132, 219, 358),
    (1494, 2422, 47, 80, 134),
    (921, 2422, 13, 46, 80),
    (1494, 2422, 46, 80, 133),
    (1494, 2422, 46, 133, 219),
    (1494, 2422, 219, 584, 585),
    (2422, 3924, 223, 366, 596),
    (2422, 3924, 212, 348, 567),
    (2423, 3924, 132, 219, 358),
    (1494, 2422, 81, 135, 223),
    (1494, 2422, 567, 921, 1495),
    (921, 3924, 128, 347, 565),
    (2422, 3924, 128, 347, 565),
    (2422, 3924, 46, 80, 133),
    (921, 2423, 128, 346, 565),
]


def other_fits(paths, maps):
    import last_gap as lg

    by_root = {row[0]: row for row in maps}
    assert set(by_root) == {566, 567}
    _, tip, _, _, eps, _ = by_root[566]
    # check_exchange has already excluded both unit roots at B.
    assert tip == B and eps == 200 and lg.links[B] == {O, A, C}
    print(
        "R566 open. A completed R1494 would require both BA and BC as well as BO.",
        flush=True,
    )
    _, missing, index, *_ = by_root[567]
    assert missing == 1496
    support = {i for row in EAST for i in row if i not in (S, L, K)} | {O, B, C, J, E}
    assert support <= index.keys() and {S, L, K}.isdisjoint(index)
    base = lg.enclose(paths, index, support, 1000)
    faces = {tuple(sorted(f)) for f in prev.disk(7)[1] if set(f) <= support | {S, L, K}}
    assert {f for f in faces if C in f} == {
        tuple(sorted((C, i, j)))
        for i, j in zip((O, B, S, K, L, J, E), (B, S, K, L, J, E, O), strict=True)
    }
    check_witnesses(EAST, faces)
    stats = exclude_c(base, EAST)
    print(
        "R567 open. R921 excluded with 0.001 padding on",
        len(support),
        "sites.",
        dict(stats),
        flush=True,
    )
    releases(paths, index)
    alternatives(paths, index, support)


def exclude_c(base, rows, *, clearance=False):
    """Cover both full turns, including the two possible positions of K."""

    def blocked(z):
        if any(cuts(z, w) for w in rows if K in w):
            return True
        if clearance:
            # The two faces in each test have only C in common.
            for a, b in ((L, K), (S, K)):
                for i, j in ((E, O), (E, J), (B, O)):
                    r = signs(z[C], [z[t] for t in (a, b, i, j)])
                    if r == [1] * 4 or r == [-1] * 4:
                        return True
        return False

    def too_close(x, y):
        return length(sub(x[0], y[0])) + x[1] + y[1] < ac.GAP

    left = ac.hinge_cover(base, B, C, O)
    right = ac.hinge_cover(base, C, J, E)
    stats = Counter()

    def visit(a, d, depth=0):
        aa, x = left(a)
        dd, y = right(d)
        z = base | {S: x, L: y}
        if clearance and (too_close(x, z[O]) or too_close(y, z[E])):
            stats["gap"] += 1
            return
        if any(cuts(z, w) for w in rows if K not in w):
            stats["piercing"] += 1
            return
        try:
            roots = ac.third_balls(z[C], dd, aa)
        except AssertionError:
            roots = ()
        if roots is None:
            stats["no root"] += 1
            return
        if clearance and roots and depth >= 14:
            try:
                roots = [ac.root(z[C], y, x, sign) for sign in (1, -1)]
            except AssertionError:
                # Fall back to the two original enclosures.
                pass
        if roots and all(blocked(z | {K: p}) for p in roots):
            stats["both roots"] += 1
            return
        assert depth < 36, (a, d)
        if depth % 2:
            for child in halves(d):
                visit(a, child, depth + 1)
        else:
            for child in halves(a):
                visit(child, d, depth + 1)

    for a in arcs:
        for d in arcs:
            visit(a, d)
    return stats


# Deleted site, two signed half tangents in millionths, root sign,
# missing fifth-ring stars and an edge of the removed star piercing a new face.
RELEASES = [
    (219, 15512161, 17307, -1, {358, 359, 567, 584, 585}, (219, 584, C, B, S)),
    (223, -1054830, 4739, 1, {365, 366, 567, 595, 596}, (223, 596, C, B, S)),
    (348, -1336168, 3168, -1, {348, 567, 568}, (213, 348, C, S, K)),
    (596, -1336168, 3168, 1, {366, 567, 595, 596}, (223, 596, C, S, K)),
]


def releases(paths, index):
    """Restore C on the induced subcomplex, including any free edges."""
    get = ac.balls(paths, index)
    tri = {tuple(sorted(f)) for f in prev.disk(7)[1]}
    edges = {e for f in tri for e in combinations(f, 2)}
    old = {f for f in tri if set(f) <= index.keys()}
    old_edges = {e for f in old for e in combinations(f, 2)}
    assert old_edges == {e for e in edges if set(e) <= index.keys()}
    z = {i: get(i, 0, 1) for i in index}
    assert len(old) == 2238 and D % 10**6 == 0
    for drop, m, n, sign, gaps, w in RELEASES:
        z[S] = ac.twist(z[B], z[C], z[O], (m * D // 10**6, 0), ONE)[0]
        z[L] = ac.twist(z[C], z[J], z[E], (n * D // 10**6, 0), ONE)[0]
        z[K] = ac.root(z[C], z[L], z[S], sign)
        present = index.keys() - {drop} | {S, K, L}
        fs = {f for f in tri if set(f) <= present}
        new = fs - old
        bare = {e for e in edges if set(e) <= present} - {
            e for f in fs for e in combinations(f, 2)
        }
        assert bare <= old_edges and set().union(*fs, *bare) == present
        assert len(present) == 1626 and len(fs) == 2235
        assert new == {(C, B, S), (C, J, L), (C, S, K), (C, L, K)}
        degrees = Counter(i for f in fs for i in f)
        assert (
            degrees[C] == 7 and {i for i in range(232, 617) if degrees[i] != 7} == gaps
        )
        assert w[:2] in old_edges and drop in w[:2] and w[2:] in new and cuts(z, w)
        # Old pairs were checked on the uncut sheet by check_exchange.
        for f in new:
            for g in (fs | bare) - {f}:
                for x, y, hit in ac.split(f, g, {}):
                    assert not hit
                    width = ac.GAP + max(z[i][1] for i in x) + max(z[i][1] for i in y)
                    assert ac.separated(
                        [z[i][0] for i in x], [z[i][0] for i in y], width
                    ), (drop, x, y)
        print(
            f"Remove R{drop}. R921 complete, {385 - len(gaps)} fifth-ring stars, clearance > 0.002.",
            flush=True,
        )


# Additional edge-triangle witnesses used after deleting a support site.
EXTRA = [
    (46, 80, 921, 1494, 2422),
    (46, 219, 921, 1494, 2422),
    (47, 80, 921, 1494, 2422),
    (80, 133, 921, 1494, 2422),
    (132, 219, 921, 1494, 2422),
    (219, 584, 921, 1494, 2422),
    (223, 596, 921, 1495, 2423),
    (346, 918, 921, 2423, 3924),
    (566, 1494, 921, 1495, 2423),
    (918, 1490, 921, 2423, 3924),
    (919, 1491, 921, 2423, 3924),
    (921, 2422, 46, 132, 219),
    (921, 2422, 128, 212, 347),
    (921, 2422, 214, 350, 571),
    (921, 2422, 347, 565, 919),
    (921, 2422, 347, 566, 920),
    (921, 2422, 566, 920, 1493),
    (921, 2423, 13, 47, 80),
    (921, 2423, 212, 347, 566),
    (921, 3924, 28, 49, 84),
    (921, 3924, 212, 347, 566),
    (921, 3924, 212, 566, 567),
    (1494, 2422, 80, 220, 221),
    (1494, 2422, 81, 223, 224),
    (1494, 2422, 133, 219, 359),
    (1494, 2422, 212, 347, 566),
    (1494, 2422, 223, 366, 596),
    (1494, 2422, 921, 1495, 2423),
    (1495, 2423, 212, 566, 567),
    (1495, 2423, 223, 595, 596),
    (1495, 2423, 596, 969, 1572),
    (1495, 2423, 921, 1494, 2422),
    (2422, 3924, 13, 47, 80),
    (2422, 3924, 45, 130, 214),
    (2422, 3924, 46, 132, 219),
    (2422, 3924, 81, 135, 223),
    (2422, 3924, 129, 214, 350),
    (2422, 3924, 213, 348, 568),
    (2422, 3924, 223, 224, 366),
    (2422, 3924, 223, 595, 596),
    (2422, 3924, 566, 1493, 1494),
    (2423, 3924, 28, 48, 83),
    (2423, 3924, 212, 347, 566),
    (2423, 3924, 213, 348, 568),
    (2423, 3924, 219, 584, 585),
    (2423, 3924, 223, 595, 596),
]


def alternatives(paths, index, support):
    """Exhaust the other deletions. Test R1496 together with the new star."""
    import last_gap as lg

    tri = {tuple(sorted(f)) for f in prev.disk(7)[1]}
    full = lg.enclose(paths, index, set(index), 0)
    required = {B, C, J, O, E}
    assert required == {i for f in tri if C in f for i in f} - {S, L, K}
    todo = support - required - {row[0] for row in RELEASES} - {347}
    assert len(todo) == 23 and len(support) == 33
    # Any single deletion outside support preserves the entire obstruction.
    # Removing R347 would leave only 381 complete fifth-ring stars.
    remaining = index.keys() - {347} | {S, L, K}
    degree = Counter(i for f in tri if set(f) <= remaining for i in f)
    assert {i for i in range(232, 617) if degree[i] != 7} == {347, 565, 566, 567}
    total = Counter()
    for drop in sorted(todo):
        base = {i: p for i, p in full.items() if i != drop}
        faces = {f for f in tri if set(f) <= base.keys() | {S, L, K}}
        edges = {e for f in faces for e in combinations(f, 2)}
        rows = [w for w in EAST + EXTRA if w[:2] in edges and w[2:] in faces]
        check_witnesses(rows, faces)
        total.update(exclude_c(base, rows))
    print("Excluded", len(todo), "other deletions.", dict(total), flush=True)

    # Fixing any four neighbors already fixes the site by trilateration.
    for drop in {347} | {row[0] for row in RELEASES}:
        adj = ac.links[drop] & index.keys()
        assert len(adj) == 7
        for four in combinations(sorted(adj), 4):
            assert orientation(*(full[i] for i in four)) in (-1, 1)

    # Only R348 removes an old triangle needed for the earlier exclusions
    # at R1496. On that sheet only the positive root needs a new test.
    v = 1496
    assert ac.links[v] == {E, 922, J}
    first = (922, v, 212, 213, 348)
    second = (E, v, 346, 918, 1489)
    for sign, w in [(1, first), (-1, second)]:
        pos = ac.root(full[E], full[922], full[J], sign)
        assert cuts(full | {v: pos}, w)
    for drop in (219, 223, 347, 348, 596):
        sites = index.keys() - {drop} | {v}
        assert ac.links[v] <= sites
        faces = {f for f in tri if set(f) <= sites}
        check_witnesses([second] if drop == 348 else [first, second], faces)
    base = full.copy()
    del base[348]
    base[v] = ac.root(base[E], base[922], base[J], 1)
    faces = {f for f in tri if set(f) <= base.keys() | {S, L, K}}
    rows = [w for w in EAST if 348 not in w] + [(C, S, E, 922, v)]
    check_witnesses(rows, faces)
    print("R348 removed with R1496 present.", dict(exclude_c(base, rows)), flush=True)

    # R347 is the only case requiring a clearance assumption in this cover.
    del full[347]
    faces = {f for f in tri if set(f) <= full.keys() | {S, L, K}}
    assert sum(C in f for f in faces) == 7
    edges = {e for f in faces for e in combinations(f, 2)}
    rows = [w for w in EAST + EXTRA if w[:2] in edges and w[2:] in faces]
    rows.extend(
        [
            (L, K, 565, 919, 1491),
            (O, B, C, S, K),
            (212, O, C, S, K),
            (L, K, O, A, B),
            (C, K, O, A, B),
            (L, K, O, C, B),
            (C, K, O, H, A),
        ]
    )
    check_witnesses(rows, faces)
    print(
        "R347 excluded at clearance 0.002.",
        dict(exclude_c(full, rows, clearance=True)),
        flush=True,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--paths", action="store_true", help="also replay the disk and check inclusion"
    )
    args = parser.parse_args()
    if not __debug__:
        raise RuntimeError("Run with assertions enabled")
    totals = Counter()
    with ProcessPoolExecutor(3) as pool:
        for counts in pool.map(constraints, range(DIVISIONS)):
            totals.update(counts)
    print("Angular exclusions", dict(totals), flush=True)
    print("Final geometric tests", dict(local_geometry()), flush=True)
    print("The two neighboring stars cannot coexist in this neighborhood.", flush=True)
    if args.paths:
        paths, index, maps = ac.replay(exchanges=True)
        ac.verify_folds(paths, index)
        inclusion(paths, index)
        other_fits(paths, maps)
        print(
            "All three fits exclude the joint R1494 and R921 completion on all nine paths."
        )


if __name__ == "__main__":
    main()
