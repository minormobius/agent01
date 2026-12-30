"""Exact graph comparisons on fixed disks by finite rotations and polynomial signs."""

from sympy import Matrix as V, Rational as Q, sqrt, symbols, eye, zeros, expand, radsimp, Poly

if not __debug__:
    raise RuntimeError("Enable assertions")


def clean(x):
    return expand(radsimp(x))


def vec(x):
    return x.applyfunc(clean)


def norm(x):
    return clean(x.dot(x))


def vsum(w):
    return sum(w, zeros(3, 1))


def coeff7(x):
    x = clean(x)
    b = x.coeff(sqrt(7))
    a = x - b * sqrt(7)
    assert a.is_Rational and b.is_Rational
    return a, b


def lower(x):
    # 2.64575 < sqrt(7) < 2.64576, used only to bound the exact coefficients.
    a, b = coeff7(x)
    k = 264575
    assert k * k < 7 * 10**10 < (k + 1) ** 2
    return a + b * Q(k + int(bool(b < 0)), 10**5)


def upperabs(x):
    a, b = coeff7(x)
    return abs(a) + 3 * abs(b)


def positive(poly, degree, first):
    c = list(reversed(Poly(expand(poly), h).all_coeffs()))
    assert all(clean(x) == 0 for x in c[:degree])
    assert clean(c[degree] - first) == 0
    # After division by h^degree the leading coefficient dominates the full tail.
    assert lower(c[degree]) > sum(upperabs(x) * eta**k for k, x in enumerate(c[degree + 1 :], 1))


h = symbols("h")
eta = Q(1, 1000)
p = list(map(V, [(1, 0, 1), (0, 0, 0), (0, 1, 1), (1, 1, 0)]))
# The other tetrahedral tip is the reflection of v1 in the 023 plane.
p.append(2 * (p[0] + p[2] + p[3]) / 3 - p[1])
faces = [(0, 1, 2), (1, 3, 2), (2, 3, 4), (3, 0, 4)]
n = []
a = []
for i, j, k in faces:
    assert all(norm(p[x] - p[y]) == 2 for x, y in ((i, j), (j, k), (k, i)))
    n.append((p[j] - p[i]).cross(p[k] - p[i]))
    a.append((p[i] + p[j] + p[k]) / 3)
assert all(norm(x) == 3 for x in n)
assert (p[3] - p[2]).cross(p[1] - p[2]) == -n[1]
N = V.hstack(*n).T
(w,) = N.T.nullspace()
w = 2 * w / w[-1]
assert w == V([2, 1, 1, 2]) and N.rank() == 3
moment = vsum(z * x.cross(y) for z, x, y in zip(w, a, n))
u = 3 * moment / 2
assert u == V([1, -2, 1])
g = [y.cross(u) for y in n]
d = V([sqrt(norm(k)) for k in g])
assert list(d) == [sqrt(14), sqrt(2), sqrt(2), sqrt(14)]
r = clean(u.dot(moment) / w.dot(d))
assert clean(r / sqrt(2) - 1 / (1 + 2 * sqrt(7))) == 0
# Check the full moment vector, not just the component along u.
contact = [vec(x - r * z / y) for x, z, y in zip(a, g, d)]
assert vec(vsum(z * x.cross(y) for z, x, y in zip(w, contact, n))) == zeros(3, 1)
for x, y, z in zip(contact, a, n):
    assert clean(norm(x - y) - r**2) == 0 and clean((x - y).dot(z)) == 0
tilts = V([clean(u.dot(x.cross(y))) for x, y in zip(contact, g)])
assert w.dot(tilts) == 16
assert vec(vsum(z * x.cross(y) for z, x, y in zip(w, contact, g))) == 8 * u / 3


def solve(b):
    sol = vec(N[:3, :].inv() * b[:3, :])
    assert vec(N * sol - b) == zeros(4, 1)
    return sol


v = solve(r * d - V([k.dot(x) for k, x in zip(g, a)]))
b = solve(V([Q(8, 3)] * 4) - tilts)
assert lower(25 - norm(v)) > 0 and lower(64 - norm(b)) > 0
print("raw normals", N.tolist(), "dependence", list(w))
print("contact moments cancel. Tilt terms", list(tilts), "weighted sum", w.dot(tilts))
print("v", list(v), "b", list(b))
K = V.hstack(*(u.cross(eye(3)[:, i]) for i in range(3)))


def cayley(t):
    scale = 4 + 6 * t**2
    M = scale * eye(3) + 4 * t * K + 2 * t**2 * K * K
    assert (M.T * M - scale**2 * eye(3)).applyfunc(expand) == zeros(3)
    assert expand(M.det() - scale**3) == 0
    return M, scale


S, D = cayley(-h)
T, E = cayley(h**2)
for y, x, g_norm in zip(n, a, d):
    # Compare Sx/D and (S/D)(Tx/E + h^2(v+h b)).
    n1 = S * y
    n2 = S * T * y
    c1 = n1.dot(y)
    c2 = n2.dot(y)
    positive(c1, 0, 12)
    positive(c2, 0, 48)
    f1 = D * y.dot(x) - n1.dot(x)
    f2 = D * E * y.dot(x) + D * h**2 * (T * y).dot(v + h * b) - n2.dot(x)
    z = expand(c1 * f2 - c2 * f1)
    grad = (c2 * n1 - c1 * n2).applyfunc(expand)
    assert expand(grad.dot(y)) == 0
    positive(z, 2, 64 * 3 * r * g_norm)
    positive(z * z - clean(r**2) * grad.dot(grad), 5, 64**2 * 48 * r * g_norm)
print("All four finite graph tests positive for 0 < h <= 1/1000.")
print("After clearing denominators the center and squared tests start at degrees 2 and 5.")
