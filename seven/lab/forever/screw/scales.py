"""Finite algebra checks for scales.md. The measure arguments are analytic."""

from fractions import Fraction as F
from itertools import product


def slope_check():
    # log displacements are -k. Work in logarithms, with exact rational slopes.
    n = 0
    for d in (F(1, 97), F(1, 4), F(2, 3), F(1)):
        eps = d / 3
        for cut in range(17):

            def value(k, d=d, eps=eps, cut=cut):
                return (d - eps) * k + 2 * eps * max(0, k - cut)

            for x, y in product(range(17), repeat=2):
                diff = value(x) - value(y)
                assert abs(diff - d * (x - y)) <= eps * abs(x - y)
                n += 1
    print(n, "two-slope comparisons")


def reroot_check():
    # An invertible change of labels, including fixed points and longer cycles.
    # Zero-weight sites are never sampled. X is the fully marked state.
    image = (0, 2, 3, 1, 5, 4)
    back = tuple(image.index(i) for i in range(len(image)))
    n = 0
    for b in product((F(0), F(1, 16), F(1)), repeat=len(image)):
        left = [0] * len(b)
        full = [0] * len(b)
        for i, j in enumerate(image):
            if b[i] and b[j]:
                z = min(1, b[j] / b[i])
                reverse = min(1, b[i] / b[j])
                left[j] += b[i] * z
                full[j] += b[i] * z / reverse
        for j, k in enumerate(back):
            assert left[j] == min(b[j], b[k])
            assert full[j] == (b[j] if b[k] else 0)
        n += 1
    print(n, "marked weight arrays, smaller-endpoint and full transfers")


def zero_check():
    for j in range(1, 1001):
        slack = 1 + F(1, j)
        assert (slack - 1 / slack) * slack <= F(3, j)
    # Sparse sites cannot meet along a step of length 1 or 2 on the spine.
    maximum = 0
    for indices in product((False, True), repeat=5):
        if any(
            indices[i] and indices[k]
            for i in range(5)
            for k in range(i + 1, min(5, i + 3))
        ):
            continue
        maximum = max(maximum, sum(indices) - indices[2])
    assert maximum == 2
    assert F(1005 - 867, 1400) > 0
    q_per_p = F(4, maximum)
    sent = (1 + 2 * q_per_p) / (1 + q_per_p)
    assert sent / (2 + sent) == F(5, 11)
    # At the other spine vertex of an inactive W, the second W must
    # be active. If the sender is sparse, this neighbor cannot be.
    states = [
        (left, right, e, left + right + 2 * e)
        for left, right, e in product(range(2), repeat=3)
        if left + right
    ]
    for left, right, e, units in states:
        if units >= 2:
            continue
        assert left + right == 1 and not e
        for missing in (i for i, bit in enumerate((left, right)) if not bit):
            targets = [x for x in states if not x[1 - missing] and x[3] != 1]
            assert len(targets) == 1
            a, b, c, paid = targets[0]
            assert a + b == 1 and c and paid + units == 4
    print("binary band, 5/11 by isolation, 1/2 by pairing")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    slope_check()
    reroot_check()
    zero_check()
