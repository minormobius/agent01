"""Exact checks for README.md here. Standard library only: python3 -BS rigid.py"""
from fractions import Fraction as Q
from random import Random

add = lambda x, y: tuple(a + b for a, b in zip(x, y, strict=True))
sub = lambda x, y: tuple(a - b for a, b in zip(x, y, strict=True))
mul = lambda c, x: tuple(c * a for a in x)
dot = lambda x, y: sum(a * b for a, b in zip(x, y, strict=True))
cross = lambda x, y: (x[1]*y[2]-x[2]*y[1], x[2]*y[0]-x[0]*y[2], x[0]*y[1]-x[1]*y[0])


def rotate(k, x):  # Cayley: R = (1+K)(1-K)^-1, K = k cross. Every rotation except the half-turns.
    s, c = dot(k, k), cross(k, x)
    return mul(Q(1) / (1 + s), add(add(mul(1 - s, x), mul(2 * dot(k, x), k)), mul(2, c)))


def total(faces, k, t):
    """Sum of w (n + Rn).(Rx + t - x), checked face by face against the closed form."""
    out = 0
    for w, x, n in faces:
        m, y = rotate(k, n), add(rotate(k, x), t)
        e = dot(add(n, m), sub(y, x))
        assert e == Q(4) / (1 + dot(k, k)) * dot(k, cross(x, n)) + dot(add(n, m), t)
        out += w * e
    return out


def face(V, f, bary):
    a, b, c = (V[v] for v in f)
    assert all(dot(sub(x, y), sub(x, y)) == 2 for x, y in ((a, b), (b, c), (c, a)))  # edges are sqrt 2 here
    n = cross(sub(b, a), sub(c, a))
    assert dot(n, n) == 3 and min(bary) > 0
    return sum(bary), mul(Q(1, sum(bary)), add(add(mul(bary[0], a), mul(bary[1], b)), mul(bary[2], c))), n


def balanced(faces):
    return all(sum(w * n[i] for w, _, n in faces) == 0 == sum(w * cross(x, n)[i] for w, x, n in faces) for i in range(3))


def test():
    rng = Random(7)
    motion = lambda: (tuple(Q(rng.randrange(-9, 10), 40) for _ in range(3)), tuple(Q(rng.randrange(-9, 10), 40) for _ in range(3)))
    # Four consecutive zigzag triangles whose six vertices v0..v5 have v5 = v0.
    V = [(1, 0, 1), (0, 0, 0), (0, 1, 1), (1, 1, 0), (Q(4, 3),) * 3]
    strip = [face(V, (0, 1, 2), (1, 1, 4)), face(V, (1, 3, 2), (1, 1, 1)), face(V, (2, 3, 4), (1, 1, 1)), face(V, (3, 0, 4), (4, 1, 1))]
    assert balanced(strip)
    for _ in range(500):
        assert total(strip, *motion()) == 0
    # The same patch with v4 on v1: the two middle faces coincide with opposite orientations.
    V[4] = V[1]
    fold = [face(V, (1, 3, 2), (1, 1, 1)), face(V, (2, 3, 4), (1, 1, 1))]
    assert balanced(fold)
    for _ in range(500):
        assert total(fold, *motion()) == 0
    print("five-vertex strip: both placements balance, 1000 motions sum to zero")
    # Control: v4 = v0 instead (three faces of a tetrahedron) is not balanced; one push orders all three.
    V[4] = V[0]
    cone = [face(V, (0, 1, 2), (1, 1, 1)), face(V, (1, 3, 2), (1, 1, 1)), face(V, (2, 3, 4), (1, 1, 1))]
    push = add(add(cone[0][2], cone[1][2]), cone[2][2])
    assert all(dot(n, push) > 0 for _, _, n in cone)
    print("three-face control: a translation orders every face")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    test()
