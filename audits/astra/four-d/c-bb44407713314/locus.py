"""Enclose the whole stationary curve as a thin tube along its tangent."""

from secant import zero, one, seed, output, dual, combine, function, geometry, operator
from boxes import T, rat, box, unit, add, mul, sub, dot, norm2
from paths07 import normal


def jac(f):
    return (f.d[:3], (f.H[0, 0], f.H[0, 1], f.H[0, 2]), (f.H[0, 1], f.H[1, 1], f.H[1, 2]))


def val(f):
    return f.v, f.d[0], f.d[1]


def tangent(f):
    a, b, c = (f.H[q] for q in ((0, 0), (0, 1), (1, 1)))
    k = -f.d[3] * f.d[2].inv()
    y, z = (f.H[i, 3] + k * f.H[i, 2] for i in (0, 1))
    d = (a * c - b * b).inv()
    return (b * z - c * y) * d, (b * y - a * z) * d, k


def locus():
    # Guess a line using just the midpoint, then certify a uniform correction.
    r = box("-.37235901", "-.37235899", 1)
    dr = r - seed[3]

    def mid(x):
        return T(x.c)

    p = seed
    for i in range(2):
        f = function(p)
        M = dual(*jac(f))
        p = tuple(map(mid, sub(p[:3], combine(M, val(f))))) + seed[3:]
    f = function(p)
    slope = tuple(map(mid, tangent(f)))
    m = tuple(tuple(map(mid, c)) for c in dual(*jac(f)))
    line = add(p[:3], mul(slope, dr))
    radii = [rat(i, 10**15).hi for i in [200, 300, 60]]

    def tube(radii):
        return tuple(t.widen(s) for t, s in zip(line, radii, strict=True)) + (r, zero)

    for i in range(2):
        g = function(tube(radii))
        J = jac(g)
        # Exact residual at the center plus the derivative along the line.
        locus0 = function(tube([0] * 3))
        speed = (locus0.d[3], locus0.H[0, 3], locus0.H[1, 3])
        path = add(tuple(dot(row, slope) for row in jac(locus0)), speed)

        def free(x):
            return T(x.c, e=x.width)

        defect = add(val(f), mul(tuple(map(free, path)), dr))
        shift = combine(m, defect)
        new = []
        for j, col in enumerate(zip(*m, strict=True)):
            rem = [
                (int(j == k) - dot(col, q)).absolute() for k, q in enumerate(zip(*J, strict=True))
            ]
            bound = sum(t * rad for t, rad in zip(rem, radii, strict=True))
            v = shift[j].absolute() + 1 + bound // unit
            assert v < radii[j], (j, v / unit, radii[j] / unit)
            new.append(v)
        radii = new
    q = tube(radii)
    g = function(q)
    slope = tangent(g)
    k = slope[-1]
    # Evaluate the second form with the first two velocity entries fixed.
    # Its excess is exactly the u,t Hessian on the velocity errors.
    b = (*map(mid, slope[:2]), k, one)

    def hess(v, n):
        return sum(
            (1 if i == j else 2) * g.H[i, j] * v[i] * v[j] for i in range(n) for j in range(i, n)
        )

    k2 = (hess(sub(b[:2], slope[:2]), 2) - hess(b, 4)) * g.d[2].inv()
    ranges = [
        (341683922395, 341683946266),
        (466961386802, 466961416788),
        (858877959417, 858877964408),
    ]
    for x, (lo, hi) in zip(q[:3], ranges, strict=True):
        assert lo * unit < x.lo * 10**12 <= x.hi * 10**12 < hi * unit
    assert k.lo * 10**5 > 24925 * unit and k.hi * 10**5 < 24926 * unit
    assert k2.lo * 10**5 > -368654 * unit and k2.hi * 10**5 < -368635 * unit
    print("Stationary u,t,w (1e-12)", *[output(v) for v in q[:3]])
    print("w first and second derivatives (1e-9)", output(k, 10**9), output(k2, 10**9))
    X = geometry(q)
    Y = operator(X)()
    n, H = normal(X, "UBC"), normal(X, "UZP")
    assert norm2(Y["B"]).lo > 0 and min(dot(n, H).lo, dot(n, Y["U"]).lo, dot(H, Y["U"]).lo) > 0
    ell, m = (dot(sub(X[j], X["C"]), Y["C"]) for j in "LF")
    assert (2 * ell - m).lo > 0 and (2 * m - ell).lo > 0
    print("Interior CLV projection and upward UZP/CDI signs passed")
    return q, k, k2


if __name__ == "__main__":
    locus()
