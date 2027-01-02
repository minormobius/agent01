"""A single change outside M to keep 313 and 344 forces a turn through 535."""

from pathlib import Path
import sys
import tempfile

import long_straight_far569 as far
import long_straight_fivesets426 as sets
from long_straight_next426 import REGION, free, gain, keep, six, tri
from check import Q, dot, sub


def screen(base):
    # The previous quartet forces a change in support minus M
    # if 534 has moved. Its three anchors are included.
    _, support = far.request(base, 40)
    assert len(support) == 46 and {207, 313, 535} <= support
    assert support & far.M == {534}
    assert support | far.M <= REGION <= far.t.REGION
    assert len(REGION) == 142
    # If 345 is required too, the independent near exclusion survives.
    near345 = {v for group in far.near.DATA['345'] for row in group for v in row if v < 590}
    near345 |= {345, 566, 569, 175, 176}
    assert len(near345) == 19 and near345 <= REGION-far.M-{535}
    assert {313, 344, 345, 426} <= gain.centers(base[1])
    candidates = [tuple(sorted(far.M | {j})) for j in sorted(support-far.M)]
    optional = {309, 426, 573}
    left = sets.filter_disk(base, candidates, allowed=REGION, expected=15, optional=optional)
    assert [next(iter(set(row)-far.M)) for row in left] == [313, 535]

    # A moved 313 must reflect through these anchors. This prevents
    # any unit ray at 207 making 60 degrees with both 313 and 535.
    p, h = base
    edges = tri.edges(h[:847])
    assert {206, 207, 313, 415, 534, 535} <= REGION-optional
    reflected = tri.reflected(p, 313, [206, 207, 415], edges)
    assert {(207, 535), (207, 534), (313, 534), (534, 535)} <= edges
    co = dot(sub(reflected[313], p[207]), sub(p[535], p[207]))
    assert 2*co.hi < -Q
    print('single change outside M', len(candidates), 'to 535')


def project(base, bits, pair, fan):
    # Use only the first half of next426.exclude535. No star at 426.
    edge = (207, 313, 534, 535, 314)
    allowed = REGION-{309, 426, 573}
    cells = six.project(base, edge, allowed, bits, pair, negative=[None, (-469, -229)])
    assert free.support(keep.ITEMS[569]) <= allowed-{535}
    six.fan_cover(base, edge, keep.ITEMS[569], bits, fan)
    negative = [i for d, i, mask in cells if d == -1]
    assert negative == list(range(-469, -229))
    print('negative cells', len(negative), min(negative), max(negative)+1)


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        pair, fan = Path(tmp)/'pair', Path(tmp)/'fan'
        tri.compile_cover(Path(six.__file__).with_suffix('.cpp'), pair, bits)
        tri.compile_cover(free.HERE.with_suffix('.cpp'), fan, bits)
        for base in bases:
            screen(base)
            project(base, bits, pair, fan)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
