"""Addresses used in README.md section 2, in hull coordinates. Exact: python3 -BS endpoints.py"""
from fractions import Fraction as Q
from itertools import product

A, B = (lambda t: t / 3), (lambda t: (2 + t) / 3)


def test(depth=12):
    blocks, gaps = [(Q(0), Q(1))], set()          # the middle-thirds construction itself
    for n in range(depth):
        new = []
        for l, r in blocks:
            w = (r - l) / 3
            gaps.add((l + w, r - w)); new += [(l, l + w), (r - w, r)]
        blocks = new
    seen = set()
    for n in range(depth):                        # the images uI of the middle interval
        for u in product((A, B), repeat=n):
            l, r = Q(1, 3), Q(2, 3)
            for f in reversed(u):
                l, r = f(l), f(r)
            assert r - l == Q(1, 3 ** (n + 1)) and (l, r) not in seen
            seen.add((l, r))
    assert seen == gaps
    print(len(gaps), "complementary intervals, each uI for exactly one positive word u")
    # Each gap end is an end of a construction block on its other side at every later depth, so C
    # accumulates there from outside the gap and from no other side.
    left, right = {l for l, _ in blocks}, {r for _, r in blocks}
    assert all(l in right and r in left and l not in left and r not in right for l, r in gaps)
    assert A(Q(1)) == Q(1, 3) and B(Q(0)) == Q(2, 3) and A(Q(0)) == 0 and B(Q(1)) == 1
    print("endpoint sides and hull ends agree")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    test()
