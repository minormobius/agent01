"""Verify transfer bounds and evaluate the word334 estimate. Run python3 -BS window334.py."""

from argparse import ArgumentParser
from collections import Counter
from fractions import Fraction as Q
from math import log10

from check import dot, sub
from shut import Box, box
from word334 import basis, omit, power, transfer


def det(a):
    return a[0][0] * a[1][1] - a[1][0] * a[0][1]


def trace(a):
    return a[0][0] + a[1][1]


def mul(a, b):
    return tuple(tuple(dot(z, v) for v in zip(*b, strict=True)) for z in a)


def larger(a):
    t = trace(a)
    assert t.lo > 0
    return (t + (t * t - 4 * det(a)).sqrt()) * Q(1, 2)


def check_matrices():
    power.setup()
    a, b = [transfer(basis(k)) for k in (0, 1)]
    r, s = larger(a), larger(b)
    for matrix, rate in ((a, r), (b, s)):
        assert -6 < det(matrix).lo <= det(matrix).hi < 0
        for y in [Q(".044"), Q(".049")]:
            f, g = [dot((1, y), col) for col in zip(*matrix, strict=True)]
            omit.inside(f, 4, 5)
            omit.inside(g * f.reciprocal(), ".044", ".049")
        for x in [Q("4.8"), Q("5.35")]:
            f, g = [dot(row, (1, x)) for row in matrix]
            omit.inside(f, 4, 5)
            omit.inside(g * f.reciprocal(), "4.8", "5.35")
        print(
            "rate",
            float(rate.lo),
            "contraction",
            float((-det(matrix) * (rate * rate).reciprocal()).lo),
        )
    omit.inside(-det(a) * (r * r).reciprocal(), ".29417989925", ".29417989926")
    omit.inside(-det(b) * (s * s).reciprocal(), ".28806230182", ".28806230184")
    for t in [Q("4.8"), Q("5.35")]:
        diff = [dot(sub(x, y), (1, t)) for x, y in zip(b, a, strict=True)]
        assert diff[0].lo > Q(".19") and diff[1].lo > 2
    comm = det(tuple(sub(i, j) for i, j in zip(mul(a, b), mul(b, a), strict=True)))
    omit.inside(comm, "-.298939", "-.298938")
    print("Commutator determinant", float(comm.lo))
    pair = larger(mul(b, a))
    omit.inside(pair, "19.34611081859", "19.34611081860")
    # Use the enclosures in rate334 and omit334 for the early factors.
    R = Box(Q("1.906864406133"), Q("1.906864406134"))
    M = Box(Q("2.02222866653"), Q("2.02222866654"))
    C = Box(Q("2.028831547118"), Q("2.028831547119"))
    u = power.log_interval((R * M).sqrt())
    beta = 1 - u * power.log_interval(pair.sqrt()).reciprocal()
    naive = 1 - u * power.log_interval((r * s).sqrt()).reciprocal()
    omit.inside(beta, ".54441710085", ".54441710086")
    omit.inside(naive, ".54433654408", ".54433654410")
    print(
        "Alternating late pair",
        float(pair.lo),
        "powers",
        float(beta.lo),
        float(naive.lo),
    )
    return (a, b), (R, M, C)


def collision(d):
    # Same counts of overlapping windows through length d+1.
    m = d + 1
    x = "1" + "0" * m
    return x + x, x[:-1] + x + "0"


def histogram(word, k):
    return Counter(word[i : i + k] for i in range(len(word) - k + 1))


def examples(matrices):
    for d in [1, 2, 3, 4, 8, 12]:
        u, v = collision(d)

        def matrix(w):
            p = ((box(1), box(0)), (box(0), box(1)))
            for s in w:
                p = mul(matrices[int(s)], p)
            return p

        assert all(histogram(u, k) == histogram(v, k) for k in range(1, d + 2))
        a, b = matrix(u), matrix(v)
        assert (det(a) - det(b)).lo <= 0 <= (det(a) - det(b)).hi
        diff = larger(b) * larger(a).reciprocal() - 1
        assert (diff if d % 2 else -diff).lo > 0
        print("d", d, "period ratio minus one", float(diff.lo))


def score(word, matrices, early):
    # Base-ten log of the comparison scale 1/(n*E) from word334 (1).
    # Use the shorter suffix in a rounding tie. The cut then differs by at most one.
    if not word or set(word) - {"0", "1"}:
        raise ValueError("Use a nonempty string of 0 and 1")
    n = len(word) + 1
    cost, y, cut = box(1), box(Q(".046")), n - 1
    for s in reversed(word):
        f, g = [dot((1, y), col) for col in zip(*matrices[int(s)], strict=True)]
        if (cost * f).hi > n:
            assert (cost * f).lo > Q(n, 2)
            break
        cost *= f
        y = g * f.reciprocal()
        cut -= 1
    j = word[:cut].count("1")
    b = word[:cut].count("01")
    approx = -log10(n) - sum(
        k * log10(float(z.lo)) for z, k in zip(early, (cut - j, b, j - b), strict=True)
    )
    return cut, cost, approx


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("words", nargs="*", help="0 for a hit, 1 for a skip")
    args = parser.parse_args()
    old = Box.scale
    try:
        Box.scale = 10**50
        matrices, early = check_matrices()
        examples(matrices)
        for word in args.words or ["0101010", "1010101", "01" * 32]:
            cut, cost, proxy = score(word, matrices, early)
            print(
                word[:cut] + "|" + word[cut:],
                "suffix product",
                float(cost.lo),
                "log10 gain scale (approx.)",
                proxy,
            )
    finally:
        Box.scale = old
