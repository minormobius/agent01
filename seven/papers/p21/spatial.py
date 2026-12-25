"""An exact certificate for the growth bound on continuous spatial flexes."""

from fractions import Fraction as Q
from itertools import product

if not __debug__:
    raise RuntimeError("Run with assertions enabled")

t = Q(71, 40)
# Indexed by inward degree, active inward count, active lateral count.
w = {
    (1, 0): (1000, 1740, 2949),
    (1, 1): (5834, 6319, 3483),
    (2, 0): (1000, 1000, 1000),
    (2, 1): (6107, 4367, 2632),
    (2, 2): (6085, 4358, 2631),
}
cap = {1: 3 + 6 / t + 3 / t**2 + 3 * t, 2: 5 + 5 / t + 2 / t**2 + 2 * t + t**2}


def weight(d, p, k, active):
    return Q(active * w[d, p][k], 100)


def arcs():
    for src in product((0, 1), repeat=5):
        a, x, y, u, left = src
        for d in (1, 2):
            if a and d == 2:
                continue
            for bits in product((0, 1), repeat=5 - d):
                row = (left, *bits[:-1])
                z = bits[-1]
                dest = (d - 1, y, z, row[-2], row[-1])
                new = weight(2, x + y, u + row[1], left)
                for j in range(1, len(row) - 1):
                    new += weight(1, y, row[j - 1] + row[j + 1], row[j])
                seq = (x, *row, z)
                for p in range(d + 1) if y else [0]:
                    if y and sum(seq) + p < 5:
                        continue
                    ordinary = (
                        p == d
                        and seq.count(0) == 2
                        and (0, 0) in zip(seq, seq[1:])
                    )
                    charge = cap[d] if y and not ordinary else 0
                    cost = new - t * weight(d, p, x + z, y) + y - charge
                    yield src, dest, cost


def verify():
    edges = list(arcs())
    h = dict.fromkeys(product((0, 1), repeat=5), Q(0))
    assert len(edges) == 482
    for _ in h:
        for a, b, c in edges:
            h[b] = min(h[b], h[a] + c)
    slack = [h[a] + c - h[b] for a, b, c in edges]
    assert min(slack) >= 0
    print("Capacity", cap[1], cap[2])
    print(len(h), "states,", len(edges), "transitions,", slack.count(0), "tight")
    print("Potential by bit string")
    for a in sorted(h):
        print("".join(map(str, a)), h[a])

    lo = Q(min(map(min, w.values())), 100)
    hi = Q(max(map(max, w.values())), 100)
    start = 5 * Q(min(w[1, 1]), 100)
    step = t - 1 / lo
    assert (lo, hi, start, step) == (10, Q(6319, 100), Q(3483, 20), Q(67, 40))
    short = start * (step / t)**3 / hi
    long = (start - 7/t - 21/t**2) / (1 + 1/(lo*step) + t/(lo*step**2)) / hi
    print("Prefactors through four and from five", short, long)
    assert min(short, long) > Q(9, 4)


def local():
    # At a central star, 0 and 6 are the fixed anchors and 1..5 are
    # potentially unbounded. Both ends of any maximal unbounded run
    # must share a fixed anchor with the center.
    partial = []
    for mask in product((0, 1), repeat=5):
        row = (0, *mask, 0)
        if any(row[i] and not (row[i-1] and row[i+1]) for i in (2, 3, 4)):
            continue
        if sum(mask) == 5:
            continue
        first, last = 2*row[1], 6-2*row[5]
        assert not any(row[first:last+1])
        assert all(sum(s) != 1 for s in product((-1, 1), repeat=last-first))
        partial.append("".join(map(str, mask)))
    print("Partial escape masks excluded by parity", partial)

    # A pair of consecutive fixed sites in the four outward slots
    # has start position 0, 1 or 2. The shared child bits must agree.
    blocks = [(0, 0, 1, 1), (1, 0, 0, 1), (1, 1, 0, 0)]
    cases = []
    for m, n, p in product(blocks, repeat=3):
        if m[0] == 0 or p[3] == 0 or m[3] != n[0] or n[3] != p[0]:
            continue
        cases.append((m[3], n[3]))
        if m[3] and n[3]:
            assert m == n == p == blocks[1]
            # A common third vertex cannot be one unit vertically
            # from each endpoint of a unit edge.
            assert all(abs(a-b) != 1 for a,b in product((-1, 1), repeat=2))
        else:
            if m[3]:
                m, n, p = p[::-1], n[::-1], m[::-1]
            assert not m[3] and p == blocks[1]
            # Heights in half-units. A vertical side forces the third
            # vertex of a unit triangle to lie at the average height.
            h2, h4 = -1, 1
            for h3 in (h2 - 2, h2 + 2):
                if abs(h3 - h4) <= 2:
                    assert h3 == h4 and abs(h3 - h4) != 1
    print("Two internal shared child bits", sorted(cases))
    assert sorted(cases) == [(0, 1), (1, 0), (1, 1)]


def stars_check():
    from pattern import example

    rings, active, L = example(6)
    # Labels and fixed edges in the two-ring viewer.
    assert rings[1] == list(range(1,8))
    assert 10 in active and 9 not in active
    for i, j in [(0,1), (0,5), (2,3), (4,10)]:
        assert i in active and j in active and j in L[i]
        assert len((set(L[i]) & set(L[j])) - active) == 1
    assert 10 in L[3] and 4 in L[3]
    depth = {i: n for n, ring in enumerate(rings) for i in ring}
    for i in active:
        if depth[i] < 6:
            a, b = set(L[i]) - active
            assert a in L[b]
    count = 0
    for k in range(1, 5):
        for i in rings[k]:
            link = L[i]
            d = sum(depth[j] < k for j in link)
            sites = {i, *link}
            for a, b in zip(link, link[1:] + link[:1]):
                v, = (set(L[a]) & set(L[b])) - {i}
                sites.add(v)
            assert len(sites) == 15
            assert sum(t**(k-depth[j]) for j in sites) <= cap[d]
            count += 1
    print("Checked reciprocal neighborhoods and capacities", count)


if __name__ == "__main__":
    local()
    verify()
    stars_check()
