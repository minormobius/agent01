"""Two vanishing transfer weights at a debtor. Integer interval replay."""

import json

from check import Q, add, cross, dot, here, norm2, one, rat, scale, sub
from thin_tips import (
    T,
    absval,
    cycle,
    flex,
    h,
    half,
    low,
    motion,
    parents,
    pi,
    positions,
    reciprocal,
    row,
    signed,
    solve_at,
    test_pairs,
    triples,
    zero,
)

still = (3, 6)


def stationary(p, seed):
    guess = list(map(triples, seed))
    u = scale(cross(p[6], p[3]), h.inv())
    omega = guess[1][1] - u[1]
    x, y, _ = u
    r = sub(p[1], p[3])
    b = (x, y + omega, -(x * r[0] + (y + omega) * r[1]) * reciprocal(r[2]))
    c = (x - h * omega, y + omega * half, guess[2][2])
    v = [u, b, c] + [None] * 21
    v[3] = v[6] = (zero, zero, zero)
    assert parents[3] == [0, 1] and parents[6] == [0, 3, 5] and parents[5] == [0, 2]
    for i in range(4, 24):
        if i != 6:
            old = [0, 2, 6] if i == 5 else parents[i]
            v[i] = solve_at(p, v, i, old, guess[i])
    for i, prev in enumerate(parents):
        for j in prev:
            a = dot(sub(p[i], p[j]), sub(v[i], v[j]))
            assert -(10**60) < a.lo <= 0 <= a.hi < 10**60
    return v


def limit(v):
    # v contains the first nonzero coefficient at each vertex.
    def mixed(i, j, r, theta):
        if (i in still) == (j in still):
            return None
        k = i if i in still else j
        t = dot(r, v[k]) * norm2(v[k]).root().inv()
        a = absval(t)
        assert a.lo > 0
        s = rat(1 if i in still else -1)
        p = one + s * rat(1, 10000) * (rat(9013) + rat(4089) * a - rat(4292) * a * a)
        q = rat(1 if t.lo > 0 else -1, 10000) * (
            rat(1648) * a + rat(520) * a * a * a - rat(11094) * a * a * pi.inv()
        )
        val = p + theta * q
        return val, val if i in still else zero

    return mixed


def report(label, bal, pooled):
    def digits(x):
        t = x.lo * 10**6 // Q
        assert x.hi * 10**6 < (t + 1) * Q
        return t

    print(label, "in millionths, conservative, uncapped, saturated, upper")
    for i in [0, 3, 5, 6]:
        b, r, s = bal[i]
        print(i, [digits(x) for x in (b, r, s, r + s - b)])
    b, r, s = bal[0]
    assert 1000 * (r + s - b).hi < -196 * Q
    assert min(x[0].lo for x in bal[3:]) > 0
    assert 43 * Q < 100 * pooled.lo <= 100 * pooled.hi < 44 * Q
    assert digits(pooled) == {"limit": 436167, "finite": 437324}[label]
    print("combined", digits(pooled))


def checked_pair(data):
    p = positions(data)
    u = stationary(p, data["rates"])
    z = flex(p, data["vertical"], True)
    motion(p, z)
    test_pairs(p, z)
    assert all(t.lo == t.hi == 0 for y in z[:3] for t in y[:2])

    def directions(v):
        # Positive rescaling on the two slow columns is harmless for signs.
        return [z[j] if j in still else y for j, y in enumerate(v)]

    d = directions(u)
    for tri in T:
        a, b, c = (p[j] for j in tri)
        n = cross(sub(b, a), sub(c, a))
        assert all(dot(n, d[j]).lo > 0 for j in tri)
    test_pairs(p, d)
    assert sorted(cycle(0)) == [1, 2, 3, 5, 6]
    bal = [row(p, d, i, mixed=limit(d)) for i in range(9)]
    g = norm2(u[5]).root() * norm2(u[0]).root().inv()
    assert 873 * Q < 1000 * g.lo <= 1000 * g.hi < 875 * Q
    pooled = bal[0][0] + half * low(one, g).root().root() * bal[5][0]
    report("limit", bal, pooled)
    w = [add(x, scale(y, rat(1, 10**16))) for x, y in zip(u, z)]
    motion(p, w)
    test_pairs(p, directions(w))
    assert all(norm2(w[j]).hi * 10**30 < norm2(w[0]).lo for j in still)
    bal, combined = signed(p, w)
    report("finite", bal, combined[0])
    assert min(x.lo for x in combined) > 0
    return p, w, z, bal, combined


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    checked_pair(json.loads((here / "two_still.json").read_text()))
