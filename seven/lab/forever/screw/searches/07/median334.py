"""Exact identities and outward interval cover for median334.md. Run with assertions."""

from fractions import Fraction as F
from itertools import product

from back334 import B, C, P, R, trig
from check import sub
from motion import add, gram4, scale
from neighbor import point, q, span, split
from seam334 import det
from three334 import patch
from tips334 import boundary, changes


def incidence():
    faces = patch()
    assert {"AVI", "AIZ", "AZC", "CZW", "CWY", "CYB", "BYX", "BXU"} <= faces
    # A,V,I,j = A',B',X',x'. U = unprimed A.
    for edge, opp in (
        ("yB", "AIZ"),
        ("yz", "AVI"),
        ("yN", "AjV"),
        ("yB", "CzA"),
        ("AV", "Cyz"),
        ("Aj", "Cyz"),
    ):
        assert any(edge in (s[:2], s[:2][::-1]) for s in faces)
        assert set(edge).isdisjoint(opp) and opp in faces
    # With a regular back only the rim hinges might shut at C.
    assert list(changes("AZWYByz", "AB")) == [""]
    # y=A. At B the hinges on A and y are isolated. At C a
    # change across CA' requires Cz as well. A'z must then change.
    assert list(changes("CYXUxNy", "Uy")) == [""]
    assert all("A" not in p or "z" in p for p in changes("AZWYByz", "Ayz"))
    assert all("C" not in p or "z" in p for p in changes("VIZCzMj", "VCzMj"))
    # After fixing CA' and ruling out x'=z, either M != B or x' != X.
    for allowed in ("Vz", "zj"):
        assert list(changes("VIZCzMj", allowed)) == [""]


def front(s, n):
    boundary(2 / s)
    ct, st = trig(2 / s)
    cs, ss = trig(s)
    assert (1 + ct + cs) * 12 * s == (2 * ss - st) * (s**4 - s * s + 4)
    assert (1 + cs) / ss + ct / st == s / 4
    # In median coordinates write x,z in units of 1/sqrt(3).
    # The physical determinant is det/3. W here need only satisfy L.W=1/2.
    a = 1 + s * s
    m = a - 2 * s * n
    A = (F(3, 2), F(-1, 2), 0)
    L = (F(3, 2) / a, (1 - 2 * s * s) / (2 * a), 3 * s / a)
    W = (m, 0, n)
    assert -det(L, W, A) == 3 * (s - n) / 2
    assert (s - n) ** 2 - (2 - m) * (1 + m) == m * m + n * n - 3
    # y above A' in the double contact. Cancel the f component.
    X, Z = P(ct, st), R(cs, ss)
    D = add(scale((1 - cs) / 2, X), scale(-ct, Z))
    assert D[1] == 0 and D[0] == (1 - cs) / 4 - ct * (1 + 3 * cs) / 4
    # beta = pi/2. Rescale D0 + r z = u b + v X by h/v.
    z = R(F(0), F(1))
    hn = sub(B, scale(F(1, 2), C))
    v_inv = st - 2 * ct
    assert add(scale(v_inv, hn), scale(st, z)) == add(
        scale((3 * v_inv + st - 2) / 4, B), X
    )


def forms(u, w):
    # All numerators in the end test. Each triple acts on (P,V,1).
    u2, w2 = u * u, w * w
    U, G = 1 + u2, 1 + w2
    N = 1 + u2 + w2 - 2 * u2 * w2 + 6 * u * w
    A = 2 + 2 * u2 + 2 * w2 - u2 * w2 + 6 * u * w
    B0 = 1 + u2 + w2 + 4 * u2 * w2 - 6 * u * w
    T = (2 * w * u2 - 2 * u * (1 - w2), 2 * w * (1 - u2) - 2 * u * w2, u2 + w2 - 1)
    Z = (u2 - 2, 1 + u2, 3 * u)
    X = (-1 - w2, 2 - w2, 3 * w)
    return U, G, N, A, B0, T, Z, X


def identities(u, w):
    U, G, N, A, B0, T, Z, X = forms(u, w)
    z = scale(U, R(*trig(-u)))
    x = scale(G, P(*trig(-w)))
    assert gram4(z, x) == 2 * N
    assert A == U * G + N and B0 == 2 * U * G - N
    for i, d in enumerate(((-1, 0, 0), C, (0, 0, -1))):
        assert T[i] == det(z, x, d)
        assert 2 * Z[i] == gram4(z, d) and 2 * X[i] == gram4(x, d)
        assert det(C, z, d) == (2 * u, 0, 1 - u * u)[i]
        assert det(x, B, d) == (0, -2 * w, 1 - w * w)[i]


def returning(beta, alpha, v):
    # Negative beta in the signed convention. Use a generic angle v for
    # the turn from x to N. All coordinates here are in b,c,hk.
    co, si = trig(-beta)
    p, sigma = -co, -si
    z = R(co, si)
    for i, d in enumerate(((-1, 0, 0), C, (0, 0, 1))):
        assert gram4(d, z) == (3 * p - 1, 2, -3 * sigma)[i]
    # Special Cz fold and N=C. Clear the h denominators. The k
    # coordinate is linear in sin(delta), so test that factor separately.
    D = sub(B, scale(F(1, 2), C))
    for j in (F(0), F(1)):
        assert scale(3, P(F(1, 3), -j)) == add(
            D, add(scale(3 * (1 - j) / 2, C), scale(3 * j, R(F(0), F(-1))))
        )
    # Project d=-n into f,k. Verify the signed ray intersection for
    # psi=alpha+turn, including its b coefficient. Multiply by h*sin(turn).
    ca, sa = trig(alpha)
    ct, st = trig(v)
    cp, sp = ca * ct - sa * st, sa * ct + ca * st
    r = p * ca - sigma * sa / 2
    w = p * cp - sigma * sp / 2
    hd = add(scale(sigma, D), (0, 0, -p))
    assert add(scale(st, hd), scale(r, P(cp, sp))) == add(
        scale(3 * st * sigma / 4 + (r - w) / 2, B), scale(w, P(ca, sa))
    )


def impossible(rows):
    # P,V >= 0, so round *each coefficient* up. Drop the common
    # scale. Eliminate P between all lower and upper bounds, then V.
    ints = [tuple(point(c).hi for c in row) for row in rows]
    neg = [(a, b, c) for a, b, c in ints if a < 0]
    pos = [(a, b, c) for a, b, c in ints if a > 0]
    pairs = [(b, c) for a, b, c in ints if a == 0]
    pairs.extend((a * e - d * b, a * f - d * c) for a, b, c in pos for d, e, f in neg)
    return any(b == 0 and c < 0 for b, c in pairs) or any(
        b * f < e * c for b, c in pairs if b > 0 for e, f in pairs if e < 0
    )


def excluded(u, w, apex):
    U, G, N, A, B0, T, Z, X = forms(u, w)
    if min(A.lo, B0.lo) <= 0:
        return False  # Includes the possible z=x' exception.
    D = N * (2 * U * G).reciprocal()
    J = (A * B0.reciprocal()).sqrt()
    base = [
        (2 * u, 0, 1 - u * u),
        (0, -2 * w, 1 - w * w),
        (0, 1, q(-3, 10)),
        (1, -1, q(-17, 100)),
        (-1, 2, 0),
        (0, -1, q(5, 4)),
    ]
    if apex:
        base.extend([(3, -2, q(-176, 100)), (0, 1, q(-44, 100))])
    for sign in (-1, 1):
        rows = base.copy()
        for left, right, a, b in ((Z, X, G, U), (X, Z, U, G)):
            rows.append(
                [
                    t + sign * q(4, 3) * J * (D * a * i - b * j)
                    for t, i, j in zip(T, left, right, strict=True)
                ]
            )
        if not impossible(rows):
            return False
    return True


def cover(apex):
    todo = [(span(q(141, 100), q(52, 10)), span(point(0), q(3, 4)), 0)]
    count = 0
    while todo:
        u, w, depth = todo.pop()
        if excluded(u, w, apex) or (
            not apex and excluded(2 * u.reciprocal(), w, False)
        ):
            count += 1
            continue
        assert depth < 32, (u.lo, u.hi, w.lo, w.hi)
        if depth % 2:
            todo.extend((r, w, depth + 1) for r in split(u))
        else:
            todo.extend((u, r, depth + 1) for r in split(w))
    return count


if __name__ == "__main__":
    assert __debug__
    incidence()
    grid = [F(i, 5) for i in range(1, 14)]
    for a, b in product(grid, repeat=2):
        front(a, b)
        identities(a, b)
        for turn in grid:
            returning(a, b, turn)
    print(
        "median334: algebra and incidences passed. Two-end and one-end boxes",
        cover(False),
        cover(True),
    )
