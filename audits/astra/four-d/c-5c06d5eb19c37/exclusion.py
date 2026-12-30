"""Interval cone and link certificates, with exact checks for the fan."""

from fractions import Fraction as F
from sympy import symbols, Matrix, expand
from local import R, add, sub, mul, dot, cross, det, common

points = [
    (-681528, -481605, 550977),
    (60197, 18395, 998017),
    (-834317, 18395, 550977),
    (-817863, -481605, -314892),
    (-834317, -981605, 550977),
]


def cone(base, target, tested=(0, 1, 2)):
    # Reciprocal basis, checking the sign before division.
    for i in tested:
        normal = cross(base[i - 2], base[i - 1])
        assert dot(normal, base[i]) * dot(normal, target) > 0


def check():
    o, a, b, c, d = [tuple(R(v, 300) / 10**6 for v in p) for p in points]
    N, H, T, D = cross(o, a), cross(a, b), cross(b, c), cross(sub(d, b), sub(c, b))
    assert all(v[2] > 0 for v in (N, H, T, D))
    m = sub(a, mul(o, R(1) / 2))
    cone((N, H, a), sub(b, mul(a, R(1) / 2)), (0, 1))
    cone((H, T, D), sub(a, mul(b, R("1.753"))))
    base = N, H, sub(mul(a, R(1) / 2), mul(b, R(".753")))
    for target in (mul(c, -1), o, sub(mul(m, R(".15")), N)):
        cone(base, target)
    cone((N, H, o), add(c, mul(a, R(".38"))))
    assert dot(o, b) > R(".86") and dot(o, c) > R(".61") and dot(a, c) < 0
    assert dot(m, b) > 0 and dot(N, b) > 0 and dot(m, c) < R("-.67")
    assert 0 < dot(N, c) < R(".054") and F(54, 670) < F(40, 399)
    for j in (-1, 1):
        s = common(o, c, j)
        assert dot(sub(s, b), sub(s, b)) > R(".25")
        cone(base, cross(s, c) if j < 0 else cross(o, s))
    print("three centers, old swept arc and both changed-sign tips pass")
    # Clear the positive denominator before interval evaluation.
    for i in range(64):
        t = R(2 * i + 1, 1) / 1024 - R(".075")
        den = 1 + t * t
        num = add(o, mul(a, t * t - 1), mul(N, 2 * t))
        v = sub(num, mul(c, den))
        assert dot(v, v) < R(".24") ** 2 * den**2
        cone((N, H, o), add(num, mul(a, den / 2)), (0, 1))
    p = sub(o, a)
    assert det(c, common(c, mul(a, -1), -1), a) < 0
    s = common(c, mul(a, -1))
    cone((p, o, mul(s, -1)), c)
    print("64 closed intervals and both endpoint branches pass")


def identities():
    a, b, U, A, B, c, s, z, p = (Matrix(symbols(k + "0:3")) for k in "abUABcszp")
    x, y = symbols("x y")
    balance = ((x - 1) * a + b).dot(A) + (a + (y - 1) * b).dot(B) - (x * a + y * b).dot(U)
    assert expand(balance - x * a.dot(A - U) - y * b.dot(B - U) + (a - b).dot(A - B)) == 0
    ell, j, r = c.cross(s), s.cross(z), z.cross(p)
    detI, J, K = c.dot(j), p.dot(j), c.dot(r)
    for v in (ell.cross(j) - detI * s, j.cross(r) - J * z, r.cross(ell) - J * c + K * s):
        assert all(expand(t) == 0 for t in v)
    assert expand(ell.dot(j.cross(r)) - detI * J) == 0
    assert 75**2 - 49**2 > 56**2 and F(24, 56) < F(43, 100)
    assert 100**2 - 43**2 > 90**2 and 90 - 24 > 50
    assert 38 - 26 == 50 - 38 and 2 * 76 * 100 - 100**2 > 100**2 - 76**2
    print("bar transfer, three dual rays, determinant and scalar margins pass")


if __name__ == "__main__":
    identities()
    check()
