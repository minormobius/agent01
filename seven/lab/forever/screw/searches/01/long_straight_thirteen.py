"""Sharp marked-edge bound. Enumerate the alternatives in the geometric proof."""

from itertools import combinations_with_replacement
from collections import Counter
from long_straight_types import classify, orbit, name, hinge, edge


def flags(L):
    """The three sufficient conditions of the sector argument, with pivot 0."""
    if (1, 6) not in L:
        return ()
    out = []
    if (0, 2) not in L and (2, 6) not in L:
        out.append("12")
    if (0, 5) not in L and (1, 5) not in L:
        out.append("56")
    if (
        all(e in L for e in [(0, 2), (0, 5), (1, 4), (3, 6)])
        and all(e not in L for e in [(2, 6), (1, 5), (0, 3), (0, 4), (1, 3), (4, 6)])
        and ((2, 4) not in L or (3, 5) not in L)
    ):
        out.append("34")
    return tuple(out)


def rooted(L, pivot):
    return tuple(sorted(edge((a - pivot) % 7, (b - pivot) % 7) for a, b in L))


def run():
    sharp = classify()
    P = sorted({x for L in sharp for x in orbit(L) if (1, 6) in x})
    assert len(P) == 14
    for i, L in enumerate(P):
        print(i, name(L), flags(L))
        assert flags(L)
    assert Counter(flags(L) for L in P) == {
        ("12",): 5,
        ("56",): 5,
        ("12", "56"): 2,
        ("34",): 2,
    }
    pairs = set(combinations_with_replacement(range(len(P)), 2))

    def reverse(i):
        return P.index(tuple(sorted(edge(-a % 7, -b % 7) for a, b in P[i])))

    reduced = {min((i, j), edge(reverse(i), reverse(j))) for i, j in pairs}
    assert len(pairs) == 105 and len(reduced) == 56
    print("excluded pairs", len(pairs), "modulo reversal", len(reduced))
    # Independent of the counting argument, recheck the extremal attainable sum.
    hinge()


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    run()
