"""Finite arithmetic checks for the measure and jump accounting in diffuse.md."""

from fractions import Fraction as Q
from itertools import product
from random import Random

import tail


def integrate_square(a, b):
    return abs(b**3 - a**3) / 3


def pieces():
    # A joint interval is subdivided into four nonzero segments. On a
    # segment the two coordinate advances are u and v, with joint length
    # u+v. Remove any set of open segments before taking images.
    cases = vanishing = 0
    for steps in product(((0, 1), (1, 0), (1, 1), (2, 1), (1, 3)), repeat=4):
        for sigma in (1, -1):
            whole = [Q(0), Q(0)]
            atoms = []
            t, s = Q(3), Q(16)
            for j, (u, v) in enumerate(steps):
                h = u + v
                a, b = t + u, s + sigma * v
                # Integrate f(x) = x^2 on each affine piece by Simpson.
                js = []
                for x, y in ((t, a), (s, b)):
                    mean = (x*x + (x+y)**2 + y*y) / 6
                    js.append(h * mean * abs(y - x) / h)
                whole[0] += integrate_square(t, a)
                whole[1] += integrate_square(s, b)
                # Root positions have different constant speeds in their
                # own coordinates. Compare both directed exchanges.
                A, B = Q(2*u, h), Q(3*v, h)
                left = right = 0
                if A:
                    left = h*A*min(1, B/A)
                if B:
                    right = h*B*min(1, A/B)
                assert left == right == min(2*u, 3*v)
                if not A or not B:
                    vanishing += 1
                if A and B:
                    # A nonconstant test at the new marking, recording
                    # orientation and a signed velocity normalized there.
                    source = [(sigma*sign, sigma*sign*2*u/(3*v))
                              for sign in (Q(-1), Q(1))]
                    target = [(sign, sign*A/B) for sign in (Q(-1), Q(1))]
                    assert sorted(source) == sorted(target)
                    assert left*sum((j+d+x)**2 for d, x in source) == (
                        right*sum((j+d+x)**2 for d, x in target)
                    )
                atoms.append((js, (integrate_square(t, a), integrate_square(s, b))))
                t, s = a, b
            for mask in range(16):
                for k in range(2):
                    image = whole[k]
                    joint = Q(0)
                    for j, (js, full) in enumerate(atoms):
                        if mask >> j & 1:
                            image -= full[k]
                        else:
                            joint += js[k]
                    assert joint == image
                cases += 1
    print("Closed pieces", cases, "zero derivative segments", vanishing)


def dust():
    rng = Random(379001)
    count = 0
    for _ in range(128):
        # Strictly increasing in the first coordinate. Random sideways motion.
        points = [(0, 0, 0)]
        for _ in range(16):
            x, y, z = points[-1]
            points.append((x + rng.randrange(1, 51), y + rng.randrange(-3, 4),
                           z + rng.randrange(-3, 4)))
        for h in range(1, 52):
            # Partition at large gaps and count a maximal left-greedy sample.
            tiny = big = 0
            last = points[0][0]
            sample = 1
            increments = [0, 0, 0]
            for p, q in zip(points, points[1:]):
                d = q[0] - p[0]
                if d < h:
                    tiny += d
                else:
                    big += 1
                if q[0] - last >= h:
                    sample += 1
                    last = q[0]
                for k in range(3):
                    increments[k] += q[k] - p[k]
            assert tuple(increments) == points[-1]
            assert (sample - 1 - big)*h <= tiny
            count += 1
    print("Finite packing and jump checks", count)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    pieces()
    dust()
    tail.margins()
    tail.contraction()
    tail.collar()
