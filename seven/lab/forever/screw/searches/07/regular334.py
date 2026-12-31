"""Exact checks for regular334.md, using the quadratic field in check.py."""

from fractions import Fraction as F

from check import K, cross, dot, root, sub
from motion import add, scale

# Each point and spoke is scaled by 6. A normal is scaled by 36.
r = root(2)
a = (3 * r, K(-3), K(-3))
b = (3 * r, K(3), K(-3))
c = (K(0), K(0), K(0))
w = (K(0), K(0), K(6))
Z, Y = add(a, w), add(b, w)
X = (6 * r, K(0), K(0))
n = cross(Y, b)


def norm2(x):
    return dot(x, x)


def front():
    # Twice the numerators in A.Y and B.Z over 1+s^2.
    for t in range(2, 5):  # t=s^2. Affine expressions after clearing.
        assert F(3, 2) - F(2 * t - 1, 2) == 2 - t
        assert (2 * t - 1) - (1 + t) == t - 2
    # Rim normal, scaled by sqrt(3).
    normal = (K(1), K(0), r)
    assert cross(a, b) == scale(18, normal)
    assert norm2(normal) == K(3)
    for i, j, k in [(a, b, X), (a, c, Z), (b, c, Y)]:
        assert norm2(sub(j, i)) == norm2(sub(k, i)) == norm2(sub(k, j)) == K(36)
        other = next(p for p in (a, b, c) if p not in (i, j))
        # cos = -1/3 and positive sine around each edge.
        assert dot(sub(scale(2, k), add(i, j)), sub(scale(2, other), add(i, j))) == K(
            -36
        )
        assert dot(k, normal) == 6 * r
    assert norm2(w) == K(36) and dot(w, normal) == 6 * r
    assert dot(a, w) == dot(b, w) == K(-18)
    assert dot(Z, w) == dot(Y, w) == K(18)
    for O, T, J, sign in [(a, Z, sub(b, a), 1), (b, Y, sub(a, b), -1)]:
        U, V, R = sub(X, O), sub(T, O), sub(c, O)
        assert V == w and dot(w, J) == K(0)
        n1, n2, n3 = (scale(sign, cross(i, j)) for i, j in [(J, U), (U, V), (V, R)])
        assert dot(n1, w) == -108 * r
        assert dot(n2, w) == dot(n3, w) == K(0)
        assert norm2(cross(n2, n3)).positive()
        # l,p in the horizontal -x direction, q along J. Test linear
        # identities on the affine basis for each vector separately.
        for l in (0, 1):
            vx = add(scale(-6 * l, (K(1), K(0), K(0))), scale(sign, (K(0), K(3), K(0))))
            for p, q in ((0, 0), (1, 0), (0, 1)):
                vf = (K(-6 * p), K(6 * q * sign), K(3))
                assert sign * dot(cross(vx, J), w) == K(-216 * l)
                assert sign * dot(cross(vf, vx), w) == K(108 * (2 * l * q - p))
                assert dot(vx, vf) == K(18 * (2 * l * p + q))


def enters(side, direction, u, v, i, j, k):
    """side*n + (g/2)(i direction - j u - k v) = 0 with independent rays."""
    assert min(i, j, k) > 0 and dot(cross(u, v), direction) != K(0)
    assert scale(-4 * side, n) == scale(
        6 * r, sub(scale(i, direction), add(scale(j, u), scale(k, v)))
    )


def contacts():
    assert n == (K(-18), 18 * r, K(0))
    enters(1, sub(Z, Y), sub(w, Y), sub(c, Y), 3, 1, 1)
    low = sub(c, w)
    assert dot(sub(low, b), w) == K(-18)
    assert add(sub(low, b), w) == sub(c, b)
    enters(-1, b, a, Z, 1, 2, 1)
    # For x=C the unit endpoints lie on two independent planes.
    assert norm2(cross(sub(c, b), w)).positive()
    candidates = [(-3 * r, K(3), K(3)), (r, K(-5), K(3))]
    assert candidates[0] != candidates[1]
    for v in candidates:
        assert norm2(v) == K(36) and dot(v, w) == dot(v, sub(c, b)) == K(18)
    N = add(b, candidates[0])
    enters(-1, sub(N, Y), sub(c, Y), sub(b, Y), 3, 1, 1)
    N = add(b, candidates[1])
    assert N != a and c != Y
    normals = [cross(sub(i, b), sub(j, b)) for i, j in [(a, c), (c, N), (N, Y), (Y, X)]]
    for v, values in [(b, [0, 0, -1, 1]), (w, [-1, 1, 0, 0])]:
        assert [dot(t, v) for t in normals] == [108 * r * k for k in values]


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    front()
    contacts()
    print(
        "334 symmetric frame, azimuth signs, 3 transverse crossings and final cone pass"
    )
