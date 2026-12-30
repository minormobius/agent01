"""Symbolic checks for the odd-link shadow bound and an embedded extremizer."""

from sympy import Matrix as M, symbols, sqrt, Rational, expand, simplify, pi
from itertools import pairwise

x, y = symbols("x y", real=True)
half = Rational(1, 2)
h = sqrt(3) / 2


# F(r)=(4 x^2 - 1)r - 2xU, x = U.r
def inner(x, y, c):
    return (
        (4 * x * x - 1) * (4 * y * y - 1) * c
        - 2 * x * y * ((4 * x * x - 1) + (4 * y * y - 1))
        + 4 * x * y
    )


assert expand(inner(x, x, 1) - 1) == 0
gram = M([[1, half, x], [half, 1, y], [x, y, 1]]).det()
assert expand(2 + 2 * inner(x, y, half) - 4 * (4 * x * y + 1) * gram) == 0
# t=|det(r,s,U)|. 4xy+1=4(1-t^2)-4(x-y)^2.
assert expand(4 * x * y + 1 - 4 * (1 - gram) + 4 * (x - y) ** 2) == 0
assert simplify(sqrt(2) / 2 / h - sqrt(Rational(2, 3))) == 0
print("Unit cubic, squared chord and sharp defect bounds verified")

U = M([0, 0, 1])
X = M([h, 0, half])
Y = M([h / 3, sqrt(Rational(2, 3)), half])
P = M([0, -h, half])
Q = M([0, -h, -half])
Z = M([h, 0, -half])
link = [X, Y, U, P, Q, -U, Z]
assert all(r.dot(r) == 1 for r in link)
assert len({tuple(r) for r in link}) == 7
terms = []
for r, s in pairwise(link + link[:1]):
    assert r.dot(s) == half
    terms.append(abs(U.dot(r.cross(s))) / h)
assert terms == [sqrt(Rational(2, 3))] + [0] * 6
print("Embedded witness, seven products", *terms)
# Hyperbolic triangular lattice. Vertices on the ring have one or two parents.
one, two = 7, 0
corners = 1
for layers in range(1, 8):
    lower = corners * sqrt(2) / 12
    if layers >= 4:
        print(
            "Layers, interior vertices, lower area, disk area",
            layers,
            corners,
            f"{float(lower):.4f}",
            f"{float(pi * layers**2):.4f}",
        )
    if layers == 7:
        assert corners == 1625
        assert 2 * corners**2 > (12 * 49 * Rational(22, 7)) ** 2
    corners += one + two
    one, two = 2 * one + two, one + two
# On a uniform triangle, E[lambda_i lambda_j] = (1+delta_ij)/12.
B = M(3, 3, lambda i, j: Rational(1 + int(i == j), 12))
assert (12 * M.eye(3) - 3 * M.ones(3)) * B == M.eye(3)
print("Affine velocity recovery from face moments verified")
