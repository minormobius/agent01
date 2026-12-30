"""Certificate for the four-face threshold in README.md, edge length sqrt(2)."""
from fractions import Fraction as Q
from itertools import combinations

from check import cross, dot, sub, vsum


def scale(t, v):
    return tuple(t*x for x in v)


def test():
    vertices = [(1, 0, 1), (0, 0, 0), (0, 1, 1), (1, 1, 0), (Q(4, 3),)*3]
    faces = [(0, 1, 2), (1, 3, 2), (2, 3, 4), (3, 0, 4)]
    weights = [2, 1, 1, 2]
    u = (1, -2, 1)
    normals, moments, tilts = [], [], []
    # Accumulate the correction before dividing by sqrt(2) or sqrt(14).
    groups = {2: [], 14: []}
    for f, w in zip(faces, weights, strict=True):
        a, b, c = [vertices[i] for i in f]
        for x, y in combinations([a, b, c], 2):
            assert dot(sub(x, y), sub(x, y)) == 2
        n = cross(sub(b, a), sub(c, a))
        assert dot(n, n) == 3
        x = scale(Q(1, 3), vsum([a, b, c]))
        normals.append(n)
        moments.append(scale(w, cross(x, n)))
        g = cross(n, u)
        tilts.append(scale(w, cross(x, g)))
        assert dot(g, g) == (14 if w == 2 else 2)
        groups[dot(g, g)].append(scale(w, cross(g, n)))
    assert dot(normals[0], cross(normals[1], normals[2])) != 0
    assert vsum(scale(w, n) for w, n in zip(weights, normals, strict=True)) == (0, 0, 0)
    assert vsum(moments) == scale(Q(2, 3), u)
    assert vsum(groups[2]) == scale(Q(2, 3), u)
    assert vsum(groups[14]) == scale(Q(28, 3), u)
    assert vsum(tilts) == scale(Q(8, 3), u)
    assert dot(u, vsum(tilts)) == 16
    # With the two tips identified the middle faces have opposite orientations.
    vertices[4] = vertices[1]
    a, b, c = [vertices[i] for i in faces[2]]
    assert cross(sub(b, a), sub(c, a)) == scale(-1, normals[1])
    print('zigzag: rank 3, moment 2u/3, corrections 2u/3 and 28u/3, tilt 16, collapse passes')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    test()
