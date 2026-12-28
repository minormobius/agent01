"""Rational checks and stack counts for paths.md. Run with Python 3.10+."""

from fractions import Fraction as F
from itertools import product
from math import factorial

from stack import stacks


def cosh_bounds(x):
    terms = [x ** (2 * i) / factorial(2 * i) for i in range(9)]
    assert x * x < 2
    return sum(terms), sum(terms) + terms[-1] / 100


def constants():
    def poly(x):
        return 8 * x**3 + 4 * x**2 - 4 * x - 1

    lo, hi = F(62348, 100000), F(62350, 100000)
    assert poly(lo) < 0 < poly(hi)
    assert cosh_bounds(F(1091, 1000))[0] > hi / (1 - hi)
    assert cosh_bounds(F(4919, 10000))[1] < lo + F(1, 2)
    assert 2 * F(1091, 1000) / F(4919, 10000) < F(111, 25)

    # Evaluate the first column of the edge transfer in Z[c] modulo
    # 8 c^3 + 4 c^2 - 4 c - 1. All coefficients in this basis are rational.
    def add(x, y):
        return tuple(a + b for a, b in zip(x, y))

    def sub(x, y):
        return tuple(a - b for a, b in zip(x, y))

    def times_c(p):
        a, b, c = p
        return (c / 8, a + c / 2, b - c / 2)

    one = (F(1), F(0), F(0))
    zero = (F(0),) * 3
    for word in product("LR", repeat=3):
        if len(set(word)) == 1:
            continue
        x, y, z = one, zero, zero
        for turn in word:
            r = times_c(add(y, z))
            a = sub(add(r, r), x)
            x, y, z = (z, y, a) if turn == "L" else (y, a, z)
        for p in (y, z):
            assert sum(t * (hi if t > 0 else lo) ** j for j, t in enumerate(p)) < 0
        ip = sub(x, times_c(add(y, z)))
        expected = (-F(1, 2), 2, 2) if word[0] == word[-1] else (F(1, 2), 1, 0)
        assert ip == expected
        assert ip[0] + ip[1] * lo + ip[2] * lo**2 >= F(1, 2) + lo
    print("Six three-turn words and both hyperbolic bounds pass.")


def ceil_ratio(n, d):
    return (n + d - 1) // d


def rows():
    sizes = [1, 7, 21]
    for k, v, f, m in stacks():
        if k >= len(sizes):
            sizes.append(3 * sizes[-1] - sizes[-2])
        assert v == sum(sizes[:k]) and f == 2 * v + sizes[k] - 2
        a = sum(sizes[k - 1 :: -2])
        p = 3 * (111 * k // 25) + 4
        bins = 512 * k
        yield (
            k,
            m,
            f - ceil_ratio(a, 2),
            f - ceil_ratio(3 * a, 2),
            p,
            ceil_ratio(m, bins),
            ceil_ratio(m, p * bins),
            max(0, ceil_ratio(m, p) - bins),
        )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    constants()
    print("k, lower, upper, thin upper, path cap, one interval, paths there, breaks")
    for row in rows():
        if row[0] in (10, 15, 20, 25, 26, 27, 28, 29, 30):
            print(*row)
