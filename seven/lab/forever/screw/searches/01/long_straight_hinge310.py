"""Test 313 alone and the 310/311 pair using one retained triangle at 569."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_relay568 as prior
from long_straight_price569 import arms, free, gain, tri
from check import I, Q

HERE = Path(__file__)
AXES = [(310, 530, 204, 426, 203), (311, 531, 204, 532, 205), (313, 415, 206, 534, 207)]
CENTRAL = (569, 613, 614)
BRIDGE = (310, 530, 610)


def request(base, bits, radius):
    p, h = base
    assert isinstance(radius, int) and radius >= 0
    assert (203, 204, 310) in h[:847]
    assert {(310, 530, 725), (310, 426, 801)} <= set(h[847:1232])
    # Keep only two new vertices, in their order from the 568 side.
    a, = [v for t, u, v in h[1232:] if (t, u) == (569, 630)]
    b, = [v for t, u, v in h[1232:] if (t, u) == (569, 624)]
    assert {(568, 569, 630), (345, 569, 624)} <= set(h[847:1232])
    assert (569, a, b) in h[1232:]
    old = [f for f in h[:847] if max(f) < 610]
    q = p[:610] + [p[0]]*7
    q[610] = p[725]  # Control only, overwritten for every proposed bridge.
    pad = (radius*Q+10**6-1)//10**6
    for j, v in [(613, a), (614, b)]:
        q[j] = [I(z.lo-pad, z.hi+pad) for z in p[v]]
    lines = [[bits]] + free.crossing.coordinates(q, bits)
    data = json.loads(HERE.with_suffix('.json').read_text())
    assert len(data) == 9
    extra = [[], [BRIDGE, CENTRAL], [CENTRAL], []]
    for index, (t, j, c, k, d) in enumerate(AXES+[AXES[-1]]):
        assert set(map(frozenset, arms(h, t).values())) == {frozenset((t, j)), frozenset((t, k))}
        assert {f for f in old if t in f} == {
            tuple(sorted(f)) for f in [(t, j, c), (t, c, d), (t, d, k)]}
        fan = [(t, j, 617), (t, k, 618), (t, 617, 619), (t, 618, 619)]
        for n, stage in enumerate([fan[:1], fan[1:2], fan]):
            rows = data[3*min(index, 2)+n]
            if index == 3:
                rows = [row for row in rows if {613, 614}.isdisjoint(row)]
            assert rows
            tri.tests(old+extra[index]+stage, rows)
            lines.extend([[len(rows)], *rows])
    return ''.join(' '.join(map(str, row))+'\n' for row in lines)


def verify(bases, bits, radius=30000):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'hinge'
        tri.compile_cover(HERE.with_suffix('.cpp'), exe, bits)
        for i, sheet in enumerate(bases):
            base = prior.verify(i, sheet)
            print('sheet, bits, radius', i, bits, radius)
            subprocess.run([exe], input=request(base, bits, radius), text=True, check=True)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
