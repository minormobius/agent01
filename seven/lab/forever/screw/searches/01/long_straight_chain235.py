"""Exclude simultaneous changes to 235, 588, 590 and 591 inside the 97."""

from copy import deepcopy
from pathlib import Path
import tempfile

import long_straight_wings as wings
from long_straight_hinge386 import crossing, compile_cover, run, filter_tip
from long_straight_threechanges import retained, tests

MOVED = {235, 588, 590, 591}


def verify(patch, bits, chain=False):
    if chain:
        wings.verify(patch, bits, True)
    p, f = retained(*patch, [])
    assert sorted(MOVED) in wings.DATA['remaining']
    h = [r for r in f if MOVED.isdisjoint(r)]
    assert set(f)-set(h) == {(115, 116, 235), (115, 234, 590), (115, 235, 591),
                             (115, 590, 591), (116, 235, 588), (116, 588, 589)}
    assert {(109, 233, 386), (110, 233, 553), (78, 115, 116), (109, 115, 234)} <= set(h)
    local = wings.local
    _, x, a, b, old, new = deepcopy(local.minimum.DATA['turns'][2])
    _, job = local.triples.DATA['jobs'][2]
    y = job[1]
    assert [r[0] for r in (x, y, a, b)] == [
        [115, 234, 109], [115, 116, 78], [233, 386, 109], [233, 553, 110]]
    for row in (x, a, b):
        row[1] = [c for c in row[1] if MOVED.isdisjoint(c)]
    x[2] = [[-1, -1, 0, 46], [-1, 1, 0, 921], [1, 1, 0, 31], [1, 1, 109, 218]]
    b[2] = [[-1, -1, 0, 281], [-1, 1, 0, 156], [1, 1, 0, 656]]
    extra_old, extra_new = wings.DATA['right']
    joint = extra_old + sorted(set(map(tuple, old+job[4])))
    single = [r for r in old if (MOVED-{590}).isdisjoint(r)]
    fan = extra_new + [r for r in new if (MOVED-{590}).isdisjoint(r)]
    # The independent fan test does not read any of the three
    # coordinates reconstructed by the inner old-disk test.
    assert (MOVED-{590}).isdisjoint(local.labels([single, fan]))
    tests(f, single+joint)
    crossing.trial(f, 233, 386, 553, 617, fan)
    arcs = [x, a, b, y]
    active = MOVED | {115, 116, 589} | local.labels([single, fan, joint])
    for row in arcs:
        active |= local.circle(row)
    assert active <= wings.MASK
    w = [v if i in active-MOVED else p[115] for i, v in enumerate(p)]
    for row in arcs:
        filter_tip(w, h, row)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'chain'
        compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        run([exe], [[bits]]+crossing.coordinates(w, bits),
            [single, fan, joint]+[row[2] for row in arcs])
    left = [q for q in wings.DATA['remaining'] if set(q) != MOVED]
    assert len(left) == 6 and all({553, 590}.intersection(q) for q in left)
    print('dependencies including movers', len(active), 'remaining', left)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
