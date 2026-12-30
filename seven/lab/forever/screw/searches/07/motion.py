"""Exact algebra in motion.md. Python 3.10+, standard library only.

Clear all denominators before testing. The largest univariate degree
is six, so seven distinct evaluations certify each polynomial identity.
Direction components are linear and are tested on a basis.
"""

from fractions import Fraction as Qn

from check import K, cross, dot, root, sub


def scale(t, u):
    return tuple(t*x for x in u)


def add(u, v):
    return tuple(x+y for x, y in zip(u, v, strict=True))


def gram4(a, b):
    """Four times the Euclidean dot product in basis b, c, h k of §2."""
    x, y, z = a
    u, v, w = b
    return 4*x*u + 4*y*v + 2*(x*v+y*u) + 3*z*w


def fan(t):
    b, c, vertical = (1, 0, 0), (0, 1, 0), (0, 0, 1)
    T = t*t
    # P and Q are p and q multiplied by their quadratic denominators.
    a, e = 1+T, 4+T
    P, Q = (T, 1-T, 2*t), (T-4, 4, 4*t)
    assert gram4(P, P) == 4*a*a and gram4(Q, Q) == 4*e*e
    assert gram4(b, P) == 2*a and gram4(c, Q) == 2*e
    assert gram4(P, Q) == 2*a*e
    assert add(scale(e, b), Q) == scale(2, add(P, scale(a, c)))
    # Determinants in this basis equal physical determinants divided
    # by h², so G_i = a e g_i / h. Degree at most four.
    for d in (b, c, vertical):
        u, v, w = d
        g1 = e*dot(cross(b, P), d)
        g2 = dot(cross(P, Q), d)
        g3 = a*dot(cross(Q, c), d)
        z = a*e*w
        assert g1 == e*((1-T)*w - 2*t*v)
        assert g3 == a*((T-4)*w - 4*t*u)
        assert g2 == z + g1 + g3
        # Equations (3) and (4) after multiplying by a e / h.
        axial = -2*t*a*e*(2*u+v)
        assert axial == 3*z + (T+1)*g1 + (T+4)*g3
        assert axial == 3*g2 + (T-2)*g1 + (T+1)*g3
        assert -4*t*a*e*(u+v) == (T+2)*g2 + T*g1 + 2*g3
    # The cotangent sum at parameters t and 2/t, multiplied by 4t.
    assert 2*(1-T) + (T-4) == -(T+2)


def median(s):
    # Coordinates in the orthonormal frame at C of §4, scaled by 2a.
    r = root(3)
    a, delta = 1+s*s, 2*s*s-1
    A, B = (r*a, -a, 0), (r*a, a, 0)
    L, R = (r, K(-delta), r*(2*s)), (r, K(delta), r*(2*s))
    for end, tip in ((A, L), (B, R)):
        assert dot(tip, tip) == K(4*a*a)
        assert dot(end, tip) == K(2*a*a)
    assert sub(L, R) == (K(0), K(-2*delta), K(0))
    for m, n in ((1, 0), (0, 1)):
        W = (m, 0, n)
        assert dot(L, W) == dot(R, W) == r*(m+2*s*n)
        assert add(cross(L, W), cross(W, R)) == scale(K(2*delta), (-n, 0, m))


def discriminant(m):
    # After substituting n² = 1−m² these polynomials have degree two.
    r = root(3)
    disc = 3*(1-m*m) + r*m - 1
    assert disc == (K(2)-r*m)*(r*m+1)
    assert K(1-m*m - 2*m*m) == (K(1)-r*m)*(r*m+1)


def boundary():
    """Constants for lift.md §3, writing w = x sqrt(2)."""
    def cot(x):
        # sqrt(2) times K(w)
        return Qn(1-2*x*x, 2*x)

    s, u, v = 1, Qn(-1, 2), -2
    assert 2*u*v == 2
    assert cot(u) == cot(s) == Qn(-1, 2)
    assert cot(v) == Qn(7, 4)
    cosine, sine_over_root2 = Qn(-1, 3), Qn(2, 3)
    assert cosine/sine_over_root2 == cot(s)
    assert (1+cosine)/sine_over_root2 == 1 < cot(v)
    assert cot(s) + cot(v)/2 == Qn(3, 8) > 0
    # At C write d = x CA + y CB + z k. Divide the axial identity
    # by h. The two inward components divided by h are y and x.
    for x, y in ((1, 0), (0, 1)):
        assert gram4((x, y, 0), (0, 1, 0)) == 4*y + 2*x


def main():
    for t in range(-3, 4):
        fan(t)
        median(t)
        discriminant(t)
    boundary()
    print('fan, axial and radial identities, median, discriminant and boundary pass')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    main()
