"""Turn the other end of an edge, or change the origin after a reflection."""

from pathlib import Path
import json
import sys
import tempfile

import long_straight_transfer426 as transfer
from long_straight_front426 import CASES, G, free, gain, keep, six, tri

START = json.loads(Path(transfer.__file__).with_suffix('.json').read_text())


def simple(base, bits, old, fan):
    # 36 enlarges the range of 568 by 14 cells.
    assert CASES[36] == {311, 531, 532, 568, 569}
    transfer.bands(base, keep.G, [(-20, 140), None], 2, {311, 531, 532}, bits, old, fan)

    # Only 535 enters the 568 fan, so turn it directly.
    omit = transfer.omit([103, 121], {314, 535})
    edge = (207, 534, 535, 314, 208)
    spans = [(-1117, -515), (-109, 72)]
    six.project(base, edge, G-omit, bits, old, ranges={535: spans})
    assert free.support(keep.ITEMS[568]) <= G-omit-{314}
    visits = 0
    for lo, hi in spans:
        cuts = sorted(set(range(lo, hi, 64)) | {hi} | ({0} if lo < 0 < hi else set()))
        for u, v in zip(cuts, cuts[1:]):
            p = keep.turn(base, edge, u, v)
            visits += keep.visit(p, 568, omit | {314}, bits, fan)
    print('535 for 568', visits)

    omit = {343, 407, 465}
    assert CASES[151] == omit | {344, 568}
    assert CASES[164] == omit | {534, 535}
    edge = (176, 177, 344, 568, 569)
    six.project(base, edge, G-omit, bits, old, ranges={344: [None, (-23, 12)]})
    cuts = sorted(set(range(-23, 12, 4)) | {0, 12})
    visits = sum(keep.visit(keep.turn(base, edge, u, v, -1), 569, omit, bits, fan)
                 for u, v in zip(cuts, cuts[1:]))
    print('344 for 569', visits)
    assert visits == 61656
    span = {534: [(-149, 103), (-149, 5)]}
    six.project(base, keep.P, G-omit, bits, old, ranges=span)
    job = six.prev.trim(keep.ITEMS[569], omit)
    assert free.support(job) <= G-omit-{535}
    six.fan_cover(base, keep.P, job, bits, fan, ranges=span)

    assert CASES[119] == {314, 534, 535, 568, 569}
    p = keep.reflect(base, 314, transfer.ANCHORS, G-CASES[119])
    span = {534: [(-77, -43), (-77, 170)]}
    six.project(p, keep.P, G-{568, 569}, bits, old, ranges=span)
    six.project(p, keep.F, G-{534, 535}, bits, old)
    assert free.support(keep.ITEMS[569]) <= G-{535}
    for lo, hi in [(-77, 0), (0, 170)]:
        six.fan_cover(keep.turn(p, keep.P, lo, hi), keep.F, keep.ITEMS[569], bits, fan)
    return {36, 103, 121, 151, 164, 119}


def coupled(base, bits, two, fan):
    assert CASES[45] == keep.CASES[5] | {313}
    q, h = keep.reflect(base, 313, [206, 207, 415], G-CASES[45])
    assert (206, 207, 313) in h[:847]
    q[534] = q[206]
    keep.project_two((q, h), 5, bits, two, allowed=G, expected=[21, 273, 0])

    # Pair projection need not have a wing on the first entry.
    for i, y, drop, expected, lo, hi in [
        (26, (202, 201, 308, 572, 573), {414}, [21, 3507, 288], -3, 23),
        (109, (208, 207, 314, 314, 208), {536, 537}, [36, 3816, 199], -6, 12)
    ]:
        assert CASES[i] == {y[2], y[3], 534, 535} | drop
        cells, counts = keep.pair_cells(base, y, keep.P, bits, two, G-drop)
        assert counts == expected
        assert all(d == 1 and lo <= u < hi and mask in (1, 2, 3)
                   for d, u, _, _, mask in cells)
        omit = CASES[i]-{534}
        assert free.support(keep.ITEMS[569]) <= G-omit
        cuts = sorted(set(range(lo, hi, 4)) | {0, hi})
        visits = sum(keep.visit(keep.turn(base, keep.P, u*32, v*32), 569, omit, bits, fan)
                     for u, v in zip(cuts, cuts[1:]))
        print(i, counts, '569 visits', visits)

    assert CASES[44] == keep.CASES[3] | {314}
    q, h = keep.reflect(base, 314, transfer.ANCHORS, G-CASES[44])
    assert (207, 208, 314) in h[:847]
    q[535] = q[208]
    y, x = keep.TWO[3]
    cells, counts = keep.pair_cells((q, h), y, x, bits, two, G, refine=True)
    assert counts == [19, 1513, 288]
    visits = 0
    for d, u, e, z, mask in cells:
        assert (d, e, mask) == (-1, 1, 1) and -3 <= z < 5 and -3 <= u < 33
        p = keep.turn((q, h), y, z*32, (z+1)*32, chart=e)
        r = keep.turn(p, x, u*32, (u+1)*32, 1, chart=d)
        visits += keep.visit(r, 569, {415, 535}, bits, fan)
    print(44, counts, '569 visits', visits)
    return {26, 44, 45, 109}


def verify(bases, bits):
    base, other = bases
    assert keep.W <= G and base[1][:1232] == other[1][:1232]
    for i in G:
        assert all((x.lo, x.hi) == (y.lo, y.hi)
                   for x, y in zip(base[0][i], other[0][i], strict=True))
    with tempfile.TemporaryDirectory() as tmp:
        old, fan, two = [Path(tmp)/s for s in ('pair', 'fan', 'two')]
        for mod, exe in [(six, old), (free, fan), (keep, two)]:
            tri.compile_cover(Path(mod.__file__).with_suffix('.cpp'), exe, bits)
        free.controls(base, bits, fan)
        done = coupled(base, bits, two, fan) | simple(base, bits, old, fan)
        assert done <= set(START) and len(done) == 10
        live = sorted(set(START)-done)
        assert live == json.loads(Path(__file__).with_suffix('.json').read_text())
        print('left', len(live), live)
        return live


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
