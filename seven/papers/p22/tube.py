"""Adaptive separating projections for the nine rim paths."""

from functools import lru_cache
from itertools import product

from clearance import separated

from carry import R, bound, evaluate, sample, speed


def check_tubes(
    paths, tri, *, radius_limit=R // 1000, individual=False, compatible=None
):
    """Check every coexisting face pair. The caller proves any exclusions.

    If requested, refine close pairs separately on each of the nine paths
    to avoid paying for inter-path spread near a narrow clearance.
    """
    C = paths[0]
    # All radii below are in units of 1/R.
    speed0 = [speed(p) for p in C]
    extra = [
        max(
            bound([[x - y for x, y in zip(a, b, strict=True)] for a, b in zip(q[i], p)])
            for q in paths
        )
        + 2 * 10**13
        + 2
        for i, p in enumerate(C)
    ]
    # Diagnostic cap only. Every separation test uses the full radii above.
    assert max(extra) < radius_limit

    @lru_cache(None)
    def basis(k, m):
        return sample(k, m)

    @lru_cache(None)
    def point(i, k, m):
        return tuple(x // m ** (len(C[i][0]) - 1) for x in evaluate(C[i], basis(k, m)))

    depth = tests = 0
    gap = R // 500

    @lru_cache(None)
    def velocity(j, i):
        return speed(paths[j][i])

    def single(j, a, b, k, m):
        nonlocal depth, tests
        depth = max(depth, m)
        tests += 1

        def points(s):
            return [
                tuple(
                    x // m ** (len(C[i][0]) - 1)
                    for x in evaluate(paths[j][i], basis(k, m))
                )
                for i in s
            ]

        def margin(s):
            return 2 * 10**13 + 2 + max((velocity(j, i) + m - 1) // m for i in s)

        if separated(points(a), points(b), gap + margin(a) + margin(b)):
            return
        assert m < 8192, (j, a, b, k, m)
        single(j, a, b, 2 * k - 1, 2 * m)
        single(j, a, b, 2 * k + 1, 2 * m)

    def prove(a, b, k, m):
        nonlocal depth, tests
        depth = max(depth, m)
        tests += 1

        def margin(s):
            return max(extra[i] + (speed0[i] + m - 1) // m for i in s)

        if separated(
            [point(i, k, m) for i in a],
            [point(i, k, m) for i in b],
            gap + margin(a) + margin(b),
        ):
            return
        if individual and m >= 128:
            for j in range(len(paths)):
                single(j, a, b, k, m)
            return
        assert m < 4096, (a, b, k, m)
        prove(a, b, 2 * k - 1, 2 * m)
        prove(a, b, 2 * k + 1, 2 * m)

    def box(f, d):
        lo, hi = [], []
        for i in f:
            p = C[i][d]
            r = sum(map(abs, p[1:])) + extra[i]
            lo.append(p[0] - r)
            hi.append(p[0] + r)
        return min(lo), max(hi)

    boxes = []
    for j, f in enumerate(tri):
        ranges = [box(f, d) for d in range(3)]
        for h, w in enumerate(boxes):
            if any(b + gap < c or d + gap < a for (a, b), (c, d) in zip(ranges, w)):
                continue
            if compatible is not None and not compatible(h, j):
                continue
            g = tri[h]
            common = sorted(set(f) & set(g))
            assert len(common) <= 2
            for values in product((0, 1), repeat=len(common)):
                pick = dict(zip(common, values))
                prove(
                    [i for i in f if not pick.get(i, 0)],
                    [i for i in g if pick.get(i, 1)],
                    0,
                    1,
                )
        boxes.append(ranges)
    print("Gap above 0.002, adaptive tests", tests, "maximum dyadic denominator", depth)
