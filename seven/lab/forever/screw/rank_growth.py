"""Rational checks for rank_growth.md. No third-party packages."""

from collections import defaultdict
from fractions import Fraction as Q
from itertools import combinations, permutations
from random import Random


def constants():
    for j in range(3, 1003):
        a = Q(1, j)
        # Logarithmic rates in units of the slope error delta.
        t = a / 10
        assert (1 + t)*(1 - a) < 1 - t
        assert 2 - (1 - t)*(1 + a) < 1 - t
    h = Q(2236060, 10**6)
    assert h*h < 5
    assert Q(4764940, 10**6) - Q(14, 28000) - (7-h) > Q(4, 10000)
    print("1000 rate pairs and both margin comparisons")


def balls():
    # A path metric permits comparison to the exact probability over
    # all permutations of the centers, including coverage ties.
    rng = Random(379047)
    counts = tests = 0
    for centers in combinations(range(8), 4):
        m = max(min(abs(i-c) for c in centers) for i in range(8))
        for width in (2, 4, 7):
            crossing = [0]*7
            mass = [rng.randrange(1, 11) for i in range(8)]
            for order in permutations(centers):
                for radius in range(m, m+width):
                    colors = [next(c for c in order if abs(i-c) <= radius)
                              for i in range(8)]
                    for i in range(7):
                        crossing[i] += colors[i] != colors[i+1]
                    # Embed the path as a degree-seven graph with
                    # all remaining incident edges leading outside.
                    blocks = defaultdict(list)
                    for i, c in enumerate(colors):
                        blocks[c].append(i)
                    pair = sum(2*min(mass[i], mass[i+1]) for i in range(7)
                               if colors[i] == colors[i+1])
                    integrated = 0
                    for sites in blocks.values():
                        for t in range(1, max(mass)+1):
                            a = {i for i in sites if mass[i] >= t}
                            cut = 7*len(a) - 2*sum(i+1 in a for i in a)
                            integrated += 2236060*len(a) - 10**6*cut
                    assert integrated == 10**6*pair - 4763940*sum(mass)
                    counts += 1
            for i, c in enumerate(crossing):
                assert Q(c, 24*width) <= sum(Q(1, j) for j in range(1, 5))/width
                tests += 1
    print("Weighted partitions", counts, "edge probability tests", tests)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    constants()
    balls()
