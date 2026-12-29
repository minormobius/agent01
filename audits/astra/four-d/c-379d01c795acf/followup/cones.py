"""Compare exact local extrema, by enumerating active constraints, to the C++ enclosures."""

from fractions import Fraction as F
from itertools import combinations_with_replacement as pairs, product
from math import inf
from pathlib import Path
from subprocess import check_output
import sys

M = 10**6
CAP = 10**18


def critical(X, Y, C):
    # Interior derivatives of p^2 in x,y,c are nonnegative on the feasible set.
    # If the normal constraint binds, y=-cx or x=-cy, p=max(x,y).
    # Trace these two surfaces to the faces of the input box.
    vals = []
    if all(a <= 0 <= b for a, b in (X, Y)):
        vals.append(F(0))
    for A, B in ((X, Y), (Y, X)):
        for a in A:
            if a < 0:
                continue
            for b in B:
                if a and C[0] <= -b / a <= C[1]:
                    vals.append(a * a)
                for c in C:
                    if abs(c) < 1 and a + c * b >= 0 and b + c * a >= 0:
                        vals.append((a * a + 2 * a * b * c + b * b) / (1 - c * c))
            for c in C:
                if B[0] <= -c * a <= B[1]:
                    vals.append(a * a)
        for c, b in product(C, B):
            if c and A[0] <= -b / c <= A[1] and -b / c >= 0:
                vals.append((b / c) ** 2)
    if not vals:
        return None
    return min(vals), inf if C[1] == 1 else max(vals)


def support(a, b, c):
    # Max positive part squared on the nonnegative projective line.
    # Check axes and the stationary ratio r for (a+r*b)^2/(1+r^2-2cr).
    if c == 1 and a + b > 0:
        return inf
    best = max(a, b, 0) ** 2
    if a + c * b > 0 and b + c * a > 0:
        t = (b + c * a) / (a + c * b)
        best = max(best, (a + t * b) ** 2 / (1 + t * t - 2 * c * t))
    return best


def formula(X, Y, C):
    a, b = X
    d, e = Y
    h, k = C
    w = min(b, e)
    low = support(a, d, h)
    if w < 0:
        low = max(low, (w / k) ** 2)
    high = inf if k == 1 else support(b, e, k)
    if k < 0:
        high = min(high, (w / k) ** 2)
    return low, high


def audit(exe):
    boxes = list(pairs(list(map(F, (-13, -4, -1, 0, 1, 2, 9))), 2))
    cs = list(pairs([F(i, M) for i in (-M, -999999, -621547, -1, 0, 1, 432109, 999999, M)], 2))
    total = 0
    feasible = 0
    queries = []
    answers = []
    for X, Y, C in product(boxes, boxes, cs):
        total += 1
        v = critical(X, Y, C)
        if v is None:
            continue
        feasible += 1
        assert v == formula(X, Y, C), (X, Y, C, v, formula(X, Y, C))
        for s in (1, 1000003, 227000031, 1091023456799):
            queries.append(
                " ".join(str(int(a * b)) for a, b in zip(X + Y + C, [s] * 4 + [M] * 2, strict=True))
            )
            answers.append((v[0] * s * s, v[1] * s * s))
    results = check_output(
        [str(Path(exe).resolve())], text=True, input="\n".join(queries) + "\n"
    ).splitlines()
    rescaled = bounded = 0
    for i, (row, (v, w)) in enumerate(zip(results, answers, strict=True)):
        ok, lo, hi, m, n = map(int, row.split())
        assert ok and 0 <= lo <= v and (hi == CAP or w <= hi), (queries[i], row, v, w)
        if n:
            rescaled += 1
            assert m * m <= v
            if n < 2**63 - 1:
                bounded += 1
                assert w + M * M <= n * n, (queries[i], row, v, w)
    print(
        total,
        "boxes,",
        feasible,
        "feasible,",
        len(results),
        "C++ enclosures,",
        rescaled,
        "rescaled,",
        bounded,
        "finite rescaled upper",
    )


if __name__ == "__main__":
    audit(sys.argv[1])
