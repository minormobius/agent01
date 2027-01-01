"""Exact identities for strict334.md. Standard library, assertions required."""

from fractions import Fraction
from itertools import product

from check import K, cross, dot, root, sub
from motion import add, scale
from regular334 import contacts, front
from three334 import patch


def q(n, d=1):
    return K((Fraction(n, d),) + (0,) * 7)


one, half, zero = K(1), q(1, 2), K(0)
g, h = half * root(2), half * root(3)
e1, e2, w = (one, zero, zero), (zero, one, zero), (zero, zero, one)
basis = (e1, e2, w)
origin = (zero, zero, zero)


def incidence():
    faces = patch()
    # A,V,I,j = A',B',X',x'. U denotes A.
    assert {"AVI", "AIZ", "AZC", "CZW", "CWY", "CYB", "BYX", "BXU"} <= faces
    assert {"CBy", "Cyz", "CzA", "BNy", "BxN", "BUx", "AzM", "AMj", "AjV"} <= faces
    edges = {"".join(sorted(f[:2])) for f in faces}
    assert "AB" not in edges
    for group in ("ACZ BCY", "BCy ACz Cyz"):
        for f in group.split():
            assert all("".join(sorted((f[i - 1], f[i]))) in edges for i in range(3))


def median():
    # Median frame, C=0.
    A, B = (h, -half, zero), (h, half, zero)
    L, R = (
        (h * q(1, 3), -half, root(6) * q(1, 3)),
        (h * q(1, 3), half, root(6) * q(1, 3)),
    )
    assert dot(L, R) == half and dot(L, A) == dot(R, B) == half
    assert dot(L, L) == dot(R, R) == one
    for upper in (False, True):
        m, n = (
            (-root(3) * q(1, 3), root(6) * q(1, 3))
            if upper
            else (root(3) * q(5, 9), root(6) * q(1, 9))
        )
        W = (m, zero, n)
        assert dot(W, W) == one and dot(W, L) == dot(W, R) == half
        if upper:
            assert m == -g * n
            continue
        for a, l in ((A, L), (B, R)):
            n3, n4 = cross(a, l), cross(l, W)
            assert dot(n3, n4) == q(-7, 12)
            assert dot(n4, a) == (-one if a == A else one) * root(2) * q(1, 3)
            d = sub(l, scale(2, a))
            assert dot(d, l) == dot(d, n3) == zero
            assert dot(l, sub(l, a)) == half
            for i, v in product(range(3), basis):
                va, vc, vl = [v if i == j else origin for j in range(3)]
                # Balance difference as an exact combination of bars.
                bars = (
                    2 * dot(a, sub(vc, va))
                    + 2 * dot(sub(l, a), sub(va, vl))
                    + dot(l, sub(vl, vc))
                )
                assert bars == dot(d, sub(scale(2, va), add(vc, vl)))


def rim():
    # ABC normal w in the local A' frame.
    b, c = e1, (half, h, zero)
    X = scale(q(1, 3), add(sub(scale(2, b), c), scale(2 * root(2) * h, w)))
    Z = scale(q(1, 3), add(sub(scale(2, c), b), scale(2 * root(2) * h, w)))
    assert dot(X, X) == dot(Z, Z) == one and dot(X, Z) == half
    assert dot(X, c) == dot(Z, b) == zero and dot(X, b) == dot(Z, c) == half
    n1, n2, n3 = cross(b, X), cross(X, Z), cross(Z, c)
    assert dot(n3, scale(-1, X)).positive() and dot(n1, scale(-1, Z)).positive()
    # Products with b,c and D at t^2=2. N_i have length h.
    for d in basis:
        assert -4 * root(2) * h * h * dot(b, d) == 3 * dot(add(n2, n3), d)
        assert -4 * root(2) * h * h * dot(c, d) == 3 * dot(add(n1, n2), d)
        assert -2 * root(2) * dot(add(c, Z), d) == dot(
            add(scale(6, n1), scale(2, n3)), d
        )
    return b, c, X


def negative(b, c, X):
    d = scale(-1, X)
    e = scale(root(2), sub(b, scale(half, add(X, c))))
    assert cross(c, e) == d and dot(e, e) == one
    assert g.positive()
    # Section 3. Expand the gaps in the chain in nonnegative factors.
    slope = one - q(2, 3) * g
    floor = 5 * g * q(1, 6) - half
    assert slope.positive() and (floor - q(1, 12)).positive()
    for D, P, J in product((zero, one), repeat=3):  # multilinear identities
        lower = half * g - slope * J
        assert P - D * J - (D * P - J) == (one - D) * (P + J)
        assert D * P - J - lower == D * (P - g) + g * (D - half - q(2, 3) * J)
        assert lower - floor == slope * (half - J)
    # Astra's u = sqrt(2), v = 0 counterexample to the old intercept g.
    endpoint = add(
        scale(q(1, 3), sub(scale(2, c), b)), scale(-q(2, 3) * root(2) * h, w)
    )
    value = dot(endpoint, c) * dot(endpoint, d) - dot(c, d)
    assert (
        value == q(5, 12) and (g - value).positive() and (value - half * g).positive()
    )
    assert (2 * g - one).positive() and (3 * one - 2 * root(2)).positive()
    # Use scaled p,j. Grid size exceeds each polynomial degree.
    grid = [q(i, 4) for i in range(7)]
    for u, v in product(grid, repeat=2):
        U, G = one + u * u, one + v * v
        p = add(add(scale(one - u * u, b), scale(u * u, c)), scale(-2 * u * h, w))
        j = add(add(scale(v * v, b), scale(one - v * v, c)), scale(-2 * v * h, w))
        assert dot(p, p) == U * U and dot(j, j) == G * G
        assert dot(p, c) == U * half and dot(j, b) == G * half
        assert dot(cross(c, p), d) == h * root(6) * q(1, 3) * (
            one - u * u + root(2) * u
        )
        assert dot(cross(j, b), d) == h * root(6) * q(1, 3) * (
            one - v * v - root(2) * v * half
        )
        # Projection of j along -X, with signed parameter a=-v.
        along = scale(3 * g * v, d)
        assert sub(j, along) == add(
            scale(v * v + root(2) * v, b), scale(one - v * v - g * v, c)
        )
        assert dot(p, e) == g * (one - u * u) + u
        assert 2 * dot(p, d) == u * u - one + 2 * root(2) * u
        assert dot(j, c) == one - v * v * half and dot(j, e) == v + g * v * v
        assert 2 * dot(j, d) == v * (2 * root(2) - v)
        assert 2 * dot(p, j) == U * G + 3 * u * v * (2 * one - u * v)
        assert dot(cross(p, j), d) == dot(p, c) * dot(j, e) - dot(p, e) * dot(j, c)
        n = cross(p, j)
        assert dot(cross(p, n), d) == dot(p, j) * dot(p, d) - U * U * dot(j, d)
        assert dot(cross(n, j), d) == dot(p, j) * dot(j, d) - G * G * dot(p, d)


def contact(b, c, X):
    # Endpoint substitutions for return334 sections 2 through 5.
    ct, st = q(-1, 3), 2 * root(2) * q(1, 3)
    z_front = scale(q(1, 3), add(sub(scale(2, c), b), scale(2 * root(2) * h, w)))
    combo = sub(scale(half * (one - ct), X), scale(ct, z_front))
    assert combo[0] == q(1, 3) and combo[1] == zero and combo[2].positive()
    # At B the paired spoke is the reflection in the bisector.
    y_front = sub(z_front, scale(2 * dot(z_front, b) - one, b))
    assert dot(sub(y_front, b), scale(-1, b)) == zero
    # The positive beta = pi/2 crossing, multiplied by 1/v.
    z = add(scale(half, c), scale(h, w))
    hD = sub(b, scale(half, c))
    den = st - 2 * ct
    coeff = q(3, 4) * den + st * q(1, 4) - half
    assert den.positive() and coeff.positive() and st.positive()
    assert add(scale(den, hD), scale(st, z)) == add(scale(coeff, b), X)
    assert dot(cross(X, b), z) != zero
    # Negative beta has p/sigma <= g/4.
    assert (q(1, 3) - g * q(1, 4)).positive()
    assert (4 * h * h * h * h * st * st - q(1, 4) - g * g * q(1, 16)).positive()


def symmetric():
    # w now denotes the spoke CW. Flip also reverses the link order.
    A, B = (g, -half, -half), (g, half, -half)
    X = (2 * g, zero, zero)
    Y, Z = add(B, w), add(A, w)
    assert cross(Y, Z) == (half, zero, -g)
    assert sub(Y, Z) == e2
    for sign, O, T in ((1, B, Y), (-1, A, Z)):
        n = scale(sign, cross(T, O))
        assert n == (-half, sign * g, zero)
        assert dot(n, w) == dot(n, O) == zero
        assert dot(w, O) == -half
        middle = scale(sign, cross(w, sub(X, O)))
        assert dot(middle, O) == g and dot(middle, w) == zero
        # Coefficients on the basis rho,lambda and arbitrary d at y or z.
        for j in range(5):
            rho, lam = K(int(j == 0)), K(int(j == 1))
            d = basis[j - 2] if j >= 2 else origin
            vc = scale(-rho, w)
            vo = add(scale(lam, O), scale(2 * lam - rho, w))
            assert dot(O, sub(vo, vc)) == zero
            bars = dot(T, sub(d, vc)) - half * dot(w, sub(d, vo))
            assert 3 * sign * d[1] + 3 * half * lam - 4 * g * dot(n, d) == 2 * bars


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    incidence()
    median()
    b, c, X = rim()
    negative(b, c, X)
    contact(b, c, X)
    symmetric()
    front()
    contacts()
    print(
        "334 equality: two balances, back tests, both tip velocities and symmetric exits pass"
    )
