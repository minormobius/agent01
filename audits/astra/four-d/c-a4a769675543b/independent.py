"""Cartesian cross products, normalized margins and endpoint identities."""

import sympy as a
from fractions import Fraction as F

h = a.sqrt(3) / 2
b = a.Matrix([1, 0, 0])
c = a.Matrix([a.Rational(1, 2), h, 0])
k = b.cross(c) / h
t, s, x, y, z, m, j, n, u = a.symbols("t s x y z m j n u", real=True)
d = a.Matrix([x, y, z])


def C(t):
    return (1 - t**2) / (1 + t**2)


def S(t):
    return 2 * t / (1 + t**2)


def K(t):
    return C(t) / S(t)


def eq(L, R=0):
    assert a.factor(L - R) == 0, (L, R)


def tip(b, c, t):
    return b / 2 + C(t) * (c - b / 2) + h * S(t) * k


p = tip(b, c, t)
q = tip(c, b, s)
eq(p.dot(q) - a.Rational(1, 2), 3 * t * s * (1 - t * s / 2) / ((1 + t**2) * (1 + s**2)))
for v, w, r in [(p, c, t), (q, b, s)]:
    eq((v - w).dot(v - w), 3 * r * r / (1 + r * r))
q = q.subs(s, 2 / t)
N = [(first.cross(r) / h).applyfunc(a.factor) for first, r in [(b, p), (p, q), (q, c)]]
g1, g2, g3 = [f.dot(d) for f in N]
eq(g2, z + g1 + g3)
eq(-4 * t * h * b.dot(d), 3 * z + (1 + t * t) * g1 + (4 + t * t) * g3)
eq(-4 * t * h * x, 3 * g2 + (t * t - 2) * g1 + (t * t + 1) * g3)
eq(-8 * t * h * (b + c).dot(d) / 3, (t * t + 2) * g2 + t * t * g1 + 2 * g3)
for i, N_i in enumerate(N):
    eq(N_i.dot(-b / 8), 0 if not i else h * S(2 / t) / 8)
print("Cartesian residual, chord, axial and radial equations, all tilt increments exact")
L = (2 * s * s - 1) / (1 + s * s)
left = a.Matrix([h / (1 + s * s), -L / 2, h * S(s)])
right = left + a.Matrix([0, L, 0])
W = a.Matrix([m, j, n])
eq((right - left).dot(W), L * j)
eq((right + left).dot(W), 2 * h * (m + 2 * s * n) / (1 + s * s))
for val in left.cross(W) + W.cross(right) - L * a.Matrix([-n, 0, m]):
    eq(val)
res = m + 2 * s * n - (1 + s * s) / (2 * h)
eq((s - 2 * h * n) ** 2 - (2 - 2 * h * m) * (2 * h * m + 1), 3 * (m * m + n * n - 1) - 2 * h * res)
eq(K(u) + K(2 / u), -(u + 2 / u) / 4)
eq((u - a.sqrt(2)) ** 2, u * (u + 2 / u - 2 * a.sqrt(2)))
eq((1 + C(s)) / S(s), 1 / s)
print("Median identities with transverse error, product equality and transition exact")
# After division by the displayed rho powers. Use E/rho^3 <= e and h> .86.
e = F(1, 10**31)
lo = F(86, 100)
assert 4 * 50000 * e < F(5, 8)
assert 2 * 50000 / lo < 200000 and 800000 + 20000 < 10**7
assert F(1, 800) - 40 * e > 10 * e and F(1, 200) - 5 * e > F(3, 1000)
assert lo / 80000 - 3 * e > F(1, 100000)
assert F(8, 3) * lo / 4 * lo / 3000 > 24 * e
assert 2 * e / (F(1, 2) * F(1, 100)) + 20 * e < 500 * e
assert 50 + 4 * 2 * 10000 < 300**2
assert 2 * (300 + 300 + 60000 * F(1, 10**15)) * F(1, 10**15) < F(1, 2)
assert F(4) / (2 + 10**4 * e) > 2 - F(1, 10**12)
assert K(F(-3, 4)) > F(-34, 100) and K(F(-8, 3)) > F(11, 10)
assert F(11, 20) - F(36, 100) > F(18, 100)
print("Scaled error budgets pass for 0 < rho <= 1, including both signs at the transition")
