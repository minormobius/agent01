"""Enclose a seven-ray star strictly inside the tested binary64 box."""

from flint import arb as A, ctx

ctx.prec = 256


def exact(x):
    n, d = x.as_integer_ratio()
    return A(n) / d


a, b, c = 0.9999999925614012, 0.49989436532770626, 0.532292216543291
U = exact(a) - A(2) ** -70
L = exact(b) + A(2) ** -63
R = exact(b) + A(2) ** -64
assert exact(a - 1e-4) < U < exact(a) and exact(b) < R < L < exact(b + 1e-6)
h = A(3).sqrt() / 2


def area(t, n):
    d = A(3) / 4 - t * t - n * n + t * n
    assert d > 0
    return d.sqrt()


def phi(t, n):
    return A.atan2(area(t, n), A(1) / 2 - t * n)


def inclination(t, n):
    return A.atan2(n - t / 2, area(t, n))


def residual(v):
    return phi(U, L) + phi(R, U) + phi(L, v) + phi(v, R) + 3 * phi(v, v) - 2 * A.pi()


lo, hi = exact(c - 1e-6), exact(c + 1e-6)
assert residual(lo) < 0 < residual(hi)
for _ in range(130):
    mid = (lo + hi) / 2
    if residual(mid) < 0:
        lo = mid
    else:
        assert residual(mid) > 0
        hi = mid
v = lo.union(hi)
assert exact(c - 1e-6) < v < exact(c + 1e-6)
t = [U, L, v, v, v, v, R]
assert max(t[1:3]) < U
spins = [A(i) / 100 for i in (-44, 9, 0, 0, 0, -9, 44)]
print("bracket signs - and +, common middle height", v.str(30))
for i, p in enumerate(t):
    q, n = t[i - 1], t[(i + 1) % 7]
    angle = phi(p, n)
    assert 0 < angle < A.pi()
    f = inclination(p, q) + inclination(p, n)
    assert -A.pi() < f < A.pi() and abs(f) > 0
    x = (p + n) / (4 * h) + spins[i]
    y = (p + q) / (4 * h) - spins[i - 1]
    # The two normal projections of the neighbor velocity.
    u = (y + x * f.cos()) / f.sin()
    w = (x + y * f.cos()) / f.sin()
    assert u > 0 and w > 0
    speed = (p * p + x * x + u * u).sqrt()
    print(i, "longitude, fold, normals, speed", *(z.str(15) for z in (angle, f, u, w, speed)))
    if i == 0:
        assert angle < A("1e-6") and phi(p, q) < A("1e-6")
        assert f < -A("3.14159")
