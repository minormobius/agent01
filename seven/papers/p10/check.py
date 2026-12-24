"""Rational enclosures for Paper 10. No floating point or external libraries."""
from fractions import Fraction as Q
from math import isqrt, comb

if not __debug__:
    raise RuntimeError("Enable assertions")


class I:
    def __init__(self, a, b=None):
        self.a, self.b = Q(a), Q(b if b is not None else a)
        assert self.a <= self.b

    def __add__(self, y):
        y = interval(y)
        return I(self.a + y.a, self.b + y.b)

    __radd__ = __add__

    def __neg__(self):
        return I(-self.b, -self.a)

    def __sub__(self, y):
        return self + (-interval(y))

    def __rsub__(self, y):
        return -self + y

    def __mul__(self, y):
        y = interval(y)
        products = [p*q for p in (self.a, self.b) for q in (y.a, y.b)]
        return I(min(products), max(products))

    __rmul__ = __mul__

    def __truediv__(self, y):
        y = interval(y)
        assert y.a > 0
        return self * I(1/y.b, 1/y.a)

    def sqrt(self):
        assert self.a >= 0
        scale = 10**32
        def floor_root(x):
            return isqrt(x.numerator * scale**2 // x.denominator)
        return I(Q(floor_root(self.a), scale), Q(floor_root(self.b)+1, scale))


def interval(y):
    return y if isinstance(y, I) else I(y)


def small(z):
    # Enclose atan at a rational scalar by two consecutive partial sums.
    assert abs(z) <= Q(1, 2)
    a = sum((-1)**j * z**(2*j+1)/(2*j+1) for j in range(30))
    b = a + z**61/61
    return I(min(a, b), max(a, b))


pi = 16*small(Q(1, 5)) - 4*small(Q(1, 239))
assert Q("3.1415926") < pi.a < pi.b < Q("3.1415927")
root3 = I(3).sqrt()


def atan(x):
    def point(y):
        if y < 0:
            return -point(-y)
        if y > 1:
            return pi/2 - point(1/y)
        if y > Q(1, 2):
            return pi/4 + small((y-1)/(y+1))
        return small(y)
    return I(point(x.a).a, point(x.b).b)


def phi(q, r2, dot):
    n = root3*q*r2.sqrt()
    assert n.a > 0
    # atan2(n, dot), including angles on either side of pi/2
    return pi/2 - atan(dot/n)


x = I(".500001")
lo, hi = ".2497321201", ".2497321202"


def face(H, u):
    b = (x-I(1)/2)*H/(u+I(1)/2)
    c = (x/2-u)*b/(1-x/2)
    M = 1-x+x*x+b*b
    L = H*H+1+u+u*u
    S = x*x-x*u+u*u+c*c
    Q0 = (S-3*u*u).sqrt()
    h = (L-3*u*u).sqrt()
    assert u.a > 0 and (x-2*u).a > 0
    assert min(b.a, c.a, Q0.a, h.a) > 0
    assert 0 < S.a <= S.b < M.a <= M.b < L.a
    # M, L and S here denote SQUARED speeds. See the transverse
    # coordinates in the paper. Both edge angles lie in (0,pi/2).
    P = atan((x-u/2)/c) - atan((1+u/2)/H)
    R = atan((3*u/2)/Q0) - atan((3*u/2)/h)
    assert min(P.a, R.a) > 0 and max(P.b, R.b) < pi.a/2
    angles = [phi(b, M, M-3*x/2), phi(I(H), L, L+3*u/2),
              phi(c, S, (x-2*u)*(x-u/2)+c*c),
              phi(Q0, S, S+3*u*u/2), phi(h, L, L-3*u*u)]
    # Paper 9 label restricted to a small projection (no speed test).
    for t, r, marked in [(I(1), M, False), (x, M, False),
                         (u, S, False), (x, S, False),
                         (I(1), L, True), (u, L, True), (2*u, L, True)]:
        gap = r - 12*t*t
        assert gap.a > 0 if marked else gap.b < 0
    return P, R, angles, L/M, S/M


for end, sign in [(lo, -1), (hi, 1)]:
    P, R, *_ = face(14, I(end))
    assert (sign*(R-P)).a > 0
    print(end, "R-P", "< 0" if sign < 0 else "> 0")


def check(H, u, s, bounds, large, small_speed, ratio):
    P, R, angles, l2, t2 = face(H, u)
    # Full records match at the intermediate-value root. The second
    # example only needs proportionality of the inclination differences.
    if H == 14:
        assert ratio == "1" and (R-P).a < 0 < (R-P).b
    else:
        assert (P/R).a > Q(ratio)
    a = Q("3.1415926")*2/7
    A, B, C, D, E = map(Q, bounds.split())
    assert all(y.b < bound for y, bound in zip(angles, (A, B, C, D, E)))
    l, t = Q(large), Q(small_speed)
    p, q = Q(s).as_integer_ratio()
    assert l2.b**p < l**(2*q) and t2.a**p > t**(2*q)
    assert min(A, B, E) > a > max(C, D)
    first = A-a+l*(B-a)+t*(C-a)
    second = t*(D-a)+2*l*(E-a)
    total = first + Q(ratio)*second/2
    assert second < 0 and total < -Q(1, 25000)
    print("0 <=", "s <=", s, "upper bound", total)


check(14, I(lo, hi), ".1554", "1.624286 1.044929 .000025 .053482 1.047403",
      "1.541847", ".897883", "1")
check(10, I(".2500004999"), ".1659", "1.645648 1.042764 .000018 .000033 1.047599",
      "1.502220", ".891372", ".951272")


def rule(which, x, rho):
    x2 = x*x
    x3 = x2*x
    x6 = x3*x3
    if which == 1:
        return (I(".862")*x*rho-I(".29")*x*x.sqrt()+I(".975")*x2
                - I(".921")*x3*rho+I(".312")*x6)
    return (I(".91")*x*rho+I(".732")*x3-x3*rho
            + I(".594")*x2*x2-I(".352")*x6)


def reject(which, data, s, bounds, eta="0"):
    t0, t1, t2, q0, q2 = map(I, data.split())
    t = [t0, t1, t2]
    q = [q0, I(".00000001"), q2]
    r2 = [t[i]*t[i]+t[i]*t[i-1]+t[i-1]*t[i-1]+q[i]*q[i] for i in range(3)]
    assert r2[0].a > r2[1].b and r2[1].a > r2[2].b
    assert min(z.a for z in q) > 0
    r = [z.sqrt() for z in r2]
    coeff = [phi(q[i], r2[i], r2[i]+3*t[i]*t[i-1]/2)-2*pi/7 for i in range(3)]
    for i in range(3):
        j = (i+1) % 3
        slow, fast = max(i, j), min(i, j)
        z, w = -t[i-1]-t[i]/2, t[j]+t[i]/2
        delta = atan(w/q[j]) - atan(z/q[i])
        assert t[i].a == t[i].b != 0
        sign = 1 if t[i].a > 0 else -1
        x, rho = root3*sign*t[i]/(2*r[slow]), r[slow]/r[fast]
        assert 0 < x.a <= x.b < 1 and 0 < rho.a <= rho.b < 1
        coeff[slow] += sign*rule(which, x, rho)*delta
    A, B, C, l, t = map(Q, bounds.split())
    assert all(v.b < upper for v, upper in zip(coeff, (A, B, C)))
    assert coeff[0].a > 0 > C
    p, q = Q(s).as_integer_ratio()
    assert (r2[0]/r2[1]).b**p < l**(2*q)
    assert (r2[2]/r2[1]).a**p > t**(2*q)
    margin = Q(eta)
    assert A > margin >= 0
    total = (A-margin)*l+B-margin+(C-margin)*t
    assert total < -Q(7, 100000)
    print("F", which, "eta", eta, "0 <= s <=", s, "upper bound", total)


reject(1, "1 -.1115 .0677 7 .0075", ".2886",
       ".144018 .342145 -1.155656 1.785624 .518652")
reject(2, "1 -.122 .086 9.1 .0122", ".2594",
       ".146088 .378813 -1.123960 1.802587 .571418")
reject(1, "1 -.1115 .0677 7 .0075", ".2903",
       ".144018 .342145 -1.155656 1.791732 .516650", ".001")
reject(2, "1 -.122 .086 9.1 .0122", ".2611",
       ".146088 .378813 -1.123960 1.809561 .569326", ".001")

# F2 is affine in rho. Convert both endpoints to degree-six Bernstein form.
for rho in (0, 1):
    a = [0, Q(".91")*rho, 0, Q(".732")-rho, Q(".594"), 0, Q("-.352")]
    for j in range(7):
        u = sum(a[k]*Q(comb(j, k), comb(6, k)) for k in range(j+1))
        assert 0 <= u <= Q(".974")
loss = (1+2*Q(".974")-2*Q(1, 7))*Q("3.142")*Q(".042")**2/(2*Q("2.718")**2)
assert loss < Q(".000999")
print("F2 interpolation loss at 4.2% spacing <", ".000999")
grid = list(map(Q, ".2612 .2720 .2834 .2952 .3075 .3201".split()))
assert all(a < b <= Q("1.042")*a for a, b in zip(grid, grid[1:]))
print("Five adjoining intervals checked for spacing only")
