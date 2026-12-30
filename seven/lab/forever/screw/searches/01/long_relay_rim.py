"""Edge-by-edge extension of the cubic two-ring template and a forced clash."""

from functools import cache
from itertools import product
from long_relay_two import coords, faces, local, vertex, b, c
from long_cubic import compare, counts, triangle
from long_arcs import dets
from check import Q, rat, one, add, sub, scale, dot, cross, norm2

a = local((1, 0, 0), 1)
base = faces()
rim = [
    ("T", "H"),
    ("H", "T-"),
    ("L", "M"),
    ("M", "N"),
    ("N", "I"),
    ("I", "J"),
    ("J", "L+"),
]
tips = [(-66, 1), (-66, -1), (2, 1), (20, -1), (22, 1), (-14, -1), (-76, -1)]
# old row, height, face number, edge test
cuts = [
    [
        (0, 0, 4, 5),
        (0, 0, 12, 0),
        (-1, 0, 4, 0),
        (-1, 0, 9, 0),
        (0, 0, 11, 3),
        (0, 0, 7, 0),
        (0, 0, 0, 3),
        (0, 0, 3, 0),
        (0, 0, 1, 3),
    ],
    [
        (0, 0, 5, 0),
        (0, -1, 0, 5),
        (0, -1, 3, 0),
        (0, -2, 1, 5),
        (-1, 0, 4, 0),
        (0, -1, 3, 3),
        (0, 0, 12, 0),
        (-1, 0, 8, 0),
    ],
]

cuts[0].extend([(-1, 0, 8, 3), (0, 0, 0, 5)])
cuts[1].extend([(0, -1, 0, 3), (-1, 0, 11, 5)])


def fold(X, s):
    # At parameter zero the new apex is exactly W. Some oriented volumes
    # then vanish identically by repeated labels. Prove a punctured arc.
    p, q = segment(X, s)
    mid = scale(add(p, q), rat(1, 2))
    u = sub(X["W"], mid)
    v = cross(sub(q, p), u)
    t = type(one)(rat(17, 100).lo, rat(18, 100).hi)
    w = sub(circle(X, s)(t, 1 - 2 * s), mid)
    z = dot(v, w) * (rat(3, 4) + dot(u, w)).inv()
    assert -Q < 20 * z.lo <= 20 * z.hi < Q
    for sign in (-1, 1):
        for j, k, index, code in cuts[s]:
            old = [
                add(X[x], add(scale(b, rat(j)), scale(c, rat(m + k))))
                for x, m in map(vertex, base[index])
            ]

            def values(t):
                point = add(
                    mid,
                    scale(
                        add(scale(u, one - t * t), scale(v, rat(2) * t)),
                        (one + t * t).inv(),
                    ),
                )
                return [d * (one + t * t) for d in dets(old, [p, q, point], code)]

            ids = [(x, j, m + k) for x, m in map(vertex, base[index])]
            new = [(x, 0, m) for x, m in map(vertex, rim[s])] + [("W", 0, 0)]
            edges, face = (ids, new) if code < 3 else (new, ids)
            a, d = edges[code % 3], edges[code % 3 - 1]
            volumes = [[a] + face, [d] + face] + [
                [a, d, face[i], face[i - 1]] for i in (0, 1, 2)
            ]
            coeff = []
            for labels, (x, y, h) in zip(
                volumes,
                zip(values(rat(0)), values(rat(sign, 40)), values(rat(sign, 20))),
            ):
                if len(set(labels)) == 4:
                    coeff.append(x)
                else:
                    assert x.lo <= 0 <= x.hi
                coeff.extend([rat(2) * y - rat(1, 2) * (x + h), h])
            if solid(coeff):
                break
        else:
            raise AssertionError(("fold", s, sign))


def refit():
    return dict(
        coords(),
        T=local((-89646, -103472, 29882), 134604),
        H=local((-39849, 3226, -54019), 134604),
    )


def segment(X, s):
    return [add(X[x], scale(c, rat(m))) for x, m in map(vertex, rim[s])]


def circle(X, s):
    p, q = segment(X, s)
    mid = scale(add(p, q), rat(1, 2))
    d = sub(q, p)
    h = cross(d, c)
    h = scale(h, (rat(3, 4) * norm2(h).inv()).root())
    z = cross(d, h)

    def point(t, sign):
        return add(
            mid,
            scale(
                add(scale(h, one - t * t), scale(z, rat(2) * t)),
                rat(sign) * (one + t * t).inv(),
            ),
        )

    return point


def solid(values):
    return all(x.lo > 0 for x in values) or all(x.hi < 0 for x in values)


def sign_cover(X, s, opened):
    arc = circle(X, s)
    p, q = segment(X, s)

    def cover(sign, l, r, depth):
        mid = (l + r) * rat(1, 2)
        for j, k, index, code in cuts[s]:
            old = [
                add(X[x], add(scale(b, rat(j)), scale(c, rat(m + k))))
                for x, m in map(vertex, base[index])
            ]

            def values(t):
                return [
                    u * (one + t * t) for u in dets(old, [p, q, arc(t, sign)], code)
                ]

            coeffs = [
                (a, rat(2) * v - rat(1, 2) * (a + d), d)
                for a, v, d in zip(values(l), values(mid), values(r))
            ]
            if solid([x for poly in coeffs for x in poly]):
                return 1
        assert depth > 0, (s, sign, l.lo / Q, r.hi / Q)
        return cover(sign, l, mid, depth - 1) + cover(sign, mid, r, depth - 1)

    fold(X, s)
    total = 0
    for sign in (-1, 1):
        ranges = (
            [(-100, -72), (-62, 100)] if opened and sign == 1 - 2 * s else [(-100, 100)]
        )
        if sign == 1 - 2 * s:
            lo, hi = ranges.pop()
            ranges.extend([(lo, 17), (18, hi)])
        for lo, hi in ranges:
            total += cover(sign, rat(lo, 100), rat(hi, 100), 18)
    return total


def conflict(X, lo=-72, hi=-62, sg=1):
    p = X["T"]
    q = X["H"]
    arc0, arc1 = [circle(X, s) for s in (0, 1)]

    # Signed 3x3 minors give the kernel of the 3x4 column matrix.
    def prove(l, r, u, v, depth):
        t = type(one)(l.lo, r.hi)
        w = type(one)(u.lo, v.hi)
        cols = [
            sub(q, p),
            sub(arc0(t, sg), p),
            sub(p, add(q, c)),
            sub(p, add(arc1(w, -sg), c)),
        ]
        if sg == -1:
            cols = [
                sub(p, q),
                sub(arc0(t, -1), q),
                sub(q, sub(p, c)),
                sub(q, arc1(w, 1)),
            ]
        vals = []
        for i in range(4):
            f, g, h = cols[:i] + cols[i + 1 :]
            vals.append(rat((-1) ** i) * dot(f, cross(g, h)))
        if solid(vals):
            return 1
        assert depth > 0
        if depth % 2:
            mid = (l + r) * rat(1, 2)
            return prove(l, mid, u, v, depth - 1) + prove(mid, r, u, v, depth - 1)
        mid = (u + v) * rat(1, 2)
        return prove(l, r, u, mid, depth - 1) + prove(l, r, mid, v, depth - 1)

    l, r = rat(lo, 100), rat(hi, 100)
    return prove(l, r, l, r, 18)


def witness(X, opened):
    counts.clear()
    labels = [tuple(map(vertex, f)) for f in base]
    for s, (t, sign) in enumerate(tips):
        if not opened and s < 2:
            continue
        name = "x" + str(s)
        X[name] = circle(X, s)(rat(t, 100), sign)
        labels.append((*map(vertex, rim[s]), (name, 0)))

    def patch(i, j, k):
        @cache
        def pos(name, m):
            return add(
                X[name],
                add(scale(a, rat(2 * i)), add(scale(b, rat(j)), scale(c, rat(k + m)))),
            )

        out = []
        for n, f in enumerate(labels):
            pts = [pos(*v) for v in f]
            if not i and not j and not k:
                for x, y, z in pts:
                    t = x * rat(8).root().inv()
                    if n < len(base):
                        assert (
                            rat(-17, 10).hi
                            < (rat(3) * t).lo
                            <= (rat(3) * t).hi
                            < rat(13, 50).lo
                        )
                        assert rat(-9, 10).hi < y.lo <= y.hi < rat(4, 5).lo
                        assert rat(-1).hi < (z - t).lo <= (z - t).hi < rat(11, 10).lo
                    for value in (rat(3) * t, y, z - t):
                        assert -3 * Q < value.lo <= value.hi < 3 * Q
            out.append(triangle([(name, i, j, k + m) for name, m in f], pts))
        return out

    original = patch(0, 0, 0)
    for i, j, k in product(range(-2, 3), range(-5, 6), range(-5, 6)):
        if (i, j, k) < (0, 0, 0):
            continue
        for v, g in enumerate(patch(i, j, k)):
            for u, f in enumerate(original):
                if (i, j, k) == (0, 0, 0) and u >= v:
                    continue
                if opened and (i, j, k, u, v) == (0, 0, 1, 15, 16):
                    continue
                compare(f, g, "pairs")
    return counts["pairs"]


if __name__ == "__main__":
    for opened, X in [(False, coords()), (True, refit())]:
        sizes = [sign_cover(X, i, opened) for i in (0, 1)]
        assert sizes == ([17, 14] if opened else [19, 15])
        if opened:
            assert conflict(X) == 2
        count = witness(X, opened)
        assert count == (146398 if opened else 120990)
        print("refit", opened, "edge covers", sizes, "compatible comparisons", count)
