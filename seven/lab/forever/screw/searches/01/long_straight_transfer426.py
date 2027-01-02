"""Transport the four-site exclusions after deleting or solving the extra site."""

from pathlib import Path
import json
import sys
import tempfile

import long_straight_force535 as force
import long_straight_release426 as release
from long_straight_front426 import CASES, G, five, free, gain, joined, keep, seven, six, tri

START = set(force.START)-force.TARGETS-release.targets()
ANCHORS = [207, 208, 536]
MIRROR = [207, 314, 534]


def omit(ids, pattern):
    assert all(set(pattern) <= CASES[i] for i in ids)
    return joined(ids)-set(pattern)


def old_only(base, bits, old):
    ids = {i for i in START if {342, 408} <= CASES[i]
           and CASES[i].isdisjoint({178, 179, 464, 341})}
    assert len(ids) == 17
    fixed = G-joined(ids)
    q, h = keep.reflect(base, 342, [178, 179, 464], fixed)
    es = tri.edges(h[:847])
    assert 341 in fixed and all(e in es for e in [(179, 341), (179, 342), (179, 408),
                                                   (341, 408), (342, 408)])
    assert five.roots(q, 179, 341, 342) == {}
    print('no 408 root', sorted(ids))
    assert CASES[25] == {308, 314, 534, 535, 572}
    fixed = G-CASES[25]
    p = keep.reflect(base, 308, [201, 202, 414], fixed)
    q, h = keep.reflect(p, 314, ANCHORS, fixed)
    row = (202, 308, 207, 208, 314)
    assert set(row) <= fixed | {308, 314}
    assert five.pierces(q, tri.tests(h[:847], [row]))

    group = {43, 46, 47, 48}
    dropped = omit(group, {313, 314, 534, 535})
    fixed = G-joined(group)
    p = keep.reflect(base, 313, [206, 207, 415], fixed)
    q, h = keep.reflect(p, 314, ANCHORS, fixed)
    assert (206, 207, 313) in h[:847]
    q[534] = q[206]
    six.project((q, h), keep.P, G-dropped, bits, old, empty=True)
    return ids | {25} | group


def wing(p, extra, bits, wings, fan):
    edge, t, lo, hi, step = seven.TURNS[2]
    assert edge == (175, 176, 345, 566, 567, 569, 568)
    allowed = G-extra
    seven.project(p, edge, allowed, lo, hi, bits, wings)
    item = six.prev.trim(keep.ITEMS[t], extra)
    seven.cover(p, edge, item, allowed, lo, hi, step, bits, fan)


def reflections(base, bits, wings, fan):
    ids = {i for i in START if {314, 535} <= CASES[i]
           and CASES[i].isdisjoint({207, 208, 536, 534, 202, 572})}
    assert len(ids) == 13 and CASES[93] == {314, 535, 345, 566, 569} and 93 in ids
    fixed = G-joined(ids)
    p, h = keep.reflect(base, 314, ANCHORS, fixed)
    es = tri.edges(h[:847])
    assert {534, 202, 572} <= fixed
    assert all(e in es for e in [(207, 314), (207, 534), (207, 535),
                                 (314, 535), (534, 535)])
    roots = five.roots(p, 207, 314, 534)
    assert set(roots) == {1, -1}
    p[535] = roots[-1]
    assert five.pierces(p, tri.tests(h[:847], [(202, 572, 207, 314, 535)]))
    p[535] = roots[1]
    dropped = omit(ids-{93}, {314, 535})
    print('314,535 positive', sorted(ids-{93}), keep.visit((p, h), 568, dropped, bits, fan))
    wing((p, h), set(), bits, wings, fan)

    group = {204, 214, 215, 218}
    other = {248, 256}
    p = keep.reflect(base, 535, MIRROR, G-joined(group | other))
    wing(p, omit(group, {535, 345, 566, 569}), bits, wings, fan)
    print('535 alone', keep.visit(p, 568, omit(other, {535}), bits, fan))
    wing(base, omit([209], {345, 566, 569}), bits, wings, fan)
    return ids | group | other | {209}


def bands(p, edge, ranges, step, drop, bits, old, fan):
    six.project(p, edge, G-drop, bits, old, ranges={edge[2]: ranges})
    for sign, span in zip((1, -1), ranges, strict=True):
        if span is None:
            continue
        lo, hi = span
        cuts = sorted(set(range(lo, hi, step)) | {hi} | ({0} if lo < 0 < hi else set()))
        visits = 0
        for u, v in zip(cuts, cuts[1:]):
            r = keep.turn(p, edge, u, v, sign)
            visits += keep.visit(r, 568, drop, bits, fan)
        print('turn, root, bands, 568 visits', edge[2], sign, len(cuts)-1, visits)


def pairs(base, bits, old, fan):
    ids = set()
    angle = (176, 175, 345, 569, 568)
    for group in [{205, 220, 226, 231}, {216}]:
        p = base if 216 not in group else keep.reflect(base, 535, MIRROR, G-joined(group))
        changed = {345, 569} | ({535} if 216 in group else set())
        bands(p, angle, [None, (-96, 6)], 16, omit(group, changed), bits, old, fan)
        ids |= group

    group = {238, 253, 254, 255}
    extra = omit(group, {534, 535})
    ranges = {534: [(-124, 103), (-124, 5)]}
    six.project(base, keep.P, G-extra, bits, old, ranges=ranges)
    assert free.support(keep.ITEMS[569]) <= G-extra-{535}
    six.fan_cover(base, keep.P, keep.ITEMS[569], bits, fan, ranges=ranges)
    ids |= group

    group = {35, 41, 235, 240, 244, 260, 261, 262, 263, 276, 279, 282}
    bands(base, keep.P, six.RANGES[534], 8, omit(group, {534, 535}), bits, old, fan)
    ids |= group

    group = {102, 108, 118}
    p = keep.reflect(base, 314, ANCHORS, G-joined(group))
    bands(p, keep.P, [(-77, -43), (-77, 170)], 8,
          omit(group, {314, 534, 535}), bits, old, fan)
    ids |= group

    group = {264, 272, 285}
    p = keep.reflect(base, 535, MIRROR, G-joined(group))
    bands(p, keep.G, [(-6, 140), None], 2, omit(group, {535, 568, 569}), bits, old, fan)
    return ids | group


def products(base, bits, old, two, fan):
    a = {96, 110, 111}
    b = {53, 61, 62, 63}
    c = {245, 277, 280, 283}
    for n, group in [(5, a), (3, b)]:
        keep.project_two(base, n, bits, two, allowed=G-omit(group, keep.CASES[n]))
    drop = omit(a, {534})
    total = sum(keep.visit(keep.turn(base, keep.P, u*32, v*32), 569, drop, bits, fan)
                for u, v in [(-6, 0), (0, 8), (8, 15)])
    print('534 alone for 569', total)
    assert total == 20956
    y, x = keep.TWO[3]
    total = 0
    drop = omit(b, {313, 534})
    for i in range(-3, 5):
        p = keep.turn(base, y, i*32, (i+1)*32)
        for j in range(-4, 35):
            r = keep.turn(p, x, j*32, (j+1)*32, 1)
            total += keep.visit(r, 569, drop, bits, fan)
    print('313 and 534 for 569', total)
    assert total == 761116

    six.project(base, keep.P, G-omit(c, {534, 535}), bits, old)
    six.project(base, keep.F, G-omit(c, {568, 569}), bits, old)
    assert free.support(keep.ITEMS[569]) <= G-omit(c, {534, 568, 569})
    assert six.RANGES[534] == [(-77, 103), (-77, 5)]
    for u, v in [(-77, 0), (0, 103)]:
        p = keep.turn(base, keep.P, u, v)
        six.fan_cover(p, keep.F, keep.ITEMS[569], bits, fan)
    return a | b | c


def verify(bases, bits):
    base, other = bases
    assert keep.W <= G and base[1][:1232] == other[1][:1232]
    for i in G:
        assert all((x.lo, x.hi) == (y.lo, y.hi)
                   for x, y in zip(base[0][i], other[0][i], strict=True))
    assert len(START) == 103
    with tempfile.TemporaryDirectory() as tmp:
        old, wings, fan, two = [Path(tmp)/s for s in ('pair', 'wing', 'fan', 'two')]
        for mod, exe in [(six, old), (seven, wings), (free, fan), (keep, two)]:
            tri.compile_cover(Path(mod.__file__).with_suffix('.cpp'), exe, bits)
        done = set()
        for group in [old_only(base, bits, old), reflections(base, bits, wings, fan),
                      pairs(base, bits, old, fan), products(base, bits, old, two, fan)]:
            assert group <= START-done
            done |= group
        live = sorted(START-done)
        assert len(live) == 23 and live == json.loads(Path(__file__).with_suffix('.json').read_text())
        print('left', len(live), live)
        return live


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
