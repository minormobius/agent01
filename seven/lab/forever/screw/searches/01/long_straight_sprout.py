"""Two fourth rings sharing 213 vertices. The second admits all 147 tips."""

from collections import Counter
from itertools import combinations
import json
from pathlib import Path

from long_straight_collar import Jet
from long_straight_disk4 import choose, separate
from long_straight_slit import separated
from long_straight_transfer import (
    add, ball, build, cross, dot, edges, faces, I, norm2, Q, rat,
    seed, sub, verify_inverse,
)

DEN = 10**9


def refit(p, f, changes):
    q = p.copy()
    active = {i for i, _, _ in changes}
    assert len(active) == len(changes) == 19
    done = set(range(len(p))) - active
    e = edges(f)
    for i, anchors, guide in changes:
        assert i not in done
        assert {j for j in done if tuple(sorted((i, j))) in e} == set(anchors)
        assert len(set(anchors)) == len(anchors) in (2, 3)
        q[i] = choose([q[j] for j in anchors], guide, DEN)
        done.add(i)
        # Leave room for two independent errors of 0.00012.
        assert max(max(x.lo-y.hi, y.lo-x.hi) for x, y in zip(p[i], q[i]))*10**5 > 24*Q
    return q


def attach(q, f, tips):
    uses = Counter(e for face in f for e in combinations(face, 2))
    boundary = {e for e, n in uses.items() if n == 1}
    assert len(boundary) == len(tips) == 147
    w, g = q.copy(), f.copy()
    for a, b, guide in tips:
        boundary.remove(tuple(sorted((a, b))))
        g.append(tuple(sorted((a, b, len(w)))))
        w.append(choose([q[a], q[b]], guide, DEN))
    assert not boundary and len(w) == 379 and len(g) == 462 and len(edges(g)) == 840
    # Each shared parent needs just one private point between its two
    # bridges. Check its three unit spheres have two real intersections.
    degree = Counter(i for face in f for i in face)
    reach = []
    for i in sorted({v for e in uses if uses[e] == 1 for v in e}):
        a, b = [face[-1] for face in g[len(f):] if i in face]
        if degree[i] == 3:
            d = norm2(sub(w[a], w[b]))
            assert d.lo > 0 and 1000*d.hi < 2939*Q, (i, d.lo/Q, d.hi/Q)
            reach.append(d.hi)
    assert len(reach) == 56
    print("shared parents, greatest upper bound for squared span", len(reach), max(reach)/Q)
    return w, g


def check_pairs(p, f, direct):
    if direct:
        p = [tuple(z.grid() for z in v) for v in p]
    else:
        a, x, y = [sub(p[i], p[5]) for i in (30, 33, 34)]
        r = cross(add(a, x), y)
        assert dot(r, cross(a, y)).lo > 0

        def delta(i, j):
            if (i, j) == (33, 30):
                return r
            if (i, j) == (30, 33):
                return tuple(-z for z in r)
            return sub(p[i], p[j])

    pairs = tests = 0
    for v, u in combinations(f, 2):
        pairs += 1
        common = sorted(set(v) & set(u))
        for mask in range(1 << len(common)):
            drop = {z for i, z in enumerate(common) if mask >> i & 1}
            left = set(v) - drop
            right = set(u) - (set(common) - drop)
            if direct:
                assert separate([p[i] for i in left], [p[j] for j in right]), (v, u, mask)
            else:
                assert separated([delta(i, j) for i in left for j in right]), (v, u, mask)
            tests += 1
    print("direct" if direct else "uniform", "pairs, partitions", pairs, tests)
    assert (pairs, tests) == (106491, 109928)


def simultaneous(p, q, h, f, changes):
    # Two separate realizations with one variable per shared vertex.
    # Crossings between the two realizations have no significance.
    ids = {i: len(p)+j for j, (i, _, _) in enumerate(changes)}
    union = p + [q[i] for i in ids]
    equations = edges(f) | edges([tuple(sorted(ids.get(j, j) for j in face)) for face in f])
    assert len(equations) == 595 and len(union) == 251
    for depth, rows in ((1, 581), (2, 532)):
        fixed = ball(h, 5, depth)
        assert not fixed.intersection(ids)
        assert verify_inverse(union, h, fixed, equations=equations, bound=34) == rows

    # The prescribed three-ring path in the minimal-support theorem.
    inner = ball(h, 5, 3)
    data, _, _ = seed(Jet(rat(1, 2*10**6), rat(1), I(0, 0)))
    moving = {i for i in inner if any(isinstance(x, Jet) for x in data[i])}
    free = {j for i in moving for j in h[i] if j not in inner}
    fixed = set(range(232)) - free
    fixed |= {ids[j] for j in (92, 93, 96, *range(198, 207))}
    assert len(fixed) == 143 and len(moving) == 54 and len(free) == 101
    assert not moving.intersection(ids)
    # Each prescribed edge is either on the original path or constant.
    for i, j in equations:
        if {i, j} <= fixed and {i, j} & moving:
            assert {i, j} <= inner and (i, j) in edges(f)
    assert verify_inverse(union, h, fixed, equations=equations, varying=moving) == 260


def verify():
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    changes, tips = data["changes"], data["tips"]
    p, h, _ = build(rat(1, 10**6))
    f = faces(h)
    q = refit(p, f, changes)
    w, g = attach(q, f, tips)
    for i, j in edges(g):
        d = norm2(sub(w[i], w[j]))
        assert d.lo <= Q <= d.hi and (d.hi-d.lo)*10**30 < Q
    check_pairs(w, g, True)
    sample = p
    p, h, _ = build(rat(0))
    assert faces(h) == f
    q = refit(p, f, changes)
    e = 12*(Q//10**5)
    # The direct guide replay strays outside the box at 124 only.
    # That vertex is absent from all four obstruction witnesses.
    outside = {j for j in range(len(p)) if any(
        max(a.hi-b.lo, b.hi-a.lo) > e for a, b in zip(sample[j], p[j]))}
    assert outside == {124}
    w, g = attach([[I(x.lo-e, x.hi+e) for x in v] for v in q], f, tips)
    check_pairs(w, g, False)
    simultaneous(p, q, h, f, changes)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
