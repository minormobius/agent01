"""Use the previous independent 192-bit bar and price code at zero."""

from fractions import Fraction as F
from branches import c, probe
from tube import scale


def mid(t):
    return F(t.high + t.low, 2 * scale)


def solve():
    x = F("-.395085685647")
    y = F("-.395085685646")
    fx = mid(probe(x, c(0))[2].C)
    for i in range(4):
        _, T, A = probe(y, c(0))
        fy = mid(A.C)
        if abs(fy) < F(1, 10**19):
            break
        x, y, fx = y, y - fy * (y - x) / (fy - fx), fy
    assert abs(fy) < F(1, 10**17)
    b = A.b.F * A.D.inv()
    # At the switch the M price cancels between the two factors.
    mu = (T.gamma - T.c[4] * A.E * A.D.inv()) * A.a.inv()
    coeff = -A.G * (A.b.J - A.L * b) * T.c[4] * A.a * A.a * (2 * mu + 1) * (12 * A.j * A.D).inv()
    for name, z, n, mag in [
        ("mu", mu, 5791036607490, 13),
        ("q^3 coefficient", coeff, 2215914797694, 14),
    ]:
        assert n * scale < z.low * 10**mag <= z.high * 10**mag < (n + 1) * scale
        print("independent bar solve", name, "times 10^%d between" % mag, n, n + 1)


if __name__ == "__main__":
    solve()
