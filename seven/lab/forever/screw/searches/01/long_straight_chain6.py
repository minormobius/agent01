"""Two bi-infinite strips in which every path center has just six long chords."""

from collections import Counter
from long_straight_six import rat, choose, test_star, dot, sub, cross, norm2, Q
from check import add, scale

zero = (rat(0),) * 3
cases = [
    ([(0, 0, 1), (0, 1, 0), (0, 0, 1), (1, 0, 1)], 0, 3),
    ([(1, 0, -1), (0, 1, 0), (1, 0, -1), (0, 1, -1)], 1, 5),
]


def make(guides):
    p = [(rat(1), rat(0), rat(0)), (rat(1, 2), rat(3, 4).root(), rat(0))]
    for g in guides:
        p.append(choose([zero, p[-1]], g, 1))
    p.append(choose([zero, p[-1], p[0]], 1, 1))
    return p


def axis(p, i):
    return sub(add(p[(i - 1) % 7], p[(i + 1) % 7]), p[i])


def halfturn(p, i, points):
    n = axis(p, i)
    h = rat(2) * norm2(n).inv()
    return [add(sub(p[i], x), scale(n, h * dot(n, x))) for x in points]


def remote(p, i, j, k):
    q = p + [zero]
    for step in reversed(range(k)):
        q = halfturn(p, (i, j)[step % 2], q)
    return q


def gap(a, b, n):
    u = [dot(x, n) for x in a]
    v = [dot(x, n) for x in b]
    return min(x.lo for x in u) > max(y.hi for y in v) or min(y.lo for y in v) > max(
        x.hi for x in u
    )


def separate(A, B):
    shared = set(A) & set(B)
    if len(shared) == 3:
        return "same"
    if len(shared) == 2:
        # Two distinct unit equilateral apexes above one edge.
        (a,) = set(A) - shared
        (b,) = set(B) - shared
        assert norm2(sub(A[a], B[b])).lo > 0
        return "edge"
    if shared:
        (key,) = shared
        a, b = [sub(x, A[key]) for i, x in A.items() if i != key]
        d, e = [sub(x, A[key]) for i, x in B.items() if i != key]
        v = [
            dot(b, cross(d, e)),
            -dot(a, cross(d, e)),
            -dot(e, cross(a, b)),
            dot(d, cross(a, b)),
        ]
        if any(x.lo > 0 for x in v) and any(x.hi < 0 for x in v):
            return "vertex"
        raise AssertionError((list(A), list(B), "vertex"))
    a, b = list(A.values()), list(B.values())
    u = [sub(x, a[i - 1]) for i, x in enumerate(a)]
    v = [sub(x, b[i - 1]) for i, x in enumerate(b)]
    n = cross(u[0], u[1])
    m = cross(v[0], v[1])
    for w in (
        [n, m]
        + [cross(x, y) for x in u for y in v]
        + [cross(n, x) for x in u]
        + [cross(m, y) for y in v]
    ):
        if gap(a, b, w):
            return "apart"
    raise AssertionError((list(A), list(B), "overlap"))


def faces(p, lab):
    return [{lab[t]: p[t] for t in (7, i, (i + 1) % 7)} for i in range(7)]


def side(p, i, j):
    n = cross(axis(p, i), axis(p, j))
    n = scale(n, norm2(n).root().inv())
    if dot(n, sub(p[i], p[j])).hi < 0:
        n = sub(zero, n)
    rise = dot(n, sub(p[i], p[j]))
    half = dot(n, p[i])
    assert rise.lo > 0
    limit = next(m for m in range(1, 30) if m * rise.lo + min(half.lo, 0) > 2 * Q)
    stats = Counter()
    src = faces(p + [zero], list(range(8)))
    print(
        i,
        j,
        "rise",
        rise.lo / Q,
        "first step",
        half.lo / Q,
        "check through",
        2 * limit - 1,
    )
    for k in range(1, 2 * limit):
        q = remote(p, i, j, k)
        lab = list(range(8, 16))
        if k == 1:
            lab[7], lab[i] = i, 7
            for h in (-1, 1):
                lab[(i + h) % 7] = (i - h) % 7
        elif k == 2:
            lab[j] = i
        for t, label in enumerate(lab):
            if label < 8:
                assert norm2(sub(q[t], (p + [zero])[label])).hi < 10**30
        for a in src:
            for b in faces(q, lab):
                stats[separate(a, b)] += 1
    assert limit == 3 and stats == {"same": 2, "edge": 6, "vertex": 22, "apart": 215}
    print(stats)


def run():
    for guides, i, j in cases:
        p = make(guides)
        c = test_star(p)
        print(c)
        assert len(c) == 6 and (i - j) % 7 in (3, 4)
        y = {k for k in range(7) if tuple(sorted((k, (k + 2) % 7))) in c}
        assert y == ({0, 3} if i == 0 else {5, 6})
        side(p, i, j)
        side(p, j, i)


if __name__ == "__main__":
    run()
