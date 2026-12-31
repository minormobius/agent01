"""Classify every seven-long list and every star in a cap about one neighbor."""

from collections import Counter
from fractions import Fraction as F
from pathlib import Path
import json
from long_straight_words import (
    V,
    edge,
    rep,
    name,
    forbid,
    sat,
    tr,
    catalogue,
    test_star,
    star,
)
from long_straight_thirteen import rooted

# With 6 at the pole and a single sweep, only pair 05 can be short
# among nonadjacent vertices of 0..5.
sweep = tuple((a, b) for a in range(6) for b in range(a + 2, 6) if (a, b) != (0, 5))


def polar_lists(L):
    for k in V:
        if all(k not in e for e in L):
            yield rooted(L, (k + 1) % 7)


def forced(L):
    signs = [tr(6, j, j + 1) for j in range(5)]
    C = list(forbid(L))
    return all(not sat(C + [("opposite", (signs[0], t))]) for t in signs[1:])


def retained(L):
    return all(q == sweep or not forced(q) for q in polar_lists(L))


def constants():
    c = F(1, 3)
    double = 2 * c * c - 1
    quad = 2 * double * double - 1
    assert double == F(-7, 9) and quad == F(17, 81)
    # 4 omega lies in (pi, 2 pi), omega < pi/2. cos(4 omega) < cos(omega).
    assert quad < c
    upper = (1 - 3 * quad**2) / (1 + 3 * quad**2)
    assert upper == F(5694, 7428)
    assert upper**2 + double * (1 - upper**2) < F(1, 2)


def run():
    constants()
    before = set(catalogue())
    guides = json.loads(
        Path(__file__).with_name("long_straight_words.json").read_text()
    )
    hits = {rep(test_star(star(g, branch))) for branch, g in guides}
    caps = {L for L in before if list(polar_lists(L))}
    after = {L for L in before if retained(L)}
    assert (
        len(before) == 115 and len(after) == 108 and len(hits) == 86 and hits <= after
    )
    assert len(caps) == 12 and len(caps & after) == 5
    assert caps & after <= hits
    assert rep(sweep) in hits and forced(sweep)
    seven = {L for L in after if len(L) == 7}
    assert len(seven) == 6 and seven <= hits
    for L in sorted(seven):
        print("seven", name(L))
    for L in sorted(caps, key=lambda l: (len(l), l)):
        print("cap", name(L), "realized" if L in hits else "excluded")
    print("remaining by count", sorted(Counter(map(len, after - hits)).items()))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    run()
