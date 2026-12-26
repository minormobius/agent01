"""Two nearly vertical rays and two nearly resting ones, all projections strictly legal."""

from flint import arb as A, ctx

ctx.prec = 640
pi = A.pi()
root = A(3).sqrt()
a = 1 - A(10) ** -24
b = A(1) / 2
d = -(A(10) ** -80)


def area(t, n):
    y = A(3) / 4 - t * t - n * n + t * n
    assert y > 0
    return y.sqrt()


def angle(t, n):
    return A.atan2(area(t, n), b - t * n)


def tilt(t, n):
    return A.atan2(n - b * t, area(t, n))


def residual(c):
    return 2 * (angle(a, b) + angle(a, c) + angle(c, d)) + angle(d, d) - 2 * pi


# The sign change and positivity on this whole interval imply a legal root.
radius = root * (1 - a * a).sqrt() / 2
low = a / 2 - A("0.9999") * radius
high = a / 2 - A("0.98") * radius
assert residual(low) < 0 < residual(high)
for _ in range(365):
    mid = (low + high) / 2
    if residual(mid) < 0:
        low = mid
    else:
        assert residual(mid) > 0
        high = mid
c = low.union(high)
t = [a, b, a, c, d, d, c]
f = [tilt(p, t[j - 1]) + tilt(p, t[(j + 1) % 7]) for j, p in enumerate(t)]
assert all(0 < angle(p, t[(j + 1) % 7]) < pi for j, p in enumerate(t))
assert all(-pi < q < pi and abs(q) > 0 for q in f)
h = A("0.021801")
r = (a + b) / root - h
q = r / f[0].cos() + A("1e-10")
v = d / root
ratio = A("0.4")
u4 = (d * d / (ratio * ratio) - d * d - v * v).sqrt()
y4 = u4 * f[4].sin() - v * f[4].cos()
z = (c + d) / root - y4
w = (a + c) / root + q
X = [r, h, -q, z, v, y4, w]
Y = [-q, h, r, w, y4, v, z]


def charge(t, theta, g):
    m = g if g < 1 else A(1)
    assert g < 1 or g > 1
    u = abs(t) / m
    p = abs(t) / g.sqrt()
    r = g.log()
    T = (
        1
        + A(".9182") * (r / 2).tanh()
        - A(".0482") * r.tanh()
        + A(".0313") * (3 * r).tanh()
        + u
        * (A(".4732") * (r / 4).tanh() - A(".0643") * r.tanh() - A(".4292") * u * (3 * r).tanh())
    )
    Q = (
        A(".1648") * u
        + A(".0520") * u**3
        - A("1.0686") * p ** (A(19) / 12)
        + A(".1436") * p**4
        - (A("1.4783") * u / r.cosh() + u * u * (A("1.1094") + A(".4933") / (r / 4).cosh())) / pi
    )
    assert t > 0 or t < 0
    if t < 0:
        Q = -Q
    k = T + theta * Q
    assert k > 0 or k < 0
    return k if k < 0 else m.sqrt().sqrt() * k


total = A(5).sqrt() - 7
print("c", c.str(60))
for i, (p, theta, x, y) in enumerate(zip(t, f, X, Y, strict=True)):
    # Exact identity by construction, with independent ball evaluation as a check.
    n = (i + 1) % 7
    assert (x + Y[n] - (p + t[n]) / root).contains(0)
    u = (y + x * theta.cos()) / theta.sin()
    other = (x + y * theta.cos()) / theta.sin()
    assert u > 0 and other > 0
    g = (p * p + x * x + u * u).sqrt()
    cost = charge(p, theta, g)
    print(i, *(v.str(12) for v in [theta, u, other, g, cost]))
    total += cost
print("score", total.str(36))
