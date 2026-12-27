"""Exact checks of the constants and exceptional word in README.md. No owner imports."""

from fractions import Fraction as F
from itertools import product


def det(a, b, c):
    return (
        a[0] * (b[1] * c[2] - b[2] * c[1])
        + a[1] * (b[2] * c[0] - b[0] * c[2])
        + a[2] * (b[0] * c[1] - b[1] * c[0])
    )


# Coordinates in the oblique basis (p, q, b). Scalar triple products acquire
# the common factor det(p,q,b) on returning to ambient coordinates.
p, q, b = (1, 0, 0), (0, 1, 0), (0, 0, 1)
x = tuple(u - v for u, v in zip(p, q))
gram = tuple(tuple(F(1, 1 if i == j else 2) for j in range(3)) for i in range(3))


def dot(u, v):
    return sum(u[i] * gram[i][j] * v[j] for i, j in product(range(3), repeat=2))


assert det(*gram) == F(1, 2)
word = (p, q, p, x, p, q, b)
assert all(dot(u, u) == 1 and dot(u, word[(i + 1) % 7]) == F(1, 2) for i, u in enumerate(word))
shut = [i for i in range(7) if word[i - 1] == word[(i + 1) % 7]]
assert shut == [1, 3]
print("Shut vertices (zero based)", shut)
# The two entries of each row multiply alpha and beta in D = alpha*p + beta*x.
coeff = [tuple(det(u, v, a) for a in (p, x)) for u, v in [(q, b), (b, p)]]
assert coeff == [(1, 1), (0, -1)]
print("Face signs in units of det(p,q,b), coefficients", coeff)
height2 = det(*gram) / (1 - dot(p, q) ** 2)
assert height2 == F(2, 3)
print("Squared height of b above span(p,x)", height2)

# Assume every height above a plane is <= 1/4 in magnitude.
r = F(1, 4)
lo = F(1, 2) - r * r
hi = (F(1, 2) + r * r) / (1 - r * r)
assert (lo, hi) == (F(7, 16), F(3, 5))
# Cosines are positive here. Compare squares using rational bounds on radicals.
sqrt2_lo, sqrt6_hi = F(7, 5), F(5, 2)
assert sqrt2_lo**2 < 2 and sqrt6_hi**2 > 6
assert (2 - sqrt2_lo) / 4 < lo**2  # cos^2(3 pi/8)
assert F(1, 2) - (sqrt6_hi - sqrt2_lo) / 8 > hi**2  # cos^2(7 pi/24)
print("Projected consecutive cosines would lie in", str(lo), "to", str(hi))

# Angles in units of pi/24. A full turn is 48 and an exact step is 8.
# Each signed projected step differs from its signed exact step by < 1.
distances = []
for signs in product((-1, 1), repeat=7):
    center = 8 * sum(signs)
    distance = abs((center + 24) % 48 - 24)
    assert distance > 7
    distances.append(distance)
print("Signed walks", len(distances), "minimum turn mismatch in pi/24 units", min(distances))
