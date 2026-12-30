"""A two-height alternation across all seven rim edges. Assertions on."""

from collections import Counter
from functools import cache
from itertools import product
import json
from pathlib import Path

from long_relay_turn import X, rotate_about_w
from long_relay_rim import (
    rim,
    base,
    vertex,
    tips,
    a,
    b,
    c,
    compare,
    counts,
    triangle,
    dets,
)
from long_rim import split, charts, strict
from check import add, sub, scale, rat, norm2, cross, one, choose, dot, Q

# Odd rotation numerator (10^7), then the four changing edge parameters
# (10^5) in even,odd order. Sign minus on side 0. Side 1 uses the listed sign.
records = [
    (-4020000, (-75355, -80978, 1), (-53171, -70021, 1)),
    (-3818571, (-75355, 28675, -1), (-50953, -70021, 1)),
    (-3617143, (-72654, 28675, -1), (-48773, -67451, 1)),
    (-3415714, (-78129, -78129, 1), (-46631, -64941, 1)),
    (-3214286, (-78129, -72654, 1), (-44523, -64941, 1)),
]

fans = {
    "T": ((0, 0), (1, 1)),
    "H": ((0, 0), (1, 0)),
    "L": ((2, 0), (6, -1)),
    "M": ((2, 0), (3, 0)),
    "N": ((3, 0), (4, 0)),
    "I": ((4, 0), (5, 0)),
    "J": ((5, 0), (6, 0)),
}


def apex(p, q, t, sg):
    mid = scale(add(p, q), rat(1, 2))
    d = sub(q, p)
    h = cross(d, c)
    h = scale(h, (rat(3, 4) * norm2(h).inv()).root())
    z = cross(d, h)
    return add(
        mid,
        scale(
            add(scale(h, one - t * t), scale(z, rat(2) * t)),
            rat(sg) * (one + t * t).inv(),
        ),
    )


def build(record):
    params = (50000, record[0])
    pts = [dict(X, T=rotate_about_w(X["T"], rat(s, 10**7), 1)) for s in params]

    def pos(key, k):
        tag, m = vertex(key)
        return add(pts[(k + m) % 2][tag], scale(c, rat(m)))

    for k, pt in enumerate(pts):
        pt["H"] = choose([X["W"], pt["T"], pos("T-", k)], -1, 1)
    data = []
    for k, pt in enumerate(pts):
        fs = [tuple(map(vertex, f)) for f in base]
        x, y, sign = record[k + 1]
        edges = [(x, -1), (y, sign)] + [(1000 * t, s) for t, s in tips[2:]]
        for no, (t, sg) in enumerate(edges):
            u, v = rim[no]
            name = "x" + str(no)
            pt[name] = apex(pos(u, k), pos(v, k), rat(t, 100000), sg)
            fs.append((vertex(u), vertex(v), (name, 0)))
        data.append(fs)
    return pts, data


def close_H(pts, data):
    pt = pts[1]
    o, p, q = pt["H"], pt["x0"], pt["x1"]
    pt["U"] = apex(o, p, rat(29, 36), -1)
    pt["V"] = choose([o, pt["U"], q], 1, 1)
    data[1].extend(
        [(("H", 0), (x, 0), (y, 0)) for x, y in [("x0", "U"), ("U", "V"), ("V", "x1")]]
    )


def geometry(pts, data, *, core=len(base)):
    counts.clear()

    def patch(i, j, k):
        @cache
        def p(name, m):
            return add(
                pts[(k + m) % 2][name],
                add(scale(a, rat(2 * i)), add(scale(b, rat(j)), scale(c, rat(k + m)))),
            )

        result = []
        for index, f in enumerate(data[k % 2]):
            V = [p(*v) for v in f]
            if i == j == 0 and k in (0, 1):
                for x, y, z in V:
                    t = x * rat(8).root().inv()
                    la = rat(3) * t
                    nu = z - t - rat(k)
                    if index < core:
                        assert rat(-17, 10).hi < la.lo <= la.hi < rat(13, 50).lo
                        assert rat(-9, 10).hi < y.lo <= y.hi < rat(4, 5).lo
                        assert rat(-1).hi < nu.lo <= nu.hi < rat(11, 10).lo
                    for z0 in [la, y, nu]:
                        assert -3 * Q < z0.lo <= z0.hi < 3 * Q
            result.append(triangle([(name, i, j, k + m) for name, m in f], V))
        return result

    for n in range(2):
        ref = patch(0, 0, n)
        for i, j, d in product(range(3), range(-5, 6), range(-5, 6)):
            if (i, j, d) < (0, 0, 0):
                continue
            for v, g in enumerate(patch(i, j, d + n)):
                for u, f in enumerate(ref):
                    if (i, j, d) == (0, 0, 0) and u >= v:
                        continue
                    compare(f, g, "pair")
    return counts["pair"]


def det(a, b, c):
    return dot(a, cross(b, c))


def pair_cut(x, y, r, s, w):
    # The two omitted cofactors for the columns [x,y,-r,-s]
    # and [x,y,-s,-w] are opposite. One always has the required weak sign.
    return [
        det(y, r, s),
        -det(x, r, s),
        det(x, y, r),
        det(y, s, w),
        -det(x, s, w),
        -det(x, y, w),
    ]


def exclusion_counts(pts, data, cells, successes):
    @cache
    def point(name, i, j, m):
        return add(
            pts[m % 2][name],
            add(scale(a, rat(2 * i)), add(scale(b, rat(j)), scale(c, rat(m)))),
        )

    totals = Counter()
    assert set(cells) == {name + str(k) for name, k in product(fans, (0, 1))} - successes
    assert list(map(len, data)) == [22, 22]
    for name, (labels, tree) in cells.items():
        tag, k = name[0], int(name[1])
        o = point(tag, 0, 0, k)
        u, v = [sub(point("x" + str(idx), 0, 0, k + m), o) for idx, m in fans[tag]]

        def blocker(test):
            if test[0] == "cone":
                assert name == "H0" and test == ["cone", 0, 1]
                r = sub(point("W", 0, 0, 0), o)
                s = sub(point("T", 0, 0, -1), o)
                return lambda x, y: pair_cut(x, y, r, s, v)
            i, j, m, f, *opt, code, index = test
            assert (
                -1 <= i <= 1
                and -2 <= j <= 2
                and -3 <= m <= 4
                and 0 <= f < 22
                and 0 <= code < 6
            )
            previous = [(z, i, j, m + dz) for z, dz in data[m % 2][f]]
            old = [point(*t) for t in previous]
            if opt:
                assert opt == [2] and (tag, 0, 0, k) in previous
                old = [add(o, scale(sub(p, o), rat(2))) for p in old]

            def test_at(*spokes):
                path = [u, *spokes, v]
                assert 0 <= index < len(path) - 1
                return dets(
                    old, [o, add(o, path[index]), add(o, path[index + 1])], code
                )

            return test_at

        checks = list(map(blocker, labels))
        if tag in "TLN":
            if not tree:
                assert norm2(sub(u, v)).lo > 3 * Q
                totals["chord"] += 1
            else:
                assert len(tree) == 2
                for sign, index in zip((-1, 1), tree):
                    assert 0 <= index < len(checks)
                    spoke = sub(choose([o, add(o, u), add(o, v)], sign, 1), o)
                    assert strict(checks[index](spoke))
                    totals["isolated"] += 1
            continue
        stream = iter(tree)

        def visit(A, B):
            n = next(stream)
            if n == -2:
                totals["split"] += 1
                for S, T in product(split(A), split(B)):
                    visit(S, T)
                return
            pairs = [(p, q) for (p, _), (q, _) in product(A, B)]
            if n == -1:
                assert strict([dot(p, q) - rat(1, 2) for p, q in pairs])
                totals["distance"] += 1
            else:
                assert 0 <= n < len(checks)
                assert strict([z for p, q in pairs for z in checks[n](p, q)]), (
                    name,
                    labels[n],
                )
                totals["paired" if labels[n][0] == "cone" else "pierced"] += 1

        for A, B in product(charts(u), charts(v)):
            visit(A, B)
        assert next(stream, None) is None
    return totals


def excluded(pts, data, cells):
    totals = exclusion_counts(pts, data, cells, {"H1"})
    assert totals == {
        "split": 107,
        "distance": 233,
        "pierced": 198,
        "paired": 2,
        "isolated": 8,
        "chord": 2,
    }
    print("13 exclusions", dict(totals))


if __name__ == "__main__":
    import argparse

    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--all", action="store_true")
    opt = p.parse_args()
    pts, data = build(records[0])
    cells = json.loads(Path(__file__).with_name("long_relay_cells.json").read_text())
    excluded(pts, data, cells)
    close_H(pts, data)
    count = geometry(pts, data)
    assert count == 333964
    print("paired fit with H closed at odd heights", count)
    if opt.all:
        for rr in records[1:]:
            n = geometry(*build(rr))
            assert n == 292798
            print("alternate", rr[0], n)
