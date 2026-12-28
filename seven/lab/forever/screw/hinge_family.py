"""Cover a closed angle rectangle by integer intervals. See hinge_family.md."""

import json
from itertools import combinations
from math import isqrt

from check import I, Q, add, cross, dot, here, norm2, one, rat, scale, sub
from contact import CAPS, T, ex, flip_y, origin, solve, turn, zero
from contact_lock import rows
from hinges import H, span
from stack import stacks

U = Q // 10**6


def apex(a, b, c, sign):
    """Unit distances to a,b,c, given |b-a|=|c-a|=1."""
    u, v = sub(b, a), sub(c, a)
    q = dot(u, v)
    w = (rat(2) * (one + q + q) * (one - q).inv()).root()
    return add(
        a,
        scale(
            add(add(u, v), scale(cross(u, v), rat(sign) * w)),
            (rat(2) * (one + q)).inv(),
        ),
    )


def template(A, B):
    h = rat(3, 4).root()
    c, s = turn(A)
    d, t = turn(B)
    a = (-h * c, rat(1, 2), h * s)
    w = apex(origin, ex, a, 1)
    z = (-h * (c + d), zero, h * (s + t))
    e = apex(a, w, z, -1)
    Y = [origin, a, flip_y(a), w, flip_y(w), z, ex, e, flip_y(e)]
    for i in (1, 2, 5, 7, 8):
        x, y, z = Y[i]
        Y.append((one - x, y, z))
    cap = apex(Y[3], Y[7], Y[12], 1)
    Y.extend([cap, flip_y(cap)])
    return Y


def rates(Y, alpha, beta):
    """Differentiate the distances for the three dependent points."""

    def velocity(i, parents):
        edges = [sub(Y[i], Y[a]) for a in parents]
        d[i] = solve(edges, [dot(e, d[a]) for e, a in zip(edges, parents, strict=True)])

    def turn_y(x):
        return x[2], zero, -x[0]

    d = [origin] * 16
    d[1] = scale(turn_y(Y[1]), alpha)
    d[2] = flip_y(d[1])
    d[5] = add(d[1], scale(turn_y(sub(Y[5], Y[1])), beta))
    velocity(3, (0, 6, 1))
    d[4] = flip_y(d[3])
    velocity(7, (1, 3, 5))
    d[8] = flip_y(d[7])
    for i, j in enumerate((1, 2, 5, 7, 8), 9):
        x, y, z = d[j]
        d[i] = (-x, y, z)
    velocity(14, (3, 7, 12))
    d[15] = flip_y(d[14])
    return d


def enclose(a, b):
    da, db = 100 * U, 1000 * U
    A = I(a * U - da, a * U + da)
    B = I(b * U - db, b * U + db)
    Y = template(A, B)
    center = template(rat(a, 10**6), rat(b, 10**6))
    for _ in range(2):
        x = rates(Y, rat(2) * (one + A * A).inv(), zero)
        y = rates(Y, zero, rat(2) * (one + B * B).inv())
        Y = [
            add(p, add(scale(u, I(-da, da)), scale(v, I(-db, db))))
            for p, u, v in zip(center, x, y, strict=True)
        ]
    x = rates(Y, rat(2) * (one + A * A).inv(), zero)
    y = rates(Y, zero, rat(2) * (one + B * B).inv())
    assert all(norm2(v).hi < 144 * Q for v in x)
    assert all(norm2(v).hi < Q for v in y)
    mid = scale(ex, rat(1, 2))
    assert all(norm2(sub(v, mid)).hi < 4 * Q for v in Y)
    return Y


def combinations_for_box(Y, weights):
    labels, ge, eq = rows(Y)
    eq = [r for r in eq if span(r) != 8]
    assert len(ge) == 76 and len(eq) == 49 and len(labels) == 22
    idx = {v: i for i, v in enumerate(labels)}
    costs = [12] * len(ge) + [9 if span(r) == 4 else 4 for r in eq]
    # Unscaled integer multipliers. All residuals have denominator H*Q.
    entries = [
        [(3 * idx[k] + j, a.lo, a.hi) for k, t in r.items() for j, a in enumerate(t)]
        for r in ge + eq
    ]
    losses = []
    for i, terms in enumerate(weights):
        lo = [0] * 66
        hi = [0] * 66
        lo[i // 2] = hi[i // 2] = (1 if i % 2 else -1) * H * Q
        for k, c in terms:
            for j, a, b in entries[k]:
                lo[j] += c * (a if c >= 0 else b)
                hi[j] += c * (b if c >= 0 else a)
        # Sum the Euclidean lengths of the residual blocks, rounded up.
        error = 0
        for k in range(0, 66, 3):
            error += 1 + isqrt(
                sum(max(lo[j] ** 2, hi[j] ** 2) for j in range(k, k + 3))
            )
        charge = sum(abs(c) * costs[k] for k, c in terms)
        losses.append(error + charge * (Q // 10000))
    for j in range(0, 132, 6):
        squared = sum(max(losses[i : i + 2]) ** 2 for i in range(j, j + 6, 2))
        assert squared * 1000**2 < (936 * Q * H) ** 2


def verify():
    assert Q % 10**6 == 0
    weights = json.loads((here / "hinges.json").read_text())
    assert len(weights) == 132
    for row in weights:
        assert len(row) == 125 and all(type(c) is int for c in row)
        assert min(row[:76]) >= 0
    sparse = [[(i, c) for i, c in enumerate(row) if c] for row in weights]
    count = 0
    for a in range(524100, 526000, 200):
        for b in range(1041000, 1060000, 2000):
            Y = enclose(a, b)
            for f, g in combinations(T + CAPS, 2):
                if len(set(f) & set(g)) == 2:
                    (i,) = set(f) - set(g)
                    (j,) = set(g) - set(f)
                    assert norm2(sub(Y[i], Y[j])).lo * 16 > 9 * Q
            combinations_for_box(Y, sparse)
            count += 1
    assert count == 100
    print("100 closed boxes, 13200 signed tests. Opposite tips > 3/4.")
    print("All contractions < 0.936. PASS at eta = 1/10000")


def count_layers():
    cap = 50 * 2 * 1000**2 * (70000 * 320000) ** 3
    print(f"Mixed family cap {cap:,}")
    limits = {119: 6500, 120: 2600, 125: 24}
    for k, _, _, total in stacks(125):
        if k not in limits:
            continue
        thin = -(-total // (512 * k))
        assert cap * 10000 < limits[k] * thin
        print(f"Radius {k} needs at least {thin:,} layers in some thin stack")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    count_layers()
