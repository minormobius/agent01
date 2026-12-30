"""Rational checks for clearance.md including the fourth-power budget.

All comparisons in this file use integers or fractions. In scalar bounds
we first cancel the required power of rho, then replace residual positive
powers by 1. This checks constants, not the underlying geometric arguments.
"""
from fractions import Fraction as F
from itertools import product

from motion import gram4


def cot(t):
    return (1-t*t)/(2*t)


def sine(t):
    return 2*t/(1+t*t)


# E / rho^3 is at most e. Rational enclosures for h and sqrt(2).
e = F(1, 10**30)
h0, h1 = F('.866'), F('.867')
r0, r1 = F('1.414'), F('1.415')


def correction():
    # Gram coordinates of p,q in the b,c,hk frame. The denominators
    # are 1+t^2 and 1+s^2. Degrees at most two in each variable.
    for t, s in product(range(-1, 2), repeat=2):
        p = t*t, 1-t*t, 2*t
        q = 1-s*s, s*s, 2*s
        assert gram4(p, q)-2*(1+t*t)*(1+s*s) == 6*t*s*(2-t*s)
    assert h0*h0 < F(3, 4) < h1*h1
    assert r0*r0 < 2 < r1*r1
    assert F(10**9, 10**40) <= e
    # Circle correction. Axial error per unit of distance tolerance.
    delta = F('0.001')
    axial = 2+delta
    radial_sq = 2+delta+axial+axial**2*delta
    assert radial_sq < F('4.1')
    assert axial+radial_sq/h0 < 8
    assert 8*502+1 < 10**4
    assert 2*10**4*(1+10**4*e) < 5*10**4
    # At least one chord is >= h and the other >= rho/2.
    assert 2*5*10**4/h0 < 2*10**5
    moved = 2*h1*2*(2*10**5)
    assert moved < 8*10**5
    spoke = moved + 2*10**4
    assert spoke < 10**9//100
    assert 2*spoke/h0 < 10**9//20
    # S(t) on [rho/4,8/rho], using S(t) = S(1/t).
    assert min(sine(F(1, 4)), sine(F(1, 8))) > F(1, 10)


def fans():
    assert 3 + 8/h0 < 20
    # At T >= 4 the sum of coefficients of (8) is 2T+2.
    # Divide by T. Use 4t/T <= 2 and allow negative products >= -2E.
    assert F(2+2*(2+F(1, 2)), 2) < 10
    assert 10*64*e < F(1, 1000)
    # On [1/2,2] and the reciprocal range [1,4].
    assert sine(F(4))/20 > F(1, 50)
    assert (8+5+8)*e/3 < 10*e
    assert F('0.003')+(8+5+8)*e < F('0.004')
    assert F('0.004')+10*e < F(1, 50)
    assert 30*50 < 10**4
    # Coefficients of (9) divided by |t|.
    assert 2*8+4*4 <= 40
    assert F(1, 800)-40*e > 10*e
    assert F(1, 800)-40*e > F(8, 3)*h1*2*e


def winding():
    assert (F(1, 200)-5*e)/3 > F(1, 1000)
    assert F(1, 1000)-6*e > 2*F(1, 10000)+20*e
    assert (F(1, 10000)-16*e)/3 > F(1, 40000)
    wrong_sign = F(8, 3)*h0/4*h0/3000
    assert wrong_sign > F('0.00001') > 24*e
    assert h0/80000 > 2*e+e/10
    assert F(1, 65) < F('0.4')**2


def same_side():
    # Front diameter bound at s = 4.
    assert F(31, 17) > 2*h1+e
    assert (r1-10**4*e)**2 > 1
    assert (13*1000)*e < F(1, 2)
    assert 26*e < F(1, 100)
    assert 10*F('0.01')+10*e < F('0.11')
    assert (2*F('0.11')/h0)**2 + F('0.01')**2 < 1
    # Median. Error in the equation for m+2sn and the square.
    assert 17/h0 < 20
    assert (1/h1-1-20*e)/8 > F('.01')
    assert 2*h1*20 + 3*16*e < 50
    assert 50 / ((2-2*h1)*2*h0) < 200
    assert F(16, 1)/F('.01')**3 < 10**8
    assert (1-F('.58')**2)**3 * 9 > 1
    assert 3*200 + 10**8*e < 1000
    # First use of (13), then the improved lower bound on Z.
    assert 4*(1/r0+(50000+1000)*e) < 3
    assert max(abs(cot(F(2, 3))), abs(cot(F(3)))) <= 2
    assert (2*(F('.2')+10*e)/h0)**2 + F('.1')**2 < 1
    assert 4*(5000+1000) <= 30000
    assert 5000 + 10**8*e <= 10000
    assert 3*30000 <= 300**2
    assert 50+(2+2*h1)*2*h1*10000 < 300**2
    assert (2*10000+16*e)/F('.8') < 30000
    assert 2*h1*30000*F(1, 10**15)+2*300 < 1000
    assert 4*1000**2*e < F(1, 4)


def opposite_sides():
    # ts = 2 and both squares bounded by 2+10^4 E.
    tol = F(1, 10**12)
    assert 4/(2+10**4*e) > 2-tol
    assert 2+10**4*e < 2+tol
    assert tol+20*e < 10*tol
    assert cot(r1) > F('-.36') and cot(r0) < F('-.35')
    # (1+C(s))/S(s) = 1/s
    assert F('.70') < 1/r1 < 1/r0 < F('.72')
    assert (30*tol+10*e)*1000 < F('.01')
    assert cot(F(-3, 4)) > F('-.34')
    assert cot(F(-8, 3)) > F('1.1')
    assert (50*tol+10*e)*1000 < F('1.1')-F('.72')
    assert F('1.1')/2-F('.36') > F('.18')
    assert (10+h1)/F('.18') < 100
    assert F('.36')*100+3 < 40
    assert 2*(40+h1) < 100


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    for test in (correction, fans, winding, same_side, opposite_sides):
        test()
        print(test.__name__, 'passes')
