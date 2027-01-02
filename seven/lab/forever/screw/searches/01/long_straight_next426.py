"""Which single extra movement could restore 426 on the winning support?"""

from pathlib import Path
import sys
import subprocess
from contextlib import redirect_stdout
from io import StringIO
import tempfile

import long_straight_keep426 as keep
from long_straight_keep426 import choices, free, gain, gate, six, tri, five
from check import I, Q, add, cross, dot, sub

REGION = keep.LARGER | keep.seven.REGION


def screen(base):
    p, h = base
    assert len(REGION) == 142 and gate.REGION | {307} <= REGION
    # The pins are verified on the corresponding old disk.
    rules = six.prev.pins(base, six.DATA['pins'], six.LARGE, six.LARGE)
    rules += six.prev.pins(base, choices.DATA['pins'], choices.J | choices.EXTRA, choices.J)
    assert six.LARGE | choices.J | choices.EXTRA <= REGION
    # If 313 alone moves, its reflected value leaves no position
    # at unit distance from 207, 313 and 535 for the new 534.
    edges = tri.edges(h[:847])
    changed = tri.reflected(p, 313, [206, 207, 415], edges)
    assert {(207, 535), (207, 534), (313, 534), (534, 535)} <= edges
    co = dot(sub(changed[313], p[207]), sub(p[535], p[207]))
    assert co.hi*2 < -Q
    rules.append((313, {206, 207, 415, 535}))
    moved = gate.MOVED
    pins = {i for i, support in rules if support.isdisjoint(moved)}
    left = gate.REGION-moved-pins
    print('after pins', sorted(left))
    assert left == {200, 414, 535, 542, 572}

    anchors = [96, 199, 201, 306]
    assert set(anchors) <= REGION-moved-{200}
    assert all(tuple(sorted((200, j))) in edges for j in anchors)
    a, b, c, d = (p[j] for j in anchors)
    vol = dot(sub(a, d), cross(sub(b, d), sub(c, d)))
    assert vol.lo > 0 or vol.hi < 0

    anchors = [199, 305, 543]
    assert set(anchors) <= REGION-moved-{542}
    reflected = tri.reflected(p, 542, anchors, edges)
    row = (542, 543, 96, 198, 199)
    assert set(row) <= REGION-moved
    assert five.pierces(reflected, tri.tests(h[:847], [row]))
    return left-{200, 542}


def exclude535(base, bits, pair, old, fan):
    # On T+ we can omit 535 and use the free fan at 569. On T−
    # enclose both positions and use the 426 projection instead.
    q, h = base
    allowed = REGION-{309, 426, 573}
    edge = (207, 313, 534, 535, 314)
    assert edge == six.PAIRS[0]
    six.project(base, edge, allowed, bits, pair, negative=[None, (-469, -229)])
    assert free.support(keep.ITEMS[569]) <= allowed-{535}
    six.fan_cover(base, edge, keep.ITEMS[569], bits, fan)
    # The previous gate.verify established the full 426 fan exclusion
    # on the five retained cells. Nothing in that fan uses either site.
    assert {534, 535}.isdisjoint(free.support([*gate.FAN, None]))
    assert gate.REGION <= REGION
    assert Q % 2048 == 0
    for u in range(-469, -229, 12):
        p = q[:617]
        z = I((-u-12)*(Q//2048), -u*(Q//2048))
        p[534] = add(q[207], six.circle(sub(q[313], q[207]), sub(q[534], q[207]),
                                         -1, z, -1))
        p[535] = five.roots(p, 207, 534, 314)[-1]
        with redirect_stdout(StringIO()):
            gate.project((p, h), bits, old)
    print('534 negative chart, 20 bands project to the same five 426 cells')


def exclude572(base, bits, old, reverse, *, reflected414=False, omit=frozenset()):
    p, h = gate.relay.reflect(base)
    if reflected414:
        # Caller has replaced 414 by its forced reflection.
        cells, stats = gate.cells_for((p, h), bits, old, free572=True)
        assert stats == [134, 1221, 8, 26533]
        assert all(s == 1 and (d == 1 and -5 <= u < 0 or d == -1 and 1975 <= u < 3580)
                   for d, u, s in cells)
    else:
        gate.project((p, h), bits, old, free572=True)
    assert {572, 573}.isdisjoint(free.support([*gate.FAN, None]))
    calls, leaves = reverse_cover((p, h), bits, reverse, omit=omit)
    assert (calls, leaves) == ((1366, 685) if reflected414 else (1390, 697))
    print('reverse turn, nodes and leaves', calls, leaves)


def reverse_cover(base, bits, reverse, *, omit=frozenset(), ordered=False):
    p, h = base
    # All tests are on the induced subcomplex on these old labels.
    labels = {92, 93, 94, 176, 180, 199, 201, 202, 203, 206, 207, 208, 308,
              309, 310, 313, 314, 340, 413, 414, 426, 470, 534, 535, 572, 573}
    assert labels <= REGION and omit.isdisjoint(labels | gate.REGION)
    old_faces = [f for f in h[:847] if set(f) <= labels]
    assert {(202, 203, 309), (203, 309, 426), (203, 310, 426),
            (202, 309, 573), (202, 308, 572), (202, 572, 573)} <= set(old_faces)
    if ordered:
        assert (201, 202, 308) in old_faces
    lines = [[bits]]+free.crossing.coordinates(p[:617], bits)
    for group in [[(202, 309, 573)], [(202, 308, 572), (202, 572, 573)]]:
        faces = [f for f in old_faces if len(group) == 2 or 572 not in f]
        rows = free.crossing.between(group, faces)
        tri.tests(faces, rows)
        lines.extend([[len(rows)], *rows])
    request = ''.join(' '.join(map(str, row))+'\n' for row in lines)
    args = [reverse, '--ordered-link'] if ordered else [reverse]
    result = subprocess.run(args, input=request, text=True, check=True,
                            stdout=subprocess.PIPE)
    return tuple(map(int, result.stdout.split()))


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        old, fan = [Path(tmp)/s for s in ('old', 'fan')]
        tri.compile_cover(Path(gate.__file__).with_suffix('.cpp'), old, bits)
        tri.compile_cover(free.HERE.with_suffix('.cpp'), fan, bits)
        pair = Path(tmp)/'pair'
        tri.compile_cover(Path(six.__file__).with_suffix('.cpp'), pair, bits)
        reverse = Path(tmp)/'reverse'
        tri.compile_cover(Path(__file__).with_suffix('.cpp'), reverse, bits)
        for base in bases:
            left = screen(base)
            gate.verify(base, bits, old, fan)
            gate.verify(base, bits, old, fan, moved414=True)
            exclude535(base, bits, pair, old, fan)
            exclude572(base, bits, old, reverse)
            assert left == {414, 535, 572}
            print('no single release with 534 changed and both 426 and 569 full')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
