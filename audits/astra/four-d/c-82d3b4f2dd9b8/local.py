"""New LP witnesses and independent outward ball checks for the lifted patches."""

from itertools import combinations, product
from flint import arb as R, ctx, arb_mat
from scipy.optimize import linprog
from geometry import P, scale, read

ctx.prec = 160
zero = (R(0),) * 3


def add(*a):
    return tuple(map(sum, zip(*a, strict=True)))


def mul(u, h):
    return tuple(x * h for x in u)


def sub(u, v):
    return add(u, mul(v, -1))


def dot(u, v):
    return sum(a * b for a, b in zip(u, v, strict=True))


def cross(a, b):
    return tuple(a[i - 2] * b[i - 1] - a[i - 1] * b[i - 2] for i in range(3))


def det(a, b, c):
    return dot(a, cross(b, c))


def area(X, f):
    a, b, c = (X[i] for i in f)
    return cross(sub(b, a), sub(c, a))[2]


def mid(x):
    return float(R(x).mid())


def approx(v):
    return [mid(x) for x in v]


def positions(sign):
    t = R(505819933) / 10**9
    c, s = (1 - t * t) / (1 + t * t), 2 * t / (1 + t * t)
    X = {}
    for i in range(-5, 6):
        x, y, z = [R(p) / scale for p in P[(sign * i) % 8] - P[0]]
        X[i] = tuple(
            y + (R(0, "1e-7") if i else 0) for y in (c * x - s * y, sign * (s * x + c * y), z)
        )
    return X


def common(a, b, hand=1):
    c = dot(a, b)
    w = 1 / (2 * (1 + c))
    return add(mul(add(a, b), w), mul(cross(a, b), hand * ((1 - w) / (1 - c * c)).sqrt()))


def certify(X):
    origin, A, U, B, C = [X[i] for i in range(5)]
    T = common(U, X[-2])
    Rtip = common(U, X[-2], -1)
    assert T[2] < R("-.99") and Rtip[0] > R(".95") and det(U, X[-2], T) > R(".6")
    J = range(-3, 4)

    def row(D):
        return [x for i in J for x in D.get(i, zero)]

    normals = {
        i: mul(cross(sub(X[i + 1], X[i]), sub(X[i + 2], X[i])), 1 - 2 * (i % 2))
        for i in range(-5, 4)
    }
    assert all(v[2] > 0 for v in normals.values())
    rows = []
    for i in J:
        M = [normals[j] for j in range(i - 2, i + 1)]
        inv = arb_mat(M).inv()
        assert all(sum(abs(inv[j, k]) for k in range(3)) < 6 for j in range(3))
        rows.extend(row({i: n}) for n in M)
    for i, j in combinations(J, 2):
        if j - i <= 2:
            rows.append(row({i: sub(X[i], X[j]), j: sub(X[j], X[i])}))
    assert len(rows) == 32

    def dual(target, lo, owner, denom):
        # Minimize total absolute multipliers subject to a positive floor.
        E = rows + [mul(r, -1) for r in rows[21:]]
        lp = linprog(
            [1] * len(E),
            A_eq=[approx(x) for x in zip(*E)],
            b_eq=approx(target),
            bounds=[(lo, None)] * 21 + [(0, None)] * 22,
        )
        assert lp.success
        z = lp.x
        new = list(z[:21]) + list(z[21:32] - z[32:])
        new = [R(round(x * 10**11)) / 10**11 for x in new]
        for index, L in enumerate(([R(q) / denom for q in owner], new)):
            floor = R(".00019") if lo < 0.001 else R(".002")
            assert all(w >= floor - R("1e-15") for w in L[:21])
            err = sum(abs(dot(L, v) - y) for v, y in zip(zip(*rows), target, strict=True))
            assert err < (floor - R("1e-15")) / 6, (index, lo, err)
            if lo > 0.001:
                assert err < R(".0001")

    old = read("inner.py", "WEIGHTS")
    for aim, w in zip(
        [(1, 0, 45), (-1, 0, 40), (0, 1, 40), (0, -1, 40), (-1, -1, 40), (-1, 1, 40)],
        old,
        strict=True,
    ):
        x, y, z = aim
        dual(row({0: (x, y, R(z) / 1000)}), 0.0002, w, 10**10)
    o, a, b, c, t = [sub(y, U) for y in (origin, A, B, C, T)]
    for sign, w in zip((-1, 1), read("nextstar.py", "WEIGHTS"), strict=True):
        s = common(o, c, sign)
        assert dot(sub(s, b), sub(s, b)) > R(".3")
        N = cross(c, s) if sign < 0 else cross(s, o)
        dual(row({2: mul(N, -1)}), 0.002, w, 10**9)
    dual(row({2: mul(c, -1)}), 0.002, read("twostars.py", "WEIGHTS"), 10**9)
    assert dot(sub(c, t), sub(c, t)) < R(".0225")
    assert dot(a, c) < 0 and dot(B, B) < R(".3")
    n, m = cross(o, a), cross(a, b)
    for target in [add(c, mul(a, R(".38"))), add(t, mul(a, R(".5")))]:
        M = [n, m, o]
        for i in range(3):
            assert det(*(M[:i] + [target] + M[i + 1 :])) / det(*M) > R(".0004")
    for x, y in product(["-.045", ".04"], ["-.04", ".04"]):
        d = (R(x), R(y), 1)
        assert dot(o, d) > R(".49")
        assert dot(sub(A, mul(U, R(".5"))), d) > R(".68")
        assert dot(cross(U, A), d) > R("-.068")
        V, H = X[-2], X[-1]
        assert det(U, Rtip, d) < R("-.4") and det(Rtip, V, d) < R("-.4")
        assert det(U, T, d) - det(A, U, d) > R(".017") and det(T, V, d) - det(V, H, d) > R(".017")
    # Interval Cramer test for all W in the convex hull of eight box vertices.
    col = [X[j] for j in (3, 4, 5)]
    D = det(*col)
    assert D > 0
    for x, y, z in product(["-1", "-.44"], ["-1", "1"], ["-.7", "-.3"]):
        w = tuple(map(R, (x, y, z)))
        frac = [det(*(col[:i] + [w] + col[i + 1 :])) / D for i in range(3)]
        assert all(v > 0 for v in frac) and sum(frac) > 1
    print(
        "11 occurrences, 7 nonsingular comparison blocks, 9 pinned and 9 new dual rows, 6 cone coefficients and 8 piercing corners pass"
    )


if __name__ == "__main__":
    for sign in [1, -1]:
        print("orientation", sign)
        certify(positions(sign))
