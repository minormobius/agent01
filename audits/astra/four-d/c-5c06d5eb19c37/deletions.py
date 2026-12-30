"""Rebuild the eight charts. Certify rounded inverse and separator proposals in Arb."""

from itertools import combinations, product
from collections import Counter
import numpy as np
from scipy.optimize import linprog
from flint import arb_mat
from local import R, add, sub, mul, dot, cross, common, approx, mid
from geometry import read
from exclusion import points

names = "UOA UAB UBC BDC UCS USZ UZP UPO".split()
keys = "UOABCDSZP"
turns = read("eight_open.py", "ROTATIONS")
trials = read("eight_open.py", "VELOCITIES")
unit = R("1e-6")


def old():
    X = read("fourchain.py", "POINTS")
    t = R(505819933) / 10**9
    co, si = (1 - t * t) / (1 + t * t), 2 * t / (1 + t * t)
    Y = {"U": (R(0),) * 3}
    for k, i, row in zip("OABCD", (0, 1, 3, 4, 5), points, strict=True):
        x, y, z = [R(d) / 10**15 for d in sub(X[i], X[2])]
        Y[k] = tuple(v + R(0, "8e-9") for v in (co * x - si * y, si * x + co * y, z))
        assert all(abs(v - R(w) / 10**6) < R(".0003") for v, w in zip(Y[k], row, strict=True))
    return Y


def rotate(axis, x, t):
    # Rodrigues in a perpendicular basis
    t = R(t)
    foot = mul(axis, R(1) / 2)
    return add(
        foot, mul(sub(x, foot), (1 - t * t) / (1 + t * t)), mul(cross(axis, x), 2 * t / (1 + t * t))
    )


def ray(x, q, sign):
    e = mul((R(-1000), R(-q), R(0)), 1 / R(1000000 + q * q).sqrt())
    h, v = dot(e, x), x[2]
    norm = h * h + v * v
    assert norm > R(".25")
    perp = sign * (norm - R(".25")).sqrt()
    a, b = (h / 2 + perp * v) / norm, (v / 2 - perp * h) / norm
    assert a > 0
    return add(mul(e, a), (0, 0, b))


def chart(n):
    X = old()
    if n < 4:
        t, u, sgn = turns[n]
        X["S"] = rotate(X["C"], X["B"], t)
        X["P"] = rotate(X["O"], X["A"], u)
        X["Z"] = common(X["S"], X["P"], sgn)
    else:
        k = n - 4
        chain = "CSZPO"
        for i in list(range(k)) + list(range(2, k - 1, -1)):
            tail = chain[i if i < k else i + 2]
            X[chain[i + 1]] = ray(
                X[tail], (625, 661, 698)[i], 1 if (5, 4, 5, 1)[k] >> i & 1 else -1
            )
    faces = [s if n != 2 or s != "BDC" else "CDB" for i, s in enumerate(names) if i != n]
    edges = sorted({p for s in faces for p in combinations(sorted(s), 2)})
    assert len(faces) == 7
    for a, b in edges:
        d = sub(X[a], X[b])
        assert dot(d, d).contains(1)
    return X, faces, edges


def rounded(x):
    return R(round(float(x) * 10**11)) / 10**11


def norminf(m):
    return max(
        sum(abs(m[i, j]).upper() for j in range(m.ncols())).upper() for i in range(m.nrows())
    )


def velocity(X, E, n):
    if n >= 3:
        v = mul((-865882, -357070, 350357), unit) if n == 3 else (0, 0, 1)
        return dict.fromkeys(keys, v)
    rows = [[t * ((a == k) - (b == k)) for k in keys for t in sub(X[a], X[b])] for a, b in E]
    assert len(rows) == (15, 15, 16)[n]
    M = arb_mat(rows)
    proposal = np.linalg.pinv(np.array([approx(w) for w in rows]))
    L = arb_mat([list(map(rounded, r)) for r in proposal])
    eye = arb_mat(np.eye(len(rows), dtype=int).tolist())
    err = norminf(M * L - eye)
    assert err < R("0.001")
    cap = norminf(L) / (1 - err)
    v = arb_mat([[R(t) / 10**6] for point in trials[n] for t in point])
    drift = cap * norminf(M * v)
    print(
        names[n],
        len(rows),
        "rows, inverse norm <",
        int(mid(cap)) + 1,
        "trial correction <",
        int(mid(drift) * 10**7) + 1,
        "x 1e-7",
    )
    assert cap < int(mid(cap)) + 1 and drift < (int(mid(drift) * 10**7) + 1) * R("1e-7")
    assert drift < 9 * unit
    return {k: tuple(v[i * 3 + j, 0] + R(0, "9e-6") for j in range(3)) for i, k in enumerate(keys)}


def separator(vecs):
    # Seek a single strict supporting plane for the full list of vectors.
    A = np.array([approx(x) + [1] for x in vecs])
    opt = linprog([0, 0, 0, -1], A_ub=A, b_ub=np.zeros(len(A)), bounds=[(-1, 1)] * 3 + [(0, None)])
    assert opt.success
    w = tuple(rounded(-x) for x in opt.x[:3])
    assert all(dot(w, v) > unit for v in vecs)


def check(n):
    X, faces, E = chart(n)
    V = velocity(X, E, n)
    for f in faces:
        a, b, c = [X[i] for i in f]
        normal = cross(sub(b, a), sub(c, a))
        assert all(dot(normal, V[i]) > unit for i in f)
    tally = Counter()
    for f, g in combinations(faces, 2):
        both = set(f) & set(g)
        tally[len(both)] += 1
        if not both:
            separator([sub(X[i], X[j]) for i, j in product(f, g)])
        elif len(both) == 1:
            (u,) = both
            signed = [sub(X[i], X[u]) for i in f if i != u] + [sub(X[u], X[i]) for i in g if i != u]
            separator([cross(V[u], v) for v in signed])
        else:
            i, j = sorted(both)
            assert (i + j in f + f) == (j + i in g + g)
    assert sum(tally.values()) == 21
    print(
        "omit",
        names[n],
        "21 positive corner products, separated pairs by shared vertices",
        *(tally[i] for i in range(3)),
    )
    return tally


if __name__ == "__main__":
    total = sum((check(n) for n in range(8)), Counter())
    print("total by 0, 1, 2 shared vertices", *(total[i] for i in range(3)))
