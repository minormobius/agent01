"""Check the constants and spatial partitions in rank_windows.md."""

from collections import defaultdict
from fractions import Fraction
from itertools import product
from random import Random

from rank import surface


def constants():
    assert 3200**3 < 4**19  # (1/3200)^(3/19) > 1/4
    assert 7 * Fraction(22, 7) < Fraction(7, 1000) * 3200
    pay = Fraction(4764940, 1000000)
    for h, first, denom in ((2236060, 28000, 250000), (2235061, 28000000, 250000000)):
        alpha = Fraction(h, 1000000)
        assert alpha**2 < 5
        margin = pay - (7 - alpha)
        # Each window has at most 27 expanded windows containing a fixed site.
        # The linear profile 1 + L/4 gives a bound of 108/L.
        assert Fraction(14, first) + Fraction(108, denom) < margin
        print("Window side >=", first, "cut", alpha, "loss at most L /", denom)
    # Check an exponential rate for a counting exponent at least 1/20.
    assert (1 + Fraction(1, 110000)) ** 95 < (1 + Fraction(1, 3200)) ** 3


def finite():
    edges, _, neighbours = surface()
    rng = Random(37902)
    trials = 0
    for side in range(1, 5):
        width = 2 * side
        for _ in range(16):
            points = [tuple(rng.randrange(2) for _ in range(3)) for _ in range(12)]
            mass = [rng.randrange(1, 30) for _ in points]
            total = sum(mass)
            # In half units the squared distance is at most three.
            assert all(
                sum((u - v) ** 2 for u, v in zip(points[i], points[j])) <= 4
                for i, j in edges
            )
            balls = []
            for v in range(12):
                ball = {v}
                for _ in range(side):
                    ball |= set().union(*(neighbours[i] for i in ball))
                balls.append(ball)
            pair = sum(2 * min(mass[i], mass[j]) for i, j in edges)
            lost = 0
            # Half-open cells give exactly the continuous average on this grid.
            for shift in product(range(width), repeat=3):
                keys = [
                    tuple((x + y) // width for x, y in zip(p, shift)) for p in points
                ]
                pieces = defaultdict(list)
                for i, key in enumerate(keys):
                    pieces[key].append(i)
                variation = 0
                sums = 0
                for key, vertices in pieces.items():
                    peak = max(vertices, key=mass.__getitem__)
                    assert all(
                        max(abs(a - b) for a, b in zip(key, keys[i])) <= 1
                        for i in balls[peak]
                    )
                    sums += sum(mass[i] for i in balls[peak])
                    local = [m if keys[i] == key else 0 for i, m in enumerate(mass)]
                    variation += sum(abs(local[i] - local[j]) for i, j in edges)
                assert sums <= 27 * total
                cross = sum(
                    2 * min(mass[i], mass[j]) for i, j in edges if keys[i] != keys[j]
                )
                assert 7 * total - variation + cross == pair
                lost += cross
                trials += 1
            assert side * lost <= 14 * total * width**3
    print("Exact window partitions", trials)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    constants()
    finite()
