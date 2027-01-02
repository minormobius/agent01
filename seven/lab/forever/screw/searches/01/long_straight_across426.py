"""Restore 426 and every bridge on the other six-change support."""

import json
from pathlib import Path

import long_straight_attain426 as fit
from long_straight_attain426 import box_point, five, gain, tri

ROWS = json.loads(Path(__file__).with_suffix('.json').read_text())
LOST = {344, 470}
ADD = {568, 569}
TIPS = {624, 630, 632, 696, 709, 757, 798, 799, 800, 833, 834, 867, 951, 981}
REBUILT = {307, 308, 309, 313, 314, 345, 407, 414, 534, 535, 536, 572, 573}


def place(sheet, point=box_point):
    q, h = sheet
    assert LOST | REBUILT | {426} <= gain.centers(h)
    f = h[:1232]+[r for r in h[1232:] if r[0] not in LOST]
    kept = sorted(set().union(*f))
    assert kept[:1002] == list(range(1002)) and len(kept) == len(q)-3
    names = {t: i for i, t in enumerate(kept)}
    f = [tuple(names[i] for i in r) for r in f]
    v = fit.shift(sheet, point)+[q[i] for i in kept[617:]]
    assert {r[1] for r in ROWS if r[0] != 'B'} == REBUILT | ADD
    assert [sum(r[0] == k for r in ROWS) for k in 'BSD'] == [14, 6, 9]
    p, g = gain.ring.refit((v, f), ROWS, ADD, point=point)
    assert g[:1232] == h[:1232]
    assert {i for i in range(1002) if p[i] is not q[i]} == fit.MOVED | TIPS
    assert gain.centers(g) == (gain.centers(h)-LOST) | ADD
    # The entire original 426 fan, including the two interior vertices.
    for r in h:
        if 426 in r:
            assert tuple(names[i] for i in r) in g and all(p[names[i]] is q[i] for i in r)
    return p, g


def verify(i, sheet):
    p, g = place(sheet)
    assert (len(p), len(tri.edges(g)), len(g), len(gain.centers(g))) == [
        (1502, 3555, 2054, 322), (1492, 3530, 2039, 317)][i]
    assert gain.ring.patch.local.audit(p, g) == [
        (33551, 49597, 58, 0), (32935, 48861, 58, 1)][i]
    center, f = place(sheet, five.point)
    assert f == g and all(a.lo <= b.lo <= b.hi <= a.hi
                          for u, v in zip(p, center, strict=True)
                          for a, b in zip(u, v, strict=True))
    return p, g


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    for index, base in enumerate(gain.run()):
        verify(index, base)
