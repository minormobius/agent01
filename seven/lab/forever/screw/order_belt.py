"""Exact checks for order_belt.md. Octahedra here have radius one."""

from fractions import Fraction as Q
from itertools import combinations, product
from random import Random


def add(x, y):
    return tuple(a+b for a, b in zip(x, y, strict=True))


def sub(x, y):
    return tuple(a-b for a, b in zip(x, y, strict=True))


def dot(x, y):
    return sum(a*b for a, b in zip(x, y, strict=True))


def scale(c, x):
    return tuple(c*a for a in x)


def cross(x, y):
    a, b, c = x
    d, e, f = y
    return b*f-c*e, c*d-a*f, a*e-b*d


def rotate(x, s, u):
    # Rotation represented by (s,u). No trigonometry or normalization.
    d = s*s+dot(u, u)
    return scale(Q(1, d), add(add(scale(s*s-dot(u, u), x),
                                  scale(2*dot(u, x), u)), scale(2*s, cross(u, x))))


def axis(i, sign):
    return tuple(sign if k == i else 0 for k in range(3))


def test():
    belt = [n for n in product((-1, 1), repeat=3) if len(set(n)) == 2]
    assert len(belt) == 6 and all(sum(c) == 0 for c in zip(*belt))
    pairs = [(n, m) for n, m in combinations(belt, 2) if dot(n, m) == 1]
    assert len(pairs) == 6
    for n in belt:
        a, b, c = (axis(i, n[i]) for i in range(3))
        assert cross(sub(b, a), sub(c, a)) == scale(n[0]*n[1]*n[2], n)
        assert dot(n, a) == dot(n, b) == dot(n, c) == 1
        assert all(dot(sub(x, y), sub(x, y)) == 2 for x, y in combinations((a, b, c), 2))
    for i in range(3):
        # Either choice of the two signs on a mixed edge survives.
        dup = [(a, b) for a, b in pairs if a[i] != b[i]]
        assert len(dup) == 2
        for a, b in dup:
            assert sum(a)-a[i] == 0
            assert a[0]*a[1]*a[2] == -b[0]*b[1]*b[2]
    print("6 mixed faces, 6 interior edges, 2 oppositely oriented pairs per collapsed axis")

    rng = Random(379)
    for j in range(512):
        u = tuple(rng.randrange(-6, 7) for _ in range(3))
        s = 200
        shift = tuple(Q(rng.randrange(-8, 9), 500) for _ in range(3))
        total = 0
        for n in belt:
            m = rotate(n, s, u)
            assert dot(m, m) == dot(n, n) == 3
            a, b = scale(Q(1, 3), n), add(shift, scale(Q(1, 3), m))
            d = add(n, m)
            z = scale(Q(1, 2), add(a, b))
            h = dot(n, sub(a, z))/dot(n, d)
            k = dot(m, sub(b, z))/dot(m, d)
            assert dot(n, sub(add(z, scale(h, d)), a)) == 0
            assert dot(m, sub(add(z, scale(k, d)), b)) == 0
            w = dot(d, sub(b, a))
            assert 2*dot(n, d)*(k-h) == w == dot(d, shift)
            total += w
        assert total == 0
    print("512 rational poses, 3072 plane comparisons, all signed sums zero")

    # q = .020202... in base three, in hull coordinates. Both Cantor
    # sides can be approached within each depth-n cylinder.
    q = Q(1, 4)
    a = q
    for n in range(1, 129):
        digit = int(3*a)
        assert digit in (0, 2)
        a = 3*a-digit
        assert a == (1-q if n % 2 else q)
        left, right = q-a/3**n, q+(1-a)/3**n
        assert left < q < right and right-left == Q(1, 3**n)
    print("Two-sided Cantor address checked through depth 128")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    test()
