"""Exclude the triples through 332 and 334 by turning their neighbors first."""

import json
from pathlib import Path
import sys
import tempfile

import long_straight_turns429 as turns
from long_straight_choices429 import CHOICES, FREE, R, five, tri
from check import I, Q, add, sub
from long_straight_19 import circle

HERE = Path(__file__)
UNIT = 10**6


def exclude332(base, bits, exe):
    q, h = base
    table = json.loads(turns.HERE.with_suffix('.json').read_text())
    bands = [(481, 523), (548, 564)]
    for d, _, _, a, b in table['522']:
        assert d == -1 and any(lo <= a < b <= hi for lo, hi in bands)
    item, = [r for r in json.loads(FREE.HERE.with_suffix('.json').read_text())['common']
             if r[0][0] == 429]
    assert FREE.support(item).isdisjoint({332, 525}) and FREE.support(item) <= R
    x, rows, _ = item
    assert Q % 1024 == 0
    for lo, hi in bands:
        p = q[:617]
        z = I(lo*(Q//1024), hi*(Q//1024))
        p[522] = add(p[188], circle(sub(p[523], p[188]), sub(p[333], p[188]), -1, z, 1))
        counts = FREE.visit((p, h), x, rows, bits, exe)
        assert counts is not None
        print('excluded through 332', lo, hi, counts)


def exclude334(bases, bits, exe):
    q, h = bases[0]
    x, rows = json.loads(HERE.with_suffix('.json').read_text())
    support = FREE.support([x, rows, None]) | {561}  # last sphere anchor
    assert support-R == {62} and {187, 188, 333, 334, 429, 560, 561, 186} <= support
    items = json.loads(FREE.HERE.with_suffix('.json').read_text())['common']
    for item in items:
        if item[0][0] in {383, 484}:
            assert support.isdisjoint(FREE.support(item))
    # One interval calculation covers both inputs. It uses only these
    # enclosures, with no identification of the two exact placements.
    for p, g in bases[1:]:
        assert h[:1232] == g[:1232]
        for i in support:
            assert all((a.lo, a.hi) == (b.lo, b.hi) for a, b in zip(q[i], p[i]))
    table = json.loads(turns.HERE.with_suffix('.json').read_text())
    assert table['429'] == [[1, -1, 1, -92, 0]] and 92*UNIT <= 22500*4096
    assert Q % UNIT == 0
    steps = [(-22500, -7500, 1000), (-7500, -3000, 500), (-3000, -2500, 250),
             (-2500, -700, 200), (-700, -500, 100), (-500, 0, 50)]
    totals = []
    start = -22500
    for lo, hi, step in steps:
        assert start == lo < hi <= 0 and (hi-lo) % step == 0
        for a in range(lo, hi, step):
            b = a+step
            p = q[:617]
            z = I(-b*(Q//UNIT), -a*(Q//UNIT))
            p[429] = add(p[187], circle(sub(p[333], p[187]), sub(p[188], p[187]), 1, z, -1))
            p[334] = five.roots(p, 187, 429, 186)[-1]
            p[560] = five.roots(p, 186, 334, 561)[1]
            interval = [(a << bits)//UNIT, -((-b << bits)//UNIT)]
            counts = FREE.visit((p, h), x, rows, bits, exe, turn429=interval)
            assert counts is not None, (a, b)
            totals.append(counts[0])
        print('old turn through', hi, 'product visits', sum(totals))
        start = hi
    assert start == 0 and len(totals) == 47


def verify(bases, bits):
    turns.verify(bases, bits)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fan'
        tri.compile_cover(FREE.HERE.with_suffix('.cpp'), exe, bits)
        for base in bases:
            exclude332(base, bits, exe)
        exclude334(bases, bits, exe)
        print('remaining triples', sorted(CHOICES-{(332, 522, 525), (334, 429, 560)}))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(FREE.sheets(), 44 if '--fine' in sys.argv else 40)
