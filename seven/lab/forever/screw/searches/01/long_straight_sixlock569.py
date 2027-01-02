"""Changing either 309 or 426 forces the entire exchange through six changes."""

from collections import Counter
import json
from pathlib import Path
import sys
import tempfile

import long_straight_sixturns569 as turns
import long_straight_transfer426 as transfer
from long_straight_sixturns569 import G, M, five, free, gain, keep, seven, six, tri

START = json.loads(Path(turns.__file__).with_suffix('.json').read_text())
turns.check_list(START)
CASES = list(map(set, START))
FAN = free.support(keep.ITEMS[568])


def select(pattern, protect):
    ids = turns.projected(CASES, pattern, protect)
    omit = turns.union(CASES, ids)-pattern
    assert omit.isdisjoint(protect)
    return ids, omit


def mirrors(base, bits, old, fan):
    anchors = {207, 208, 536}
    pattern = {314, 535}
    ids, omit = select(pattern, anchors | {202, 572} | FAN)
    assert len(ids) == 107
    fixed = G-omit-pattern
    p, h = keep.reflect(base, 314, transfer.ANCHORS, fixed)
    assert {534, 202, 572} <= fixed
    assert {(207, 314), (207, 534), (207, 535), (314, 535), (534, 535)} <= tri.edges(h[:847])
    roots = five.roots(p, 207, 314, 534)
    assert set(roots) == {-1, 1}
    p[535] = roots[-1]
    assert five.pierces(p, tri.tests(h[:847], [(202, 572, 207, 314, 535)]))
    p[535] = roots[1]
    print('after reflection, 568 visits', keep.visit((p, h), 568, omit, bits, fan))

    pattern = {313, 314, 534, 535}
    group, omit = select(pattern, anchors | {206, 415, 308, 572})
    assert len(group) == 47
    fixed = G-omit-pattern
    p = keep.reflect(base, 314, transfer.ANCHORS, fixed)
    q, h = keep.reflect(p, 313, [206, 207, 415], fixed)
    assert (206, 207, 313) in h[:847]
    q[534] = q[206]
    six.project((q, h), keep.P, G-omit, bits, old, empty=True)
    return ids | group


def wings(base, bits, wing, fan):
    ids = set()
    # For each of these two triples all three extra sites are free.
    omit = {310, 426, 530}
    item = six.prev.trim(keep.ITEMS[569], omit)
    for edge, t, lo, hi, step in seven.TURNS[:2]:
        assert t == 569 and free.support(item) <= G-omit
        pattern = {edge[2], edge[3], edge[5]}
        ids.add(CASES.index(pattern | omit))
        if edge[2] == 313:
            lo = -148
        seven.project(base, edge, G-omit, lo, hi, bits, wing)
        seven.cover(base, edge, item, G-omit, lo, hi, step, bits, fan)
    return ids


def pairs(base, bits, old, fan):
    # Project 534 and then reconstruct both 535 signs for the 568 test.
    pattern = {534, 535}
    protect = set(keep.P) | FAN | {308, 572, 341}
    ids, omit = select(pattern, protect)
    assert len(ids) == 157
    transfer.bands(base, keep.P, six.RANGES[534], 8, omit, bits, old, fan)
    pattern = {314, 534, 535}
    group, omit = select(pattern, protect | {208, 536, 470, 471})
    assert len(group) == 17
    p = keep.reflect(base, 314, transfer.ANCHORS, G-pattern-omit)
    transfer.bands(p, keep.P, [(-77, -43), (-77, 170)], 8, omit, bits, old, fan)
    ids.update(group)

    # Allow free 566 and 567. Two versions agree on the projected range.
    edge = (176, 175, 345, 569, 568)
    protect = FAN | {176, 175, 311, 312, 346, 531, 532, 533}
    for moved in (False, True):
        pattern = {345, 569} | ({535} if moved else set())
        needed = protect | (set(transfer.MIRROR) if moved else set())
        group, omit = select(pattern, needed)
        assert len(group) == (48 if moved else 44)
        p = keep.reflect(base, 535, transfer.MIRROR, G-pattern-omit) if moved else base
        assert {566, 567} <= omit
        transfer.bands(p, edge, [None, (-96, 6)], 16, omit, bits, old, fan)
        ids.update(group)
    return ids


def endpoints(base, bits, old, fan):
    pattern = {535, 568, 569}
    required = set(keep.G) | FAN | set(transfer.MIRROR)
    p = keep.reflect(base, 535, transfer.MIRROR, G-pattern)
    ids = set()
    for extra in [{311, 312, 346}, {530, 531, 532, 533}]:
        group, omit = select(pattern, required | extra)
        print('reflected 535, projected sets', len(group))
        six.project(p, keep.G, G-omit, bits, old, ranges={568: [(-6, 140), None]})
        ids.update(group)
    assert len(ids) == 15
    omit = turns.union(CASES, ids)-pattern
    assert FAN <= G-omit
    visits = sum(keep.visit(keep.turn(p, keep.G, u, u+2, 1), 568, omit, bits, fan)
                 for u in range(-6, 140, 2))
    print('reflected 535, shared tips, fan visits', visits)
    return ids


def verify(bases, bits):
    base, other = bases
    assert base[1][:1232] == other[1][:1232]
    for i in G:
        assert all((u.lo, u.hi) == (v.lo, v.hi)
                   for u, v in zip(base[0][i], other[0][i], strict=True))
    with tempfile.TemporaryDirectory() as tmp:
        exes = []
        for module in [six, seven, free]:
            exe = Path(tmp)/module.__name__
            tri.compile_cover(Path(module.__file__).with_suffix('.cpp'), exe, bits)
            exes.append(exe)
        old, wing, fan = exes
        killed = mirrors(base, bits, old, fan) | wings(base, bits, wing, fan)
        killed |= pairs(base, bits, old, fan)
        killed |= endpoints(base, bits, old, fan)
    remaining = [sorted(e) for i, e in enumerate(CASES) if i not in killed]
    print('removed, remaining', len(killed), len(remaining))
    assert Counter(tuple(sorted(M.intersection(e))) for e in remaining) == {
        (): 256, (534,): 222, (534, 573): 59, (573,): 4}
    assert len(remaining) == 541 and all(573 not in e or 572 in e for e in remaining)
    return remaining


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    result = verify(gain.run(), 44 if '--fine' in sys.argv else 40)
    assert result == json.loads(Path(__file__).with_suffix('.json').read_text())
