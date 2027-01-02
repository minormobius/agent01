"""Use only old faces at 309 to exclude the remaining return at 313."""

import copy
from pathlib import Path
import subprocess
import sys
import tempfile

from long_straight_fifth535 import REGION, far, free, gain, sets, tri
from long_straight_next426 import gate, six, five
from check import Q, I, add, sub

HERE = Path(__file__)


def force534(base, bits, fan):
    # Suppose 534 stays fixed. Ignore 309,426,573, including any
    # possible motion at these three labels.
    x, groups, counts = far.t.JOB
    available = far.M-{534}
    support = free.support(far.t.JOB)
    assert len(support) == 37 and support <= REGION-available and 534 in support
    assert free.visit(base, x, groups, bits, fan) == counts
    rows = [tuple(sorted(available | {j})) for j in sorted(support-{534})]
    assert not sets.filter_disk(base, rows, allowed=REGION, expected=10, optional=available)
    print('fixed 534, forced change in 36, no survivor', counts, flush=True)


def screen345(base):
    # Use 345 instead of 568 to require the far semicircle. The
    # conditional support has 47 labels, including 534.
    _, support = far.request(base, 40)
    anchors = support-{408, 465} | {49, 291, 385}
    near = {v for group in far.near.DATA['345'] for row in group for v in row if v < 590}
    assert near | {345, 566, 569, 175, 176} <= anchors
    assert len(anchors) == 47 and anchors | far.M <= REGION
    assert anchors & far.M == {534}
    rows = [tuple(sorted(far.M | {j})) for j in sorted(anchors-far.M)]
    left = sets.filter_disk(base, rows, allowed=REGION, expected=14, optional=far.M-{534})
    assert [next(iter(set(row)-far.M)) for row in left] == [313, 535]
    # The 313 impossibility and 535 projection are precisely those
    # in long_straight_fifth535.py.


def old_projection(base, bits, exe):
    q, h = base
    assert gate.REGION <= REGION and Q % 2048 == 0
    # Regression control with the original bridge condition.
    gate.project(gate.relay.reflect(base), bits, exe)
    for u in range(-469, -229, 12):
        p = q[:617]
        z = I((-u-12)*(Q//2048), -u*(Q//2048))
        p[534] = add(q[207], six.circle(sub(q[313], q[207]), sub(q[534], q[207]), -1, z, -1))
        p[535] = five.roots(p, 207, 534, 314)[-1]
        cells, stats = gate.cells_for((p, h), bits, exe, disk_only=True)
        assert stats == [114, 147, 0, 0]
        assert cells == [[1, j, 1] for j in range(-147, 0)]
    print('20 old bands, 147 cells each, no bridge tests', flush=True)


def final_input(base, bits, *, use309=True):
    p, h = base
    groups = copy.deepcopy(far.DATA['313'])
    if use309:
        groups[1] += [[i, 309, 313, 534, 618] for i in (202, 203)]
        groups[1] += [[i, 618, 202, 203, 309] for i in (313, 534)]
    groups[1].append([199, 306, 313, 534, 618])
    groups[2] += [[204, 311, 313, 617, 619], [618, 619, 313, 415, 617]]
    old = [r for r in h[:847] if set(r) <= REGION-{573}]
    fan = [(313, 415, 617), (313, 534, 618), (313, 617, 619), (313, 618, 619)]
    for phase, rows in zip((fan[:1], fan[1:2], fan), groups, strict=True):
        tri.tests(old+phase, rows)
    lines = [[bits]]+free.crossing.coordinates(p[:617], bits)
    # The shared reader also expects the 344 groups, unused here.
    for rows in groups+far.DATA['344']:
        lines.extend([[len(rows)], *rows])
    return ''.join(' '.join(map(str, row))+'\n' for row in lines)


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        old, close = Path(tmp)/'old', Path(tmp)/'close'
        fan = Path(tmp)/'fan'
        tri.compile_cover(free.HERE.with_suffix('.cpp'), fan, bits)
        tri.compile_cover(gate.HERE.with_suffix('.cpp'), old, bits)
        tri.compile_cover(HERE.with_suffix('.cpp'), close, bits)
        for i, base in enumerate(bases):
            print('disk, bits', i, bits, flush=True)
            force534(base, bits, fan)
            screen345(base)
            old_projection(base, bits, old)
            subprocess.run([close], input=final_input(base, bits), text=True, check=True)
            control = subprocess.run([close], input=final_input(base, bits, use309=False),
                                     text=True, stderr=subprocess.PIPE)
            assert control.returncode == 1 and 'unresolved at' in control.stderr
            print('without 309', control.stderr.strip(), flush=True)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
