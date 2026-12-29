"""Verify a nonconsecutive chord strictly shorter than one at every maximum."""

import argparse
from fractions import Fraction as F
from math import isqrt
from tempfile import TemporaryDirectory

import star_bounds
import star_chain
from star_roof import Q


def projection(x, z, target):
    # xz - sqrt((1-x^2)(1-z^2)) > target
    assert x * z > target
    assert (x * z - target) ** 2 > (1 - x * x) * (1 - z * z)


def shared(x, z, y, target):
    # cos(T(y,x)+T(y,z)) < (1-4*target)/3
    r = F(3, 4) * (1 - y * y)
    a, b = x - y / 2, z - y / 2
    k = a * b + r * (1 - 4 * target) / 3
    assert k > 0 and r >= max(a * a, b * b)
    assert (r - a * a) * (r - b * b) < k * k


def longitude():
    """Prove z>41/50 for the doubles below 15/16 by six lower angles."""
    q = 10**9
    y, w, z = F(1, 2), F(1, 4), F(41, 50)

    def phase(a, b):
        c = y - a * b
        j = 3 * w - a * a - b * b + a * b
        assert c > 0 and j > 0
        return c.numerator * q, isqrt(int(q * q * j)) * c.denominator

    for k in range(16):
        x = F(29 * 16 + k, 512)
        X = x + F(1, 512)
        t = (X - F(isqrt(int(3 * q * q * (1 - X * X))), q)) / 2
        assert 0 < t < w
        re, im = 1, 0
        negative = False
        for a, b in ((x, y), (z, y), (z, 0), (0, w), (w, -w), (-w, t)):
            r, i = phase(a, b)
            assert r > 0 and i > 0
            re, im = re * r - im * i, re * i + im * r
            negative |= im < 0
        assert negative and im > 0
    print("Lower longitude sums exceed one turn on all 16 intervals.")


def cases(strong=False, half=False):
    u = F(3, 4)
    a, b = F(29, 32), F(15, 16)
    w = Q // 4
    lower = 860
    if half:
        # The sum and square-sum corollaries in star_frontier.md.
        cut = F(986, 1000)
        lo = F(34, 100)
        assert cut > 2 * lo and (cut - 2 * lo) ** 2 > 3 * (1 - cut * cut)
        assert cut + u + lo > b + F(858, 1000) + F(1, 4) == F(4091, 2000)
        assert min(cut**2 + u**2 + 2 * lo**2, b**2 + F(858, 1000) ** 2 + F(1, 8)) > F(
            87, 50
        )
        target = F(5, 8)
        lower = 897
        high, side, other = 986, 0, 858
        projection(a, F(lower, 1000), target)
    elif strong:
        target = F(9, 16)
        high, side, other = 969, 0, 816
        projection(a, F(86, 100), target)
    else:
        target = F(1, 2)
        high, side, other = 948, 460, 771
        projection(a, F(41, 50), target)
        shared(b, u, F(46, 100), target)
    if not half:
        shared(a, u, F(1, 4), target)
    # At 5/8 use the independent elimination of both quadruples.
    projection(F(high, 1000), u, target)
    projection(b, F(other, 1000), target)
    top = high * Q // 1000
    first = [15 * Q // 16, top, side * Q // 1000, 3 * w, 3 * w, other * Q // 1000]
    last = [0, 3 * w, -w, w, -w, w, 0, 3 * w]
    boxes = {2 if strong or half else 0: first + last}
    if strong or half:
        boxes[11 if half else 1] = [
            29 * Q // 32,
            15 * Q // 16,
            2 * w,
            3 * w,
            3 * w,
            lower * Q // 1000,
            0,
            w,
            -w,
            w,
            -w,
            w,
            0,
            w,
        ]
    for j in (4, 5):
        tail = [0, 3 * w] * 4
        tail[2 * (j - 3) : 2 * (j - 2)] = [3 * w, top]
        boxes[j] = first + tail
    assert all(len(box) == 14 for box in boxes.values())
    return {j: (4764940, " ".join(map(str, box))) for j, box in boxes.items()}


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--inventory", action="store_true", help="skip payment tests")
    which = p.add_mutually_exclusive_group()
    which.add_argument(
        "--half", action="store_true", help="prove a fold cosine below -1/2"
    )
    which.add_argument(
        "--strong", action="store_true", help="prove squared chord < 7/8"
    )
    args = p.parse_args()
    longitude()
    batch = cases(args.strong, args.half)
    if args.inventory:
        print("Checked geometric inequalities. No payment tests replayed.")
        return
    star_bounds.verify()
    with TemporaryDirectory() as folder:
        star_chain.run(
            star_chain.compile_checker(folder),
            batch,
            (125000 if args.strong or args.half else 120000, 64, 16, 500, 14),
        )


if __name__ == "__main__":
    main()
