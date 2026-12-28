"""Integer interval proof of the low-weight E test in credit.md."""

from functools import cache

from check import I, Q, one, rat
from thin_tips import h, half, pi, power, sech, tanh2

rho = (rat(3) - rat(5).root()) * half
tiny = rat(1, 42**4)
small = rat(1, 200)
large = rat(68, 1000)
goal = rat(455, 10000)
strong = rat(182, 1000)


def fractional_power(x):
    # x^(19/12), at nonnegative endpoints including zero
    def down(t):
        if t == 0:
            return 0
        k = t * Q**11
        a = 1 << ((k.bit_length() + 11) // 12)
        while True:
            b = (11 * a + k // a**11) // 12
            if b >= a:
                break
            a = b
        assert a**12 <= k < (a + 1) ** 12
        return a

    return power(I(down(x.lo), down(x.hi) + 1), 19)


@cache
def factors(q0, q1):
    q = I(q0, q1)
    r = q * q
    u = r * r
    v = u * u

    def sec(y):
        return I(sech(I(y.lo, y.lo)).lo, sech(I(y.hi, y.hi)).hi)

    return (u, r, tanh2(u), tanh2(v), tanh2(power(v, 3)), tanh2(r), sec(u), sec(q))


def kernel_box(a, r, side, tip, wide, refine=False, ceiling=None):
    eps = small if wide else tiny
    u, z, t1, t2, t6, th, s1, s2 = factors(r.lo, r.hi)
    # r = min(g,1/g)^(1/4), u is r^4
    m = u if side == 1 else one
    x = a * m
    # On the W side the two edges to E give x <= h*m + eps/2.
    if tip == "W" and x.lo > (h * m + eps * half).hi:
        return None
    w = a * z
    p = one + rat(side, 10000) * (
        rat(9182) * t1
        - rat(482) * t2
        + rat(313) * t6
        + a * (rat(4732) * th - rat(643) * t2)
        - rat(4292) * a * a * t6
    )
    q = rat(1, 10000) * (
        -rat(10686) * fractional_power(w)
        + rat(1436) * power(w, 4)
        + rat(1648) * a
        + rat(520) * power(a, 3)
        - (rat(14783) * s1 * a + (rat(11094) + rat(4933) * s2) * a * a) * pi.inv()
    )
    top = pi if ceiling is None else ceiling
    if tip == "W":
        # sign(t)*fold <= pi/2 - asin((x/2 - eps)/(h*sqrt(1-x*x))).
        # The asin argument increases. Use only the lower endpoint.
        x0 = I(x.lo, x.lo)
        y = (x0 * half - eps) * (h * (one - x0 * x0).root()).inv()
        if y.lo < 0:
            top = pi * half + (rat(12, 1000) if wide else rat(1, 1000000))
        else:
            top = pi * half - y - power(y, 3) * rat(1, 6)
            if refine:
                top = top - power(y, 5) * rat(3, 40) - power(y, 7) * rat(5, 112)
    return p + I(-pi.hi, top.hi) * q


def passes(a, r, side, tip, wide):
    K = kernel_box(a, r, side, tip, wide)
    if K is None:
        return True
    u = factors(r.lo, r.hi)[0]
    m = u if side == 1 else one
    if tip == "E":
        return (K + rat(56 if wide else 34, 100)).lo > 0
    credit = K + rho
    if credit.lo <= 0:
        return False
    if side == 1 and u.hi < large.lo:
        return True
    if wide:
        return (m * credit - rat(12, 1000)).lo > 0
    if m.hi >= strong.lo and (m * credit - rat(24, 1000)).lo <= 0:
        return False
    return ((r if side == 1 else one) * credit - goal).lo > 0


def run(tip, side, wide):
    width = small.root().root().hi if wide else (Q + 41) // 42
    stack = [(I(0, Q), I(0, width if tip == "E" else Q), 0)]
    leaves = depth = 0
    while stack:
        a, r, d = stack.pop()
        if passes(a, r, side, tip, wide):
            leaves += 1
            depth = max(depth, d)
            continue
        assert d < 52, (a.lo / Q, r.lo / Q, d, side, tip)
        if a.hi - a.lo > r.hi - r.lo:
            mid = (a.hi + a.lo) // 2
            stack.extend((b, r, d + 1) for b in (I(a.lo, mid), I(mid, a.hi)))
        else:
            mid = (r.hi + r.lo) // 2
            stack.extend((a, b, d + 1) for b in (I(r.lo, mid), I(mid, r.hi)))
    print(
        "wide" if wide else "tiny",
        tip,
        "g<=1" if side == 1 else "g>=1",
        leaves,
        "leaves, depth",
        depth,
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    assert (tiny * rat(2) * h.inv()).hi * 10**6 < Q
    assert (rat(2) * rat(2).root() - rat(3).root() - rat(8) * rat(137, 1000)).lo > 0
    assert (small * rat(2) * h.inv()).hi * 1000 < 12 * Q
    for wide in (True, False):
        run("E", 1, wide)
        run("W", 1, wide)
        run("W", -1, wide)
    assert (
        rat(12, 1000) - (rat(56, 100) + rat(4) * rho) * small - rat(15, 10000)
    ).lo > 0
    assert (rat(2) * rat(2).root() - rat(3).root() - rat(6) * strong).lo > 0
    assert (goal - (rat(34, 100) + rat(4) * rho) * rat(1, 42) - rat(1, 1000)).lo > 0
