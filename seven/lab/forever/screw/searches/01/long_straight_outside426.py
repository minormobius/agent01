"""Force three changes outside M for 426 and 569, including fixed 534."""

from itertools import combinations
from pathlib import Path
import sys
import tempfile

from long_straight_link426 import FREE, G, M, REGION, free, gain, keep, sets, six, tri
from long_straight_six426 import bands, fan_cost, turn


def screen(base):
    gap = free.support(six.prev.trim(keep.ITEMS[569], FREE | {532, 533}))
    assert gap <= G-FREE and len(gap) == 35 and 534 in gap
    for budget, initial, pinned in [(1, 34, 8), (2, 4879, 545)]:
        live = [tuple(sorted(FREE | set(e))) for e in combinations(sorted(REGION-M), budget)
                if not gap.isdisjoint(e)]
        assert len(live) == initial
        final = sets.filter_disk(base, live, allowed=REGION, expected=pinned, optional=FREE)
        found = {tuple(sorted(set(e)-FREE)) for e in final}
        assert found == (set() if budget == 1 else
                         {(310, 530), (530, 531), (566, 567), (568, 569)})
        print('fixed 534, budget, pairs left', budget, sorted(found))


def remaining(base, bits, old, fan):
    print('zero moves outside M, 569 visits', fan_cost(base, 569, FREE | {532, 533}, bits, fan))
    print('310,530 omitted, 569 visits', fan_cost(base, 569, FREE | {310, 530}, bits, fan))
    assert keep.F == (176, 345, 569, 568, 344)
    six.project(base, keep.F, G-FREE, bits, old)
    assert free.support(keep.ITEMS[569]) <= G-FREE
    six.fan_cover(base, keep.F, keep.ITEMS[569], bits, fan)
    for edge, span in [((204, 311, 531, 530, 310), [(-13, 27), None]),
                       ((175, 345, 566, 567, 346), [(-1464, -1100), (-16, 262)])]:
        six.project(base, edge, G-FREE, bits, old, ranges={edge[2]: span})
        for sign, segment in zip((1, -1), span, strict=True):
            if segment is None:
                continue
            more = [(175, 567, 569, 617, 619)] if edge[2] == 566 and sign == 1 else []
            cost = sum(fan_cost(turn(base, edge, lo, hi, sign), 569, FREE, bits, fan, more)
                       for lo, hi in bands(*segment, 8))
            print('turn, sign, 569 visits', edge[2], sign, cost)


def verify(bases, bits):
    for sheet in bases:
        screen(sheet)
    a, b = bases
    assert a[1][:1232] == b[1][:1232]
    for i in G:
        assert all((x.lo, x.hi) == (y.lo, y.hi)
                   for x, y in zip(a[0][i], b[0][i], strict=True))
    with tempfile.TemporaryDirectory() as tmp:
        old, fan = Path(tmp)/'old', Path(tmp)/'fan'
        for mod, exe in [(six, old), (free, fan)]:
            tri.compile_cover(Path(mod.__file__).with_suffix('.cpp'), exe, bits)
        remaining(a, bits, old, fan)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
