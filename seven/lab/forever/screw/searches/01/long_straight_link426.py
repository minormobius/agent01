"""Exclude the last pair 535,572 and allow optional 309,426,573."""

from itertools import combinations
from pathlib import Path
import sys
import tempfile

import long_straight_supplement426 as prior
from long_straight_supplement426 import G, M, REGION, free, gain, gate, keep, last, sets, six, tri
from long_straight_front426 import seven

FREE = {309, 426, 573}
SITES = M | {535, 572}


def optional_screen(base):
    assert G <= REGION and len(REGION) == 165 and FREE == M-{534}
    live = [tuple(sorted(M | {i, j})) for i, j in combinations(sorted(G-M), 2)
            if {i, j} & gate.REGION]
    assert len(live) == 3125
    found = sets.filter_disk(base, live, allowed=REGION, expected=398, optional=FREE)
    assert len(found) == 31
    assert {tuple(sorted(set(e)-M)) for e in found} == prior.candidates(base)


def coupled(base, bits, old, fan, pair, reverse):
    assert gate.REGION <= G and gate.MOVED == M
    cells, stats = gate.cells_for(base, bits, old, free572=True, omit={534, 535})
    assert stats == [121, 1610, 8, 34253]
    assert cells == ([[1, i, 1] for i in range(-5, 0)] +
                     [[-1, i, 1] for i in range(1975, 3580)])
    assert free.support([*gate.FAN, None]) <= G-(SITES-{309, 426})
    print('426, near visits', prior.cover(base, gate.FAN, 5, bits, fan))

    # Split the nonconvex range of the positive root on the far chart.
    assert keep.P == (207, 313, 534, 535, 314)
    cells = six.project(base, keep.P, G-FREE-{572}, bits, pair,
                        ranges={534: [(-77, 2048), (-77, 5)]},
                        negative=[(-2048, 1130), (-1168, 771)])
    assert len(cells) == 5120
    spans = [(1, 1, 680, 2048), (-1, 1, -2048, -939), (-1, 1, 954, 1130),
             (-1, -1, -1168, 0), (-1, -1, 0, 771)]
    for d, i, mask in cells:
        if d == 1 and -77 <= i < 680:
            continue
        for bit, sign in [(1, 1), (2, -1)]:
            if mask & bit:
                assert any((d, sign) == (e, t) and l <= i < u for e, t, l, u in spans)

    # Near 534 has no completion at 569 even without 535.
    omit = SITES-{534}
    cuts = [-77, 0, 51, 179, 307, 435, 563, 680]
    assert keep.W <= G
    cost = sum(keep.visit(keep.turn(base, keep.P, l, u), 569, omit, bits, fan)
               for l, u in zip(cuts, cuts[1:]))
    print('569, near visits', cost)

    count = nodes = leaves = orders = 0
    for chart, sign, lo, hi in spans:
        for l in range(lo, hi, 64):
            p, h = keep.turn(base, keep.P, l, min(hi, l+64), sign, chart=chart)
            for _ in range(3):
                p[535] = seven.refine(p[535], p[207], p[534], p[314])
            a, b, c = last.reverse_cover((p, h), bits, reverse, ordered=True)
            assert a == 2*b-4 and c >= 0
            count += 1
            nodes += a
            leaves += b
            orders += c
    print('reverse bands, nodes, leaves, order tests passed', count, nodes, leaves, orders)
    assert count == 75 and orders > 0


def verify(bases, bits):
    base, other = bases
    for sheet in bases:
        optional_screen(sheet)
    assert base[1][:1232] == other[1][:1232]
    for i in G:
        assert all((x.lo, x.hi) == (y.lo, y.hi)
                   for x, y in zip(base[0][i], other[0][i], strict=True))
    with tempfile.TemporaryDirectory() as tmp:
        old, fan, pair, reverse = [Path(tmp)/s for s in ('gate', 'fan', 'pair', 'reverse')]
        for mod, exe in [(gate, old), (free, fan), (six, pair), (last, reverse)]:
            tri.compile_cover(Path(mod.__file__).with_suffix('.cpp'), exe, bits)
        # The earlier gate also has a positive control on the original disk.
        gate.verify(base, bits, old, fan)
        last.exclude572(base, bits, old, reverse)
        coupled(base, bits, old, fan, pair, reverse)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
