"""At four local changes, force 386 by excluding two independent pairs."""

from pathlib import Path
import tempfile

import long_straight_chain232 as chain
from long_straight_hinge386 import crossing, compile_cover, run, filter_tip
from long_straight_threechanges import retained, tests

LEFT = {552, 553}
RIGHT = {590, 591}


def union(*lists):
    return list(dict.fromkeys(tuple(row) for group in lists for row in group))


def verify(patch, bits, replay=False):
    if replay:
        chain.verify(patch, bits, True)
    p, f = retained(*patch, [])
    h = [r for r in f if (LEFT | RIGHT).isdisjoint(r)]
    assert set(f)-set(h) == {(110, 233, 553), (110, 232, 552), (110, 552, 553),
                             (115, 234, 590), (115, 235, 591), (115, 590, 591)}
    assert {(109, 110, 233), (109, 233, 386), (109, 115, 234)} <= set(h)
    wings = chain.previous.wings
    local = wings.local
    left, _, right = local.minimum.DATA['turns']
    x, y, a, b = left[1], right[1], right[2], left[3]
    assert [r[0] for r in (x, y, a, b)] == [
        [110, 233, 109], [115, 234, 109], [233, 386, 109], [233, 553, 110]]
    assert a[2] == [[-1, -1, 0, 610], [-1, 1, 0, 96], [1, 1, 0, 231]]
    assert not b[1] and b[2] == [[i, j, 0, 1000] for i in (-1, 1) for j in (-1, 1)]
    old = union(left[4], right[4], wings.DATA['left'][0], wings.DATA['right'][0])
    new = union(left[5], right[5], wings.DATA['left'][1], wings.DATA['right'][1])
    lold = [r for r in old if RIGHT.isdisjoint(r)]
    rold = [r for r in old if LEFT.isdisjoint(r)]
    tip = union([r for r in new if 617 in r and (LEFT | {618, 619}).isdisjoint(r)],
                left[2][1])
    assert (LEFT | {618, 619}).isdisjoint(i for r in tip for i in r)
    near = [r for r in new if RIGHT.isdisjoint(r)]
    far = [r for r in new if not RIGHT.isdisjoint(r)]
    tests(f, lold+rold)
    tests(f+[(233, 386, 617)], tip)
    crossing.trial(f, 233, 386, 553, 617, new)
    groups = [lold, rold, tip, near, far]
    active = LEFT | RIGHT | {232, 235} | local.labels(groups)
    for row in (x, y, a, b):
        active |= local.circle(row)
    assert active <= wings.MASK
    w = [v if i in active-LEFT-RIGHT else p[110] for i, v in enumerate(p)]
    for row in (x, y, a):
        filter_tip(w, h, row)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'cover'
        compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        run([exe], [[bits]]+crossing.coordinates(w, bits), groups+[x[2], y[2]])
    left = [q for q in wings.DATA['remaining']
            if set(q) not in (chain.MOVED, chain.previous.MOVED, LEFT | RIGHT)]
    assert len(left) == 4 and all(386 in q for q in left)
    print('dependencies including movers', len(active), 'remaining', left)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
