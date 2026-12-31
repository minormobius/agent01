"""Certify a 19-site lower bound for any repair of the fifth disk."""

from collections import defaultdict
from itertools import combinations
import json
from pathlib import Path

from long_straight_locks6 import verify, start, repair, complete, edges
from long_straight_repair6 import implies
from long_straight_gates import volume
from long_straight_disk4 import ball
from long_straight_disk5 import reference


def requirements(p, f, data):
    es = edges(f)
    neighbors = defaultdict(set)
    for i, j in es:
        neighbors[i].add(j)
        neighbors[j].add(i)
    rules = defaultdict(list)
    for i in sorted(neighbors):
        for anchors in combinations(sorted(neighbors[i]), 4):
            d = volume(*(p[j] for j in anchors))
            if d.lo > 0 or d.hi < 0:
                rules[i].append(set(anchors))
    print("noncoplanar pins", sum(map(len, rules.values())))
    for i, rows in data["reflections"]:
        for anchors, case in rows:
            rules[i].append(implies(p, f, es, i, [anchors, case]))
    print("pins with reflections", sum(map(len, rules.values())))
    return rules


def bits(sites):
    return sum(1 << i for i in sites)


def exclude_small(scopes, rules, budget, forced=(), *, supports=None):
    # All clauses are positive requirements, some conditional on a mark.
    # A bit denotes a label of the fifth disk.
    required = sorted(map(bits, scopes), key=int.bit_count)
    conditional = {i: sorted(set(map(bits, rows)), key=int.bit_count)
                   for i, rows in rules.items()}
    nodes = 0

    def visit(yes, no, marked):
        nonlocal nodes
        nodes += 1
        available = budget - len(marked)
        if available < 0:
            return
        best = None
        disjoint = 0
        for i in marked + [None]:
            for row in required if i is None else conditional.get(i, ()):
                if yes & row:
                    continue
                options = row & ~no
                if not options:
                    return
                if best is None or options.bit_count() < best.bit_count():
                    best = options
                if not disjoint & options:
                    disjoint |= options
                    available -= 1
                    if available < 0:
                        return
        if best is None and supports is not None:
            # A smaller support would also permit arbitrary supersets.
            # Only collect solutions when the budget is known minimal.
            assert len(marked) == budget
            supports.append(tuple(sorted(marked)))
            return
        assert best is not None, marked
        # Branch on the first marked bit of an unmet clause. All earlier
        # choices from this row are unmarked in the later branches.
        while best:
            bit = best & -best
            best ^= bit
            visit(yes | bit, no, marked + [bit.bit_length()-1])
            no |= bit

    visit(bits(forced), 0, list(forced))
    return nodes


def lower_bound(q, g, scopes):
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    rules = requirements(q[:617], g[:847], data)
    _, h = reference()
    fixed = set()
    # If a site through radius three changes, choose a nearest such site.
    # Other sites on the same ring are free.
    for depth in range(4):
        layer = ball(h, 5, depth) - fixed
        reduced = [s - fixed for s in scopes.values()]
        pins = {i: [s - fixed for s in rows] for i, rows in rules.items() if i not in fixed}
        nodes = sum(exclude_small(reduced, pins, 18, [i]) for i in sorted(layer))
        print("nearest change, choices, nodes", depth, len(layer), nodes)
        fixed.update(layer)
    assert len(fixed) == 85
    # All inner sites are now fixed. Disjoint regions give additive bounds.
    used = set()
    total = 0
    for centers, n, ids in data["regions"]:
        region = set(ids)
        assert not region & (used | fixed)
        used.update(region)
        local = [scopes[i] - fixed for i in centers]
        assert all(s <= region for s in local)
        pins = {i: [s - fixed for s in rules[i] if s <= (fixed | region)] for i in region}
        nodes = exclude_small(local, pins, n-1)
        print("centers, region, minimum, nodes", centers, len(region), n, nodes)
        total += n
    assert total == 19


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = complete(*repair(*start()))
    lower_bound(q, g, verify(q, g))
