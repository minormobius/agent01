"""A local price for the 569 repair, even after releasing 405."""

import json
from pathlib import Path
import sys
import tempfile

from long_straight_turn567 import root
from long_straight_solo569 import fit, gain, free, seven, six, tri
from check import I, add, rat, sub

JOB = json.loads(Path(__file__).with_suffix('.json').read_text())
LOW, HIGH = -69899461, -69895461


def window(base):
    q, h = base
    p = q[:617]
    assert (175, 566, 567) in h[:847]
    assert {(175, 346, 567), (171, 175, 346)} <= set(h[:847])
    z = I(rat(-HIGH, 10**8).lo, rat(-LOW, 10**8).hi)
    p[567] = add(q[175], six.circle(sub(q[566], q[175]), sub(q[567], q[175]), 1, z, -1))
    p[346] = root(p[175], p[567], p[171], 1)
    for _ in range(4):
        p[346] = seven.refine(p[346], p[175], p[567], p[171])
    return p, h


def verify(bases, bits):
    x, rows, _ = JOB
    support = free.support(JOB)
    assert x == [567, 346, 566, 175] and list(map(len, rows)) == [8, 7, 25, 37]
    assert len(support) == 38 and 405 not in support and {171, 175, 566} <= support
    a, b = bases
    assert a[1][:1232] == b[1][:1232]
    for i in support:
        assert all((u.lo, u.hi) == (v.lo, v.hi)
                   for u, v in zip(a[0][i], b[0][i], strict=True))
    assert LOW < -69897461 < HIGH
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fan'
        tri.compile_cover(free.HERE.with_suffix('.cpp'), exe, bits)
        for base in bases:
            assert 567 in gain.centers(base[1])
        assert free.visit(a, x, rows, bits, exe) is None
        print('reference 567 retained, other anchors', sorted(support-{346, 567}))
        p, _ = fit(a, 1)
        for name, disk in [('witness', (p, a[1])), ('window', window(a))]:
            counts = free.visit(disk, x, rows, bits, exe)
            assert counts is not None
            print(name, 'visits and four stage counts', counts)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
