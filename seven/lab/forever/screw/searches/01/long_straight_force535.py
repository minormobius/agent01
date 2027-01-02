"""Eliminate the five remaining supports moving 534 without 535."""

from pathlib import Path
import json
import sys
import tempfile

import long_straight_pivots426 as pivots
from long_straight_front426 import CASES, G, free, gain, joined, keep, six, tri

START = json.loads(Path(pivots.__file__).with_suffix('.json').read_text())
TARGETS = {37, 59, 60, 71, 72}
PAIR = (207, 206, 313, 534, 535)
SPAN = {313: [None, (-134, 76)]}


def bands(base, width=32):
    lo, hi = SPAN[313][1]
    cuts = list(range(lo, 0, width)) + list(range(0, hi, width)) + [hi]
    for u, v in zip(cuts, cuts[1:]):
        yield u, v, keep.turn(base, PAIR, u, v, -1)


def verify(bases, bits):
    assert {i for i in START if 534 in CASES[i] and 535 not in CASES[i]} == TARGETS
    assert all({313, 415, 534} <= CASES[i] for i in TARGETS)
    base, other = bases
    assert base[1][:1232] == other[1][:1232]
    for i in G:
        assert all((x.lo, x.hi) == (y.lo, y.hi)
                   for x, y in zip(base[0][i], other[0][i], strict=True))
    with tempfile.TemporaryDirectory() as tmp:
        old, fan = [Path(tmp)/s for s in ('pair', 'fan')]
        tri.compile_cover(Path(six.__file__).with_suffix('.cpp'), old, bits)
        tri.compile_cover(free.HERE.with_suffix('.cpp'), fan, bits)
        omit = joined(TARGETS-{72})-{313, 534}
        six.project(base, PAIR, G-omit, bits, old, ranges=SPAN)
        assert free.support(keep.ITEMS[568]) <= G-omit
        total = sum(keep.visit(p, 568, omit, bits, fan) for _, _, p in bands(base))
        assert total == 21856
        print('four supports, 568 visits', total)

        assert CASES[72] == {313, 415, 534, 568, 569}
        six.project(base, PAIR, G-{415, 568, 569}, bits, old, ranges=SPAN)
        six.project(base, keep.F, G-{313, 415, 534}, bits, old)
        assert six.RANGES[569] == [(-52, 2), None]
        assert free.support(keep.ITEMS[569]) <= G-{415}
        total = 0
        for lo, hi, p in bands(base):
            cost = 0
            for j in range(-52, 2):
                q = keep.turn(p, keep.F, j, j+1, 1)
                n = free.visit(q, *keep.ITEMS[569][:2], bits, fan)
                assert n is not None, (lo, hi, j)
                cost += n[0]
            print('case 72, 313 endpoints, 569 visits', lo, hi, cost)
            total += cost
        assert total == 2209312
        print('case 72 total', total)
    live = [i for i in START if i not in TARGETS]
    assert len(live) == 113 and sum(534 in CASES[i] for i in live) == 43
    return live


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
