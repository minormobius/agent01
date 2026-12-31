"""Implicit rates and the exceptional burst. Combine one-variable dual numbers with enclosure arithmetic."""

from unittest.mock import patch
from fractions import Fraction as F
from types import SimpleNamespace
import price07
from tube import zero, one, scale, cell
from curve import solve
from rates import rates
from sweep import tangent


class Dual:
    def __init__(self, v, d=zero):
        self.v, self.d = v, d

    @property
    def low(self):
        return self.v.low

    @property
    def high(self):
        return self.v.high

    def __add__(self, x):
        if isinstance(x, int):
            return Dual(self.v + x, self.d)
        return Dual(self.v + x.v, self.d + x.d)

    __radd__ = __add__

    def __neg__(self):
        return Dual(-self.v, -self.d)

    def __sub__(self, x):
        return self + (-x)

    def __rsub__(self, x):
        return -self + x

    def __mul__(self, x):
        if isinstance(x, int):
            return Dual(self.v * x, self.d * x)
        return Dual(self.v * x.v, self.d * x.v + self.v * x.d)

    __rmul__ = __mul__

    def inv(self):
        y = self.v.inv()
        return Dual(y, -self.d * y * y)

    def sqrt(self):
        y = self.v.sqrt()
        return Dual(y, self.d * (2 * y).inv())


def track(r, index):
    y, g = solve(r, "active")
    v = tangent(g)
    # Run the independent moving-edge solves with scalar inputs lifted to dual numbers.
    z = Dual(zero)
    with patch.multiple(price07, zero=z, one=Dual(one), half=Dual(price07.half)):
        t = price07.system([Dual(x, d) for x, d in zip(y, v[:5], strict=True)], z)
        b = t.base(0)
    j = t.j[11]
    C = t.c[11]
    P = b.F - C * b.J * j.inv()
    test = C if index == 1 else P
    return SimpleNamespace(y=y, b=b, t=t, res=test)


def verify(index, lft, rgt):
    R = cell(lft, rgt)
    s = track(R, index).res.d
    assert s.low > 0 if index == 1 else s.high < 0
    mid = price07.c((F(lft) + F(rgt)) / 2)
    offset = -track(mid, index).res.v * s.inv()
    lo, hi = F(mid.low + offset.low, scale), F(mid.high + offset.high, scale)
    assert F(lft) < lo < hi < F(rgt)
    a = track(cell(lo, hi), index)
    assert a.res.low <= 0 <= a.res.high
    print("Root", index, a.y[3].endpoints(19), "derivative", a.res.d.endpoints(12))
    v = a.t
    b = a.b
    C, G, j, L = v.c[11].v, v.alpha[11].v, v.j[11].v, (1 + v.j[3] + v.j[11]).v
    D = (1 + sum(v.c[i] for i in price07.ids) + v.c[4]).v
    h = v.h.v
    c4 = v.c[4].v
    lam = rates(a.y, "active", 0).a
    if index == 1:
        gain = (b.J.v - L * b.F.v * D.inv()) * (h * j * D).inv()
        jump = a.res.d * gain
        shift = -lam * lam * c4 * G * a.res.d.inv()
        # Identity at the onset of the burst.
        print(
            "First jump, switch spacing, exceptional excess in 1e-11",
            *(x.endpoints(11) for x in (jump, shift, jump * shift)),
        )
        E = (v.gamma - 1 + sum(v.alpha[i] for i in price07.ids)).v
        # At C=0 the expression has a removable singularity.
        m = v.alpha[1].v * v.c[1].v.inv()
        M = E - m * D - G * L * j.inv()
        a1 = v.gamma.v - m * c4
        z = M * c4 * (a1 * D).inv()
        print("dR/a at the first root", z.endpoints(11))
    else:
        m = (v.alpha[1] * v.c[1].inv()).v
        jump = -lam * lam * c4 * (G * C.inv() - m) * a.res.d * (h * D).inv()
        print("Second jump coefficient in 1e-8", jump.endpoints(8))


def burst():
    from itertools import product
    from scipy.optimize import linprog
    import numpy as np

    # Normalize Delta=1. Every suffix of a finite block contributes one row.
    for k, r in product(range(1, 18), [F(1, 8), F(2, 3), F(999, 1000)]):
        A = np.eye(k) + np.triu(np.full((k, k), float(r)), 1)
        lp = linprog(-np.ones(k), A, np.ones(k))
        target = (1 - (1 - r) ** k) / r
        assert lp.success and abs(lp.fun + float(target)) < 1e-8
    print("Unit-slope burst LP, 51 lengths/weights, error < 1e-8")


if __name__ == "__main__":
    verify(1, "-.395085685646504", "-.395085685646503")
    verify(2, "-.389831143897646", "-.389831143897645")
    burst()
