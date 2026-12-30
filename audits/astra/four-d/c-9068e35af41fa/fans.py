"""Symbolic verification in an orthonormal frame, including the closed boundary."""

import sympy as s

h = s.sqrt(3) / 2
half = s.Rational(1, 2)
M = s.Matrix
k = M([0, 0, 1])
b = M([1, 0, 0])
c = M([half, h, 0])
x, y, z, t, w = s.symbols("x y z t w", real=True)
d = M([x, y, z])


def zero(v):
    assert s.simplify(v) == 0


def tip(a, b, u):
    return (u**2 * a + (1 - u**2) * b + 2 * h * u * k) / (1 + u**2)


def cot(u):
    return (1 - u**2) / (2 * u)


p = tip(b, c, t)
q = tip(c, b, w)
zero(p.dot(q) - half + 3 * t * w * (t * w - 2) / (2 * (t * t + 1) * (w * w + 1)))
zero(c.dot(b.cross(p)) + 3 * t / (2 * (1 + t * t)))
q = q.subs(w, 2 / t)
N = M.hstack(b.cross(p), p.cross(q), q.cross(c)) / h
zero(N.det() - 4 * s.sqrt(3) * t * t / ((t * t + 1) * (t * t + 4)))
g1, g2, g3 = N.T * d
zero(g2 - z - g1 - g3)
zero(-4 * t * h * x - 3 * g2 - (t * t - 2) * g1 - (t * t + 1) * g3)
zero(-4 * t * h * x - 3 * z - (t * t + 1) * g1 - (t * t + 4) * g3)
zero(-8 * t * h * d.dot(b + c) / 3 - (t * t + 2) * g2 - t * t * g1 - 2 * g3)
print("fan, signs, invertibility, axial and radial identities pass symbolically")

# Bisector reflection of an oriented fan, with link reversal.
r = s.eye(3) - 2 * b * b.T
for i, j in [(b, p), (p, q), (q, c)]:
    assert ((r * j).cross(r * i) - r * i.cross(j)).applyfunc(s.factor) == s.zeros(3, 1)
print("244 reflection plus reversed link preserves all three signs")

# Coordinates at the four-sector corner.
a = M([h, -half, 0])
b = M([h, half, 0])
L = tip(a, b, t)
R = tip(b, a, t)
ell = (2 * t * t - 1) / (1 + t * t)
m, n = s.symbols("m n", real=True)
W = M([m, 0, n])
assert (L - R - M([0, -ell, 0])).applyfunc(s.factor) == s.zeros(3, 1)
zero(W.dot(L) - h * (m + 2 * t * n) / (1 + t**2))
zero(W.dot(R) - W.dot(L))
zero((L.cross(W) + W.cross(R)).dot(d) - ell * (-n * x + m * z))
zero(
    s.expand(
        (t - 2 * h * n) ** 2
        - (1 + t * t - 2 * h * (m + 2 * t * n))
        - (2 - s.sqrt(3) * m) * (s.sqrt(3) * m + 1)
    ).subs(n**2, 1 - m**2)
)
zero(cot(t) + cot(2 / t) + (t + 2 / t) / 4)
print("334 front tips, median, discriminant and cotangent sum pass")

# Both sides of the zero axial product test at s=t=sqrt(2).
root = s.sqrt(2)
zero(cot(root) + 1 / (2 * root))
zero(cot(-1 / root) - cot(root))
zero(cot(-2 * root) - 7 / (4 * root))
zero(cot(root) + cot(-2 * root) / 2 - 3 / (8 * root))
zero(((g1 + z).subs(t, root)).subs(y, z / root))
Y_A = M([half, h, 0])
Y_B = M([half, -h, 0])
zero((h * b - Y_A - Y_B / 2).dot(d))
print("boundary 3/(8 sqrt(2)) and the directed component identity pass")
print(
    "four stars <=",
    8 + 3 * 4,
    "vertices, at most",
    14 * (1 + 7 * sum(6**i for i in range(8))),
    "flags per box per path convention by degree only",
)
