"""Test the two possible single reflections next to the moving 534,535 pair."""

import json
from pathlib import Path
import sys
import tempfile

import long_straight_front426 as front
from long_straight_front426 import CASES, G, free, gain, joined, keep, six, tri

START = json.loads(Path(front.__file__).with_suffix('.json').read_text())


def select(i, anchors, protect=()):
    triple = {i, 534, 535}
    needed = set(anchors) | set(keep.P) | set(protect)
    return [k for k in START if triple <= CASES[k] and (CASES[k]-triple).isdisjoint(needed)]


def verify(bases, bits):
    base, other = bases
    assert base[1][:1232] == other[1][:1232]
    for i in G:
        assert all((u.lo, u.hi) == (v.lo, v.hi)
                   for u, v in zip(base[0][i], other[0][i], strict=True))
    with tempfile.TemporaryDirectory() as tmp:
        old, fan = [Path(tmp)/n for n in ('pair', 'fan')]
        tri.compile_cover(Path(six.__file__).with_suffix('.cpp'), old, bits)
        tri.compile_cover(Path(free.__file__).with_suffix('.cpp'), fan, bits)
        anchors = [206, 207, 415]
        left = select(313, anchors)
        assert len(left) == 21
        p, h = keep.reflect(base, 313, anchors, G-joined(left))
        assert (206, 207, 313) in h[:847]
        p[534] = p[206]
        allowed = G-(joined(left)-{313, 534, 535})
        six.project((p, h), keep.P, allowed, bits, old, empty=True)

        anchors = [207, 208, 536]
        item = keep.ITEMS[569]
        right = select(314, anchors, {572, 308} | free.support(item))
        assert len(right) == 16
        reflected = keep.reflect(base, 314, anchors, G-joined(right))
        spans = {534: [(-128, 192), (-128, 192)]}
        for group in [right[:8], right[8:]]:
            allowed = G-(joined(group)-{314, 534, 535})
            six.project(reflected, keep.P, allowed, bits, old, ranges=spans)
        assert free.support(item) <= G-(joined(right)-{534})
        six.fan_cover(reflected, keep.P, item, bits, fan, ranges=spans)
    remaining = [k for k in START if k not in left+right]
    assert len(remaining) == 118 and sum(534 in CASES[k] for k in remaining) == 48
    assert remaining == json.loads(Path(__file__).with_suffix('.json').read_text())
    exceptions = [k for k in remaining if 534 in CASES[k] and 535 not in CASES[k]]
    assert exceptions == [37, 59, 60, 71, 72]
    assert all({313, 415} <= CASES[k] for k in exceptions)
    print('left, right, remaining', len(left), len(right), len(remaining))
    return remaining


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
