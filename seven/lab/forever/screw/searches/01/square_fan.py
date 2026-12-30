"""Rational bounds for square_fan.md. Run python3 -BS square_fan.py."""
from fractions import Fraction as Q

if not __debug__:
    raise RuntimeError("Use assertions")


def n(s):
    return Q(str(s))


def H(x):
    return Q(1, 2) + x - x*x


def F(r, x):
    return (r+x)**2 - 4*H(r)*H(x)


def error_bounds():
    e = Q(2, 10**9)
    pi = n(3.14159)
    # Opposite directed edges and the diagonal area perturbation.
    assert 4*e*13*n(1.571) < Q(2, 10**7)
    assert (2*pi-Q(1, 10**6))/n(18.2)-Q(1, 10**7) > Q(1, 3)
    assert (2*e+e*e) < n(2.1)*e and n(2.1)*e+9*e*e < 3*e
    assert 6*e+4*n(1.51)*3*e+18*e*e < 30*e
    dh, dr = n(.00035), n(.00061)
    assert dh**2 > 60*e
    assert n(.867)**2 > n(.75)+3*e
    assert 2*n(.867)*dh + 60*e < dr
    assert 3*e+(dr**2+dh**2)/4 < Q(2, 10**7)
    f, l = n(.00125), Q(1, 10**7)
    assert 9*((dh**2+dr**2)/4+9*e*e) < f*f and 9*e < l
    # Bounding area perturbations in square-plane coordinates.
    assert 2*((f+l)*n(1.42)+2*l*n(1.42)) < n(.004)
    assert (l+f)*n(1.42) < n(.002)
    # Negative r cannot survive both comparisons.
    assert n(.04)*(2*n(.04)-n(.008))/(1+2*n(.04)) > n(.002)


def root_bounds():
    lo, hi = n(-.04), n(.50125)
    assert H(lo)-Q(2, 10**7) > n(.677)**2
    assert hi/n(.677) < n(.75)
    err = Q(2, 10**6)
    assert 4*(Q(2, 10**7)+Q(6, 10**9))+5*Q(6, 10**8) < err
    for a, b, x in [(lo, hi, n(-.32)), (lo, hi, n(.85)),
                    (n(.33), n(.41), n(.90)),
                    (n(.41), n(.45), n(.888)),
                    (n(.45), hi, n(.86)), (n(.45), hi, n(-.36))]:
        assert 1+4*H(x) > 0 and max(F(a, x), F(b, x)) < -err
    assert H(n(-.37)) < -Q(6, 10**9)
    x = n(1.01)
    assert x*x-2*H(x)-(2*x-4*H(x))**2/(4*(1+4*H(x))) > err
    assert (n(.16)+Q(12, 10**8))/(2*n(.677)) < n(.12)
    assert 2*n(.85)-n(.75)*n(.12) > n(1.000002)
    assert 2*n(.32)-n(.75)*n(.12) > n(.54)
    assert (n(.08)+n(.008))/n(.92) < n(.10)
    assert n(.04)*n(.54) > n(.002)
    for a, b, h, g, R, k in [
            (-.04, .33, .677, .008, .85, .80),
            (.33, .41, .84, .054, .90, .80),
            (.41, .45, .86, .08, .888, .775)]:
        a, b, h, g, R, k = map(n, (a, b, h, g, R, k))
        assert h*h < H(a)-Q(2, 10**7)
        assert 2*h*g > b-n(.32)+Q(6, 10**8)
        assert k*k > H(R)+Q(6, 10**9)
        u = (Q(500001, 10**6)-R)/k
        upper = b-n(.32)*(1-2*b)+(h-(1-2*a)*g)*u
        assert upper < -n(.004)
        print("r <=", b, "C test times 10^6, upper bound", -(-upper*10**6//1))


def narrow():
    e = Q(6, 10**8)
    assert min(H(n(.45)), H(n(.50125)))-Q(2, 10**7) > n(.864)**2
    assert (n(.45)+n(.86)-e)/(2*n(.867)) > n(.75)
    assert H(n(.86))+e < n(.79)**2
    assert (n(.50125)-n(.36)+e)/(2*n(.864)) < n(.082)
    assert n(.50125)/n(.864) < n(.581)
    assert n(.05125)/n(.864) < n(.060)
    assert (n(.86)-n(.500001))/n(.79) > n(.455)
    assert n(.864)*n(.455) > n(.393)
    assert n(.36)-n(.581)*n(.082) > n(.312)
    assert n(.45)-n(.867)*n(.06)-n(.00125) > n(.39)
    assert (n(.500001)-n(.312)+2*e)**2+(n(.06)*n(.79)+2*e)**2 < n(.195)**2
    assert (n(.312)+n(.393)-n(.00125)-e)**2 > n(.60)**2*(1+n(.581)**2+n(.06)**2)
    t = n(.17)
    assert 2*n(.60)*(t-t**3/6) > n(.195)
    assert n(.49)**2 + (n(.75)-n(.082))**2 > n(.8)**2
    assert n(.65)**2 + n(.79)**2 < 2
    assert n(.8) > 2*n(.34) and n(3.14159)/6 > n(.34)


def control():
    # Open nested bands, v=0, -.51 <= u <= -.49.
    # Bound the two roots on 100 short closed intervals.
    for i in range(4800, 4900):
        a, b = Q(i, 10000), Q(i+1, 10000)
        for x, sign in [(n(-.37), 1), (n(-.36), -1),
                        (n(.86), -1), (n(.88), 1)]:
            l = (a+x)**2 - 4*max(H(a)*H(x), H(b)*H(x))
            h = (b+x)**2 - 4*min(H(a)*H(x), H(b)*H(x))
            assert (l > 0 if sign == 1 else h < 0)
    assert H(n(.48)) > n(.865)**2
    assert (n(.48)+n(.86))/(2*n(.867)) > n(.772)
    assert (n(.49)-n(.36))/(2*n(.865)) < n(.076)
    # Bounds on oblique X, Z, U and the smaller summed side margin.
    assert n(.86)-n(.51)*n(.79) > n(.45)
    assert n(.88)-n(.49)*n(.772) < n(.505)
    # Sharpen k using the circle, not independent numerator endpoints.
    assert H(n(.88)) > n(.778)**2
    assert n(.88)-n(.49)*n(.778) < n(.5)
    assert n(.36)-n(.51)*n(.076) > n(.32)
    assert n(.48)-n(.51)*n(.867)-n(.04)*n(.37) > n(.02)
    print("control box passes")


if __name__ == "__main__":
    error_bounds()
    root_bounds()
    narrow()
    control()
    print("All square-fan bounds pass")
    import sys
    if len(sys.argv) == 2:
        sys.path.insert(0, sys.argv[1])
        from fourchain import POINTS, SCALE
        a, b, c, d = POINTS[1:8:2]
        def diff(p, q):
            return tuple(Q(x-y, SCALE) for x, y in zip(p, q))
        def dot(p, q):
            return sum(x*y for x, y in zip(p, q))
        x, y, z = diff(b, a), diff(d, a), diff(c, a)
        assert max(abs(dot(x, x)-1), abs(dot(y, y)-1), abs(dot(x, y))) < Q(2, 10**15)
        assert sum((i+j-k)**2 for i, j, k in zip(x, y, z)) < Q(4, 10**30)
        print("07 nominal square passes")
