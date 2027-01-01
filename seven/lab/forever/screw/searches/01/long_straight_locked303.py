"""Certify every remaining sixth-ring opening on the two 145-single sheets."""

import json
import sys
import tempfile
from pathlib import Path

import long_straight_fixed303 as fixed
from long_straight_growth145 import crossing, five, tri

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
SINGLES = [
    {233: [(116, 588, 233, 751, 1463), (70, 111, 233, 686, 1463)],
     234: [(234, 1463, 235, 591, 684), (70, 111, 234, 687, 1463)]},
    {234: [(234, 1449, 115, 590, 591), (111, 112, 234, 687, 1449)],
     240: [(47, 58, 240, 712, 1449), (81, 126, 240, 712, 1449)]}
]


def singles(q, h, data):
    assert set(data) == set(range(232, 379))-{t for t, _, _ in h[1232:1522]}
    for t, rows in data.items():
        a, b = sorted(k for i, j, k in h[847:1232] if t in (i, j))
        fan = [(t, a, len(q)), (t, b, len(q))]
        roots = five.roots(q, t, a, b)
        for sign, row in zip((-1, 1), rows, strict=True):
            assert five.pierces(q+[roots[sign]], tri.tests(h[:1232]+fan, [row]))
    print('singles excluded', sorted(data))


def verify(index, base, bits, exe):
    q, h = base
    singles(q, h, SINGLES[index])
    left = set(range(379, 617))-{t for t, _, _ in h[1522:]}
    cells = [{}, {}, {}]
    leaves = [0, 0, 0]
    for mode, x, rows, expected in DATA[index]:
        t, a, c, b = x
        left.remove(t)
        if mode == 0:
            faces = h[:847]+[r for r in h[847:1232] if t in r]
        elif mode == 1:
            faces = h[:1232]
        else:
            assert mode == 2
            faces = h
        option = '--tight' if index == 1 and t == 574 else '--paired'
        count, needed = fixed.visit(q, faces, x, rows, bits, exe, option)
        assert {a, b} <= needed and (mode or needed == {a, b})
        assert mode == 2 or max(needed) < 1002
        assert count == expected, (t, count, expected)
        leaves[mode] += count
        for k in range(mode, 3):
            cells[k][t] = needed
    assert not left
    print('cumulative double exclusions', [len(g) for g in cells], 'additional leaves', leaves)
    bounds = [fixed.packing(g) for g in cells]
    print('disjoint requirements', bounds)
    assert bounds == [[39, 49, 55], [39, 52, 58]][index]
    for option in ('--paired', '--tight'):
        fixed.controls(q, h, bits, exe, option)
    return cells


def replay(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'cover'
        tri.compile_cover(fixed.HERE.with_suffix('.cpp'), exe, bits)
        return [verify(i, base, bits, exe) for i, base in zip(range(2), bases, strict=True)]


def sheets():
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, g))[-1])
    return fixed.growth.verify(patch)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    replay(sheets(), 44 if '--fine' in sys.argv else 40)
