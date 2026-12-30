"""An odd-height change of I and J recovers N without sacrificing H or any edge."""

import json
from functools import cache
from pathlib import Path
from itertools import product
from long_relay_free import turn
from long_relay_pair import (
    a,
    b,
    c,
    vertex,
    rim,
    records,
    build,
    geometry,
    exclusion_counts,
    dets,
    close_H,
    apex,
    compare,
    triangle,
)
from check import add, scale, rat, choose, I, Q


def changed():
    pts, data = build(records[0])
    p = pts[1]

    def rotate(s, n):
        return turn(*(p[x] for x in s), n, 64)

    p["I"] = rotate("DNP", 31)
    p["J"] = choose([p["D"], p["I"], add(p["L"], c)], -1, 1)
    p["x3"] = rotate("MNP", -34)
    p["x4"] = rotate("NID", 47)
    for k, n, t in [(0, 6, -48), (1, 2, -5), (1, 5, -80), (1, 6, -32)]:

        def loc(z):
            tag, m = vertex(z)
            return add(pts[(k + m) % 2][tag], scale(c, rat(m)))

        pts[k]["x" + str(n)] = apex(*(loc(z) for z in rim[n]), rat(t, 100), 1)
    # The only old references to the changed labels are in these three faces.
    for block in data:
        assert [
            i for i, f in enumerate(block[:15]) if any(t in ("I", "J") for t, z in f)
        ] == [12, 13, 14]
        assert all(z == 0 for f in block for t, z in f if t in ("I", "J"))
        assert block[18] == (("M", 0), ("N", 0), ("x3", 0))
        assert block[19] == (("N", 0), ("I", 0), ("x4", 0))
    return pts, data


def complete(pts, data):
    close_H(pts, data)
    p = pts[1]
    p["Y"] = choose([p["N"], p["x3"], p["x4"]], -1, 1)
    data[1].extend([(("N", 0), (v, 0), (w, 0)) for v, w in [("x3", "Y"), ("Y", "x4")]])
    assert list(map(len, data)) == [22, 27]


def consecutive(pts):
    """The actual refit cannot be copied one step later on the same row."""
    p = pts[1]
    e = Q // 10**4

    def thick(q):
        return tuple(I(x.lo - e, x.hi + e) for x in q)

    old = [thick(p["D"]), thick(p["J"]), thick(add(p["L"], c))]
    new = [thick(add(p[t], c)) for t in ("N", "x3", "Y")]
    # Edge N--Y of the next copy pierces the preceding D,J,L+ triangle.
    assert all(x.hi < 0 for x in dets(old, new, 3))


def transition(pts, data):
    # No new edge apices in the transition buffer. A changed old face
    # can meet an old unmodified block. Compare in both directions.
    original, block = build(records[0])

    def shift(i, j, k):
        @cache
        def at(t, m):
            return add(
                original[(k + m) % 2][t],
                add(scale(a, rat(2 * i)), add(scale(b, rat(j)), scale(c, rat(k + m)))),
            )

        return [
            triangle([(t, i, j, k + m) for t, m in f], [at(*v) for v in f])
            for f in block[k % 2][:15]
        ]

    ref = [
        triangle(
            [(t, 0, 0, 1 + m) for t, m in f],
            [add(pts[(1 + m) % 2][t], scale(c, rat(1 + m))) for t, m in f],
        )
        for f in data[1][12:15]
    ]
    n = 0
    for i, j, d in product(range(-2, 3), range(-5, 6), range(-5, 6)):
        if (i, j, d) == (0, 0, 0):
            continue
        for f, g in product(ref, shift(i, j, 1 + d)):
            compare(f, g, "transition")
            n += 1
    return n


if __name__ == "__main__":
    pts, data = changed()
    cells = json.loads(Path(__file__).with_suffix(".json").read_text())
    totals = exclusion_counts(pts, data, cells, {"H1", "N1"})
    assert totals == {
        "split": 82,
        "distance": 184,
        "pierced": 172,
        "paired": 2,
        "isolated": 10,
    }
    print("12 exclusions", dict(totals))
    complete(pts, data)
    consecutive(pts)
    n = geometry(pts, data, core=12)
    print("paired fit with H and N at odd heights", n)
    m = transition(pts, data)
    print("transition", m)
    assert n == 362783 and m == 27180
