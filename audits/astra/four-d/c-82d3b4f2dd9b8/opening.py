"""Search afresh for all split-feature separators in each of the two slit openings and three deletions."""

from itertools import product, combinations
from scipy.optimize import linprog
from geometry import cycle
from local import R, dot, cross, mul, add, sub, area, positions, approx, common, zero


def spoke(x, slope, sgn):
    u = R(slope)
    h = mul((-1, -u, 0), 1 / (1 + u * u).sqrt())
    a, b = dot(x, h), x[2]
    D = a * a + b * b
    assert D > R(".25")
    q = sgn * (D - R(".25")).sqrt()
    return add(mul(h, (a / 2 + q * b) / D), (0, 0, (b / 2 - q * a) / D))


def separate(rows, equal):
    M = [[-x for x in approx(v)] + [1.0] for v in rows]
    H = [approx(v) + [0.0] for v in equal]
    lp = linprog(
        [0, 0, 0, -1],
        M,
        [0] * len(M),
        A_eq=H or None,
        b_eq=[0] * len(H) if H else None,
        bounds=[(-1, 1)] * 3 + [(0, None)],
    )
    assert lp.success
    v = tuple(R(round(x * 10**7)) / 10**7 for x in lp.x[:3])
    if len(equal) == 1:
        a = equal[0]
        v = sub(v, mul(a, dot(a, v) / dot(a, a)))
    if len(equal) == 2:
        n = cross(*equal)
        v = n if dot(v, n) > 0 else mul(n, -1)
    assert all(dot(v, r) > R("1e-6") for r in rows)


def check(X, first, omit):
    Y = [X[i if i <= 4 else i - 8] for i in range(8)]
    U, B, C, V = Y[2], Y[3], Y[4], Y[6]
    T = common(U, V)
    Y.append(T)
    ids = list(range(8)) + [1 if first else 8, 2, 8]
    p = cross(U, Y[ids[8]])
    w = p if first else mul(p, -1)
    q = mul(cross(V, T), -dot(T, w) / dot(U, cross(V, T))) if first else zero
    vel = [zero] * 8 + [p, w, q]
    base = cycle + [(0, 2, 8), (0, 8, 6)]
    actual = cycle + [(0, 2, 8), (0, 8, 9), (0, 9, 10), (0, 10, 6)]
    if omit is not None:
        keep = [t for j, t in enumerate([(2, 4, 11), (2, 11, 12), (2, 12, 8)]) if j != omit]
        actual = actual + keep
        if omit == 2:
            ids.extend([3, 4])
            vel.extend([cross(sub(C, U), sub(B, U))] * 2)
        else:
            z = spoke(sub(T, U), ".623", -1)
            s = spoke(z, ".603", 1) if omit == 0 else spoke(sub(C, U), ".603", -1)
            Y.extend([add(U, s), add(U, z)])
            ids.extend([9, 10])
            base += [tuple(ids[i] for i in t) for t in keep]
    assert all(area(Y, f) > R(".005") for f in base)
    for f, g in combinations(base, 2):
        shared = set(f) & set(g)
        assert any(
            shared <= {a, b} and all(area(Y, (a, b, k)) < R("-.005") for k in set(right) - shared)
            for left, right in [(f, g), (g, f)]
            for a, b in zip(left, left[1:] + left[:1])
        )
    # Include the previous split pairs again for the deletion cases.
    counts = [0] * 3
    for f, g in combinations(actual, 2):
        feature = sorted({ids[i] for i in f} & {ids[j] for j in g})
        if len(feature) == len(set(f) & set(g)):
            continue
        equal = [sub(Y[v], Y[feature[0]]) for v in feature[1:]]
        rows = []
        for i, j in product(f, g):
            if i == j:
                continue
            if ids[i] == ids[j]:
                rows.append(sub(vel[i], vel[j]))
            elif ids[i] not in feature or ids[j] not in feature:
                rows.append(sub(Y[ids[i]], Y[ids[j]]))
        separate(rows, equal)
        counts[len(feature) - 1] += 1
    target = 12 if first else 11 + (0 if omit is None else [5, 5, 12][omit])
    assert sum(counts) == target
    print(
        "UP" if first else "PW",
        "omit",
        omit,
        "reduced faces",
        len(base),
        "all split pairs by feature",
        counts,
    )


for sign in (1, -1):
    print("orientation", sign)
    X = positions(sign)
    check(X, True, None)
    for omit in (None, 0, 1, 2):
        check(X, False, omit)
