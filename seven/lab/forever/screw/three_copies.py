"""Closed upper bound at the asymmetric contact of strict_gap.md."""

import json
from itertools import combinations

from check import Q, add, dot, here, norm2, rat, scale, sub
from contact import CAPS, T, normal, origin
from contact_lock import rows
from hinges import span
from stack import stacks
from strict_gap import geometry

H = 10**10


def tests(j):
    Y = geometry()
    labels, g, e = rows(Y, separate_outer_tips=True)
    omit = {"AV4", "BV4", "AW2", "BW2"}
    keys = [k for k in labels if k not in omit]
    g = [r for r in g if omit.isdisjoint(r)]
    e = [r for r in e if omit.isdisjoint(r) and span(r) != 8]
    assert (len(keys), len(g), len(e)) == (18, 68, 39)
    g.append({"AV" + str(j): scale(normal(Y, (0, 1, 2)), rat(-1))})
    costs = [12] * len(g)
    if j == 0:
        inward = sub(Y[2], scale(add(Y[0], Y[1]), rat(1, 2)))
        g.append({"AV2": inward})
        costs.append(60)
    return keys, g, e, costs + [9 if span(r) == 4 else 4 for r in e]


def clear():
    Y = geometry()
    # Include both outer flaps on each returning edge. These two
    # outer faces are not adjacent to each other in the marked patch.
    F = list(T) + list(CAPS) + [(1, 16, 2), (9, 10, 17)]
    F[8] = (2, 16, 8)
    F[16] = (10, 13, 17)
    low = 4 * Q
    for f, g in combinations(F, 2):
        common = set(f) & set(g)
        if len(common) != 2:
            continue
        i, j = set(f) ^ set(g)
        if {i, j} in ({5, 16}, {11, 17}):
            continue
        a, b = common
        assert (f.index(a) - f.index(b)) % 3 == (g.index(b) - g.index(a)) % 3
        low = min(low, norm2(sub(Y[i], Y[j])).lo)
    print("Opposite tip squared distance in thousandths", low * 1000 // Q)
    assert low * 16 > Q
    mid = scale(add(Y[1], Y[2]), rat(1, 2))
    c = sub(Y[0], mid)
    n = normal(Y, (0, 1, 2))

    for i, a, b in [(5, -215, 718), (16, -607, 441)]:
        for t, r in [(c, a), (n, b)]:
            x = dot(t, sub(Y[i], mid))
            assert r * Q // 1000 < x.lo <= x.hi < (r + 1) * Q // 1000


def verify():
    clear()
    data = json.loads((here / "three_copies.json").read_text())
    for j in (-2, 0, 2):
        keys, g, e, costs = tests(j)
        weights = data[str(j)]
        assert len(weights) == 108
        peak = 0
        for a, k in enumerate(keys):
            for axis in range(3):
                for sign in (1, -1):
                    w = weights[6 * a + 2 * axis + int(sign < 0)]
                    assert all(type(x) is int for x in w)
                    assert min(w[: len(g)]) >= 0
                    charge = 0
                    res = dict.fromkeys(keys, origin)
                    res[k] = tuple(rat(-sign if i == axis else 0) for i in range(3))
                    for x, r, cost in zip(w, g + e, costs, strict=True):
                        if x:
                            charge += cost * abs(x)
                            for v, d in r.items():
                                res[v] = add(res[v], scale(d, rat(x, H)))
                    err = sum(
                        max(abs(x.lo), abs(x.hi)) for u in res.values() for x in u
                    )
                    assert 10**6 * err < Q
                    peak = max(peak, charge)
        print("Middle even index", j, "cost below", peak // H + 1)
        assert peak < 96000 * H
    print("PASS. All three odd reversals excluded at 1e-6.")


def count():
    limit = 3 * 36 * 2 * (10000000 * 32000000) ** 3
    first = None
    for k, _, _, n in stacks(145):
        size = -(-n // (512 * k))
        if size > limit and first is None:
            first = k
    assert first == 136 and size > 10000 * limit
    print("Layer ceiling", limit, "first radius", first, "below 100 ppm at 145")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    count()
