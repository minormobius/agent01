"""All rotations and both signs of a translation-invariant completion of W."""

from long_relay_rim import (
    refit,
    fold,
    cuts as original_cuts,
    segment,
    circle,
    conflict,
    vertex,
    base,
    dets,
    solid,
    c,
    a,
    b,
)
from check import Q, rat, one, scale, add, sub, cross
from itertools import product
from fractions import Fraction as F
from long_relay import O, P, W, D
from functools import cache

X = refit()
rotors = {5, 6, 7}
cuts = [list(group) for group in original_cuts]


def rotate(v, t, sg):
    x, y, z = v
    u = one - t * t
    d = rat(sg) * (one + t * t).inv()
    w = rat(2) * t
    return (d * (u * x - w * y), d * (u * y + w * x), z)


def old(idx, i, j, k):
    return [
        add(
            X[x], add(scale(a, rat(2 * i)), add(scale(b, rat(j)), scale(c, rat(k + l))))
        )
        for x, l in map(vertex, base[idx])
    ]


def rotate_about_w(v, t, sg):
    return add(X["W"], rotate(sub(v, X["W"]), t, sg))


rt = rat(2).root()


def exact(root, mirror, case):
    def p(values, den=12):
        return tuple(F(x, den) for x in values)

    Z = dict(
        O=p(O),
        P=p(P),
        D=p(D),
        W=p(W),
        T=p((-89646, -103472, 29882), 134604),
        H=p((-39849, 3226, -54019), 134604),
    )
    a, b, c = (1, 0, 0), (0, 1, 0), (0, 0, 1)
    if mirror:
        u = sub(sub(Z["T"], Z["W"]), scale(c, F(1, 2)))
        Z["H"] = sub(add(scale(Z["W"], 2), scale(u, F(4, 3))), Z["H"])

    def turn(v):
        x, y, z = sub(v, Z["W"])
        h = 1 - 2 * root * root
        xx = (x * h - 3 * root * y) / (2 - h)
        yy = (y * h + F(8, 3) * root * x) / (2 - h)
        return add(Z["W"], (xx, yy, z + (x - xx) * F(1, 3)))

    if root == F(-223, 451):
        assert turn(Z["T"]) == Z["O"]
    elif root == F(76, 299):
        assert turn(Z["H"]) == sub(Z["W" if mirror else "P"], b)
    else:
        assert turn(Z["H"]) == add(Z["W"], b)
    id, i, j, k, f, code = case
    assert id in rotors
    if any(t not in Z for t, m in map(vertex, base[f])):
        return None
    new = [add(turn(Z[x]), scale(c, l)) for x, l in map(vertex, base[id])]
    old = [
        add(Z[x], add(scale(a, 2 * i), add(scale(b, j), scale(c, k + l))))
        for x, l in map(vertex, base[f])
    ]
    return dets(old, new, code)


def filter_one(mirror, sg, tests):
    def record(t):
        def pos(v):
            x, l = vertex(v)
            pt = X[x]
            if mirror and x == "H":
                z = sub(sub(X["T"], X["W"]), scale(c, rat(1, 2)))
                pt = sub(add(scale(X["W"], rat(2)), scale(z, rat(4, 3))), pt)
            return add(rotate_about_w(pt, t, sg), scale(c, rat(l)))

        new = {id: [pos(v) for v in base[id]] for id in rotors}
        table = {}
        for case in tests:
            id, i, j, k, f, code = case
            assert id in rotors and f not in rotors
            table[case] = [
                v * (one + t * t) for v in dets(old(f, i, j, k), new[id], code)
            ]
        return table

    p, q, r = map(record, [rat(-1), rat(0), rat(1)])
    polys = {
        key: [
            (y, rat(1, 2) * (z - x), rat(1, 2) * (x + z) - y)
            for x, y, z in zip(p[key], q[key], r[key])
        ]
        for key in tests
    }

    def cover(l, h, d=0, left=None, right=None):
        assert l.hi < h.lo

        def passes(key, poly):
            def coeff():
                for x, y, z in poly:
                    yield x + (l + h) * rat(1, 2) * y + l * h * z
                for t, root in [(l, left), (h, right)]:
                    for idx, (x, y, z) in enumerate(poly):
                        v = x + t * (y + t * z)
                        if root is not None and v.lo <= 0 <= v.hi:
                            target = exact(root, mirror, key)
                            if target and target[idx] == 0:
                                continue
                        yield v

            return solid(list(coeff()))

        for key, poly in polys.items():
            if passes(key, poly):
                return 1
        assert d < 23, (mirror, sg, l.lo / Q, h.hi / Q)
        mid = (l + h) * rat(1, 2)
        return cover(l, mid, d + 1, left=left) + cover(mid, h, d + 1, right=right)

    if sg == 1:
        # Coincident vertices occur at isolated values sqrt(2) times a rational.
        # The strict test runs on both sides, with zero endpoint coefficients
        # accepted only when the rational determinant confirms them.
        root = F(-223, 451) if mirror else F(-49, 250)
        t = rt * rat(root.numerator, root.denominator)
        exact(root, mirror, tests[0])
        total = cover(rat(-1), t, right=root)
        last = F(76, 299)
        q = rt * rat(76, 299)
        exact(last, mirror, tests[0])
        total += cover(q, one, left=last)
        if mirror:
            return total + cover(t, q, left=root, right=last)
        return (
            total
            + cover(t, rat(-83, 1000), left=root)
            + cover(rat(6, 1000), q, right=last)
        )
    return cover(rat(-1), one)


def power(x, y, z):
    return y, (z - x) * rat(1, 2), (x + z) * rat(1, 2) - y


def controls(poly, l, h):
    x, y, z = poly
    return (
        x + l * (y + l * z),
        x + (l + h) * rat(1, 2) * y + l * h * z,
        x + h * (y + h * z),
    )


@cache
def tables(s, side):
    # side = +/-1 for a semicircle in the H,T frame, 0 for a chart about W.
    p, q = segment(X, s)
    mid = scale(add(p, q), rat(1, 2))
    u = sub(X["W"], mid)
    w = cross(sub(q, p), u)
    point = circle(X, s)
    samples = []
    for j, k, index, code in cuts[s]:

        def row(t):
            old_pts = old(index, 0, j, k)
            if index in rotors:
                assert j == 0
            else:
                old_pts = [rotate_about_w(v, -t, 1) for v in old_pts]

            def value(r):
                apex = (
                    point(r, side)
                    if side
                    else add(
                        mid,
                        scale(
                            add(scale(u, one - r * r), scale(w, rat(2) * r)),
                            (one + r * r).inv(),
                        ),
                    )
                )
                return [
                    v * (one + t * t) * (one + r * r)
                    for v in dets(old_pts, [p, q, apex], code)
                ]

            return [power(*z) for z in zip(*map(value, [rat(-1), rat(0), one]))]

        ids = [(x, j, m + k) for x, m in map(vertex, base[index])]
        new = [
            (x, 0, m) for x, m in map(vertex, ["T", "H"] if s == 0 else ["H", "T-"])
        ] + [("W", 0, 0)]
        edges, face = (ids, new) if code < 3 else (new, ids)
        aa, dd = edges[code % 3], edges[code % 3 - 1]
        volumes = [[aa] + face, [dd] + face] + [
            [aa, dd, face[i], face[i - 1]] for i in (0, 1, 2)
        ]
        polynomials = []
        for labels, vals in zip(volumes, zip(*map(row, [rat(-1), rat(0), one]))):
            poly = [power(*t) for t in zip(*vals)]
            if side == 0 and len(set(labels)) < 4:
                assert all(v.lo <= 0 <= v.hi for v in poly[0])
                poly[0] = (rat(0),) * 3
            polynomials.append(poly)
        samples.append(polynomials)
    return samples


cuts[1].extend([(0, -1, 1, 1), (0, -1, 1, 3)])
cuts[0].extend([(0, 0, 0, 1), (0, -1, 1, 5), (-1, 0, 10, 3), (0, -1, 2, 5)])


def sweep(s, low, high, window, sg=1):
    def region(side):
        polys = []
        for case in tables(s, side):
            rows = []
            for poly in case:
                rows.extend(zip(*(controls(z, low, high) for z in poly)))
            polys.append(rows)

        def covered(l, r, depth):
            for case in polys:

                def coeff():
                    for poly in case:
                        x, y, z = controls(poly, l, r)
                        if side or l.lo or x.lo or x.hi:
                            yield x
                        yield y
                        if side or r.hi or z.lo or z.hi:
                            yield z

                vals = list(coeff())
                if solid(vals):
                    return 1
            if depth <= 0:
                raise ValueError(s, side, l.lo / Q, r.hi / Q)
            mid = (l + r) * rat(1, 2)
            return covered(l, mid, depth - 1) + covered(mid, r, depth - 1)

        ranges = [(-100, 100)]
        if side == 0:
            ranges = [(-5, 0), (0, 5)]
        if side == 1 - 2 * s:
            ranges = (
                [(-100, 17), (18, 100)]
                if not window or sg == -1
                else [(-100, window[0]), (window[1], 17), (18, 100)]
            )
        elif side and sg == -1 and window:
            ranges = [(-100, window[0]), (window[1], 100)]
        return sum(covered(rat(l, 100), rat(r, 100), 14) for l, r in ranges)

    return sum(map(region, [1, -1, 0]))


tests = [
    (5, 0, -1, -1, 1, 2),
    (5, 0, -1, -1, 2, 2),
    (5, 0, -1, 0, 0, 3),
    (5, 1, -1, 0, 10, 2),
    (5, 1, -1, 0, 14, 2),
    (6, 0, -1, -1, 1, 0),
    (6, 0, -1, -1, 1, 2),
    (6, 0, -1, -1, 2, 2),
    (6, 0, -1, 0, 0, 5),
    (6, 0, 0, -1, 1, 5),
    (6, 0, 0, -1, 2, 5),
    (6, 1, -1, -1, 11, 3),
    (6, 1, -1, -1, 13, 0),
    (6, 1, -1, -1, 14, 3),
]


def partition(s, breaks, window, sign):
    return sum(
        sweep(s, rat(lo, 1000), rat(hi, 1000), window, sign)
        for lo, hi in zip(breaks, breaks[1:])
    )


def replay():
    # Also certify that the auxiliary fold chart covers the omitted arc.
    for s in (0, 1):
        fold(X, s)
    filters = [
        filter_one(mirror, sg, tests) for mirror, sg in product([False, True], [-1, 1])
    ]
    assert filters == [4, 5, 10, 6]
    print("rotation filter", filters)
    low = (-70, -45)
    high = (-80, -39)
    cases = [partition(i, [-83, -78], low, -1) for i in (0, 1)]
    cases.append(partition(0, [-78, -77, -75, -71, -64, -57, -50], None, 1))
    cases.append(partition(0, [-50, -43, -36, -29, -22, -15, -8, -1, 6], high, 1))
    cases.append(partition(1, [-50, -36, -22, 6], high, 1))
    clashes = [conflict(X, *low, -1), conflict(X, *high, 1)]
    assert cases == [24, 14, 155, 164, 55] and clashes == [9, 37]
    print("edge covers", cases, "clash rectangles", clashes)


if __name__ == "__main__":
    replay()
