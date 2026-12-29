"""Classify the 50 ordinary quarter words after the two-neighbour test."""

import argparse
from collections import Counter

import star_arch
import star_middle
import star_orbits
from star_bounds import verify
from star_strip import word


def fixed(jobs):
    # These are the four full proofs added since the 54-product list.
    methods, lower, *_ = star_arch.inventory(jobs)
    extra = {i: jobs[i] for i in (12716, 12844, 15612, 22890)}
    first, rest = star_middle.select(extra)
    keep = methods.keys() | lower.keys()
    assert extra.keys() <= keep
    remaining = {i: word(jobs[i]) for i in sorted(keep - extra.keys())}
    assert len(remaining) == 50
    return remaining, extra, first, rest


def test(remaining):
    counts = Counter()
    for d in remaining.values():
        assert min(d) >= 2 and len(d) == 7
        steep = [i for i, x in enumerate(d) if x == 7]
        n = len(steep)
        assert 1 <= n <= 4
        counts[n] += 1
        gaps = [j - i for i, j in zip(steep, steep[1:] + [steep[0] + 7], strict=True)]
        assert sorted(gaps) == {1: [7], 2: [2, 5], 3: [2, 2, 3], 4: [1, 2, 2, 2]}[n]
        covered = {(i + k) % 7 for i in steep for k in (-1, 0, 1)}
        assert len(covered) == min(7, 2 * n + 1) and all(d[j] >= 4 for j in covered)
        for i in steep:
            assert min(d[i - 1], d[(i + 1) % 7]) < 6
            assert n == 1 or max(d[i - 2], d[(i + 2) % 7]) == 7
        if n == 1:
            assert d[:3] in ((7, 5, 2), (7, 6, 2), (7, 5, 3))
            assert all(x in (3, 4) for x in d[3:6]) and d[-1] == 4
        if n == 2:
            i = steep[gaps.index(2)]
            v = d[i:] + d[:i]
            assert v[0] == v[2] == 7 and v[1] in (5, 6)
            assert all(x in (3, 4) for x in v[4:6])
        if n == 4:
            i = steep[gaps.index(1)]
            assert (d[i:] + d[:i]) in ((7, 7, 4, 7, 4, 7, 4), (7, 7, 4, 7, 5, 7, 4))
    assert counts == {1: 24, 2: 16, 3: 8, 4: 2}
    print("Counts by number of heights reaching 3/4", sorted(counts.items()))


def narrower(jobs, remaining):
    # Remove just the eight proved words 762abc4, keeping a fixed
    # superset for checking the earlier 50-pattern classification.
    paid = {i: jobs[i] for i, d in remaining.items() if d[:3] == (7, 6, 2)}
    assert len(paid) == 8
    first, rest = star_middle.select(paid)
    single = [d for i, d in remaining.items() if i not in paid and d.count(7) == 1]
    assert len(single) == 16 and all(d[:2] == (7, 5) and d[6] == 4 for d in single)
    print("Remaining patterns with one steep ray", len(single))
    return paid, first, rest


def multiple(jobs, remaining):
    """Eliminate the remaining singles, two doubles, a triple and both quadruples."""
    paid = {
        i: jobs[i]
        for i, d in remaining.items()
        if (d[:2] == (7, 5) and d.count(7) == 1)
        or i in (15457, 15471, 22196, 23102, 23116)
    }
    assert len(paid) == 21
    first, rest = star_middle.select(paid)
    counts = Counter()
    for i, d in remaining.items():
        if i in paid or d[:3] == (7, 6, 2):
            continue
        n = d.count(7)
        counts[n] += 1
        assert min(d) >= 3 and n in (2, 3)
        assert all(d[(j + 1) % 7] != 7 for j, x in enumerate(d) if x == 7)
        if n == 2:
            a, b = (j for j, x in enumerate(d) if x == 7)
            j = a if b - a == 2 else b
            v = d[j:] + d[:j]
            assert v[0] == v[2] == 7 and v[1] in (5, 6)
            assert v[1] == 6 or max(v[3], v[6]) >= 5
    assert counts == {2: 14, 3: 7}
    print(
        "After all singles, two doubles, one triple and both quadruples",
        sorted(counts.items()),
    )
    return paid, first, rest


def polar(remaining):
    """Candidates with a marked height reaching (1+sqrt(45))/8, modulo reversal."""
    table = {}
    for i, d in remaining.items():
        for j, x in enumerate(d):
            if x != 7:
                continue
            v = d[j:] + d[:j]
            if v[1] not in (5, 6) or v[6] not in (5, 6):
                continue
            free = min(v[2:6], v[2:6][::-1])
            assert free[-1] == 7
            key = sum(a * 10**k for a, k in zip(free, range(3, -1, -1), strict=True))
            table.setdefault(key, []).append((i, j))
    assert 45 < 7**2  # (sqrt(45)-1)/8 < 3/4
    assert len(table) == 20 and sum(map(len, table.values())) == 31
    print(
        "Marked rays reaching (1+sqrt(45))/8",
        sum(map(len, table.values())),
        "free words",
        len(table),
    )
    return table


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--replay", action="store_true", help="repeat the additional full proofs"
    )
    args = p.parse_args()
    verify()
    jobs, weights = star_orbits.roots()
    remaining, extra, first, rest = fixed(jobs)
    assert sum(weights[i] for i in remaining) == 158
    test(remaining)
    more = narrower(jobs, remaining)
    last = multiple(jobs, remaining)
    table = polar(remaining)
    print("Free words", *sorted(table))
    if args.replay:
        star_middle.replay(extra, first, rest)
        star_middle.replay(*more)
        star_middle.replay(*last)
        print("All 33 additional full products verified.")
    else:
        print("Assignments and enumeration only. No payment tests replayed.")


if __name__ == "__main__":
    main()
