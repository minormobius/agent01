"""Integer interval proof of the low-weight E test in credit.md."""

from functools import cache

from check import I, Q, one, rat
from thin_tips import h, half, pi, power, sech, tanh2

rho = (rat(3) - rat(5).root()) * half
eps = rat(1, 42**4)
large = rat(68, 1000)
goal = rat(455, 10000)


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


def passes(a, r, side, tip):
    u, z, t1, t2, t6, th, s1, s2 = factors(r.lo, r.hi)
    # r = min(g,1/g)^(1/4), u is r^4
    m = u if side == 1 else one
    x = a * m
    # On the W side the two edges to E give x <= h*m + eps/2.
    if tip == "W" and x.lo > (h * m + eps * half).hi:
        return True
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
    top = pi
    if tip == "W":
        # sign(t)*fold <= pi/2 - asin((x/2 - eps)/(h*sqrt(1-x*x))).
        # The asin argument increases. Use only the lower endpoint.
        x0 = I(x.lo, x.lo)
        y = (x0 * half - eps) * (h * (one - x0 * x0).root()).inv()
        if y.lo < 0:
            top = pi * half + rat(1, 1000000)
        else:
            top = pi * half - y - power(y, 3) * rat(1, 6)
    K = p + I(-pi.hi, top.hi) * q
    if tip == "E":
        return (K + rat(34, 100)).lo > 0
    credit = K + rho
    if credit.lo <= 0:
        return False
    if side == 1 and u.hi < large.lo:
        return True
    return ((r if side == 1 else one) * credit - goal).lo > 0


def run(tip, side):
    stack = [(I(0, Q), I(0, (Q + 41) // 42 if tip == "E" else Q), 0)]
    leaves = depth = 0
    while stack:
        a, r, d = stack.pop()
        if passes(a, r, side, tip):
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
    print(tip, "g<=1" if side == 1 else "g>=1", leaves, "leaves, depth", depth)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    assert (eps * rat(2) * h.inv()).hi * 10**6 < Q
    assert (rat(2) * rat(2).root() - rat(3).root() - rat(8) * rat(137, 1000)).lo > 0
    run("E", 1)
    run("W", 1)
    run("W", -1)
    assert (goal - (rat(34, 100) + rat(4) * rho) * rat(1, 42) - rat(1, 1000)).lo > 0
