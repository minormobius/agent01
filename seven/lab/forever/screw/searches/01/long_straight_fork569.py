"""What 569 forces at cost at most four, with no other stars required."""

from collections import defaultdict
from itertools import combinations
from pathlib import Path
import sys
import tempfile

import long_straight_triad569 as t
from long_straight_quartet569 import LOCAL, MOVERS
from long_straight_price569 import BLOCKED
from check import I, Q, add, cross, dot, rat, sub

L = {346, 405, 567}
M = {309, 426, 534, 573}
DROP = {535, 537, 544, 603}


def tuples(sets):
    return {tuple(sorted(s)) for s in sets}


def screen(base):
    # Assume only 569. The prior triple theorem in G forces three
    # changes. If there is a fourth in LOCAL, enumerate the four.
    gaps = [t.free.support(t.six.prev.trim(t.JOB, e)) for e in
            [{532, 533}, {310, 530}, {343, 407}, {178, 343}]]
    for edge in (t.keep.P, t.keep.F):
        gaps.append((t.six.PROJECTION[edge[2]] | t.free.support(t.JOB))-set(edge[2:4]))
    assert set.union(*gaps) <= t.G and t.six.LARGE <= t.G
    rules = t.six.prev.pins(base, t.six.DATA['pins'], t.six.LARGE, t.six.LARGE)
    assert t.sets.last.screen(base) == {414, 535, 572}
    rules.append((313, {206, 207, 415, 535}))
    initial = t.six.prev.screen(gaps, rules, t.REGION, 4, LOCAL)
    assert len(initial) == 32
    forced = defaultdict(list)
    for i, row in rules:
        forced[i].append(row)
    live = set()
    for a in initial:
        for b in combinations(sorted(LOCAL-set(a)), 4-len(a)):
            e = set(a+b)
            if len(e & t.G) < 3:
                continue
            if any(e.isdisjoint(row) for i in b for row in forced[i]):
                continue
            live.add(tuple(sorted(e)))
    assert len(live) == 12642
    kept = t.sets.filter_disk(base, sorted(live), allowed=t.REGION, expected=4005)
    assert len(kept) == 139
    survivors = {e for e in kept if set(e) <= t.G or L <= set(e)}
    assert len(survivors) == 137
    prior = tuples(t.screen(base))
    added = [M, t.keep.CASES[25]] + [{534, 572, 573, i} for i in (405, 537, 544, 603)]
    assert len(prior) == 131 and survivors == prior | tuples(added)
    assert {e for e in prior if L <= set(e)} == tuples(
        [MOVERS, L | {347}] + [L | {j} for j in DROP])
    # If there is no fourth in LOCAL, a possible fourth in the
    # larger region must be tested before invoking the 567 bound.
    extra = [tuple(sorted(L | {i})) for i in sorted(t.REGION-LOCAL)]
    extra = t.sets.filter_disk(base, extra, allowed=t.REGION, expected=25)
    assert len(extra) == 16 and all(set(row) & t.frame.REGION == L for row in extra)
    print('569 alone, four changes in 148 or one outside', len(survivors), len(extra))
    return survivors, tuples(extra)


def remote(a, bits, exe):
    # Prior case 25 is already excluded by 569. On four of the
    # additional sets repeat the old reflection test with sites omitted.
    drop = {405, 537, 544, 603}
    fixed = t.G-drop-{534, 572, 573}
    w = t.keep.reflect(a, 534, [207, 313, 535], fixed)
    t.tri.compile_cover(Path(t.six.__file__).with_suffix('.cpp'), exe, bits)
    t.six.project(w, (202, 308, 572, 573, 309), t.G-drop, bits, exe, empty=True)

    # For L with one remote fourth site, independently check the
    # omissions needed to inherit the far turn in turn567.
    cells = t.six.project(a, t.rotation.EDGE, t.G-{405}-DROP, bits, exe,
                          ranges={567: [(-1444, 3), (18, 22)]})
    assert len(cells) == 61
    assert all(d == 1 and (m == 1 and (i < -1420 or i >= -30) or m == 2)
               for d, i, m in cells)
    t.tri.compile_cover(Path(t.seven.__file__).with_suffix('.cpp'), exe, bits)
    t.seven.project(a, (171, 175, 346, 405, 347, 567, 566), LOCAL-DROP,
                    -870, 77, bits, exe, positive=True)
    original = sub(a[0][346], a[0][175])
    for i in range(18, 22):
        p, _ = t.rotation.near(a, i, -1)
        assert 4*dot(original, sub(p[346], p[175])).hi < Q
    t.tri.compile_cover(t.free.HERE.with_suffix('.cpp'), exe, bits)
    count = sum(t.fan_cost(t.rotation.near(a, i, 1), 569, {405} | DROP, bits, exe)
                for i in range(-30, 3))
    print('remote sites omitted, near 569 visits', count)


def negative(a):
    # 567 rotates from 345 around 175--566. At a negative turn y,
    # P = B + |y|/(1+y^2) times the scaled vector E.
    t.frame.check_range(a)
    p, h = a
    assert {(175, 345, 566), (175, 346, 567)} <= set(h[:847])
    A, B, V = [sub(p[j], p[175]) for j in (566, 345, 176)]
    # Reference 566 is in the x range of the previous small-turn proof.
    assert (dot(V, A)-rat(1, 4)).hi < 0
    x = -dot(cross(B, V), A)*(rat(1)-dot(V, A)).inv()
    assert -5*Q < x.lo*128 <= x.hi*128 < -4*Q

    y = I(-Q//128, 0)

    def times(v, k):
        return tuple(r*k for r in v)

    E = add(times(sub(A, times(B, rat(2))), -y), times(cross(A, B), rat(-2)))
    P = add(B, times(E, (-y)*(rat(1)+y*y).inv()))
    u = add(p[175], P)
    w = t.rotation.root(p[175], u, p[171], 1)
    for _ in range(4):
        w = t.seven.refine(w, p[175], u, p[171])
    C = sub(w, p[175])
    for triple, lo in zip([(B, C, E), (C, A, P), (B, C, A), (B, A, E)],
                          [1490, 3, 9, 1490], strict=True):
        r, s, v = triple
        assert 1000*dot(r, cross(s, v)).lo > lo*Q
    print('negative turn excluded by four strict determinant bounds')


def verify(bases, bits):
    a, b = bases
    assert L == t.MOVED and M == t.frame.relay.MOVED == t.keep.CASES[1]
    assert t.keep.CASES[25] == {534, 535, 572, 573}
    assert L | M | DROP <= t.G <= LOCAL <= t.frame.REGION <= t.REGION
    assert t.keep.LARGER <= t.G and not any(L <= s for s in t.keep.CASES)
    assert t.frame.LABELS.isdisjoint(DROP)
    shared = t.gain.centers(a[1]) & t.gain.centers(b[1])
    assert {345, 567} <= shared - t.frame.relay.LOST
    labels = set(BLOCKED[1][0]) | {v for row in BLOCKED[1][1:] for case in row
                                 for v in case if v < 617}
    assert BLOCKED[1][0][0] == 345 and labels <= LOCAL-DROP-{405}
    assert a[1][:1232] == b[1][:1232]
    for i in t.REGION:
        assert all((u.lo, u.hi) == (v.lo, v.hi)
                   for u, v in zip(a[0][i], b[0][i], strict=True))
    assert screen(a) == screen(b)
    negative(a)
    with tempfile.TemporaryDirectory() as tmp:
        remote(a, bits, Path(tmp)/'remote')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(t.gain.run(), 44 if '--fine' in sys.argv else 40)
