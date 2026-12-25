"""P10 and P11 negative examples. Cartesian reconstruction with python-flint 0.9.0."""

from fractions import Fraction
from math import comb
from collections import Counter
from flint import arb, ctx

assert __debug__
ctx.prec = 192


def dec(x):
    return arb(str(x))


a0 = 2 * arb.pi() / 7
h = arb(3).sqrt() / 2
p = [(arb(0), arb(0)), (arb(1), arb(0)), (arb(1) / 2, h)]


def diff(u, v):
    return (u[0] - v[0], u[1] - v[1])


def dot(u, v):
    return sum(a * b for a, b in zip(u, v))


def area(u, v):
    return u[0] * v[1] - u[1] * v[0]


def face(t, q, marks=False):
    V = []
    for i in range(3):
        e = diff(p[(i + 1) % 3], p[i])
        f = diff(p[i - 1], p[i])
        a, b = h * t[i], -h * t[i - 1]
        assert q[i] > 0
        V.append(((a * f[1] - b * e[1]) / area(e, f), (e[0] * b - f[0] * a) / area(e, f), q[i]))
    speeds = [dot(v, v).sqrt() for v in V]
    phi, D = [], []
    for i in range(3):
        j = (i + 1) % 3
        e = diff(p[j], p[i])
        f = diff(p[i - 1], p[i])
        v, w = V[i], V[j]
        R = speeds[i]
        assert dot(e, v).overlaps(dot(e, w)) and dot(e, v).overlaps(h * t[i])
        # Dot and positive area of projected rays. No subtraction of two atan values.
        x = dot(e, f) - dot(e, v) * dot(f, v) / R**2
        phi.append(arb.atan2(area(e, f) * v[2] / R, x))
        ej = area(e, v)
        ek = area(e, w)
        D.append(arb.atan2(ej * w[2] - ek * v[2], ej * ek + v[2] * w[2]))
        if marks:
            for ray in (e, f):
                assert (abs(dot(ray, v)) * 4 < R) if R > 2 else (abs(dot(ray, v)) * 4 > R)
    return speeds, phi, D


def match(H, u):
    x = dec(".500001")
    b = (x - dec(".5")) * H / (u + dec(".5"))
    c = (x / 2 - u) * b / (1 - x / 2)
    RA, a, D = face([1, u, -x], [b, H, c], True)
    # Compute q from the geometric speed at the other face.
    Q = ((x - 2 * u) * (x + u) + c * c).sqrt()
    R = (H * H + 1 + u - 2 * u * u).sqrt()
    RB, B, E = face([u, -2 * u, u], [Q, R, R], True)
    M, L, S = RA
    assert 0 < S < M < L
    assert all(x.overlaps(y) for x, y in zip(RB, [S, L, L]))
    assert 0 in D[0] and 0 in D[2] and 0 in E[1] and E[0].overlaps(E[2])
    P, T = D[1], -E[0]
    assert P > 0 and T > 0 and P < arb.pi() / 2 and T < arb.pi() / 2
    assert a[1] > a0 and a[2] < a0 and B[0] < a0 and B[1] > a0 and B[2] > a0
    rate = dec(".1554" if H == 14 else ".1659")
    lam = 1 if H == 14 else P / T
    if H == 10:
        assert lam > dec(".951272")
    # At H=14 the relation holds at an IVT root inside the enclosed interval.
    total = sum((ang - a0) * (r / M) ** rate for ang, r in zip(a, RA))
    total += sum((ang - a0) * (r / M) ** rate for ang, r in zip(B, RB)) * lam / 2
    assert total < -arb(1) / 25000
    print("H", H, "T-P", (T - P).str(13), "P/T", (P / T).str(13), "sum", total.str(14))
    return T - P


def pairs():
    # Records in formal labels. The IVT angle P=T is one symbol.
    def variants(t, v, w, D):
        return [(t, v, w, D), (-t, v, w, -D), (-t, w, v, -D), (t, w, v, D)]

    c = Counter()
    for r in [(1, "M", "L", 0), (2, "L", "S", 1), (-3, "S", "M", 0)] * 2 + [
        (2, "S", "L", -1),
        (-4, "L", "L", 0),
        (2, "L", "S", -1),
    ]:
        c.update(variants(*r))
    assert sum(c.values()) == 36
    for (t, v, w, D), n in c.items():
        assert n == c[-t, w, v, D] and t != 0
    print("18 matching pairs")


def rule(which, x, y):
    if which == 1:
        return (
            dec(".862") * x * y
            - dec(".29") * x * x.sqrt()
            + dec(".975") * x * x
            - dec(".921") * x**3 * y
            + dec(".312") * x**6
        )
    return (
        dec(".91") * x * y + dec(".732") * x**3 - x**3 * y + dec(".594") * x**4 - dec(".352") * x**6
    )


def attack(n, data, threshold, margin):
    t1, t2, q0, q1, q2 = map(dec, data.split())
    t = [arb(1), t1, t2]
    R, ph, D = face(t, [q0, q1, q2])
    assert R[0] > R[1] > R[2] > 0
    a = [z - a0 - dec(margin) for z in ph]
    for i in range(3):
        j = (i + 1) % 3
        slow, k = (i, j) if R[i] < R[j] else (j, i)
        x = abs(t[i]) * h / R[slow]
        assert 0 < x < 1
        a[slow] -= (1 if t[i] > 0 else -1) * D[i] * rule(n, x, R[slow] / R[k])
    assert a[0] > 0 > a[2]
    score = sum(co * (r / R[1]) ** dec(threshold) for co, r in zip(a, R))
    assert score < (-dec("1e-9") if len(threshold) > 7 else -dec(".00007"))
    print("F", n, threshold, margin, "middle normalized", score.str(15))
    return score


if __name__ == "__main__":
    lower, u = dec(".2497321201"), dec(".2497321202")
    assert match(14, lower) < 0 < match(14, u)
    assert 0 in match(14, lower.union(u))
    match(10, dec(".2500004999"))
    pairs()
    for which, data, s, z in [
        (1, "-.1115 .0677 7 1e-8 .0075", ".2886", ".2903"),
        (2, "-.122 .086 9.1 1e-8 .0122", ".2594", ".2611"),
    ]:
        attack(which, data, s, "0")
        attack(which, data, z, ".001")
    attack(2, "-.11963664 .08420087 9.00761217 1e-15 .01188104", ".259464694", "0")
    attack(2, "-.12039700 .08474981 8.96922756 1e-15 .01196921", ".261165889", ".001")
    # Direct rational substitution for the P10 interpolation constant.
    Q = Fraction
    for rho in (0, 1):
        a = [0, Q(".91") * rho, 0, Q(".732") - rho, Q(".594"), 0, -Q(".352")]
        assert all(
            0 <= sum(a[i] * Q(comb(j, i), comb(6, i)) for i in range(j + 1)) <= Q(".974")
            for j in range(7)
        )
    loss = (1 - 2 * Q(1, 7) + 2 * Q(".974")) * Q("3.142") * Q(".042") ** 2 / (2 * Q("2.718") ** 2)
    assert loss < Q(".000999")
    g = [2612, 2720, 2834, 2952, 3075, 3201]
    assert all(0 < b - a <= a * Q(".042") for a, b in zip(g, g[1:]))
    print("P10 loss cap", loss, float(loss))
