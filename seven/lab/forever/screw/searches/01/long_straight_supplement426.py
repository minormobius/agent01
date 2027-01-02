"""Which two extra sites can restore 426 on the four-move support?"""

from itertools import combinations
from pathlib import Path
import sys
import tempfile

from long_straight_front426 import G, free, gain, gate, keep, last, sets, six, tri
from long_straight_six426 import turn, bands
from long_straight_local426 import REGION
from check import I, add, cross, rat, scale, sub

M = {309, 426, 534, 573}
EXTRA = {405, 537, 544, 603}
REST = {(535, 572)}


def candidates(base):
    assert M == gate.MOVED and gate.REGION <= G
    # The original gate requires one of its 25 anchors to change.
    # The single-release obstruction requires BOTH extra changes in G.
    live = [tuple(sorted(M | {i, j})) for i, j in combinations(sorted(G-M), 2)
            if {i, j} & gate.REGION]
    assert len(live) == 3125
    found = sets.filter_disk(base, live, allowed=REGION, expected=398)
    assert len(found) == 31
    return {tuple(sorted(set(e)-M)) for e in found}


def short(base, bits, old, fan, pair, reverse):
    # The 313 implication of last.screen uses no other changed site.
    assert last.screen(base) == {414, 535, 572}
    pinned = {(313, x) for x in EXTRA | {414, 572}}
    assert all({206, 207, 415, 535}.isdisjoint(e) for e in pinned)
    # Simultaneously omit both 306 and 542 from the original gate.
    drop = {306, 542}
    p = gate.relay.reflect(base)
    cells, stats = gate.cells_for(p, bits, old, omit=drop)
    assert stats == [120, 5, 8, 1953] and cells == [[1, i, 1] for i in range(-5, 0)]
    assert drop.isdisjoint({207, 313, 535})
    job = six.prev.trim([*gate.FAN, None], drop)
    assert free.support(job) <= gate.REGION-drop-{573}
    print('306,542 omitted, 426 visits', cover(p, job, 5, bits, fan))
    assert gate.REGION.isdisjoint({543, 544})
    killed = pinned | {(306, 543), (306, 544), (542, 543)}

    # 307 changes by reflection and therefore fixes two choices at 414.
    assert {307, 545}.isdisjoint(gate.REGION)
    q, h = keep.reflect(p, 307, [200, 201, 545], REGION-M-{307, 414})
    es = tri.edges(h[:847])
    assert {(201, 307), (201, 308), (201, 414), (307, 414), (308, 414)} <= es
    roots = six.five.roots(q, 201, 307, 308)
    assert set(roots) == {-1, 1}
    for sign, point in roots.items():
        q[414] = point
        cells, stats = gate.cells_for((q, h), bits, old)
        assert cells == [[1, i, 1] for i in range(-5, 0)]
        print('307, 414 root and projection', sign, stats)

    # Reflect 308 instead. Both choices at 414 force a strict piercing.
    q, h = keep.reflect(p, 308, [201, 202, 572], G-M-{308, 414})
    roots = six.five.roots(q, 201, 307, 308)
    assert set(roots) == {-1, 1}
    for point in roots.values():
        q[414] = point
        rows = [(207, 534, 202, 308, 572), (96, 200, 201, 308, 414)]
        assert any(six.five.pierces(q, tri.tests(h[:847], [row])) for row in rows)
    killed |= {(307, 414), (308, 414)}

    # 313 and 535. 206 becomes the angular origin for 534.
    q, h = keep.reflect(base, 313, [206, 207, 415], G-M-{313, 535})
    assert (206, 207, 313) in h[:847]
    q[534] = q[206]
    six.project((q, h), keep.P, G-{309, 426, 573}, bits, pair, empty=True)
    killed.add((313, 535))

    # The first gate still supplies the narrow 426 fan exclusion. None
    # of these extra labels occur in it. The reflected 414 gate and
    # reverse 572 turn are also independent of EXTRA.
    assert (EXTRA | {307, 314, 414, 534, 535, 572, 573}).isdisjoint(
        free.support([*gate.FAN, None]))
    assert EXTRA.isdisjoint(gate.REGION | {307})
    gate.verify(base, bits, old, fan)
    gate.verify(base, bits, old, fan, moved414=True)
    last.exclude572(base, bits, old, reverse, omit=EXTRA)
    p = keep.reflect(base, 414, [201, 307, 308], G-M-{414, 572})
    last.exclude572(p, bits, old, reverse, reflected414=True)
    killed |= {tuple(sorted((i, j))) for i in [414, 572] for j in EXTRA}
    return killed | {(414, 572)}


def cover(base, job, length, bits, fan):
    p, h = base
    p = p[:617]
    z = I(rat(-length, 4096).lo, 0)
    u, v = sub(p[310], p[203]), sub(p[204], p[203])
    d = add(scale(sub(u, scale(v, rat(2))), z), scale(cross(u, v), rat(2)))
    p[426] = add(p[204], scale(d, z*(rat(1)+z*z).inv()))
    p[309] = six.five.roots(p, 203, 426, 202)[1]
    assert 0 < length <= 4096
    counts = free.visit((p, h), *job[:2], bits, fan, turn426=True if length == 5 else length)
    assert counts is not None
    return counts[0]


def turn535(base, bits, old, fan, pair):
    # The 569 fan needs 534 alone on the near chart. On the far chart
    # solve for 535 too, projecting onto the known narrow 426 band.
    assert free.support(keep.ITEMS[569]) <= G-((M | EXTRA | {314, 414, 535})-{534})
    spans = {534: [(-77, 170), (-77, 170)]}
    for i, anchors in [(None, None), (414, [201, 307, 308]), (314, [207, 208, 536])]:
        p = keep.reflect(base, i, anchors, G-M-{i, 535}) if i else base
        allowed = G-{309, 426, 573}-(set() if i else EXTRA)
        hi = -397 if i == 314 else -229
        six.project(p, keep.P, allowed, bits, pair, ranges=spans, negative=[None, (-469, hi)])
        for u in range(-469, hi, 12):
            b = keep.turn(p, keep.P, u, u+12, -1, chart=-1)
            cells, _ = gate.cells_for(b, bits, old, moved414=i == 414)
            assert cells == [[1, j, 1] for j in range(-5, 0)]
        print('535, extra reflection, far bands', i, (hi+469)//12)
    six.fan_cover(base, keep.P, keep.ITEMS[569], bits, fan, ranges=spans)
    return {tuple(sorted((535, i))) for i in EXTRA | {414, 314}}


def turn531(base, bits, old, fan, pair):
    p = gate.relay.reflect(base)
    edge = (204, 311, 531, 530, 310)
    six.project(p, edge, G-{309, 426, 573}, bits, pair, ranges={531: [(-13, 27), None]})
    for lo, hi in [(-13, 0), (0, 27)]:
        b = turn(p, edge, lo, hi, 1)
        cells, _ = gate.cells_for(b, bits, old)
        assert all(d == s == 1 and -12 <= j < 0 for d, j, s in cells)
    cuts = [-13, 0, 8, 16, 20, 23, 25, 27]
    visits = sum(cover(turn(p, edge, lo, hi, 1), gate.FAN, 12, bits, fan)
                 for lo, hi in zip(cuts, cuts[1:]))
    print('531, wider 426 visits', visits)
    return {(530, 531)}



def turn313(base, bits, old, fan, wings):
    # Both 534 signs can survive the old test. One fails at 569,
    # the other at 426. No test below uses 415 after projection.
    edge, t, lo, hi, step = keep.seven.TURNS[0]
    assert edge == (206, 207, 313, 415, 312, 534, 535) and (lo, hi) == (-76, 131)
    allowed = G-{309, 426, 573}
    keep.seven.project(base, edge, allowed, lo, hi, bits, wings, both=True)
    keep.seven.cover(base, edge, keep.ITEMS[t], allowed, lo, hi, step, bits, fan)
    assert 415 not in gate.REGION
    visits = 0
    for l, r in bands(-hi, -lo, 12):
        p = turn(base, (207, 206, 313, 534, 535), l, r, 1)
        cells, _ = gate.cells_for(p, bits, old)
        assert all(d == s == 1 and -5 <= j < 0 for d, j, s in cells)
        if cells:
            visits += cover(p, gate.FAN, 5, bits, fan)
    print('313, positive 534, 426 visits', visits)
    return {(313, 415)}


def turn310(base, bits, old, fan, pair):
    p = gate.relay.reflect(base)
    edge = (204, 203, 310, 530, 531)
    six.project(p, edge, G-{309, 426, 573}, bits, pair, ranges={310: [None, (-20, 32)]})
    visits = 0
    for j in range(-20, 32):
        q = turn(p, edge, j, j+1, -1)
        # The new 310 still makes a unit triangle with 203,204,
        # so 204 is still a valid angular origin for 426.
        cells, _ = gate.cells_for(q, bits, old)
        assert cells and all(d == s == 1 and -15 <= i < 0 for d, i, s in cells)
        length = max(-i for d, i, s in cells)
        visits += cover(q, gate.FAN, length, bits, fan)
    print('310, 52 bands, 426 visits', visits)
    assert visits == 83746
    return {(310, 530)}


def verify(bases, bits):
    base, other = bases
    assert base[1][:1232] == other[1][:1232]
    for i in G | {545}:
        assert all((x.lo, x.hi) == (y.lo, y.hi)
                   for x, y in zip(base[0][i], other[0][i], strict=True))
    live = candidates(base)
    assert live == candidates(other)
    with tempfile.TemporaryDirectory() as tmp:
        old, fan, pair, reverse = [Path(tmp)/s for s in ('gate', 'fan', 'pair', 'reverse')]
        wings = Path(tmp)/'wings'
        for mod, exe in [(keep.seven, wings), (gate, old), (free, fan), (six, pair), (last, reverse)]:
            tri.compile_cover(Path(mod.__file__).with_suffix('.cpp'), exe, bits)
        done = short(base, bits, old, fan, pair, reverse)
        done |= turn535(base, bits, old, fan, pair)
        done |= turn531(base, bits, old, fan, pair)
        done |= turn313(base, bits, old, fan, wings)
        done |= turn310(base, bits, old, fan, pair)
        assert live == done | REST and not done & REST
        print('remaining extra pairs', sorted(REST))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
