"""A local attachment is obstructed early and possible late in the motion."""

import gzip, json
from collections import Counter
from fractions import Fraction
from itertools import product
from fans import (
    orientation,
    D,
    circle,
    third_balls,
    cover,
    here,
    length,
    shape,
    triangles,
)
from carry import R, speed, sample, bound, evaluate, sub
from clearance import separated


def gate(paths, index, Y, change):
    c = [paths[0][index[i]] for i in range(617)]
    assert D % R == 0 and len(paths) == 9
    drift = [
        max(
            bound(
                [
                    [x - y for x, y in zip(a, b, strict=True)]
                    for a, b in zip(row[index[i]], p, strict=True)
                ]
            )
            for row in paths
        )
        + R // 10**6
        for i, p in enumerate(c)
    ]
    speeds = [speed(p) for p in c]

    def balls(k, m, pad=0):
        h = sample(k, m)
        den = m ** (len(h) - 1)
        return {
            i: (
                tuple(x * (D // R) // den for x in evaluate(p, h)),
                (drift[i] + (speeds[i] + m - 1) // m) * (D // R) + 2 + pad,
            )
            for i, p in enumerate(c)
        }

    doc = json.loads(gzip.decompress((here / "gate297.json.gz").read_bytes()))
    for pad, n in [(500, 1), (300, 2), (100, 4)]:
        stats = Counter()
        used = set()
        left = Fraction(-1)
        for k, m, tree in doc[str(pad)]:
            assert m > 0 and Fraction(k - 1, m) == left
            left = Fraction(k + 1, m)
            used.update(cover(297, balls(k, m, D * pad // 10**6), tree, stats))
        assert left == Fraction(n, 8) - 1
        print(
            "Blocked through",
            left,
            "displacement in millionths",
            pad,
            len(used),
            dict(stats),
            flush=True,
        )
    from collar import B

    for mark, amount in enumerate([750, 10]):
        fixed = {
            i: (tuple(x * D // B for x in Y[mark][index[i]]), amount * D // 10**6 + 3)
            for i in range(617)
        }
        support = cover(297, fixed, doc["AB"[mark]], Counter())
        assert len(support) == 23
    a, b, j, l, r, u, v = shape(297)
    assert all(index[i] not in change for i in [297, l, r, u, v])
    assert (a, b, j, l, r, u, v) == (788, 789, 1280, 484, 485, 109, 181)
    labels = set(range(617)) | {a, b, j}
    old = [f for f in triangles if max(f) < 617]
    fresh = [f for f in triangles if max(f) >= 617 and set(f) <= labels]
    assert len(fresh) == 4 and len(old) == 847
    from fans import links

    assert links[297] <= labels

    def check(k, m, flip=False):
        X = balls(k, m)
        attach(X)
        if flip:
            # The only two faces at the boundary vertex R495 use these three neighbors.
            o, a1, b1 = (X[i] for i in (185, 303, 496))
            assert orientation(o, a1, b1, X[495]) == 1
            options = third_balls(o, [a1], [b1])
            X[495] = options[1]
            assert orientation(o, a1, b1, X[495]) == -1
        goal = D // 500

        def box(t, d):
            return (
                min(X[i][0][d] - X[i][1] for i in t),
                max(X[i][0][d] + X[i][1] for i in t),
            )

        def apart(g, h, d):
            s, t = box(g, d)
            w, z = box(h, d)
            return t + goal < w or z + goal < s

        for kf, g in enumerate(fresh):
            for h in old + fresh[:kf]:
                if any(apart(g, h, d) for d in range(3)):
                    continue
                common = set(g) & set(h)
                for mask in product((0, 1), repeat=len(common)):
                    which = dict(zip(common, mask))
                    G = [X[i] for i in g if not which.get(i, 0)]
                    H = [X[i] for i in h if which.get(i, 1)]
                    if not separated(
                        [p for p, r in G],
                        [p for p, r in H],
                        goal + max(r for p, r in G) + max(r for p, r in H),
                    ):
                        assert m < 3072, (g, h, k, m, X[j][1] / D)
                        return check(2 * k - 1, 2 * m, flip) + check(
                            2 * k + 1, 2 * m, flip
                        )
        return [m]

    assert any({297, 1280} <= set(t) for t in fresh)
    assert any(set(t) == {185, 303, 495} for t in old)
    transition(paths, index)
    sizes = check(2, 3)
    print(
        "R297 with just five inner rings from C through D, clearance above 0.002",
        len(sizes),
        max(sizes),
    )

    assert links[495] & labels == {185, 303, 496}
    fresh += [t for t in old if 495 in t]
    old = [t for t in old if 495 not in t]
    assert len(fresh) == 6
    sizes = sum([check(k, 16, True) for k in range(-15, 16, 2)], [])
    print("One reflection at R495, all nine paths, all times", len(sizes), max(sizes))


def attach(X):
    a, b, j, l, r, u, v = shape(297)

    def turn(t):
        d = 10**10
        return d * d + t * t, d * d - t * t, 2 * t * d

    X[a] = circle(X[297], X[l], X[u])(turn(19250146753))[0]
    X[b] = circle(X[297], X[r], X[v])(turn(30540702787))[0]
    p, q = [sub(X[t][0], X[297][0]) for t in (a, b)]
    e, f = [X[t][1] + X[297][1] for t in (a, b)]
    assert length(sub(p, q)) + e + f < 17 * D // 10
    X[j] = third_balls(X[297], [X[a]], [X[b]])[0]


def transition(paths, index):
    # Bound the sign of the five minors separately on each path. A box
    # where the third one is unresolved must be inside the stated window.
    for path in paths:

        def spoke(k, m):
            h = sample(k, m)
            den = m ** (len(h) - 1)
            X = {}
            for i in [109, 181, 297, 484, 485, 185, 303, 495]:
                p = path[index[i]]
                X[i] = (
                    tuple(x * (D // R) // den for x in evaluate(p, h)),
                    (6 * 10**10 + (speed(p) + m - 1) // m) * (D // R) + 2,
                )
            attach(X)
            w = [X[i] for i in (297, 1280, 185, 303, 495)]
            try:
                other = [
                    (-1) ** i
                    * (1 if i < 2 else -1)
                    * orientation(*(w[:i] + w[i + 1 :]))
                    for i in (0, 1, 3, 4)
                ]
            except AssertionError:
                other = None
            if other:
                assert other == [1] * 4
                lo = Fraction(m + k - 1, 2 * m)
                hi = Fraction(m + k + 1, 2 * m)
                # Time is (1+s)/2. This check includes both window endpoints.
                left = lo <= Fraction(591, 1000)
                right = hi >= Fraction(592, 1000)
                if not (left or right):
                    return 1
                try:
                    sign = -orientation(w[0], w[1], w[3], w[4])
                except AssertionError:
                    sign = 0
                if sign and (not left or sign == 1) and (not right or sign == -1):
                    return 1
            assert m < 2**19, (k, m)
            return spoke(2 * k - 1, 2 * m) + spoke(2 * k + 1, 2 * m)

        print("R297 contact between 59.1% and 59.2%, intervals", spoke(0, 1))
