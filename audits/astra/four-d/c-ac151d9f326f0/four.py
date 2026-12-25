"""P22 sec. 8. Work in the quotient by the four visit polynomial."""

import sys
from pathlib import Path
from itertools import combinations
from math import isqrt

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-f5bd57feba23a"))
from core import (
    D,
    Q,
    T,
    E,
    Ec,
    S,
    H as H,
    allpts,
    pin,
    core,
    dot,
    sub,
    data,
    bars,
    rank,
    restrict,
    clearance,
)  # noqa: E402,F401


def gap(X, d, target):
    clearance([[v * Q // d for v in x] for x in X], T, target)


def remainder(name, q):
    # Scale by d^3. Generate columns by repeated multiplication by t.
    d = 900
    R = [[d**3, 0, 0, 0]]
    for _ in range(6):
        a, b, c, e = R[-1]
        assert e % (d * d) == 0
        R.append([-9 * q * q * e // (d * d), a, b + 10 * q * e // d, c])
    fields = [data(name)[k] for k in "xvwu"]
    X, V, W, U = fields
    assert all(abs(v) <= 200 * D for field in fields for row in field for v in row)
    assert {i for i, v in enumerate(V) if any(v)} == S
    assert not any(any(A[i]) for i in allpts - S for A in [W, U])
    J = []
    for edge in E:
        i, j = edge
        delta = [sub(x[i], x[j]) for x in fields]
        # Coefficients of t^h times the edge difference. Differentiate by
        # each endpoint's h-th vector field, then contract back for the value.
        for k in range(4 if set(edge) & S else 1):
            row = {}
            val = -(k == 0) * D**2 * d**3
            for h in range(4):
                vec = [sum(R[h + j0][k] * w for j0, w in enumerate(col)) for col in zip(*delta)]
                val += dot(delta[h], vec)
                for a, sign in [(i, 1), (j, -1)]:
                    if h == 0 or a in S:
                        for b, w in enumerate(vec):
                            row[255 * h + 3 * a + b] = sign * w
            assert abs(val) * 10**94 < D**2 * d**3
            J.append(row)
    assert rank(J, D * d**3, 100) == 589
    print(name, "589 rows, 633 variables, residual <1e-94")
    if not q:
        assert (
            min(dot(V[i], V[i]) for i in S) * 10000 > 49 * D * D
            and dot(V[0], V[0]) * 100 > 81 * D * D
        )
        assert (
            rank([bars(e, (X, allpts - pin, 0, 1)) for e in E if not set(e) <= pin], D, 400) == 156
        )
        assert abs(V[39][1]) > D and 39 in core
        A = []
        for i, j in Ec:
            dv, dw, du = (sub(P[i], P[j]) for P in (V, W, U))
            row = bars((i, j), (X, core, 0, 2 * D))
            row[118] = 2 * dot(dv, du) + dot(dw, dw)
            A.append(row)
        assert rank(A, 2 * D**2, 1, True) == 102
        print(
            "kept-pin rows 156, augmented columns 102, |V118| floor in millionths",
            abs(V[39][1]) * 10**6 // D,
        )
        gap(X, D, 16000)
        return
    marks = []
    den = D * 30**3
    for h in [-3, -1, 1, 3]:
        P = [
            [30**3 * x + h * (900 * v + h * (30 * w + h * u)) for x, v, w, u in zip(*rows)]
            for rows in zip(*fields)
        ]
        gap(P, den, 15000)
        restrict(P, den)
        marks.append(P)
    for x, y in combinations(marks, 2):
        assert {i for i in allpts if x[i] != y[i]} == S
        assert min(dot(sub(x[i], y[i]), sub(x[i], y[i])) for i in S) * 10**6 > den**2
    print(
        "A-D floors in billionths",
        *[
            isqrt(dot(v, v) * 10**18) // den
            for v in (sub(marks[0][i], marks[3][i]) for i in [0, 39])
        ],
    )


if __name__ == "__main__":
    remainder("third", 0)
    remainder("four", 1)
    inner = S & set(range(29))
    meet = [e for e in E if set(e) & inner and not set(e) & (S - inner)]
    anchors = set().union(*meet) - inner
    induced = [e for e in E if set(e) <= inner | anchors]
    print("inner, anchors, edges, dynamic", len(inner), len(anchors), len(induced), len(meet))
    assert (len(inner), len(anchors), len(induced), len(meet)) == (20, 21, 81, 69)
