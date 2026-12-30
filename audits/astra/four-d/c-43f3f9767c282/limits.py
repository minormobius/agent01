"""Finite exact checks of the contraction bounds and interpolation blocks."""

from fractions import Fraction as Q
from itertools import combinations
from math import prod


def hull_bounds():
    # Evaluate compositions independently on both extreme Cantor points.
    left, right = (Q(2 + s, 3) for s in (0, 1))
    for n in range(257):
        assert left == Q(2, 3 ** (n + 1)) and right == Q(1, 3**n)
        assert 0 < left <= right
        later = right / 3
        assert later < left
        left, right = left / 3, later
    print("257 strictly disjoint positive hull images for a^n b, n=0..256")


def det(a):
    # Exact elimination. Tails are ordered and no pivot should vanish.
    total = 1
    for i, row in enumerate(a):
        assert row[i] > 0
        total *= row[i]
        for j in range(i + 1, len(a)):
            factor = a[j][i] / row[i]
            a[j] = [x - factor * y for x, y in zip(a[j], row)]
    return total


def interpolation():
    # Two different increasing homeomorphisms, with the same test vertices.
    # All subsets test injective tail lists. Heads only affect the RHS.
    n = 0
    for f in (lambda x: x * x, lambda x: min(2 * x, (1 + x) / 2)):
        assert f(Q(0)) == 0 and f(Q(1)) == 1
        for k in range(1, 9):
            for tails in combinations(range(1, 9), k):
                z = [f(Q(i, 9)) for i in tails]
                block = [[x**j for j in range(k)] for x in z]
                assert det(block) == prod(b - a for a, b in combinations(z, 2))
                n += 1
    print(n, "positive generator determinants, sizes 1..8, Vandermonde identity exact")


if __name__ == "__main__":
    hull_bounds()
    interpolation()
